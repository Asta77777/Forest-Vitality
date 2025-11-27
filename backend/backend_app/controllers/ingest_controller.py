# backend_app/controllers/ingest_controller.py
from fastapi import APIRouter, Query
from backend_app.services.ingest_service import ingestion_service
from backend_app.services.copernicus_api import CopernicusAPIClient

router = APIRouter(
    prefix="/ingest",
    tags=["Ingestion"]
)

@router.post("/")
def ingest(
    bbox: list[float] = Query(..., description="Bounding box [min_lon, min_lat, max_lon, max_lat]"),
    from_date: str = Query(..., description="Start date YYYY-MM-DD"),
    to_date: str = Query(..., description="End date YYYY-MM-DD")
):
    """
    Fetch Sentinel scenes for the given bounding box and date range,
    then store them in OpenSearch via the ingestion service.
    """
    client = CopernicusAPIClient()
    raw_scenes = client.search_scenes(bbox, from_date, to_date)
    
    if not raw_scenes or "features" not in raw_scenes or len(raw_scenes["features"]) == 0:
        return {"error": "No data returned from Sentinel"}

    ingested_ids = []
    for scene in raw_scenes["features"]:
        scene_id = ingestion_service.ingest_scene(scene)
        ingested_ids.append(scene_id)

    return {
        "ingested": ingested_ids,
        "count": len(ingested_ids)
    }
