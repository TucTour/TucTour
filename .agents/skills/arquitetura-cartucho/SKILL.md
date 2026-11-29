---
name: arquitetura-cartucho
description: Garante isolamento do módulo Viajômetro nas 4 pastas oficiais dentro do BoraViajar, elimina jargões internos na interface e proíbe métricas fictícias ou itens fora do escopo congelado.
---

# Arquitetura de Cartucho — Isolamento, Veracidade e Escopo Limpo

## Quando usar
Consulte este checklist antes de criar ou editar qualquer arquivo, dado de cidade, texto de interface ou integração do Viajômetro dentro do `bora-viajar-antigravity`.

## 1. Isolamento Obrigatório nas 4 Pastas `viajometro`
Todo código específico do Viajômetro deve residir exclusivamente em:
- `src/data/viajometro/` — tipos (`types.ts`), registro (`registry.ts`), fotos (`city-photos.ts`), base calibrada externa (`external-intelligence.ts`) e fichas complementares.
- `src/lib/viajometro/` — adaptadores (`city-adapter.ts`, `biome-adapter.ts`), motor diário e 5 pilares (`daily-score-engine.ts`), previsão 14d (`live-weather-service.ts`), textos amigáveis (`friendly-local-tips.ts`), links de afiliado (`affiliate-links.ts`) e SEO (`seo-viajometro.ts`).
- `src/components/viajometro/` — componentes de interface (`ViajometroHome.tsx`, `CityDestinationView.tsx`, `DailyScoreCalendar.tsx`, `PillarBreakdownCard.tsx`, `CityMonetizationBlocks.tsx`, `StoryCardModal.tsx`, `BrandLogoSlot.tsx`, etc.).
- `src/app/viajometro/` — rotas `page.tsx` e `[citySlug]/page.tsx`.

Regras rígidas:
- **Nunca** modifique `src/data/cities/*.seed.ts` sem autorização explícita; leia deles por meio do adaptador (`city-adapter.ts`).
- Mantenha a compatibilidade com `cacheComponents: true` do Next.js 16: nunca use `new Date()` ou `fetch()` durante renderização no servidor (use sempre `useEffect` no cliente).

## 2. Contrato Visual, Semântica e Veracidade
- Use exclusivamente as variáveis `--bv-*` e utilitários `.bv-*` definidos em `src/app/globals.css`.
- **Zero jargões ou códigos internos na tela:** nunca exiba siglas ou códigos internos (`LOCK-*`, `POD-*`, `MS-*`, `C5`, `C2`, `Overdrive`, `validar`, `ZCAS`, `ZCIT`, códigos de passeio como `JP-01`) — passe textos operacionais por `humanizeSeedText`.
- **Zero métricas fictícias ou urgência falsa:**
  - Estimativas de diária/aéreo devem aparecer claramente como *"Estimativa sazonal de referência"*.
  - Antecedência recomendada baseia-se na relação real de buscas e guias credenciados (Cadastur).
  - Previsão de 14 dias só exibe rótulo *"Previsão real (Open-Meteo)"* quando a API responder de fato.

## 3. Escopo Proibido no MVP (Bloqueio Absoluto)
Não implemente nem deixe botões falsos para:
- Login social ou área logada improvisada no Viajômetro.
- Split de pagamento ou rachar conta.
- Troca de guia.
- Passeios com mala no porta-malas.
- Custos ocultos ou day-use.
