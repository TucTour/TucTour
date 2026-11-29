---
name: TucTour | Viajômetro
description: Radar climático e calendário inteligente da TucTour — plumagem marinho-profundo, bico tucano-toco laranja/manga e fundo creme-solar com contraste WCAG AA.
colors:
  primary: "#011e69"
  accent: "#0137a1"
  toucan: "#f97316"
  toucan-deep: "#b84209"
  mango: "#f59e0b"
  success: "#047857"
  warning: "#8f5c0c"
  gold-light: "#e6d2a4"
  gold: "#c4a068"
  bg: "#fcf9f2"
  surface: "#ffffff"
typography:
  display:
    fontFamily: "var(--font-titulos), Georgia, Times New Roman, serif"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "var(--font-geist-sans), Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "var(--font-geist-sans), Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "0.06em"
rounded:
  botao: "12px"
  cartao: "24px"
  pill: "9999px"
spacing:
  area-x: "16px"
  area-x-sm: "24px"
  secao-y: "64px"
components:
  button-acao:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.botao}"
    padding: "12px 20px"
  button-acao-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
  button-conversao:
    backgroundColor: "{colors.toucan-deep}"
    textColor: "{colors.surface}"
    rounded: "{rounded.botao}"
    padding: "12px 28px"
  button-conversao-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
  cartao-solar:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.cartao}"
    padding: "24px 28px"
---

# Design System: TucTour | Viajômetro

## Overview

**Creative North Star: "Tucano-toco no Céu Brasileiro"**

**TucTour** é a marca principal e **Viajômetro** é a marca secundária (módulo de inteligência de datas e clima). A identidade nasce diretamente do mascote chefe **Tuc (tucano-toco)**: plumagem azul-marinho profundo (`--bv-primary: #011e69`), asa cobalto (`--bv-accent: #0137a1`), bico laranja/manga (`--bv-toucan: #f97316` e `--bv-toucan-deep: #b84209` para texto/CTA com contraste AA), peito claro (`--bv-surface: #ffffff`) e papel creme solar (`--bv-bg: #fcf9f2`). A serifa **Fraunces** aquece os títulos editoriais (`font-display`); a **Geist Sans** (`font-sans`) sustenta calendários, filtros, dados climáticos e leitura mobile.

Rejeições confirmadas: clichê genérico de “agência de viagens” sem prova local; jargão de praia/maré vazando para serra, cachoeira ou cidade histórica; métricas inventadas; empilhamento de cartão dentro de cartão com molduras pesadas; texto branco sobre laranja claro com contraste abaixo de 4.5:1.

**Key Characteristics:**
- Hierarquia clara: **TucTour** (marca mãe) + **Viajômetro** (ferramenta de datas)
- Paleta inspirada no Tucano-toco (`--bv-primary`, `--bv-accent`, `--bv-toucan-deep`, `--bv-mango`, `--bv-bg`, `--bv-surface`, `--bv-success`, `--bv-warning`)
- Títulos em Fraunces; interface e números (`tabular-nums`) em Geist Sans
- Contraste WCAG AA (`>= 4.5:1`) inclusive em badges de pódio (`.bv-podium-ouro/prata/bronze/economico`), botões laranja (`--bv-toucan-deep`) e textos auxiliares (`.bv-muted-text`)
- Movimento suave e significativo com respeito a `prefers-reduced-motion`
- Linguagem adaptada por bioma (`litoral`, `serra`, `ecoturismo`, `cataratas`, `historico`) via `biome-adapter.ts`

## Colors

A paleta é centralizada em tokens `--bv-*` definidos em `src/app/globals.css`.

### Primary
- **Marinho Tuc (`--bv-primary`, `#011e69`)**: texto principal, cabeçalhos, botões operacionais e superfície escura de destaque.
- **Azul Asa (`--bv-accent`, `#0137a1`)**: foco, interações ativas, bordas selecionadas e estados secundários.
- **Laranja Bico AA (`--bv-toucan-deep`, `#b84209`)**: ações emocionais, destaques de conversão e textos laranja sobre fundo claro com contraste >= 4.5:1.

### Secondary
- **Laranja Tucano (`--bv-toucan`, `#f97316`)**: detalhes decorativos, ícones ilustrativos e seleção (`::selection` suave). Nunca usar texto branco direto sobre `#f97316`.
- **Manga Ouro (`--bv-mango`, `#f59e0b`)** & **Dourado (`--bv-gold`, `#c4a068`)**: acentos sazonais e bordas suaves.
- **Verde Cerrado (`--bv-success`, `#047857`)** & **Âmbar Atenção (`--bv-warning`, `#8f5c0c`)**: estados positivos e alertas legíveis em AA.

### Neutral
- **Creme Solar (`--bv-bg`, `#fcf9f2`)**: fundo base das páginas.
- **Branco Peito (`--bv-surface`, `#ffffff`)**: cartões principais e calendário.
- **Texto Suave (`.bv-muted-text`)**: `color-mix` de `--bv-primary` a 76% para leitura confortável em AA.

## Typography

**Display Font:** Fraunces (`next/font/google` via `--font-titulos` em `src/app/layout.tsx`) — títulos principais.
**Body Font:** Geist Sans (`next/font/google` via `--font-geist-sans`) — interface, calendários, formulários e cartões.
**Minimum Scale:** texto funcional e rótulos principais evitam microfontes ilegíveis (`>= 11px` em UI e legendas).

## Elevation & Depth & Shapes

Predomina **hierarquia plana**: cartões `rounded-2xl` / `rounded-3xl` sobre `--bv-bg` com borda sutil (`bv-border-subtle`). **Regra Flat-Card:** evitar empilhar cartão branco com borda completa dentro de outro cartão com borda; blocos secundários (como os 5 pilares no painel lateral) usam separador sutil (`border-t`) ou tint leve sem dupla caixa.

### Navigation & Chips
- Cabeçalho exibe `TucTour | Viajômetro` como marca oficial (`BrandLogoSlot.tsx`).
- Chips e abas sobre foto usam contraste sólido (scrim escuro `rgba(1, 20, 64, ...)` e texto branco legível, evitando opacidade baixa sobre imagens).

## Do's and Don'ts

### Do:
- **Do** usar exclusivamente as variáveis `--bv-*` em `src/app/globals.css`.
- **Do** adaptar todo texto ao bioma da cidade via `biome-adapter.ts` (zero "maré" na Serra ou Cataratas).
- **Do** manter 1 CTA principal claro por bloco sem duplicar 4–6 botões concorrentes no mesmo painel.
- **Do** validar legibilidade e zero overflow horizontal em desktop (`1440px`) e mobile (`375px`).

### Don't:
- **Don't** colocar texto branco sobre `--bv-toucan` (`#f97316`) ou sobre badges claros; usar `--bv-toucan-deep` (`#b84209`) e classes `.bv-podium-*`.
- **Don't** inventar avaliações, contadores regressivos ou códigos internos na interface.
- **Don't** vazar termos de marca antiga nos textos públicos — a marca principal é **TucTour** e a ferramenta é **Viajômetro**.