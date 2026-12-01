# Cronograma de lançamento

Estado em 2026-12-01. Fonte dos números: `docs/roadmap.html` (issues #4 a #64) e o andamento real no GitHub.

## O que é o MVP (corte de 01/12/2026)

**MVP = go-live do Viajômetro**: radar de clima e marés por cidade e data, PDF do roteiro em troca do lead (com consentimento LGPD) e links de afiliados rastreados. 18 destinos.

Fica **fora** do MVP (fase 2): login e cadastro de guias, reserva, comissão, pagamento com retenção, WhatsApp, painel do guia.

## Etapas (ordem de dependência, não semanas)

O roadmap trabalha em etapas porque não há data fixa. Estimativa de esforço em horas de trabalho de código (S 0,5 h, M 1 h, L 2 h, XL 4 h, calibrado no histórico de PRs).

| Etapa | Entrega | Issues | Status em 01/12 |
|---|---|---|---|
| 1 | Fundação: API, banco, CI | #4, #5, #6, #21 | #4, #5, #6, #21 prontas |
| 2 | Leads e PDF (back e front) | #7, #8 | prontas |
| 3 | PDF ligado à API, segurança e LGPD | #9, #19, #49 | #9 pronta; #19 e #49 em PR |
| 4 | Afiliados e testes | #23, #52 | #23 pronta; #52 falta |
| 5 | Conteúdo real, e2e, infraestrutura | #43, #42, #44 | #42 (jornada do lead) em PR; #43 e #44 faltam |
| UX | Fluxo da home, página da cidade, modal do PDF | #26, #33, #34, #35 | por último (decisão de 01/12) |

Esforço restante do MVP: aproximadamente **8,5 h de código** (UX 4,5 h; #52 1 h; #43 2 h; #44 1 h; o resto já está em PR). Em calendário isso depende do ritmo, de revisão e dos bloqueios abaixo; sem os bloqueios, o código fecha em poucas semanas.

## Dependências externas (não são código)

| Dependência | Quem | Bloqueia |
|---|---|---|
| Contas de afiliado (Decolar, Booking, Rentcars, Localiza, seguros) e parâmetros de rastreio | Matheus | #52, receita do MVP |
| Conteúdo real: textos legais, razão social, CNPJ/MEI, e-mail de contato, fotos | Matheus | #43, política de privacidade e termos |
| Revisão jurídica dos textos de privacidade e termos | Jurídico | Go-live |
| Projeto Supabase e Vercel de produção, domínio `tuctour.com.br`, `API_URL` | Lorenzo / Matheus | #44 |
| Registro da marca TucTour no INPI (#48) | Jurídico | Não bloqueia código, bloqueia investimento em marca |

## Marcos

1. **Código pronto**: etapas 1 a 4 e UX mergeadas.
2. **Staging**: web, API e banco no ar, smoke e e2e do lead passando contra staging.
3. **Conteúdo e jurídico**: #43 concluída e textos revisados.
4. **Go-live do Viajômetro** (data oficial: **a definir com o Matheus**).
5. **Fase 2** (depois do go-live): guias e passeios, reserva e comissão, pagamento com retenção, WhatsApp, painel do guia.
6. **Pós-MVP**: assistente Tuc no WhatsApp, agenda espelhada, embaixadores, expansão de 18 para ~50 destinos.
7. **Fusão Viajômetro e núcleo de guias**: 2027 a 2028, como definido na reunião.

## Riscos para a data

- Janeiro é alta temporada: lançar em dezembro dá tráfego, mas um bug no PDF ou no lead queima a primeira impressão. Recomendação: go-live só com staging validado e o e2e do lead no CI (já existe em PR).
- Os bloqueios externos acima não aparecem nas horas; são eles que mais provavelmente definem a data.
- A API ainda não tem agendamento da rotina de retenção de dados (parte do #44).

## Decisão pendente

Data oficial do go-live. Proposta: fechar o código das etapas 1 a 5 e fixar a data só depois de ter o staging no ar e as contas de afiliado, para não prometer uma data que depende de terceiros.
