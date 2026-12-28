from django.conf import settings
from drf_spectacular.utils import extend_schema
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from ..serializers import HealthResponseSerializer
from ..services import EducationalContentService


class HealthView(APIView):
    """Health check endpoint for Google Cloud Run and frontend connectivity detection."""

    @extend_schema(responses=HealthResponseSerializer, tags=["Sistema"])
    def get(self, request: Request) -> Response:
        content_service = EducationalContentService()
        payload = {
            "status": "ok",
            "service": "rss-edu-ai-chatbot-backend",
            "version": "1.0.0",
            "gemini_enabled": bool(getattr(settings, "GEMINI_API_KEY", "")),
            "gemini_model": getattr(settings, "GEMINI_MODEL", "gemini-3.5-flash-lite"),
            "knowledge_source": content_service.data_source_mode,
        }
        return Response(payload)
