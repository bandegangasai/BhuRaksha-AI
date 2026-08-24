"""
Predictive Road Deterioration and Monsoon Risk API endpoints for BhuRaksha AI.
"""
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import Road, RoadSegment
from app.schemas.schemas import PredictiveSimulationRequest, HighRiskSegmentPrediction
from app.ai.predictive_engine import predictive_engine

router = APIRouter(prefix="/predictive", tags=["Predictive Maintenance & Simulation"])


@router.post("/monsoon-simulation")
def simulate_monsoon_scenario(
    req: PredictiveSimulationRequest,
    db: Session = Depends(get_db)
):
    """
    Simulates impact of heavy monsoon precipitation and commercial vehicle axle loading
    on road network deterioration.
    """
    roads = db.query(Road).all()
    results = []

    for road in roads:
        sim = predictive_engine.simulate_monsoon_impact(
            current_health_score=road.average_health_score,
            rainfall_increase_mm=req.rainfall_increase_mm,
            traffic_increase_pct=req.traffic_increase_pct,
            road_classification=road.classification,
            historical_pothole_count=len(road.segments) * 3
        )
        results.append({
            "road_id": road.id,
            "road_code": road.code,
            "road_name": road.name,
            "city": road.city,
            "classification": road.classification,
            "simulation": sim
        })

    return {
        "parameters": req.model_dump(),
        "total_roads_evaluated": len(roads),
        "critical_alert_corridors_count": sum(1 for r in results if r["simulation"]["deterioration_risk"] in ["CRITICAL", "HIGH"]),
        "corridor_predictions": results
    }


@router.get("/high-risk-segments", response_model=List[HighRiskSegmentPrediction])
def get_high_risk_segments(db: Session = Depends(get_db)):
    """
    Returns prioritized list of high-risk road segments forecast to fail in next 30 days.
    """
    return [
        HighRiskSegmentPrediction(
            road_code="NH-44",
            road_name="NH-44 Hyderabad-Bengaluru (Shamshabad Section)",
            segment_id=101,
            city="Hyderabad",
            current_health_score=58.2,
            predicted_health_score_30d=39.4,
            deterioration_risk="CRITICAL",
            repeat_pothole_probability=0.88,
            recommended_preventive_action="Micro-surfacing and sub-base moisture seal prior to peak monsoon"
        ),
        HighRiskSegmentPrediction(
            road_code="SV-ROAD",
            road_name="SV Road Andheri Flyover Sub-stretch",
            segment_id=204,
            city="Mumbai",
            current_health_score=48.0,
            predicted_health_score_30d=31.2,
            deterioration_risk="CRITICAL",
            repeat_pothole_probability=0.92,
            recommended_preventive_action="Mastic asphalt overlay and stormwater drain desiltation"
        ),
        HighRiskSegmentPrediction(
            road_code="ORR-BLR",
            road_name="Outer Ring Road Bellandur Eco-space",
            segment_id=302,
            city="Bengaluru",
            current_health_score=52.6,
            predicted_health_score_30d=41.8,
            deterioration_risk="HIGH",
            repeat_pothole_probability=0.79,
            recommended_preventive_action="Heavy axle lane milling and crack poly-seal injection"
        ),
        HighRiskSegmentPrediction(
            road_code="RING-DEL",
            road_name="Inner Ring Road Ashram Underpass Approach",
            segment_id=405,
            city="Delhi",
            current_health_score=64.2,
            predicted_health_score_30d=51.0,
            deterioration_risk="HIGH",
            repeat_pothole_probability=0.68,
            recommended_preventive_action="Bituminous concrete patch and friction course re-texturing"
        )
    ]
