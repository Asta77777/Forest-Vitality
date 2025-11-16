# backend_app/controllers/ingest_controller.py
from fastapi import APIRouter
from backend_app.services.ingest_service import run_ingestion

router = APIRouter()

@router.post("/ingest")
def ingest(from_date: str, to_date: str):
    return run_ingestion(from_date, to_date)
