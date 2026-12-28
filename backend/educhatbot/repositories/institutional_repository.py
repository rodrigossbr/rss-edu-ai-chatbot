import json
import unicodedata
from pathlib import Path
from typing import Any

DEFAULT_KNOWLEDGE_PATH = (
    Path(__file__).resolve().parent.parent / "data" / "institutional_knowledge.json"
)


class InstitutionalKnowledgeRepository:
    """Loads and queries the built-in structured institutional knowledge base."""

    def __init__(self, data_path: Path | None = None) -> None:
        path = data_path or DEFAULT_KNOWLEDGE_PATH
        self._data: dict[str, Any] = json.loads(path.read_text(encoding="utf-8"))

    @staticmethod
    def normalize_key(value: str | None) -> str:
        if not value:
            return ""
        decomposed = unicodedata.normalize("NFKD", value.strip().lower())
        return "".join(ch for ch in decomposed if not unicodedata.combining(ch))

    def get_institution_info(self) -> dict[str, Any]:
        return dict(self._data.get("instituicao", {}))

    def list_campi(self) -> list[dict[str, Any]]:
        result: list[dict[str, Any]] = []
        for campus in self._data.get("campi", []):
            result.append(
                {
                    "id": campus["id"],
                    "campus": campus["campus"],
                    "locais": [
                        {"id": loc["id"], "nome": loc["nome"]} for loc in campus.get("locais", [])
                    ],
                }
            )
        return result

    def find_local(self, local_query: str, campus_query: str) -> dict[str, Any] | None:
        norm_local = self.normalize_key(local_query)
        norm_campus = self.normalize_key(campus_query)
        if not norm_local or not norm_campus:
            return None

        campus = self._match_campus(norm_campus)
        if not campus:
            return None

        for loc in campus.get("locais", []):
            candidates = [
                self.normalize_key(loc["id"]),
                self.normalize_key(loc["nome"]),
                *(self.normalize_key(a) for a in loc.get("aliases", [])),
            ]
            if any(norm_local == c or norm_local in c or c in norm_local for c in candidates if c):
                return {**loc, "campus": campus["campus"], "local": loc["nome"]}
        return None

    def list_disciplinas(self) -> list[dict[str, Any]]:
        return [
            {
                "id": d["id"],
                "nome": d["nome"],
                "aliases": list(d.get("aliases", [])),
                "total_topicos": len(d.get("topicos", [])),
            }
            for d in self._data.get("disciplinas", [])
        ]

    def normalize_disciplina(self, raw: str | None) -> str:
        norm = self.normalize_key(raw)
        if not norm:
            return ""
        for disc in self._data.get("disciplinas", []):
            candidates = [
                self.normalize_key(disc["id"]),
                self.normalize_key(disc["nome"]),
                *(self.normalize_key(a) for a in disc.get("aliases", [])),
            ]
            if any(norm == c or norm in c for c in candidates if c):
                return disc["id"]
        return norm

    def get_conteudos(self, disciplina_query: str) -> dict[str, Any] | None:
        disc_id = self.normalize_disciplina(disciplina_query)
        for disc in self._data.get("disciplinas", []):
            if disc["id"] == disc_id:
                return {
                    "id": disc["id"],
                    "disciplina": disc["nome"],
                    "topicos": list(disc.get("topicos", [])),
                }
        return None

    def get_aprofundamento(self, topico_query: str) -> dict[str, Any] | None:
        norm = self.normalize_key(topico_query)
        if not norm:
            return None

        for item in self._data.get("aprofundamentos", []):
            candidates = [
                self.normalize_key(item["id"]),
                self.normalize_key(item["topico"]),
                *(self.normalize_key(a) for a in item.get("aliases", [])),
            ]
            if any(norm == c or norm in c or c in norm for c in candidates if c):
                return dict(item)
        return None

    def search_videos(self, assunto_query: str) -> list[dict[str, Any]]:
        norm = self.normalize_key(assunto_query)
        if not norm:
            return []

        matches: list[dict[str, Any]] = []
        for video in self._data.get("videos", []):
            candidates = [
                self.normalize_key(video.get("assunto")),
                self.normalize_key(video.get("titulo")),
                *(self.normalize_key(t) for t in video.get("tags", [])),
            ]
            if any(norm in c or c in norm for c in candidates if c):
                matches.append(dict(video))
        return matches

    def _match_campus(self, norm_campus: str) -> dict[str, Any] | None:
        for campus in self._data.get("campi", []):
            candidates = [
                self.normalize_key(campus["id"]),
                self.normalize_key(campus["campus"]),
                *(self.normalize_key(a) for a in campus.get("aliases", [])),
            ]
            if any(norm_campus == c or norm_campus in c or c in norm_campus for c in candidates if c):
                return campus
        return None
