
from rest_framework.routers import DefaultRouter
from .views import SupplierViewSet, ProductViewSet, BatchViewSet

router = DefaultRouter()

router.register("suppliers", SupplierViewSet)
router.register("products", ProductViewSet)
router.register("batches", BatchViewSet)

urlpatterns = router.urls
