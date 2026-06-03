"""
Re-export commonly used dependencies for convenience.
"""

from app.database import get_db
from app.core.security import get_current_user, RoleChecker

__all__ = ["get_db", "get_current_user", "RoleChecker"]
