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
5. Escala 0–10 e semana no lugar de mês seguem em #201 e não mudam aqui.
6. **Curva de orçamento por faixas** (#242). Estouro = (custo − orçamento) / orçamento.
   - Cabendo: como no passo 1 (65 a 100).
   - Até 15% acima: de 65 a 55, "passa um pouco". O orçamento do viajante é estimativa.
   - De 15% a 50%: de 55 a 0, mais íngreme. Acima de 50%: 0, "fora do orçamento".
   - Um critério sozinho (peso 3 de cerca de 14) não derruba uma viagem que ninguém paga, então a **nota inteira** é
     multiplicada, de 1 em 35% de estouro até 0,7 em 50% ou mais. A rampa evita degrau e mantém a dominância entre
     critérios. Nada é filtrado.
   - Os números (15%, 35%, 50%, 0,7) são hipóteses. Calibrados só contra os cenários do #240 (o caso "nada cabe" caiu de
     71 para menos de 60) e o relatório do #241.
   - Efeito colateral medido com orçamento de R$ 2.000 nas 384 consultas-base: o nº 1 não cabe em **133** (antes 94), 75
     deles até 15% acima e 58 entre 15% e 35%. É a tolerância funcionando; se for demais, baixar `OVER_TOLERANCE`.
7. **Época em três parcelas** (#243). Época = condição (100/70/40 pelos `bestMonths`, **digitados à mão**) − calendário
   (férias e feriados, #197) − lotação do destino (índice ANAC, #198). A API devolve as três em `season`.
   - Lotação desconta 1 ponto para cada 3 de índice acima do mês médio, até 10. Abaixo da média não soma nada.
   - Só nos destinos marcados `byAir` em `destination_airports.json` (a maioria chega de avião): litoral do Nordeste,
     Noronha e Foz, 11 destinos. Nos outros, lotação é **desconhecida** e não desconta. A lista é julgamento nosso.
   - Risco aceito: conta em parte a alta temporada duas vezes (correlação 0,62 do índice com o calendário).
   - Medido nas 384 consultas-base: o nº 1 muda em 12; 905 de 19.392 notas caem, no máximo 2 pontos; nenhuma sobe.
     Com ±1 dia o nº 1 passa a mudar em 17–19% (antes 15–16%).
   - Falta: condição por tipo de experiência (#129 clima mensal, #130 regras por atividade).
8. **Conforto climático** (#244), com a NASA POWER (ADR 0003). Hipóteses:
   - Chuva = metade volume (mm, curva do passo 3) e metade dias com 5 mm ou mais (100 até 5 dias, 0 a partir de 20).
     5 mm e não 1 mm porque a reanálise gera garoa demais (19,3 dias em média em janeiro com 1 mm).
   - Clima, quando a pessoa pede um: tira 3 pontos por grau de ponto de orvalho acima de 20 °C, até 15 ("abafado").
   - Sem medição, valem as fórmulas antigas (o golden continua igual). Os mm e a temperatura seguem os do catálogo (climatologia da POWER em
     43 destinos; 8 sem referência, ver `docs/sensibilidade-fontes.md`).
   - Medido nas 384 consultas-base: o nº 1 muda em 43 sem pedir clima e em 50 pedindo calor; nenhuma nota varia
     mais de 4 pontos; monotonicidade sem violações. Bombinhas continua liderando "praia em janeiro" (#240 `xfail`).
9. **Clima pedido** (#269, ADR 0008). Com Clima abaixo de 60, a nota inteira é multiplicada por um fator contínuo de
   1 até 0,7 (Clima zero). Sem clima pedido, nada muda. Hipóteses (piso e fator). Medido em 288 consultas-base com
   clima pedido: o nº 1 com o clima oposto, havendo opção que atende e cabe, cai de 29 para 6; o nº 1 muda em 52.

## Consequências

- Todas as notas descem (média 76 → 69 em janeiro). Isso é intencional, mas muda o que o usuário vê; o texto das telas não pode prometer "nota 10".
- O golden deixa de ser escrito pelo motor antigo do web e passa a ser regenerado pelo motor do servidor quando uma regra muda de propósito.
- O motor do web (`lib/tuc/engine.ts`) continua com a regra antiga até a migração da ADR 0004; os dois divergem até lá.

## Referências

- #223, #224, #225, #226, #227, #201
- `docs/adr/0004-um-motor-de-recomendacao.md`
