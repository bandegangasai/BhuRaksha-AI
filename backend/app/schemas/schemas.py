"""
Pydantic schemas for BhuRaksha AI API.
"""
from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict


# --- Auth Schemas ---
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str = "citizen"
    department: Optional[str] = None
    phone: Optional[str] = None
    language_preference: str = "en"


class UserCreate(UserBase):
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# --- Detection Schemas ---
class BoundingBox(BaseModel):
    ymin: float
    xmin: float
    ymax: float
    xmax: float


class DefectDimensions(BaseModel):
    length_cm: float
    width_cm: float
    estimated_depth_cm: float
    surface_area_sqm: float
    estimated_volume_liters: float


class DefectDetection(BaseModel):
    defect_id: str
    class_name: str  # pothole, alligator_crack, longitudinal_crack, waterlogged_pothole, open_manhole, debris
    display_name: str
    confidence: float
    severity: str  # LOW, MODERATE, HIGH, CRITICAL
    bbox: BoundingBox
    segmentation_polygon: Optional[List[List[float]]] = None
    dimensions: DefectDimensions
    motorcycle_hazard_index: float  # 0 to 10 scale
    recommended_action: str


class DetectionAnalysisResult(BaseModel):
    analysis_id: str
    timestamp: str
    image_width: int
    image_height: int
    inference_latency_ms: float
    total_defects_found: int
    highest_severity: str
    average_confidence: float
    road_health_impact_score: float
    detections: List[DefectDetection]
    anonymized_image_base64: Optional[str] = None
    model_version: str = "BhuRaksha-EdgeVision-v2.4"


# --- Report Schemas ---
class HazardReportCreate(BaseModel):
    title: str
    description: Optional[str] = None
    defect_type: str = "pothole"
    severity: str = "HIGH"
    confidence_score: float = 0.92
    latitude: float
    longitude: float
    road_name: str
    city: str
    district: Optional[str] = None
    address: Optional[str] = None
    image_url: Optional[str] = None
    dimensions: Optional[DefectDimensions] = None
    detections: Optional[List[Dict[str, Any]]] = None
    weather_context: Optional[str] = "Dry"


class HazardReportResponse(BaseModel):
    id: int
    report_id: str
    user_id: Optional[int] = None
    title: str
    description: Optional[str] = None
    defect_type: str
    severity: str
    confidence_score: float
    status: str
    latitude: float
    longitude: float
    road_name: str
    city: str
    district: Optional[str] = None
    address: Optional[str] = None
    image_url: Optional[str] = None
    dimensions_json: Optional[Dict[str, Any]] = None
    duplicate_count: int
    master_report_id: Optional[str] = None
    priority_level: str
    weather_context: Optional[str] = None
    motorcycle_risk_index: float
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Maintenance & Workflow Schemas ---
class MaintenanceCreate(BaseModel):
    report_id: int
    assigned_crew: str
    contractor_name: str
    scheduled_date: datetime
    estimated_cost_inr: float = 5000.0


class VerificationRequest(BaseModel):
    report_id: int
    after_image_base64: Optional[str] = None
    after_image_url: Optional[str] = None
    completion_notes: Optional[str] = None


class VerificationResult(BaseModel):
    report_id: int
    ai_verification_status: str  # PASSED, REVIEW_REQUIRED, FAILED
    ai_verification_score: float  # 0.0 - 1.0
    defect_closure_ratio: float
    surface_smoothness_index: float
    verification_message: str


# --- Road & Road Health Schemas ---
class RoadSegmentSchema(BaseModel):
    id: int
    segment_index: int
    start_lat: float
    start_lng: float
    end_lat: float
    end_lng: float
    health_score: float
    defect_count: int
    surface_type: str
    pavement_condition_index: float
    predicted_risk_30d: str
    model_config = ConfigDict(from_attributes=True)


class RoadSchema(BaseModel):
    id: int
    code: str
    name: str
    classification: str
    city: str
    state: str
    total_length_km: float
    average_health_score: float
    speed_limit_kmh: int
    lane_count: int
    traffic_density: str
    segments: List[RoadSegmentSchema] = []
    model_config = ConfigDict(from_attributes=True)


# --- Analytics Schemas ---
class DashboardMetrics(BaseModel):
    total_defects: int
    critical_defects: int
    pending_repairs: int
    resolved_defects: int
    average_resolution_days: float
    average_road_health: float
    reports_today: int
    average_detection_confidence: float
    citizen_reports_merged: int
    safety_disclaimer: str


class PredictiveSimulationRequest(BaseModel):
    rainfall_increase_mm: float = 50.0
    traffic_increase_pct: float = 15.0
    monsoon_season_active: bool = True


class HighRiskSegmentPrediction(BaseModel):
    road_code: str
    road_name: str
    segment_id: int
    city: str
    current_health_score: float
    predicted_health_score_30d: float
    deterioration_risk: str  # HIGH, CRITICAL
    repeat_pothole_probability: float
    recommended_preventive_action: str


# --- JeevaRaksha AI Bridge Schema ---
class JeevaHazardAlert(BaseModel):
    alert_id: str
    source_module: str = "BhuRaksha-AI"
    target_module: str = "JeevaRaksha-EmergencyResponse"
    hazard_type: str
    severity: str
    latitude: float
    longitude: float
    road_name: str
    motorcycle_casualty_risk: str  # HIGH, EXTREME
    timestamp: str
    recommended_safe_speed_kmh: int
