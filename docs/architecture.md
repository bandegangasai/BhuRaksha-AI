# BhuRaksha AI (भूरक्षा AI) — Architecture & Technical Specification

> **Sanskrit Vision**: "भूमेः सुरक्षा, जीवनस्य रक्षा" (Protection of Land, Preservation of Life)  
> **Parent Platform**: JeevaRaksha AI (Life Safety & Emergency Response Ecosystem)

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph Capture Layer
        C1[Smartphone Dashcam]
        C2[Municipal Patrol Vehicle]
        C3[Citizen Mobile App]
    end

    subgraph AI Vision & Telemetry Engine
        V1[BhuRaksha EdgeVision YOLOv8 / v11]
        V2[Volumetric Depth & Geometric Estimator]
        V3[Privacy Guard: License Plate & Face Blur]
    end

    subgraph Spatial & Intelligence Processing
        S1[Haversine Spatial Proximity Clusterer <25m]
        S2[Algorithmic Priority Engine P1/P2/P3]
        S3[IRC Pavement Condition Index PCI Calculator]
        S4[Monsoon Predictive Degradation Simulator]
    end

    subgraph Persistence Layer
        DB[(PostgreSQL / SQLite Database)]
        AUD[(Immutable Audit Trail Logs)]
    end

    subgraph Application & User Surfaces
        UI1[3D Stylized Indian Road Hero & Digital Twin]
        UI2[Multilingual React UI: EN / HI / MR / TE]
        UI3[GIS Leaflet Hazard Heatmap]
        UI4[Municipality Work Order & Repair QA]
    end

    subgraph JeevaRaksha Life Safety Bridge
        J1[108 Emergency Ambulance Dynamic Rerouting]
        J2[2-Wheeler Crash Pre-Warning Grid]
    end

    C1 & C2 & C3 --> V1
    V1 --> V2 & V3
    V2 --> S1
    S1 --> S2 --> DB
    S2 --> S3 --> DB
    S3 --> S4
    DB --> UI1 & UI2 & UI3 & UI4
    S2 -->|Critical Hazard Geofence| J1 & J2
```

---

## 2. Mathematical Formulations

### A. Spatial Clustering (Haversine Distance)
Given citizen report coordinate \((\phi_1, \lambda_1)\) and master hazard coordinate \((\phi_2, \lambda_2)\):

\[
a = \sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)
\]
\[
d = 2 R \cdot \text{atan2}\left(\sqrt{a}, \sqrt{1-a}\right)
\]
If \(d \le 25.0 \text{ meters}\), the incident is clustered and merged into the master hazard, incrementing the community duplicate weight.

---

### B. Composite Road Hazard Priority Score
\[
P = \left( W_{\text{base}} + 2.5 \cdot D_{\text{cm}} + 15.0 \cdot A_{\text{m}^2} \right) \times M_{\text{road}} \times M_{\text{traffic}} \times M_{\text{monsoon}} + 1.2 \times N_{\text{duplicates}}
\]
Where:
- \(M_{\text{road}}\): National Highway = 1.35, Urban Arterial = 1.30, State Highway = 1.20, Rural = 0.90
- \(M_{\text{monsoon}}\): 1.30 for wet / waterlogged surfaces (submerged invisibility)
- Priority Tiers:
  - \(P \ge 75.0\) \(\rightarrow\) **CRITICAL (P1)**: 24-hour repair SLA
  - \(55.0 \le P < 75.0\) \(\rightarrow\) **HIGH (P2)**: 48-hour repair SLA
  - \(35.0 \le P < 55.0\) \(\rightarrow\) **MODERATE (P3)**: 96-hour repair SLA
  - \(P < 35.0\) \(\rightarrow\) **LOW**: Routine scheduled maintenance

---

### C. IRC Pavement Condition Index (PCI) / Road Health
\[
\text{Health Score} = \max\left(5.0, 100.0 - \sum_{i=1}^{k} \frac{w_i}{\text{Length}_{\text{km}} \times \text{Lanes}} \times 2.5\right)
\]

---

## 3. JeevaRaksha AI Emergency Integration Contract

When BhuRaksha AI detects a `CRITICAL (P1)` defect with \( \text{Motorcycle Risk} \ge 9.0 \), an automated telemetry packet is broadcast via the `/api/v1/jeeva-sync/dispatch-hazard` interface:

```json
{
  "alert_id": "ALT-JEEVA-2026-000101",
  "source_module": "BhuRaksha-AI",
  "target_module": "JeevaRaksha-EmergencyResponse",
  "hazard_type": "waterlogged_pothole",
  "severity": "CRITICAL",
  "latitude": 17.2403,
  "longitude": 78.4294,
  "road_name": "NH-44 Hyderabad Express KM 14.2",
  "motorcycle_casualty_risk": "EXTREME",
  "recommended_safe_speed_kmh": 35
}
```

---

## 4. Privacy and Security by Design

1. **Automated PII Blur**: Edge filter automatically masks vehicle license plates (HSRP registration marks) and driver/pedestrian faces prior to persistence.
2. **Role-Based Access Control (RBAC)**:
   - `citizen`: Submit reports, view public GIS map, track report status.
   - `operator`: Assign repair work orders, update maintenance stages, view analytics.
   - `admin`: Full system configuration, AI model parameters, audit trail inspection.
3. **Audit Trail**: Every status transition and duplicate merge is recorded in the `audit_logs` table with timestamp and actor metadata.
