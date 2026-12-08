
from rest_framework import serializers


class ReturnAnalysisInputSerializer(serializers.Serializer):
    return_id = serializers.IntegerField(required=True)
