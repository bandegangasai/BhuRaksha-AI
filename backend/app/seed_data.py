"""
Seed data generator for BhuRaksha AI.
Populates realistic Indian road corridors, hazard reports, duplicate clusters, and work orders.
"""
from datetime import datetime, timedelta
import random
from app.database.session import SessionLocal, engine, Base
from app.models.models import User, Road, RoadSegment, HazardReport, MaintenanceRecord, AuditLog
from app.core.security import get_password_hash


def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if data already seeded
    if db.query(User).count() > 0:
        db.close()
        return

    print("[BhuRaksha Seed] Seeding initial database with Indian road datasets...")

    # 1. Users
    admin_user = User(
        email="admin@bhuraksha.gov.in",
        full_name="Dr. Rajeshwar Sharma",
        hashed_password=get_password_hash("Admin@123"),
        role="admin",
        department="NHAI / Ministry of Road Transport",
        phone="+91-9876543210",
        language_preference="en"
    )
    operator_user = User(
        email="operator@bhuraksha.gov.in",
        full_name="Sunita Deshmukh",
        hashed_password=get_password_hash("Operator@123"),
        role="operator",
        department="GHMC Smart City Operations",
        phone="+91-9876543211",
        language_preference="hi"
    )
    citizen_user = User(
        email="citizen@bhuraksha.gov.in",
        full_name="Karthik Reddy",
        hashed_password=get_password_hash("Citizen@123"),
        role="citizen",
        department=None,
        phone="+91-9876543212",
        language_preference="te"
    )
    db.add_all([admin_user, operator_user, citizen_user])
    db.commit()

    # 2. Road Corridors & Segments
    roads_data = [
        {
            "code": "NH-44",
            "name": "NH-44 Hyderabad–Bengaluru Highway",
            "classification": "NH",
            "city": "Hyderabad",
            "state": "Telangana",
            "total_length_km": 42.5,
            "average_health_score": 62.4,
            "speed_limit_kmh": 100,
            "lane_count": 6,
            "traffic_density": "VERY_HIGH",
            "segments": [
                {"index": 1, "start": (17.2403, 78.4294), "end": (17.2750, 78.4100), "health": 54.0, "defects": 8, "risk": "CRITICAL"},
                {"index": 2, "start": (17.2750, 78.4100), "end": (17.3100, 78.3950), "health": 68.5, "defects": 4, "risk": "HIGH"},
                {"index": 3, "start": (17.3100, 78.3950), "end": (17.3500, 78.3800), "health": 78.0, "defects": 2, "risk": "LOW"},
            ]
        },
        {
            "code": "ORR-HYD",
            "name": "Hyderabad Outer Ring Road (Nehru ORR)",
            "classification": "URBAN_ARTERIAL",
            "city": "Hyderabad",
            "state": "Telangana",
            "total_length_km": 158.0,
            "average_health_score": 86.5,
            "speed_limit_kmh": 120,
            "lane_count": 8,
            "traffic_density": "HIGH",
            "segments": [
                {"index": 1, "start": (17.4399, 78.3489), "end": (17.4700, 78.3600), "health": 82.0, "defects": 2, "risk": "LOW"},
                {"index": 2, "start": (17.4700, 78.3600), "end": (17.5100, 78.3750), "health": 91.0, "defects": 0, "risk": "LOW"},
            ]
        },
        {
            "code": "SV-ROAD",
            "name": "Swami Vivekanand Road (SV Road Corridor)",
            "classification": "URBAN_ARTERIAL",
            "city": "Mumbai",
            "state": "Maharashtra",
            "total_length_km": 24.0,
            "average_health_score": 48.2,
            "speed_limit_kmh": 50,
            "lane_count": 4,
            "traffic_density": "VERY_HIGH",
            "segments": [
                {"index": 1, "start": (19.1136, 72.8697), "end": (19.1400, 72.8500), "health": 42.0, "defects": 14, "risk": "CRITICAL"},
                {"index": 2, "start": (19.1400, 72.8500), "end": (19.1750, 72.8400), "health": 55.0, "defects": 7, "risk": "HIGH"},
            ]
        },
        {
            "code": "ORR-BLR",
            "name": "Bengaluru Outer Ring Road (Silk Board–Marathahalli)",
            "classification": "URBAN_ARTERIAL",
            "city": "Bengaluru",
            "state": "Karnataka",
            "total_length_km": 32.0,
            "average_health_score": 53.8,
            "speed_limit_kmh": 60,
            "lane_count": 6,
            "traffic_density": "VERY_HIGH",
            "segments": [
                {"index": 1, "start": (12.9177, 77.6238), "end": (12.9400, 77.6600), "health": 46.0, "defects": 11, "risk": "CRITICAL"},
                {"index": 2, "start": (12.9400, 77.6600), "end": (12.9700, 77.6900), "health": 61.5, "defects": 5, "risk": "MODERATE"},
            ]
        },
        {
            "code": "RING-DEL",
            "name": "Mahatma Gandhi Ring Road (Delhi)",
            "classification": "URBAN_ARTERIAL",
            "city": "Delhi",
            "state": "Delhi",
            "total_length_km": 47.0,
            "average_health_score": 67.0,
            "speed_limit_kmh": 70,
            "lane_count": 8,
            "traffic_density": "VERY_HIGH",
            "segments": [
                {"index": 1, "start": (28.5700, 77.2500), "end": (28.6100, 77.2800), "health": 63.0, "defects": 6, "risk": "MODERATE"},
            ]
        },
        {
            "code": "ANNA-CHE",
            "name": "Anna Salai (Mount Road)",
            "classification": "URBAN_ARTERIAL",
            "city": "Chennai",
            "state": "Tamil Nadu",
            "total_length_km": 14.5,
            "average_health_score": 74.0,
            "speed_limit_kmh": 50,
            "lane_count": 6,
            "traffic_density": "HIGH",
            "segments": [
                {"index": 1, "start": (13.0100, 80.2100), "end": (13.0600, 80.2600), "health": 74.0, "defects": 3, "risk": "LOW"},
            ]
        }
    ]

    for rd in roads_data:
        road = Road(
            code=rd["code"],
            name=rd["name"],
            classification=rd["classification"],
            city=rd["city"],
            state=rd["state"],
            total_length_km=rd["total_length_km"],
            average_health_score=rd["average_health_score"],
            speed_limit_kmh=rd["speed_limit_kmh"],
            lane_count=rd["lane_count"],
            traffic_density=rd["traffic_density"]
        )
        db.add(road)
        db.flush()

        for seg in rd["segments"]:
            segment = RoadSegment(
                road_id=road.id,
                segment_index=seg["index"],
                start_lat=seg["start"][0],
                start_lng=seg["start"][1],
                end_lat=seg["end"][0],
                end_lng=seg["end"][1],
                health_score=seg["health"],
                defect_count=seg["defects"],
                surface_type="Asphalt",
                pavement_condition_index=seg["health"],
                predicted_risk_30d=seg["risk"],
                last_inspected=datetime.utcnow() - timedelta(days=2)
            )
            db.add(segment)

    db.commit()

    # 3. Realistic Hazard Reports with Duplicate Clusters & Dimensions
    sample_reports = [
        {
            "report_id": "BR-2026-000101",
            "title": "Severe Crater Pothole on NH-44 Express Lane",
            "description": "Deep 11cm pothole with sharp edges. Multiple near-misses observed for high-speed two-wheelers.",
            "defect_type": "pothole",
            "severity": "CRITICAL",
            "confidence_score": 0.962,
            "status": "under_repair",
            "lat": 17.2403,
            "lng": 78.4294,
            "road_name": "NH-44 Hyderabad-Bengaluru Highway",
            "city": "Hyderabad",
            "district": "Rangareddy",
            "address": "Near Shamshabad Airport Toll Plaza, NH-44 KM 14",
            "image_url": "/samples/pothole_nh44.jpg",
            "dimensions": {"length_cm": 65.0, "width_cm": 48.0, "estimated_depth_cm": 11.2, "surface_area_sqm": 0.245, "estimated_volume_liters": 17.8},
            "duplicate_count": 17,  # Merged 17 citizen reports!
            "priority": "P1",
            "motorcycle_risk": 9.6,
            "weather": "Dry",
            "created_days_ago": 3
        },
        {
            "report_id": "BR-2026-000102",
            "title": "Submerged Water Hazard on SV Road Underpass",
            "description": "Invisible pothole underwater after heavy downpour. Risk of two-wheeler skid.",
            "defect_type": "waterlogged_pothole",
            "severity": "CRITICAL",
            "confidence_score": 0.941,
            "status": "assigned",
            "lat": 19.1136,
            "lng": 72.8697,
            "road_name": "SV Road Andheri Flyover Base",
            "city": "Mumbai",
            "district": "Mumbai Suburban",
            "address": "Opposite Andheri Metro Pillar 84, SV Road",
            "image_url": "/samples/waterlogged_hazard.jpg",
            "dimensions": {"length_cm": 85.0, "width_cm": 70.0, "estimated_depth_cm": 14.5, "surface_area_sqm": 0.467, "estimated_volume_liters": 44.0},
            "duplicate_count": 23,
            "priority": "P1",
            "motorcycle_risk": 9.9,
            "weather": "Monsoon Rain",
            "created_days_ago": 1
        },
        {
            "report_id": "BR-2026-000103",
            "title": "Structural Fatigue Alligator Cracking on ORR",
            "description": "Extensive web fatigue cracking across middle lane with bitumen loss.",
            "defect_type": "alligator_crack",
            "severity": "HIGH",
            "confidence_score": 0.915,
            "status": "verified",
            "lat": 17.4399,
            "lng": 78.3489,
            "road_name": "Hyderabad Outer Ring Road",
            "city": "Hyderabad",
            "district": "Rangareddy",
            "address": "ORR Exit 12 Northbound, Gachibowli Junction",
            "image_url": "/samples/crack_urban.jpg",
            "dimensions": {"length_cm": 180.0, "width_cm": 95.0, "estimated_depth_cm": 3.0, "surface_area_sqm": 1.34, "estimated_volume_liters": 26.1},
            "duplicate_count": 6,
            "priority": "P2",
            "motorcycle_risk": 6.8,
            "weather": "Dry",
            "created_days_ago": 4
        },
        {
            "report_id": "BR-2026-000104",
            "title": "Sunken Sewer Manhole Cover on Silk Board Junction",
            "description": "Manhole cover depressed 8cm below road grade creating severe thump shock.",
            "defect_type": "open_manhole",
            "severity": "CRITICAL",
            "confidence_score": 0.978,
            "status": "detected",
            "lat": 12.9177,
            "lng": 77.6238,
            "road_name": "Bengaluru Outer Ring Road",
            "city": "Bengaluru",
            "district": "Bengaluru Urban",
            "address": "Silk Board Flyover Ramp South, Hosur Road link",
            "image_url": "/samples/pothole_nh44.jpg",
            "dimensions": {"length_cm": 60.0, "width_cm": 60.0, "estimated_depth_cm": 8.0, "surface_area_sqm": 0.283, "estimated_volume_liters": 14.7},
            "duplicate_count": 12,
            "priority": "P1",
            "motorcycle_risk": 9.4,
            "weather": "Dry",
            "created_days_ago": 0
        },
        {
            "report_id": "BR-2026-000105",
            "title": "Completed Patch Resurfacing on Delhi Ring Road",
            "description": "Pothole filled with dense bituminous macadam and compacted with roller.",
            "defect_type": "pothole",
            "severity": "LOW",
            "confidence_score": 0.950,
            "status": "resolved",
            "lat": 28.5700,
            "lng": 77.2500,
            "road_name": "Inner Ring Road",
            "city": "Delhi",
            "district": "South Delhi",
            "address": "Near Ashram Flyover, Ring Road East",
            "image_url": "/samples/before_after_sample.jpg",
            "dimensions": {"length_cm": 50.0, "width_cm": 40.0, "estimated_depth_cm": 0.0, "surface_area_sqm": 0.157, "estimated_volume_liters": 0.0},
            "duplicate_count": 8,
            "priority": "P3",
            "motorcycle_risk": 1.2,
            "weather": "Dry",
            "created_days_ago": 6
        },
        {
            "report_id": "BR-2026-000106",
            "title": "Surface Pothole on Anna Salai Guindy Stretches",
            "description": "Moderate depth pothole near bus stop causing bus swerving.",
            "defect_type": "pothole",
            "severity": "MODERATE",
            "confidence_score": 0.932,
            "status": "assigned",
            "lat": 13.0100,
            "lng": 80.2100,
            "road_name": "Anna Salai Mount Road",
            "city": "Chennai",
            "district": "Chennai",
            "address": "Guindy Industrial Estate Bus Stop, Anna Salai",
            "image_url": "/samples/pothole_nh44.jpg",
            "dimensions": {"length_cm": 42.0, "width_cm": 35.0, "estimated_depth_cm": 4.5, "surface_area_sqm": 0.115, "estimated_volume_liters": 3.4},
            "duplicate_count": 4,
            "priority": "P3",
            "motorcycle_risk": 5.4,
            "weather": "Dry",
            "created_days_ago": 2
        }
    ]

    for rep in sample_reports:
        c_time = datetime.utcnow() - timedelta(days=rep["created_days_ago"])
        report_obj = HazardReport(
            report_id=rep["report_id"],
            title=rep["title"],
            description=rep["description"],
            defect_type=rep["defect_type"],
            severity=rep["severity"],
            confidence_score=rep["confidence_score"],
            status=rep["status"],
            latitude=rep["lat"],
            longitude=rep["lng"],
            road_name=rep["road_name"],
            city=rep["city"],
            district=rep["district"],
            address=rep["address"],
            image_url=rep["image_url"],
            dimensions_json=rep["dimensions"],
            duplicate_count=rep["duplicate_count"],
            priority_level=rep["priority"],
            weather_context=rep["weather"],
            motorcycle_risk_index=rep["motorcycle_risk"],
            created_at=c_time,
            updated_at=c_time
        )
        db.add(report_obj)
        db.flush()

        # Add Maintenance Record for under_repair / assigned / resolved
        if rep["status"] in ["under_repair", "assigned", "resolved"]:
            m_record = MaintenanceRecord(
                report_id=report_obj.id,
                work_order_no=f"WO-2026-{report_obj.id:04d}",
                assigned_crew=f"Rapid Action Patch Team #{random.randint(1, 8)}",
                contractor_name="Larsen & Toubro Infra Maintenance / NHAI Highway Patrol",
                scheduled_date=c_time + timedelta(hours=12),
                estimated_cost_inr=6500.0,
                actual_cost_inr=6200.0 if rep["status"] == "resolved" else None,
                before_image_url=rep["image_url"],
                after_image_url="/samples/before_after_sample.jpg" if rep["status"] == "resolved" else None,
                ai_verification_status="PASSED" if rep["status"] == "resolved" else "PENDING",
                ai_verification_score=0.94 if rep["status"] == "resolved" else None,
                completion_notes="Asphalt patch cold-mixed, vibratory-compacted, and sealed against water ingress." if rep["status"] == "resolved" else None,
                resolved_at=c_time + timedelta(days=2) if rep["status"] == "resolved" else None,
                created_at=c_time
            )
            db.add(m_record)

    db.commit()
    db.close()
    print("[BhuRaksha Seed] Seed completed successfully.")


if __name__ == "__main__":
    init_db()
