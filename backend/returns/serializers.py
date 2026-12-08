from rest_framework import serializers
from .models import Return


class ReturnSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    class Meta:
        model = Return
        fields = "__all__"