import httpx
from fastapi import APIRouter, HTTPException

router = APIRouter(tags=["ML Prediction"])

ML_API_URL = "http://localhost:5001"


@router.get("/predict/health")
async def ml_health_check():
    """Check if the Flask ML service is reachable."""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(ML_API_URL)
            return {
                "ml_service": "online",
                "ml_response": response.json()
            }
    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="ML service is not reachable at " + ML_API_URL
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/predict")
async def predict(payload: dict):
    """
    Proxy prediction requests to the Flask ML service.
    
    Expected payload example:
    {
        "product_id": 245,
        "day": 4,
        "month": 3,
        "discount": 0.05,
        "season": "Summer",
        "day_of_week": "Tuesday"
    }
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{ML_API_URL}/predict",
                json=payload
            )
            response.raise_for_status()
            return response.json()
    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="ML service is not reachable. Make sure Flask is running on port 5001."
        )
    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=e.response.status_code,
            detail=f"ML service error: {e.response.text}"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
