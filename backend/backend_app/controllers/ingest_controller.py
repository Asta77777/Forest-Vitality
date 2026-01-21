
from fastapi import APIRouter, Query, Depends
from backend_app.services.ingest_service import ingest_scenes
from typing import List
from datetime import date
from backend_app.security.http.security_dependencies import get_current_principal
from backend_app.security.bundles.security.domain.principal import Principal

router = APIRouter(
    prefix="/ingest",
    tags=["Ingestion"]
)

@router.post("/")
def ingest(
    bbox: List[float] = Query(..., description="Bounding box [min_lon, min_lat, max_lon, max_lat]"),
    from_date: date = Query(..., description="Start date YYYY-MM-DD"),
    to_date: date = Query(..., description="End date YYYY-MM-DD"),
    principal: Principal = Depends(get_current_principal),  # 🔐 authentication
):
    """
    High-level ingestion endpoint.
    Delegates: Fetch → Convert → Validate → Store.
    
    Requires: data:ingest permission (ADMIN, DATA_MANAGER)
    """
    from backend_app.security.http.security_dependencies import security_service
    security_service.assert_permission(principal, "data:ingest")  # 🔐 authorization
    
    result = ingest_scenes(bbox, str(from_date), str(to_date))
    result["ingested_by"] = principal.user_id
    return result
