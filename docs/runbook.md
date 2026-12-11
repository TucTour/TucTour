# Runbook da API

A API roda na Vercel (projeto `tuctour-api`, Root Directory `api`). Domínio próprio e painel de erros dependem de contas (#18, #44).

## Subir e reiniciar

```sh
cd api
docker compose up --build        # local: api + Postgres + Redis
docker compose restart api
poetry run alembic upgrade head  # sempre antes de subir uma versão com migração nova
```

## Ver logs

Uma linha JSON por evento, no stderr. `docker compose logs -f api`.

Cada resposta traz o cabeçalho `X-Request-ID`, e o corpo de um erro 500 repete o mesmo valor. Para achar o que
aconteceu, filtre os logs por `"request_id": "<valor>"`. Exceções aparecem só com tipo e pilha, sem a mensagem,
para não vazar nome ou WhatsApp.

## Erros (Sentry)

Definir `SENTRY_DSN` e `ENVIRONMENT` (`staging`, `production`). Sem DSN nada é enviado. O corpo da requisição,
as variáveis locais e a mensagem da exceção são removidos antes do envio (`app/core/errors.py`).

## Restaurar backup

Backup diário e restauração testada são a #81 e ainda não existem. Não há procedimento validado.

## Variáveis

Ver `api/.env.example`. Em produção: `DATABASE_URL`, `CORS_ORIGINS`, `REDIS_URL`, `TRUSTED_PROXY_HOPS`.
No `web/`: `API_URL` aponta para a API (lida no build).

## Deploy

A hospedagem é a Vercel (`tuctour-api`). Falta decidir o domínio `api.tuctour.com.br` e o deploy automático da `main` para staging; registrar num ADR quando decidir.

## Migração 0008 (destinos no banco)

Os destinos passam a ser lidos da tabela `destination`. Ordem em produção: exportar o banco, rodar
`alembic upgrade head` e **só depois** publicar a API nova; sem a tabela, as rotas de destinos respondem 503.
Depois disso, editar `app/data/destinations.json` não muda mais o site.
