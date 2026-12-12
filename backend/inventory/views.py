from rest_framework import mixins, viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Product, Sale, Supplier
from .serializers import ProductSerializer, SaleSerializer, SupplierSerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("supplier").all()
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ["name", "sku", "description"]
    ordering_fields = ["name", "price", "quantity", "created_at"]


class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ["name", "email"]
    ordering_fields = ["name", "created_at"]


class SaleViewSet(mixins.ListModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = Sale.objects.select_related("product", "created_by").all()
    serializer_class = SaleSerializer
    permission_classes = [IsAuthenticated]
    ordering_fields = ["created_at", "total_amount"]
