# TucTour (TucTour)

## Contexto no Obsidian

Hub ainda não criado no vault E_Mind (nome a definir). Até lá, a fonte de contexto é `docs/CONTEXTO_PROJETO.md` e `.claude/specs/tuctour-v1/spec.md`.

Ver `README.md` na raiz para stack e setup local. Regras para agentes (Cursor, Antigravity, Claude): `AGENTS.md` e `.cursorrules`.

## Fluxo Git

- Nada direto em `main`: uma branch por issue, `tipo/<n>-descricao` (ex.: `feat/12-duelo-de-destinos`).
- Commits e título de PR em Conventional Commits (`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`), no imperativo e em inglês. Um assunto por commit.
- PR segue `.github/pull_request_template.md`, com `Closes #N`; merge por *Squash and merge* (o título vira o commit).
- Issues usam os modelos de `.github/ISSUE_TEMPLATE/` (Feature/Bug), sempre com critério de pronto.
- Repo fora da Qiron: `gh pr create ... --assignee LorenzoMarty`, sem reviewer.

## Comandos

Gate de verificação (o mesmo do CI, `.github/workflows/ci.yml`):

```bash
cd web
npm ci
npm run check    # eslint . && tsc --noEmit && vitest run
npm run build
npm run e2e      # Playwright smoke (build + next start na porta 3100)
# jornada lead -> PDF precisa da API + Postgres no ar: E2E_API=1 API_URL=http://localhost:8000 npm run e2e
```

Instalar o hook uma vez por clone: `pre-commit install` (config em `.pre-commit-config.yaml`).

## Estrutura

- `web/` frontend Next.js: `web/src/app` rotas (App Router), `web/src/components`, `web/src/lib` (motores puros, com testes em `__tests__/`), `web/src/data` (destinos de exemplo e cenas), `web/public`, `web/e2e`.
- `api/` backend FastAPI (Poetry, Python 3.12): `app/main.py`, `app/routes/` (HTTP), `app/services/` (regra de negócio e banco), `app/core/` (infraestrutura), `app/tests/`. Gate (CI job `api` + hook `api-check`), rodar em `api/`: `poetry check --lock && poetry run ruff check . && poetry run mypy && poetry run lint-imports && poetry run pytest` (ver `api/README.md`).
- `.claude/specs/tuctour-v1/spec.md` regras de negócio (antigo `SPEC.md`). `docs/` documentos e ADRs (`docs/adr/`).
- `web/config/` configs do Vitest e do Playwright (rodar via `npm test` / `npm run e2e`). `supabase/schema.sql` schema do banco. `web/scripts/` utilitário de worktree paralelo.
- `.cursor/`, `.agents/`, `.impeccable/`, `.vscode/` mantidos para o fluxo do Matheus (Cursor/Antigravity); não duplicar regras aqui.

## Skills e automação

Plugins do marketplace [`lorenzo-skills`](https://github.com/LorenzoMarty/skills), ativados em `.claude/settings.json`.

- Tarefa não trivial começa por `workflow:start`: `grill-me` → `write-spec` → `to-tickets` → `implement` → `verify`.
- Specs em `.claude/specs/<slug>/spec.md`.
- Pronto = gate de verificação verde + smoke do fluxo afetado no navegador.
