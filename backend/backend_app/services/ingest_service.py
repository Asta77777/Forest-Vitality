from backend_app.repositories.opensearch_repository import get_client
from backend_app.models.scene import SceneMetadata


# Existing function (keep it)
def run_ingestion(from_date: str, to_date: str) -> dict:
    return {
        "status": "started",
        "from_date": from_date,
        "to_date": to_date,
    }

# NEW ingestion service for Sentinel scenes
class IngestionService:
    def __init__(self, client=None):
        self.client = client or get_client()
        self.scene_index = "scenes"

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
ingestion_service = IngestionService()
