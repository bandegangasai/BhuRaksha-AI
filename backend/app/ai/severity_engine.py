"""
Severity and Risk Classification Engine for BhuRaksha AI.
Computes multi-parameter hazard severity based on physical defect size,
road speed limits, traffic density, motorcycle exposure, and monsoon moisture.
"""
from typing import Dict, Any


class SeverityEngine:
    """
    Evaluates road hazard severity on a 4-tier scale: LOW, MODERATE, HIGH, CRITICAL.
    Designed for Indian traffic conditions with high two-wheeler density.
    """

    SEVERITY_LEVELS = ["LOW", "MODERATE", "HIGH", "CRITICAL"]

    @classmethod
    def calculate_severity(
        cls,
        defect_type: str,
        depth_cm: float,
        area_sqm: float,
        road_classification: str = "NH",
        traffic_density: str = "HIGH",
        weather_context: str = "Dry",
        duplicate_report_count: int = 1
    ) -> Dict[str, Any]:
        """
        Computes composite hazard score (0 to 100) and maps to categorical severity.
        """
        # 1. Base Defect Score
        base_scores = {
            "pothole": 35.0,
            "waterlogged_pothole": 55.0,
            "open_manhole": 70.0,
            "alligator_crack": 20.0,
            "longitudinal_crack": 15.0,
            "debris": 25.0
        }
        score = base_scores.get(defect_type, 30.0)

        # 2. Depth Contribution
        if depth_cm > 10.0:
            score += 25.0
        elif depth_cm > 5.0:
            score += 15.0
        elif depth_cm > 2.5:
            score += 8.0

        # 3. Area Contribution
        if area_sqm > 0.6:
            score += 15.0
        elif area_sqm > 0.2:
            score += 8.0

        # 4. Road Classification & Speed Limit Multiplier
        road_weights = {
            "NH": 1.35,              # National Highway (High speed -> high collision/topple risk)
            "URBAN_ARTERIAL": 1.30,  # High traffic city corridor
            "SH": 1.20,              # State Highway
            "MDR": 1.05,             # Major District Road
            "URBAN_COLLECTOR": 1.0,
            "RURAL": 0.90
        }
        score *= road_weights.get(road_classification, 1.0)

        # 5. Traffic Density
        traffic_weights = {
            "VERY_HIGH": 1.25,
            "HIGH": 1.15,
            "MEDIUM": 1.0,
            "LOW": 0.85
        }
        score *= traffic_weights.get(traffic_density, 1.0)

        # 6. Weather / Monsoon Impact
        if "rain" in weather_context.lower() or "wet" in weather_context.lower() or "monsoon" in weather_context.lower():
            score *= 1.30  # Submerged potholes are invisible and cause hydroplaning

        # 7. Citizen Duplicate Frequency
        if duplicate_report_count >= 10:
            score += 12.0
        elif duplicate_report_count >= 4:
            score += 6.0

        score = min(100.0, round(score, 1))

        # Categorical mapping
        if score >= 75.0:
            severity = "CRITICAL"
            priority = "P1"
            sla_hours = 24
        elif score >= 55.0:
            severity = "HIGH"
            priority = "P2"
            sla_hours = 48
        elif score >= 35.0:
            severity = "MODERATE"
            priority = "P3"
            sla_hours = 96
        else:
            severity = "LOW"
            priority = "P3"
            sla_hours = 168

        # 2-Wheeler Risk Score (0-10 scale)
        motorcycle_risk = round(min(10.0, (score / 10.0) * 1.08), 1)

        return {
            "severity": severity,
            "hazard_score": score,
            "priority_level": priority,
            "repair_sla_hours": sla_hours,
            "motorcycle_risk_index": motorcycle_risk,
            "is_ai_estimate": True,
            "disclaimer": "AI estimate for decision support. Requires municipal field verification."
        }


severity_engine = SeverityEngine()
