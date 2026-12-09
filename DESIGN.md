---
name: TucTour | Viajômetro
description: Azulejaria brasileira contemporânea e fotografia editorial; o azulejo é a unidade de composição e de movimento.
colors:
  anil: "#17458f"
  louca: "#eef4fb"
  mata: "#0b1f45"
  mata-fundo: "#08162f"
  mata-viva: "#0f3069"
  folha: "#1b6b52"
  urucum: "#a8420f"
  urucum-escuro: "#8f3609"
  brasa: "#e0602b"
  sol: "#e6b84b"
  oceano: "#183c50"
  grafite: "#1f2633"
typography:
  display: "var(--font-titulos) (Fraunces), Georgia, serif"
  body: "var(--font-geist-sans) (Geist), Segoe UI, system-ui, sans-serif"
rounded:
  action: "0.75rem"
  pill: "9999px"
---

# Design System: TucTour | Viajômetro

**TucTour** é a marca principal; **Viajômetro** é a ferramenta de quando ir e quanto custa.

A fonte dos valores é o código: cores em `web/src/app/globals.css` (`@theme`), botões em
`web/src/components/hybrid/button-style.ts`, campos em `ui.tsx`. Este documento diz o papel de cada coisa.

## Direção

Experiência editorial interativa: a foto é a protagonista, o azulejo brasileiro organiza e se move.
Não é painel administrativo: nem tudo é cartão. Ousadia em um lugar por tela; o resto é calmo.
Arquitetura de movimento: `.claude/specs/viajometro-interacao/spec.md`.

## Cores

| Token | Papel |
|---|---|
| `anil` | capa, seleção, títulos de dados |
| `louca` | fundo claro sob dados (cartões brancos por cima) e rodapé |
| `mata`, `mata-fundo`, `mata-viva` | texto e véu sobre foto |
| `urucum` (`urucum-escuro`) | ação principal; texto branco com contraste AA |
| `brasa` | anel de foco e detalhes |
| `sol` | destaque e seleção sobre fundo escuro |

Sem verde **escuro**: não combina com a azulejaria (Lorenzo, 2026-12-08); o verde claro `folha` fica. Os nomes `mata*` vieram da
paleta antiga e hoje são azuis.

Laranja escuro (`urucum`) é a cor da ação (Lorenzo, 2026-12-08): preenche os botões principais e colore os ícones.
Botões secundários são claros; selecionado em `sol`.

Sem cor escrita à mão em componente novo: falta um papel, cria-se o token.

## Tipografia

Fraunces (`font-titulo`) em títulos e números de destaque; Geist (`font-sans`) no resto, com `tabular-nums`
em valores. Rótulos em caixa baixa de frase, nunca em maiúsculas espaçadas.

## Azulejo

- `azulejo-faixa`: friso entre capa e conteúdo.
- `azulejo-claro`, `fundo-marajoara`, `fundo-bulcao`: um padrão por dobra, sem repetir o vizinho.
- Dobra com muitos dados fica lisa.

## Forma

Ação é quadrado macio (`rounded-xl`); escolha e controle sobre foto são pílula. Selecionado é `anil`
(`sol` sobre escuro). Evitar cartão com borda dentro de cartão com borda.

## Movimento

- Responde a uma ação ou acontece uma vez. Só `transform` e `opacity`.
- Foto de destino viaja entre lista e cidade (`components/motion/shared-photo.tsx`).
- **Sempre ligado.** Não depende de `prefers-reduced-motion` e não há botão para desligar (decisão do
  Lorenzo, 2026-12-08). Não usar `motion-reduce:` nem `@media (prefers-reduced-motion)`.
- Nenhuma informação existe só no movimento; nada pisca.

## Tuc

Acompanha e comenta o contexto sem dominar a tela. Sem piada em preço, clima,
segurança ou erro.

## Regras

- Um botão principal por bloco.
- Sem avaliação inventada, contagem regressiva ou métrica sem fonte.
- Texto sobre foto precisa de véu; nada de texto branco sobre laranja claro.
- Conferir 360 px sem rolagem lateral e foco visível.
