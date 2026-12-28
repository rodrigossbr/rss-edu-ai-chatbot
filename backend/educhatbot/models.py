from django.db import models


class Feedback(models.Model):
    """Stores anonymous interaction feedback for adaptive NLU and recovery."""

    session_id = models.IntegerField(null=True, blank=True, db_index=True)
    user_question = models.TextField()
    bot_answer = models.TextField()
    helpful = models.BooleanField(null=True, blank=True)
    detected_intent = models.CharField(max_length=100, null=True, blank=True)
    consumed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Feedback(id={self.id}, session={self.session_id}, helpful={self.helpful})"
