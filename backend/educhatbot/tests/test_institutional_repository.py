from unittest.mock import MagicMock, patch

from educhatbot.repositories import InstitutionalKnowledgeRepository
from educhatbot.services import EducationalContentService


def test_institutional_repository_queries_and_normalization():
    repo = InstitutionalKnowledgeRepository()

    assert repo.normalize_key("  São Leopoldo  ") == "sao leopoldo"
    assert repo.normalize_key(None) == ""
    assert repo.get_institution_info()["nome"]

    campi = repo.list_campi()
    assert len(campi) == 2

    biblio = repo.find_local("Biblioteca", "São Leopoldo")
    assert biblio is not None
    assert biblio["campus"] == "São Leopoldo"
    assert biblio["horarios"]["segunda_sexta"]

    nai_poa = repo.find_local("NAI", "POA")
    assert nai_poa is not None
    assert nai_poa["campus"] == "Porto Alegre"

    assert repo.find_local("", "Porto Alegre") is None
    assert repo.find_local("biblioteca", "Campus Inexistente") is None
    assert repo.find_local("setor-inexistente", "Porto Alegre") is None

    discs = repo.list_disciplinas()
    assert len(discs) >= 6
    assert repo.normalize_disciplina("MAT") == "matematica"
    assert repo.normalize_disciplina("desconhecida") == "desconhecida"
    assert repo.normalize_disciplina("") == ""

    geo = repo.get_conteudos("geog")
    assert geo is not None
    assert geo["disciplina"] == "Geografia"
    assert repo.get_conteudos("inexistente") is None

    escala = repo.get_aprofundamento("escala cartográfica")
    assert escala is not None
    assert escala["id"] == "escala"
    assert repo.get_aprofundamento("") is None
    assert repo.get_aprofundamento("topico-que-nao-existe") is None

    videos = repo.search_videos("wcag")
    assert len(videos) >= 1
    assert repo.search_videos("") == []


def test_educational_content_service_embedded_and_external_fallback():
    service = EducationalContentService(external_base_url="")
    assert service.data_source_mode == "embedded-institutional-base"
    summary = service.get_catalog_summary()
    assert len(summary["disciplinas"]) >= 6
    assert len(summary["campi"]) == 2
    assert service.get_aprofundamento("") is None

    formatted = service.format_topics_summary(service.get_conteudos("geografia") or {})
    assert "Escala Cartográfica" in formatted

    # External API success path
    ext_service = EducationalContentService(external_base_url="http://mock-uni.local/api")
    assert ext_service.data_source_mode == "external-api"

    ok_resp = MagicMock(status_code=200)
    ok_resp.json.return_value = {"disciplinas": [{"id": "fisica", "nome": "Física"}]}
    with patch("educhatbot.services.educational_content_service.httpx.get", return_value=ok_resp):
        assert ext_service.list_disciplinas() == [{"id": "fisica", "nome": "Física"}]

    # External API failure falls back transparently to embedded base
    with patch(
        "educhatbot.services.educational_content_service.httpx.get",
        side_effect=RuntimeError("offline"),
    ):
        assert len(ext_service.list_disciplinas()) >= 6
        assert ext_service.get_local_details("biblioteca", "São Leopoldo", "horarios") is not None
        assert ext_service.get_aprofundamento("fotossintese") is not None
        assert len(ext_service.search_videos("matematica")) >= 1
