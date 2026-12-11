# 0008. Manter a média ponderada em vez de três subnotas

- Status: aceita (2026-12-11; item 3 em #269)
- Data: 2026-12-10

## Contexto

A nota é uma média ponderada, e média compensa: um critério muito ruim pode sumir atrás dos outros (#248). A pergunta
é se a nota deve virar três subnotas (viabilidade, compatibilidade, condições temporais) ou ganhar um mecanismo contra
isso.

Medido com um protótipo descartável sobre os 51 destinos (`main` em `a9c9285`), nas 384 consultas-base do #241, com o
clima pedido alternado entre qualquer, calor, ameno e frio.

### Onde a média esconde hoje

| Critério abaixo de 40 no nº 1 | Consultas |
|---|---|
| Clima (quando pedido) | 22% |
| Época | 7% |
| Chuva | 1% |
| Orçamento, experiência | 0% |

O orçamento já não se esconde (multiplicador da ADR 0006, passo 6). O clima, sim: em **45 de 288** consultas com clima
pedido (16%) o nº 1 tem Clima abaixo de 40 **havendo** destino com Clima ≥ 70 que cabe no orçamento (mediana de 17
pontos atrás). Em outras 16 não havia opção.

### Candidatos

| Candidato | Ignora o clima pedido | Cenários do #240 que quebram (de 22) | `xfail` resolvido | Nº 1 muda vs hoje | Nº 1 muda com ±1 dia | Janeiro: média / máx |
|---|---|---|---|---|---|---|
| A. média atual | 16% | 0 | não | 0% | 18% | 67 / 79 |
| B. fator se um crítico < 40 | 10% | 0 | não | 11% | 16% | 64 / 79 |
| B. fator se um crítico < 60 | 6% | 0 | não | 16% | 13% | 62 / 77 |
| C. geométrica das 3 dimensões | 16% | 0 | não | 15% | 14% | 64 / 78 |
| C. harmônica das 3 dimensões | 16% | 1 | não | 18% | 15% | 60 / 78 |
| D. teto na pior dimensão + 20 | 16% | 1 | não | 14% | 15% | 60 / 79 |
| D. teto na pior dimensão + 30 | 16% | 0 | não | 4% | 17% | 64 / 79 |
| E. peso do clima × 2 | 12% | 0 | não | 20% | 18% | 67 / 79 |
| F. fator só no clima (< 60, até 0,7) | 6% | 0 | não | 15% | 18% | 67 / 79 |

Nenhum quebrou monotonicidade. B usa piso sobre orçamento, experiência, chuva, clima e época, com fator até 0,8. F foi
desenhado depois de ver os números acima, então precisa de cenário próprio antes de ser adotado.

## Decisão

1. **Manter a média ponderada** e não dividir a nota em três. As formas por dimensão (C, D) não reduzem o clima
   ignorado, porque dentro de "condições" a época e a chuva compensam o clima.
2. **Nenhum candidato resolve o `xfail`** de chuva (Bombinhas lidera "praia em janeiro" com 196 mm). Pela regra da
   #248, isso basta para não trocar de mecanismo. O caso pede aviso na tela, não outra média.
3. **Único critério crítico com dado que o justifique: clima, quando pedido**, com piso 60. Tratar em issue separada
   (candidato F), com cenário no #240 que hoje falhe, golden e relatório do #241.
4. Não mostrar três subnotas agora: a explicação já lista cada critério.

Nenhum filtro remove destino da lista em nenhum candidato.

## Consequências

- A nota não muda com esta ADR.
- Até o item 3, quem pede frio ou ameno pode ver em 1º um destino quente.
- Rever quando as entradas tiverem fonte: `vibes`, `fit` e `bestMonths` ainda pesam mais que a fórmula (#246, #247).
