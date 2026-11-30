# TucTour (TucTour)

Plataforma que conecta turistas a guias credenciados no Cadastur, com roteiros privativos, preço transparente e o **Viajômetro**: um comparador que cruza clima, marés, feriados e orçamento para sugerir a melhor data de viagem entre 18 cidades. Regras de negócio: [`.claude/specs/tuctour-v1/spec.md`](.claude/specs/tuctour-v1/spec.md). Contexto para agentes: [`docs/CONTEXTO_PROJETO.md`](docs/CONTEXTO_PROJETO.md).

## O que já faz

- Viajômetro: nota diária por cinco pilares (clima, fenômenos, bolso, logística, perfil), pódio ouro/prata/bronze, comparação 1x1 de destinos, roteiro em PDF.
- Páginas de cidade e guia, planejador, reserva e área do guia (dados demo).
- Páginas `/conheca-o-tuc`, `/privacidade` e `/termos`, sitemap, robots e Open Graph.

## Como rodar

```bash
cd web
npm ci
cp .env.example .env.local   # preencha o que for usar
npm run dev                  # http://localhost:3000
```

Node 22. `npm run dev:antigravity` sobe na porta 3001.

### Variáveis de ambiente

Todas listadas e comentadas em [`web/.env.example`](web/.env.example). As `NEXT_PUBLIC_*` vão para o navegador; `SUPABASE_SERVICE_ROLE_KEY` é só de servidor.

## Testes

```bash
npm run check   # lint + typecheck + vitest
npm run e2e     # Playwright (smoke das rotas principais)
```

CI (`.github/workflows/ci.yml`) roda o mesmo gate, o build e o e2e em cada PR. Hook local: `pre-commit install`.

## Como funciona

Next.js (App Router) + TypeScript + Tailwind. Os motores do Viajômetro são funções puras em `web/src/lib/viajometro/` (testáveis sem navegador); os dados das cidades ficam em `web/src/data/`. Leads vão para o Supabase (`supabase/schema.sql`).

## Limites conhecidos

- Cobertura de testes inicial: só o motor de nota diária e o smoke e2e.
- Guias, preços e vídeos de demonstração são dados de exemplo.
- Deploy ainda não configurado neste repositório (sem `vercel.json`).
