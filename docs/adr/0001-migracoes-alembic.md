# 0001. Migrações do banco com Alembic (não Supabase migrations)

- Status: aceita
- Data: 2026-11-30

## Contexto

O backend passa a ser FastAPI (`api/`). O banco é Postgres (Supabase em produção). `supabase/schema.sql` cobre só o catálogo e é colado à mão no SQL Editor. Precisamos de migrações versionadas, testáveis em CI e locais, e de RLS.

## Decisão

Alembic em `api/migrations/`, com SQL explícito (sem models ORM). A API é a dona do esquema. O Supabase continua sendo só o Postgres e o Auth: a RLS usa `auth.uid()`; em Postgres puro (local, CI, testes) a migração cria `auth.uid()` e os papéis `anon`/`authenticated` se não existirem.

Escritas de `leads`, `consentimentos` e `reservas` passam pela API com a chave de serviço (ignora RLS). Clientes diretos só leem o catálogo publicado e os dados do próprio guia.

## Consequências

- `alembic upgrade head` cria o esquema do zero em qualquer Postgres; testes de RLS rodam no Docker, sem a CLI do Supabase.
- `supabase/schema.sql` (6 tabelas da spec) fica como está até alguém decidir migrá-las: as tabelas novas (`guias`, `passeios`, `reservas`, `leads`, `consentimentos`) coexistem com `guias_cadastur`, `passeios_guia` e `reservas_e_pacotes`. Reconciliar é trabalho da #12 (Cadastur) e da #13 (reservas).
- Uma mudança de esquema vira um arquivo em `migrations/versions/`; rodar `alembic upgrade head` no deploy.

## Esquema

```mermaid
erDiagram
  guias ||--o{ passeios : tem
  guias ||--o{ reservas : recebe
  passeios ||--o{ reservas : "é reservado em"
  leads ||--o{ consentimentos : registra
```
