from rest_framework.routers import DefaultRouter

from .views import ProductViewSet, SaleViewSet, SupplierViewSet

router = DefaultRouter()
router.register("products", ProductViewSet)
router.register("suppliers", SupplierViewSet)
router.register("sales", SaleViewSet, basename="sale")

urlpatterns = router.urls
