
from rest_framework import viewsets
from .models import Supplier, Product, Batch
from .serializers import (
    SupplierSerializer,
    ProductSerializer,
    BatchSerializer
)


class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all().order_by("-id")
    serializer_class = SupplierSerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by("-id")
    serializer_class = ProductSerializer


class BatchViewSet(viewsets.ModelViewSet):
    queryset = Batch.objects.select_related(
        "product", "supplier"
    ).all().order_by("-id")
    serializer_class = BatchSerializer
