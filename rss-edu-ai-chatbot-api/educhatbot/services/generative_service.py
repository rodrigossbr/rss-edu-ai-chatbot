import logging
from typing import Any

from django.conf import settings
from google import genai
from google.genai import types

logger = logging.getLogger(__name__)


class GenerativeService:
    """Generates inclusive educational responses via Google GenAI (Gemini 3.5 Flash Lite) with safe fallback."""

    def __init__(
        self,
        *,
        api_key: str | None = None,
        model_name: str | None = None,
        client: Any | None = None,
    ) -> None:
        self.api_key = (
            api_key if api_key is not None else getattr(settings, "GEMINI_API_KEY", "")
        ).strip()
        self.model_name = (
            model_name
            if model_name is not None
            else getattr(settings, "GEMINI_MODEL", "gemini-3.5-flash-lite")
        )
        self._client = client if client is not None else (
            genai.Client(api_key=self.api_key) if self.api_key else None
        )

    @property
    def is_llm_enabled(self) -> bool:
        return self._client is not None

    def generate_free_response(
        self,
        user_prompt: str,
        *,
        simplified: bool = False,
        extra_instructions: str = "",
    ) -> str:
        style_rule = (
            "Use frases muito curtas, vocabulário simples, lista em passos numerados e uma analogia "
            "do dia a dia, ideal para leitura por voz (TTS) e tradução em Libras."
            if simplified
            else "Responda em português claro, objetivo, estruturado em tópicos curtos e amigável "
            "para leitores de tela (TTS) e tradução em Libras."
        )

        system_instruction = (
            "Você é o ED, assistente educacional inclusivo projetado para apoiar estudantes com "
            "deficiência visual e auditiva.\n"
            f"{style_rule}\n"
            "REGRA ANTI-ALUCINAÇÃO PARA LINKS:\n"
            "1. NUNCA invente URLs de artigos ou páginas internas.\n"
            "2. Quando sugerir pesquisa complementar, use links de busca seguros "
            "(ex.: https://www.google.com/search?q=...).\n"
            f"{extra_instructions}"
        )

        if self._client is not None:
            try:
                response = self._client.models.generate_content(
                    model=self.model_name,
                    contents=user_prompt,
                    config=types.GenerateContentConfig(
                        temperature=0.4 if not simplified else 0.3,
                        system_instruction=system_instruction,
                    ),
                )
                if response.text:
                    return response.text.strip()
            except Exception as exc:
                logger.warning("Gemini generative call failed; using structured fallback: %s", exc)
                return self._offline_pedagogical_fallback(
                    user_prompt, simplified=simplified, api_error=True
                )

        return self._offline_pedagogical_fallback(
            user_prompt, simplified=simplified, api_error=False
        )

    @staticmethod
    def _offline_pedagogical_fallback(
        user_prompt: str, *, simplified: bool, api_error: bool = False
    ) -> str:
        query_preview = user_prompt.strip().splitlines()[0][:140]
        status_note = (
            "*(O modelo Gemini está temporariamente indisponível ou sem cota no momento; "
            "as consultas institucionais verificadas continuam 100% ativas.)*"
            if api_error
            else "*(Modo sem chave Gemini configurada; as consultas institucionais verificadas "
            "funcionam 100%.)*"
        )
        if simplified:
            return (
                f"✨ **Resumo simplificado sobre *{query_preview}*:**\n"
                "1. Foque na ideia principal em frases curtas e diretas.\n"
                "2. Para horários, contatos, NAI ou disciplinas, informe o setor ou tópico desejado.\n"
                "3. Use **Ouvir** ou **Ver em Libras** para revisar com conforto.\n\n"
                f"{status_note}"
            )

        return (
            f"Recebi sua pergunta sobre **{query_preview}**.\n\n"
            f"{status_note}\n\n"
            "• Dica: experimente perguntar *\"Horários da biblioteca em São Leopoldo\"*, "
            "*\"Contatos do Núcleo de Acessibilidade em Porto Alegre\"* ou "
            "*\"Explique escala cartográfica\"*."
        )
