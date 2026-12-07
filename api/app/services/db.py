"""The database error routes catch, so they never import the driver."""

from psycopg import Error as DatabaseError

__all__ = ["DatabaseError"]
