"""
End-to-end lifecycle and duplicate merging workflow tests for BhuRaksha AI.
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_citizen_report_lifecycle_and_duplicate_merge():
    # 1. Create initial citizen report
    rep1_payload = {
        "title": "Severe Pothole near Gachibowli Flyover",
        "description": "Deep hole creating bottleneck",
        "defect_type": "pothole",
        "severity": "HIGH",
        "confidence_score": 0.94,
        "latitude": 17.44500,
        "longitude": 78.35500,
        "road_name": "Gachibowli Main Road",
        "city": "Hyderabad",
        "district": "Rangareddy",
        "address": "Opposite Bio Diversity Park",
        "dimensions": {
            "length_cm": 55.0,
            "width_cm": 45.0,
            "estimated_depth_cm": 8.0,
            "surface_area_sqm": 0.194,
            "estimated_volume_liters": 10.1
        },
        "weather_context": "Dry"
    }
    res1 = client.post("/api/v1/reports/", json=rep1_payload)
    assert res1.status_code == 200
    report1 = res1.json()
    assert report1["report_id"].startswith("BR-2026-")
    assert report1["duplicate_count"] == 1
    master_id = report1["id"]
    master_code = report1["report_id"]

    # 2. Submit duplicate report within 10 meters at the same spot
    rep2_payload = {
        "title": "Bad road hole at Gachibowli",
        "description": "Saw a bike stumble here",
        "defect_type": "pothole",
        "severity": "HIGH",
        "confidence_score": 0.95,
        "latitude": 17.44505,  # ~6 meters away
        "longitude": 78.35503,
        "road_name": "Gachibowli Main Road",
        "city": "Hyderabad",
        "district": "Rangareddy",
        "dimensions": {
            "length_cm": 60.0,
            "width_cm": 48.0,
            "estimated_depth_cm": 9.0,
            "surface_area_sqm": 0.226,
            "estimated_volume_liters": 13.2
        },
        "weather_context": "Dry"
    }
    res2 = client.post("/api/v1/reports/", json=rep2_payload)
    assert res2.status_code == 200
    report2 = res2.json()
    # The duplicate should merge into master
    assert report2["report_id"] == master_code
    assert report2["duplicate_count"] >= 2

    # 3. Assign to Maintenance Crew
    assign_payload = {
        "report_id": master_id,
        "assigned_crew": "West Zone Quick Patch Team",
        "contractor_name": "GHMC Urban Infra Ltd",
        "scheduled_date": "2026-08-25T08:00:00Z",
        "estimated_cost_inr": 7500.0
    }
    res_assign = client.post("/api/v1/maintenance/assign", json=assign_payload)
    assert res_assign.status_code == 200
    assert res_assign.json()["new_status"] == "assigned"

    # 4. Progress to Under Repair
    res_status = client.post("/api/v1/maintenance/status-update", params={
        "report_id": master_id,
        "new_status": "under_repair"
    })
    assert res_status.status_code == 200
    assert res_status.json()["current_status"] == "under_repair"

    # 5. Run AI Before/After Repair Verification
    verify_payload = {
        "report_id": master_id,
        "after_image_url": "/samples/before_after_sample.jpg",
        "completion_notes": "Filled with dense asphalt macadam and rolled flat."
    }
    res_verify = client.post("/api/v1/maintenance/verify-repair", json=verify_payload)
    assert res_verify.status_code == 200
    v_data = res_verify.json()
    assert v_data["ai_verification_status"] in ["PASSED", "REVIEW_REQUIRED"]
    assert v_data["defect_closure_ratio"] > 0.8
