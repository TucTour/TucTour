"""leads, guias, passeios, reservas, consentimentos with RLS

Revision ID: 0001
"""

from alembic import op

revision = "0001"
down_revision = None

# Supabase already has the `auth` schema, `auth.uid()` and the anon/authenticated roles.
# On a plain Postgres (local, CI, tests) we create stand-ins so the same policies apply.
STANDINS = """
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
  CREATE SCHEMA IF NOT EXISTS auth;
  IF to_regprocedure('auth.uid()') IS NULL THEN
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
      $f$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $f$;
  END IF;
END $$;
GRANT USAGE ON SCHEMA auth TO anon, authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
"""

SCHEMA = """
CREATE FUNCTION public.set_updated_at() RETURNS trigger LANGUAGE plpgsql AS
  $f$ BEGIN NEW.updated_at = now(); RETURN NEW; END $f$;

CREATE TABLE public.guias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  cadastur_id text UNIQUE,
  handle text NOT NULL UNIQUE,
  nome text NOT NULL,
  whatsapp text,
  publicado boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.passeios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guia_id uuid NOT NULL REFERENCES public.guias(id) ON DELETE CASCADE,
  titulo text NOT NULL,
  descricao text,
  preco_centavos integer NOT NULL CHECK (preco_centavos >= 0),
  duracao_min integer CHECK (duracao_min > 0),
  publicado boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_passeios_guia ON public.passeios (guia_id);

CREATE TABLE public.reservas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  passeio_id uuid NOT NULL REFERENCES public.passeios(id),
  guia_id uuid NOT NULL REFERENCES public.guias(id),
  turista_nome text NOT NULL,
  turista_whatsapp text NOT NULL,
  data_passeio date NOT NULL,
  pessoas integer NOT NULL CHECK (pessoas > 0),
  valor_centavos integer NOT NULL CHECK (valor_centavos >= 0),
  status text NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('pendente', 'paga', 'concluida', 'cancelada')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_reservas_guia_data ON public.reservas (guia_id, data_passeio);

CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  whatsapp text NOT NULL,
  cidade_slug text NOT NULL,
  data_checkin date,
  data_checkout date,
  score_medio integer CHECK (score_medio BETWEEN 0 AND 100),
  origem_aeroporto text,
  viajantes integer,
  categoria_hotel text,
  origem_captura text NOT NULL DEFAULT 'viajometro_pdf',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_leads_cidade_created ON public.leads (cidade_slug, created_at DESC);

CREATE TABLE public.consentimentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  versao_texto text NOT NULL,
  finalidade text NOT NULL DEFAULT 'pdf_e_alertas_whatsapp',
  aceito_em timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_consentimentos_lead ON public.consentimentos (lead_id);

CREATE TRIGGER trg_guias_updated BEFORE UPDATE ON public.guias FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_passeios_updated BEFORE UPDATE ON public.passeios FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_reservas_updated BEFORE UPDATE ON public.reservas FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_leads_updated BEFORE UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_consentimentos_updated BEFORE UPDATE ON public.consentimentos FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.guias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passeios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consentimentos ENABLE ROW LEVEL SECURITY;

-- Public catalog: only published guides and their published tours.
CREATE POLICY guias_catalogo ON public.guias FOR SELECT USING (publicado);
CREATE POLICY guias_dono ON public.guias FOR ALL
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY passeios_catalogo ON public.passeios FOR SELECT
  USING (publicado AND EXISTS (SELECT 1 FROM public.guias g WHERE g.id = guia_id AND g.publicado));
CREATE POLICY passeios_dono ON public.passeios FOR ALL
  USING (EXISTS (SELECT 1 FROM public.guias g WHERE g.id = guia_id AND g.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.guias g WHERE g.id = guia_id AND g.user_id = auth.uid()));

-- Bookings: a guide sees only their own. Creation goes through the API (service role).
CREATE POLICY reservas_dono ON public.reservas FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.guias g WHERE g.id = guia_id AND g.user_id = auth.uid()));

-- leads and consentimentos: no policy for anon/authenticated, so only the service role touches them.

GRANT SELECT ON public.guias, public.passeios TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guias, public.passeios TO authenticated;
GRANT SELECT ON public.reservas TO authenticated;
"""


def upgrade() -> None:
    op.execute(STANDINS)
    op.execute(SCHEMA)


def downgrade() -> None:
    op.execute(
        "DROP TABLE public.consentimentos, public.leads, public.reservas, public.passeios, "
        "public.guias CASCADE; DROP FUNCTION public.set_updated_at();"
    )
