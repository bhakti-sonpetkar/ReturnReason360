
from rest_framework import viewsets
from .models import CorrectiveAction
from .serializers import CorrectiveActionSerializer


class CorrectiveActionViewSet(viewsets.ModelViewSet):
    queryset = CorrectiveAction.objects.select_related(
        "return_record"
    ).all().order_by("-id")

    serializer_class = CorrectiveActionSerializer
