"""
Hazard Reporting and Duplicate Management API endpoints for BhuRaksha AI.
"""
import time
import random
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import HazardReport, AuditLog
from app.schemas.schemas import HazardReportCreate, HazardReportResponse
from app.ai.duplicate_engine import duplicate_engine
from app.ai.severity_engine import severity_engine

router = APIRouter(prefix="/reports", tags=["Citizen & Municipal Reports"])


@router.post("/", response_model=HazardReportResponse)
def create_report(
    report_in: HazardReportCreate,
    db: Session = Depends(get_db)
):
    """
    Creates a new citizen hazard report or merges with an existing nearby report if within 25m.
    """
    # 1. Fetch active reports to check for duplicates
    active_reports = db.query(HazardReport).filter(HazardReport.status != "resolved").all()
    active_dicts = [
        {
            "id": r.id,
            "report_id": r.report_id,
            "latitude": r.latitude,
            "longitude": r.longitude,
            "defect_type": r.defect_type,
            "status": r.status,
            "duplicate_count": r.duplicate_count
        }
        for r in active_reports
    ]

    # 2. Check for duplicate cluster
    duplicate_match = duplicate_engine.find_matching_master_report(
        lat=report_in.latitude,
        lng=report_in.longitude,
        defect_type=report_in.defect_type,
        existing_reports=active_dicts,
        max_distance_meters=25.0
    )

    if duplicate_match:
        # Increment duplicate counter on master report
        master = db.query(HazardReport).filter(HazardReport.id == duplicate_match["id"]).first()
        master.duplicate_count += 1
        
        # Re-evaluate severity & priority with duplicate weight
        depth = report_in.dimensions.estimated_depth_cm if report_in.dimensions else 5.0
        area = report_in.dimensions.surface_area_sqm if report_in.dimensions else 0.3
        
        sev_eval = severity_engine.calculate_severity(
            defect_type=master.defect_type,
            depth_cm=depth,
            area_sqm=area,
            road_classification="NH",
            traffic_density="HIGH",
            weather_context=report_in.weather_context or "Dry",
            duplicate_report_count=master.duplicate_count
        )
        
        master.severity = sev_eval["severity"]
        master.priority_level = sev_eval["priority_level"]
        master.motorcycle_risk_index = sev_eval["motorcycle_risk_index"]

        # Log audit trail
        audit = AuditLog(
            action="MERGE_DUPLICATE_REPORT",
            entity_type="HazardReport",
            entity_id=master.report_id,
            details=f"Merged new citizen submission into master hazard. New duplicate count: {master.duplicate_count}."
        )
        db.add(audit)
        db.commit()
        db.refresh(master)
        return HazardReportResponse.model_validate(master)

    # 3. Create fresh master report
    new_report_id = f"BR-2026-{random.randint(100000, 999999)}"
    
    depth = report_in.dimensions.estimated_depth_cm if report_in.dimensions else 6.0
    area = report_in.dimensions.surface_area_sqm if report_in.dimensions else 0.35
    
    sev_eval = severity_engine.calculate_severity(
        defect_type=report_in.defect_type,
        depth_cm=depth,
        area_sqm=area,
        road_classification="NH",
        traffic_density="HIGH",
        weather_context=report_in.weather_context or "Dry",
        duplicate_report_count=1
    )

    dim_dict = report_in.dimensions.model_dump() if report_in.dimensions else None

    report = HazardReport(
        report_id=new_report_id,
        title=report_in.title,
        description=report_in.description,
        defect_type=report_in.defect_type,
        severity=sev_eval["severity"],
        confidence_score=report_in.confidence_score,
        status="detected",
        latitude=report_in.latitude,
        longitude=report_in.longitude,
        road_name=report_in.road_name,
        city=report_in.city,
        district=report_in.district or report_in.city,
        address=report_in.address or f"{report_in.road_name}, {report_in.city}",
        image_url=report_in.image_url or "/samples/pothole_nh44.jpg",
        dimensions_json=dim_dict,
        detections_json=report_in.detections or [],
        duplicate_count=1,
        priority_level=sev_eval["priority_level"],
        weather_context=report_in.weather_context or "Dry",
        motorcycle_risk_index=sev_eval["motorcycle_risk_index"]
    )
    db.add(report)

    audit = AuditLog(
        action="CREATE_HAZARD_REPORT",
        entity_type="HazardReport",
        entity_id=new_report_id,
        details=f"New road defect registered at {report_in.road_name}, {report_in.city} with severity {sev_eval['severity']}."
    )
    db.add(audit)
    db.commit()
    db.refresh(report)

    return HazardReportResponse.model_validate(report)


@router.get("/", response_model=List[HazardReportResponse])
def get_reports(
    city: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    defect_type: Optional[str] = None,
    priority: Optional[str] = None,
    limit: int = Query(50, le=200),
    offset: int = 0,
    db: Session = Depends(get_db)
):
    """
    Retrieves filtered list of road hazard reports.
    """
    query = db.query(HazardReport)
    if city:
        query = query.filter(HazardReport.city.ilike(f"%{city}%"))
    if severity:
        query = query.filter(HazardReport.severity == severity.upper())
    if status:
        query = query.filter(HazardReport.status == status.lower())
    if defect_type:
        query = query.filter(HazardReport.defect_type == defect_type)
    if priority:
        query = query.filter(HazardReport.priority_level == priority.upper())

    reports = query.order_by(HazardReport.created_at.desc()).offset(offset).limit(limit).all()
    return [HazardReportResponse.model_validate(r) for r in reports]


@router.get("/{report_id}", response_model=HazardReportResponse)
def get_report_by_id(report_id: str, db: Session = Depends(get_db)):
    """
    Retrieves specific hazard report details by BhuRaksha Report ID.
    """
    report = db.query(HazardReport).filter(HazardReport.report_id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Hazard report not found")
    return HazardReportResponse.model_validate(report)
