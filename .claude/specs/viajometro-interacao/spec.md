---
slug: viajometro-interacao
status: in-progress
created: 2026-12-08
---

# Arquitetura de interação e animação (Interactive Editorial Experience)

Aprovada em 2026-12-08. Parte do estado do PR #213.

## Ideia central

O azulejo é a **unidade de movimento** do produto, não um fundo. Ele encaixa, vira e revela.
A ousadia fica em um lugar só; o resto se move pouco e sempre em resposta a uma ação.

Elemento assinatura: **parede de meses**. A escolha de mês vira um painel de 12 azulejos. Tocar em um mês
vira os azulejos em onda, troca a foto de capa e reordena o ranking diante da pessoa. É o Viajômetro
(quando ir) transformado em objeto.
A confirmar antes: a API entrega o dado por mês necessário para colorir cada azulejo sem inventar métrica.

## Bibliotecas

| Opção | Decisão | Motivo |
|---|---|---|
| React `<ViewTransition>` | **Usar** (já vem com React/Next) | foto do card vira a capa da cidade; sem suporte, troca sem animar |
| CSS (keyframes, `animation-timeline`) | **Usar** | entradas e parallax simples, como melhoria progressiva |
| Motion for React 15 (MIT, React 19) | **Adotar** | reordenação do ranking, saída de elementos, molas, gestos |
| GSAP | Não agora | sem sequência que Motion + CSS não cubram; licença própria ("no charge"), não MIT |
| Radix UI | Não | `<dialog>` nativo já resolveu foco no painel; reavaliar se surgir combobox ou menu complexo |
| Rive | Não agora | ver abaixo |

Motion via `LazyMotion strict` + `m`: cerca de 5 kb iniciais; `domMax` (layout e arraste), 38 kb, carregado
de forma assíncrona (números da documentação).

Rive: runtime WASM de 567 kb comprimido (`canvas`) ou 222 kb (`canvas-lite`); baixa o WASM do unpkg por padrão,
o que a CSP atual (`connect-src`) bloqueia; exigiria hospedar o arquivo e liberar `wasm-unsafe-eval`; e não há
arquivo `.riv`, que precisa ser desenhado no editor do Rive. O rig atual já anima o Tuc.
Reavaliar se houver quem desenhe o personagem no Rive.

Gatilho para reavaliar GSAP: um roteiro de rolagem da cidade com cena fixada e várias linhas do tempo
sincronizadas.

## Camadas

```
lib/motion/tokens.ts     durações e 3 molas: encaixe (azulejo), deslize (painéis), voo (Tuc)
components/motion/       MotionRoot, SharedPhoto, RankList, TileFlip, TileReveal, SwipeDeck
components/hybrid/       telas só compõem as peças acima; nenhuma animação própria
```

O movimento está sempre ligado (decisão do Lorenzo, 2026-12-08): nada o reduz por preferência do sistema e não
há botão para desligar. Em aparelho fraco, o cuidado é de desempenho no desenho de cada peça, não um modo desligado.

Regras: animar só `transform` e `opacity`; nada que atrase o conteúdo principal; toda animação responde a uma
ação ou acontece uma vez; nenhuma informação existe só no movimento.

## Mapa dos componentes

| Existente | Ação | Vira |
|---|---|---|
| `destinations.tsx` (`key={signature:page}` remonta a lista) | substituir | `RankList`: cards mudam de posição, entram e saem; posição anunciada por leitor de tela |
| `destination-card.tsx`, destaque nº 1, `media.tsx` | reutilizar + envolver | `SharedPhoto`: a foto viaja até a cidade e volta |
| `home.tsx` (meses em botões segmentados) | substituir | parede de meses (`TileFlip`) |
| faixa e fundos de azulejo (SVG) | reutilizar | `TileReveal`: abre fotos e separa dobras, uma vez |
| `filters.tsx` | reutilizar lógica | chips voam do controle para a lista de ativos; contagem com `CountUp` |
| `effects.tsx` `CountUp` | manter | já é pequeno e acessível |
| `discover.tsx` (`onTouchStart/End` manual) | substituir | `SwipeDeck`: foto segue o dedo; botões e teclado continuam |
| `journey.tsx` e etapas | reutilizar | transição com direção (avançar e voltar) |
| `compare.tsx` | reutilizar | vencedor de cada critério encaixa como azulejo |
| `.sobe`, `.sobe-rapido` (remontagem por `key`) | reduzir | só entrada inicial; o resto vai para as peças |
| `button-style.ts`, `Select`, `<dialog>` | manter | |
| `tuc-rig.tsx`, voo em `tuc-companion.tsx` | manter | não reescrever em biblioteca |
| falas e poses do Tuc | desenvolver | `tucReact(evento)`: salvou destino, ranking mudou, não cabe no orçamento |

