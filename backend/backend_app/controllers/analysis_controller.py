from fastapi import APIRouter, Depends, BackgroundTasks
from backend_app.services.analysis_service import run_analysis
from backend_app.repositories.municipality_repository import get_municipality_index
from backend_app.models.analysis_models import AnalysisRequest

router = APIRouter(prefix="/analysis", tags=["analysis"])


@router.post("/")
def analyze(
    request: AnalysisRequest,
    background_tasks: BackgroundTasks,
    municipality_index = Depends(get_municipality_index)
):
    """
    High-level analysis endpoint.
    Starts analysis in the background and returns immediately.
    """

    background_tasks.add_task(
        run_analysis,
        request.area.dict(),
        request.index,
        str(request.from_date),
        str(request.to_date),
        municipality_index
    )

    return {
        "status": "started",
        "message": "Analysis started. Processing in background."
    }

