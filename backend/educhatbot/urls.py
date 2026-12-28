from django.urls import path

from .controllers import AskView, CatalogView, FeedbackView, HealthView, SessionView

urlpatterns = [
    path("health", HealthView.as_view(), name="health"),
    path("session", SessionView.as_view(), name="session"),
    path("ask", AskView.as_view(), name="ask"),
    path("feedback", FeedbackView.as_view(), name="feedback"),
    path("catalog", CatalogView.as_view(), name="catalog"),
]
