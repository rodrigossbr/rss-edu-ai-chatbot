# Changelog

All notable changes to **RSS Edu AI Chatbot** will be documented in this file.

## [1.0.0] - 2026-12-28

### Added
- Unified full-stack monorepo (`rss-edu-ai-chatbot-api/` + `rss-edu-ai-chatbot-web/`) modernizing the Unisinos 2025 inclusive education thesis (*Chatbot Educacional com Inteligência Artificial e Acessibilidade para Alunos com Deficiência Visual e Auditiva*).
- **Backend (Django 5.2 + DRF + Google GenAI):**
  - Migrated to the official `google-genai` SDK targeting `gemini-2.5-flash` with Pydantic Structured Outputs and deterministic PT-BR fallback when `GEMINI_API_KEY` is omitted.
  - Replaced mandatory Mockoon dependency with a rich embedded institutional knowledge base (`institutional_knowledge.json`) covering São Leopoldo & Porto Alegre campi, NAI (Núcleo de Acessibilidade e Inclusão), 6 academic disciplines, 9 deep-dive topics with simplified summaries, and captioned video catalogs — while preserving optional external university REST API integration via `EDU_CONTENT_BASE_URL`.
  - Added `/api/health`, `/api/session`, `/api/ask`, `/api/feedback`, `/api/catalog`, and interactive OpenAPI/Swagger UI at `/api/docs/`.
  - Added Google Cloud Run deployment manifest (`rss-edu-ai-chatbot-api/infra/cloud-run-service.yaml`), setup script (`rss-edu-ai-chatbot-api/infra/setup-gcp.sh`), and `docker-compose.yml`.
- **Frontend (Angular 21 + `@rssbr/state-store`):**
  - Inclusive chat workspace with **ED** assistant, Dark/Light + **WCAG AAA High Contrast** theme, scalable typography (`90%–135%`), Web Speech API dictation (STT) and synthesis (TTS), keyboard focus announcements (`appFocusTts`), explicit **VLibras** translation per message, **Simplified Text** mode, explicit **AI Transparency** badges + audio notice, and adaptive negative-feedback recovery.
  - Built-in `LocalDemoEngineService` for zero-backend interactive testing on GitHub Pages with automatic Cloud Run API detection.
- **CI/CD & Quality:**
  - GitHub Actions workflows for CI (`ci.yml`), GitHub Pages (`deploy-demo.yml`), and Google Cloud Run (`deploy-backend.yml`).
