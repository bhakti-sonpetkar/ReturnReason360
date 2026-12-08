
import logging

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status, viewsets

from .models import Return
from .serializers import ReturnSerializer
from .ai_service import analyze_return_complaint
from .ai_serializers import ReturnAnalysisInputSerializer

logger = logging.getLogger(__name__)


class ReturnViewSet(viewsets.ModelViewSet):
    queryset = Return.objects.select_related(
        "product", "batch"
    ).all().order_by("-id")

    serializer_class = ReturnSerializer


@api_view(["POST"])
def analyze_complaint_api(request):
    serializer = ReturnAnalysisInputSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            {"success": False, "errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        return_record = Return.objects.select_related(
            "product"
        ).get(id=serializer.validated_data["return_id"])

        result = analyze_return_complaint(
            customer_feedback=return_record.customer_feedback,
            product_name=return_record.product.name,
            return_reason=return_record.reason
        )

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

        return Response({
            "success": True,
            "message": "AI analysis completed and saved successfully",
            "analysis": result,
            "return": ReturnSerializer(return_record).data
        }, status=status.HTTP_200_OK)

    except Return.DoesNotExist:
        return Response(
            {"success": False, "error": "Return record not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    except Exception:
        logger.exception("Groq complaint analysis failed")
        return Response(
            {
                "success": False,
                "error": "Unable to analyze complaint. Check your Groq configuration."
            },
            status=status.HTTP_502_BAD_GATEWAY
        )
