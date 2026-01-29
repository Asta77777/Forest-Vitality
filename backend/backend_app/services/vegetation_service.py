import os
import rasterio
from rasterio.session import AWSSession
from rasterio.enums import Resampling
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

def get_raster_path(band_info: dict) -> str:
    """Determine the correct path for Rasterio (Local or S3 VSI)."""
    # Priority 1: Local Path (fastest)
    if band_info.get("local_path") and os.path.exists(band_info["local_path"]):
        return band_info["local_path"]
    
    # Priority 2: S3 Path (Cloud Optimized)
    s3_path = band_info.get("s3_path")
    if s3_path:
        # If it's already a VSIS3 path, return as is
        if s3_path.startswith("/vsis3/"):
            return s3_path
        
        # If it's a full S3 URI, convert it
        if s3_path.startswith("s3://"):
             return s3_path.replace("s3://", "/vsis3/")
             
        # If it's just a key (relative path), assume it's in the default bucket
        bucket = os.getenv("MINIO_BUCKET", "forest-vitality")
        return f"/vsis3/{bucket}/{s3_path}"
    
    return None

def load_band(path, target_shape=None):
    """Load a band from a local or virtual path with optional resampling."""
    if not path:
        raise ValueError("Band path is missing")
    
    # Configure environment for MinIO (HTTP, no VHost)
    os.environ['AWS_S3_ENDPOINT'] = os.getenv("MINIO_ENDPOINT", "localhost:9000").replace("http://", "")
    os.environ['AWS_HTTPS'] = 'NO'
    os.environ['AWS_VIRTUAL_HOSTING'] = 'FALSE'
    os.environ['AWS_ACCESS_KEY_ID'] = os.getenv("MINIO_ACCESS_KEY")
    os.environ['AWS_SECRET_ACCESS_KEY'] = os.getenv("MINIO_SECRET_KEY")
    
    # Configure S3 Session for Rasterio if using VSIS3
    session = AWSSession(
        aws_access_key_id=os.getenv("MINIO_ACCESS_KEY"),
        aws_secret_access_key=os.getenv("MINIO_SECRET_KEY"),
        endpoint_url=os.getenv("MINIO_ENDPOINT"),
        region_name="us-east-1"
    )
    
    with rasterio.Env(session):
        with rasterio.open(path) as src:
            if target_shape:
                new_height, new_width = target_shape
            else:
                # Default decimation to Establish a base scale
                upscale_factor = 0.5 
                new_height = int(src.height * upscale_factor)
                new_width = int(src.width * upscale_factor)
            
            data = src.read(
                1,
                out_shape=(new_height, new_width),
                resampling=Resampling.bilinear
            ).astype(float)
            
            # Scale Sentinel-2 L2A DN to Reflectance (0-1)
            data = data / 10000.0
            
            # Clip to valid range [0, 1] to avoid artifacts
            import numpy as np
            data = np.clip(data, 0, 1)

            print(f"[DEBUG] Loaded {path} - Shape: {data.shape}")
            return data

def get_vegetation_index(scene_id: str):
    scene = get_scene_by_id(scene_id)
    if not scene:
        return {"error": "Scene not found"}

    # Map bands to their respective info dicts (Handle cleaned names)
    band_data = {b["name"].split('_')[0]: b for b in scene["bands"]}
    
    try:
        # Resolve paths for each required band
        paths = {}
        for label, code in BAND_MAP.items():
            if code in band_data:
                paths[label] = get_raster_path(band_data[code])
            else:
                # Check for alternatives or suffixes (backward compatibility during migration)
                # But prioritizing clean names
                paths[label] = None

        # Check for missing critical bands
        for label, path in paths.items():
            if not path:
                return {"error": f"Band {BAND_MAP[label]} ({label}) missing or path not set"}

        # Load red band first to establish the reference shape
        red = load_band(paths["red"])
        target_shape = red.shape

        # Load all other bands using the red band's shape (Auto-resampling happens here)
        nir = load_band(paths["nir"], target_shape=target_shape)
        blue = load_band(paths["blue"], target_shape=target_shape)
        green = load_band(paths["green"], target_shape=target_shape)
        swir = load_band(paths["swir"], target_shape=target_shape)

        return {
            "ndvi": calculate_ndvi(nir, red),
            "evi": calculate_evi(nir, red, blue),
            "ndwi": calculate_ndwi(nir, green),
            "ndmi": calculate_ndmi(swir, nir),
        }
    except Exception as e:
        return {"error": f"Raster processing error: {str(e)}"}
