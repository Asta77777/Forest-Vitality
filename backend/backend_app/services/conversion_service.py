from backend_app.models.scene_metadata import SceneMetadata, Band


def extract_product_id_from_assets(assets: dict) -> str:
    """
    Extracts product UUID from any band asset URL.
    URL format example:
    https://zipper.dataspace.copernicus.eu/odata/v1/Products(<UUID>)/Nodes(...)/$value
    """
    for asset in assets.values():
        if not isinstance(asset, dict):
            continue

        alt = asset.get("alternate", {})
        https_info = alt.get("https", {})
        href = https_info.get("href")

        if not href or "Products(" not in href:
            continue

        # Extract between Products( ... )
        start = href.find("Products(") + len("Products(")
        end = href.find(")", start)
        if start > 0 and end > start:
            return href[start:end]

    return None


def convert_raw_to_scene_metadata(raw: dict) -> SceneMetadata:
    props = raw.get("properties", {})
    assets = raw.get("assets", {})

    # ---------------------------
    # PRODUCT ID (CRITICAL)
    # ---------------------------
    product_id = extract_product_id_from_assets(assets)
    if not product_id:
        raise ValueError("Could not extract product_id from STAC feature")

    # ---------------------------
    # TILE ID EXTRACTION
    # ---------------------------
    scene_id = raw.get("id", "")
    
    # Try STAC properties first
    tile_id = (
        props.get("mgrs:tile")
        or props.get("sentinel:tile_id")
        or (
            str(props.get("sentinel:utm_zone", "")) +
            str(props.get("sentinel:latitude_band", "")) +
            str(props.get("sentinel:grid_square", ""))
        )
    )
    
    # Fallback: Extract from scene ID (e.g., ...T32UMA_...)
    if not tile_id or len(tile_id) < 3:
        import re
        tile_match = re.search(r'_T(\d{2}[A-Z]{3})_', scene_id)
        if tile_match:
            tile_id = tile_match.group(1)
    
    tile_id = tile_id if tile_id and len(tile_id) >= 3 else "UNKNOWN"


    # ---------------------------
    # CLOUD COVER
    # ---------------------------
    cloud_coverage = (
        props.get("eo:cloud_cover")
        or props.get("cloudCover")
        or props.get("s2:cloud_cover")
        or props.get("cloudcoverpercentage")
        or 0
    )

    # ---------------------------
    # BAND ASSETS
    # ---------------------------
    bands = []
    for name, info in assets.items():
        if not isinstance(info, dict):
            continue

        # Prefer HTTPS alternate link
        https_href = (
            info.get("alternate", {})
                .get("https", {})
                .get("href")
        )

        # Fallback: STAC href (usually unusable S3 path but safe to store)
        band_href = https_href or info.get("href")

        if band_href:
            bands.append(Band(name=name, href=band_href))

    # ---------------------------
    # PROCESSING LEVEL STANDARDIZATION
    # ---------------------------
    raw_level = str(props.get("processing:level", "")).upper()

    processing_level = {
        "L1": "L1C",
        "1": "L1C",
        "LEVEL-1C": "L1C",
        "L2": "L2A",
        "2": "L2A",
        "LEVEL-2A": "L2A",
    }.get(raw_level, raw_level)

    # ---------------------------
    # BUILD FINAL MODEL
    # ---------------------------
    return SceneMetadata(
        id=raw.get("id"),
        product_id=product_id,      # <── REQUIRED FOR ZIP DOWNLOAD
        acquisition_date=props.get("datetime"),
        cloud_coverage=float(cloud_coverage),
        tile_id=tile_id,
        footprint=raw.get("geometry"),
        bands=bands,
        processing_level=processing_level
    )
