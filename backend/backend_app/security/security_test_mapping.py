from backend_app.security.api.components.role_mapper import RoleMapper
from backend_app.security.api.components.permission_mapper import PermissionMapper
from backend_app.security.api.components.user_mapper import UserMapper
from backend_app.security.api.components.keycloak_token_mapper import KeycloakTokenMapper

def main():
    # Fake but realistic Keycloak claims
    claims = {
        "sub": "user-123",
        "preferred_username": "testuser",
        "realm_access": {
            "roles": [
                "ANALYST",
                "default-roles-geo-platform",
                "offline_access",
                "uma_authorization",
            ]
        },
    }

    role_mapper = RoleMapper()
    permission_mapper = PermissionMapper()
    user_mapper = UserMapper()
    token_mapper = KeycloakTokenMapper(
        role_mapper,
        permission_mapper,
        user_mapper,
    )

    principal = token_mapper.to_principal(claims)

    print("✅ PRINCIPAL CREATED FROM CLAIMS")
    print(principal)

    # Assertions (manual but explicit)
    assert principal.identifier == "user-123"
    assert principal.username == "testuser"
    assert principal.roles == {"ANALYST"}
    assert principal.permissions == {"ndvi:read", "ndvi:calculate"}

    print("✅ MAPPING VERIFIED")

if __name__ == "__main__":
    main()
