from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    DashboardStatsView,
    PurchaseViewSet,
    SaleViewSet,
    StockMovementViewSet,
)

router = DefaultRouter()

router.register('sales', SaleViewSet)
router.register('purchases', PurchaseViewSet)
router.register('stock-movements', StockMovementViewSet)

urlpatterns = [
    path('dashboard/stats/', DashboardStatsView.as_view(), name='dashboard_stats'),
    path('', include(router.urls)),
]