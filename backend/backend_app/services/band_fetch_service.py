import os
import zipfile
import requests
import rasterio
from rasterio.enums import Resampling

# Only required vegetation bands
REQUIRED_BANDS = ["B02", "B03", "B04", "B08", "B11"]


def download_product_zip(product_id: str, token: str, scene_id: str) -> str:
    """
    Downloads the *entire* Sentinel-2 product ZIP using its product UUID.
    """
    url = f"https://zipper.dataspace.copernicus.eu/odata/v1/Products({product_id})/$value"
    headers = {"Authorization": f"Bearer {token}"}

    local_dir = f"data/bands/{scene_id}"
    os.makedirs(local_dir, exist_ok=True)

    zip_path = f"{local_dir}/{scene_id}.zip"

    print(f"[INFO] Downloading product ZIP → {zip_path}")
    response = requests.get(url, headers=headers, stream=True)
    response.raise_for_status()

    with open(zip_path, "wb") as f:
        for chunk in response.iter_content(chunk_size=8192):
            f.write(chunk)

    return zip_path


def extract_required_bands(zip_path: str, scene_id: str) -> dict:
    """
    Extracts only the required JP2 band files from a SAFE ZIP.
    Returns dict: { "B02": <path>, ... }
    """
    output_dir = f"data/bands/{scene_id}/jp2"
    os.makedirs(output_dir, exist_ok=True)

    extracted = {}

    with zipfile.ZipFile(zip_path, "r") as z:
        members = z.namelist()

        for band in REQUIRED_BANDS:
            # match file pattern inside SAFE ZIP
            candidates = [
                m for m in members
                if m.endswith(".jp2") and (
                    f"_{band}_" in m or
                    f"_{band}.jp2" in m or 
                    m.split("/")[-1].startswith(band)
                )
            ]

            if not candidates:
                print(f"[WARN] Band {band} not found in ZIP")
                continue

            target = candidates[0]  # best match
            print(f"[INFO] Extracting {target}")

            z.extract(target, output_dir)

            extracted[band] = os.path.join(output_dir, target)

    return extracted


def convert_jp2_to_tif(jp2_path: str, tif_path: str):
    """
    Converts a JP2 raster to GeoTIFF.
    """
    with rasterio.open(jp2_path) as src:
        profile = src.profile
        data = src.read(1)

        profile.update(driver="GTiff")

        with rasterio.open(tif_path, "w", **profile) as dst:
            dst.write(data, 1)


def process_scene_bands(product_id: str, token: str, scene_id: str) -> dict:
    """
    Full pipeline:
    1) Download ZIP
    2) Extract needed bands
    3) Convert to GeoTIFF
    Returns dict { band: tif_path }
    """

    zip_path = download_product_zip(product_id, token, scene_id)
    jp2_files = extract_required_bands(zip_path, scene_id)

    tif_results = {}
    for band, jp2 in jp2_files.items():
        tif_path = f"data/bands/{scene_id}/{band}.tif"
        convert_jp2_to_tif(jp2, tif_path)
        tif_results[band] = tif_path

    print(f"[OK] Bands processed for scene {scene_id}")
    return tif_results
