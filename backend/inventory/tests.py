from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Product, Sale


class InventoryApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="demo", password="safe-test-password")
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {Token.objects.create(user=self.user).key}")
        self.product = Product.objects.create(name="Keyboard", sku="KB-001", price=Decimal("25.00"), quantity=8)

    def test_sale_deducts_stock_and_snapshots_price(self):
        response = self.client.post(reverse("sale-list"), {
            "product": self.product.pk,
            "quantity": 3,
            "customer_name": "Walk-in",
        }, format="json")

        self.assertEqual(response.status_code, 201)
        self.product.refresh_from_db()
        self.assertEqual(self.product.quantity, 5)
        sale = Sale.objects.get()
        self.assertEqual(sale.unit_price, Decimal("25.00"))
        self.assertEqual(sale.total_amount, Decimal("75.00"))

    def test_sale_rejects_quantity_above_stock(self):
        response = self.client.post(reverse("sale-list"), {
            "product": self.product.pk,
            "quantity": 9,
        }, format="json")

        self.assertEqual(response.status_code, 400)
        self.product.refresh_from_db()
        self.assertEqual(self.product.quantity, 8)
        self.assertFalse(Sale.objects.exists())

    def test_product_endpoints_require_authentication(self):
        self.client.credentials()
        response = self.client.get(reverse("product-list"))
        self.assertEqual(response.status_code, 401)
