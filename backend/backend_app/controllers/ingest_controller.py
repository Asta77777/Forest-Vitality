
from fastapi import APIRouter, Query
from fastapi.responses import StreamingResponse
from backend_app.services.ingest_service import ingest_scenes, ingest_scenes_stream
from typing import List
from datetime import date

router = APIRouter(
    prefix="/ingest",
    tags=["Ingestion"]
)

@router.post("/")
def ingest(
    bbox: List[float] = Query(..., description="Bounding box [min_lon, min_lat, max_lon, max_lat]"),
    from_date: date = Query(..., description="Start date YYYY-MM-DD"),
    to_date: date = Query(..., description="End date YYYY-MM-DD")
):
    """
    High-level ingestion endpoint (synchronous).
    Delegates: Fetch → Convert → Validate → Store.
    Returns final result when complete.
    """
    return ingest_scenes(bbox, str(from_date), str(to_date))


@router.post("/stream")
def ingest_stream(
    bbox: List[float] = Query(..., description="Bounding box [min_lon, min_lat, max_lon, max_lat]"),
    from_date: date = Query(..., description="Start date YYYY-MM-DD"),
    to_date: date = Query(..., description="End date YYYY-MM-DD")
):
    """
    Streaming ingestion endpoint with real-time progress updates via Server-Sent Events (SSE).
    
    Connect to this endpoint to receive live progress updates during ingestion:
    
    **Event Types:**
    - `start`: Initial info with total tiles to process
    - `tile_start`: When processing of a tile begins
    - `scene_start`: When processing of a scene begins
    - `download_progress`: Bytes downloaded (emitted every ~100KB)
    - `scene_complete`: When a scene finishes with stats
    - `tile_complete`: When a tile finishes
    - `complete`: Final summary with total bytes, scenes, and timing
    - `error`: Any errors encountered
    
    **Example Usage (JavaScript):**
    ```javascript
    const eventSource = new EventSource('/ingest/stream?bbox=8.6&bbox=49.85&bbox=8.7&bbox=49.9&from_date=2025-06-05&to_date=2025-06-10');
    eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log(data.type, data);
    };
    ```
    
    **Example Usage (curl):**
    ```bash
    curl -N "http://localhost:8000/ingest/stream?bbox=8.6&bbox=49.85&bbox=8.7&bbox=49.9&from_date=2025-06-05&to_date=2025-06-10"
    ```
    """
    return StreamingResponse(
        ingest_scenes_stream(tuple(bbox), str(from_date), str(to_date)),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"  # Disable nginx buffering
        }
    )
