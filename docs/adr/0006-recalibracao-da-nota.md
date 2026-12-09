# 0006. Recalibração da nota dos destinos

- Status: aceita (Lorenzo e Matheus, 2026-12-09; #223)
- Data: 2026-12-09

## Contexto

Medição com o motor real (`api/app/recommend/destinations.py`, 51 destinos, origem Porto Alegre, 4 dias, casal, janeiro, orçamento R$ 3.000, sem filtros):

- A nota é a média ponderada de 7 critérios de 0 a 100; a soma dos pesos no padrão é 8.
- Orçamento (peso 3) valia 100 para qualquer destino que coubesse: 35 de 51 tiravam 100. Um destino de R$ 1.311 e um de R$ 2.900 empatavam.
- Distância (peso 0,5, 6% do total) é grátis até 300 km: Penha (442 km) e Urubici (275 km) diferem 0,6 ponto na nota final.
- Chuva não é critério. Só tira 20 pontos de Época, e só acima de 200 mm (20 de 51 destinos passam disso em janeiro; 196 mm não pesa nada).
- Clima e Experiência têm peso 0 sem filtro, então a nota é feita só de critérios que tendem a 100.
- Resultado: média 76 e máximo 100 em janeiro; 7 destinos com 90 ou mais; o #1 de cada mês tira 96–100 nos 12 meses.

| Cenário (padrão, sem filtro) | Antes (#224 não aplicado) | Depois do #224 |
|---|---|---|
| Janeiro: média / máximo / destinos ≥ 90 | 76 / 100 / 7 | 69 / 92 / 1 |
| Janeiro: Penha, Urubici, Bombinhas | 93, 85, 100 | 85, 79, 92 |
| #1 do mês nos 12 meses | 96–100 | 85–94 |

## Decisão

Aplicar em ordem, cada passo com o golden regenerado e a simulação em lote (12 meses × 4 perfis) anexada à PR:

1. **Custo contínuo no Orçamento** (#224, feito): cabendo, 65 + 35 × (1 − custo/orçamento); estourando, a curva antiga (65 − 200 × estouro). Contínua em 65 no limite.
2. **Distância** (#225, feito): `100 − km/12` sem faixa grátis; peso 2,5 (6 com "perto"). 442 km contra 275 km separam 3,5 pontos.
3. **Chuva** (#226, feito): critério próprio (peso 1,5), 100 até 100 mm e 0 a partir de 300 mm, linear; Época perde o desconto de 20 pontos acima de 200 mm.
4. **Normalização por candidato** (#227): **descartada**. Medido em 4.032 consultas após os passos 1–3: 9% têm mais de 3 destinos com 9 ou mais, quase sempre origem perto, orçamento folgado e mês bom. Min-max faria o nº 1 valer sempre 9,5 e não muda a ordem.
5. **Teto da nota:** não há teto artificial. O nº 1 de cada mês fica entre 85 e 94 (de 100) e isso é aceito.
6. Escala e período foram decididos na ADR 0007.

## Consequências

- Todas as notas descem (média 76 → 69 em janeiro). Isso é intencional, mas muda o que o usuário vê; o texto das telas não pode prometer "nota 10".
- O golden deixa de ser escrito pelo motor antigo do web e passa a ser regenerado pelo motor do servidor quando uma regra muda de propósito.
- O motor do web (`lib/tuc/engine.ts`) continua com a regra antiga até a migração da ADR 0004; os dois divergem até lá.

## Referências

- #223, #224, #225, #226, #227, #201
- `docs/adr/0004-um-motor-de-recomendacao.md`
