
from django.db import models
from products.models import Product, Batch


class Return(models.Model):

    class ReturnReason(models.TextChoices):
        DEFECTIVE = "DEFECTIVE", "Defective"
        DAMAGED = "DAMAGED", "Damaged"
        WRONG_PRODUCT = "WRONG_PRODUCT", "Wrong Product"
        SIZE_ISSUE = "SIZE_ISSUE", "Size Issue"
        OTHER = "OTHER", "Other"

    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name="returns"
    )

    batch = models.ForeignKey(
        Batch,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="returns"
    )

    reason = models.CharField(
        max_length=30,
        choices=ReturnReason.choices,
        db_index=True
    )

    customer_feedback = models.TextField()

    ai_category = models.CharField(max_length=50, blank=True)
    ai_root_cause = models.TextField(blank=True)
    ai_severity = models.CharField(max_length=20, blank=True)
    ai_explanation = models.TextField(blank=True)
    ai_suggested_action = models.TextField(blank=True)

    return_date = models.DateField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=["product", "return_date"]),
            models.Index(fields=["reason", "return_date"]),
            models.Index(fields=["batch", "reason"]),
        ]

    def __str__(self):
        return f"Return #{self.id} - {self.product.name}"
