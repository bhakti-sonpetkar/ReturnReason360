
from django.contrib import admin
from django.urls import path, include

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView
)

from returns.ai_views import analyze_return_api


urlpatterns = [
    path("admin/", admin.site.urls),

    # Gemini AI endpoint (separate URL)
    path(
        "api/ai/analyze/",
        analyze_return_api,
        name="analyze-return"
    ),

    # CRUD APIs
    path("api/", include("products.urls")),
    path("api/", include("returns.urls")),
    path("api/", include("actions.urls")),

    # Swagger
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui"
    ),
]
