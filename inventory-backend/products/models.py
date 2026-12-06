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