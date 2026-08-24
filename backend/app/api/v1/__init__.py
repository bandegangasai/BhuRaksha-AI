"""
API v1 router bundle for BhuRaksha AI.
"""
from fastapi import APIRouter
from app.api.v1 import (
    auth,
    detection,
    reports,
    roads,
    maintenance,
    analytics,
    predictive,
    jeeva_sync,
    health,
)

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(detection.router)
api_router.include_router(reports.router)
api_router.include_router(roads.router)
api_router.include_router(maintenance.router)
api_router.include_router(analytics.router)
api_router.include_router(predictive.router)
api_router.include_router(jeeva_sync.router)
