"""
Database models for BhuRaksha AI.
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.database.session import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="citizen", nullable=False)  # citizen, operator, admin
    department = Column(String(100), nullable=True)  # e.g., GHMC, BBMP, NHAI, PWD
    phone = Column(String(20), nullable=True)
    language_preference = Column(String(10), default="en")  # en, hi, mr, te
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    reports = relationship("HazardReport", back_populates="reporter")


class Road(Base):
    __tablename__ = "roads"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)  # e.g. NH-44, ORR-HYD-01
    name = Column(String(255), nullable=False)
    classification = Column(String(50), default="NH")  # NH, SH, MDR, URBAN_ARTERIAL, URBAN_COLLECTOR, RURAL
    city = Column(String(100), index=True, nullable=False)
    state = Column(String(100), nullable=False)
    total_length_km = Column(Float, default=10.0)
    average_health_score = Column(Float, default=75.0)  # 0 to 100
    speed_limit_kmh = Column(Integer, default=80)
    lane_count = Column(Integer, default=4)
    traffic_density = Column(String(50), default="HIGH")  # LOW, MEDIUM, HIGH, VERY_HIGH
    created_at = Column(DateTime, default=datetime.utcnow)

    segments = relationship("RoadSegment", back_populates="road", cascade="all, delete-orphan")


class RoadSegment(Base):
    __tablename__ = "road_segments"

    id = Column(Integer, primary_key=True, index=True)
    road_id = Column(Integer, ForeignKey("roads.id"), nullable=False)
    segment_index = Column(Integer, nullable=False)
    start_lat = Column(Float, nullable=False)
    start_lng = Column(Float, nullable=False)
    end_lat = Column(Float, nullable=False)
    end_lng = Column(Float, nullable=False)
    health_score = Column(Float, default=80.0)
    defect_count = Column(Integer, default=0)
    surface_type = Column(String(50), default="Asphalt")  # Asphalt, Concrete, Paver Block
    pavement_condition_index = Column(Float, default=80.0)
    predicted_risk_30d = Column(String(50), default="LOW")  # LOW, MODERATE, HIGH, CRITICAL
    last_inspected = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    road = relationship("Road", back_populates="segments")


class HazardReport(Base):
    __tablename__ = "hazard_reports"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String(50), unique=True, index=True, nullable=False)  # BR-2026-XXXXXX
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    defect_type = Column(String(100), default="pothole")  # pothole, alligator_crack, longitudinal_crack, waterlogged_damage, open_manhole, construction_debris
    severity = Column(String(50), default="HIGH")  # LOW, MODERATE, HIGH, CRITICAL
    confidence_score = Column(Float, default=0.92)
    status = Column(String(50), default="detected")  # detected, verified, assigned, under_repair, repair_completed, resolved
    
    # Location
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    road_name = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False)
    district = Column(String(100), nullable=True)
    address = Column(String(500), nullable=True)

    # Media & Telemetry
    image_url = Column(String(500), nullable=True)
    dimensions_json = Column(JSON, nullable=True)  # {length_cm, width_cm, depth_cm, area_sqm, volume_liters}
    detections_json = Column(JSON, nullable=True)  # List of bounding boxes & masks
    
    # Smart Engine Attributes
    duplicate_count = Column(Integer, default=1)
    master_report_id = Column(String(50), nullable=True)
    priority_level = Column(String(10), default="P2")  # P1 (Immediate), P2 (Medium), P3 (Scheduled)
    weather_context = Column(String(100), default="Dry")
    motorcycle_risk_index = Column(Float, default=7.5)  # 0-10 scale
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    reporter = relationship("User", back_populates="reports")
    maintenance = relationship("MaintenanceRecord", back_populates="report", uselist=False)


class DetectionEvent(Base):
    __tablename__ = "detection_events"

    id = Column(Integer, primary_key=True, index=True)
    source = Column(String(50), default="image_upload")  # image_upload, video_stream, webcam, dashcam
    image_path = Column(String(500), nullable=True)
    detections_json = Column(JSON, nullable=False)
    inference_latency_ms = Column(Float, default=24.5)
    total_defects = Column(Integer, default=1)
    max_severity = Column(String(50), default="HIGH")
    overall_confidence = Column(Float, default=0.94)
    created_at = Column(DateTime, default=datetime.utcnow)


class MaintenanceRecord(Base):
    __tablename__ = "maintenance_records"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("hazard_reports.id"), nullable=False)
    work_order_no = Column(String(50), unique=True, index=True, nullable=False)
    assigned_crew = Column(String(100), nullable=False)
    contractor_name = Column(String(150), nullable=False)
    scheduled_date = Column(DateTime, nullable=False)
    estimated_cost_inr = Column(Float, default=5000.0)
    actual_cost_inr = Column(Float, nullable=True)
    
    # Verification
    before_image_url = Column(String(500), nullable=True)
    after_image_url = Column(String(500), nullable=True)
    ai_verification_status = Column(String(50), default="PENDING")  # PENDING, PASSED, REVIEW_REQUIRED
    ai_verification_score = Column(Float, nullable=True)  # 0.0 to 1.0
    completion_notes = Column(Text, nullable=True)
    
    resolved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    report = relationship("HazardReport", back_populates="maintenance")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String(255), nullable=True)
    action = Column(String(100), nullable=False)  # CREATE_REPORT, MERGE_DUPLICATES, UPDATE_STATUS, VERIFY_REPAIR
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(String(100), nullable=False)
    details = Column(Text, nullable=True)
    ip_address = Column(String(50), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
