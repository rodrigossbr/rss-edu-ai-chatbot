import pytest

from educhatbot.services import FeedbackService


@pytest.mark.django_db
def test_feedback_service_crud_similarity_and_recovery_flags():
    service = FeedbackService()

    assert service.get_next_session_id() == 1
    assert service.get_last_unconsumed_negative(None) is None
    assert service.session_needs_simplify(None) is False
    assert service.find_similar_negative_feedbacks("") == []
    assert service.get_negative_intents_for_similar_text("") == []

    created = service.submit_feedback(
        session_id=1,
        user_message="Onde fica a biblioteca?",
        chatbot_response="Resposta inicial",
        helpful=False,
        detected_intent="consultar_informacao_institucional",
    )
    assert created.id is not None
    assert str(created).startswith("Feedback(")
    assert service.get_next_session_id() == 2
    assert service.session_needs_simplify(1) is True

    # Update existing feedback record
    updated = service.submit_feedback(
        feedback_id=created.id,
        session_id=1,
        user_message="Onde fica a biblioteca central?",
        chatbot_response="Resposta atualizada",
        helpful=False,
        detected_intent="consultar_informacao_institucional",
    )
    assert updated.id == created.id
    assert len(service.get_all_feedback()) == 1

    # Similarity & rejected intents lookup
    similar = service.find_similar_negative_feedbacks("Onde fica a biblioteca central")
    assert len(similar) == 1
    rejected = service.get_negative_intents_for_similar_text("Onde fica a biblioteca central")
    assert rejected == ["consultar_informacao_institucional"]

    # Consume negative feedback
    pending = service.get_last_unconsumed_negative(1)
    assert pending is not None
    service.mark_consumed(pending)
    assert service.get_last_unconsumed_negative(1) is None
