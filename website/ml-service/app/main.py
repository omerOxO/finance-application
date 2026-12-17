"""FastAPI ML Service for FinApp (categorization, forecasting, anomalies, recurring)."""

from __future__ import annotations

from collections import defaultdict
from datetime import datetime
from functools import lru_cache
from typing import Dict, List, Optional

import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel, Field
from sklearn.ensemble import IsolationForest
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

from training.synthetic_data import generate_synthetic_transactions

app = FastAPI(title="FinApp ML Service", version="1.0.0")


@lru_cache(maxsize=1)
def get_categorizer_pipeline() -> Pipeline:
    """Train and cache the TF-IDF + LogisticRegression categorization pipeline."""
    texts, labels = generate_synthetic_transactions(samples_per_category=40, seed=42)
    pipeline = Pipeline(
        [
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), lowercase=True)),
            ("clf", LogisticRegression(max_iter=1000, random_state=42)),
        ]
    )
    pipeline.fit(texts, labels)
    return pipeline


@app.on_event("startup")
def warm_models() -> None:
    """Warm up cached models at startup."""
    get_categorizer_pipeline()


# --- Schemas ---


class CategorizeItem(BaseModel):
    description: str
    merchant: Optional[str] = None


class CategorizeRequest(BaseModel):
    items: List[CategorizeItem] = Field(..., min_length=1)


class CategorizePrediction(BaseModel):
    description: str
    category: str
    confidence: float


class CategorizeResponse(BaseModel):
    predictions: List[CategorizePrediction]


class ForecastRequest(BaseModel):
    series: List[float] = Field(..., min_length=1)
    horizon: int = Field(default=3, ge=1, le=24)
    window: int = Field(default=3, ge=1, le=12)


class ForecastPoint(BaseModel):
    step: int
    predicted: float
    lower: float
    upper: float


class ForecastResponse(BaseModel):
    forecast: List[ForecastPoint]


class AnomalyTransaction(BaseModel):
    id: str
    amount: float


class AnomaliesRequest(BaseModel):
    transactions: List[AnomalyTransaction] = Field(..., min_length=1)
    z_threshold: float = Field(default=2.5, gt=0)


class AnomalyResult(BaseModel):
    id: str
    amount: float
    is_anomaly: bool
    score: float


class AnomaliesResponse(BaseModel):
    results: List[AnomalyResult]


class RecurringTransaction(BaseModel):
    id: str
    merchant: str
    amount: float
    date: str  # ISO-8601 date string


class RecurringRequest(BaseModel):
    transactions: List[RecurringTransaction] = Field(..., min_length=1)


class RecurringGroup(BaseModel):
    merchant: str
    average_amount: float
    average_interval_days: float
    count: int
    transaction_ids: List[str]


class RecurringResponse(BaseModel):
    recurring: List[RecurringGroup]


# --- Endpoints ---


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.get("/v1/models")
def list_models() -> Dict[str, object]:
    pipeline = get_categorizer_pipeline()
    classes = list(pipeline.classes_)
    return {
        "models": [
            {"name": "categorizer", "type": "tfidf_logreg", "classes": classes},
            {"name": "forecaster", "type": "moving_average_interval"},
            {"name": "anomaly_detector", "type": "robust_zscore_isolation_forest"},
            {"name": "recurring_detector", "type": "merchant_amount_interval"},
        ]
    }


@app.post("/v1/categorize", response_model=CategorizeResponse)
def categorize(req: CategorizeRequest) -> CategorizeResponse:
    pipeline = get_categorizer_pipeline()
    inputs = [
        f"{item.merchant or ''} {item.description}".strip() for item in req.items
    ]
    preds = pipeline.predict(inputs)
    probs = pipeline.predict_proba(inputs)
    results = [
        CategorizePrediction(
            description=item.description,
            category=str(cat),
            confidence=round(float(np.max(prob)), 4),
        )
        for item, cat, prob in zip(req.items, preds, probs)
    ]
    return CategorizeResponse(predictions=results)


@app.post("/v1/forecast", response_model=ForecastResponse)
def forecast(req: ForecastRequest) -> ForecastResponse:
    arr = np.array(req.series, dtype=float)
    w = min(req.window, len(arr))
    recent = arr[-w:]
    mean_val = float(np.mean(recent))
    std_val = float(np.std(arr)) if len(arr) > 1 else abs(mean_val) * 0.1
    margin = 1.96 * std_val

    points = [
        ForecastPoint(
            step=step,
            predicted=round(mean_val, 2),
            lower=round(mean_val - margin, 2),
            upper=round(mean_val + margin, 2),
        )
        for step in range(1, req.horizon + 1)
    ]
    return ForecastResponse(forecast=points)


@app.post("/v1/anomalies", response_model=AnomaliesResponse)
def detect_anomalies(req: AnomaliesRequest) -> AnomaliesResponse:
    amounts = np.array([abs(tx.amount) for tx in req.transactions], dtype=float)
    median = float(np.median(amounts))
    mad = float(np.median(np.abs(amounts - median)))

    if mad > 0:
        scores = 0.6745 * np.abs(amounts - median) / mad
        flags = scores > req.z_threshold
    else:
        scores = np.zeros_like(amounts)
        flags = np.zeros_like(amounts, dtype=bool)

    if len(amounts) >= 5:
        iso = IsolationForest(contamination="auto", random_state=42)
        iso_preds = iso.fit_predict(amounts.reshape(-1, 1))
        flags = np.logical_or(flags, iso_preds == -1)

    results = [
        AnomalyResult(
            id=tx.id,
            amount=tx.amount,
            is_anomaly=bool(flag),
            score=round(float(score), 4),
        )
        for tx, flag, score in zip(req.transactions, flags, scores)
    ]
    return AnomaliesResponse(results=results)


@app.post("/v1/recurring", response_model=RecurringResponse)
def detect_recurring(req: RecurringRequest) -> RecurringResponse:
    grouped: dict[str, list[RecurringTransaction]] = defaultdict(list)
    for tx in req.transactions:
        key = tx.merchant.strip().lower()
        grouped[key].append(tx)

    groups: List[RecurringGroup] = []
    for _, txs in grouped.items():
        if len(txs) < 2:
            continue
        sorted_txs = sorted(txs, key=lambda t: t.date)
        dates = [datetime.fromisoformat(t.date[:10]) for t in sorted_txs]
        intervals = [
            (dates[i] - dates[i - 1]).days for i in range(1, len(dates))
        ]
        avg_interval = float(np.mean(intervals))
        amounts = [abs(t.amount) for t in sorted_txs]
        avg_amount = float(np.mean(amounts))
        # Group is recurring if interval is >= 5 days and amounts are within 20% of mean
        if avg_interval >= 5 and all(
            abs(a - avg_amount) <= max(1.0, 0.2 * avg_amount) for a in amounts
        ):
            groups.append(
                RecurringGroup(
                    merchant=sorted_txs[0].merchant,
                    average_amount=round(avg_amount, 2),
                    average_interval_days=round(avg_interval, 1),
                    count=len(sorted_txs),
                    transaction_ids=[t.id for t in sorted_txs],
                )
            )

    return RecurringResponse(recurring=groups)
