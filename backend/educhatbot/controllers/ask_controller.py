from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from ..serializers import AskRequestSerializer, BotMessageResponseSerializer
from ..services import ChatbotService


class AskView(APIView):
    """Main conversational endpoint orchestrating NLU, feedback recovery, institutional data, and Gemini."""

    @extend_schema(
        request=AskRequestSerializer,
        responses=BotMessageResponseSerializer,
        tags=["Chat"],
    )
    def post(self, request: Request) -> Response:
        serializer = AskRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        validated = serializer.validated_data
        chatbot = ChatbotService()
        result = chatbot.get_response(
            validated["text"],
            session_id=validated.get("session_id"),
            simplify=validated.get("simplify", False),
            last_messages=validated.get("last_messages", []),
        )
        return Response(BotMessageResponseSerializer(result).data, status=status.HTTP_200_OK)
