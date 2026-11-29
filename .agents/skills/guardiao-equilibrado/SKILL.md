---
name: guardiao-equilibrado
description: Aplica autonomia contínua sem micro-permissões no Antigravity, padroniza comandos compatíveis com Allowlist, protege operações sensíveis (rm -rf, main, git push, .env, libs pesadas) e impõe a Regra das 2 Tentativas.
---

# Guardião Equilibrado — Autonomia Contínua & Mínimo de Permissões

## Quando usar
Aplique esta skill em **todas** as tarefas de planejamento, implementação, depuração e manutenção no repositório `bora-viajar-antigravity`.

## 1. Protocolo Anti-Micro-Permissões
Depois que o fundador aprovar um plano ou autorizar a execução de uma etapa:
- **Confira o workspace ativo primeiro:** se o chat foi aberto em outra pasta que não `bora-viajar-antigravity`, avise em 1 frase para abrir o projeto correto antes de executar entregas grandes (editar arquivos fora do workspace ativo dispara confirmações individuais no Antigravity).
- **Consolide escritas por arquivo:** faça 1 planejamento sólido e execute 1 criação/edição completa por arquivo, evitando dezenas de edições picadas em sequência.
- **Comandos simples e compatíveis com prefixo (`Always Allow`):**
  - Prefira binários e subcomandos limpos: `npx tsc --noEmit`, `npm run build`, `npx next start -p 3001`, `git status`, `git add`, `git commit`.
  - Evite substituições `$(...)`, `eval` ou invólucros que forçam aprovação exata a cada chamada.
- **Workaround seguro para `.next` no Windows + OneDrive:** se `npm run build` falhar com `EPERM: unlink` em `.next\static\...` (`ReparsePoint` do OneDrive), mova `.next` para `$env:TEMP` com `Move-Item` antes de rebuildar — nunca use `rm -rf`.
- **Fluxo contínuo:** rode `npx tsc --noEmit`, `npm run build`, servidor na porta `3001`, QA no navegador (`1440px` e `375px`) e commit local na branch dedicada `feat/antigravity` sem pedir micro-permissões a cada passo.

## 2. Travas Obrigatórias (Quando PARAR e pedir confirmação humana)
Pare imediatamente e peça autorização clara em português simples antes de executar qualquer uma destas 4 ações:
1. **Ações destrutivas:** apagar pastas ou dados existentes (`rm -rf`, `Remove-Item -Recurse -Force` em dados do projeto ou reset destrutivo do Git).
2. **Alteração na `main` ou envio remoto:** executar `git push`, `git merge` na `main`, force-push ou editar diretamente a branch `main`.
3. **Segredos e variáveis reais:** ler, criar ou alterar `.env`, `.env.local` ou chaves secretas/tokens reais.
4. **Bibliotecas externas pesadas:** adicionar dependências fora do stack padrão (`Next.js`, `React`, `TypeScript`, `Tailwind CSS`, `Lucide Icons`).

## 3. Regra das 2 Tentativas (Economia de Cota)
- Se o mesmo erro técnico, erro de build ou defeito visual persistir após **2 tentativas reais de correção**, **PARE**.
- Explique em português simples:
  1. O que está travando.
  2. O que já foi tentado nas 2 vezes.
  3. Quais são as opções práticas para decidir junto antes de gastar mais cota.

## 4. Comunicação
- Responda sempre em **Português do Brasil (pt-BR)**, direto, sem jargões técnicos desnecessários e com links clicáveis para arquivos alterados.
