# Links de afiliados

Hoje só existe link de afiliado do Mercado Livre, montado pela API: `mercado_livre_url` em `api/app/recommend/products.py`, servido por `GET /products` (`api/app/routes/products.py`). Teste: `api/app/tests/routes/test_products.py`.

## Regra

**Sem conta de afiliado, o link não leva ID.** Só com `AFILIADO_ML_TOOL` e `AFILIADO_ML_WORD` preenchidos o link ganha `matt_tool` e `matt_word`; sem os dois ele é uma busca normal no Mercado Livre. Não existe "ID de teste": um ID inventado não rende comissão e engana a medição.

A lista do que levar nunca entra na nota nem na ordem dos destinos (ver `products.py`).

## O que falta para gerar receita (depende de conta, não de código)

Preencher `AFILIADO_ML_TOOL` e `AFILIADO_ML_WORD` no ambiente da API (projeto `tuctour-api` na Vercel; nomes em `api/.env.example`). Status: sem conta.

Booking, Decolar, Rentcars, Localiza, seguro, passeios e Amazon não têm código hoje (os módulos antigos foram removidos com as telas que os usavam). Se voltarem, seguir a mesma regra: sem conta, sem ID.

## Como validar depois de ter a conta

1. Definir as duas variáveis na Vercel e publicar a API de novo.
2. Abrir um destino, clicar no produto e conferir no endereço aberto `matt_tool` e `matt_word`.
3. Conferir no painel do Mercado Livre que o clique de teste apareceu.
