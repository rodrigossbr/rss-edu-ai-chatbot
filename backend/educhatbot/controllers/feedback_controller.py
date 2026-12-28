from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from ..serializers import FeedbackRequestSerializer, FeedbackResponseSerializer
from ..services import FeedbackService


class FeedbackView(APIView):
    """Stores and lists anonymous feedback used by the adaptive NLU recovery loop."""

    @extend_schema(responses=FeedbackResponseSerializer(many=True), tags=["Feedback"])
    def get(self, request: Request) -> Response:
        service = FeedbackService()
        items = service.get_all_feedback()
        return Response(FeedbackResponseSerializer(items, many=True).data)

    @extend_schema(
        request=FeedbackRequestSerializer,
        responses=FeedbackResponseSerializer,
        tags=["Feedback"],
    )
    def post(self, request: Request) -> Response:
        serializer = FeedbackRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        service = FeedbackService()
        saved = service.submit_feedback(
            feedback_id=data.get("id"),
            session_id=data.get("session_id"),
            user_message=data.get("user_question"),
            chatbot_response=data.get("bot_answer"),
            helpful=data.get("helpful"),
            detected_intent=data.get("detected_intent"),
        )
        return Response(
            FeedbackResponseSerializer(saved).data,
            status=status.HTTP_201_CREATED,
        )
