import os
import requests
from dotenv import load_dotenv

load_dotenv()

TOKEN_URL = "https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token"

SEARCH_URL = "https://stac.dataspace.copernicus.eu/v1/search"

class CopernicusAPIClient:

    def __init__(self):
        self.client_id = os.getenv("COPERNICUS_CLIENT_ID")
        self.client_secret = os.getenv("COPERNICUS_CLIENT_SECRET")

        if not self.client_id or not self.client_secret:
            raise ValueError("Missing Copernicus credentials")

        self.token = self._get_token()

    def _get_token(self):
        data = {
            "grant_type": "client_credentials",
            "client_id": self.client_id,
            "client_secret": self.client_secret
        }

        response = requests.post(TOKEN_URL, data=data)
        if response.status_code != 200:
            print("TOKEN ERROR:", response.text)
            raise ValueError("Token request failed")

        return response.json()["access_token"]

    def search_scenes(self, bbox, date_from, date_to):
        headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json"
        }
        minLon, minLat, maxLon, maxLat = bbox
        polygon = {
        "type": "Polygon",
        "coordinates": [[
            [minLon, minLat],
            [maxLon, minLat],
            [maxLon, maxLat],
            [minLon, maxLat],
            [minLon, minLat]
        ]]
        }

        payload = {
            "collections": ["sentinel-2-l2a", "sentinel-2-l1c"],   # ✔ enforce Sentinel-2 only
            "bbox": bbox,
            "datetime": f"{date_from}T00:00:00Z/{date_to}T23:59:59Z",
            "limit": 20
        }

        response = requests.post(SEARCH_URL, json=payload, headers=headers)
        
        if response.status_code != 200:
            print(f"[ERROR] Copernicus API search failed: {response.status_code}")
            return None
        
        result = response.json()
        scene_count = len(result.get('features', []))
        print(f"[INFO] 🛰️  Copernicus API returned {scene_count} scenes")
        return result

    def search_by_id(self, product_id: str):
        """Search for a specific scene by its Product ID (STAC ID)."""
        headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json"
        }
        payload = {
            "collections": ["sentinel-2-l2a", "sentinel-2-l1c"],
            "ids": [product_id]
        }
        
        response = requests.post(SEARCH_URL, json=payload, headers=headers)
        if response.status_code != 200:
            print(f"[ERROR] Copernicus API ID search failed: {response.status_code}")
            return None
            
        return response.json()
