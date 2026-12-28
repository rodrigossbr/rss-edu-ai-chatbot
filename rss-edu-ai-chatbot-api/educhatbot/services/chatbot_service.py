import logging
from typing import Any

from .educational_content_service import EducationalContentService
from .feedback_service import FeedbackService
from .generative_service import GenerativeService
from .nlu_service import NLUService

logger = logging.getLogger(__name__)

IGNORED_STRUCTURED_INTENTS = frozenset({"saudacao", "desconhecido", "modo_generativo"})


class ChatbotService:
    """Central orchestrator implementing the hybrid inclusive educational AI pipeline.

    Precedence order:
    1. Direct text simplification (`simplify=True`)
    2. NLU intent & entity analysis (with recent conversation history & rejected-intent guard)
    3. Pending negative feedback interception (`feedback_recovery`)
    4. Verified structured institutional/academic sources
    5. Generative AI fallback with explicit transparency metadata (`ai_generated=True`)
    """

    def __init__(
        self,
        *,
        nlu_service: NLUService | None = None,
        generative_service: GenerativeService | None = None,
        content_service: EducationalContentService | None = None,
        feedback_service: FeedbackService | None = None,
    ) -> None:
        self.content_service = content_service or EducationalContentService()
        self.feedback_service = feedback_service or FeedbackService()
        self.nlu_service = nlu_service or NLUService(
            content_service=self.content_service,
            feedback_service=self.feedback_service,
        )
        self.generative_service = generative_service or GenerativeService()

    def get_response(
        self,
        user_input: str,
        *,
        session_id: int | None = None,
        simplify: bool = False,
        last_messages: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        clean_input = (user_input or "").strip()
        history = last_messages or []

        # 1. Direct simplification mode (uses NLU first so institutional queries stay accurate)
        if simplify:
            nlu_simple = self.nlu_service.analyze_text(clean_input, raw_user_message=clean_input)
            simple_intent = nlu_simple.get("intent", "desconhecido")
            simple_entities = nlu_simple.get("entities") or {}

            if simple_intent == "aprofundar_topico":
                topic_query = (simple_entities.get("topico") or clean_input).strip()
                topic_data = self.content_service.get_aprofundamento(topic_query)
                if topic_data and topic_data.get("resumo_simplificado"):
                    return {
                        "answer": (
                            f"✨ **Versão Simplificada — {topic_data['topico']}**\n\n"
                            f"{topic_data['resumo_simplificado']}"
                        ),
                        "intent": "institucional_simplificado",
                        "source_type": "institutional",
                        "ai_generated": False,
                        "simplified": True,
                        "recovery_applied": False,
                    }

            if simple_intent and simple_intent not in IGNORED_STRUCTURED_INTENTS:
                structured_answer = self._handle_structured_intent(simple_intent, simple_entities)
                if structured_answer:
                    return {
                        "answer": self._simplify_structured_text(structured_answer),
                        "intent": f"{simple_intent}_simplificado",
                        "source_type": "institutional",
                        "ai_generated": False,
                        "simplified": True,
                        "recovery_applied": False,
                    }

            prompt = (
                f"O estudante pediu uma explicação simplificada para: '{clean_input}'.\n"
                "Responda de forma muito clara, direta, sem jargões, em frases curtas e com um exemplo prático."
            )
            answer = self.generative_service.generate_free_response(prompt, simplified=True)
            return {
                "answer": answer,
                "intent": "generativo_simplificado",
                "source_type": "generative",
                "ai_generated": True,
                "simplified": True,
                "recovery_applied": False,
            }

        # 2. Prepare conversation context for NLU
        nlu_input = self._build_nlu_context(clean_input, history)
        nlu_result = self.nlu_service.analyze_text(nlu_input, raw_user_message=clean_input)
        intent = nlu_result.get("intent", "desconhecido")
        entities = nlu_result.get("entities") or {}

        # 3. Pending negative feedback interception (adaptive recovery)
        pending_negative = self.feedback_service.get_last_unconsumed_negative(session_id)
        if pending_negative:
            answer = self._answer_with_feedback_recovery(clean_input, session_id)
            self.feedback_service.mark_consumed(pending_negative)
            return {
                "answer": answer,
                "intent": "feedback_recovery",
                "source_type": "generative",
                "ai_generated": True,
                "simplified": True,
                "recovery_applied": True,
            }

        # 4. Friendly greeting (deterministic system response)
        if intent == "saudacao":
            return {
                "answer": (
                    "Olá! Eu sou o **ED**, seu assistente educacional inclusivo. "
                    "Posso consultar horários, contatos e FAQs dos campi (incluindo o Núcleo de "
                    "Acessibilidade), explicar conteúdos de disciplinas ou simplificar qualquer "
                    "texto para facilitar o estudo com voz (TTS) e Libras. Como posso ajudar?"
                ),
                "intent": "saudacao",
                "source_type": "system",
                "ai_generated": False,
                "simplified": False,
                "recovery_applied": False,
            }

        # 5. Structured institutional / educational intents
        if intent and intent not in IGNORED_STRUCTURED_INTENTS:
            structured_answer = self._handle_structured_intent(intent, entities)
            if structured_answer:
                return {
                    "answer": structured_answer,
                    "intent": intent,
                    "source_type": "system" if intent == "explicar_funcionalidades" else "institutional",
                    "ai_generated": False,
                    "simplified": False,
                    "recovery_applied": False,
                }

        # 6. Generative AI fallback (always marked with transparency metadata)
        answer = self.generative_service.generate_free_response(clean_input)
        return {
            "answer": answer,
            "intent": "generativo",
            "source_type": "generative",
            "ai_generated": True,
            "simplified": False,
            "recovery_applied": False,
        }

    @staticmethod
    def _simplify_structured_text(structured_answer: str) -> str:
        lines = [line.strip() for line in structured_answer.splitlines() if line.strip()]
        concise = lines[:6]
        return "✨ **Versão Simplificada:**\n\n" + "\n".join(concise)

    @staticmethod
    def _build_nlu_context(user_input: str, last_messages: list[dict[str, Any]]) -> str:
        lines: list[str] = []
        for msg in last_messages[-6:]:
            role = "Usuário" if msg.get("role") == "user" else "Bot"
            text = (msg.get("text") or "").strip()
            if text:
                lines.append(f"{role}: {text}")
        if not lines:
            return user_input
        history_block = "\n".join(lines)
        return (
            f"Histórico recente da conversa:\n{history_block}\n"
            f"--- Fim do Histórico ---\n\nMensagem ATUAL do Usuário: {user_input}"
        )

    def _answer_with_feedback_recovery(self, user_input: str, session_id: int | None) -> str:
        instructions: list[str] = []
        if self.feedback_service.session_needs_simplify(session_id):
            instructions.append(
                "A resposta anterior não ajudou o estudante. Refaça a explicação de forma muito "
                "mais simples, em passos curtos, sem termos técnicos e com um exemplo cotidiano."
            )

        if self.feedback_service.find_similar_negative_feedbacks(user_input):
            instructions.append(
                "Outros estudantes também tiveram dificuldade neste tema. Seja ainda mais "
                "didático e ofereça uma segunda abordagem de explicação."
            )

        extra = "\n".join(instructions)
        prompt = (
            f"Pergunta do estudante: {user_input}\n"
            "Finalize perguntando se ele gostaria de outro exemplo ou de ouvir novamente."
        )
        return self.generative_service.generate_free_response(
            prompt, simplified=True, extra_instructions=extra
        )

    def _handle_structured_intent(self, intent: str, entities: dict[str, Any]) -> str | None:
        if intent == "explicar_funcionalidades":
            return (
                "Eu sou o **ED**, seu assistente educacional inclusivo!\n\n"
                "Minhas principais funcionalidades:\n"
                "• **Informações institucionais verificadas:** horários, contatos, FAQs e apoio do "
                "Núcleo de Acessibilidade (NAI) nos campi São Leopoldo e Porto Alegre.\n"
                "• **Conteúdos de disciplinas e aprofundamento:** Geografia, Matemática, Ciência da "
                "Computação, Ciências, História e Português.\n"
                "• **Vídeos educativos com legendas:** curadoria por assunto.\n"
                "• **Acessibilidade multimodal:** entrada por voz, leitura em voz alta (TTS), "
                "tradução em Libras (VLibras), alto contraste WCAG e modo de texto simplificado."
            )

        if intent == "buscar_conteudo_disciplina":
            return self._handle_buscar_conteudo_disciplina(entities)

        if intent == "aprofundar_topico":
            return self._handle_aprofundar_topico(entities)

        if intent == "consultar_informacao_institucional":
            return self._handle_institucional(entities)

        if intent == "buscar_video_educacional":
            return self._handle_videos(entities)

        return None

    def _handle_buscar_conteudo_disciplina(self, entities: dict[str, Any]) -> str:
        disciplina = (entities.get("disciplina") or "").strip().lower()
        if not disciplina:
            discs = self.content_service.list_disciplinas()
            names = "\n".join(f"• **{d['nome']}**" for d in discs)
            return f"Posso trazer conteúdos estruturados das seguintes disciplinas:\n{names}\n\nQual disciplina você quer estudar?"

        payload = self.content_service.get_conteudos(disciplina)
        if not payload:
            return f"Não encontrei a disciplina **{disciplina}** na base institucional."

        summary = self.content_service.format_topics_summary(payload)
        return (
            f"📚 **Conteúdos de {payload['disciplina']}**\n\n"
            f"{summary}\n\n"
            "Quer que eu aprofunde algum desses tópicos ou prefere uma explicação simplificada?"
        )

    def _handle_aprofundar_topico(self, entities: dict[str, Any]) -> str | None:
        topico = (entities.get("topico") or "").strip()
        if not topico:
            return "Sobre qual tópico você gostaria de se aprofundar? (Ex.: escala cartográfica, coordenadas, fotossíntese, WCAG)"

        data = self.content_service.get_aprofundamento(topico)
        if not data:
            return None

        detalhamento = data.get("detalhamento") or {}
        etapas = detalhamento.get("etapas") or []
        curiosidades = detalhamento.get("curiosidades") or []
        refs = detalhamento.get("referencias") or []

        parts = [f"🔎 **Aprofundamento — {data['topico']}** ({data.get('disciplina', 'Geral')})", data.get("descricao", "")]
        if etapas:
            parts.append("**Passo a passo:**\n" + "\n".join(f"{i}. {e}" for i, e in enumerate(etapas, 1)))
        if curiosidades:
            parts.append("**Dica / Curiosidade:**\n" + "\n".join(f"• {c}" for c in curiosidades))
        if refs:
            parts.append(
                "**Referências confiáveis:**\n"
                + "\n".join(f"• [{r['titulo']}]({r['url']})" for r in refs)
            )
        return "\n\n".join(p for p in parts if p)

    def _handle_institucional(self, entities: dict[str, Any]) -> str:
        local = (entities.get("local") or "").strip().lower()
        campus = (entities.get("campus") or "").strip()
        info = (entities.get("info") or "").strip().lower()

        if not local and not campus and (not info or info == "horarios"):
            return self._format_locais(self.content_service.list_locais())

        if not local and not campus and info:
            return f"Para consultar **{info.upper()}**, informe o **local** e o **campus** (ex.: *FAQ da biblioteca em São Leopoldo*)."

        if local and not campus:
            return f"Qual campus você deseja consultar para **{local}**? (Opções: **São Leopoldo** ou **Porto Alegre**)"

        if not local and campus:
            action = f"ver {info} de" if info else "consultar"
            return f"Certo! Em **{campus}**, qual setor você deseja {action}? (Ex.: biblioteca, secretaria, acessibilidade, financeiro ou laboratórios)"

        data = self.content_service.get_local_details(local=local, campus=campus, info_kind=info or "horarios")
        if not data:
            return f"Não encontrei registros para **{local}** no campus **{campus}**."

        if info == "faq":
            return self._format_faq(data)
        if info == "contatos":
            return self._format_contatos(data)
        return self._format_horarios(data)

    def _handle_videos(self, entities: dict[str, Any]) -> str:
        assunto = (entities.get("assunto") or "").strip()
        if not assunto:
            return "Sobre qual assunto você quer assistir vídeos educativos? (Ex.: Geografia, Matemática, Acessibilidade Web, Fotossíntese)"

        videos = self.content_service.search_videos(assunto)
        if not videos:
            return f"Ainda não tenho vídeos catalogados sobre **{assunto}** na base institucional."

        lines = [f"🎬 **Vídeos educativos sugeridos sobre {assunto}:**"]
        for video in videos:
            lines.append(f"• [{video['titulo']}]({video['url']}) — {video.get('descricao', '')}")
        return "\n".join(lines)

    @staticmethod
    def _format_locais(data: dict[str, Any]) -> str:
        campi = data.get("campi") or []
        lines = ["🏛️ **Setores institucionais disponíveis por campus:**"]
        for campus in campi:
            locais = ", ".join(loc["nome"] for loc in campus.get("locais", []))
            lines.append(f"• **{campus['campus']}**: {locais}")
        lines.append("\nExemplo: *\"Quais os horários da biblioteca em São Leopoldo?\"*")
        return "\n".join(lines)

    @staticmethod
    def _format_horarios(data: dict[str, Any]) -> str:
        horarios = data.get("horarios") or {}
        acess = data.get("acessibilidade") or []
        lines = [f"🏛️ **{data['local']} — {data['campus']}**"]
        if data.get("descricao_curta"):
            lines.append(data["descricao_curta"])
        lines.append(
            f"🕒 **Horários:** Seg–Sex {horarios.get('segunda_sexta', '-')}; "
            f"Sáb {horarios.get('sabado', '-')}; Dom {horarios.get('domingo', '-')}."
        )
        if acess:
            lines.append("**Recursos de Acessibilidade:**\n" + "\n".join(f"• {a}" for a in acess))
        return "\n\n".join(lines)

    @staticmethod
    def _format_faq(data: dict[str, Any]) -> str:
        faq_items = data.get("faq") or []
        if not faq_items:
            return f"Não há perguntas frequentes cadastradas para **{data['local']} ({data['campus']})**."
        lines = [f"❓ **FAQ — {data['local']} ({data['campus']})**"]
        for idx, item in enumerate(faq_items, 1):
            lines.append(f"{idx}. **{item['pergunta']}**\n   → {item['resposta_simplificada']}")
        return "\n\n".join(lines)

    @staticmethod
    def _format_contatos(data: dict[str, Any]) -> str:
        lines = [f"📞 **Contatos — {data['local']} ({data['campus']})**"]
        fields = [
            ("email", "E-mail"),
            ("telefone", "Telefone"),
            ("endereco", "Endereço"),
            ("site", "Site"),
            ("mapa_url", "Mapa"),
        ]
        for key, label in fields:
            if data.get(key):
                lines.append(f"• **{label}:** {data[key]}")
        acess = data.get("acessibilidade") or []
        if acess:
            lines.append("\n**Acessibilidade no local:**\n" + "\n".join(f"• {a}" for a in acess))
        return "\n".join(lines)
