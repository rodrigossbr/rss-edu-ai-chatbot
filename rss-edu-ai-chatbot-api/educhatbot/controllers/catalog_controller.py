from drf_spectacular.utils import extend_schema
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from ..services import EducationalContentService


class CatalogView(APIView):
    """Exposes available institutional sectors and academic subjects for onboarding and transparency."""

    @extend_schema(tags=["Catálogo Institucional"])
    def get(self, request: Request) -> Response:
        service = EducationalContentService()
        return Response(service.get_catalog_summary())
