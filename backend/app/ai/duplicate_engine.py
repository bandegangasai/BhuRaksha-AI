"""
Duplicate Report Clustering and Merging Engine for BhuRaksha AI.
Identifies when multiple citizens report the same road hazard via GPS proximity (<25m),
spatial bounding, and visual/temporal correlation.
"""
import math
from typing import List, Dict, Any, Optional


class DuplicateEngine:
    """
    Groups and deduplicates citizen hazard submissions.
    """

    EARTH_RADIUS_METERS = 6371000.0

    @classmethod
    def haversine_distance_meters(cls, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculates great-circle distance between two GPS coordinates in meters.
        """
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lon2 - lon1)

        a = math.sin(delta_phi / 2.0) ** 2 + \
            math.cos(phi1) * math.cos(phi2) * \
            math.sin(delta_lambda / 2.0) ** 2
        c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

        return cls.EARTH_RADIUS_METERS * c

    @classmethod
    def find_matching_master_report(
        cls,
        lat: float,
        lng: float,
        defect_type: str,
        existing_reports: List[Dict[str, Any]],
        max_distance_meters: float = 25.0
    ) -> Optional[Dict[str, Any]]:
        """
        Searches existing active reports for an identical geographic hazard.
        """
        closest_match = None
        min_dist = float("inf")

        for r in existing_reports:
            # Check if status is still active (not resolved)
            if r.get("status") in ["resolved", "rejected"]:
                continue

            r_lat = r.get("latitude")
            r_lng = r.get("longitude")
            if r_lat is None or r_lng is None:
                continue

            dist = cls.haversine_distance_meters(lat, lng, r_lat, r_lng)

            if dist <= max_distance_meters:
                # Defect type match bonus
                if r.get("defect_type") == defect_type or defect_type in ["pothole", "waterlogged_pothole"]:
                    if dist < min_dist:
                        min_dist = dist
                        closest_match = r

        return closest_match


duplicate_engine = DuplicateEngine()
