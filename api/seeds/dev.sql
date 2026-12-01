-- Dev seed (minimal, from the demo data): `psql "$DATABASE_URL" -f seeds/dev.sql`
INSERT INTO guias (id, user_id, handle, nome, publicado) VALUES
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1', 'zeno', 'Zeno', true)
ON CONFLICT DO NOTHING;
INSERT INTO passeios (guia_id, titulo, preco_centavos, duracao_min, publicado) VALUES
  ('00000000-0000-0000-0000-0000000000a1', 'Litoral Sul de João Pessoa', 18000, 360, true);
