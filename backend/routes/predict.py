"""
routes/predict.py
~~~~~~~~~~~~~~~~~
POST /api/predict        → predict with selected model
POST /api/predict/all    → compare prediction from all models
"""

from fastapi import APIRouter, HTTPException

from schemas.loan_schema import LoanInput, PredictionResponse, AllModelsResult
from services.prediction_service import predict_single, predict_all

router = APIRouter(prefix="/api/predict", tags=["Prediction"])


def _raw_features(inp: LoanInput) -> dict:
    """Extract raw (non-encoded) features from the input object."""
    data = inp.model_dump(exclude={"model_name"})
    return data


@router.post("", response_model=PredictionResponse)
async def predict_one(inp: LoanInput):
    """
    Predict loan default using the selected model.
    """
    raw = _raw_features(inp)
    try:
        result = predict_single(raw, inp.model_name)
    except (ValueError, KeyError) as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

    return PredictionResponse(
        result=result,
        input_summary=raw,
    )


@router.post("/all", response_model=AllModelsResult)
async def predict_compare(inp: LoanInput):
    """
    Run prediction on ALL models and return all results for comparison.
    """
    raw = _raw_features(inp)
    try:
        results = predict_all(raw)
    except (ValueError, KeyError) as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

    return AllModelsResult(results=results, input_summary=raw)
