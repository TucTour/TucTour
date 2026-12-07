# 0002: previsão do tempo pela API, com Open-Meteo

Status: aceito para desenvolvimento; plano comercial pendente de decisão (#16).

## Contexto

O navegador chamava a Open-Meteo direto, e o plano gratuito é só para uso não comercial. Além disso, a CSP do
site não libera esse domínio em `connect-src`, então a chamada do navegador era bloqueada.

## Decisão

`GET /forecasts/{destination}` (antes `/v1/weather/{cidade}`) busca na Open-Meteo no servidor, com cache de 30 minutos por processo e timeout de
5 s por chamada. Se a fonte falhar, devolve a última resposta com `stale: true`; sem resposta guardada, 503.

Com `OPEN_METEO_API_KEY` a API usa os hosts `customer-*` do plano comercial. Sem chave usa o plano gratuito.

## Consequências

- Antes de ativar afiliados ou cobrar qualquer coisa, contratar o plano comercial (ou trocar de fonte).
- As coordenadas ficam espelhadas em `api/app/data/city_coords.json`; um teste do `web/` acusa divergência.
