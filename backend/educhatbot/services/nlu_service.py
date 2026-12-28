import logging
from typing import Any, Literal

from django.conf import settings
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from ..repositories import InstitutionalKnowledgeRepository
from .educational_content_service import EducationalContentService
from .feedback_service import FeedbackService

logger = logging.getLogger(__name__)

ValidIntent = Literal[
    "buscar_conteudo_disciplina",
    "aprofundar_topico",
    "consultar_informacao_institucional",
    "buscar_video_educacional",
    "explicar_funcionalidades",
    "saudacao",
    "modo_generativo",
    "desconhecido",
]


class NluEntitiesSchema(BaseModel):
    disciplina: str = ""
    topico: str = ""
    local: str = ""
    campus: str = ""
    info: str = ""
    assunto: str = ""


class NluResponseSchema(BaseModel):
    intent: ValidIntent = Field(default="desconhecido")
    entities: NluEntitiesSchema = Field(default_factory=NluEntitiesSchema)


class NLUService:
    """Natural Language Understanding using Google GenAI Structured Outputs with deterministic fallback."""

    def __init__(
        self,
        *,
        api_key: str | None = None,
        model_name: str | None = None,
        content_service: EducationalContentService | None = None,
        feedback_service: FeedbackService | None = None,
        client: Any | None = None,
    ) -> None:
        self.api_key = (
            api_key if api_key is not None else getattr(settings, "GEMINI_API_KEY", "")
        ).strip()
        self.model_name = (
            model_name
            if model_name is not None
            else getattr(settings, "GEMINI_MODEL", "gemini-2.5-flash")
        )
        self.content_service = content_service or EducationalContentService()
        self.feedback_service = feedback_service or FeedbackService()
        self._client = client if client is not None else (
            genai.Client(api_key=self.api_key) if self.api_key else None
        )

    @property
    def is_llm_enabled(self) -> bool:
        return self._client is not None

    def analyze_text(self, text: str, raw_user_message: str | None = None) -> dict[str, Any]:
        clean_text = (text or "").strip()
        user_only = (raw_user_message or clean_text).strip()
        if not clean_text:
            return {"intent": "desconhecido", "entities": {}}

        rejected_intents = self.feedback_service.get_negative_intents_for_similar_text(
            user_only, min_score=0.70
        )

        if self._client is not None:
            llm_result = self._analyze_with_gemini(clean_text, rejected_intents)
            if llm_result is not None:
                return llm_result

        return self._heuristic_analyze(user_only, rejected_intents)

    def _analyze_with_gemini(
        self, text: str, rejected_intents: list[str]
    ) -> dict[str, Any] | None:
        avoid_clause = ""
        if rejected_intents:
            blocked = ", ".join(f"'{i}'" for i in rejected_intents)
            avoid_clause = (
                f"OBSERVAÇÃO CRÍTICA: Usuários já reprovaram as intenções {blocked} para perguntas "
                "semelhantes. Evite-as; se houver dúvida, use 'modo_generativo'.\n"
            )

        prompt = (
            "Classifique a intenção do estudante em um chatbot educacional inclusivo universitário.\n"
            "Intenções: buscar_conteudo_disciplina, aprofundar_topico, "
            "consultar_informacao_institucional (local: biblioteca|secretaria|acessibilidade|financeiro|laboratorios; "
            "campus: São Leopoldo|Porto Alegre; info: horarios|faq|contatos), "
            "buscar_video_educacional, explicar_funcionalidades, saudacao, modo_generativo, desconhecido.\n"
            f"{avoid_clause}"
            f"Entrada do usuário:\n{text}"
        )

        try:
            response = self._client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.1,
                    response_mime_type="application/json",
                    response_schema=NluResponseSchema,
                    system_instruction=(
                        "Você é um classificador NLU rigoroso. Preencha apenas o schema JSON solicitado."
                    ),
                ),
            )
            parsed = NluResponseSchema.model_validate_json(response.text or "{}")
            entities = parsed.entities.model_dump()
            if entities.get("disciplina"):
                entities["disciplina"] = self.content_service.normalize_disciplina(
                    entities["disciplina"]
                )
            return {"intent": parsed.intent, "entities": entities}
        except Exception as exc:
            logger.warning("Gemini NLU failed; falling back to local heuristic NLU: %s", exc)
            return None

    def _heuristic_analyze(
        self, text: str, rejected_intents: list[str]
    ) -> dict[str, Any]:
        norm = InstitutionalKnowledgeRepository.normalize_key(text)

        if any(
            phrase in norm
            for phrase in (
                "o que voce pode fazer",
                "o que voce faz",
                "como voce funciona",
                "suas funcoes",
                "ajuda",
                "funcionalidades",
            )
        ):
            intent = "explicar_funcionalidades"
            return {"intent": self._respect_rejected(intent, rejected_intents), "entities": {}}

        if norm in {"oi", "ola", "bom dia", "boa tarde", "boa noite", "hello", "eae", "tudo bem"}:
            return {"intent": "saudacao", "entities": {}}

        if any(word in norm for word in ("video", "videos", "videoaula", "youtube")):
            assunto = self._extract_subject_from_text(norm)
            intent = "buscar_video_educacional"
            return {
                "intent": self._respect_rejected(intent, rejected_intents),
                "entities": {"assunto": assunto},
            }

        campus = self._detect_campus(norm)
        local = self._detect_local(norm)
        info = self._detect_institutional_info(norm)
        if local or info or campus or any(w in norm for w in ("locais", "campus", "campi", "setores")):
            intent = "consultar_informacao_institucional"
            return {
                "intent": self._respect_rejected(intent, rejected_intents),
                "entities": {"local": local, "campus": campus, "info": info},
            }

        topic_match = self._detect_known_topic(norm)
        if topic_match and any(
            w in norm for w in ("explique", "explica", "aprofunde", "aprofundar", "o que e", "sobre", "detalhe", "como funciona")
        ):
            intent = "aprofundar_topico"
            return {
                "intent": self._respect_rejected(intent, rejected_intents),
                "entities": {"topico": topic_match},
            }

        disc = self._detect_disciplina(norm)
        if disc or any(w in norm for w in ("disciplina", "disciplinas", "materias", "conteudo", "conteudos")):
            intent = "buscar_conteudo_disciplina"
            return {
                "intent": self._respect_rejected(intent, rejected_intents),
                "entities": {"disciplina": disc},
            }

        if topic_match:
            intent = "aprofundar_topico"
            return {
                "intent": self._respect_rejected(intent, rejected_intents),
                "entities": {"topico": topic_match},
            }

        return {"intent": "modo_generativo", "entities": {}}

    @staticmethod
    def _respect_rejected(intent: str, rejected_intents: list[str]) -> str:
        return "modo_generativo" if intent in rejected_intents else intent

    @staticmethod
    def _detect_campus(norm: str) -> str:
        if any(token in norm for token in ("porto alegre", "poa", "poto alegre")):
            return "Porto Alegre"
        if any(token in norm for token in ("sao leopoldo", "leopoldo")):
            return "São Leopoldo"
        return ""

    @staticmethod
    def _detect_local(norm: str) -> str:
        if "wcag" in norm or "acessibilidade web" in norm:
            return ""
        mapping = {
            "biblioteca": ("biblioteca", "biblio", "livro", "acervo", "braille"),
            "secretaria": ("secretaria", "matricula", "historico", "atestado", "diploma"),
            "acessibilidade": ("acessibilidade", "nai", "inclusao", "libras", "interprete", "pcd"),
            "financeiro": ("financeiro", "boleto", "bolsa", "mensalidade", "prouni", "fies"),
            "laboratorios": ("laboratorio", "laboratorios", "computadores", "informatica"),
        }
        for local_id, keywords in mapping.items():
            if any(k in norm for k in keywords):
                return local_id
        return ""

    @staticmethod
    def _detect_institutional_info(norm: str) -> str:
        if any(k in norm for k in ("faq", "perguntas frequentes", "duvidas frequentes")):
            return "faq"
        if any(k in norm for k in ("contato", "contatos", "telefone", "email", "e-mail", "endereco", "ramal")):
            return "contatos"
        if any(k in norm for k in ("horario", "horarios", "funciona", "abre", "fecha", "atendimento")):
            return "horarios"
        return ""

    def _detect_disciplina(self, norm: str) -> str:
        for disc in self.content_service.list_disciplinas():
            candidates = [
                InstitutionalKnowledgeRepository.normalize_key(disc["id"]),
                InstitutionalKnowledgeRepository.normalize_key(disc["nome"]),
                *(
                    InstitutionalKnowledgeRepository.normalize_key(a)
                    for a in disc.get("aliases", [])
                ),
            ]
            if any(c and len(c) > 2 and c in norm for c in candidates):
                return disc["id"]
        return ""

    def _detect_known_topic(self, norm: str) -> str:
        topic_keywords = {
            "escala": ("escala cartografica", "escala"),
            "coordenadas": ("coordenadas", "latitude", "longitude"),
            "mapas": ("mapas", "cartografia"),
            "climas": ("climas", "clima"),
            "equacoes": ("equacoes", "equacao"),
            "porcentagem": ("porcentagem", "percentual"),
            "fotossintese": ("fotossintese",),
            "wcag": ("wcag", "acessibilidade web", "inclusao digital"),
            "algoritmos": ("algoritmo", "algoritmos"),
        }
        for topic_id, keys in topic_keywords.items():
            if any(k in norm for k in keys):
                return topic_id
        return ""

    def _extract_subject_from_text(self, norm: str) -> str:
        topic = self._detect_known_topic(norm)
        if topic:
            return topic
        disc = self._detect_disciplina(norm)
        if disc:
            return disc
        return ""
