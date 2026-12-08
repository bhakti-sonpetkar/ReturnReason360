
import os
import json
from groq import Groq


def analyze_return_complaint(
    customer_feedback,
    product_name="Unknown Product",
    return_reason="OTHER"
):
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError("GROQ_API_KEY is missing.")

    if not customer_feedback or not customer_feedback.strip():
        raise ValueError("Customer feedback cannot be empty.")

    model_name = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")

    client = Groq(api_key=api_key)

    prompt = f"""
You are an expert product quality analyst.

Analyze this product return complaint.

Product: {product_name}
Return reason: {return_reason}
Customer feedback: {customer_feedback}

Return only valid JSON with these fields:
category, root_cause, severity, explanation, suggested_action.

Allowed categories:
DEFECTIVE, DAMAGED, WRONG_PRODUCT, SIZE_ISSUE, OTHER.

Allowed severity:
LOW, MEDIUM, HIGH, CRITICAL.

Do not invent facts. Mention uncertainty where appropriate.
"""

    try:
        response = client.chat.completions.create(
            model=model_name,
            messages=[
                {
                    "role": "system",
                    "content": "You are a product quality analyst. Return valid JSON only."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.2,
            response_format={"type": "json_object"}
        )

        content = response.choices[0].message.content

        if not content:
            raise ValueError("Groq returned an empty response.")

        result = json.loads(content)

        required_fields = [
            "category",
            "root_cause",
            "severity",
            "explanation",
            "suggested_action"
        ]

        for field in required_fields:
            if not isinstance(result.get(field), str) or not result[field].strip():
                raise ValueError(f"Invalid Groq response: {field}")

        categories = {
            "DEFECTIVE", "DAMAGED", "WRONG_PRODUCT",
            "SIZE_ISSUE", "OTHER"
        }

        severities = {"LOW", "MEDIUM", "HIGH", "CRITICAL"}

        result["category"] = result["category"].upper()
        result["severity"] = result["severity"].upper()

        if result["category"] not in categories:
            result["category"] = "OTHER"

        if result["severity"] not in severities:
            result["severity"] = "MEDIUM"

        return result

    finally:
        client.close()
