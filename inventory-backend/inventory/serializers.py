from rest_framework import serializers
from rest_framework.exceptions import ValidationError

from products.models import Product, ProductSellingUnit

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
            'selling_unit',
            'unit_price',
            'quantity_in_base_unit',
            'subtotal',
        )
        read_only_fields = ('quantity_in_base_unit', 'subtotal')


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

        if not items_data:
            raise ValidationError({'items': 'At least one sale item is required.'})

        total = 0
        stock_deductions = []  # (product, quantity_in_base_unit)

        for item in items_data:
            product = item['product']
            quantity = item['quantity']
            unit_price = item['unit_price']

            # Determine the conversion factor for the selling unit used.
            selling_unit_name = item.get('selling_unit') or ''
            to_base_factor = 1
            if product.selling_method == Product.SELLING_METHOD_MULTIPLE:
                try:
                    selling_unit = ProductSellingUnit.objects.get(
                        product=product,
                        unit_name=selling_unit_name,
                    )
                    to_base_factor = selling_unit.to_base_factor
                except ProductSellingUnit.DoesNotExist:
                    raise ValidationError({
                        'items': f'Selling unit "{selling_unit_name}" is not configured for product "{product.name}".'
                    })

            quantity_in_base_unit = quantity * to_base_factor

            if product.quantity < quantity_in_base_unit:
                raise ValidationError({
                    'items': (
                        f'Insufficient stock for "{product.name}". '
                        f'Available: {product.quantity} {product.base_unit or product.unit}, '
                        f'requested: {quantity_in_base_unit}.'
                    )
                })

            total += quantity * unit_price
            stock_deductions.append((product, quantity_in_base_unit))

            item['quantity_in_base_unit'] = quantity_in_base_unit

        sale = Sale.objects.create(
            created_by=request.user,
            total_amount=total,
            **validated_data
        )

        for item in items_data:
            SaleItem.objects.create(sale=sale, **item)

        # Deduct stock and record stock movements.
        for product, quantity_in_base_unit in stock_deductions:
            product.quantity -= quantity_in_base_unit
            product.save()

            StockMovement.objects.create(
                product=product,
                movement_type='OUT',
                quantity=quantity_in_base_unit,
                reference=sale.reference_number,
                created_by=request.user,
                notes=f'Sale {sale.reference_number}',
            )

        return sale


class PurchaseItemSerializer(serializers.ModelSerializer):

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
        model = PurchaseItem
        fields = (
            'id',
            'product',
            'product_name',
            'quantity',
            'purchase_unit',
            'unit_cost',
            'quantity_in_base_unit',
            'subtotal',
        )
        read_only_fields = ('quantity_in_base_unit', 'subtotal')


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

        if not items_data:
            raise ValidationError({'items': 'At least one purchase item is required.'})

        total = 0
        stock_additions = []  # (product, quantity_in_base_unit)

        for item in items_data:
            product = item['product']
            quantity = item['quantity']
            unit_cost = item['unit_cost']

            # Determine the purchase unit and conversion factor.
            purchase_unit_name = item.get('purchase_unit') or product.purchase_unit or product.unit
            to_base_factor = 1
            if product.selling_method == Product.SELLING_METHOD_MULTIPLE:
                to_base_factor = product.purchase_to_base_factor
            elif product.unit:
                purchase_unit_name = product.unit

            quantity_in_base_unit = quantity * to_base_factor

            total += quantity * unit_cost
            stock_additions.append((product, quantity_in_base_unit))

            item['purchase_unit'] = purchase_unit_name
            item['quantity_in_base_unit'] = quantity_in_base_unit

        purchase = Purchase.objects.create(
            created_by=request.user,
            total_amount=total,
            **validated_data
        )

        for item in items_data:
            PurchaseItem.objects.create(purchase=purchase, **item)

        # Add stock and record stock movements.
        for product, quantity_in_base_unit in stock_additions:
            product.quantity += quantity_in_base_unit
            product.save()

            StockMovement.objects.create(
                product=product,
                movement_type='IN',
                quantity=quantity_in_base_unit,
                reference=purchase.reference_number,
                created_by=request.user,
                notes=f'Purchase {purchase.reference_number}',
            )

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
