# backend_app/services/ingest_service.py
def run_ingestion(from_date: str, to_date: str) -> dict:
    return {
        "status": "started",
        "from_date": from_date,
        "to_date": to_date,
    }
