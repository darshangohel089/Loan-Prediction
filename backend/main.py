"""
main.py — FastAPI application entry point
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import ALLOWED_ORIGINS
from services.model_loader import load_all_models
from routes import predict, models_info


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: load ML models."""
    load_all_models()
    print("[OK] Models loaded and API ready.")
    yield
    # Shutdown actions (none needed)


app = FastAPI(
    title="Loan Default Prediction API",
    description=(
        "A complete ML API for predicting loan defaults using "
        "Logistic Regression, Decision Tree, KNN, and Naive Bayes classifiers."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://((loan-prediction|loanguard)-.*|my-loan-check)\.vercel\.app",    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ────────────────────────────────────────────────────────────────────
app.include_router(predict.router)
app.include_router(models_info.router)


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Loan Default Prediction API",
        "docs": "/api/docs",
        "version": "1.0.0",
    }


@app.api_route("/health", methods=["GET", "HEAD"], tags=["Root"])
async def health():
    return {"status": "ok"}
