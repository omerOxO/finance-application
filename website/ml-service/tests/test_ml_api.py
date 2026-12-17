"""Tests for FinApp ML Service API endpoints."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health() -> None:
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_models() -> None:
    res = client.get("/v1/models")
    assert res.status_code == 200
    data = res.json()
    names = {m["name"] for m in data["models"]}
    assert {
        "categorizer",
        "forecaster",
        "anomaly_detector",
        "recurring_detector",
    }.issubset(names)


def test_categorize() -> None:
    res = client.post(
        "/v1/categorize",
        json={
            "items": [
                {"description": "Whole Foods Market #104", "merchant": "Whole Foods"},
                {"description": "Netflix Subscription Monthly"},
            ]
        },
    )
    assert res.status_code == 200
    preds = res.json()["predictions"]
    assert len(preds) == 2
    assert preds[0]["category"] == "Groceries"
    assert preds[1]["category"] == "Entertainment"
    assert 0.0 < preds[0]["confidence"] <= 1.0


def test_forecast() -> None:
    res = client.post(
        "/v1/forecast",
        json={"series": [100.0, 110.0, 105.0, 115.0], "horizon": 3, "window": 3},
    )
    assert res.status_code == 200
    forecast = res.json()["forecast"]
    assert len(forecast) == 3
    for point in forecast:
        assert point["lower"] <= point["predicted"] <= point["upper"]


def test_anomalies() -> None:
    res = client.post(
        "/v1/anomalies",
        json={
            "transactions": [
                {"id": "t1", "amount": 12.0},
                {"id": "t2", "amount": 14.0},
                {"id": "t3", "amount": 13.0},
                {"id": "t4", "amount": 15.0},
                {"id": "t5", "amount": 11.0},
                {"id": "t6", "amount": 950.0},
            ]
        },
    )
    assert res.status_code == 200
    results = {r["id"]: r for r in res.json()["results"]}
    assert results["t6"]["is_anomaly"] is True
    assert results["t1"]["is_anomaly"] is False


def test_recurring() -> None:
    res = client.post(
        "/v1/recurring",
        json={
            "transactions": [
                {"id": "r1", "merchant": "Spotify", "amount": 10.99, "date": "2026-01-05"},
                {"id": "r2", "merchant": "Spotify", "amount": 10.99, "date": "2026-02-05"},
                {"id": "r3", "merchant": "Spotify", "amount": 10.99, "date": "2026-03-05"},
                {"id": "o1", "merchant": "Coffee Shop", "amount": 4.50, "date": "2026-03-06"},
            ]
        },
    )
    assert res.status_code == 200
    recurring = res.json()["recurring"]
    assert len(recurring) == 1
    assert recurring[0]["merchant"] == "Spotify"
    assert recurring[0]["count"] == 3
    assert recurring[0]["average_interval_days"] >= 28.0
