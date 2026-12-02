from django.contrib import admin

from .models import (
    Purchase,
    PurchaseItem,
    Sale,
    SaleItem,
    StockMovement,
)


class SaleItemInline(admin.TabularInline):
    model = SaleItem
    extra = 1


class PurchaseItemInline(admin.TabularInline):
    model = PurchaseItem
    extra = 1


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ('reference_number', 'customer_name', 'total_amount', 'status', 'sale_date')
    list_filter = ('status',)
    search_fields = ('reference_number', 'customer_name')
    inlines = [SaleItemInline]


@admin.register(Purchase)
class PurchaseAdmin(admin.ModelAdmin):
    list_display = ('reference_number', 'supplier', 'total_amount', 'status', 'purchase_date')
    list_filter = ('status',)
    search_fields = ('reference_number',)
    inlines = [PurchaseItemInline]


@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = ('product', 'movement_type', 'quantity', 'reference', 'created_at')
    list_filter = ('movement_type',)
    search_fields = ('reference',)