
from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import ReturnViewSet
from .ai_views import analyze_return_api

router = DefaultRouter()
router.register("returns", ReturnViewSet, basename="returns")

urlpatterns = [
    path("returns/analyze/", analyze_return_api, name="analyze-complaint"),
] + router.urls
