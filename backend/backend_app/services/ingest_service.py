<<<<<<< HEAD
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

            # ✔ NEW LOGIC — download ONE ZIP and extract only required bands
            band_paths = process_scene_bands(
                product_id=scene.product_id,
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
=======
from backend_app.models.scene import SceneMetadata
from unittest.mock import MagicMock
from backend_app.repositories.opensearch_repository import get_client

class IngestionService:
    def __init__(self, client=None):
        self.client = client or get_client()
        self.scene_index = "scenes"

        #TESTING. REMOVE LATER!
        ##########################################################
        if client == None:
            # Mock client to avoid needing OpenSearch
            self.client = MagicMock()
            self.client.indices.exists.return_value = True
            self.client.index.return_value = {"result": "created"}
        ##########################################################
    def ingest_scene(self, raw_json: dict):
        # validate required fields
        required = ["id", "acquisition_date", "tile_id", "bands", "footprint"]
        for field in required:
            if field not in raw_json:
                raise ValueError(f"Missing {field} in raw JSON")
        
        # convert
        scene = SceneMetadata.from_raw(raw_json)
        document = scene.to_document()
        
        # create index if not exists
        if not self.client.indices.exists(index=self.scene_index):
            self.client.indices.create(index=self.scene_index)
        
        # store in OpenSearch
        self.client.index(index=self.scene_index, id=scene.id, body=document)
        return scene.id
>>>>>>> fe09aac (Ingestion Service/ Controller + Metadata scene (Ahmed))
