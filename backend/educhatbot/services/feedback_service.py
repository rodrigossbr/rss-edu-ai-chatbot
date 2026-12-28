from difflib import SequenceMatcher

from ..models import Feedback
from ..repositories import FeedbackRepository


class FeedbackService:
    """Manages feedback persistence, similarity lookup, and NLU intent penalization."""

    def __init__(self, repository: FeedbackRepository | None = None) -> None:
        self.repository = repository or FeedbackRepository()

    def get_next_session_id(self) -> int:
        return self.repository.get_next_session_id()

    def submit_feedback(
        self,
        *,
        feedback_id: int | None = None,
        session_id: int | None = None,
        user_message: str | None = None,
        chatbot_response: str | None = None,
        helpful: bool | None = None,
        detected_intent: str | None = None,
    ) -> Feedback:
        existing = self.repository.get_by_id(feedback_id) if feedback_id else None
        if existing:
            if session_id is not None:
                existing.session_id = session_id
            if user_message is not None:
                existing.user_question = user_message[:500]
            if chatbot_response is not None:
                existing.bot_answer = chatbot_response[:500]
            if helpful is not None:
                existing.helpful = helpful
            if detected_intent is not None:
                existing.detected_intent = detected_intent
            return self.repository.save(existing)

        feedback = Feedback(
            session_id=session_id,
            user_question=(user_message or "")[:500],
            bot_answer=(chatbot_response or "")[:500],
            helpful=helpful,
            detected_intent=detected_intent,
        )
        return self.repository.save(feedback)

    def get_all_feedback(self) -> list[Feedback]:
        return self.repository.get_all()

    def mark_consumed(self, feedback: Feedback) -> Feedback:
        return self.repository.mark_consumed(feedback)

    def get_last_unconsumed_negative(self, session_id: int | None) -> Feedback | None:
        return self.repository.get_last_unconsumed_negative(session_id)

    def session_needs_simplify(self, session_id: int | None) -> bool:
        last = self.repository.get_last_for_session(session_id)
        return bool(last and last.helpful is False)

    def find_similar_negative_feedbacks(
        self,
        user_message: str,
        min_score: float = 0.65,
        limit: int = 3,
    ) -> list[Feedback]:
        if not user_message.strip():
            return []

        candidates = self.repository.list_recent_negatives()
        query = user_message.strip().lower()
        scored: list[tuple[float, Feedback]] = []

        for fb in candidates:
            prev = (fb.user_question or "").strip().lower()
            score = SequenceMatcher(None, query, prev).ratio()
            if score >= min_score:
                scored.append((score, fb))

        scored.sort(key=lambda item: item[0], reverse=True)
        return [fb for _, fb in scored[:limit]]

    def get_negative_intents_for_similar_text(
        self,
        text: str,
        min_score: float = 0.70,
    ) -> list[str]:
        if not text.strip():
            return []

        negatives = self.repository.list_recent_negatives_with_intent()
        query = text.strip().lower()
        rejected: set[str] = set()

        for fb in negatives:
            prev = (fb.user_question or "").strip().lower()
            score = SequenceMatcher(None, query, prev).ratio()
            if score >= min_score and fb.detected_intent:
                rejected.add(fb.detected_intent)

        return sorted(rejected)
