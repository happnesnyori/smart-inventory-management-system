from django.db import models


def product_image_path(instance, filename):
    return f'products/{instance.sku}/{filename}'


def category_image_path(instance, filename):
    return f'categories/{instance.name}/{filename}'


class Category(models.Model):

    name = models.CharField(max_length=100, unique=True)

    description = models.TextField(
        blank=True,
        null=True
    )

    image = models.ImageField(
        upload_to=category_image_path,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Product(models.Model):

    SELLING_METHOD_SINGLE = 'SINGLE'
    SELLING_METHOD_MULTIPLE = 'MULTIPLE'
    SELLING_METHOD_CHOICES = [
        (SELLING_METHOD_SINGLE, 'Single Unit'),
        (SELLING_METHOD_MULTIPLE, 'Multiple Units'),
    ]

    name = models.CharField(max_length=150)

    sku = models.CharField(
        max_length=50,
        unique=True
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='products'
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    image = models.ImageField(
        upload_to=product_image_path,
        blank=True,
        null=True
    )

    selling_method = models.CharField(
        max_length=10,
        choices=SELLING_METHOD_CHOICES,
        default=SELLING_METHOD_SINGLE
    )

    unit = models.CharField(
        max_length=50,
        blank=True,
        help_text='Unit used for purchase and sale (Single Unit method)'
    )

    base_unit = models.CharField(
        max_length=50,
        blank=True,
        help_text='Base unit for stock tracking (Multiple Units method)'
    )

    purchase_unit = models.CharField(
        max_length=50,
        blank=True,
        help_text='Unit used when purchasing (Multiple Units method)'
    )

    purchase_to_base_factor = models.PositiveIntegerField(
        default=1,
        help_text='How many base units are in one purchase unit'
    )

    purchase_price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    selling_price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    quantity = models.PositiveIntegerField(default=0)

    reorder_level = models.PositiveIntegerField(default=5)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class ProductSellingUnit(models.Model):

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='selling_units'
    )

    unit_name = models.CharField(
        max_length=50,
        help_text='Selling unit name, e.g. sack, kg, piece'
    )

    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        help_text='Selling price per this unit'
    )

    to_base_factor = models.PositiveIntegerField(
        default=1,
        help_text='How many base units are in one selling unit'
    )

    class Meta:
        unique_together = ('product', 'unit_name')

    def __str__(self):
        return f'{self.product.name} - {self.unit_name}'
