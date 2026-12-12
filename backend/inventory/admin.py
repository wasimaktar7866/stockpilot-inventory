from django.contrib import admin

from .models import Product, Sale, Supplier


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "sku", "price", "quantity", "supplier")
    search_fields = ("name", "sku")
    list_filter = ("supplier",)


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "phone")
    search_fields = ("name", "email")


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ("id", "product", "quantity", "total_amount", "created_by", "created_at")
    list_filter = ("created_at",)
