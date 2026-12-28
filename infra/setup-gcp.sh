#!/usr/bin/env bash
set -euo pipefail

# Provisionamento 1-click do backend rss-edu-ai-chatbot no Google Cloud Run
# Execute no Google Cloud Shell após criar/selecionar seu projeto GCP.

PROJECT_ID="${PROJECT_ID:-rss-edu-ai-chatbot}"
REGION="${REGION:-us-central1}"
GITHUB_REPO="${GITHUB_REPO:-rodrigossbr/rss-edu-ai-chatbot}"
SERVICE_NAME="rss-edu-ai-chatbot-api"
REPO_NAME="rss-edu-ai-chatbot"
SA_NAME="github-deployer"

gcloud config set project "${PROJECT_ID}"
PROJECT_NUMBER=$(gcloud projects describe "${PROJECT_ID}" --format="value(projectNumber)")

echo "1) Habilitando APIs necessárias..."
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  iam.googleapis.com \
  iamcredentials.googleapis.com \
  secretmanager.googleapis.com

echo "2) Criando repositório no Artifact Registry..."
gcloud artifacts repositories create "${REPO_NAME}" \
  --repository-format=docker \
  --location="${REGION}" \
  --description="Imagens Docker do rss-edu-ai-chatbot" 2>/dev/null || true

echo "3) Criando Service Account e permissões para GitHub Actions..."
gcloud iam service-accounts create "${SA_NAME}" \
  --display-name="GitHub Actions Deployer (rss-edu-ai-chatbot)" 2>/dev/null || true

SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
sleep 5

for ROLE in roles/run.admin roles/artifactregistry.writer roles/iam.serviceAccountUser roles/cloudbuild.builds.editor; do
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA_EMAIL}" \
    --role="${ROLE}" --quiet >/dev/null
done

echo "4) Configurando Workload Identity Federation (OIDC)..."
gcloud iam workload-identity-pools create "github-pool" \
  --location="global" \
  --display-name="GitHub Actions Pool" 2>/dev/null || true

gcloud iam workload-identity-pools providers create-oidc "github-provider" \
  --location="global" \
  --workload-identity-pool="github-pool" \
  --display-name="GitHub OIDC Provider" \
  --attribute-mapping="google.subject=assertion.sub,attribute.actor=assertion.actor,attribute.repository=assertion.repository" \
  --attribute-condition="assertion.repository=='${GITHUB_REPO}'" \
  --issuer-uri="https://token.actions.githubusercontent.com" 2>/dev/null || true

gcloud iam service-accounts add-iam-policy-binding "${SA_EMAIL}" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github-pool/attribute.repository/${GITHUB_REPO}" \
  --quiet >/dev/null

echo "5) Build inicial e deploy no Cloud Run..."
IMAGE_URI="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO_NAME}/api:latest"
gcloud builds submit ./backend --tag "${IMAGE_URI}"

gcloud run deploy "${SERVICE_NAME}" \
  --image "${IMAGE_URI}" \
  --region "${REGION}" \
  --platform managed \
  --allow-unauthenticated \
  --memory 512Mi \
  --min-instances 0 \
  --max-instances 3 \
  --set-env-vars "DJANGO_DEBUG=false,DJANGO_ALLOWED_HOSTS=.run.app,CORS_ALLOWED_ORIGINS=https://rodrigossbr.github.io,GEMINI_MODEL=gemini-2.5-flash"

SERVICE_URL=$(gcloud run services describe "${SERVICE_NAME}" --region "${REGION}" --format="value(status.url)")

echo ""
echo "=== CONFIGURE EM GITHUB -> SETTINGS -> SECRETS AND VARIABLES -> ACTIONS ==="
echo "[SECRETS]"
echo "GCP_SERVICE_ACCOUNT=${SA_EMAIL}"
echo "GCP_WORKLOAD_IDENTITY_PROVIDER=projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github-pool/providers/github-provider"
echo "GEMINI_API_KEY=<SUA_CHAVE_GEMINI>"
echo "DJANGO_SECRET_KEY=$(openssl rand -hex 32)"
echo ""
echo "[VARIABLES]"
echo "GCP_PROJECT_ID=${PROJECT_ID}"
echo "GCP_REGION=${REGION}"
echo "API_BASE_URL=${SERVICE_URL}"
