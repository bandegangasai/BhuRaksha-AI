"""
Health check and diagnostics API endpoints for BhuRaksha AI.
"""
from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(tags=["Health & System"])


@router.get("/health")
def health_check():
    """
    Standard liveness and readiness probe.
    """
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "hindi_name": settings.PROJECT_HINDI_NAME,
        "tagline": settings.TAGLINE,
        "tagline_sanskrit": settings.TAGLINE_SANSKRIT,
        "version": settings.VERSION,
        "ai_engine": "BhuRaksha-EdgeVision-v2.4",
        "jeeva_bridge": "ONLINE"
    }
