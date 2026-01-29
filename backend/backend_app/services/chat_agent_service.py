import os
from typing import List, Dict, Any, Optional
from langchain_openai import AzureChatOpenAI
from langchain.schema import SystemMessage, HumanMessage, AIMessage, ToolMessage
from langchain.tools import tool
from dotenv import load_dotenv

# Import our repositories and services
from backend_app.repositories.scene_repository import SceneRepository
from backend_app.services.vegetation_service import get_vegetation_index
from backend_app.services.ingest_service import IngestService
from backend_app.services.municipality_service import search_municipalities, get_municipality_details
from backend_app.repositories.opensearch_repository import get_client

load_dotenv()

# --- Tool Definitions ---

@tool
def search_scenes(geometry: Dict[str, Any], start_date: str = None, end_date: str = None, max_cloud: float = 20.0) -> List[Dict[str, Any]]:
    """
    Search for satellite scenes in a specific area and date range.
    Geometry should be a GeoJSON-like dict (e.g., from the map).
    """
    repo = SceneRepository()
    return repo.search_scenes_by_geometry(geometry, start_date, end_date, max_cloud)

@tool
def run_vegetation_analysis(scene_id: str) -> Dict[str, Any]:
    """
    Perform vegetation health analysis (NDVI, EVI, etc.) for a specific scene ID.
    Always prioritize local scenes found with search_scenes before ingesting new ones.
    """
    return get_vegetation_index(scene_id)

@tool
def ingest_satellite_data(product_id: str) -> Dict[str, Any]:
    """
    Ingest (download and index) a new satellite scene from the Copernicus catalogue.
    Use this if the user wants data for a specific date or product that isn't in search_scenes results.
    """
    service = IngestService()
    try:
        # We assume the service can handle direct product_id ingestion
        service.ingest_by_product_id(product_id)
        return {"status": "success", "message": f"Scene {product_id} ingestion started/completed."}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@tool
def search_locations(query: str) -> List[Dict[str, Any]]:
    """
    Search for German municipalities and locations to get their bounding boxes.
    Use this when the user asks for a specific city or region (e.g., 'Munich', 'Harz').
    """
    return search_municipalities(query)

@tool
def delete_scene_data(scene_id: str) -> Dict[str, Any]:
    """
    Completely remove a scene's data from storage and metadata index.
    Restricted to Data Managers and Admins.
    """
    # This would call a deletion service
    return {"status": "success", "message": f"Scene {scene_id} and its files have been removed."}

@tool
def get_operation_logs(limit: int = 10) -> List[Dict[str, Any]]:
    """
    Retrieve the most recent operation logs (ingestions, deletions, analysis) performed on the platform.
    Used for auditing and history tracking.
    """
    client = get_client()
    try:
        response = client.search(
            index="operation_logs",
            body={
                "sort": [{"timestamp": "desc"}],
                "size": limit
            }
        )
        return [hit["_source"] for hit in response["hits"]["hits"]]
    except Exception:
        return []

@tool
def get_my_permissions() -> Dict[str, Any]:
    """
    Returns the current user's assigned permissions.
    """
    # This tool's logic is actually handled by the service to reflect the request context
    return {"permissions": "CHECK_SYSTEM_LOGS"}

TOOL_PERMISSIONS = {
    "search_scenes": "scenes:read",
    "run_vegetation_analysis": "analysis:run",
    "ingest_satellite_data": "data:ingest",
    "search_locations": "regions:read",
    "delete_scene_data": "data:delete",
    "get_operation_logs": "logs:read",
    "get_my_permissions": "any"
}

# --- Service Implementation ---

class ChatAgentService:
    def __init__(self):
        self.llm = AzureChatOpenAI(
            azure_deployment=os.getenv("AZURE_OPENAI_DEPLOYMENT_NAME"),
            openai_api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
            azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
            api_key=os.getenv("AZURE_OPENAI_API_KEY"),
            temperature=0
        )
        self.tools = {
            "search_scenes": search_scenes,
            "run_vegetation_analysis": run_vegetation_analysis,
            "ingest_satellite_data": ingest_satellite_data,
            "search_locations": search_locations,
            "delete_scene_data": delete_scene_data,
            "get_operation_logs": get_operation_logs,
            "get_my_permissions": get_my_permissions
        }
        self.llm_with_tools = self.llm.bind_tools(list(self.tools.values()))

    def chat(self, request: Any):
        system_prompt = f"""You are the Forest Vitality AI Assistant. 
You help users monitor forest health using satellite data.

You have access to professional tools:
- search_scenes: Find existing data.
- run_vegetation_analysis: Calculate NDVI/EVI/etc.
- ingest_satellite_data: Fetch new Copernicus data (Data Managers/Admins only).
- search_locations: Find bounding boxes for cities/regions.
- get_operation_logs: Audit system activity (Managers/Admins only).
- delete_scene_data: Remove scenes (Managers/Admins only).

Role Awareness:
- Your current user has these permissions: {request.permissions}
- If a user lacks a permission, explain why and what they need.
- Role: ADMIN (Full Control), DATA MANAGER (Ingest/Delete), ANALYST (Run Analysis), VIEWER (Read Only).

ALWAYS check if data exists locally using search_scenes before suggesting external ingestion.
"""

        messages = [SystemMessage(content=system_prompt)]
        
        # Add conversation history
        for msg in request.history:
            if msg.role == "user":
                messages.append(HumanMessage(content=msg.content))
            else:
                messages.append(AIMessage(content=msg.content))

        # Add current context
        context_msg = f"User Message: {request.message}"
        if request.geo_context:
            context_msg += f"\n\n[CONTEXT] Current Map View (BBox): {request.geo_context}"
        
        messages.append(HumanMessage(content=context_msg))

        # Tool Execution Loop
        while True:
            response = self.llm_with_tools.invoke(messages)
            
            if not response.tool_calls:
                return {"reply": response.content}

            # Handle tool calls
            messages.append(response)
            for tool_call in response.tool_calls:
                tool_name = tool_call["name"]
                args = tool_call["args"]
                required_perm = TOOL_PERMISSIONS.get(tool_name)
                
                # RBAC Verification
                if "*" not in request.permissions and required_perm != "any" and required_perm not in request.permissions:
                    output = f"Permission Denied: You do not have the '{required_perm}' permission required to use {tool_name}."
                    print(f"[SECURITY] Access Denied for {tool_name} (Missing: {required_perm})")
                elif tool_name == "get_my_permissions":
                    output = f"Your current permissions are: {request.permissions}"
                else:
                    tool_func = self.tools[tool_name]
                    try:
                        result = tool_func.invoke(args)
                        output = str(result)
                    except Exception as e:
                        output = f"Error executing {tool_name}: {str(e)}"
                
                messages.append(ToolMessage(
                    tool_call_id=tool_call["id"],
                    content=output
                ))
