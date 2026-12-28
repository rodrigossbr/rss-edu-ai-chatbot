from django.contrib import admin

from .models import Feedback


@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ("id", "session_id", "detected_intent", "helpful", "consumed", "created_at")
    list_filter = ("helpful", "consumed", "detected_intent")
    search_fields = ("user_question", "bot_answer")
