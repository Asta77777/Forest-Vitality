# user_mapper.py
from backend_app.security.bundles.security.domain.principal import Principal


class UserMapper:
    def map(self, claims: dict, roles: set[str], permissions: set[str]) -> Principal:
        return Principal(
            identifier=claims["sub"],
            username=claims.get("preferred_username"),
            roles=roles,
            permissions=permissions,
        )
