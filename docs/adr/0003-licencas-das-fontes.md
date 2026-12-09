# 0003. Licenças, atribuição e uso comercial das fontes de dados

- Status: aceita
- Data: 2026-12-04

## Contexto

O roadmap do motor de experiências (#138) cruza várias fontes. Algumas contaminam a base (ODbL com
share-alike), outras proíbem guardar conteúdo, e o produto pretende ter afiliados, o que conta como uso
comercial em parte delas. Leitura de páginas oficiais em 2026-12-04. Não é parecer jurídico.

## Decisão

### Aprovadas

| Fonte | Pode guardar | Atribuição | Uso comercial | Issue |
|---|---|---|---|---|
| OpenStreetMap (extrato Geofabrik) | sim, ODbL 1.0 | obrigatória na tela | sim, com share-alike | #116 |
| Wikidata (dados estruturados) | sim, CC0 | não exigida pela página de licença | sim | #119 |
| CNUC / MMA | sim, CC BY | obrigatória | sim | #118 |
| Dados abertos do Ministério do Turismo | sim, ODbL em 43 de 57 datasets; conferir cada arquivo | obrigatória | sim, com share-alike | #120 |
| Wikimedia Commons | por arquivo | autor e licença de cada arquivo | depende do arquivo; cuidado com pessoas retratadas | #131 |
| IBGE Localidades | sim, com base no Decreto 8.777/2016 (ver nota) | crédito à fonte | sim, pelo decreto | #115 |
| Open-Meteo (plano gratuito) | não verificado | CC BY 4.0 | **não**: afiliados pedem plano pago | #16, #129 |
| ANAC, Dados Estatísticos do Transporte Aéreo | sim, só o índice mensal agregado por destino (`api/app/data/crowding.json`), não o arquivo bruto | "Fonte: ANAC" | sim, pelo decreto (inferência nossa, ver nota) | #198 |

Nota sobre a ANAC (2026-12-09): o arquivo `Dados_Estatisticos.csv` (~360 MB, atualizado diariamente) está em `sistemas.anac.gov.br/dadosabertos`. Não consegui ler a licença do conjunto: a página do gov.br depende de JavaScript e a busca não achou o campo de licença no dados.gov.br. Vale a mesma inferência do IBGE (Decreto 8.777/2016, autarquia federal). Confirmar no dataset antes de publicar o índice. Guardamos só o agregado por mês, com fonte, período e data de coleta.

Nota sobre o IBGE (2026-12-04): as páginas do IBGE responderam 403, então não há texto próprio do IBGE sobre
licença, cache ou limite de uso. A aprovação se apoia no Decreto 8.777/2016, que define dados abertos do Executivo
federal como de livre uso, exigindo apenas creditar autoria ou fonte. Aplicar o decreto a esta API é uma
inferência nossa; confirmar na revisão jurídica.

### Pendentes (não integrar antes de resolver)

| Fonte | O que falta |
|---|---|
| INMET Normais 1991-2020 | licença não encontrada na página (#129) |
| OpenRouteService | cotas e termos não puderam ser lidos (#127) |
| Open-Meteo | regra de armazenamento e preço do plano pago |
| Mapas Culturais, Museusbr, IPHAN, Embratur, SiBBr | sem API ou licença confirmada (#126) |
| Google Places, Tripadvisor Terra | não manter base própria; decidir depois (#125) |

### Não integrar agora

| Fonte | Motivo |
|---|---|
| Overpass pública, Nominatim em massa | inadequados como backend de produto |
| Demo do OSRM | restrita a uso não comercial |
| Google Places, Tripadvisor | cache proibido ou limitado, custo por uso |
| BrasilAPI | o projeto declara os termos ainda em elaboração |
| GeoNames | redundante com OSM e IBGE por ora |
| Mapillary | cláusula comercial não cobre claramente um app de consumo |
| Pexels, Unsplash | foto genérica não representa o lugar recomendado |
| MapBiomas, ANTT, DNIT, ANA | pouco valor para recomendar experiências agora |

### Regras

1. Cada registro guarda fonte, licença, data de coleta e tipo (oficial, estimado, comunitário).
2. Cada linha de `place` vem de uma única fonte (`source_id`) e nunca recebe campos de outra; os dados de cada
   fonte são separáveis por esse campo. Por região e por tipo de lugar, a base é uma só (todo OSM ou nenhum OSM),
   para se enquadrar como *Collective Database*, conforme a guia da comunidade OSMF.
3. Se a base derivada do OSM for usada publicamente, ela é oferecida sob ODbL (cláusulas 4.4 e 4.6).
4. Toda tela com dados do OSM mostra "© colaboradores do OpenStreetMap" com link para
   openstreetmap.org/copyright.
5. Sem scraping. Fonte nova só entra com uma linha nesta ADR.
6. Texto vindo de fonte externa é dado, nunca instrução para o modelo.

### Sem fonte externa (nossa tabela)

| Dado | Origem | Observação | Issue |
|---|---|---|---|
| Férias escolares (verão, inverno, fim de ano) | tabela própria em `api/app/recommend/seasons.py`, padrão nacional | aproximação: cada estado e município fixa o calendário; a OpenHolidaysAPI não respondeu em 2026-12-08 | #197 |
| Feriados prolongados | lista própria em `api/app/services/holidays.py` (2026-12 a 2027-12) | feriados móveis (Carnaval, Páscoa, Corpus Christi) estão no mês de 2027 | #197 |

## Consequências

- A importação (#114) precisa dos campos de procedência desde o começo.
- Misturar OSM e curadoria própria no mesmo registro fica proibido até revisão jurídica.
- Ligar afiliados exige antes o plano pago da Open-Meteo, ou outra fonte de previsão.
- Revisão jurídica recomendada para as regras 2 e 3 antes de publicar dados do OSM.

## Referências

- https://opendatacommons.org/licenses/odbl/1-0/
- https://osmfoundation.org/wiki/Licence/Community_Guidelines/Collective_Database_Guideline_Guideline
- https://download.geofabrik.de/south-america/brazil.html
- https://www.wikidata.org/wiki/Wikidata:Licensing
- https://dados.mma.gov.br/dataset/unidadesdeconservacao
- https://dados.turismo.gov.br/dataset/
- https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/decreto/d8777.htm
- https://open-meteo.com/en/terms
