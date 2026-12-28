from drf_spectacular.utils import extend_schema
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from ..serializers import SessionResponseSerializer
from ..services import FeedbackService


class SessionView(APIView):
    """Generates an anonymous incremental session_id (privacy by design, zero PII)."""

    @extend_schema(responses=SessionResponseSerializer, tags=["Sessão"])
    def get(self, request: Request) -> Response:
        service = FeedbackService()
        return Response({"session_id": service.get_next_session_id()})
