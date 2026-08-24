# BhuRaksha AI (भूरक्षा AI) — Verification & System Walkthrough

**BhuRaksha AI** (भूरक्षा AI) is an AI-powered intelligent road-condition and pothole detection platform designed specifically for Indian road networks and smart cities, acting as the core infrastructure safety module inside the **JeevaRaksha AI** life safety ecosystem.

---

## 1. Project Summary

| Attribute | Details |
|---|---|
| **Project Name** | **BhuRaksha AI** (भूरक्षा AI) |
| **Sanskrit Mantra** | *"भूमेः सुरक्षा, जीवनस्य रक्षा"* (Protection of Land, Preservation of Life) |
| **Parent Ecosystem** | **JeevaRaksha AI** (`https://github.com/bandegangasai/JeevaRaksha-AI`) |
| **Languages Supported** | **English**, **Hindi (हिन्दी)**, **Marathi (मराठी)**, **Telugu (తెలుగు)** |
| **Backend Stack** | FastAPI 0.115+, Python 3.12, SQLAlchemy 2.0, Pydantic V2, Pytest |
| **Frontend Stack** | React 18, TypeScript, Vite 5, Tailwind CSS, Three.js, React Three Fiber, Leaflet, Chart.js |
| **Repository Path** | `https://github.com/bandegangasai/BhuRaksha-AI` |
| **Live Web App** | `https://bandegangasai.github.io/BhuRaksha-AI/` |

---

## 2. Key Modules Implemented

### A. 3D WebGL Hero & Digital Twin
- **`HeroRoad3D.tsx`**: Stylized 3D Indian road environment with continuous asphalt, lane dividers, animated auto-rickshaws and motorbikes, dynamic AI laser scanning beam, and 3D defect popup billboard.
- **`RoadDigitalTwin3D.tsx`**: Interactive 3D structural corridor model with clickable 3D defect pins, depth profiles, LiDAR elevation contour grids, and wireframe mesh layers.
- **`FallbackRoad2D.tsx`**: 2D Canvas fallback mode for low-power devices.

### B. Complete 4-Language i18n
- Full translation dictionaries in `src/locales/en.json`, `hi.json`, `mr.json`, and `te.json`.
- Dynamic language switcher with native script rendering (Devanagari, Telugu, Latin) and localStorage persistence.

### C. AI Computer Vision Studio
- **Multi-Input Modes**: Image Upload, Dashcam Video Analysis, Live Webcam continuous scanner, and Indian Road Presets (NH-44 Hyderabad, SV Road Mumbai, Silk Board Bengaluru).
- **Physical Metric Estimation**: Length $\times$ Width $\times$ Depth (cm), Surface Area ($m^2$), and Volumetric Bitumen Loss (Liters).
- **Privacy-by-Design**: Automated license plate and driver face blur toggle.

### D. GIS Interactive Hazard Heatmap
- Leaflet map centered on Indian geography with city selector (Hyderabad, Mumbai, Bengaluru, Delhi, Chennai, Pune).
- Filter by Severity (Critical P1, High P2, Moderate P3, Low) and Lifecycle Status (Active, Repaired).

### E. Citizen Reporting & Spatial Duplicate Clustering
- Geolocation capture with "Auto-Detect My GPS" button.
- Unique BhuRaksha Tracking ID generation (`BR-2026-XXXXXX`).
- Haversine proximity clustering ($<25\text{m}$) merges duplicate citizen reports into one master hazard and elevates its maintenance priority score.

### F. Municipality Priority Engine & Maintenance Workflow
- Multi-variable priority formulation ranking P1/P2/P3.
- 5-Stage Kanban board (`Detected` $\rightarrow$ `Verified` $\rightarrow$ `Assigned` $\rightarrow$ `Under Repair` $\rightarrow$ `Resolved`).
- **AI Before/After Repair QA**: Compares pre-repair defect photos with post-repair patch images to certify asphalt compaction and defect closure.

### G. Monsoon Degradation & Predictive Maintenance Simulator
- Interactive slider simulating $+0\text{mm}$ to $+150\text{mm}$ heavy monsoon precipitation and heavy-axle traffic.
- Forecasts 30-day and 60-day pavement health drops and repeat pothole probabilities.

### H. JeevaRaksha AI Life Safety Bridge
- Direct telemetry synchronization with JeevaRaksha AI to dynamically reroute 108 Emergency Ambulances and broadcast hazard warnings to motorcyclists.

---

## 3. Test & Verification Results

### Automated Pytest Suite (16/16 Passed)
```
tests/test_ai_engines.py::test_vision_engine_simulation PASSED           [  6%]
tests/test_ai_engines.py::test_severity_engine_calculation PASSED        [ 12%]
tests/test_ai_engines.py::test_duplicate_engine_haversine PASSED         [ 18%]
tests/test_ai_engines.py::test_road_health_engine PASSED                 [ 25%]
tests/test_ai_engines.py::test_predictive_monsoon_simulation PASSED      [ 31%]
tests/test_ai_engines.py::test_repair_verification_engine PASSED         [ 37%]
tests/test_api.py::test_root_and_health PASSED                           [ 43%]
tests/test_api.py::test_auth_login PASSED                                [ 50%]
tests/test_api.py::test_get_samples PASSED                               [ 56%]
tests/test_api.py::test_get_roads_and_classifications PASSED             [ 62%]
tests/test_api.py::test_get_dashboard_metrics PASSED                     [ 68%]
tests/test_api.py::test_analytics_trends PASSED                          [ 75%]
tests/test_api.py::test_pothole_heatmap PASSED                           [ 81%]
tests/test_api.py::test_predictive_simulation PASSED                     [ 87%]
tests/test_api.py::test_jeeva_hazard_dispatch PASSED                     [ 93%]
tests/test_workflows.py::test_citizen_report_lifecycle_and_duplicate_merge PASSED [100%]
======================= 16 passed in 1.25s =======================
```

### Frontend Production Build
```
✓ built in 13.79s
dist/index.html                     1.56 kB │ gzip:   0.86 kB
dist/assets/index-DmvHOYoS.css     35.93 kB │ gzip:   6.74 kB
dist/assets/index-CdUXi65a.js   1,511.50 kB │ gzip: 436.76 kB
```
