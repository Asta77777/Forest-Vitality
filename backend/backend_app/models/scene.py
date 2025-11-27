class SceneMetadata:
    def __init__(self, id, acquisition_date, cloud_coverage, tile_id, geometry, bands):
        self.id = id
        self.acquisition_date = acquisition_date
        self.cloud_coverage = cloud_coverage
        self.tile_id = tile_id
        self.geometry = geometry
        self.bands = bands

    @staticmethod
    def from_raw(raw: dict):
        return SceneMetadata(
            id = raw.get("id"),
            acquisition_date = raw.get("acquisition_date"),
            cloud_coverage = raw.get("cloud_coverage"),
            tile_id = raw.get("tile_id"),
            geometry = raw.get("footprint"),
            bands = raw.get("bands")
        )

    def to_document(self):
        return {
            "id": self.id,
            "acquisition_date": self.acquisition_date,
            "cloud_coverage": self.cloud_coverage,
            "tile_id": self.tile_id,
            "geometry": self.geometry,
            "bands": self.bands
        }
