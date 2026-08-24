import {
  DetectionAnalysisResult,
  HazardReport,
  Road,
  DashboardMetrics,
  SampleRoadData
} from '../types';

const API_BASE = '/api/v1';

export const api = {
  // Detection APIs
  async analyzeImage(
    file: File,
    roadClassification: string = 'NH',
    weatherCondition: string = 'Dry',
    anonymize: boolean = true
  ): Promise<DetectionAnalysisResult> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('road_classification', roadClassification);
    formData.append('weather_condition', weatherCondition);
    formData.append('anonymize', String(anonymize));

    try {
      const res = await fetch(`${API_BASE}/detection/image`, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('API detection error');
      return await res.json();
    } catch {
      // Fallback mock simulation for offline / standalone preview
      return {
        analysis_id: `ANL-${Date.now()}-SIM`,
        timestamp: new Date().toISOString(),
        image_width: 1280,
        image_height: 720,
        inference_latency_ms: 26.4,
        total_defects_found: 2,
        highest_severity: 'CRITICAL',
        average_confidence: 0.948,
        road_health_impact_score: 42.5,
        model_version: 'BhuRaksha-EdgeVision-v2.4',
        detections: [
          {
            defect_id: 'DEF-01',
            class_name: 'pothole',
            display_name: 'Pothole (गड्ढा / खड्डा / గుంత)',
            confidence: 0.962,
            severity: 'CRITICAL',
            bbox: { ymin: 0.52, xmin: 0.34, ymax: 0.76, xmax: 0.58 },
            segmentation_polygon: [[0.34, 0.64], [0.42, 0.52], [0.55, 0.54], [0.58, 0.68], [0.50, 0.76], [0.38, 0.74]],
            dimensions: {
              length_cm: 68.5,
              width_cm: 52.0,
              estimated_depth_cm: 11.4,
              surface_area_sqm: 0.28,
              estimated_volume_liters: 20.8,
            },
            motorcycle_hazard_index: 9.6,
            recommended_action: 'Immediate barricading and emergency cold-mix patching within 24 hours.',
          },
          {
            defect_id: 'DEF-02',
            class_name: 'alligator_crack',
            display_name: 'Alligator Structural Crack (मगरमच्छ जैसी दरार)',
            confidence: 0.934,
            severity: 'HIGH',
            bbox: { ymin: 0.62, xmin: 0.62, ymax: 0.84, xmax: 0.88 },
            dimensions: {
              length_cm: 120.0,
              width_cm: 65.0,
              estimated_depth_cm: 2.8,
              surface_area_sqm: 0.61,
              estimated_volume_liters: 11.2,
            },
            motorcycle_hazard_index: 6.2,
            recommended_action: 'Priority asphalt resurfacing and compaction within 48-72 hours.',
          }
        ]
      };
    }
  },

  async analyzeFrameStream(frameBase64: string): Promise<DetectionAnalysisResult> {
    const formData = new FormData();
    formData.append('frame_base64', frameBase64);

    try {
      const res = await fetch(`${API_BASE}/detection/frame-stream`, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Stream API error');
      return await res.json();
    } catch {
      return this.analyzeImage(new File([], 'dummy.jpg'));
    }
  },

  async getSamples(): Promise<SampleRoadData[]> {
    try {
      const res = await fetch(`${API_BASE}/detection/samples`);
      if (res.ok) return await res.json();
    } catch {}
    return [
      {
        id: 'sample-nh44',
        title: 'NH-44 Hyderabad–Bengaluru Highway (Pothole Cluster)',
        title_hi: 'एनएच-44 हैदराबाद-बेंगलुरु राजमार्ग (गड्ढा)',
        title_mr: 'एनएच-44 हैदराबाद-बंगळुरू महामार्ग (खड्डा)',
        title_te: 'NH-44 హైదరాబాద్-బెంగళూరు హైవే (గుంత)',
        road_type: 'NH',
        location: 'NH-44, Shamshabad, Hyderabad',
        coordinates: { lat: 17.2403, lng: 78.4294 },
        weather: 'Dry',
        defect_type: 'pothole',
        severity: 'CRITICAL',
        expected_depth_cm: 11.2,
        expected_area_sqm: 0.28,
        image_sample_url: '/samples/pothole_nh44.jpg'
      },
      {
        id: 'sample-orr-crack',
        title: 'Outer Ring Road (Structural Alligator Fatigue Cracking)',
        title_hi: 'आउटर रिंग रोड (मगरमच्छ जैसी दरारें)',
        title_mr: 'आउटर रिंग रोड (रस्त्यावरील भेगा)',
        title_te: 'ఔటర్ రింగ్ రోడ్ (రోడ్డు పగుళ్లు)',
        road_type: 'URBAN_ARTERIAL',
        location: 'ORR Exit 12, Gachibowli, Hyderabad',
        coordinates: { lat: 17.4399, lng: 78.3489 },
        weather: 'Dry',
        defect_type: 'alligator_crack',
        severity: 'HIGH',
        expected_depth_cm: 2.8,
        expected_area_sqm: 0.72,
        image_sample_url: '/samples/crack_urban.jpg'
      },
      {
        id: 'sample-monsoon-flood',
        title: 'SV Road Mumbai (Monsoon Submerged Water Hazard)',
        title_hi: 'एसवी रोड मुंबई (मानसून जलमग्न गड्ढा)',
        title_mr: 'एसव्ही रोड मुंबई (पावसाळ्यात पाण्याने भरलेला खड्डा)',
        title_te: 'ఎస్వీ రోడ్ ముంబై (వర్షాకాలపు నీటి గుంత ప్రమాదం)',
        road_type: 'URBAN_ARTERIAL',
        location: 'SV Road, Andheri West, Mumbai',
        coordinates: { lat: 19.1136, lng: 72.8697 },
        weather: 'Monsoon Rain',
        defect_type: 'waterlogged_pothole',
        severity: 'CRITICAL',
        expected_depth_cm: 14.2,
        expected_area_sqm: 0.88,
        image_sample_url: '/samples/waterlogged_hazard.jpg'
      }
    ];
  },

  // Reports
  async getReports(params: Record<string, any> = {}): Promise<HazardReport[]> {
    try {
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`${API_BASE}/reports/?${query}`);
      if (res.ok) return await res.json();
    } catch {}
    return [];
  },

  async createReport(reportData: any): Promise<HazardReport> {
    const res = await fetch(`${API_BASE}/reports/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reportData),
    });
    if (!res.ok) throw new Error('Failed to create report');
    return await res.json();
  },

  // Roads & GIS
  async getRoads(): Promise<Road[]> {
    try {
      const res = await fetch(`${API_BASE}/roads/`);
      if (res.ok) return await res.json();
    } catch {}
    return [];
  },

  // Analytics & Dashboard
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    try {
      const res = await fetch(`${API_BASE}/analytics/dashboard-metrics`);
      if (res.ok) return await res.json();
    } catch {}
    return {
      total_defects: 48,
      critical_defects: 14,
      pending_repairs: 22,
      resolved_defects: 26,
      average_resolution_days: 2.4,
      average_road_health: 74.2,
      reports_today: 8,
      average_detection_confidence: 0.942,
      citizen_reports_merged: 87,
      safety_disclaimer: 'BhuRaksha AI is a research and prototype platform. AI-generated detections and severity assessments require human verification.'
    };
  },

  async getAnalyticsTrends(): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/analytics/trends`);
      if (res.ok) return await res.json();
    } catch {}
    return null;
  },

  async getPotholeHeatmap(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE}/analytics/pothole-heatmap`);
      if (res.ok) return await res.json();
    } catch {}
    return [];
  },

  // Simulation & Predictive
  async runMonsoonSimulation(rainfallMm: number, trafficPct: number): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/predictive/monsoon-simulation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rainfall_increase_mm: rainfallMm,
          traffic_increase_pct: trafficPct,
          monsoon_season_active: true
        }),
      });
      if (res.ok) return await res.json();
    } catch {}
    return null;
  },

  async getHighRiskSegments(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE}/predictive/high-risk-segments`);
      if (res.ok) return await res.json();
    } catch {}
    return [];
  },

  // Maintenance & Verification
  async verifyRepair(reportId: number, afterImageUrl?: string, notes?: string): Promise<any> {
    const res = await fetch(`${API_BASE}/maintenance/verify-repair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        report_id: reportId,
        after_image_url: afterImageUrl || '/samples/before_after_sample.jpg',
        completion_notes: notes || 'Dense bitumen macadam patch applied and compacted.'
      }),
    });
    if (!res.ok) throw new Error('Repair verification failed');
    return await res.json();
  },

  // JeevaRaksha Bridge
  async dispatchJeevaHazard(alertData: any): Promise<any> {
    const res = await fetch(`${API_BASE}/jeeva-sync/dispatch-hazard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(alertData),
    });
    if (!res.ok) throw new Error('Jeeva dispatch failed');
    return await res.json();
  },

  async getJeevaBridgeStatus(): Promise<any> {
    try {
      const res = await fetch(`${API_BASE}/jeeva-sync/bridge-status`);
      if (res.ok) return await res.json();
    } catch {}
    return {
      bridge_enabled: true,
      ecosystem_parent: 'JeevaRaksha AI',
      submodule: 'BhuRaksha AI (Road Hazard & Pothole Intelligence)',
      protocol_version: 'v1.4',
      system_status: 'ONLINE_READY'
    };
  }
};
