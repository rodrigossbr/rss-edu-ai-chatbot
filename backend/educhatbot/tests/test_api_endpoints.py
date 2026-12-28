import pytest
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_api_endpoints_end_to_end():
    client = APIClient()

    # Health
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    # Catalog
    catalog = client.get("/api/catalog")
    assert catalog.status_code == 200
    assert len(catalog.json()["disciplinas"]) >= 6

    # Session
    session = client.get("/api/session")
    assert session.status_code == 200
    session_id = session.json()["session_id"]
    assert session_id == 1

    # Ask validation error + valid institutional query
    bad_ask = client.post("/api/ask", data={"text": ""}, format="json")
    assert bad_ask.status_code == 400

    good_ask = client.post(
        "/api/ask",
        data={"session_id": session_id, "text": "Horários da biblioteca em Porto Alegre"},
        format="json",
    )
    assert good_ask.status_code == 200
    body = good_ask.json()
    assert body["ai_generated"] is False
    assert body["source_type"] == "institutional"

    # Feedback POST + validation + GET
    bad_fb = client.post("/api/feedback", data={"session_id": "invalid"}, format="json")
    assert bad_fb.status_code == 400

    created_fb = client.post(
        "/api/feedback",
        data={
            "session_id": session_id,
            "user_question": "Horários da biblioteca",
            "bot_answer": body["answer"][:200],
            "helpful": True,
            "detected_intent": body["intent"],
        },
        format="json",
    )
    assert created_fb.status_code == 201

    list_fb = client.get("/api/feedback")
    assert list_fb.status_code == 200
    assert len(list_fb.json()) == 1
