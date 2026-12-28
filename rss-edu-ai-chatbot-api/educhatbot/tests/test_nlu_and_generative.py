from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest

from educhatbot.services import FeedbackService, GenerativeService, NLUService


@pytest.mark.django_db
def test_nlu_heuristic_and_gemini_structured_output_paths():
    fb_service = FeedbackService()
    nlu = NLUService(api_key="", feedback_service=fb_service)
    assert nlu.is_llm_enabled is False

    assert nlu.analyze_text("")["intent"] == "desconhecido"
    assert nlu.analyze_text("Oi")["intent"] == "saudacao"
    assert nlu.analyze_text("O que você pode fazer por mim?")["intent"] == "explicar_funcionalidades"
    assert nlu.analyze_text("O que vc pode fazer?")["intent"] == "explicar_funcionalidades"
    assert nlu.analyze_text("Quero vídeos sobre matemática")["intent"] == "buscar_video_educacional"

    inst = nlu.analyze_text("Quais os horários da biblioteca em São Leopoldo?")
    assert inst["intent"] == "consultar_informacao_institucional"
    assert inst["entities"]["local"] == "biblioteca"
    assert inst["entities"]["campus"] == "São Leopoldo"
    assert inst["entities"]["info"] == "horarios"

    faq = nlu.analyze_text("Qual o FAQ da secretaria em Porto Alegre?")
    assert faq["entities"]["info"] == "faq"
    assert faq["entities"]["campus"] == "Porto Alegre"

    contacts = nlu.analyze_text("Telefone do NAI")
    assert contacts["entities"]["local"] == "acessibilidade"
    assert contacts["entities"]["info"] == "contatos"

    assert nlu.analyze_text("Explique escala cartográfica")["intent"] == "aprofundar_topico"
    assert nlu.analyze_text("Quais os 4 princípios de acessibilidade web WCAG?")["intent"] == "aprofundar_topico"
    assert nlu.analyze_text("Quero vídeos sobre culinária")["intent"] == "buscar_video_educacional"
    assert nlu.analyze_text("Quais conteúdos de geografia existem?")["intent"] == "buscar_conteudo_disciplina"
    assert nlu.analyze_text("fotossíntese")["intent"] == "aprofundar_topico"
    assert nlu.analyze_text("Como organizar minha rotina de estudos?")["intent"] == "modo_generativo"

    # Negative feedback penalizes previous intent
    fb_service.submit_feedback(
        session_id=10,
        user_message="Quais os horários da biblioteca em São Leopoldo?",
        chatbot_response="...",
        helpful=False,
        detected_intent="consultar_informacao_institucional",
    )
    penalized = nlu.analyze_text("Quais os horários da biblioteca em São Leopoldo?")
    assert penalized["intent"] == "modo_generativo"

    # Mocked Google GenAI client (success & fallback on error)
    fake_client = MagicMock()
    fake_client.models.generate_content.return_value = SimpleNamespace(
        text='{"intent": "buscar_conteudo_disciplina", "entities": {"disciplina": "MAT"}}'
    )
    llm_nlu = NLUService(api_key="fake-key", client=fake_client, feedback_service=fb_service)
    assert llm_nlu.is_llm_enabled is True
    res = llm_nlu.analyze_text("Me passe conteúdo de MAT")
    assert res["intent"] == "buscar_conteudo_disciplina"
    assert res["entities"]["disciplina"] == "matematica"

    fake_client.models.generate_content.side_effect = RuntimeError("quota")
    fallback_res = llm_nlu.analyze_text("Oi")
    assert fallback_res["intent"] == "saudacao"


def test_generative_service_llm_and_offline_fallback():
    offline = GenerativeService(api_key="")
    assert offline.is_llm_enabled is False
    assert "Modo sem chave Gemini" in offline.generate_free_response("Dicas de estudo")
    assert "Resumo simplificado" in offline.generate_free_response("Dicas", simplified=True)

    fake_client = MagicMock()
    fake_client.models.generate_content.return_value = SimpleNamespace(text="Resposta via Gemini 2.5")
    online = GenerativeService(api_key="fake-key", client=fake_client)
    assert online.is_llm_enabled is True
    assert online.generate_free_response("Explique algoritmos") == "Resposta via Gemini 2.5"

    fake_client.models.generate_content.side_effect = RuntimeError("timeout")
    assert "temporariamente indisponível" in online.generate_free_response("Explique algoritmos")
