---
slug: viajometro-imersivo
status: in-progress
revision_count: 0
created: 2026-12-02
---

# Immersive experience with Tuc (prototype)

## Objetivo
Testar uma experiência em que o viajante entra visualmente nos destinos e conversa com o Tuc como com um guia.

## Requisitos
- REQ-1: dois ambientes (explorar e conversar) no mesmo estado, com transição visual e botão voltar do navegador.
- REQ-2: conversa predefinida com histórico e contexto (preferências e destino atual), inclusive "parece caro".
- REQ-3: a conversa muda o que se vê (abre destino ou cena) e a exploração volta exatamente onde parou.
- REQ-4: cinco destinos, cada experiência com mídia em tela cheia, preço e duração estimados, mapa ilustrativo.
- REQ-5: o Tuc existente, animado, presente nos dois ambientes, comentando a cena quando a pessoa pede ("Ouvir o Tuc"); com a conversa fechada ele não fala sozinho.
- REQ-6: sem percentuais, sem disponibilidade ou preço apresentados como reais.

## Decisões
- Assumido: endereço novo `/viajometro/imersivo`; o módulo do PR #98 fica intacto para comparação.
- Pedido direto do usuário: sem IA real. Isso difere da spec `viajometro-concierge` (IA real, sem experiências);
  aquela spec e as issues #87-#97 não foram alteradas.

## Fora de escopo
Backend, IA real, reservas, persistência após recarregar.

## Verificação (2026-12-02)
- `npm run check`: 58 testes, 0 erros de lint (45 avisos antigos). `npm run e2e`: 13 passaram, 2 pulados.
- AccessLint sem violações na conversa e na chegada de um destino.
- Jornada percorrida em 1280x800 e 390x740. Não testado em aparelho real, Safari ou Firefox.

## Pendências
- Revisão humana de textos, preços, datas históricas e mapa (conteúdo ilustrativo, sem fonte).
- Vídeo só em Foz e Veadeiros. Arte do mascote em baixa resolução.
