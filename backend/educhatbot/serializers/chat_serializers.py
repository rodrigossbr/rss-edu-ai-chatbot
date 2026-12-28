from rest_framework import serializers


class HistoryMessageSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=["user", "bot"])
    text = serializers.CharField(allow_blank=True)


class AskRequestSerializer(serializers.Serializer):
    text = serializers.CharField(min_length=1, max_length=2000)
    session_id = serializers.IntegerField(required=False, allow_null=True)
    simplify = serializers.BooleanField(required=False, default=False)
    last_messages = HistoryMessageSerializer(many=True, required=False, default=list)


class BotMessageResponseSerializer(serializers.Serializer):
    answer = serializers.CharField()
    intent = serializers.CharField()
    source_type = serializers.ChoiceField(choices=["institutional", "generative", "system"])
    ai_generated = serializers.BooleanField()
    simplified = serializers.BooleanField()
    recovery_applied = serializers.BooleanField()


class FeedbackRequestSerializer(serializers.Serializer):
    id = serializers.IntegerField(required=False, allow_null=True)
    session_id = serializers.IntegerField(required=False, allow_null=True)
    user_question = serializers.CharField(required=False, allow_blank=True, max_length=500)
    bot_answer = serializers.CharField(required=False, allow_blank=True, max_length=500)
    helpful = serializers.BooleanField(required=False, allow_null=True)
    detected_intent = serializers.CharField(
        required=False, allow_blank=True, allow_null=True, max_length=100
    )


class FeedbackResponseSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    session_id = serializers.IntegerField(allow_null=True)
    user_question = serializers.CharField()
    bot_answer = serializers.CharField()
    helpful = serializers.BooleanField(allow_null=True)
    detected_intent = serializers.CharField(allow_null=True)
    consumed = serializers.BooleanField()
    created_at = serializers.DateTimeField()


class SessionResponseSerializer(serializers.Serializer):
    session_id = serializers.IntegerField()


class HealthResponseSerializer(serializers.Serializer):
    status = serializers.CharField()
    service = serializers.CharField()
    version = serializers.CharField()
    gemini_enabled = serializers.BooleanField()
    gemini_model = serializers.CharField()
    knowledge_source = serializers.CharField()
