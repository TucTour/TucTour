"""place catalog with PostGIS and provenance

Revision ID: 0004
"""

from alembic import op

revision = "0004"
down_revision = "0003"

# Supabase advises against installing PostGIS in `public`, where its table would be exposed by the Data API,
# so we install it in `extensions`. A database may already have it elsewhere (the postgis Docker image puts
# it in `public`), hence unqualified names and a search_path instead of a hardcoded schema.
# One place row comes from exactly one source (ADR 0003): sources are never mixed inside a record.
SQL = """
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;
GRANT USAGE ON SCHEMA extensions TO anon, authenticated;
-- Supabase already has `extensions` in the search_path; a plain Postgres does not.
DO $$
BEGIN
  IF position('extensions' in current_setting('search_path')) = 0 THEN
    EXECUTE format('ALTER DATABASE %I SET search_path TO "$user", public, extensions', current_database());
  END IF;
END $$;
SET LOCAL search_path TO public, extensions;

CREATE TABLE public.source (
  id text PRIMARY KEY,
  name text NOT NULL,
  url text NOT NULL,
  license text NOT NULL,
  attribution text NOT NULL
);

CREATE TABLE public.municipality (
  ibge_code integer PRIMARY KEY,
  name text NOT NULL,
  uf char(2) NOT NULL
);

CREATE TABLE public.place (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_id text NOT NULL REFERENCES public.source(id),
  external_id text NOT NULL,
  municipality_code integer REFERENCES public.municipality(ibge_code),
  name text NOT NULL,
  category text NOT NULL,
  geom geography(Point, 4326) NOT NULL,
  attributes jsonb NOT NULL DEFAULT '{}',
  kind text NOT NULL CHECK (kind IN ('official', 'estimate', 'community', 'unknown')),
  confidence smallint CHECK (confidence BETWEEN 0 AND 100),
  collected_at timestamptz NOT NULL,
  missing_since timestamptz,  -- gone from the source: marked, never deleted
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_id, external_id)
);
CREATE INDEX idx_place_geom ON public.place USING gist (geom);
CREATE INDEX idx_place_category ON public.place (category);
CREATE INDEX idx_place_municipality ON public.place (municipality_code);
CREATE TRIGGER trg_place_updated BEFORE UPDATE ON public.place
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.media (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  place_id bigint NOT NULL REFERENCES public.place(id) ON DELETE CASCADE,
  url text NOT NULL,
  author text NOT NULL,
  license text NOT NULL,
  source_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_media_place ON public.media (place_id);

ALTER TABLE public.source ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.municipality ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.place ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;

CREATE POLICY source_leitura ON public.source FOR SELECT USING (true);
CREATE POLICY municipality_leitura ON public.municipality FOR SELECT USING (true);
CREATE POLICY place_publicado ON public.place FOR SELECT USING (published);
CREATE POLICY media_publicada ON public.media FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.place p WHERE p.id = place_id AND p.published));

-- Supabase grants everything on new tables to these roles: clients only read.
REVOKE ALL ON public.source, public.municipality, public.place, public.media FROM anon, authenticated;
GRANT SELECT ON public.source, public.municipality, public.place, public.media TO anon, authenticated;
"""


def upgrade() -> None:
    op.execute(SQL)


def downgrade() -> None:
    # The extension stays: other objects in the database may use it.
    op.execute("DROP TABLE public.media, public.place, public.municipality, public.source;")
