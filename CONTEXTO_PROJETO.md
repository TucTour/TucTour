# CONTEXTO_PROJETO.md — Bora Viajar!

Documento neutro (vale para **Cursor**, **Google Antigravity** ou qualquer outro assistente). Leia antes de alterar código.

---

## O que é o Bora Viajar!

Plataforma **Next.js (App Router) + TypeScript** que conecta **turistas** a **guias credenciados Cadastur**, com:

- Roteiros e pacotes **privativos**, preço transparente e **sem paradas comissionadas**
- Inteligência climática e operacional (**Viajômetro**, **Escudo Climático**, cuidados locais)
- Marketplace multi-guia com handoff para reserva (ex.: WhatsApp)

Fonte de regras de negócio detalhadas: **`.claude/specs/tuctour-v1/spec.md`** (na raiz).

---

## Base pronta (Onda 1)

| Item | Onde |
|------|------|
| **17 cidades** | `src/data/cities/*.seed.ts` + registro em `src/data/cities/index.ts` (`WAVE_1_CITIES_REGISTRY`) |
| **~180 passeios** | Dentro dos seeds (catálogo por cidade) |
| **SEO** | Clusters e rotas canônicas (ex.: arquitetura em `*-seo-architecture.ts`; meta **~2.080 clusters** em **~450 rotas** canônicas — conferir métricas no build/sitemap ao evoluir) |
| **Piloto de página âncora** | Ex.: João Pessoa — `src/app/pergunte-ao-especialista/guia-em-joao-pessoa/` + componentes `src/components/city-hub/` |
| **Prefixo OP-** | Circuito **Ouro Preto / Tiradentes / Capitólio** usa IDs `OP-*` para **não colidir** com Maragogi (`MG-*`) |

---

## Regras de negócio invioláveis (resumo)

1. **Escada de preços — duplo desconto (na UI: “desconto”, não “corte” para o turista):**
   - Referência **Agência** → **Avulso** (1 passeio) → **Combo** (2–3 passeios) → **Passaporte VIP** (4+ passeios)
   - **Portal:** +22% sobre líquido do guia (regra de margem da plataforma)
   - **Link da Bio** (`?ref=bio`): **+12%** no 1º dia do roteiro, **+22%** nos demais dias

2. **Teto tarifário máximo:** multiplicador combinado **1,45×** (anti-abuso vs. agência tradicional).

3. **Viajômetro:** ferramenta climática proprietária (INMET / bioma / sazonalidade por cidade).

4. **Linguagem na tela do cliente** (turista):
   - **Usar:** Viajômetro, Escudo Climático, Cuidados Locais, Bairros de Embarque
   - **Não usar como título/label visível:** siglas internas (`C5`, `LOCK-01`, `POD-JP-01`, etc.) — isso fica no código/dados, não no copy.

Motor de preços: `src/lib/pricing-engine.ts` · Clima: `src/lib/biome-adapter.ts`

---

## Identidade visual (Editorial Concierge)

| Token | Uso |
|-------|-----|
| Azul marinho `#0A192F` | Títulos, confiança |
| Dourado `#C9A227` / `#D4AF37` | VIP, destaques |
| Fundo off-white `#F8FAFC` | Base da página |
| Verde `#059669` / menta SPEC `#00C3A5` | Selos, confirmação |
| Âmbar `#D97706` | Alertas climáticos |
| **Números** | Sempre `tabular-nums` |
| **Layout** | Mobile-first a partir de **375px** |

Paleta oficial completa também em `.claude/specs/tuctour-v1/spec.md` §1.1.

---

## Escopo proibido neste momento

- **Não** criar passeios com **mala no porta-malas**
- **Não** implementar **módulo de custos ocultos / day-use**

---

## Desenvolvimento paralelo (Cursor + Antigravity)

| Ambiente | Pasta | Branch sugerida | Servidor local |
|----------|--------|-------------------|----------------|
| **Cursor (principal)** | `BoraViajar` | `main` | `npm run dev` → porta **3000** |
| **Antigravity** | `../bora-viajar-antigravity` | `feat/antigravity` | `npm run dev:antigravity` → porta **3001** |

Cada ferramenta trabalha na **sua pasta (worktree)** e **sua branch**. Integre mudanças com `git merge` ou PR depois de validar.

Regras completas para agentes: **`AGENTS.md`**.

---

## Validação antes de considerar “pronto”

```bash
npx tsc --noEmit
npm run build
```

Ambos devem terminar **sem erro**.