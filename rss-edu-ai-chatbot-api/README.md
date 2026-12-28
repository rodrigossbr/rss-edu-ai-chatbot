# rss-edu-ai-chatbot-api

Backend REST API (**Python 3.13 + Django 5.2 + Django REST Framework + Google GenAI**) powering the inclusive educational assistant **ED**.

## Key Features
- **Hybrid NLU & Generative Engine:** `google-genai` (`gemini-3.5-flash-lite`) with Pydantic Structured Outputs and deterministic PT-BR fallback when `GEMINI_API_KEY` is omitted.
- **Rich Embedded Institutional Base:** `educhatbot/data/institutional_knowledge.json` (São Leopoldo & Porto Alegre campi, NAI, Biblioteca, Secretaria, Financeiro, Laboratórios, 6 disciplines, 9 deep-dive topics, captioned videos) plus optional external university REST API integration via `EDU_CONTENT_BASE_URL`.
- **Adaptive Recovery & Transparency:** Anonymous `session_id` negative feedback loop + explicit `ai_generated` flag on every generative response.
- **OpenAPI / Swagger UI:** Served automatically at `/api/docs/`.

## Local Commands
```bash
python -m venv .venv
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver 0.0.0.0:8000

# Quality
ruff check .
pytest --cov=educhatbot --cov-report=term-missing
```
