import uuid

import psycopg
from psycopg.rows import class_row

from app.core.auth import User
from app.core.config import settings
from app.schemas.guide import GuideOut


def load_guide(guide_id: uuid.UUID, user: User) -> GuideOut | None:
    """The guide's private profile, or None when it is not this user's to read."""
    with psycopg.connect(settings.database_url, connect_timeout=5) as conn, conn.transaction():
        # Guides read as the `authenticated` role, so RLS is a second wall behind the WHERE.
        if user.role != "admin":
            conn.execute("SET LOCAL ROLE authenticated")
            conn.execute("SELECT set_config('request.jwt.claim.sub', %s, true)", (str(user.id),))
        with conn.cursor(row_factory=class_row(GuideOut)) as cursor:
            cursor.execute(
                "SELECT id, handle, nome, whatsapp, publicado FROM guias "
                "WHERE id = %s AND (user_id = %s OR %s)",
                (guide_id, user.id, user.role == "admin"),
            )
            return cursor.fetchone()
