# 0004. Um só motor de recomendação, no servidor

- Status: proposta
- Data: 2026-12-04

## Contexto

Há três lógicas de recomendação no `web/`:

| Motor | Onde | Forma |
|---|---|---|
| Tuc (descoberta) | `web/src/lib/tuc/engine.ts` | 8 destinos de exemplo, critérios ponderados com explicação |
| Viajômetro | `web/src/lib/viajometro/daily-score-engine.ts` e `computePersonalizedScore` | 18 cidades, constantes sem justificativa, nota presa entre 35 e 99 |
| Planejador | `web/src/lib/planejador-inteligente-db.ts` e correlatos | base em TypeScript no navegador |

Nenhum trabalha com atrações individuais com coordenada.

## Decisão

| Motor | Destino | Quando |
|---|---|---|
| Novo, `api/app/recommend/` | criar, a partir da forma explicável do Tuc | #123 |
| Tuc | migrar para o novo | depois da paridade na região piloto (#133) |
| Viajômetro | manter congelado: só correção de erro | rever depois do piloto |
| Planejador | manter congelado; mover os dados para a API segue na #17 | depois da #44 |

Nenhum motor é apagado antes de o novo cobrir o que a tela usa.

## Consequências

- Durante o piloto convivem quatro lógicas. O custo é aceito para não quebrar telas publicadas.
- O novo motor depende de API publicada (#44) e de Postgres com PostGIS (#113).
- Refatorações do motor antigo (#24) perdem prioridade e devem ser reavaliadas.

## Referências

- `.claude/specs/experience-engine/spec.md`
- `.claude/specs/viajometro-concierge/spec.md`
