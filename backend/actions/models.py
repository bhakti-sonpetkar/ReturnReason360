
from django.db import models
from returns.models import Return


class CorrectiveAction(models.Model):

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        COMPLETED = "COMPLETED", "Completed"

    return_record = models.ForeignKey(
        Return,
        on_delete=models.CASCADE,
        related_name="corrective_actions"
    )

    description = models.TextField()
    assigned_to = models.CharField(max_length=100, blank=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Action #{self.id} - {self.status}"
