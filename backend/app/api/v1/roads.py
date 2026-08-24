"""
Road Corridors and Segment Management API endpoints for BhuRaksha AI.
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import Road, RoadSegment, HazardReport
from app.schemas.schemas import RoadSchema, RoadSegmentSchema
from app.core.config import ROAD_CLASSIFICATIONS

router = APIRouter(prefix="/roads", tags=["Road Corridors & GIS"])


@router.get("/", response_model=List[RoadSchema])
def get_all_roads(city: Optional[str] = None, db: Session = Depends(get_db)):
    """
    Retrieves all monitored road corridors with health metrics and segments.
    """
    query = db.query(Road)
    if city:
        query = query.filter(Road.city.ilike(f"%{city}%"))
    roads = query.all()
    return [RoadSchema.model_validate(r) for r in roads]


@router.get("/classifications")
def get_road_classifications():
    """
    Returns Indian Road Congress (IRC) road category standards.
    """
    return ROAD_CLASSIFICATIONS


@router.get("/{road_id}", response_model=RoadSchema)
def get_road_by_id(road_id: int, db: Session = Depends(get_db)):
    road = db.query(Road).filter(Road.id == road_id).first()
    if not road:
        raise HTTPException(status_code=404, detail="Road corridor not found")
    return RoadSchema.model_validate(road)


@router.get("/{road_id}/segments", response_model=List[RoadSegmentSchema])
def get_road_segments(road_id: int, db: Session = Depends(get_db)):
    segments = db.query(RoadSegment).filter(RoadSegment.road_id == road_id).order_by(RoadSegment.segment_index).all()
    return [RoadSegmentSchema.model_validate(s) for s in segments]
