# AGENTS.md — RSS Edu AI Chatbot

## Project Overview
`rss-edu-ai-chatbot` is an **inclusive educational AI chatbot** (assistant **ED**) modernized from the Unisinos 2025 Computer Science thesis *"Chatbot Educacional com Inteligência Artificial e Acessibilidade para Alunos com Deficiência Visual e Auditiva"*.

- **API (`rss-edu-ai-chatbot-api/`):** Python 3.13, Django 5.2, Django REST Framework, `drf-spectacular` (OpenAPI/Swagger), `google-genai` (Gemini 2.5 Flash Structured Outputs with deterministic fallback), embedded institutional knowledge base (`educhatbot/data/institutional_knowledge.json`) with optional external REST API override (`EDU_CONTENT_BASE_URL`), PostgreSQL / SQLite, Docker + Google Cloud Run.
- **Web (`rss-edu-ai-chatbot-web/`):** Angular 21 (Standalone, Signals, `OnPush`), `@rssbr/state-store` for persisted accessibility preferences, WCAG 2.1 / AAA High Contrast, Web Speech API (STT/TTS), VLibras, AI Transparency badges, adaptive feedback loop, and GitHub Pages interactive fallback (`LocalDemoEngineService`).

## Engineering Standards
- **Default branch:** `master`
- **Angular:** Strict TypeScript (`no any`), Standalone + Signals + `OnPush`, one folder per tested unit (`*.spec.ts` colocated), no standalone helper functions outside classes, ~100% test coverage with Vitest, 0 ESLint errors, 0 build warnings.
- **Python / Django:** Layered architecture (`controllers` → `services` → `repositories` → `models`), `ruff check`, `pytest` with high coverage.
- **Accessibility (Non-Negotiable):**
  - Every generative AI response MUST carry explicit transparency markers (`ai_generated: true`, visual badge, ARIA semantics, and TTS audio warning).
  - Never collect PII — feedback and adaptive recovery use anonymous `session_id` only.
  - Keep Dark, Light, and WCAG AAA High Contrast themes synchronized via CSS custom properties.

## Verification Commands
```bash
# Web (Angular 21)
cd rss-edu-ai-chatbot-web
npm run lint
npm run test:coverage
npm run build:gh-pages

# API (Django 5.2)
cd rss-edu-ai-chatbot-api
ruff check .
pytest
```
