# Quanto a nota depende de dado fraco (#247)

Medido em 2026-12-10 sobre os 51 destinos. Para refazer: `poetry run python -m app.tools.input_sensitivity` em `api/`.
Análise apenas: a nota não mudou.

Método: cada entrada é movida para cima ou para baixo, ao acaso por destino, no erro assumido (5 sementes), e o top 5
é comparado com o de hoje em 192 consultas (4 origens × 12 meses × 4 perfis, alternando orçamento de R$ 2.000 a
R$ 6.000, tipo e clima pedidos). **Todos os erros assumidos são hipóteses**, não medições.

## Por critério

| Critério (peso) | Entrada | Origem | Tipo | Erro assumido | Nº 1 muda | Top 5 que se mantém |
|---|---|---|---|---|---|---|
| Experiência (4) | `vibes` | curadoria | digitado, sem fonte | ±1 nível | 57% | 65% |
| Perfil (1,5) | `fit` | curadoria | digitado, sem fonte | ±1 nível | 43% | 82% |
| Época (2) | `bestMonths` | curadoria | digitado, sem fonte | ±1 mês | 31% | 86% |
| Época (2) | calendário (`SCHOOL_POINTS`) | código | hipótese | 10 ou 20 | 2% | 99% |
| Época (2) | `crowding` | ANAC (#198), licença do dataset a confirmar | oficial | ±20% | 2% | 100% |
| Clima (2) | `temps` | NASA POWER em 43; 8 sem referência | modelo / desconhecido | ±2 °C | 26% | 88% |
| Clima (2) | `dew_point` | NASA POWER 2016–2025 | modelo | ±1 °C | 2% | 99% |
| Chuva (1,5) | `rain` | NASA POWER em 43; 8 sem referência | modelo / desconhecido | ±30% | 9% | 95% |
| Chuva (1,5) | `rain_days` | NASA POWER 2016–2025 | modelo | ±3 dias | 11% | 95% |
| Orçamento (3) | `daily` | estimativa de custo | estimado | ±15% | 22% | 90% |
| Orçamento (3) | transporte (`trip_cost`) | fórmula própria | hipótese | ±15% | 5% | 97% |
| Orçamento (3) | `CHILD_SHARE` (só com crianças) | código | hipótese | 0,4 ou 0,8 | 10% | 93% |
| Duração (1) | `minDays` | curadoria | digitado, sem fonte | ±1 dia | 0% | 100% |
| Distância (2,5) | `lat`/`lng` | catálogo | sem referência na auditoria | não medido | | |

## O que mais muda o top 5, em ordem

1. `vibes` 2. `fit` 3. `bestMonths` 4. `temps` 5. `daily` 6. `CHILD_SHARE` 7. `rain` e `rain_days`
8. transporte 9. `dew_point`, calendário, lotação 10. `minDays`

## Temperatura e chuva dos 8 sem referência

Bonito, Florianópolis, Foz, Gramado, Milagres, Tiradentes, Urubici e Chapada dos Veadeiros diferem da climatologia de
`climate.json` em 0,3 a 2,1 °C e 28 a 61 mm por mês, em média. Trocar os 8 pelos valores da POWER muda o nº 1 em 9%
das consultas (97% do top 5 se mantém). É a correção mais barata: o dado já está no repositório.

## O que fazer primeiro

- **Barato:** usar `climate.json` nos 8 destinos sem referência, com a referência e o período.
- **Mais impacto:** dar critério verificável a `vibes` e `bestMonths` (#130, #243; candidatos em
  `docs/experiencia-perfil.md`). `fit` pesa, mas não tem candidato de dado: depende da decisão do #248.
- **Não vale agora:** refinar lotação, calendário e `minDays`.

## Limites

- Erros independentes por destino. Um viés comum a todos mexeria menos na ordem.
- `vibes` é movido nos 8 tipos de uma vez (inclusive de 0 para 1): é o cenário mais pessimista da tabela, e os erros
  assumidos não são comparáveis entre si.
- Pouca sensibilidade não quer dizer dado certo, só que o erro desse tamanho quase não troca posições.
