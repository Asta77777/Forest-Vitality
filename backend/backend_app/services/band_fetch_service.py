import os
import requests
import boto3
import rasterio
from rasterio.io import MemoryFile
from concurrent.futures import ThreadPoolExecutor
from botocore.client import Config
from dotenv import load_dotenv

load_dotenv()

# MinIO Configuration
MINIO_ENDPOINT = os.getenv("MINIO_ENDPOINT")
ACCESS_KEY = os.getenv("MINIO_ACCESS_KEY")
SECRET_KEY = os.getenv("MINIO_SECRET_KEY")
BUCKET_NAME = os.getenv("MINIO_BUCKET")

def get_s3_client():
    return boto3.client(
        "s3",
        endpoint_url=MINIO_ENDPOINT,
        aws_access_key_id=ACCESS_KEY,
        aws_secret_access_key=SECRET_KEY,
        config=Config(signature_version="s3v4"),
    )

def process_single_band(band_name: str, url: str, token: str, scene_id: str, s3_client) -> str:
    """
    Downloads individual band from URL, converts to GeoTIFF in-memory, uploads to MinIO.
    Returns: S3 path (s3://bucket/key)
    """
    print(f"[INFO] Starting download for {band_name}...")

    try:
        # Download the JP2 file via requests with Bearer token
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(url, headers=headers, stream=True, timeout=300)
        response.raise_for_status()
        
        # Read entire response into memory
        content = response.content
        print(f"[INFO] {band_name}: Downloaded {len(content) / (1024*1024):.1f} MB")
        
        # Open with rasterio from memory
        with MemoryFile(content) as src_memfile:
            with src_memfile.open() as src:
                profile = src.profile
                data = src.read(1)

                # Update profile for GeoTIFF with compression
                profile.update(
                    driver="GTiff",
                    count=1,
                    compress="deflate",
                    tiled=True,
                    blockxsize=256,
                    blockysize=256
                )

                # Write to new in-memory file for upload
                with MemoryFile() as dst_memfile:
                    with dst_memfile.open(**profile) as dst:
                        dst.write(data, 1)
                    
                    # Reset pointer to start of file to read bytes
                    dst_memfile.seek(0)
                    
                    # Upload to MinIO
                    object_key = f"{scene_id}/{band_name}.tif"
                    print(f"[INFO] Uploading {band_name} to {BUCKET_NAME}/{object_key}...")
                    s3_client.upload_fileobj(dst_memfile, BUCKET_NAME, object_key)
                    
                    print(f"[OK] {band_name} uploaded successfully")
                    return f"s3://{BUCKET_NAME}/{object_key}"

    except Exception as e:
        print(f"[ERROR] Failed to process band {band_name}: {e}")
        return None

def process_scene_bands(band_urls: dict, token: str, scene_id: str) -> dict:
    """
    Parallel processing of bands: Download -> Convert -> Upload
    Input: { "B02": "https://...", ... }
    Returns: { "B02": "s3://sentinel-bands/...", ... }
    """
    s3_client = get_s3_client()
    
    # Ensure bucket exists (best effort, though script checks it too)
    try:
        s3_client.head_bucket(Bucket=BUCKET_NAME)
    except:
        try:
            s3_client.create_bucket(Bucket=BUCKET_NAME)
        except Exception as e:
            print(f"[WARN] Could not ensure bucket exists: {e}")

    results = {}
    
    # Process bands in parallel (but not too many to avoid memory issues)
    with ThreadPoolExecutor(max_workers=3) as executor:
        future_map = {
            executor.submit(process_single_band, band, url, token, scene_id, s3_client): band
            for band, url in band_urls.items()
        }

        for future in future_map:
            band = future_map[future]
            try:
                s3_path = future.result()
                if s3_path:
                    results[band] = s3_path
            except Exception as e:
                print(f"[CRITICAL] Uncaught error in thread for {band}: {e}")

    print(f"[OK] Processed {len(results)} bands for scene {scene_id}")
    return results
