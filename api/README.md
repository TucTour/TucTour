# TucTour API

FastAPI backend. Python 3.12, Poetry 2.

```sh
poetry install
poetry run uvicorn app.main:app --reload   # http://localhost:8000/health
poetry run pytest && poetry run ruff check . && poetry run mypy && poetry run lint-imports
docker compose up --build                  # api + Postgres
```

Layout: `app/main.py` (app), `app/routes/` (HTTP only, no database driver), `app/services/` (business rules and database access), `app/core/` (config, logging, auth, rate limit and other infrastructure), `app/recommend/` (pure ranking, weights documented in `ranking.py`), `app/tests/`.
Env vars: see `.env.example`.

Validation results (REQ-15), on the database:

```sql
SELECT nome, valor, count(*) AS total, count(DISTINCT sessao) AS sessoes
FROM eventos GROUP BY nome, valor ORDER BY nome, valor;
```

Rate limit: set `REDIS_URL` when running more than one process. Behind a proxy, set `TRUSTED_PROXY_HOPS`
to the number of proxies that append `X-Forwarded-For`; never higher, or callers can forge their IP.
The Redis test uses `TEST_REDIS_URL` (default `redis://localhost:6379/15`) and is skipped if unreachable.

## Guide login

1. In Supabase Auth enable e-mail and Google, and turn off public sign-up (guides are invited).
2. Invite the guide, then set the role in `app_metadata` (users cannot edit it):
   `update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"guia"}' where email = '...';`
3. The web signs in with Supabase and sends `Authorization: Bearer <access_token>`.
4. The API validates signature, expiry, audience and issuer (`app/core/auth.py`). No token: 401.
   No role, or another guide's data: 403. Protect a route with `Depends(require_role("guia"))`.

Env: `SUPABASE_URL` (asymmetric keys, via JWKS) or `SUPABASE_JWT_SECRET` (legacy HS256).

## Admin login

The site's `/admin` signs in with e-mail and password; every `/admin/*` route here requires the `admin` role.
To create an admin, in the Supabase dashboard (public sign-up off):

1. Authentication > Users > Invite user (or "Add user" with a password).
2. SQL editor: `update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin","name":"Nome"}' where email = '...';`
   (`name` is shown publicly as "Revisado por" on what this admin publishes; without it, "Equipe TucTour").
3. Sign in at `/admin` (the role goes into the token at sign-in, so sign in again after changing it).

The site needs `SUPABASE_URL` and `SUPABASE_ANON_KEY`; the API needs `SUPABASE_URL`. Password changes are done in
the Supabase dashboard.

Migrations need PostGIS (`postgis/postgis` image locally; on Supabase it is installed in the `extensions` schema).

## Imports

`poetry run python -m app.ingest <source>` imports one source into `place` (see `app/ingest/runner.py`).
Sources: `ibge` (municipalities) and `osm <extract.osm.pbf>` (attractions of the pilot state; run `ibge`
first; get the extract from https://download.geofabrik.de/south-america/brazil/). A run is idempotent, marks records that disappeared and logs its outcome in `ingest_run`.

## Curation

Imported places start unpublished. `poetry run python -m app.ingest.curate check` flags problems, links
duplicates and scores confidence (rules in `app/ingest/curate.py`); `review` lists what needs a person;
`same`/`different <id> <id>`, `hold <id> <reason>` and `release <id>` record the answers, which survive
reimports; `publish` puts everything without a problem on the site. `/admin/lugares` does the same in the browser, plus
media credits. Source data is never edited here
(ADR 0003): fix OpenStreetMap errors in OpenStreetMap.
