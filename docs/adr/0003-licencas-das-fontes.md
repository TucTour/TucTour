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
| ANAC tarifas aéreas domésticas | candidata a preço sazonal de voo (#200); falta ler as colunas e a licença do conjunto |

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
| Amadeus | portal self-service fechado em 17/07/2026; só contrato Enterprise |
| Skyscanner, Kayak, Kiwi Tequila, Duffel, Booking Demand API | exigem contrato, convite ou volume mínimo de usuários que não temos; cache incerto ou proibido |
| Travelpayouts / Aviasales Data API | preço em cache de 2 a 7 dias, serve para "preço agora" e não para sazonalidade; termos de armazenamento não lidos |
| Inside Airbnb | CC BY 4.0, mas só cobre cidades que ele publica e mede anúncio, não o que se paga; hipótese a testar se algum destino pesar |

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

### Preço sazonal de voo e hospedagem (#200, verificado em 2026-12-09)

Decisão proposta, pendente de confirmação de Lorenzo e Matheus:

- **Voo: ANAC.** Microdados de tarifas domésticas vendidas (origem, destino, mês, desde 2002, cerca de 2,5 milhões de
  tarifas por mês, só tarifa de balcão para adulto). Única fonte aberta que dá variação mensal por rota. Mesmo padrão do
  índice de lotação (agregar offline, guardar só o resultado com fonte e data).
- **Hospedagem: nenhuma por enquanto.** Sem fonte aberta que cubra os destinos.
- **Preço ao vivo: fora da Fase 2.**

Pendências antes de integrar a ANAC:

1. **Colunas lidas (2026-12-09, arquivo baixado à mão de `sas.anac.gov.br`; o site bloqueia script).** Um CSV por mês,
   com `ano; mês; empresa (ICAO); aeroporto de origem (ICAO); aeroporto de destino (ICAO); tarifa; assentos`. Cada linha
   é uma tarifa com o número de assentos vendidos a ela, então dá para tirar média ponderada. Janeiro a outubro de 2026,
   8,3 milhões de linhas, 17 dos nossos destinos com aeroporto em até 60 km. Ligar a destino funciona pelo mesmo mapa do
   #198 (`destination_airports.json`).
2. **Limite que muda o uso: não há data de viagem.** O mês é o da referência do registro (pela descrição oficial, tarifas
   comercializadas no mês), não o mês do voo. O índice mede quando o preço está caro para comprar, não quanto custa viajar
   em julho. Os dados mostram isso: de São Paulo a Florianópolis, janeiro sai 58 e abril 137 (média de jan a out = 100).
   Serve para "melhor mês para comprar", não direto para "preço por mês de viagem" (o que a #200 pede).
3. **Amostra por rota:** de São Paulo é grande (mín. 7 a 55 mil assentos por mês nos grandes destinos); de BH e do Rio cai
   para centenas em Caldas Novas, Noronha, Chapada e Búzios, onde o índice não presta.
4. Licença: a página de dados abertos de tarifas declara o conteúdo do site sob CC BY-ND 3.0 (sem derivações). Não está
   claro se isso vale para o dado nem se um agregado conta como derivação. Confirmar antes de publicar.
5. A Consulta Pública 03/2025 propõe mudar o registro de tarifas; não sei se já vale.

Fontes comerciais (Amadeus, Skyscanner, Kayak, Kiwi, Duffel, Booking) e seus termos foram lidos só em guias de terceiros e
em páginas de suporte, não nos contratos; ver a tabela "Não integrar agora".

## Preço sazonal de voos e hospedagem (#200)

Decisão de 2026-12-09: só fonte gratuita que permita uso comercial e guardar o dado. Sem uma que sirva,
"nenhuma por enquanto". Comparação feita na mesma data, por busca e páginas públicas; contratos não foram
lidos na íntegra.

| Fonte | Custo | Guardar o dado | Cobertura no Brasil | Resultado |
|---|---|---|---|---|
| [ANAC, microdados de tarifas domésticas](https://sas.anac.gov.br/sas/downloads/view/frmDownload.aspx) ([metadados](https://www.anac.gov.br/acesso-a-informacao/dados-abertos/areas-de-atuacao/voos-e-operacoes-aereas/tarifas-aereas-domesticas/46-tarifas-aereas-domesticas)) | grátis | sim, pelo decreto (mesma inferência da nota sobre a ANAC) | passagens vendidas por mês, empresa e rota, desde 2002; sem taxa de embarque nem opcionais | **escolhida para voos** |
| [Travelpayouts / Aviasales Data API](https://support.travelpayouts.com/hc/en-us/articles/203956163-Aviasales-Data-API) | grátis com token de afiliado | prazo e condições comerciais não confirmados (página respondeu 403) | preços em cache de buscas | não integrar |
| [Skyscanner Travel API](https://ignav.com/docs/skyscanner-api-access) (fonte secundária) | contrato comercial, mínimo de tráfego | cache proibido | sim | descartada |
| [Booking.com Demand API](https://developers.booking.com/demand/docs/open-api/demand-api) | só parceiro com contrato | documentação antiga proíbe cache de preço | sim | descartada |
| Amadeus Self-Service | portal fechado em julho/2026 (#200) | - | - | descartada |
| [IBGE, IPCA (passagem aérea e hospedagem)](https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256) | grátis | sim | índice por região pesquisada, não por destino | não serve para preço por destino |

- **Voos:** ANAC, como média histórica por rota e mês. É estimativa, nunca cotação. Nada foi integrado; a
  implementação precisa de issue própria e de confirmar a licença do conjunto antes de publicar.
- **Hospedagem:** nenhuma por enquanto. A diária continua fixa o ano todo.

## Clima mensal por destino (#129, verificado em 2026-12-10)

Preciso para o #129 (média mensal com fonte) e o #244 (dias de chuva, umidade, sensação térmica).

| Fonte | Entrega | Licença e custo | Veredito |
|---|---|---|---|
| [NASA POWER](https://power.larc.nasa.gov/) | diário desde 1981 por coordenada: temperatura, umidade, chuva, ponto de orvalho (dias de chuva saem do diário) | [CC BY 4.0](https://registry.opendata.aws/nasa-power/), sem restrição de uso, pede citação; API pública sem chave | **aprovada** (Lorenzo, 2026-12-10) |
| [Open-Meteo](https://open-meteo.com/en/terms) | histórico ERA5 com os mesmos campos | gratuito só não comercial; afiliados contam como comercial; plano pago sem preço público | descartada por ora |
| [Copernicus ERA5](https://cds.climate.copernicus.eu/) direto | reanálise, mais fina que a POWER | CC BY 4.0 desde 07/2025; exige conta e processamento de grade | alternativa se a POWER não bastar |
| [INMET Normais 1991-2020](https://portal.inmet.gov.br/normais) | estação: temperatura, umidade, dias com chuva ≥ 1 mm | licença não encontrada; o portal não respondeu nesta verificação | não integrar |

Medido em 8 destinos (POWER 2011–2020 contra os nossos valores digitados): erro médio de 0,1 a 1,5 °C na temperatura e de
8 a 34 mm na chuva mensal. Pior caso: Bonito (até 3,3 °C e 86 mm). Não é validação: 43 destinos já traziam
climatologia da própria POWER (`docs/data-provenance.md`) e só 8 têm valores sem referência.

Limites da POWER, antes de usar:

- Grade de cerca de 50 km: serra e litoral recortado ficam suavizados.
- Dias com 1 mm ou mais saem altos (Campos do Jordão, janeiro: 24 de 31), efeito conhecido de reanálise. Calibrar o
  limiar (ou usar 5 mm) antes de pontuar.
- Não dá sensação térmica pronta; dá temperatura, umidade e ponto de orvalho para calcular.
- Crédito obrigatório: "NASA POWER Project", com serviço, versão e data de acesso.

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
- https://www.gov.br/anac/pt-br/acesso-a-informacao/dados-abertos/areas-de-atuacao/voos-e-operacoes-aereas/tarifas-aereas-domesticas
- https://www.gov.br/anac/pt-br/assuntos/dados-e-estatisticas/microdados-de-tarifas-aereas-comercializadas
- https://www.phocuswire.com/amadeus-shut-down-self-service-apis-portal-developers
- https://support.travelpayouts.com/hc/en-us/articles/203956163
- https://skyscannerpartnersupport.zendesk.com/hc/en-us/articles/4687312848797
- https://developers.kayak.com/flights-price-insights-api
- https://developers.booking.com/demand/docs/getting-started/prerequisites
- https://insideairbnb.com/get-the-data/
