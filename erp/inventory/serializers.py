from rest_framework import serializers
from .models import Supplier, Product, Stock, Order, OrderItem

class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = ["id", "name", "email", "phone"]

class StockSerializer(serializers.ModelSerializer):
    class Meta:
        model = Stock
        fields = ["quantity", "updated_at"]

class ProductSerializer(serializers.ModelSerializer):
    stock = StockSerializer(read_only=True)
    supplier_id = serializers.PrimaryKeyRelatedField(
        queryset=Supplier.objects.all(), source="supplier", allow_null=True, required=False
    )
    class Meta:
        model = Product
        fields = ["id", "sku", "name", "description", "price", "supplier_id", "stock"]

class ProductCreateSerializer(serializers.ModelSerializer):
    initial_quantity = serializers.IntegerField(min_value=0, required=False, default=0)
    supplier_id = serializers.PrimaryKeyRelatedField(
        queryset=Supplier.objects.all(), source="supplier", allow_null=True, required=False
    )
    class Meta:
        model = Product
        fields = ["sku", "name", "description", "price", "supplier_id", "initial_quantity"]
    def create(self, validated_data):
        qty = validated_data.pop("initial_quantity", 0)
        product = Product.objects.create(**validated_data)
        Stock.objects.create(product=product, quantity=qty)
        return product

class OrderItemCreateSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)

class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    class Meta:
        model = OrderItem
        fields = ["id", "product", "quantity", "unit_price", "line_total"]

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    class Meta:
        model = Order
        fields = ["id", "customer_name", "status", "total_amount", "created_at", "items"]

class OrderCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=150)
    items = OrderItemCreateSerializer(many=True)
    def validate(self, data):
        if not data.get("items"):
            raise serializers.ValidationError("Order must contain at least one item.")
        return data