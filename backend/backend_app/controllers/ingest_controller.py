<<<<<<< HEAD
from fastapi import APIRouter, Query
from backend_app.services.ingest_service import ingest_scenes
from typing import List
from datetime import date

router = APIRouter(
    prefix="/ingest",
    tags=["Ingestion"]
)

@router.post("/")
def ingest(
    bbox: List[float] = Query(..., description="Bounding box [min_lon, min_lat, max_lon, max_lat]"),
    from_date: date = Query(..., description="Start date YYYY-MM-DD"),
    to_date: date = Query(..., description="End date YYYY-MM-DD")
):
    """
    High-level ingestion endpoint.
    Delegates: Fetch → Convert → Validate → Store.
    """
    return ingest_scenes(bbox, str(from_date), str(to_date))

