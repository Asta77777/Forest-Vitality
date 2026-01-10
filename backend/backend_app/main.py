from fastapi import FastAPI
from fastapi import Request
from fastapi.responses import JSONResponse

from backend_app.controllers.ingest_controller import router as ingest_router
from backend_app.controllers.save_log_controller import router as save_log_router
from backend_app.controllers.sentinel_controller import router as sentinel_router
from backend_app.controllers.municipality_controller import router as municipality_router
from backend_app.controllers.analysis_controller import router as analysis_router
from backend_app.repositories.opensearch_repository import get_client
from backend_app.security.bundles.security.domain.exceptions import (
    AuthenticationError,
    AuthorizationError,
)



app = FastAPI()

# Attach routers
app.include_router(ingest_router)
app.include_router(save_log_router)
app.include_router(sentinel_router)
app.include_router(municipality_router)
app.include_router(analysis_router)



@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/os-health")
def os_health():
    client = get_client()
    info = client.info()
    return {"cluster_name": info["cluster_name"]}

@app.exception_handler(AuthenticationError)
async def authentication_exception_handler(
    request: Request, exc: AuthenticationError
):
    return JSONResponse(
        status_code=401,
        content={"detail": str(exc)},
    )

@app.exception_handler(AuthorizationError)
async def authorization_exception_handler(
    request: Request, exc: AuthorizationError
):
    return JSONResponse(
        status_code=403,
        content={"detail": str(exc)},
    )