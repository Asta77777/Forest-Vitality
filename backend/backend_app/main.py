from fastapi import FastAPI

from backend_app.controllers.ingest_controller import router as ingest_router
from backend_app.controllers.save_log_controller import router as save_log_router
from backend_app.controllers.sentinel_controller import router as sentinel_router

from backend_app.repositories.opensearch_repository import get_client


app = FastAPI()

# Attach routers
app.include_router(ingest_router)
app.include_router(save_log_router)
app.include_router(sentinel_router)  # ← YOU FORGOT THIS


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/os-health")
def os_health():
    client = get_client()
    info = client.info()
    return {"cluster_name": info["cluster_name"]}