from django.db import models


class Supplier(models.Model):

    name = models.CharField(max_length=150)

    contact_person = models.CharField(
        max_length=150,
        blank=True
    )

    email = models.EmailField(
        blank=True,
        null=True
    )

    phone = models.CharField(max_length=20)

    address = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name