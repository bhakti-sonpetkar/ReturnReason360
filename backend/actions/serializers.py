
from rest_framework import serializers
from .models import CorrectiveAction


class CorrectiveActionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CorrectiveAction
        fields = "__all__"
        read_only_fields = ["created_at", "updated_at"]
