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
