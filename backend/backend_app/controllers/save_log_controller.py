from fastapi import APIRouter, HTTPException
from backend_app.models.log_model import LogModel
from backend_app.repositories.opensearch_repository import get_client

router = APIRouter()

@router.post("/save-log")
def save_log(log: LogModel):
    client = get_client()
    index_name = "logs"

    if not client.indices.exists(index=index_name):
        client.indices.create(index=index_name)

    response = client.index(index=index_name, body=log.model_dump())

    return {"result": "saved", "id": response["_id"]}


@router.get("/logs/{log_id}")
def get_log(log_id: str):
    client = get_client()
    response = client.get(index="logs", id=log_id, ignore=[404])

    if not response.get("found"):
        raise HTTPException(status_code=404, detail="Log not found")

    return response["_source"]
