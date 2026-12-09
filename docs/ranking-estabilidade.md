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

## Orçamento apertado (R$ 2.000), antes e depois da curva por faixas (#242)

A tabela acima usa R$ 6.000, em que quase tudo cabe, e não mudou com o #242. Mesma grade com R$ 2.000:

| Passo | Top 5 mantido (antes → depois) | Nº 1 muda (antes → depois) |
|---|---|---|
| orçamento +R$ 200 | 88% → 92% | 16% → 9% |
| orçamento −R$ 200 | 89% → 88% | 25% → 15% |
| dias +1 | 83% → 80% | 38% → 30% |
| dias −1 | 79% → 88% | 29% → 18% |
| mês seguinte / anterior | 88% → 85% | 24% → 30% |
| perto ligado | 82% → 81% | 27% → 35% |

Violações de monotonicidade: 0. O nº 1 não cabe em 133 de 384 consultas (antes 94), sempre até 35% acima.

## Por que o nº 1 muda com ±1 dia (investigado em 2026-12-09)

Não há degrau nas curvas: o topo é apertado. Nas 384 consultas-base, o 1º e o 2º têm a mesma nota em 99 e diferem em
no máximo 1 ponto em 260. Das 116 trocas com ±1 dia (em 768 comparações), 112 partem de uma vantagem de 0 ou 1 ponto, e
em 69 o novo líder empata em nota e vence pelo desempate de custo. O critério que mais empurra é Orçamento (92 trocas;
mudar os dias muda o custo de cada destino num ritmo diferente), depois Época (20, causa não investigada) e Duração (4).

Testado e não aplicado: ordenar pela nota sem arredondar.

| | Nota inteira (atual) | Sem arredondar |
|---|---|---|
| ±1 dia | 15,1% | 6,5% |
| ±R$ 200 | 5,5% | 8,3% |

Melhora um lado e piora o outro, então o motor não mudou. Medida feita com um script descartável sobre a mesma grade;
os percentuais da tabela principal acima são por sentido e batem com estes.
