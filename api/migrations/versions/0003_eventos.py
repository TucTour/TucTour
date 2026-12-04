"""anonymous events of the Viajometro validation

Revision ID: 0003
"""

from alembic import op

revision = "0003"
down_revision = "0002"

SQL = """
-- No personal data: `sessao` is a random id created by the browser tab, and no IP is stored.
CREATE TABLE public.eventos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sessao uuid NOT NULL,
  nome text NOT NULL CHECK (nome IN (
    'descoberta_iniciada', 'recomendacao_exibida', 'destino_aberto', 'quero_ir',
    'ja_conhecia', 'uso_catalogo', 'clique_afiliado', 'preferencia')),
  destino text,
  valor text CHECK (valor IN ('sim', 'nao', 'tuc', 'catalogo')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_eventos_nome ON public.eventos (nome, created_at);
ALTER TABLE public.eventos ENABLE ROW LEVEL SECURITY;  -- no policy: service role only
"""


def upgrade() -> None:
    op.execute(SQL)


def downgrade() -> None:
    op.execute("DROP TABLE public.eventos;")
