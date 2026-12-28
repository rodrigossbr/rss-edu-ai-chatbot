import logging
from typing import Any

import httpx
from django.conf import settings

from ..repositories import InstitutionalKnowledgeRepository

logger = logging.getLogger(__name__)


class EducationalContentService:
    """Provides verified institutional and academic content.

    Uses the built-in structured knowledge base by default (Cloud Run ready, zero Mockoon needed),
    and optionally integrates with an external university REST API when EDU_CONTENT_BASE_URL is set.
    """

    def __init__(
        self,
        repository: InstitutionalKnowledgeRepository | None = None,
        external_base_url: str | None = None,
        timeout_secs: float | None = None,
    ) -> None:
        self.repository = repository or InstitutionalKnowledgeRepository()
        self.external_base_url = (
            external_base_url
            if external_base_url is not None
            else getattr(settings, "EDU_CONTENT_BASE_URL", "")
        ).rstrip("/")
        self.timeout_secs = (
            timeout_secs
            if timeout_secs is not None
            else float(getattr(settings, "EDU_CONTENT_TIMEOUT_SECS", 6.0))
        )

    @property
    def data_source_mode(self) -> str:
        return "external-api" if self.external_base_url else "embedded-institutional-base"

    def get_catalog_summary(self) -> dict[str, Any]:
        return {
            "instituicao": self.repository.get_institution_info(),
            "source_mode": self.data_source_mode,
            "campi": self.list_locais().get("campi", []),
            "disciplinas": self.list_disciplinas(),
        }

    def list_disciplinas(self) -> list[dict[str, Any]]:
        external = self._try_external_get("/disciplinas")
        if external and isinstance(external.get("disciplinas"), list):
            return external["disciplinas"]
        return self.repository.list_disciplinas()

    def normalize_disciplina(self, raw: str | None) -> str:
        return self.repository.normalize_disciplina(raw)

    def get_conteudos(self, disciplina: str) -> dict[str, Any] | None:
        normalized = self.normalize_disciplina(disciplina)
        external = self._try_external_get(
            "/disciplinas/conteudos", params={"disciplina": normalized}
        )
        if external and external.get("topicos"):
            return external
        return self.repository.get_conteudos(normalized)

    def get_aprofundamento(self, topico: str) -> dict[str, Any] | None:
        if not topico.strip():
            return None
        external = self._try_external_get(
            "/disciplinas/conteudos/aprofundamento", params={"topico": topico.strip()}
        )
        if external and "erro" not in external and external.get("topico"):
            return external
        return self.repository.get_aprofundamento(topico)

    def list_locais(self) -> dict[str, Any]:
        external = self._try_external_get("/institucional/locais")
        if external and external.get("campi"):
            return external
        return {"campi": self.repository.list_campi()}

    def get_local_details(self, local: str, campus: str, info_kind: str) -> dict[str, Any] | None:
        endpoint_map = {
            "horarios": "/institucional/horarios",
            "faq": "/institucional/faq",
            "contatos": "/institucional/contatos",
        }
        endpoint = endpoint_map.get(info_kind, "/institucional/horarios")
        external = self._try_external_get(endpoint, params={"local": local, "campus": campus})
        if external and "erro" not in external:
            return external
        return self.repository.find_local(local, campus)

    def search_videos(self, assunto: str) -> list[dict[str, Any]]:
        external = self._try_external_get(
            "/videos/educacional/videos", params={"assunto": assunto.strip()}
        )
        if external and isinstance(external.get("videos"), list):
            return external["videos"]
        return self.repository.search_videos(assunto)

    @staticmethod
    def format_topics_summary(conteudos: dict[str, Any], limit: int = 4) -> str:
        topicos = conteudos.get("topicos") or []
        lines: list[str] = []
        for topic in topicos[:limit]:
            summary = topic.get("resumo_simplificado") or topic.get("resumo") or ""
            line = f"- **{topic.get('titulo', '')}**: {summary}".strip()
            if topic.get("exemplo"):
                line += f" *Ex.: {topic['exemplo']}*"
            lines.append(line)
        return "\n".join(lines)

    def _try_external_get(
        self, path: str, params: dict[str, Any] | None = None
    ) -> dict[str, Any] | None:
        if not self.external_base_url:
            return None
        url = f"{self.external_base_url}{path}"
        try:
            response = httpx.get(url, params=params, timeout=self.timeout_secs)
            if response.status_code == 200:
                payload = response.json()
                if isinstance(payload, dict):
                    return payload
        except Exception as exc:
            logger.warning("External institutional API fallback triggered for %s: %s", url, exc)
        return None
