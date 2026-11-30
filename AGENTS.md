# AGENTS.md — Regras para qualquer agente de código

Válido para **Cursor**, **Google Antigravity** e ferramentas similares. Não depende de um editor específico.

---

## Comunicação

1. Responder **sempre em português do Brasil (pt-BR)**, linguagem **simples e clara**.
2. O fundador **não é programador**: evitar jargão em inglês sem explicar; quando usar termo técnico, traduzir na mesma frase.
3. **Não** pedir para o fundador editar arquivos ou digitar comandos manualmente — o agente executa; só pedir para clicar em **Run / Aceitar** quando precisar de aprovação na ferramenta.

---

## Planejamento

Antes de **criar um bloco grande** ou **corrigir algo amplo**, apresentar um **plano curto em tópicos** (3–7 itens) e **aguardar o “OK”** do fundador.

Exceção: correções pequenas, óbvias e isoladas (typo, uma linha, ajuste pedido na mensagem anterior).

---

## Fonte da verdade

1. Ler **`.claude/specs/tuctour-v1/spec.md`** antes de mudar regras de negócio, preços, cores ou banco.
2. Ler **`docs/CONTEXTO_PROJETO.md`** para visão geral e limites de escopo.
3. Cidades Onda 1: **`src/data/cities/`** + **`.claude/specs/tuctour-v1/spec.md`** — não inventar tabelas ou fórmulas fora da spec.

---

## Checkpoint de videogame (Git)

Após **cada funcionalidade testada e aprovada** pelo fundador:

1. `git status` — nada de `.env`, chaves ou segredos no commit.
2. **Commit limpo** na **branch em que você está trabalhando**, com mensagem curta que diz **o porquê** (ex.: `feat: datas no simulador da âncora JP`).

---

## Anti-conflito (Cursor × Antigravity)

| Ferramenta | Pasta | Branch | Dev local |
|------------|--------|--------|-----------|
| Cursor | `BoraViajar` (esta cópia na pasta Documentos) | `main` | `npm run dev` → **3000** |
| Antigravity | `../bora-viajar-antigravity` | `feat/antigravity` | `npm run dev:antigravity` → **3001** |

Regras:

1. **Nunca** editar os dois worktrees ao mesmo tempo sem combinar merge.
2. Preferir **territórios separados** quando possível (ex.: Cursor → `src/components/city-hub/`; Antigravity → outra feature em pasta/arquivos distintos).
3. Antigravity **sempre** na porta **3001** para não brigar com o servidor do Cursor na **3000**.

---

## Validação obrigatória (fim de tarefa com código)

Na pasta do projeto em que você alterou arquivos:

```bash
npx tsc --noEmit
npm run build
```

Só entregar como concluído com **zero erro** nos dois comandos (ou explicar o bloqueio com clareza).

---

## Stack técnica

- Next.js **App Router**, TypeScript estrito, Tailwind, componentes UI no padrão do repo, Lucide, Supabase (quando aplicável).
- Comentários de **lógica de negócio** em português claro.
- Não remover funcionalidades já entregues ao adicionar features.

---

## Autonomia Contínua e Mínimo de Permissões (Antigravity)

1. **Conferência de workspace antes de grandes entregas:** sempre confirmar se o workspace ativo aberto no Antigravity é `bora-viajar-antigravity`. Se outro diretório estiver aberto por engano, avisar o fundador em 1 frase antes de fazer várias edições em caminho externo.
2. **Consolidação por arquivo:** planejar primeiro e escrever/editar cada arquivo de forma consolidada (evitar várias edições picadas no mesmo arquivo durante uma entrega).
3. **Comandos amigáveis à Allowlist:** usar comandos simples com prefixo direto (`npx tsc --noEmit`, `npm run build`, `npx next start -p 3001`, `git status`, `git add`, `git commit`), evitando substituições `$(...)` ou envoltórios complexos que impedem o *"Always Allow"* por prefixo.
4. **Build travado no OneDrive (`.next` com `ReparsePoint`):** se o `next build` no Windows retornar `EPERM` ao limpar `.next`, mover `.next` de forma não destrutiva para `$env:TEMP` antes de rodar o build novamente — **nunca** apagar dados com `rm -rf`.
5. **Travas obrigatórias (parar e pedir confirmação):**
   - Ações destrutivas em dados ou pastas do projeto (`rm -rf` ou equivalente).
   - Alteração na branch `main` ou envio remoto (`git push`, `git merge` na `main`).
   - Ler, criar ou alterar arquivos `.env` reais ou chaves secretas.
   - Instalar bibliotecas externas pesadas fora do stack padrão (`Next.js`, `React`, `TypeScript`, `Tailwind`, `Lucide`).
6. **Regra das 2 Tentativas:** se o mesmo erro técnico ou visual não for resolvido após 2 tentativas reais, parar e explicar em português simples antes de continuar.

---

## Arquitetura de Cartucho do Viajômetro

- Todo código específico do Viajômetro permanece isolado nas 4 pastas oficiais:
  - `src/data/viajometro/`
  - `src/lib/viajometro/`
  - `src/components/viajometro/`
  - `src/app/viajometro/`
- **Zero jargões internos na tela:** nunca exibir códigos (`LOCK-*`, `POD-*`, `MS-*`, `C5`, siglas internas ou termos técnicos sem tradução) nem métricas fictícias ou urgência artificial para o viajante.

---

## Skills Locais do Projeto

Consulte e aplique automaticamente as skills em `.agents/skills/`:
- [guardiao-equilibrado](.agents/skills/guardiao-equilibrado/SKILL.md)
- [arquitetura-cartucho](.agents/skills/arquitetura-cartucho/SKILL.md)
- [qa-visual-375](.agents/skills/qa-visual-375/SKILL.md)

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->