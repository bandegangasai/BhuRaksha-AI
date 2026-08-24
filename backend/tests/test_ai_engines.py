"""
Unit tests for BhuRaksha AI core intelligence engines.
"""
import pytest
from app.ai.vision_engine import vision_engine
from app.ai.severity_engine import severity_engine
from app.ai.duplicate_engine import duplicate_engine
from app.ai.road_health_engine import road_health_engine
from app.ai.predictive_engine import predictive_engine
from app.ai.verification_engine import verification_engine


def test_vision_engine_simulation():
    # Test blank/dummy bytes
    result = vision_engine.analyze_image_bytes(
        image_bytes=b"dummy_bytes",
        road_classification="NH",
        weather_condition="Monsoon Rain",
        anonymize_privacy=True
    )
    assert result.analysis_id.startswith("ANL-")
    assert result.total_defects_found >= 1
    assert result.highest_severity in ["LOW", "MODERATE", "HIGH", "CRITICAL"]
    assert result.average_confidence >= 0.80
    assert len(result.detections) == result.total_defects_found
    
    first_det = result.detections[0]
    assert first_det.dimensions.length_cm > 0
    assert first_det.dimensions.estimated_depth_cm > 0
    assert first_det.bbox.ymin <= first_det.bbox.ymax


def test_severity_engine_calculation():
    # Critical pothole scenario on Highway with rain
    res_critical = severity_engine.calculate_severity(
        defect_type="waterlogged_pothole",
        depth_cm=12.5,
        area_sqm=0.75,
        road_classification="NH",
        traffic_density="HIGH",
        weather_context="Monsoon Rain",
        duplicate_report_count=15
    )
    assert res_critical["severity"] == "CRITICAL"
    assert res_critical["priority_level"] == "P1"
    assert res_critical["repair_sla_hours"] == 24
    assert res_critical["motorcycle_risk_index"] >= 8.0

    # Low crack on rural road
    res_low = severity_engine.calculate_severity(
        defect_type="longitudinal_crack",
        depth_cm=1.2,
        area_sqm=0.1,
        road_classification="RURAL",
        traffic_density="LOW",
        weather_context="Dry",
        duplicate_report_count=1
    )
    assert res_low["severity"] in ["LOW", "MODERATE"]


def test_duplicate_engine_haversine():
    # Distance between two nearby points in Hyderabad (~10m apart)
    lat1, lon1 = 17.24030, 78.42940
    lat2, lon2 = 17.24035, 78.42945
    dist = duplicate_engine.haversine_distance_meters(lat1, lon1, lat2, lon2)
    assert 0 < dist < 20.0  # Should be around 7-10 meters

    # Test matching
    existing = [
        {"id": 1, "report_id": "BR-01", "latitude": lat1, "longitude": lon1, "defect_type": "pothole", "status": "detected"}
    ]
    match = duplicate_engine.find_matching_master_report(lat2, lon2, "pothole", existing, max_distance_meters=25.0)
    assert match is not None
    assert match["id"] == 1


def test_road_health_engine():
    defects = [
        {"severity": "CRITICAL", "defect_type": "pothole"},
        {"severity": "HIGH", "defect_type": "alligator_crack"},
        {"severity": "CRITICAL", "defect_type": "waterlogged_pothole"}
    ]
    health = road_health_engine.calculate_segment_health(defects, segment_length_km=1.0, lane_count=4)
    assert health["health_score"] < 80.0
    assert health["total_defects"] == 3
    assert health["rating"] in ["FAIR", "POOR", "CRITICAL"]


def test_predictive_monsoon_simulation():
    res = predictive_engine.simulate_monsoon_impact(
        current_health_score=75.0,
        rainfall_increase_mm=80.0,
        traffic_increase_pct=20.0,
        road_classification="NH",
        historical_pothole_count=6
    )
    assert res["predicted_health_score_30d"] < 75.0
    assert res["predicted_health_score_60d"] < res["predicted_health_score_30d"]
    assert res["deterioration_risk"] in ["MODERATE", "HIGH", "CRITICAL"]


def test_repair_verification_engine():
    res = verification_engine.verify_repair_evidence(
        report_id=101,
        before_image_url="/samples/pothole_nh44.jpg",
        after_image_url="/samples/before_after_sample.jpg",
        completion_notes="Smooth mastic asphalt overlay"
    )
    assert res["ai_verification_status"] in ["PASSED", "REVIEW_REQUIRED"]
    assert res["ai_verification_score"] > 0.7
