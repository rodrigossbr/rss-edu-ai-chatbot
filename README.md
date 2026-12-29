<div align="center">
  <img src="./rss-edu-ai-chatbot-web/public/img/logo-with-name.png" alt="RSS Edu AI Chatbot" width="240" />
  <h1>RSS Edu AI Chatbot</h1>
  <p><strong>Inclusive Educational AI Assistant (ED) for Visually &amp; Hearing-Impaired Students — Angular 21, Django 5.2, Google Gemini 3.5 Flash Lite, WCAG 2.1 AAA, Web Speech (STT/TTS) &amp; VLibras</strong></p>

  <p><a href="./README.pt-br.md">Leia em Português (PT-BR)</a></p>

  [![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-edu-ai-chatbot/?lang=en)
  [![Swagger API](https://img.shields.io/badge/Swagger%20API-Cloud%20Run-85EA2D?style=flat-square&logo=swagger&logoColor=black)](https://rss-edu-ai-chatbot-api-488835362735.us-central1.run.app/api/docs/)
  [![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![Django](https://img.shields.io/badge/Django-5.2%20%2B%20DRF-092E20?style=flat-square&logo=django&logoColor=white)](https://www.djangoproject.com/)
  [![Gemini](https://img.shields.io/badge/Google%20GenAI-Gemini%203.5%20Flash%20Lite-4285F4?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
  [![Cloud Run](https://img.shields.io/badge/Google%20Cloud%20Run-Ready-4285F4?style=flat-square&logo=googlecloud&logoColor=white)](https://cloud.google.com/run)
  [![Accessibility](https://img.shields.io/badge/Accessibility-WCAG%202.1%20%2F%20AAA%20%2B%20VLibras-10B981?style=flat-square)](https://www.w3.org/WAI/standards-guidelines/wcag/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
</div>

---

> [!IMPORTANT]
> **Inclusive Education Mission:** This open-source platform provides an accessible AI educational assistant (**ED**) designed specifically for **visually and hearing-impaired students**. Every architectural decision prioritizes **digital inclusion, WCAG 2.1 / AAA accessibility, Libras sign-language translation (VLibras), voice interaction (STT/TTS), AI transparency, and anonymous privacy**.

---

## ♿ Inclusive Accessibility Pillars

| Target Audience | Implemented Capabilities |
| :--- | :--- |
| **Visually Impaired / Blind & Low Vision** | Full keyboard navigation (`Tab` + skip-link), optional **keyboard focus TTS announcements** (`appFocusTts`), **Web Speech API voice dictation (STT)** and **chunked speech synthesis (TTS)** with speed control (`0.85x–1.4x`), scalable typography (`90%–135%`), and **WCAG AAA High Contrast** mode (`#000000` / `#FFFFFF` / `#FFFF00`). |
| **Hearing Impaired / Deaf** | Explicit per-message **Brazilian Sign Language translation via VLibras** (*"Ver em Libras"*), curated **captioned educational videos**, **Simplified Text Mode** (short, clear sentences without jargon), and clear visual cues for AI transparency and status. |
| **Ethical AI & Privacy** | Every generative answer carries an explicit **AI Transparency badge** (`"Texto gerado por IA generativa"`) rendered visually, exposed semantically via ARIA, and **spoken aloud** before TTS playback. Adaptive feedback recovery uses only an anonymous `session_id` (zero PII). |

---

## 🧠 Hybrid AI + Institutional Knowledge Architecture

Instead of relying purely on an LLM (risking hallucinations on official campus hours or accessibility services), **ED** combines deterministic institutional knowledge with structured NLU and controlled generative fallback:

```mermaid
flowchart TD
  User["Student (Keyboard / Voice STT / Screen Reader)"] --> UI["Angular 21 Inclusive UI<br/>(WCAG AAA • TTS • VLibras • @rssbr/state-store)"]
  UI -->|"POST /api/ask (Cloud Run)"| API["Django 5.2 + DRF API<br/>(OpenAPI / Swagger UI)"]
  UI -.->|"Automatic fallback on GitHub Pages"| Demo["LocalDemoEngineService<br/>(Offline Interactive Mode)"]
  API --> Simpl{"1. Direct Simplify?"}
  Simpl -->|"Yes"| SimpOut["Simplified Institutional or Generative Answer"]
  Simpl -->|"No"| NLU["2. NLU Service<br/>(Gemini 3.5 Flash Lite Structured Output<br/>+ Deterministic PT-BR Fallback)"]
  NLU --> FB{"3. Unconsumed Negative<br/>Feedback in Session?"}
  FB -->|"Yes"| Rec["Adaptive Recovery<br/>(Simpler Reformulation + Reject Previous Intent)"]
  FB -->|"No"| Inst{"4. Institutional or<br/>Academic Match?"}
  Inst -->|"Yes"| KB["Institutional Repository<br/>(Embedded Rich JSON Base<br/>or External University REST API)"]
  Inst -->|"No"| Gen["5. Generative Service<br/>(Gemini 3.5 Flash Lite + Explicit AI Transparency Flag)"]
```

### Embedded Institutional Base + Optional University REST API

For cloud-native deployment on **Google Cloud Run** and **GitHub Pages**, the API ships with a rich, curated **embedded institutional knowledge base** (`rss-edu-ai-chatbot-api/educhatbot/data/institutional_knowledge.json`) covering:
- **2 Campi (São Leopoldo & Porto Alegre)** with accessible sectors (**NAI — Núcleo de Acessibilidade e Inclusão**, Biblioteca Central with Braille/DAISY/NVDA, Secretaria Acadêmica, Financeiro, Laboratórios).
- **6 Academic Disciplines** (*Geografia, Matemática, Ciência da Computação / WCAG, Ciências, História, Português*) and **9 Deep-Dive Topics** with ready-to-use simplified summaries.
- **6 Curated Captioned Video Topics** for inclusive study.

To connect a real university API in production, simply set `EDU_CONTENT_BASE_URL` — `InstitutionalRepository` automatically queries the external REST endpoints with graceful fallback to the embedded base.

---

## 🚀 Quick Start (Local Development)

### Option 1 — Docker Compose (Full Stack)

```bash
docker compose up --build
```

- **Backend API & Swagger Docs:** `http://localhost:8000/api/docs/`
- **Health Check:** `http://localhost:8000/api/health`

### Option 2 — Frontend & Backend Separately

```bash
# API (Python 3.13 + Django 5.2)
cd rss-edu-ai-chatbot-api
python -m venv .venv
# Linux/macOS: source .venv/bin/activate | Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver 0.0.0.0:8000

# Web (Angular 21)
cd ../rss-edu-ai-chatbot-web
npm install
npm start
```

> [!NOTE]
> Even without a `GEMINI_API_KEY`, both the Django backend and the GitHub Pages frontend run seamlessly using their deterministic PT-BR NLU and institutional fallback engines.

---

## ☁️ Deploying to Google Cloud Run + GitHub Pages

1. **Provision Google Cloud Run (Free Tier friendly):**
   - Run [`rss-edu-ai-chatbot-api/infra/setup-gcp.sh`](./rss-edu-ai-chatbot-api/infra/setup-gcp.sh) in Google Cloud Shell (or review [`rss-edu-ai-chatbot-api/infra/cloud-run-service.yaml`](./rss-edu-ai-chatbot-api/infra/cloud-run-service.yaml)) to enable Artifact Registry, Secret Manager (`rss-edu-ai-django-secret`, `rss-edu-ai-gemini-key`), and Workload Identity Federation for GitHub Actions.
   - Add `GCP_SERVICE_ACCOUNT` and `GCP_WORKLOAD_IDENTITY_PROVIDER` under **GitHub Settings → Secrets and variables → Actions → Secrets**.
2. **Connect GitHub Pages to Cloud Run:**
   - Once `.github/workflows/deploy-backend.yml` deploys the API, save its Cloud Run URL as `API_BASE_URL` under **Actions → Variables**.
   - Enable **Settings → Pages → Source: GitHub Actions**. `.github/workflows/deploy-demo.yml` builds Angular 21 with your Cloud Run URL — and automatically falls back to `LocalDemoEngineService` if the API is offline or unconfigured.

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/health` | Service health, Gemini status, and active knowledge source (`embedded` or `external`) |
| `GET` | `/api/session` | Issues an anonymous integer `session_id` for privacy-preserving feedback tracking |
| `POST` | `/api/ask` | Main hybrid conversational endpoint (NLU, institutional lookup, simplification, adaptive recovery, generative fallback) |
| `POST` | `/api/feedback` | Records anonymous helpful/not-helpful feedback to steer subsequent explanations |
| `GET` | `/api/catalog` | Returns available campi, sectors, disciplines, and deep-dive topics |
| `GET` | `/api/docs/` | Interactive Swagger UI (OpenAPI 3 via `drf-spectacular`) |

---

## 🧪 Quality & Testing

```bash
# Web (Angular 21 + ESLint + Vitest V8 Coverage)
cd rss-edu-ai-chatbot-web
npm run lint
npm run test:coverage
npm run build:gh-pages

# API (Django 5.2 + Ruff + Pytest Coverage)
cd rss-edu-ai-chatbot-api
ruff check .
pytest --cov=educhatbot --cov-report=term-missing
```

---

## 📂 Monorepo Structure

| Module | Responsibility | Key Features | Documentation |
| :--- | :--- | :--- | :--- |
| [`rss-edu-ai-chatbot-api`](./rss-edu-ai-chatbot-api) | REST API (Django 5.2 + DRF) | Hybrid NLU (Gemini 3.5 Flash Lite Structured Outputs + PT-BR fallback), rich embedded institutional base + optional university REST API, adaptive feedback recovery, OpenAPI/Swagger UI | [API README](./rss-edu-ai-chatbot-api/README.md) |
| [`rss-edu-ai-chatbot-web`](./rss-edu-ai-chatbot-web) | Inclusive Web SPA (Angular 21) | WCAG 2.1 / AAA High Contrast, Web Speech API (STT/TTS), keyboard focus announcements (`appFocusTts`), VLibras, Simplified Text, AI Transparency badges, `@rssbr/state-store`, GitHub Pages demo fallback | [Web README](./rss-edu-ai-chatbot-web/README.md) |
| [`rss-edu-ai-chatbot-api/infra`](./rss-edu-ai-chatbot-api/infra) & [`docker-compose.yml`](./docker-compose.yml) | Cloud & Local Orchestration | Google Cloud Run YAML manifest, 1-click GCP WIF setup script, PostgreSQL + API Docker Compose | — |

```text
rss-edu-ai-chatbot/
├── rss-edu-ai-chatbot-api/
│   ├── config/                 # Django 5.2 settings, URLs, WSGI/ASGI
│   ├── educhatbot/
│   │   ├── controllers/        # DRF endpoints (health, session, ask, feedback, catalog)
│   │   ├── data/               # Embedded institutional knowledge base (JSON)
│   │   ├── repositories/       # FeedbackRepository & InstitutionalRepository
│   │   ├── serializers/        # Request/response validation & OpenAPI schemas
│   │   ├── services/           # Chatbot, NLU (Gemini 3.5), Generative, Content, Feedback
│   │   └── tests/              # Comprehensive pytest suite
│   ├── infra/                  # Cloud Run YAML manifest & 1-click GCP WIF setup script
│   ├── Dockerfile              # Cloud Run production container (Gunicorn + Whitenoise)
│   └── requirements.txt
├── rss-edu-ai-chatbot-web/
│   ├── public/                 # RSS brand logos & favicons
│   └── src/app/
│       ├── core/               # Models, @rssbr/state-store prefs, API, TTS, STT, VLibras, Demo Engine
│       ├── pages/chat-page/    # Accessible ED chat workspace & About modal
│       └── shared/             # FocusTtsDirective & SafeMarkdownPipe
└── .github/workflows/          # CI, GitHub Pages deploy, and Cloud Run deploy
```

<div align="center">
  <hr>
  <p>Developed with 💻 and ☕ by <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Location-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Location">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="License: MIT">
  </a>
  <p>© 2026 All rights reserved.</p>
</div>
