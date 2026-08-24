"""
Road Health and Pavement Condition Index (PCI) Engine for BhuRaksha AI.
Calculates road segment and corridor health scores (0 - 100) following IRC guidelines.
"""
from typing import List, Dict, Any


class RoadHealthEngine:
    """
    Computes Pavement Condition Index (PCI) and overall health score for road corridors.
    """

    @classmethod
    def calculate_segment_health(
        cls,
        defects: List[Dict[str, Any]],
        segment_length_km: float = 1.0,
        surface_type: str = "Asphalt",
        lane_count: int = 4
    ) -> Dict[str, Any]:
        """
        Computes health score (0 to 100) based on defect density and deduction points.
        """
        base_health = 100.0
        deduct_points = 0.0

        for d in defects:
            severity = d.get("severity", "LOW")
            defect_type = d.get("defect_type", "pothole")

            weight = {
                "CRITICAL": 18.0,
                "HIGH": 10.0,
                "MODERATE": 5.0,
                "LOW": 2.0
            }.get(severity, 3.0)

            if defect_type in ["waterlogged_pothole", "open_manhole"]:
                weight *= 1.35
            elif defect_type == "alligator_crack":
                weight *= 1.15

            deduct_points += weight

        # Normalize by segment length and lanes
        area_factor = max(1.0, segment_length_km * lane_count)
        normalized_deduct = (deduct_points / area_factor) * 2.5

        health_score = max(5.0, min(100.0, round(base_health - normalized_deduct, 1)))

        # Categorical rating
        if health_score >= 85.0:
            rating = "EXCELLENT"
            color = "#10B981"  # Emerald
            action_needed = "Routine preventative inspection"
        elif health_score >= 70.0:
            rating = "GOOD"
            color = "#3B82F6"  # Blue
            action_needed = "Minor surface maintenance"
        elif health_score >= 50.0:
            rating = "FAIR"
            color = "#F59E0B"  # Amber
            action_needed = "Patching & slurry seal required"
        elif health_score >= 30.0:
            rating = "POOR"
            color = "#EF4444"  # Red
            action_needed = "Urgent structural rehabilitation"
        else:
            rating = "CRITICAL"
            color = "#991B1B"  # Dark Red
            action_needed = "Emergency lane closure & full reconstruction"

        return {
            "health_score": health_score,
            "pavement_condition_index": health_score,
            "rating": rating,
            "color_hex": color,
            "total_defects": len(defects),
            "defect_density_per_km": round(len(defects) / max(0.1, segment_length_km), 1),
            "action_needed": action_needed,
            "disclaimer": "Prototype index metric based on detected visual surface distress."
        }


road_health_engine = RoadHealthEngine()
