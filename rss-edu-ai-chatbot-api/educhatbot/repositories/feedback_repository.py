from django.db.models import Max

from ..models import Feedback


class FeedbackRepository:
    """Data-access layer for anonymous session feedback records."""

    def get_by_id(self, feedback_id: int) -> Feedback | None:
        return Feedback.objects.filter(id=feedback_id).first()

    def save(self, feedback: Feedback) -> Feedback:
        feedback.save()
        return feedback

    def get_all(self) -> list[Feedback]:
        return list(Feedback.objects.all().order_by("-created_at"))

    def get_next_session_id(self) -> int:
        max_id = Feedback.objects.aggregate(max_session=Max("session_id")).get("max_session")
        return (max_id or 0) + 1

    def get_last_unconsumed_negative(self, session_id: int | None) -> Feedback | None:
        if not session_id:
            return None
        return (
            Feedback.objects.filter(session_id=session_id, helpful=False, consumed=False)
            .order_by("-created_at")
            .first()
        )

    def get_last_for_session(self, session_id: int | None) -> Feedback | None:
        if not session_id:
            return None
        return Feedback.objects.filter(session_id=session_id).order_by("-created_at").first()

    def list_recent_negatives(self, limit: int = 200) -> list[Feedback]:
        return list(Feedback.objects.filter(helpful=False).order_by("-created_at")[:limit])

    def list_recent_negatives_with_intent(self, limit: int = 200) -> list[Feedback]:
        return list(
            Feedback.objects.filter(helpful=False)
            .exclude(detected_intent__isnull=True)
            .exclude(detected_intent__exact="")
            .order_by("-created_at")[:limit]
        )

    def mark_consumed(self, feedback: Feedback) -> Feedback:
        feedback.consumed = True
        feedback.save(update_fields=["consumed"])
        return feedback
