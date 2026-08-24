"""
Configuration settings for BhuRaksha AI backend.
"""
from typing import List
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "BhuRaksha AI"
    PROJECT_HINDI_NAME: str = "भूरक्षा AI"
    TAGLINE: str = "Intelligent Road Safety & Pothole Detection Platform"
    TAGLINE_SANSKRIT: str = "भूमेः सुरक्षा, जीवनस्य रक्षा"
    API_V1_STR: str = "/api/v1"
    VERSION: str = "1.0.0"

    # Security
    SECRET_KEY: str = "bhuraksha-ai-super-secret-key-production-change-in-prod-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "*"
    ]

    # Database
    DATABASE_URL: str = "sqlite:///./bhuraksha.db"

    # JeevaRaksha AI Ecosystem Bridge
    JEEVARAKSHA_SYNC_ENABLED: bool = True
    JEEVARAKSHA_ENDPOINT: str = "http://localhost:8001/api/v1/road-hazards"

    # AI Detection Thresholds
    CONFIDENCE_THRESHOLD: float = 0.50
    DUPLICATE_DISTANCE_METERS: float = 25.0

    model_config = {
        "case_sensitive": True,
        "env_file": ".env",
        "extra": "ignore"
    }


# Indian Road Congress (IRC) Road Classifications
ROAD_CLASSIFICATIONS = {
    "NH": {
        "code": "NH",
        "name": "National Highway",
        "speed_limit_kmh": 100,
        "traffic_multiplier": 1.5,
        "repair_sla_hours": 24,
    },
    "SH": {
        "code": "SH",
        "name": "State Highway",
        "speed_limit_kmh": 80,
        "traffic_multiplier": 1.3,
        "repair_sla_hours": 48,
    },
    "MDR": {
        "code": "MDR",
        "name": "Major District Road",
        "speed_limit_kmh": 60,
        "traffic_multiplier": 1.1,
        "repair_sla_hours": 72,
    },
    "URBAN_ARTERIAL": {
        "code": "URBAN_ARTERIAL",
        "name": "Urban Arterial Corridor",
        "speed_limit_kmh": 60,
        "traffic_multiplier": 1.4,
        "repair_sla_hours": 24,
    },
    "URBAN_COLLECTOR": {
        "code": "URBAN_COLLECTOR",
        "name": "Urban Collector Street",
        "speed_limit_kmh": 40,
        "traffic_multiplier": 1.0,
        "repair_sla_hours": 96,
    },
    "RURAL": {
        "code": "RURAL",
        "name": "Rural / Village Road (PMGSY)",
        "speed_limit_kmh": 40,
        "traffic_multiplier": 0.8,
        "repair_sla_hours": 120,
    },
}

settings = Settings()
