from django.db import transaction
from rest_framework import serializers

from .models import Product, Sale, Supplier


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = ["id", "name", "email", "phone", "created_at"]
        read_only_fields = ["id", "created_at"]


class ProductSerializer(serializers.ModelSerializer):
    supplier_name = serializers.CharField(source="supplier.name", read_only=True, default=None)
    stock_value = serializers.SerializerMethodField()
    is_low_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id", "name", "sku", "description", "price", "quantity",
            "low_stock_threshold", "supplier", "supplier_name", "stock_value",
            "is_low_stock", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_stock_value(self, instance):
        return f"{instance.price * instance.quantity:.2f}"

    def get_is_low_stock(self, instance):
        return instance.quantity <= instance.low_stock_threshold


class SaleSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    sku = serializers.CharField(source="product.sku", read_only=True)
    created_by_username = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = Sale
        fields = [
            "id", "product", "product_name", "sku", "quantity", "unit_price",
            "total_amount", "customer_name", "created_by_username", "created_at",
        ]
        read_only_fields = ["id", "unit_price", "total_amount", "created_by_username", "created_at"]

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value

    def create(self, validated_data):
        with transaction.atomic():
            product = Product.objects.select_for_update().get(pk=validated_data["product"].pk)
            quantity = validated_data["quantity"]
            if quantity > product.quantity:
                raise serializers.ValidationError({"quantity": "Not enough stock available."})
            sale = Sale.objects.create(
                product=product,
                quantity=quantity,
                unit_price=product.price,
                total_amount=product.price * quantity,
                customer_name=validated_data.get("customer_name", ""),
                created_by=self.context["request"].user,
            )
            product.quantity -= quantity
            product.save(update_fields=["quantity", "updated_at"])
            return sale
