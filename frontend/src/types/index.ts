export type LanguageCode = 'en' | 'hi' | 'mr' | 'te';

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface DefectDimensions {
  length_cm: number;
  width_cm: number;
  estimated_depth_cm: number;
  surface_area_sqm: number;
  estimated_volume_liters: number;
}

export interface DefectDetection {
  defect_id: string;
  class_name: string;
  display_name: string;
  confidence: number;
  severity: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  bbox: BoundingBox;
  segmentation_polygon?: number[][];
  dimensions: DefectDimensions;
  motorcycle_hazard_index: number;
  recommended_action: string;
}

export interface DetectionAnalysisResult {
  analysis_id: string;
  timestamp: string;
  image_width: number;
  image_height: number;
  inference_latency_ms: number;
  total_defects_found: number;
  highest_severity: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  average_confidence: number;
  road_health_impact_score: number;
  detections: DefectDetection[];
  anonymized_image_base64?: string;
  model_version: string;
}

export interface HazardReport {
  id: number;
  report_id: string;
  user_id?: number;
  title: string;
  description?: string;
  defect_type: string;
  severity: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  confidence_score: number;
  status: 'detected' | 'verified' | 'assigned' | 'under_repair' | 'repair_completed' | 'resolved';
  latitude: number;
  longitude: number;
  road_name: string;
  city: string;
  district?: string;
  address?: string;
  image_url?: string;
  dimensions_json?: DefectDimensions;
  duplicate_count: number;
  master_report_id?: string;
  priority_level: 'P1' | 'P2' | 'P3';
  weather_context?: string;
  motorcycle_risk_index: number;
  created_at: string;
  updated_at: string;
}

export interface RoadSegment {
  id: number;
  segment_index: number;
  start_lat: number;
  start_lng: number;
  end_lat: number;
  end_lng: number;
  health_score: number;
  defect_count: number;
  surface_type: string;
  pavement_condition_index: number;
  predicted_risk_30d: string;
}

export interface Road {
  id: number;
  code: string;
  name: string;
  classification: string;
  city: string;
  state: string;
  total_length_km: number;
  average_health_score: number;
  speed_limit_kmh: number;
  lane_count: number;
  traffic_density: string;
  segments?: RoadSegment[];
}

export interface DashboardMetrics {
  total_defects: number;
  critical_defects: number;
  pending_repairs: number;
  resolved_defects: number;
  average_resolution_days: number;
  average_road_health: number;
  reports_today: number;
  average_detection_confidence: number;
  citizen_reports_merged: number;
  safety_disclaimer: string;
}

export interface SampleRoadData {
  id: string;
  title: string;
  title_hi?: string;
  title_mr?: string;
  title_te?: string;
  road_type: string;
  location: string;
  coordinates: { lat: number; lng: number };
  weather: string;
  defect_type: string;
  severity: string;
  expected_depth_cm: number;
  expected_area_sqm: number;
  image_sample_url: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'citizen' | 'operator' | 'admin';
  department?: string;
  phone?: string;
  language_preference: LanguageCode;
}
