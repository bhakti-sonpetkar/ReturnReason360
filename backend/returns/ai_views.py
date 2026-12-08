
import logging

from django.db import transaction
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from drf_spectacular.utils import extend_schema

from .models import Return
from .serializers import ReturnSerializer
from .ai_serializers import ReturnAnalysisInputSerializer
from .ai_service import analyze_return_complaint


logger = logging.getLogger(__name__)


@extend_schema(
    request=ReturnAnalysisInputSerializer,
    responses={200: dict},
    description="Analyze an existing customer return using Groq AI and save the results."
)
@api_view(["POST"])
def analyze_return_api(request):

    serializer = ReturnAnalysisInputSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            {
                "success": False,
                "errors": serializer.errors
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        return_id = serializer.validated_data["return_id"]

        return_record = Return.objects.select_related(
            "product"
        ).get(id=return_id)

        result = analyze_return_complaint(
            customer_feedback=return_record.customer_feedback,
            product_name=return_record.product.name,
            return_reason=return_record.reason
        )

        required_fields = [
            "category",
            "root_cause",
            "severity",
            "explanation",
            "suggested_action"
        ]

        for field in required_fields:
            if not result.get(field):
                raise ValueError(
                    f"AI response is missing the field: {field}"
                )

        with transaction.atomic():

            return_record.ai_category = result["category"]
            return_record.ai_root_cause = result["root_cause"]
            return_record.ai_severity = result["severity"]
            return_record.ai_explanation = result["explanation"]
            return_record.ai_suggested_action = result["suggested_action"]

            return_record.save(update_fields=[
                "ai_category",
                "ai_root_cause",
                "ai_severity",
                "ai_explanation",
                "ai_suggested_action"
            ])

        return Response(
            {
                "success": True,
                "message": "AI analysis completed and saved successfully.",
                "return_id": return_record.id,
                "analysis": result,
                "return": ReturnSerializer(return_record).data
            },
            status=status.HTTP_200_OK
        )

    except Return.DoesNotExist:
        return Response(
            {
                "success": False,
                "message": "Return record not found."
            },
            status=status.HTTP_404_NOT_FOUND
        )

    except ValueError as error:
        return Response(
            {
                "success": False,
                "message": str(error)
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    except Exception:
        logger.exception("Groq complaint analysis or saving failed.")

        return Response(
            {
                "success": False,
                "message": "AI analysis or database saving failed. Check backend logs."
            },
            status=status.HTTP_502_BAD_GATEWAY
        )
