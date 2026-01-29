from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from backend_app.services.chat_agent_service import ChatAgentService
from backend_app.security.api.dependencies import get_principal
from backend_app.security.api.ports.principal import Principal

router = APIRouter()
chat_service = ChatAgentService()

class ChatMessage(BaseModel):
    role: str # 'user' or 'assistant'
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    geo_context: Optional[Dict[str, Any]] = None # Bounding box from map
    permissions: List[str] = [] # Set by controller

@router.post("/chat")
async def chat(
    request: ChatRequest,
    principal: Principal = Depends(get_principal)
):
    try:
        # Pass the permissions from the authenticated principal
        request.permissions = list(principal.permissions)
        return chat_service.chat(request)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Chat error: {str(e)}"
        )
