"""
Ingest Service - Tile-centric Sentinel-2 scene ingestion pipeline.

Handles ingestion of Sentinel-2 scenes from Copernicus API with support for:
- Large bounding boxes spanning multiple MGRS tiles
- Tile-centric processing for scalability
- Smart caching to avoid re-downloading existing data
"""

from typing import Dict, List, Optional, Tuple

from backend_app.services.copernicus_api import CopernicusAPIClient
from backend_app.services.conversion_service import convert_raw_to_scene_metadata
from backend_app.repositories.scene_repository import SceneRepository
from backend_app.services.band_fetch_service import process_scene_bands
from backend_app.utils.spatial import get_intersecting_mgrs_tiles


# Required bands for vegetation analysis
REQUIRED_BANDS = ["B02", "B03", "B04", "B08", "B11"]


def ingest_by_tiles(
    bbox: Tuple[float, float, float, float],
    from_date: str,
    to_date: str,
    mgrs_tiles: Optional[List[str]] = None
) -> Dict:
    """
    Main entry point for tile-centric ingestion.
    
    Handles large bounding boxes by splitting into MGRS tiles and processing
    each tile independently. This enables scalable processing and virtual
    mosaicking (files stored separately per tile).
    
    Args:
        bbox: Bounding box as (min_lon, min_lat, max_lon, max_lat)
        from_date: Start date in YYYY-MM-DD format
        to_date: End date in YYYY-MM-DD format
        mgrs_tiles: Optional list of specific MGRS tile IDs to process.
                    If None, auto-calculated from bbox.
    
    Returns:
        Dict with structure:
        {
            "tiles_processed": ["32UMA", "32UMB"],
            "tiles_skipped": ["32UMC"],  # No scenes found
            "scenes_ingested": ["scene_id_1", ...],
            "total_scenes": 5,
            "errors": []
        }
    """
    # Auto-calculate MGRS tiles from bbox if not provided
    if mgrs_tiles is None:
        mgrs_tiles = get_intersecting_mgrs_tiles(bbox)
        print(f"[INFO] BBox spans {len(mgrs_tiles)} MGRS tiles: {mgrs_tiles}")
    
    results = {
        "tiles_processed": [],
        "tiles_skipped": [],
        "scenes_ingested": [],
        "total_scenes": 0,
        "errors": []
    }
    
    client = CopernicusAPIClient()
    repository = SceneRepository()
    
    # Process each tile independently
    for tile_id in mgrs_tiles:
        print(f"\n{'='*60}")
        print(f"[INFO] Processing MGRS tile: {tile_id}")
        print(f"{'='*60}")
        
        try:
            tile_result = _ingest_tile(
                client=client,
                repository=repository,
                bbox=bbox,
                from_date=from_date,
                to_date=to_date,
                tile_id=tile_id
            )
            
            if tile_result["scenes"]:
                results["tiles_processed"].append(tile_id)
                results["scenes_ingested"].extend(tile_result["scenes"])
                results["total_scenes"] += len(tile_result["scenes"])
            else:
                results["tiles_skipped"].append(tile_id)
                print(f"[INFO] No scenes found for tile {tile_id}")
                
        except Exception as e:
            error_msg = f"Tile {tile_id}: {str(e)}"
            results["errors"].append(error_msg)
            print(f"[ERROR] {error_msg}")
    
    # Summary
    print(f"\n{'='*60}")
    print(f"[SUMMARY] Ingestion complete:")
    print(f"  - Tiles processed: {len(results['tiles_processed'])}")
    print(f"  - Tiles skipped (no scenes): {len(results['tiles_skipped'])}")
    print(f"  - Total scenes ingested: {results['total_scenes']}")
    if results["errors"]:
        print(f"  - Errors: {len(results['errors'])}")
    print(f"{'='*60}\n")
    
    return results


def _ingest_tile(
    client: CopernicusAPIClient,
    repository: SceneRepository,
    bbox: Tuple[float, float, float, float],
    from_date: str,
    to_date: str,
    tile_id: str
) -> Dict:
    """
    Ingest scenes for a specific MGRS tile.
    
    Args:
        client: Authenticated Copernicus API client
        repository: Scene repository for storage
        bbox: Original bounding box
        from_date: Start date
        to_date: End date
        tile_id: MGRS tile ID to filter for
        
    Returns:
        Dict with {"scenes": [list of scene IDs], "errors": []}
    """
    result = {"scenes": [], "errors": []}
    
    # Search for scenes in the bbox/date range
    raw = client.search_scenes(bbox, from_date, to_date)
    
    if not raw or "features" not in raw:
        return result
    
    token = client.token
    
    for feature in raw["features"]:
        try:
            # Convert STAC → internal model
            scene = convert_raw_to_scene_metadata(feature)
            
            # Filter: Only process scenes matching this tile
            if scene.tile_id != tile_id:
                continue
            
            # Ensure product_id exists
            if not hasattr(scene, "product_id") or not scene.product_id:
                raise ValueError("Missing product_id in SceneMetadata")
            
            print(f"[INFO] Processing scene: {scene.id} (Tile: {scene.tile_id})")
            
            # Store scene metadata
            repository.store_scene(scene)
            
            # Extract required bands
            band_urls = {
                band.name: band.href
                for band in scene.bands
                if band.name in REQUIRED_BANDS
            }
            
            # Process bands with smart caching
            band_paths = process_scene_bands(
                band_urls=band_urls,
                token=token,
                scene_id=scene.id
            )
            
            # Save band paths to repository
            for band, path in band_paths.items():
                repository.update_band_local_path(scene.id, band, path)
                print(f"[OK] Saved {band} → {path}")
            
            result["scenes"].append(scene.id)
            
        except Exception as e:
            error_msg = f"Scene processing failed: {e}"
            result["errors"].append(error_msg)
            print(f"[ERROR] {error_msg}")
    
    return result


def ingest_scenes(
    bbox: Tuple[float, float, float, float],
    from_date: str,
    to_date: str
) -> Dict:
    """
    Legacy entry point for backwards compatibility.
    
    Delegates to ingest_by_tiles for tile-centric processing.
    
    Args:
        bbox: Bounding box as (min_lon, min_lat, max_lon, max_lat)
        from_date: Start date in YYYY-MM-DD format
        to_date: End date in YYYY-MM-DD format
        
    Returns:
        Dict with ingestion results (compatible with legacy format)
    """
    result = ingest_by_tiles(bbox, from_date, to_date)
    
    # Return legacy-compatible format
    return {
        "ingested": result["scenes_ingested"],
        "count": result["total_scenes"]
    }