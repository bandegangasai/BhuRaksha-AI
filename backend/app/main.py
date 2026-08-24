"""
BhuRaksha AI (भूरक्षा AI)
FastAPI Main Application Entrypoint
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1 import api_router
from app.seed_data import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB & Seed Data on startup
    init_db()
    yield


app = FastAPI(
    title=f"{settings.PROJECT_NAME} ({settings.PROJECT_HINDI_NAME})",
    description=f"AI-Powered Road Safety, Damage Intelligence & Predictive Maintenance Platform.\nTagline: {settings.TAGLINE} ({settings.TAGLINE_SANSKRIT})",
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API v1 router
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    return {
        "platform": settings.PROJECT_NAME,
        "name_hindi": settings.PROJECT_HINDI_NAME,
        "tagline": settings.TAGLINE,
        "sanskrit_mantra": settings.TAGLINE_SANSKRIT,
        "version": settings.VERSION,
        "ecosystem": "JeevaRaksha AI Safety Network",
        "api_docs": "/docs",
        "status": "OPERATIONAL"
    }
