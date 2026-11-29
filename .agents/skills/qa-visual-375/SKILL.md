---
name: qa-visual-375
description: Checklist obrigatório de qualidade técnica e visual antes de concluir qualquer entrega do Viajômetro no BoraViajar: TypeScript sem erros, build de produção limpo e validação visual em 1440px e 375px na porta 3001.
---

# QA Visual 375px + 1440px — Verificação Obrigatória na Porta 3001

## Quando usar
Execute este protocolo ao final de cada fase funcional antes do commit final na branch `feat/antigravity`.

## 1. Portão Técnico Obrigatório
Rode em sequência no repositório `bora-viajar-antigravity` e garanta saída sem erros:
1. `npx tsc --noEmit` — zero erros de tipagem TypeScript.
2. `npm run build` — build de produção completo (`Cache Components` + rotas estáticas `/viajometro`, `/viajometro/[citySlug]` e demais rotas do BoraViajar) sem falhas.

## 2. Subida Limpa na Porta Exclusiva do Antigravity
- Antes de rodar `npm run build` no Windows, encerre qualquer processo anterior na porta `3001` para não travar `.next`.
- Após o build limpo, suba o servidor na **porta `3001`** (`npx next start -p 3001` ou `npm run dev:antigravity`), mantendo a porta `3000` livre para o Cursor Pro.

## 3. Validação Visual em Duas Larguras Obrigatórias
Valide no navegador `http://localhost:3001/viajometro` e ao menos em 2 cidades de biomas distintos (`/viajometro/joao-pessoa-pb`, `/viajometro/gramado-canela-rs`, `/viajometro/paraty-ilha-grande-rj`):

### Desktop (`1440px`)
- Cabeçalho limpo sem quebra ou sobreposição.
- Filtros completos funcionando e recalculando os 5 pilares sem empates artificiais.
- Grade de 12 meses + calendário perpétuo diário + painel Raio-X transparente (`Por que essa nota?`) legíveis.
- Blocos de hospedagem, experiências, fotos, cuidados, WhatsApp e Card Stories 9:16 sem erros no console.

### Mobile (`375px`)
- **Zero rolagem horizontal indesejada** (`document.documentElement.scrollWidth <= window.innerWidth`).
- Campos nativos de data no celular (`Datas exatas`) empilhados corretamente.
- Botões com altura confortável (~44px) e textos sem corte ou sobreposição.

## 4. Higiene de Texto & Encerramento
- Varra as páginas testadas confirmando **zero ocorrência** de códigos/termos internos (`LOCK-`, `POD-`, `MS-`, `C5`, `Overdrive`, `validar`, `ZCAS`, `ZCIT`).
- Capture screenshots comprobatórios e faça commit limpo na branch `feat/antigravity` somente após todos os checks passarem após a última edição.
