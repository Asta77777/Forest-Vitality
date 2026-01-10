# permission_mapper.py
ROLE_PERMISSION_MAP = {
    "SYSTEM_ADMIN": {"*"},
    "ANALYST": {"ndvi:read", "ndvi:calculate"},
    "VIEWER": {"ndvi:read"},
}


class PermissionMapper:
    def map(self, roles: set[str]) -> set[str]:
        permissions = set()
        for role in roles:
            permissions |= ROLE_PERMISSION_MAP.get(role, set())
        return permissions
