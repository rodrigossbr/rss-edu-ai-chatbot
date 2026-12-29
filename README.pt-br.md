<div align="center">
  <img src="./rss-edu-ai-chatbot-web/public/img/logo-with-name.png" alt="RSS Edu AI Chatbot" width="240" />
  <h1>RSS Edu AI Chatbot</h1>
  <p><strong>Assistente Educacional Inclusivo com IA (ED) para Alunos com Deficiência Visual e Auditiva — Angular 21, Django 5.2, Google Gemini 3.5 Flash Lite, WCAG 2.1 AAA, Web Speech (STT/TTS) &amp; VLibras</strong></p>

  <p><a href="./README.md">Read in English (EN)</a></p>

  [![Live Demo](https://img.shields.io/badge/Demo%20ao%20Vivo-GitHub%20Pages-0284c7?style=flat-square&logo=githubpages&logoColor=white)](https://rodrigossbr.github.io/rss-edu-ai-chatbot/?lang=pt)
  [![Swagger API](https://img.shields.io/badge/Swagger%20API-Cloud%20Run-85EA2D?style=flat-square&logo=swagger&logoColor=black)](https://rss-edu-ai-chatbot-api-488835362735.us-central1.run.app/api/docs/)
  [![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=flat-square&logo=angular&logoColor=white)](https://angular.dev/)
  [![Django](https://img.shields.io/badge/Django-5.2%20%2B%20DRF-092E20?style=flat-square&logo=django&logoColor=white)](https://www.djangoproject.com/)
  [![Gemini](https://img.shields.io/badge/Google%20GenAI-Gemini%203.5%20Flash%20Lite-4285F4?style=flat-square&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
  [![Cloud Run](https://img.shields.io/badge/Google%20Cloud%20Run-Pronto-4285F4?style=flat-square&logo=googlecloud&logoColor=white)](https://cloud.google.com/run)
  [![Acessibilidade](https://img.shields.io/badge/Acessibilidade-WCAG%202.1%20%2F%20AAA%20%2B%20VLibras-10B981?style=flat-square)](https://www.w3.org/WAI/standards-guidelines/wcag/)
  [![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow.svg?style=flat-square)](./LICENSE)
</div>

---

> [!IMPORTANT]
> **Projeto de Educação Inclusiva:** Esta plataforma open-source oferece um assistente educacional com IA (**ED**) desenvolvido especificamente para apoiar **estudantes com deficiência visual e auditiva**. Toda a arquitetura prioriza **inclusão digital, acessibilidade nativa (WCAG 2.1 / AAA), tradução em Libras (VLibras), interação por voz (STT/TTS), transparência de IA e privacidade anônima**.

---

## ♿ Pilares de Inclusão e Acessibilidade

| Público-Alvo | Recursos Implementados |
| :--- | :--- |
| **Deficiência Visual (Cegueira e Baixa Visão)** | Navegação completa por teclado (`Tab` + *skip link*), **anúncio de foco por voz** opcional (`appFocusTts`), **ditado por voz (Web Speech STT)**, **síntese de voz em blocos (TTS)** com ajuste de velocidade (`0.85x–1.4x`), escala tipográfica (`90%–135%`) e tema **Alto Contraste WCAG AAA** (`#000000` / `#FFFFFF` / `#FFFF00`). |
| **Deficiência Auditiva (Surdez)** | Botão explícito **"Ver em Libras"** em cada resposta conectado ao **VLibras**, catálogo curado de **vídeos educativos legendados**, modo **Texto Simplificado** (frases curtas e objetivas, sem jargões) e sinalização visual clara de origem da informação. |
| **Ética em IA e Privacidade** | Toda resposta gerada por IA generativa recebe o selo explícito **`"Texto gerado por IA generativa"`** (visual, semântico via ARIA e **narrado em áudio** antes da leitura TTS). O ciclo de feedback adaptativo utiliza apenas um `session_id` anônimo, sem coleta de dados pessoais (PII). |

---

## 🧠 Arquitetura Híbrida (Base Institucional + IA Generativa)

Para evitar alucinações em horários, contatos de campi ou serviços do Núcleo de Acessibilidade (NAI), o assistente **ED** orquestra um fluxo híbrido em 5 estágios:

```mermaid
flowchart TD
  User["Estudante (Teclado / Voz STT / Leitor de Tela)"] --> UI["Frontend Angular 21 Inclusivo<br/>(WCAG AAA • TTS • VLibras • @rssbr/state-store)"]
  UI -->|"POST /api/ask (Cloud Run)"| API["Backend Django 5.2 + DRF<br/>(OpenAPI / Swagger UI)"]
  UI -.->|"Fallback automático no GitHub Pages"| Demo["LocalDemoEngineService<br/>(Modo Demo Interativo)"]
  API --> Simpl{"1. Simplificação Direta?"}
  Simpl -->|"Sim"| SimpOut["Resposta Simplificada (Institucional ou Generativa)"]
  Simpl -->|"Não"| NLU["2. NLU Service<br/>(Gemini 3.5 Flash Lite Structured Output<br/>+ Fallback Determinístico PT-BR)"]
  NLU --> FB{"3. Feedback Negativo<br/>Pendente na Sessão?"}
  FB -->|"Sim"| Rec["Recuperação Adaptativa<br/>(Reformula de modo mais simples e evita intent rejeitada)"]
  FB -->|"Não"| Inst{"4. Dado Institucional ou<br/>Acadêmico Estruturado?"}
  Inst -->|"Sim"| KB["Institutional Repository<br/>(Base JSON Embarcada Rica<br/>ou API REST de Universidade)"]
  Inst -->|"Não"| Gen["5. Generative Service<br/>(Gemini 3.5 Flash Lite + Selo de Transparência de IA)"]
```

### Base Institucional Embarcada na Nuvem + Integração com API Universitária

Para rodar diretamente em **Google Cloud Run** e **GitHub Pages** sem depender de servidores de mock locais, a API já inclui uma **base institucional rica e embarcada** (`rss-edu-ai-chatbot-api/educhatbot/data/institutional_knowledge.json`):
- **2 Campi (São Leopoldo e Porto Alegre)** com setores inclusivos (**NAI — Núcleo de Acessibilidade e Inclusão**, Biblioteca Central com Braille/DAISY/NVDA, Secretaria Acadêmica, Financeiro e Laboratórios).
- **6 Disciplinas** (*Geografia, Matemática, Ciência da Computação / WCAG, Ciências, História e Português*) e **9 Tópicos de Aprofundamento** com resumos simplificados prontos.
- **6 Temas de Vídeos Educacionais Legendados**.

Caso deseje conectar a API REST real de uma universidade, basta definir a variável de ambiente `EDU_CONTENT_BASE_URL` — o `InstitutionalRepository` consulta os endpoints externos automaticamente e mantém a base embarcada como fallback seguro.

---

## 🚀 Como Executar Localmente

### Opção 1 — Docker Compose

```bash
docker compose up --build
```

- **Documentação Swagger da API:** `http://localhost:8000/api/docs/`
- **Health Check:** `http://localhost:8000/api/health`

### Opção 2 — Backend e Frontend Separados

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
> Mesmo sem uma `GEMINI_API_KEY`, tanto o backend Django quanto a demo no GitHub Pages funcionam integralmente usando o motor determinístico de NLU e a base institucional embarcada.

---

## ☁️ Deploy no Google Cloud Run + GitHub Pages

1. **Provisionar o Google Cloud Run:**
   - Execute [`rss-edu-ai-chatbot-api/infra/setup-gcp.sh`](./rss-edu-ai-chatbot-api/infra/setup-gcp.sh) no Google Cloud Shell (ou consulte [`rss-edu-ai-chatbot-api/infra/cloud-run-service.yaml`](./rss-edu-ai-chatbot-api/infra/cloud-run-service.yaml)) para habilitar Artifact Registry, Secret Manager (`rss-edu-ai-django-secret`, `rss-edu-ai-gemini-key`) e Workload Identity Federation.
   - Cadastre `GCP_SERVICE_ACCOUNT` e `GCP_WORKLOAD_IDENTITY_PROVIDER` em **GitHub → Settings → Secrets and variables → Actions → Secrets**.
2. **Conectar o GitHub Pages ao Cloud Run:**
   - Após o deploy do backend via `.github/workflows/deploy-backend.yml`, salve a URL gerada em **Actions → Variables** como `API_BASE_URL`.
   - Habilite **Settings → Pages → Source: GitHub Actions**. O workflow `.github/workflows/deploy-demo.yml` publica o frontend conectado ao Cloud Run — e alterna automaticamente para o **Modo Demo Interativo** caso o backend esteja indisponível.

---

## 🔌 Endpoints da API REST

| Método | Endpoint | Descrição |
| :---: | :--- | :--- |
| `GET` | `/api/health` | Status do serviço, modelo Gemini ativo e origem da base (`embedded` ou `external`) |
| `GET` | `/api/session` | Emite um `session_id` numérico anônimo para rastreamento de feedback |
| `POST` | `/api/ask` | Pipeline híbrido principal (NLU, consulta institucional, simplificação, recuperação adaptativa e IA generativa) |
| `POST` | `/api/feedback` | Registra avaliação anônima (útil / não gostei) para adaptar respostas futuras |
| `GET` | `/api/catalog` | Lista campi, setores, disciplinas e tópicos disponíveis |
| `GET` | `/api/docs/` | Interface Swagger interativa (OpenAPI 3 via `drf-spectacular`) |

---

## 🧪 Qualidade e Testes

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

## 📂 Estrutura do Monorepo

| Módulo | Responsabilidade | Principais Recursos | Documentação |
| :--- | :--- | :--- | :--- |
| [`rss-edu-ai-chatbot-api`](./rss-edu-ai-chatbot-api) | API REST (Django 5.2 + DRF) | NLU híbrido (Gemini 3.5 Flash Lite Structured Outputs + fallback PT-BR), base institucional embarcada + suporte a API universitária, recuperação adaptativa, OpenAPI/Swagger UI | [README da API](./rss-edu-ai-chatbot-api/README.md) |
| [`rss-edu-ai-chatbot-web`](./rss-edu-ai-chatbot-web) | Interface Web Inclusiva (Angular 21) | Alto Contraste WCAG AAA, Web Speech API (STT/TTS), anúncio de foco por teclado (`appFocusTts`), VLibras, Texto Simplificado, selo de transparência de IA, `@rssbr/state-store`, fallback interativo no GitHub Pages | [README do Web](./rss-edu-ai-chatbot-web/README.md) |
| [`rss-edu-ai-chatbot-api/infra`](./rss-edu-ai-chatbot-api/infra) e [`docker-compose.yml`](./docker-compose.yml) | Orquestração Cloud & Local | Manifesto Google Cloud Run, script `setup-gcp.sh` (WIF), Docker Compose com PostgreSQL + API | — |

```text
rss-edu-ai-chatbot/
├── rss-edu-ai-chatbot-api/
│   ├── config/                 # Configurações Django 5.2, URLs, WSGI/ASGI
│   ├── educhatbot/
│   │   ├── controllers/        # Endpoints DRF (health, session, ask, feedback, catalog)
│   │   ├── data/               # Base institucional embarcada (JSON)
│   │   ├── repositories/       # FeedbackRepository e InstitutionalRepository
│   │   ├── serializers/        # Validação de payload e schemas OpenAPI
│   │   ├── services/           # Chatbot, NLU (Gemini 3.5), Generative, Content, Feedback
│   │   └── tests/              # Suíte completa em pytest
│   ├── infra/                  # Manifesto Cloud Run YAML e script setup-gcp.sh (1-click)
│   ├── Dockerfile              # Container otimizado para Cloud Run (Gunicorn + Whitenoise)
│   └── requirements.txt
├── rss-edu-ai-chatbot-web/
│   ├── public/                 # Logos RSS e favicons
│   └── src/app/
│       ├── core/               # Models, prefs @rssbr/state-store, API, TTS, STT, VLibras, Demo Engine
│       ├── pages/chat-page/    # Chat inclusivo com ED e modal Sobre o Projeto
│       └── shared/             # FocusTtsDirective e SafeMarkdownPipe
└── .github/workflows/          # CI, deploy GitHub Pages e deploy Cloud Run
```

<div align="center">
  <hr>
  <p>Desenvolvido com 💻 e ☕ por <strong>Rodrigo S. Santos</strong></p>
  <img src="https://img.shields.io/badge/Local-Imbé%2C%20RS-blue?style=flat-square&logo=googlemaps&logoColor=white" alt="Local">
  <a href="mailto:rodrigoss.br%40gmail.com" target="_blank">
    <img src="https://img.shields.io/badge/Email-rodrigoss.br%40gmail.com-green?style=flat-square&logo=gmail&logoColor=white" alt="Email">
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=flat-square&logo=opensourceinitiative&logoColor=white" alt="Licença: MIT">
  </a>
  <p>© 2026 Todos os direitos reservados.</p>
</div>
