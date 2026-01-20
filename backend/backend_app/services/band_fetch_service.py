"""
Band Fetch Service - Cloud-native Sentinel-2 band processing pipeline.

Downloads JP2 bands from Copernicus, converts to Cloud-Optimized GeoTIFF (COG),
and uploads to MinIO with Hive-partitioned storage structure.
"""

import os
import re
import requests
import boto3
import rasterio
from rasterio.io import MemoryFile
from concurrent.futures import ThreadPoolExecutor
from botocore.client import Config
from botocore.exceptions import ClientError
from dotenv import load_dotenv
from typing import Dict, Optional, Tuple

load_dotenv()

# MinIO Configuration
MINIO_ENDPOINT = os.getenv("MINIO_ENDPOINT")
ACCESS_KEY = os.getenv("MINIO_ACCESS_KEY")
SECRET_KEY = os.getenv("MINIO_SECRET_KEY")
BUCKET_NAME = os.getenv("MINIO_BUCKET")


def get_s3_client():
    """Create and return a configured S3 client for MinIO."""
    return boto3.client(
        "s3",
        endpoint_url=MINIO_ENDPOINT,
        aws_access_key_id=ACCESS_KEY,
        aws_secret_access_key=SECRET_KEY,
        config=Config(signature_version="s3v4"),
    )


def generate_hive_path(scene_id: str, band_name: str) -> str:
    """
    Generate Hive-partitioned S3 path from scene metadata.
    
    Extracts MGRS tile ID and acquisition date from standard Sentinel-2 scene IDs.
    Falls back to misc/{scene_id}/... for non-standard IDs (fault-tolerant).
    
    Args:
        scene_id: Sentinel-2 scene identifier
                  (e.g., "S2B_MSIL2A_20260103T103359_N0511_R108_T32UMA_20260103T123456")
        band_name: Band name (e.g., "B04", "B08")
    
    Returns:
        Hive-partitioned path: "{TILE}/{YEAR}/{MONTH}/{DAY}/{BAND}.tif"
        Fallback path: "misc/{scene_id}/{band_name}.tif"
        
    Example:
        >>> generate_hive_path("S2B_MSIL2A_20260103T103359_N0511_R108_T32UMA_20260103T123456", "B04")
        "32UMA/2026/01/03/B04.tif"
    """
    try:
        # Standard Sentinel-2 naming pattern:
        # S2{A/B}_MSIL{1C/2A}_{YYYYMMDD}T{HHMMSS}_N{XXXX}_R{XXX}_T{MGRS_TILE}_{YYYYMMDD}T{HHMMSS}
        
        # Extract date from scene ID (first date after MSIL prefix)
        date_match = re.search(r'_(\d{4})(\d{2})(\d{2})T\d{6}_', scene_id)
        if not date_match:
            raise ValueError(f"Cannot parse date from scene ID: {scene_id}")
        
        year, month, day = date_match.groups()
        
        # Extract MGRS tile ID (5 characters after T prefix, e.g., T32UMA)
        tile_match = re.search(r'_T(\d{2}[A-Z]{3})_', scene_id)
        if not tile_match:
            raise ValueError(f"Cannot parse MGRS tile from scene ID: {scene_id}")
        
        tile_id = tile_match.group(1)
        
        # Build Hive path: {TILE}/{YEAR}/{MONTH}/{DAY}/{BAND}.tif
        return f"{tile_id}/{year}/{month}/{day}/{band_name}.tif"
        
    except Exception as e:
        # Fault-tolerant fallback for non-standard scene IDs
        print(f"[WARN] Non-standard scene ID format, using fallback path: {e}")
        return f"misc/{scene_id}/{band_name}.tif"


def check_band_exists(s3_client, bucket: str, key: str) -> bool:
    """
    Check if an object exists in MinIO using head_object.
    
    Args:
        s3_client: Configured boto3 S3 client
        bucket: S3 bucket name
        key: Object key to check
        
    Returns:
        True if object exists, False otherwise
    """
    try:
        s3_client.head_object(Bucket=bucket, Key=key)
        return True
    except ClientError as e:
        if e.response["Error"]["Code"] == "404":
            return False
        # Re-raise for other errors (permissions, etc.)
        raise


