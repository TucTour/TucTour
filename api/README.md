# TucTour API

FastAPI backend. Python 3.12, Poetry 2.

```sh
poetry install
poetry run uvicorn app.main:app --reload   # http://localhost:8000/health
poetry run pytest && poetry run ruff check . && poetry run mypy && poetry run lint-imports
docker compose up --build                  # api + Postgres
```

Layout: `app/main.py` (app), `app/routes/` (HTTP), `app/core/` (config and shared code), `app/tests/`.
Env vars: see `.env.example`.

Validation results (REQ-15), on the database:

```sql
SELECT nome, valor, count(*) AS total, count(DISTINCT sessao) AS sessoes
FROM eventos GROUP BY nome, valor ORDER BY nome, valor;
```

Rate limit: set `REDIS_URL` when running more than one process. Behind a proxy, set `TRUSTED_PROXY_HOPS`
to the number of proxies that append `X-Forwarded-For`; never higher, or callers can forge their IP.
The Redis test uses `TEST_REDIS_URL` (default `redis://localhost:6379/15`) and is skipped if unreachable.
