"""
API endpoint tests for BhuRaksha AI backend.
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root_and_health():
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert data["platform"] == "BhuRaksha AI"
    assert data["status"] == "OPERATIONAL"

    health_res = client.get("/api/v1/health")
    assert health_res.status_code == 200
    assert health_res.json()["status"] == "healthy"


def test_auth_login():
    res = client.post("/api/v1/auth/login", json={
        "email": "admin@bhuraksha.gov.in",
        "password": "Admin@123"
    })
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["email"] == "admin@bhuraksha.gov.in"
    assert data["user"]["role"] == "admin"


def test_get_samples():
    res = client.get("/api/v1/detection/samples")
    assert res.status_code == 200
    samples = res.json()
    assert len(samples) >= 3
    assert samples[0]["id"] == "sample-nh44"


def test_get_roads_and_classifications():
    res = client.get("/api/v1/roads/")
    assert res.status_code == 200
    roads = res.json()
    assert len(roads) >= 4
    
    classes_res = client.get("/api/v1/roads/classifications")
    assert classes_res.status_code == 200
    assert "NH" in classes_res.json()


def test_get_dashboard_metrics():
    res = client.get("/api/v1/analytics/dashboard-metrics")
    assert res.status_code == 200
    metrics = res.json()
    assert metrics["total_defects"] > 0
    assert "safety_disclaimer" in metrics


def test_analytics_trends():
    res = client.get("/api/v1/analytics/trends")
    assert res.status_code == 200
    trends = res.json()
    assert "monthly_trends" in trends
    assert "severity_distribution" in trends


def test_pothole_heatmap():
    res = client.get("/api/v1/analytics/pothole-heatmap")
    assert res.status_code == 200
    points = res.json()
    assert isinstance(points, list)
    if len(points) > 0:
        assert "lat" in points[0]
        assert "lng" in points[0]
        assert "weight" in points[0]


def test_predictive_simulation():
    res = client.post("/api/v1/predictive/monsoon-simulation", json={
        "rainfall_increase_mm": 60.0,
        "traffic_increase_pct": 15.0,
        "monsoon_season_active": True
    })
    assert res.status_code == 200
    data = res.json()
    assert "corridor_predictions" in data


def test_jeeva_hazard_dispatch():
    res = client.post("/api/v1/jeeva-sync/dispatch-hazard", json={
        "alert_id": "TEST-ALT-01",
        "hazard_type": "waterlogged_pothole",
        "severity": "CRITICAL",
        "latitude": 17.2403,
        "longitude": 78.4294,
        "road_name": "NH-44 Hyderabad Airport Expressway",
        "motorcycle_casualty_risk": "EXTREME",
        "timestamp": "2026-08-24T12:00:00Z",
        "recommended_safe_speed_kmh": 40
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "DISPATCHED_TO_JEEVARAKSHA"
