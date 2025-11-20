from fastapi import APIRouter, HTTPException, Query
from typing import Dict, Any, List
import json
import os

router = APIRouter(prefix="/municipality", tags=["municipality"])

# Global cache for the municipality data
MUNICIPALITY_INDEX: Dict[str, Any] = {}

DATA_DIR = "backend\\backend_app\\data\\4_kreise"
GEOJSON_FILENAME = "4_niedrig.geo.json"
GEOJSON_PATH = "backend\\backend_app\\data\\4_kreise\\4_niedrig.geo.json"

# Load municipality data function for O(1) lookups, called only once
def load_municipality_data():
    """
    Loads the GeoJSON file into an in-memory dictionary for O(1) lookups.
    This should be called once.
    """
    global MUNICIPALITY_INDEX
    
    # If file doesn't exist, try to find a fallback in the data directory for testing
    target_path = GEOJSON_PATH
    if not os.path.exists(target_path):
        # Fallback logic: look for any .geo.json in data/4_kreise as a backup for testing
        fallback_dir = os.path.join(DATA_DIR, "4_kreise")
        if os.path.exists(fallback_dir):
            files = [f for f in os.listdir(fallback_dir) if f.endswith(".geo.json")]
            if files:
                target_path = os.path.join(fallback_dir, files[0])
                print(f"Municipality file '{GEOJSON_PATH}' not found. Using fallback: {target_path}")
            else:
                print(f"Warning: No GeoJSON file found at {GEOJSON_PATH} and no fallback found.")
                return
        else:
            print(f"Warning: Municipality file not found at {GEOJSON_PATH}")
            return

    try:
        print(f"Loading municipality data from {target_path}...")
        with open(target_path, "r", encoding="utf-8") as f:
            data = json.load(f)

        count = 0
        for feature in data.get("features", []):
            props = feature.get("properties", {})
            # Attempt to find the name property (case-insensitive match could be added if needed)
            # Common keys: "name", "NAME", "NAME_3" (from GADM), "gen" (from VG250)
            name = props.get("name") or props.get("NAME") or props.get("NAME_3") or props.get("gen")
            
            if name:
                # Store in index with lowercase key for case-insensitive search
                MUNICIPALITY_INDEX[name.lower().strip()] = feature
                count += 1
        
        print(f"Successfully loaded {count} municipalities into memory.")
        
    except Exception as e:
        print(f"Error loading municipality data: {e}")


def compute_bbox(geometry: Dict[str, Any]) -> List[float]:
    coords = geometry.get("coordinates", [])
    
    all_points = []

    def extract_points(c):
        if not c:
            return
        if isinstance(c[0], (float, int)):
            all_points.append(c)
        else:
            for child in c:
                extract_points(child)

    extract_points(coords)

    if not all_points:
        return [0.0, 0.0, 0.0, 0.0]

    lons = [pt[0] for pt in all_points]
    lats = [pt[1] for pt in all_points]

    return [min(lons), min(lats), max(lons), max(lats)]


@router.get("/lookup")
def find_municipality(name: str = Query(..., description="Name of the municipality to search for")):
    """
    Search for a municipality by name and return its polygon and bounding box.
    """
    # Lazy load if not loaded yet
    if not MUNICIPALITY_INDEX:
        load_municipality_data()

    search_key = name.lower().strip()
    feature = MUNICIPALITY_INDEX.get(search_key)

    if not feature:
        raise HTTPException(status_code=404, detail=f"Municipality '{name}' not found.")

    props = feature.get("properties", {})
    # Retrieve the original name
    real_name = props.get("name") or props.get("NAME") or props.get("NAME_3") or props.get("gen") or name
    geometry = feature.get("geometry", {})
    
    bbox = compute_bbox(geometry)

    return {
        "municipality_name": real_name,
        "polygon": geometry,
        "bounding_box": bbox
    }

print(find_municipality(name="Oldenbu"))