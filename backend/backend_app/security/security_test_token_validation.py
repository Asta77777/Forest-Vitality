from backend_app.security.bundles.security.infrastructure.keycloak.keycloak_jwks_client import (
    KeycloakJwksClient,
)
from backend_app.security.bundles.security.infrastructure.keycloak.keycloak_token_validator import (
    KeycloakTokenValidator,
)


ACCESS_TOKEN = "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJCT3NaVnoyTGdhRGFHeTd1SkRiMzJHWWFNR3J4bWNZQWRFOFVVN1JoSFIwIn0.eyJleHAiOjE3Njc5OTIwOTQsImlhdCI6MTc2Nzk5MTc5NCwianRpIjoiODg3N2M2ZjItZmM1Zi00NzZkLWI5YmItOWY2ZjJjMjlmZTI1IiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3JlYWxtcy9nZW8tcGxhdGZvcm0iLCJhdWQiOiJhY2NvdW50Iiwic3ViIjoiZmYwZmY5MTctZDExYi00MmRiLTliYWItNjM1ZDM5Zjc5MTA5IiwidHlwIjoiQmVhcmVyIiwiYXpwIjoiZ2VvLXBsYXRmb3JtLWJhY2tlbmQiLCJzZXNzaW9uX3N0YXRlIjoiMzg2N2UwMjUtZTlkOC00YzJhLWJkMzgtNTM3YWI2MTVmOGM4IiwiYWNyIjoiMSIsImFsbG93ZWQtb3JpZ2lucyI6WyIvKiJdLCJyZWFsbV9hY2Nlc3MiOnsicm9sZXMiOlsiQU5BTFlTVCIsImRlZmF1bHQtcm9sZXMtZ2VvLXBsYXRmb3JtIiwib2ZmbGluZV9hY2Nlc3MiLCJ1bWFfYXV0aG9yaXphdGlvbiJdfSwicmVzb3VyY2VfYWNjZXNzIjp7ImFjY291bnQiOnsicm9sZXMiOlsibWFuYWdlLWFjY291bnQiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsInZpZXctcHJvZmlsZSJdfX0sInNjb3BlIjoiZW1haWwgcHJvZmlsZSIsInNpZCI6IjM4NjdlMDI1LWU5ZDgtNGMyYS1iZDM4LTUzN2FiNjE1ZjhjOCIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJuYW1lIjoiUGFvbG8gVXNlciIsInByZWZlcnJlZF91c2VybmFtZSI6InRlc3R1c2VyIiwiZ2l2ZW5fbmFtZSI6IlBhb2xvIiwiZmFtaWx5X25hbWUiOiJVc2VyIn0.6J42hslZd0t9LhQ-T1h5dUqMxjgRpbRIp6-5Dlt1IgsYk4aGJxOzKz2_45PzIMdcp_dP1ZQfXE1odXHthhQ8mju4u5VjgX5VMLDjKZrCDm6r75x9CwWt9DH9_pgefFWEv9gaOO8H9MkZ5JWhlYLcJLf6Mw39AlJrjsjnXZAuPbqJkUUQ_p8sjLv5i3nRcepwm5MliNAQRq2d0j6ygDttxBg40ABnCrFuCWe286JTOtgNHIbfSZDdfBbc_4jQQpIDUoRegq3gqVw4aMLqfGGeiFWcCU7XPAJs5W_krXlI_c48adg84FN73oLx5STzKPxH6OBswYCpU-EEjYmcC-kYnA"


ISSUER = "http://localhost:8080/realms/geo-platform"
CLIENT_ID = "geo-platform-backend"
JWKS_URL = (
    "http://localhost:8080/realms/geo-platform/protocol/openid-connect/certs"
)

def main():
    jwks_client = KeycloakJwksClient(JWKS_URL)
    validator = KeycloakTokenValidator(
        jwks_client=jwks_client,
        issuer=ISSUER,
        client_id=CLIENT_ID,
    )

    claims = validator.validate(ACCESS_TOKEN)

    print("✅ TOKEN IS VALID")
    print("Claims:")
    for k, v in claims.items():
        print(f"{k}: {v}")

if __name__ == "__main__":
    main()
