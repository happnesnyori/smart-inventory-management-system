from rest_framework import serializers

from products.models import Product

from .models import (
    Purchase,
    PurchaseItem,
    Sale,
    SaleItem,
    StockMovement,
)


class SaleItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    subtotal = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = SaleItem
        fields = (
            'id',
            'product',
            'product_name',
            'quantity',
            'unit_price',
            'subtotal',
        )


class SaleSerializer(serializers.ModelSerializer):

    items = SaleItemSerializer(many=True)
    created_by_name = serializers.CharField(
        source='created_by.name',
        read_only=True
    )

    class Meta:
        model = Sale
        fields = (
            'id',
            'reference_number',
            'customer_name',
            'sale_date',
            'total_amount',
            'status',
            'created_by_name',
            'items',
        )
        read_only_fields = ('sale_date', 'total_amount', 'status')

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        request = self.context.get('request')

        total = 0
        for item in items_data:
            total += item['quantity'] * item['unit_price']

        sale = Sale.objects.create(
            created_by=request.user,
            total_amount=total,
            **validated_data
        )

        for item in items_data:
            SaleItem.objects.create(sale=sale, **item)

        return sale


class PurchaseItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    class Meta:
        model = PurchaseItem
        fields = (
            'id',
            'product',
            'product_name',
            'quantity',
            'unit_cost',
        )


class PurchaseSerializer(serializers.ModelSerializer):

    items = PurchaseItemSerializer(many=True)

    class Meta:
        model = Purchase
        fields = (
            'id',
            'supplier',
            'reference_number',
            'purchase_date',
            'total_amount',
            'status',
            'items',
        )
        read_only_fields = ('purchase_date', 'total_amount', 'status')

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        request = self.context.get('request')

        total = 0
        for item in items_data:
            total += item['quantity'] * item['unit_cost']

        purchase = Purchase.objects.create(
            created_by=request.user,
            total_amount=total,
            **validated_data
        )

        for item in items_data:
            PurchaseItem.objects.create(purchase=purchase, **item)

        return purchase


class StockMovementSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    created_by_name = serializers.CharField(
        source='created_by.name',
        read_only=True
    )

    class Meta:
        model = StockMovement
        fields = (
            'id',
            'product',
            'product_name',
            'movement_type',
            'quantity',
            'reference',
            'notes',
            'created_by_name',
            'created_at',
        )
        read_only_fields = ('created_at',)

    def create(self, validated_data):
        request = self.context.get('request')
        movement = StockMovement.objects.create(
            created_by=request.user,
            **validated_data
        )

        product = movement.product
        if movement.movement_type == 'IN':
            product.quantity += movement.quantity
        elif movement.movement_type == 'OUT':
            product.quantity = max(0, product.quantity - movement.quantity)

        product.save()
        return movement