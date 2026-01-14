# role_mapper.py
DOMAIN_ROLES = {"SYSTEM_ADMIN", "ANALYST", "VIEWER"}


class RoleMapper:
    def map(self, claims: dict) -> set[str]:
        roles = claims.get("realm_access", {}).get("roles", [])
        return {role for role in roles if role in DOMAIN_ROLES}
