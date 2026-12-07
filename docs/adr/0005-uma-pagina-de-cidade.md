# 0005. Uma página de cidade gerada pela base, sem páginas de busca em massa

- Status: aceita
- Data: 2026-12-05

## Contexto

O site gerava 18 páginas estáticas de cidade, com dados escritos à mão, e 216 páginas por termo de busca. Esse
conteúdo não se repete para os 5.571 municípios, as páginas de termo vendem contratação de guia (fora da fase 1) e
o site ainda não foi lançado, então não há tráfego a preservar.

## Decisão

Apagar os dois grupos. Existe uma página de cidade (modelo híbrido), alimentada pela base. Só são indexadas
cidades com conteúdo suficiente (regra mínima a definir), começando pela Paraíba e medindo no Search Console.

## Consequências

- Sai a captura de nome e WhatsApp pelo PDF; `/leads` (antes `/v1/leads`) fica sem tela.
- Endereços publicados passam a redirecionar para `/viajometro`.
- Encerra a #63.
