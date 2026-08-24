"""
Maintenance Workflow and Repair Verification API endpoints for BhuRaksha AI.
"""
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import HazardReport, MaintenanceRecord, AuditLog
from app.schemas.schemas import MaintenanceCreate, VerificationRequest, VerificationResult
from app.ai.verification_engine import verification_engine

router = APIRouter(prefix="/maintenance", tags=["Maintenance & Repair Workflow"])


@router.post("/assign")
def assign_work_order(
    work_order_in: MaintenanceCreate,
    db: Session = Depends(get_db)
):
    """
    Assigns a road hazard report to a municipal repair crew or contractor.
    Transitions status to 'assigned'.
    """
    report = db.query(HazardReport).filter(HazardReport.id == work_order_in.report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Hazard report not found")

    work_order_no = f"WO-{datetime.utcnow().year}-{report.id:04d}"

    record = MaintenanceRecord(
        report_id=report.id,
        work_order_no=work_order_no,
        assigned_crew=work_order_in.assigned_crew,
        contractor_name=work_order_in.contractor_name,
        scheduled_date=work_order_in.scheduled_date,
        estimated_cost_inr=work_order_in.estimated_cost_inr,
        before_image_url=report.image_url
    )
    db.add(record)

    report.status = "assigned"

    audit = AuditLog(
        action="ASSIGN_WORK_ORDER",
        entity_type="MaintenanceRecord",
        entity_id=work_order_no,
        details=f"Assigned hazard {report.report_id} to crew '{work_order_in.assigned_crew}' under WO #{work_order_no}."
    )
    db.add(audit)
    db.commit()

    return {
        "status": "success",
        "work_order_no": work_order_no,
        "hazard_id": report.report_id,
        "new_status": report.status,
        "assigned_crew": record.assigned_crew
    }


@router.post("/status-update")
def update_workflow_status(
    report_id: int,
    new_status: str,
    db: Session = Depends(get_db)
):
    """
    Updates maintenance lifecycle status (detected, verified, assigned, under_repair, repair_completed, resolved).
    """
    valid_statuses = ["detected", "verified", "assigned", "under_repair", "repair_completed", "resolved"]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Allowed: {valid_statuses}")

    report = db.query(HazardReport).filter(HazardReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Hazard report not found")

    old_status = report.status
    report.status = new_status

    audit = AuditLog(
        action="UPDATE_HAZARD_STATUS",
        entity_type="HazardReport",
        entity_id=report.report_id,
        details=f"Status changed from {old_status} to {new_status}."
    )
    db.add(audit)
    db.commit()

    return {
        "report_id": report.report_id,
        "previous_status": old_status,
        "current_status": report.status
    }


@router.post("/verify-repair", response_model=VerificationResult)
def verify_repair_evidence(
    req: VerificationRequest,
    db: Session = Depends(get_db)
):
    """
    AI Before & After Repair Image Verification.
    Compares contractor completion photo against original defect imagery,
    checks asphalt patch texture, and auto-resolves if verification passes.
    """
    report = db.query(HazardReport).filter(HazardReport.id == req.report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Hazard report not found")

    res_dict = verification_engine.verify_repair_evidence(
        report_id=req.report_id,
        before_image_url=report.image_url,
        after_image_url=req.after_image_url,
        after_image_base64=req.after_image_base64,
        completion_notes=req.completion_notes
    )

    # Update maintenance record if exists
    m_record = db.query(MaintenanceRecord).filter(MaintenanceRecord.report_id == report.id).first()
    if m_record:
        m_record.after_image_url = req.after_image_url or "/samples/before_after_sample.jpg"
        m_record.ai_verification_status = res_dict["ai_verification_status"]
        m_record.ai_verification_score = res_dict["ai_verification_score"]
        m_record.completion_notes = req.completion_notes
        if res_dict["ai_verification_status"] == "PASSED":
            m_record.resolved_at = datetime.utcnow()
            report.status = "resolved"

    db.commit()

    return VerificationResult(
        report_id=req.report_id,
        ai_verification_status=res_dict["ai_verification_status"],
        ai_verification_score=res_dict["ai_verification_score"],
        defect_closure_ratio=res_dict["defect_closure_ratio"],
        surface_smoothness_index=res_dict["surface_smoothness_index"],
        verification_message=res_dict["verification_message"]
    )
