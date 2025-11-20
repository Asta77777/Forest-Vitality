# Existing function (keep it)
def run_ingestion(from_date: str, to_date: str) -> dict:
    return {
        "status": "started",
        "from_date": from_date,
        "to_date": to_date,
    }

# NEW ingestion service for Sentinel scenes
class IngestionService:
    def ingest_scene(self, raw_json):
        """
        Temporary placeholder until Ahmed writes the real logic.
        For now, it prevents your sentinel/fetch endpoint from crashing.
        """
        print("Ingesting raw scene:", raw_json.get("id"))
        return {
            "status": "received",
            "scene_id": raw_json.get("id")
        }

# This is what Sentinel controller will import
ingestion_service = IngestionService()
