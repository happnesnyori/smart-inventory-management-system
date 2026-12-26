import json

from rest_framework import serializers
from django.db.models import Count
from .models import Category, Product, ProductSellingUnit


class CategorySerializer(serializers.ModelSerializer):

    product_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = '__all__'


class ProductSellingUnitSerializer(serializers.ModelSerializer):

    class Meta:
        model = ProductSellingUnit
        fields = (
            'id',
            'unit_name',
            'price',
            'to_base_factor',
        )


class ProductSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    selling_units = ProductSellingUnitSerializer(
        many=True,
        required=False
    )

    class Meta:
        model = Product
        fields = '__all__'

    def to_internal_value(self, data):
        selling_units_raw = None
        if hasattr(data, 'get'):
            selling_units_raw = data.get('selling_units')
        elif isinstance(data, dict):
            selling_units_raw = data.get('selling_units')

        if selling_units_raw and isinstance(selling_units_raw, str):
            try:
                parsed = json.loads(selling_units_raw)
                # QueryDict (from FormData) is immutable, so build a plain dict
                mutable = {}
                if hasattr(data, 'get'):
                    for key in data.keys():
                        if key != 'selling_units':
                            mutable[key] = data.get(key)
                elif isinstance(data, dict):
                    for key in data.keys():
                        if key != 'selling_units':
                            mutable[key] = data[key]
                mutable['selling_units'] = parsed
                data = mutable
            except (json.JSONDecodeError, TypeError):
                pass

        return super().to_internal_value(data)

    def create(self, validated_data):
        selling_units_data = validated_data.pop('selling_units', [])
        product = Product.objects.create(**validated_data)

        for unit_data in selling_units_data:
            ProductSellingUnit.objects.create(product=product, **unit_data)

        return product

    def update(self, instance, validated_data):
        selling_units_data = validated_data.pop('selling_units', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if selling_units_data is not None:
            instance.selling_units.all().delete()
            for unit_data in selling_units_data:
                ProductSellingUnit.objects.create(product=instance, **unit_data)

        return instance
