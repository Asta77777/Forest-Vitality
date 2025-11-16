from fastapi import FastAPI
from backend_app.controllers.ingest_controller import router as ingest_router
from backend_app.repositories import opensearch_repository

app = FastAPI()

app.include_router(ingest_router)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/os-health")
def os_health():
    client = opensearch_repository.get_client()
    info = client.info()
    return {"cluster_name": info["cluster_name"]}




@app.get("/os-health")
def os_health():
    client = opensearch_repository.get_client()
    info = client.info()
    return {"cluster_name": info["cluster_name"]}
