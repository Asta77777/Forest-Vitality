from fastapi import APIRouter, Query
from backend_app.services.copernicus_api import CopernicusAPIClient

router = APIRouter(prefix="/sentinel", tags=["Sentinel"])

@router.get("/fetch")
def fetch_sentinel_data(
    bbox: list[float] = Query(...),
    date_from: str = Query(...),
    date_to: str = Query(...)
):
    client = CopernicusAPIClient()
    result = client.search_scenes(bbox, date_from, date_to)

    if not result:
        return {"error": "No data returned from Copernicus Dataspace"}

    return result
