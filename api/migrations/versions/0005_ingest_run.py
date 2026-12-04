"""log of data imports

Revision ID: 0005
"""

from alembic import op

revision = "0005"
down_revision = "0004"

SQL = """
CREATE TABLE public.ingest_run (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_id text NOT NULL REFERENCES public.source(id),
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'ok', 'failed')),
  seen integer NOT NULL DEFAULT 0,
  inserted integer NOT NULL DEFAULT 0,
  updated integer NOT NULL DEFAULT 0,
  missing integer NOT NULL DEFAULT 0,
  error text
);
CREATE INDEX idx_ingest_run_source ON public.ingest_run (source_id, started_at DESC);
ALTER TABLE public.ingest_run ENABLE ROW LEVEL SECURITY;  -- no policy: service role only
REVOKE ALL ON public.ingest_run FROM anon, authenticated;
"""


def upgrade() -> None:
    op.execute(SQL)


def downgrade() -> None:
    op.execute("DROP TABLE public.ingest_run;")