Específico do TucTour (nenhuma biblioteca entrega): parede de meses, azulejo que revela, reações do Tuc.

## Fases (um PR cada)

0. Medir a base (LCP, INP, JS por rota, celular lento) e fixar orçamento. Reescrever o `DESIGN.md`.
1. `tokens`, `MotionRoot`, `SharedPhoto` entre lista e cidade.
2. `RankList` e filtros.
3. Parede de meses e `TileReveal`.
4. `SwipeDeck` e transições da jornada.
5. Reações do Tuc.

Pronto por fase: gate verde; 360 px sem rolagem lateral; orçamento da fase 0 respeitado.

Proposta de orçamento (confirmar após medir): no máximo +45 kb de JS comprimido; LCP < 2,5 s; INP < 200 ms.

## Base medida (2026-12-08)

`next start` local com API, 390 px, CPU 4x mais lenta, sem limitar a rede. INP não medido.

| Rota | JS comprimido | LCP | CLS antes | CLS depois |
|---|---|---|---|---|
| `/viajometro` | 207 kb | 448 ms | 0,041 | 0,041 |
| `/viajometro/destinos` | 184 kb | 324 ms | 0 | 0 |
| `/viajometro/destino/bonito` | 207 kb | 1020 ms | 0,494 | 0,017 |
| `/viajometro/comparar` | 191 kb | 1288 ms | 0,456 | 0 |

Depois da fase 1: JS +1 a +4 kb por rota. O rodapé que pulava foi corrigido.

## Estado

- [x] Fase 0: base medida e `DESIGN.md` reescrito.
- [x] Fase 1: `SharedPhoto` entre lista e cidade. A foto só viaja se a cidade já foi buscada (`prefetch` nos
  links). `tokens` e `MotionRoot` passam para a fase 2, quando o `motion` entrar com o que animar.

- [x] Fase 2: `motion` com `LazyMotion`; a lista de destinos mantém e desloca os cards, o destaque nº 1 troca com
  transição e os filtros ativos entram e saem. `RankList` não virou componente: há um só uso.
  **Acima do orçamento:** +61 kb de JS comprimido por rota (teto proposto: 45), sendo uns 37 kb de `domMax`
  carregados depois da página e uns 25 kb na carga inicial. LCP e CLS não pioraram.

- [x] Fase 3: parede de meses (cada azulejo mostra quantos destinos estão na melhor época, dado do catálogo; o
  escolhido mostra a foto do 1º lugar), ranking da home que se reorganiza e `TileReveal` em "Explore por estilo".
  Desvios: a onda é CSS, não `TileFlip` em Motion; a capa do topo não troca, a foto do mês fica no próprio azulejo.

- [x] Fase 4: a foto da cidade segue o dedo (`useSwipe`, só toque e caneta) e capítulos e etapas entram pelo lado
  para onde se anda (`SlideIn`). `SwipeDeck` virou um hook, não um componente: a foto continua dentro do `SharedPhoto`.

- [x] Fase 5: o Tuc responde a destino salvo, novo 1º lugar e 1º acima do orçamento (`lib/tuc/reactions.ts`). O balão
  procura espaço livre acima, abaixo e ao lado; a resposta que não acha vai para o rodapé da tela.

## Decisões (2026-12-08, Lorenzo)

1. `motion` é adotado (revoga o "sem dependência nova" da spec `hybrid-frontend`).
2. A parede de meses é o elemento assinatura.
3. Vale a linguagem de azulejo, não os tokens `--tt-*` pedidos nas issues #87 e #89.
