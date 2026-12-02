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
        low_stock = Product.objects.filter(
            quantity__lte=F('reorder_level')
        ).count()

        return Response({
            'products': Product.objects.count(),
            'categories': Category.objects.count(),
            'stock': Product.objects.count(),
            'sales': Sale.objects.count(),
            'purchases': Purchase.objects.count(),
            'low_stock': low_stock,
        })