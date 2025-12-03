# backend_app/repositories/opensearch_repository.py

from opensearchpy import OpenSearch
import os


def get_client() -> OpenSearch:
    url = os.getenv("OPENSEARCH_URL", "http://localhost:9200")
    return OpenSearch(hosts=[{"host": "localhost", "port": 9200}])

