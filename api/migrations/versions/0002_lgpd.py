"""consent origin and the LGPD audit log

Revision ID: 0002
"""

from alembic import op

revision = "0002"
down_revision = "0001"

SQL = """
ALTER TABLE public.consentimentos ADD COLUMN origem text NOT NULL DEFAULT 'viajometro_pdf';

-- Who did what to personal data. No PII: the WhatsApp is stored only as a SHA-256 hash.
CREATE TABLE public.auditoria_lgpd (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  acao text NOT NULL CHECK (acao IN ('exclusao_por_pedido', 'retencao_expirada')),
  alvo_hash text,
  registros integer NOT NULL,
  executor text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.auditoria_lgpd ENABLE ROW LEVEL SECURITY;  -- no policy: service role only
"""


def upgrade() -> None:
    op.execute(SQL)


def downgrade() -> None:
    op.execute(
        "DROP TABLE public.auditoria_lgpd; ALTER TABLE public.consentimentos DROP COLUMN origem;"
    )
