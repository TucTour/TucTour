# Estabilidade do ranking: linha de base

Gerado por `poetry run python -m app.tools.ranking_sensitivity` em 2026-12-09, motor da `main` (depois do #250 e antes do #251). Muda a nota? Rode de novo e anexe antes e depois na PR.

384 consultas-base, 51 destinos, top 5.

| Passo | Top 5 que se mantém | Nº 1 muda |
|---|---|---|
| orçamento +R$ 200 | 97% | 5% |
| orçamento −R$ 200 | 98% | 6% |
| dias +1 | 93% | 15% |
| dias −1 | 93% | 16% |
| mês seguinte | 77% | 40% |
| mês anterior | 77% | 40% |
| perto ligado | 75% | 53% |

Consultas em que o nº 1 muda em mais passos:

- rio · casal · mês 3 · com tipo: 6 de 7 (orçamento −R$ 200, dias +1, dias −1, mês seguinte, mês anterior, perto ligado)
- rio · amigos · mês 3 · com tipo: 6 de 7 (orçamento −R$ 200, dias +1, dias −1, mês seguinte, mês anterior, perto ligado)
- rio · casal · mês 6 · com tipo: 6 de 7 (orçamento +R$ 200, orçamento −R$ 200, dias +1, dias −1, mês anterior, perto ligado)
- rio · amigos · mês 6 · com tipo: 6 de 7 (orçamento +R$ 200, orçamento −R$ 200, dias +1, dias −1, mês anterior, perto ligado)
- rio · solo · mês 11 · com tipo: 6 de 7 (orçamento +R$ 200, orçamento −R$ 200, dias +1, dias −1, mês anterior, perto ligado)
- poa · familia · mês 2: 6 de 7 (orçamento +R$ 200, dias +1, dias −1, mês seguinte, mês anterior, perto ligado)
- poa · casal · mês 5 · com tipo: 6 de 7 (orçamento +R$ 200, dias +1, dias −1, mês seguinte, mês anterior, perto ligado)
- sao · casal · mês 4 · com tipo: 5 de 7 (dias +1, dias −1, mês seguinte, mês anterior, perto ligado)
- sao · casal · mês 10 · com tipo: 5 de 7 (dias +1, dias −1, mês seguinte, mês anterior, perto ligado)
- rio · casal · mês 1 · com tipo: 5 de 7 (orçamento −R$ 200, dias +1, mês seguinte, mês anterior, perto ligado)

Violações de monotonicidade: 0
