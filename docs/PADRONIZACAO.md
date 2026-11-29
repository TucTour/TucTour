# Padronização do código — Bora Viajar!

Guia para quem der continuidade ao projeto (desenvolvedor sênior ou novo contribuidor). Leia **`.claude/specs/tuctour-v1/spec.md`** e **`PRODUCT.md`** antes deste arquivo.

## 1. Documentos mestres (ordem de leitura)

| Ordem | Arquivo | Uso |
|------|---------|-----|
| 1 | `.claude/specs/tuctour-v1/spec.md` | Negócio, cores, banco, algoritmos — **inviolável** |
| 2 | `PRODUCT.md` | O que é demo vs produção; escopo do guia/@handle |
| 3 | `docs/PADRONIZACAO.md` | Este guia técnico |
| 4 | `.cursorrules` / `AGENTS.md` | Comportamento do agente e notas do Next.js 16 |

## 2. Stack obrigatória

- **Next.js** App Router (`src/app/`)
- **TypeScript** estrito
- **Tailwind CSS 4** (tokens em `src/app/globals.css`, utilitários como `@utility cartao-solar`)
- **Shadcn/UI** em `src/components/ui/`
- **Lucide React** para ícones (evitar emoji no UI novo; legado da home ainda usa alguns)
- **Supabase** (futuro); hoje muitos dados são **JSON/TS estáticos** em `src/data/` e `src/lib/`

## 3. Estrutura de pastas

```
src/
  app/              # Rotas (páginas, layouts, metadata)
  components/       # UI por domínio (planejador/, guia/, layout/, ui/)
  data/             # JSON importável (ex.: planejador-polos.json)
  lib/              # Lógica pura, tipos, motores (sem JSX)
public/
  imagens/          # Fotos do site
docs/               # Documentação humana (este arquivo)
```

**Regra:** regra de negócio complexa → `src/lib/`; apresentação → `src/components/`; rota e SEO → `src/app/`.

## 4. Convenções de nomenclatura

| O quê | Convenção | Exemplo |
|-------|-----------|---------|
| Arquivos de componente | `kebab-case.tsx` | `planejador-inteligente-viagem.tsx` |
| Componentes React | `PascalCase` | `PlanejadorInteligenteViagem` |
| Funções de negócio | português claro | `buscarPoloMvpPorSlugCidade` |
| Tipos | português ou inglês consistente por arquivo | `RespostasQuestionarioPlanejador` |
| Props de componente | tipo `Propriedades` no mesmo arquivo | `type Propriedades = { ... }` |
| Client components | `"use client"` só quando há estado, URL ou browser APIs | |
| Rotas públicas | centralizadas em `src/lib/site.ts` | `CAMINHO_PLANEJADOR_INTELIGENTE` |

Comentários de negócio no código: **português**. Identificadores técnicos podem ser inglês quando já consolidados (`slug`, `handle`).

## 5. Design system (SPEC §1.1)

- Cores Tailwind: `marinho`, `menta`, `coral`, `dourado`, `fundo`, `borda`
- Cartões: classe `cartao-solar` ou `cartao-solar-interativo` (hover com lift — ver `globals.css`)
- Títulos: `font-titulo`
- Entrada suave: classe `entra` com `--atraso` opcional
- Botões: variantes em `src/components/ui/button.tsx` (`acao`, `conversao`, `contorno`, `fantasma`)

Não introduzir paleta violeta/lavanda nem o azul “royal” do protótipo HTML v6.

## 6. Dois eixos de “planejador” (atenção)

| Módulo | Arquivo(s) | Finalidade |
|--------|------------|------------|
| **Portal / roteiro comercial** | `src/lib/polos.ts`, `mini-questionario.tsx`, `/roteiro` | SPEC §3.3 — 5 passos → motor de passeios e pacotes |
| **Planejador inteligente (80 cidades)** | `planejador-inteligente-db.ts`, `planejador-polos.ts`, `/planejador-inteligente` | Clima 12 meses, Cadastur, maré DHN, 6 polos MVP |

Não unificar `polos.ts` com `planejador-polos.ts` sem plano de migração: hoje têm **IDs e escopos diferentes**.

## 7. Questionários (5 passos)

| Onde | Componente | Passos |
|------|------------|--------|
| Home | `mini-questionario.tsx` | Destino+ datas → grupo → experiências → formato → hotel/voo → `/roteiro` |
| Planejador inteligente | `questionario-planejador-inteligente.tsx` | Destino/datas → quem → interesses → mobilidade → **preço vs maré** → oráculo |

Barra de progresso compartilhada: `src/components/layout/barra-progresso-passos.tsx` (adotar também na home quando refatorar).

Estado e tipos do planejador: `src/lib/planejador-questionario.ts`.

## 8. Datas e hidratação (Next 16)

- **Nunca** `new Date()` no estado inicial de componente que pré-renderiza no servidor.
- Padrão: `useState("")` + `useEffect` no cliente, ou `useSyncExternalStore` (ver `calendario-viagem.tsx`).
- Páginas com `useSearchParams`: envolver conteúdo em `<Suspense>` na `page.tsx`.

## 9. Acessibilidade e copy

- Um `<h1>` por página (geralmente em `FaixaTituloPagina` ou hero).
- Labels visíveis ou `sr-only` em inputs.
- Botões com texto verboso (“Abrir painel climático e marés”, não só “Continuar” no passo final).
- Disclaimers legais de maré/clima: repetir rodapé do planejador e `SPEC` onde houver previsão.

## 10. Dívida técnica conhecida (Fase 2)

- Persistência Supabase das respostas do questionário inteligente
- Filtrar passeios reais por `interesses` + `mobilidade`
- Dois pacotes lado a lado (passo 5 do HTML v6) com preços dinâmicos
- Unificar barra de progresso da home com `BarraProgressoPassos`
- Build em pasta OneDrive: pode falhar com `EPERM` em `.next` — preferir build fora do sync ou pausar sync

## 11. Comandos úteis

```bash
npm run dev      # desenvolvimento
npx tsc --noEmit # checagem de tipos
npm run build    # produção (se .next não estiver bloqueado)
npm run lint     # eslint, se configurado
```

## 12. Checklist antes de abrir PR

- [ ] Li `.claude/specs/tuctour-v1/spec.md` para a feature tocada
- [ ] TypeScript sem erros (`tsc --noEmit`)
- [ ] Sem `new Date()` em estado inicial de Server/Client compartilhado
- [ ] Cores e cartões do design system
- [ ] Textos em PT-BR
- [ ] Comentário em português se a regra de negócio não for óbvia

---

*Última atualização: questionário 5 passos do Planejador Inteligente + trilha de chips removíveis.*