from dataclasses import dataclass
from typing import Set

@dataclass(frozen=True)
class Principal:
    identifier: str
    username: str
    roles: Set[str]
    permissions: Set[str]