def process_single_band(
    band_name: str, 
    url: str, 
    token: str, 
    hive_path: str, 
    s3_client,
    progress_callback=None
) -> Tuple[str, str]:
    """
    Downloads individual band from URL, converts to GeoTIFF in-memory, uploads to MinIO.
    
    Args:
        band_name: Band identifier (e.g., "B04")
        url: Source URL for JP2 file
        token: Bearer token for authentication
        hive_path: Target Hive-partitioned path in MinIO
        s3_client: Configured S3 client
        progress_callback: Optional function(bytes_downloaded) to report progress
        
    Returns:
        Tuple of (band_name, s3_path) on success, (band_name, None) on failure
    """
    print(f"[INFO] Starting download for {band_name}...")

    try:
        # Download the JP2 file via requests with Bearer token
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(url, headers=headers, stream=True, timeout=300)
        response.raise_for_status()
        
        # Read response content in chunks to track progress
        content_chunks = []
        total_size = 0
        
        for chunk in response.iter_content(chunk_size=8192):
            if chunk:
                content_chunks.append(chunk)
                chunk_size = len(chunk)
                total_size += chunk_size
                if progress_callback:
                    progress_callback(chunk_size)
                    
        content = b"".join(content_chunks)
        print(f"[INFO] {band_name}: Downloaded {total_size / (1024*1024):.1f} MB")
        
        # Open with rasterio from memory
        with MemoryFile(content) as src_memfile:
            with src_memfile.open() as src:
                profile = src.profile
                data = src.read(1)

                # Update profile for Cloud-Optimized GeoTIFF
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
                    
                    # Upload to MinIO with Hive path
                    print(f"[INFO] Uploading {band_name} to {BUCKET_NAME}/{hive_path}...")
                    s3_client.upload_fileobj(dst_memfile, BUCKET_NAME, hive_path)
                    
                    s3_path = f"s3://{BUCKET_NAME}/{hive_path}"
                    print(f"[OK] {band_name} uploaded successfully → {s3_path}")
                    return (band_name, s3_path)

    except Exception as e:
        print(f"[ERROR] Failed to process band {band_name}: {e}")
        return (band_name, None)


def process_scene_bands(band_urls: dict, token: str, scene_id: str, progress_callback=None) -> dict:
    """
    Parallel processing of bands with smart caching (idempotent).
    
    Implements "Check First, Download Later" logic:
    1. Calculate Hive paths for all bands
    2. Check which bands already exist in MinIO
    3. Download/Convert/Upload only missing bands
    4. Return combined dict of all band paths
    
    Args:
        band_urls: Dict of {band_name: url} (e.g., {"B02": "https://...", ...})
        token: Bearer token for Copernicus API
        scene_id: Scene identifier for path generation
        
    Returns:
        Dict of {band_name: s3_path} for all bands (existing + newly uploaded)
    """
    s3_client = get_s3_client()
    
    # Ensure bucket exists
    try:
        s3_client.head_bucket(Bucket=BUCKET_NAME)
    except ClientError:
        try:
            s3_client.create_bucket(Bucket=BUCKET_NAME)
            print(f"[INFO] Created bucket: {BUCKET_NAME}")
        except Exception as e:
            print(f"[WARN] Could not ensure bucket exists: {e}")

    results = {}
    bands_to_download = {}
    
    # Step 1: Calculate Hive paths and check existence
    print(f"[INFO] Checking existing bands for scene {scene_id}...")
    for band_name, url in band_urls.items():
        hive_path = generate_hive_path(scene_id, band_name)
        s3_path = f"s3://{BUCKET_NAME}/{hive_path}"
        
        if check_band_exists(s3_client, BUCKET_NAME, hive_path):
            print(f"[CACHE] {band_name} already exists → {s3_path}")
            results[band_name] = s3_path
        else:
            bands_to_download[band_name] = (url, hive_path)
    
    # Step 2: Download only missing bands
    if not bands_to_download:
        print(f"[OK] All {len(results)} bands already cached for scene {scene_id}")
        return results
    
    print(f"[INFO] Downloading {len(bands_to_download)} missing bands...")
    
    # Process bands in parallel (limit workers to avoid memory issues)
    with ThreadPoolExecutor(max_workers=3) as executor:
        future_map = {
            executor.submit(
                process_single_band, 
                band, 
                url, 
                token, 
                hive_path, 
                s3_client,
                progress_callback
            ): band
            for band, (url, hive_path) in bands_to_download.items()
        }

        for future in future_map:
            band = future_map[future]
            try:
                band_name, s3_path = future.result()
                if s3_path:
                    results[band_name] = s3_path
            except Exception as e:
                print(f"[CRITICAL] Uncaught error in thread for {band}: {e}")

    print(f"[OK] Processed {len(results)} bands for scene {scene_id} "
          f"({len(results) - len(bands_to_download)} cached, {len(bands_to_download)} downloaded)")
    return results
