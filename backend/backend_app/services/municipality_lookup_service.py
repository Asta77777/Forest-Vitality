from typing import Dict, Any, Tuple
from fastapi import HTTPException

from backend_app.utils.geometry_utils import compute_bbox

def search_municipality_by_name(name: str, municipality_index: Dict[str, Any]) -> Tuple[str, Dict[str, Any]]:
    """
    Search for a municipality by name in the provided index.
    Returns the real name and the geometry.
    """
    search_key = name.lower().strip()
    feature = municipality_index.get(search_key)

    if not feature:
        raise HTTPException(status_code=404, detail=f"Municipality '{name}' not found.")

    props = feature.get("properties", {})
    # Retrieve the original name
    real_name = props.get("NAME_3")
    geometry = feature.get("geometry", {})
    return real_name, geometry

def lookup_municipality(name: str, municipality_index: Dict[str, Any]) -> Dict[str, Any]:
    """
    Search for a municipality by name and return its polygon and bounding box.
    """
    # Search using the service
    real_name, geometry = search_municipality_by_name(name, municipality_index)
    
    # Compute bbox using the service
    bbox = compute_bbox(geometry)

    return {
        "municipality_name": real_name,
        "polygon": geometry,
        "bounding_box": bbox
    }