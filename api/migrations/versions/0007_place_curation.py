"""place curation: duplicates, flags, holds and municipality boundaries

Revision ID: 0007
"""

from alembic import op

revision = "0007"
down_revision = "0006"

# Curation is kept apart from what the sources say: an import never touches any of this.
# Boundaries get their own table because they come from a different source than `municipality`.
SQL = """
SET LOCAL search_path TO public, extensions;

ALTER TABLE public.place
  ADD COLUMN duplicate_of bigint REFERENCES public.place(id) ON DELETE SET NULL,
  ADD COLUMN flags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN held_reason text;
CREATE INDEX idx_place_duplicate ON public.place (duplicate_of) WHERE duplicate_of IS NOT NULL;

CREATE TABLE public.municipality_area (
  municipality_code integer PRIMARY KEY
    REFERENCES public.municipality(ibge_code) ON DELETE CASCADE,
  source_id text NOT NULL REFERENCES public.source(id) ON DELETE CASCADE,
  geom geometry(MultiPolygon, 4326) NOT NULL
);

-- A person's answer to "are these two the same place?", so it is not asked again.
CREATE TABLE public.place_pair (
  place_id bigint NOT NULL REFERENCES public.place(id) ON DELETE CASCADE,
  other_id bigint NOT NULL REFERENCES public.place(id) ON DELETE CASCADE,
  same boolean NOT NULL,
  decided_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (place_id, other_id),
  CHECK (place_id < other_id)
);

ALTER TABLE public.municipality_area ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.place_pair ENABLE ROW LEVEL SECURITY;
CREATE POLICY municipality_area_leitura ON public.municipality_area FOR SELECT USING (true);
REVOKE ALL ON public.municipality_area, public.place_pair FROM anon, authenticated;
GRANT SELECT ON public.municipality_area TO anon, authenticated;
"""


def upgrade() -> None:
    op.execute(SQL)


def downgrade() -> None:
    op.execute("DROP TABLE public.place_pair, public.municipality_area;")
    op.execute(
        "ALTER TABLE public.place DROP COLUMN duplicate_of, DROP COLUMN flags, "
        "DROP COLUMN held_reason;"
    )
