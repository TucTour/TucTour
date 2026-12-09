# TucTour (TucTour)

**Viajômetro**: descoberta de destinos no modelo híbrido (páginas comuns para decidir, páginas imersivas para sentir o destino, e o Tuc como atalho opcional). Telas e requisitos: [`.claude/specs/hybrid-frontend/spec.md`](.claude/specs/hybrid-frontend/spec.md). Regras de negócio anteriores: [`.claude/specs/tuctour-v1/spec.md`](.claude/specs/tuctour-v1/spec.md).

## O que já faz

- Ranking de destinos por mês, orçamento, estilo e origem, com o motivo de cada posição, e comparação de até 3.
- Página de cidade com visita por experiências e planejamento (quando ir, quanto custa).
- Passeios perto de você, com lugares do OpenStreetMap servidos pela API (`api/`).
- Privacidade, termos, sitemap e robots.

## Como rodar

```bash
cd web
npm ci
cp .env.example .env.local   # preencha o que for usar
npm run dev                  # http://localhost:3000
```

Node 22. `npm run dev:antigravity` sobe na porta 3001.

### Variáveis de ambiente

Todas listadas e comentadas em [`web/.env.example`](web/.env.example). As `NEXT_PUBLIC_*` vão para o navegador; `API_URL` é só de servidor.

## Testes

```bash
npm run check   # lint + typecheck + vitest
npm run e2e     # Playwright (telas publicadas e fluxos principais)
```

CI (`.github/workflows/ci.yml`) roda o mesmo gate, o build e o e2e em cada PR. Hook local: `pre-commit install`.

## Como funciona

Next.js (App Router) + TypeScript + Tailwind. Telas em `web/src/components/hybrid/`, motores puros em `web/src/lib/tuc/` e `web/src/lib/immersive/`, dados de exemplo em `web/src/data/`. A API FastAPI fica em `api/`.

## Limites conhecidos

- 51 destinos na API (`api/app/data/destinations.json`); 43 revisados, os 8 mais antigos ainda com aviso de não revisado. Custos e notas por perfil são estimativas. Visita imersiva em 5 (`api/app/data/worlds.json`).
