from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from django.db.models import F

from products.models import Category, Product

from .models import Purchase, Sale, StockMovement
from .serializers import (
    PurchaseSerializer,
    SaleSerializer,
    StockMovementSerializer,
)


class SaleViewSet(viewsets.ModelViewSet):

    queryset = (
        Sale.objects
        .select_related('created_by')
        .prefetch_related('items__product')
        .order_by('-sale_date')
    )
    serializer_class = SaleSerializer
    permission_classes = [IsAuthenticated]


class PurchaseViewSet(viewsets.ModelViewSet):

    queryset = (
        Purchase.objects
        .select_related('created_by', 'supplier')
        .prefetch_related('items__product')
        .order_by('-purchase_date')
    )
    serializer_class = PurchaseSerializer
    permission_classes = [IsAuthenticated]


class StockMovementViewSet(viewsets.ModelViewSet):

    queryset = (
        StockMovement.objects
        .select_related('product', 'created_by')
        .order_by('-created_at')
    )
    serializer_class = StockMovementSerializer
    permission_classes = [IsAuthenticated]


class DashboardStatsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            products_count = Product.objects.count()
        except Exception:
            products_count = 0

        try:
            categories_count = Category.objects.count()
        except Exception:
            categories_count = 0

        try:
            low_stock = Product.objects.filter(
                quantity__lte=F('reorder_level')
            ).count()
        except Exception:
            low_stock = 0

        try:
            sales_count = Sale.objects.count()
        except Exception:
            sales_count = 0

        try:
            purchases_count = Purchase.objects.count()
        except Exception:
            purchases_count = 0

        return Response({
            'products': products_count,
            'categories': categories_count,
            'stock': products_count,
            'sales': sales_count,
            'purchases': purchases_count,
            'low_stock': low_stock,
        })