---
slug: viajometro-concierge
status: in-progress
revision_count: 1
created: 2026-12-02
issue: "#88 (base do módulo); #87-#97"
---

# Viajômetro with Tuc: discovery MVP

## Objetivo

Ajudar o viajante que não sabe para onde nem quando ir a descobrir destinos no Brasil, conduzido pelo Tuc.
Evolução do Viajômetro, dentro da marca TucTour. Primeiro validar com 20 a 30 viajantes, depois demonstrar a
parceiros e secretarias. Sem meta de lucro. Ponto de partida: o protótipo `/tuc` (spec `tuc-prototype`).

## Requisitos

### Jornada
- [x] REQ-1: o viajante informa o que quer por frase livre ou opções e chega a recomendações sem login, em tela de
  390 px, sem rolagem horizontal — verificado por teste e2e no viewport móvel.
- [x] REQ-2: cada recomendação mostra a nota e o porquê por critério (orçamento, época, clima, duração, distância,
  experiência, perfil); a nota vem só de regras — verificado por testes unitários do cálculo.
- [x] REQ-3: dois ou três destinos podem ser comparados lado a lado — verificado por e2e.
- [ ] REQ-4: cada destino tem página curta com foto creditada, por que combina, clima médio por mês, faixa de
  custo marcada como estimativa, principais atrações e "abrir no Google Maps" — verificado por e2e que percorre
  todos os destinos publicados.
- [x] REQ-5: existe um catálogo tradicional (busca, categorias, filtros), sem nota nem opinião do Tuc — verificado
  por e2e.

### IA
- [ ] REQ-6: a API usa um modelo de linguagem para transformar a frase em preferências e para escrever a
  explicação; só destinos e dados publicados podem aparecer. Resposta que cite destino fora da base é descartada —
  verificado por teste da API com modelo simulado.
- [ ] REQ-7: com o modelo indisponível, lento (limite de tempo) ou sem cota, a jornada termina com respostas
  predefinidas, sem erro na tela — verificado por teste da API com falha simulada e e2e sem chave configurada.
- [ ] REQ-8: antes do campo de texto livre há aviso para não digitar dados pessoais; a chave do modelo fica só no
  servidor e o endpoint tem limite de requisições — verificado por teste e inspeção do bundle.

### Conteúdo
- [ ] REQ-9: pelo menos 20 destinos publicados; cada um com fontes anotadas e quem revisou; rascunho sem revisão
  não é publicado — verificado por teste que valida os dados.

### Conta e privacidade
- [ ] REQ-10: login opcional por link no e-mail ou Google, pedido só ao salvar um destino — verificado por e2e.
- [ ] REQ-11: há aviso de privacidade, consentimento e exclusão da conta com os destinos salvos — verificado por
  teste da API e e2e.

### Marca
- [ ] REQ-12: o Tuc conduz a experiência; Tuca e filhote só em momentos pontuais, usando artes existentes. Voz
  divertida, sem piada em preço, clima, segurança ou erro — verificado por revisão dos textos.
- [ ] REQ-13: telas usam os tokens e componentes do design system, sem cor escrita à mão — verificado por busca de
  cores hexadecimais nos arquivos do módulo.

### Afiliados e medição
- [ ] REQ-14: links de afiliado na página do destino, com clique contado; afiliado não é entrada do cálculo da
  nota nem da ordem — verificado por teste unitário.
- [ ] REQ-15: registrar eventos anônimos: início da descoberta, recomendação exibida, destino aberto, "quero ir",
  "já conhecia / não conhecia", uso do catálogo, clique de afiliado e preferência TUC x catálogo — verificado por
  teste da API.
- [x] REQ-16: o módulo fica em endereço próprio, não indexado e sem alterar a home atual — verificado por e2e.

## Critérios de concluído

- Gates do `CLAUDE.md` verdes: `web/` (`npm run check`, `build`, `e2e`) e `api/` (ruff, mypy, lint-imports, pytest).
- Jornada completa percorrida em navegador, celular e desktop.
- Meta de validação: pelo menos 60% dos testadores preferem o TUC ao catálogo. É resultado do teste, não
  condição para a entrega do código.

## Decisões

- Viajante lidera; guias e secretarias não têm painel na v1.
- Brasil amplo, 20 a 30 destinos com conteúdo raso.
- IA real em plano gratuito; custo perto de zero.
- Telas no `web/`, IA, conta e eventos no `api/`.
- Assumido: comparação lado a lado continua (já pedida e pronta no protótipo).
- Assumido: login pelo Supabase Auth, já previsto no plano de segurança.
- Assumido: a preferência TUC x catálogo é uma pergunta na própria tela, depois de a pessoa usar os dois.
- Assumido: o nome segue "Viajômetro", com "j".
- Assumido: o roteiro e as experiências do protótipo saem da página do destino.

## Fora de escopo

- Roteiro dia a dia, assistente durante a viagem, indicação de guia local.
- Reserva, pagamento, preço ou clima em tempo real, mapa embutido.
- Painéis para guias ou secretarias, aplicativo nativo, produção de artes novas.
- Substituir a home (só depois do teste aprovado). Sem prazo definido.

## Riscos

- Cota gratuita do modelo acaba — REQ-7.
- Modelo inventa fato — nota por regras e filtro da REQ-6.
- Os tokens `--tt-*` estão só na branch `feat/design-system-tt`, não enviada — publicar ou mesclar antes da REQ-13.
- Hospedagem: o plano Hobby da Vercel é restrito a uso não comercial. Links de afiliado provavelmente contam como
  comercial (inferência; a regra sobre afiliados não foi confirmada em fonte oficial).
- Revisar 20 destinos é trabalho manual e sem responsável definido.

## Em aberto

Nenhum bloqueia o começo.

- Qual modelo gratuito? → recomendado: Groq, que segundo a pesquisa não treina com os dados por padrão; o plano
  gratuito do Gemini usa o conteúdo para melhorar produtos. Conferir termos e limites atuais antes de integrar.
- Onde hospedar com afiliados? → recomendado: manter os afiliados desligados (sem IDs) até confirmar os termos.
- Quem revisa o conteúdo? → recomendado: uma pessoa nomeada antes de abrir o ticket de conteúdo.

## Skills

Ver `.claude/specs/viajometro-concierge/skills-plan.yaml`.

## Log da entrevista

- P: relação com o produto atual / R: produto separado, venda não é foco; depois: módulo TucTour, evolução do
  Viajômetro.
- P: quem paga e qual dor / R: sem lucro por enquanto; três dores no radar; o viajante lidera.
- P: objetivo / R: validar e depois demonstrar.
- P: núcleo, IA, cobertura / R: descoberta e recomendação; IA real restrita à base; Brasil amplo.
- P: custo e receita futura / R: perto de zero; afiliado.
- P: marca / R: módulo TucTour, só o Tuc guiando, voz divertida, artes existentes.
- P: técnica / R: este repositório (web e api), com login, rascunho por IA revisado, sem outras integrações.
- P: sucesso e pronto / R: login opcional, endereço à parte, meta de 60% de preferência, lista da REQ, sem prazo.
- Resumo confirmado pelo usuário em 2026-12-02. A leitura "23b = só a meta de 60%" foi apresentada no resumo e
  aceita.
- implement (2026-12-02, #88): REQ-1, REQ-2, REQ-3, REQ-5, REQ-16 → 5265b02, testes em 15b539b. Endereço assumido: `/viajometro/descobrir`.
