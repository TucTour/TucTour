# Experiência × Perfil: medem a mesma coisa? (#246)

Medido em 2026-12-10 sobre os 51 destinos. Para refazer: `poetry run python -m app.tools.vibe_fit_redundancy` em `api/`.
Análise apenas: a nota não mudou. `vibes` (0–3) e `fit` (1–3) são digitados, sem fonte (#111).

## Correlação tipo × perfil

| tipo × perfil | solo | casal | família | amigos |
|---|---|---|---|---|
| praia | −0,07 | +0,08 | +0,08 | +0,16 |
| natureza | +0,30 | +0,30 | −0,32 | +0,12 |
| serra | −0,19 | +0,29 | +0,08 | −0,41 |
| romance | +0,03 | **+0,62** | −0,37 | −0,38 |
| descanso | −0,51 | +0,11 | +0,31 | −0,49 |
| aventura | +0,32 | −0,09 | −0,23 | +0,48 |
| cultura | +0,38 | −0,05 | −0,07 | +0,01 |
| gastronomia | +0,20 | −0,05 | +0,03 | −0,06 |

Só **romance × casal** é contagem dupla relevante. Correlação negativa não conta duas vezes: os critérios se contrapõem.

## Poder de separação (384 consultas-base do #241)

| Critério | Desvio da nota | Destinos empatados no máximo |
|---|---|---|
| experiência | 45,2 | 57% |
| distância | 32,8 | 2% |
| época | 24,8 | 35% |
| perfil | 19,1 | 50% |
| chuva | 16,5 | 44% |
| orçamento | 4,4 | 3% |
| duração | 0,0 | 100% |

Experiência e perfil separam, mas metade dos destinos empata no topo: a escala de 3 níveis é curta (casal nunca é 1).
Orçamento e duração separam pouco aqui porque a base usa R$ 6.000 e 5 dias, em que quase tudo cabe.

## Efeito simulado (1.728 consultas: nenhum tipo ou cada um dos 8)

| Variante | Consultas | Nº 1 muda | Top 5 que se mantém | Cenários do #240 que passam a falhar |
|---|---|---|---|---|
| sem Perfil | sem tipo | 45% | 74% | 2 (`julho-familia-prefere-campos`, `julho-solo-cidade-antes-de-resort-de-casal`) |
| sem Perfil | com tipo | 29% | 87% | (os mesmos) |
| Perfil só sem tipo pedido | sem tipo | 0% | 100% | 0 |
| Perfil só sem tipo pedido | com tipo | 29% | 87% | 0 |

Em "Perfil só sem tipo pedido", o nº 1 muda em 8/48 consultas de romance em casal, 14/48 de descanso solo e 16/48 de
descanso em família: o efeito não fica restrito ao par redundante.

## Recomendação

**Manter os dois.** Não remover: sem tipo pedido, o Perfil é o que sobra sobre quem viaja, e removê-lo quebra 2 cenários.
Não fundir agora: a sobreposição forte é um par só, e a variante que a corta muda também consultas sem redundância.

Levar para a ADR de arquitetura (#248): "Perfil só sem tipo pedido" como candidata, porque não quebra cenário; e a
revisão dos valores digitados (`fit` de casal sem nenhum 1), que pesa mais que a fórmula.

## Candidatos a critério medido

Todos já aprovados na ADR 0003. Contar lugares **não** é medir a experiência: mede o que foi cadastrado.

| Tipo | Candidato | Licença | O que não mede |
|---|---|---|---|
| praia | OSM `natural=beach` (#116) | ODbL | balneabilidade, qualidade, acesso |
| natureza, aventura | CNUC, unidades de conservação (#118) | CC BY | se há visitação; trilhas fora de unidade |
| serra | OSM `natural=peak` (#116) | ODbL | clima frio, o que as pessoas querem dizer com "serra" |
| cultura | OSM `tourism=museum`, `historic=*` (#116); Wikidata (#119) | ODbL; CC0 | porte e interesse do acervo |
| gastronomia | OSM `amenity=restaurant` (#116); prestadores MTur (#120) | ODbL; ODbL na maioria dos arquivos | qualidade; cidade grande ganha sempre |
| romance, descanso | nenhum candidato direto | | são julgamento: continuam curadoria declarada |
| perfil | nenhum candidato direto | | idem; derivar do grupo exige dado por faixa etária (#229) |

Contagem bruta favorece município grande; qualquer uso precisa de normalização e de teste contra o #240.
