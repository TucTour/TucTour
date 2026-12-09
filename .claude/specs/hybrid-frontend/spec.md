---
slug: hybrid-frontend
status: in-progress
created: 2026-12-05
issue: "#157"
---

# Frontend do modelo híbrido

Fonte: seção "VERSÃO HÍBRIDA (proposta)" do diagrama do responsável
(<https://excalidraw.com/#json=5h2QIlWjolj6mlcgoNgcP,idGfDFs1GhstFW0EptAlhQ>).

## Telas

| Tela | Rota | Conteúdo | Base no código atual |
|---|---|---|---|
| H1 Início | `/viajometro` (`/` redireciona) | vídeo no topo, busca com 4 campos e atalhos, como funciona, em alta no mês, calendário, estilos, convite ao Tuc | `components/hybrid/home.tsx` |
| H2 Destinos | `/viajometro/destinos` | filtros laterais, destaque do nº 1 com motivo, grade/mapa, ordenar, bandeja de comparação | `viajometro.tsx`, `explore.tsx` |
| H3 Chegada | `/viajometro/destino/{id}` | mídia em tela cheia, faixa de fatos, começar visita ou ir ao planejar | `components/immersive` |
| H4 Cena | `/viajometro/destino/{id}/{cena}` | uma experiência por tela, preço, duração e época, anterior/próxima, âncoras | `data/immersive/worlds.ts` |
| H5 Planejar | `/viajometro/destino/{id}#planejar` | quando ir (12 meses), custo em 3 perfis, o que fazer, como chegar, parecidos | `destination-view.tsx` |
| H6 Tuc | painel sobre qualquer tela | contexto, atalhos, respostas em cards com ação | `lib/immersive/conversation.ts` |
| H7 Comparar | `/viajometro/comparar` | até 3 lado a lado, mês de referência, melhor de cada critério, resumo | `viajometro.tsx` |

Princípios do diagrama: nada fica só na conversa; conversar é atalho; o Tuc é o mesmo em todas as telas; o que ele
diria já aparece escrito.

Privacidade (`/privacidade`) e termos (`/termos`) ficam: o site usa cookies de análise e a IA externa.

## Sai

- Home atual `/`, `/planejador-inteligente`, `/guias`, `/guia/*`, `/guia-onboarding`, `/embaixadores`,
  `/fechamento`, `/reserva`, `/roteiro`, `/destinos/joao-pessoa`, `/conheca-o-tuc`.
- `/viajometro/descobrir`, `/viajometro/imersivo`, `/viajometro/conheca-o-tuc`.
- 18 páginas `/viajometro/{cidade}` e 216 `/pergunte-ao-especialista/*` (ADR 0005).
- Componentes, dados, bibliotecas, imagens, vídeos, testes e scripts que só servem ao que saiu.
- Links de afiliado atuais: o responsável fará uma tela própria depois.

Auditoria por imports em 2026-12-05: de 282 arquivos em `src` (87 mil linhas), pelo menos 182 (47 mil linhas) saem;
cabeçalho, rodapé e 404 precisam ser reescritos para soltar o restante.

## Requisitos

- [x] REQ-1: cada rota publicada é uma das telas acima, privacidade ou termos — e2e.
- [x] REQ-2: tudo funciona sem abrir o painel do Tuc — e2e.
- [x] REQ-3: 390 px sem rolagem lateral — e2e.
- [x] REQ-4: nenhum arquivo sem uso em `web/src` e `web/public` — verificação por imports.
- [x] REQ-5: privacidade deixa de citar PDF e WhatsApp.

## Assumido

- Dados são os 8 destinos de exemplo (o "48" do diagrama é ilustrativo). Cenas existem para 5
  (Bonito, Gramado, Foz, Florianópolis, Veadeiros); nos outros 3, H3 leva direto ao planejar.
- Sem mídia ou dado novo e sem dependência nova. Preços e clima seguem marcados como ilustrativos.
- Mapa é ilustrativo, sem biblioteca.
- "Travessuras" do Tuc e da Tuca usam só as artes existentes; sem arte, não há travessura.
- "Calendário" no menu é a seção da H1.
- A tela de passeios (#128, PR #156) não está no diagrama: fica em `/viajometro/passeios` até decisão.
- Rotas removidas redirecionam para `/viajometro`.

## Fora de escopo

API (rotas de leads e guias ficam, sem tela), tela de afiliados, destinos novos.

## Critérios de concluído

Gates do `CLAUDE.md` verdes; H1 a H7 percorridas no navegador em celular e desktop.

## Diferenças em relação ao diagrama (2026-12-05)

Ficaram de fora, por falta de arte, dado ou página:

- "Travessuras" do Tuc e a entrada da Tuca em assuntos de família ou casal.
- Rodapé "Sobre" e "Contato": não há páginas.
- H5 "Como chegar" por carro, ônibus e avião: só há distância e uma estimativa única de transporte.
- H3 "‹ Destinos" abre a grade, sem voltar ao mesmo ponto da rolagem.
- H2 "Carregar mais": desnecessário com 8 destinos.
- Atalhos do painel (H6) são os do roteiro de conversa atual, não os rótulos do diagrama.
- Lista "Quero ir", comparação e filtros valem até recarregar a página.

