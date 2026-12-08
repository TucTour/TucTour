# Links de afiliados do Viajômetro

Código: `web/src/lib/viajometro/affiliate-links.ts` (Booking, Decolar, passeios, aluguel de carro, seguro, voos) e `web/src/lib/afiliados.ts` (Mercado Livre e Amazon, checklist D-15).
Testes: `web/src/lib/viajometro/__tests__/affiliate-links.test.ts`.

## Regra

**Sem conta de afiliado, o link não leva ID.** O parâmetro é omitido e o link vira uma busca normal no parceiro, com os `utm_*` da TucTour. Não existe "ID de teste": um ID inventado não rende comissão e engana a medição. (Antes dessa mudança o código enviava `tuctour-viajometro` como ID.)

Os links já levam `utm_source=tuctour`, `utm_medium=viajometro` e `utm_campaign` por tipo (`hospedagem`, `pacote-pronto`, `voos`, `carro`), para medir cliques no Google Analytics mesmo antes da conta.

## O que falta para gerar receita (depende de conta, não de código)

Preencher as variáveis no ambiente de produção (Vercel). Os nomes exatos dos parâmetros de cada programa devem ser confirmados no painel do parceiro ao abrir a conta.

| Parceiro | Variável | Parâmetro que o código envia | Status |
|---|---|---|---|
| Booking | `NEXT_PUBLIC_BOOKING_AID` | `aid` | Sem conta |
| Passeios (Civitatis ou GetYourGuide) | `NEXT_PUBLIC_TOURS_PARTNER`, `NEXT_PUBLIC_TOURS_AFFILIATE_ID` | `aid` (Civitatis) / `partner_id` (GetYourGuide) | Sem conta |
| Aluguel de carro (Rentcars) | `NEXT_PUBLIC_RENTCARS_AFFILIATE_ID` | `aff` | Sem conta; confirmar o nome do parâmetro |
| Pacotes e voos (Decolar) | `NEXT_PUBLIC_DECOLAR_AFFILIATE_URL` (URL de deep link do programa, opcional) | envolve o link final | Sem conta |
| Voos (outro parceiro) | `NEXT_PUBLIC_FLIGHTS_AFFILIATE_PARTNER`, `NEXT_PUBLIC_FLIGHTS_AFFILIATE_URL` | conforme o parceiro | Padrão: Decolar |
| Seguro viagem | `NEXT_PUBLIC_INSURANCE_AFFILIATE_URL` | URL do programa | Padrão: página pública do parceiro, sem comissão |
| Amazon / Mercado Livre (D-15) | `NEXT_PUBLIC_AFILIADO_AMAZON_TAG`, `NEXT_PUBLIC_AFILIADO_ML_TOOL`, `NEXT_PUBLIC_AFILIADO_ML_WORD` | ver `afiliados.ts` | Sem conta |

Localiza (citada na reunião) ainda não tem link no código.

Mercado Livre: os IDs são configuração da API (`AFILIADO_ML_TOOL`, `AFILIADO_ML_WORD`, no projeto `tuctour-api`), e a API monta o link (`GET /products`).

## Como validar depois de ter a conta

1. Definir a variável na Vercel e fazer novo build (as variáveis `NEXT_PUBLIC_*` entram no build).
2. Abrir uma cidade, clicar no link do parceiro e conferir no endereço aberto o parâmetro de afiliado e os `utm_*`.
3. Conferir no painel do parceiro que o clique de teste apareceu.
4. Confirmar no Google Analytics que o evento de clique no parceiro chega (só depois de aceitar os cookies).

## Orientação técnica (da reunião)

- Os links são gerados no navegador a partir da cidade, datas, origem e número de viajantes; todo link novo deve passar pelo módulo `affiliate-links.ts` (um ponto só para ID e `utm_*`) e ganhar teste.
- Nunca colocar chave secreta em `NEXT_PUBLIC_*`: ID de afiliado é público, token de API não.
