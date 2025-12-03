from backend_app.repositories.opensearch_repository import get_client
from backend_app.models.scene_metadata import SceneMetadata
import os

SCENE_INDEX = "scenes"


class SceneRepository:

    def __init__(self):
        self.client = get_client()
        self._ensure_scene_index()

    def _ensure_scene_index(self):
        if not self.client.indices.exists(index=SCENE_INDEX):
            self.client.indices.create(
                index=SCENE_INDEX,
                body={
                    "mappings": {
                        "properties": {
                            "id": {"type": "keyword"},
                            "acquisition_date": {"type": "date"},
                            "cloud_coverage": {"type": "float"},
                            "tile_id": {"type": "keyword"},
                            "footprint": {"type": "geo_shape"},
                            "bands": {
                                "type": "nested",
                                "properties": {
                                    "name": {"type": "keyword"},
                                    "href": {"type": "keyword"},
                                    "local_path": {"type": "keyword"}  # ← NEW
                                }
                            },
                            "processing_level": {"type": "keyword"}
                        }
                    }
                }
            )

    def store_scene(self, scene: SceneMetadata):
        self.client.index(
            index=SCENE_INDEX,
            id=scene.id,
            body=scene.model_dump()
        )

    def update_band_local_path(self, scene_id: str, band_name: str, local_path: str):
        script = {
            "source": """
                for (int i = 0; i < ctx._source.bands.size(); i++) {
                    if (ctx._source.bands[i].name == params.name) {
                        ctx._source.bands[i].local_path = params.path;
                    }
                }
            """,
            "lang": "painless",
            "params": {"name": band_name, "path": local_path}
        }

        self.client.update(index=SCENE_INDEX, id=scene_id, body={"script": script})
