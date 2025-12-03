import rasterio
from backend_app.repositories.scene_repository import get_scene_by_id
from backend_app.formulas.vegetation_formulas import (
    calculate_ndvi,
    calculate_evi,
    calculate_ndwi,
    calculate_ndmi,
)

BAND_MAP = {
    "red": "B04",
    "green": "B03",
    "blue": "B02",
    "nir": "B08",
    "swir": "B11"
}

def load_band(local_path):
    with rasterio.open(local_path) as src:
        return src.read(1).astype(float)

def get_vegetation_index(scene_id: str):
    scene = get_scene_by_id(scene_id)
    if not scene:
        return {"error": "Scene not found"}

    band_paths = {b["name"]: b.get("local_path") for b in scene["bands"]}

    red = load_band(band_paths[BAND_MAP["red"]])
    nir = load_band(band_paths[BAND_MAP["nir"]])
    blue = load_band(band_paths[BAND_MAP["blue"]])
    green = load_band(band_paths[BAND_MAP["green"]])
    swir = load_band(band_paths[BAND_MAP["swir"]])

    return {
        "ndvi": calculate_ndvi(nir, red),
        "evi": calculate_evi(nir, red, blue),
        "ndwi": calculate_ndwi(nir, green),
        "ndmi": calculate_ndmi(swir, nir),
    }
