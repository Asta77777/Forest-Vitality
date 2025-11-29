from fastapi import APIRouter, Query, Depends
from typing import Dict, Any
from backend_app.services.municipality_lookup_service import lookup_municipality
from backend_app.repositories.municipality_repository import get_municipality_index

router = APIRouter(prefix="/municipality", tags=["municipality"])

@router.get("/lookup")
def find_municipality(
    name: str = Query(..., description="Name of the municipality to search for"),
    municipality_index: Dict[str, Any] = Depends(get_municipality_index)
):
    return lookup_municipality(name, municipality_index)