from fastapi import APIRouter, Query, Depends
from typing import Dict, Any

from backend_app.services.municipality_service import get_municipality_details
from backend_app.repositories.municipality_repository import get_municipality_index

from backend_app.security.http.security_dependencies import get_current_principal, security_service
from backend_app.security.bundles.security.domain.principal import Principal

router = APIRouter(prefix="/municipality", tags=["municipality"])


@router.get("/lookup")
def find_municipality(
    name: str = Query(..., description="Name of the municipality to search for"),
    municipality_index: Dict[str, Any] = Depends(get_municipality_index),
    principal: Principal = Depends(get_current_principal),  # 🔐 authentication
):
    """
    Find municipality by name.
    
    Requires: regions:read permission (All authenticated users)
    """
    security_service.assert_permission(principal, "regions:read")  # 🔐 authorization

    return get_municipality_details(name, municipality_index)
