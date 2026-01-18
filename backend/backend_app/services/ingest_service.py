
from backend_app.services.copernicus_api import CopernicusAPIClient
from backend_app.services.conversion_service import convert_raw_to_scene_metadata
from backend_app.repositories.scene_repository import SceneRepository
from backend_app.services.band_fetch_service import process_scene_bands


def ingest_scenes(bbox, from_date, to_date):

    client = CopernicusAPIClient()
    repository = SceneRepository()
    token = client.token

    raw = client.search_scenes(bbox, from_date, to_date)

    if not raw or "features" not in raw:
        return {"error": "No scenes found", "count": 0}

    ingested = []

    for feature in raw["features"]:

        # Debug: inspect STAC structure
        print("TOP LEVEL KEYS:", feature.keys())
        print("PROPERTIES KEYS:", feature["properties"].keys())

        try:
            # Convert STAC → internal model
            scene = convert_raw_to_scene_metadata(feature)

            # Ensure product_id exists (critical for ZIP download)
            if not hasattr(scene, "product_id") or not scene.product_id:
                raise ValueError("Missing product_id in SceneMetadata (required for ZIP download)")

            repository.store_scene(scene)

            print(f"[INFO] Downloading and extracting bands for {scene.id}")

            # ✔ NEW LOGIC — stream specific bands
            required_bands_list = ["B02", "B03", "B04", "B08", "B11"]
            band_urls = {}
            for band in scene.bands:
                if band.name in required_bands_list:
                    band_urls[band.name] = band.href

            band_paths = process_scene_bands(
                band_urls=band_urls,
                token=token,
                scene_id=scene.id
            )

            # ✔ Save extracted band paths into OpenSearch
            for band, path in band_paths.items():
                repository.update_band_local_path(scene.id, band, path)
                print(f"[OK] Saved {band} → {path}")

            ingested.append(scene.id)

        except Exception as e:
            print(f"[ERROR] Scene failed: {e}")

    return {"ingested": ingested, "count": len(ingested)}