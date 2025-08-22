from django.shortcuts import render
from django.db import transaction

from rest_framework import viewsets, mixins, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token

from .models import Supplier, Product, Stock, Order, OrderItem
from .serializers import (
    SupplierSerializer, ProductSerializer, ProductCreateSerializer,
    OrderSerializer, OrderCreateSerializer
)
from .permissions import IsAdminOrReadOnly
from .exceptions import InsufficientStock


# -------------------------
# Product API
# -------------------------
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("supplier", "stock")
    permission_classes = [IsAdminOrReadOnly]

    def get_serializer_class(self):
        if self.action == "create":
            return ProductCreateSerializer
        return ProductSerializer


# -------------------------
# Order API
# -------------------------
class OrderViewSet(mixins.ListModelMixin,
                   mixins.CreateModelMixin,
                   viewsets.GenericViewSet):
    queryset = Order.objects.prefetch_related("items__product__stock")
    serializer_class = OrderSerializer

    def create(self, request, *args, **kwargs):
        create_ser = OrderCreateSerializer(data=request.data)
        create_ser.is_valid(raise_exception=True)
        data = create_ser.validated_data

        with transaction.atomic():
            order = Order.objects.create(customer_name=data["customer_name"])
            total = 0

            for item in data["items"]:
                product = Product.objects.select_for_update().get(pk=item["product_id"])
                stock = product.stock  # OneToOne

                qty = item["quantity"]
                if stock.quantity < qty:
                    raise InsufficientStock(
                        f"Insufficient stock for {product.sku}. Available={stock.quantity}, requested={qty}."
                    )

                stock.quantity -= qty
                stock.save(update_fields=["quantity"])  # triggers updated_at

                unit_price = product.price
                line_total = unit_price * qty
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=qty,
                    unit_price=unit_price,
                    line_total=line_total,
                )
                total += line_total

            order.total_amount = total
            order.status = Order.CONFIRMED
            order.save(update_fields=["total_amount", "status"])

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


# -------------------------
# Custom Login API
# -------------------------
class CustomAuthToken(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data,
                                           context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)

        # Simple username-based role logic
        role = "Admin" if user.username.lower() == "admin" else "User"

        return Response({
            'token': token.key,
            'user': {
                'username': user.username,
                'role': role
            }
        }, status=status.HTTP_200_OK)

















# from django.shortcuts import render
# from django.db import transaction

# # Create your views here.
# from rest_framework import viewsets, mixins, status
# from rest_framework.response import Response
# from rest_framework.decorators import action
# from .models import Supplier, Product, Stock, Order, OrderItem
# from .serializers import (
#     SupplierSerializer, ProductSerializer, ProductCreateSerializer,
#     OrderSerializer, OrderCreateSerializer
# )
# from .permissions import IsAdminOrReadOnly
# from .exceptions import InsufficientStock

# class ProductViewSet(viewsets.ModelViewSet):
#     queryset = Product.objects.select_related("supplier", "stock")
#     permission_classes = [IsAdminOrReadOnly]

#     def get_serializer_class(self):
#         if self.action == "create":
#             return ProductCreateSerializer
#         return ProductSerializer

# class OrderViewSet(mixins.ListModelMixin,
#                    mixins.CreateModelMixin,
#                    viewsets.GenericViewSet):
#     queryset = Order.objects.prefetch_related("items__product__stock")
#     serializer_class = OrderSerializer

#     def create(self, request, *args, **kwargs):
#         create_ser = OrderCreateSerializer(data=request.data)
#         create_ser.is_valid(raise_exception=True)
#         data = create_ser.validated_data

#         with transaction.atomic():
#             order = Order.objects.create(customer_name=data["customer_name"])
#             total = 0

#             for item in data["items"]:
#                 product = Product.objects.select_for_update().get(pk=item["product_id"])
#                 stock = product.stock  # OneToOne

#                 qty = item["quantity"]
#                 if stock.quantity < qty:
#                     raise InsufficientStock(
#                         f"Insufficient stock for {product.sku}. Available={stock.quantity}, requested={qty}."
#                     )

#                 stock.quantity -= qty
#                 stock.save(update_fields=["quantity"])  # triggers updated_at

#                 unit_price = product.price
#                 line_total = unit_price * qty
#                 OrderItem.objects.create(
#                     order=order,
#                     product=product,
#                     quantity=qty,
#                     unit_price=unit_price,
#                     line_total=line_total,
#                 )
#                 total += line_total

#             order.total_amount = total
#             order.status = Order.CONFIRMED
#             order.save(update_fields=["total_amount", "status"])

#         return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
