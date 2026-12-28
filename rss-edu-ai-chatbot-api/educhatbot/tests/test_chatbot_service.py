import pytest

from educhatbot.services import ChatbotService, FeedbackService, GenerativeService, NLUService


@pytest.mark.django_db
def test_chatbot_orchestration_all_paths():
    fb_service = FeedbackService()
    bot = ChatbotService(
        nlu_service=NLUService(api_key="", feedback_service=fb_service),
        generative_service=GenerativeService(api_key=""),
        feedback_service=fb_service,
    )

    # 1. Onboarding & greeting (no AI badge)
    greet = bot.get_response("Oi")
    assert greet["intent"] == "saudacao"
    assert greet["ai_generated"] is False

    onboarding = bot.get_response("O que você pode fazer por mim?")
    assert onboarding["intent"] == "explicar_funcionalidades"
    assert onboarding["ai_generated"] is False

    # 2. Direct simplification (deep-dive, institutional sector, vs generative)
    inst_simp = bot.get_response("escala cartográfica", simplify=True)
    assert inst_simp["simplified"] is True
    assert inst_simp["ai_generated"] is False

    lib_simp = bot.get_response(
        "Quais são os horários e recursos de acessibilidade da biblioteca em São Leopoldo?",
        simplify=True,
    )
    assert lib_simp["simplified"] is True
    assert lib_simp["ai_generated"] is False
    assert "Biblioteca Central" in lib_simp["answer"]

    gen_simp = bot.get_response("Como fazer resumo de livro?", simplify=True)
    assert gen_simp["simplified"] is True
    assert gen_simp["ai_generated"] is True

    # 3. Institutional queries (list, missing context, horarios, faq, contatos)
    all_locs = bot.get_response("Quais locais existem?")
    assert "São Leopoldo" in all_locs["answer"]

    ask_campus = bot.get_response("Horário da biblioteca")
    assert "Qual campus" in ask_campus["answer"]

    ask_local = bot.get_response("Informações em Porto Alegre")
    assert "qual setor" in ask_local["answer"]

    ask_info_only = bot.get_response("Quero ver o FAQ")
    assert "informe o **local**" in ask_info_only["answer"]

    horarios = bot.get_response("Horários da biblioteca em São Leopoldo")
    assert "Biblioteca Central" in horarios["answer"]
    assert horarios["ai_generated"] is False

    faq = bot.get_response("FAQ do NAI em São Leopoldo")
    assert "FAQ" in faq["answer"]

    contatos = bot.get_response("Contatos da secretaria em Porto Alegre")
    assert "Contatos" in contatos["answer"]

    # 4. Disciplines, deep dive, and videos
    disc_list = bot.get_response("Quais disciplinas existem?")
    assert "Geografia" in disc_list["answer"]

    geo = bot.get_response("Conteúdos de geografia")
    assert "Escala Cartográfica" in geo["answer"]

    deep = bot.get_response("Explique fotossíntese")
    assert "Aprofundamento" in deep["answer"]
    assert deep["ai_generated"] is False

    videos = bot.get_response("Quero vídeos de matemática")
    assert "Vídeos educativos" in videos["answer"]

    videos_empty = bot.get_response("Quero vídeos")
    assert "Sobre qual assunto" in videos_empty["answer"]

    # 5. Generative fallback with transparency badge + history context
    gen = bot.get_response(
        "Como organizar minha semana de provas?",
        last_messages=[{"role": "user", "text": "Oi"}, {"role": "bot", "text": "Olá"}],
    )
    assert gen["intent"] == "generativo"
    assert gen["ai_generated"] is True

    # 6. Negative feedback recovery cycle (consumed once)
    fb_service.submit_feedback(
        session_id=7,
        user_message="Como estudar melhor?",
        chatbot_response="...",
        helpful=False,
        detected_intent="generativo",
    )
    recovered = bot.get_response("Como estudar melhor?", session_id=7)
    assert recovered["intent"] == "feedback_recovery"
    assert recovered["recovery_applied"] is True
    assert recovered["ai_generated"] is True

    # Second call no longer triggers recovery because feedback was consumed
    after = bot.get_response("Oi", session_id=7)
    assert after["intent"] == "saudacao"
    assert after["recovery_applied"] is False
