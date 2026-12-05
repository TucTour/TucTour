"""per category counts of an import run

Revision ID: 0006
"""

from alembic import op

revision = "0006"
down_revision = "0005"


def upgrade() -> None:
    op.execute("ALTER TABLE public.ingest_run ADD COLUMN details jsonb NOT NULL DEFAULT '{}';")


def downgrade() -> None:
    op.execute("ALTER TABLE public.ingest_run DROP COLUMN details;")
