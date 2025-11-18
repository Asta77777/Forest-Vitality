from fastapi import APIRouter, HTTPException
from backend_app.models.log_model import LogModel
from backend_app.repositories.opensearch_repository import opensearch_repository

router = APIRouter()

@router.post("/save-log")
def save_log(log: LogModel):
    client = opensearch_repository.get_client()
    
    index_name = "logs"

    # Create index if not exists
    if not client.indices.exists(index=index_name):
        client.indices.create(index=index_name)

    # Insert document
    response = client.index(index=index_name, document=log.dict())

    return {"result": "saved", "id": response["_id"]}


@router.get("/logs/{log_id}")
def get_log(log_id: str):
    client = opensearch_repository.get_client()

    response = client.get(index="logs", id=log_id, ignore=[404])

    if not response.get("found"):
        raise HTTPException(status_code=404, detail="Log not found")

    return response["_source"]
