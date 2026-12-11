---
slug: admin
status: ready
revision_count: 1
created: 2026-12-08
---

# Admin: login, autorização e gestão do conteúdo

## Objetivo

Uma pessoa com papel `admin` entra com e-mail e senha e cuida do conteúdo pelo navegador: destinos (criar,
editar, revisar, publicar) e lugares importados (curadoria), sem commit.

## Requisitos

### Acesso
- [ ] REQ-1: `/admin` sem sessão leva à tela de entrada; e-mail e senha corretos de um admin abrem o painel; sair
  encerra a sessão. Sessão em cookie `HttpOnly`, `Secure`, `SameSite=Strict`; o token nunca chega ao JavaScript
  da página. e2e com autenticação simulada.
- [ ] REQ-2: toda rota `/admin/*` da API responde 401 sem token e 403 sem papel `admin` (inclusive `guia`). Um
  teste percorre todas as rotas registradas com esse prefixo.
- [ ] REQ-3: senha errada mostra mensagem genérica e há limite de tentativas. Escrita pelo site recusa origem
  diferente da do próprio site. Teste.
- [ ] REQ-4: `/admin` não é indexado nem aparece no sitemap ou no menu público. e2e.

### Destinos
- [ ] REQ-5: uma migração cria a tabela de destinos (RLS ligada, sem acesso para `anon`/`authenticated`) e importa
  o arquivo atual sem perda: as rotas públicas respondem o mesmo antes e depois. Teste com Postgres.
- [ ] REQ-6: o admin lista, cria, edita e exclui destinos; os dados passam pela mesma validação de hoje e o erro
  aponta o campo. Testes de rota.
- [ ] REQ-7: publicar exige fontes, foto e quem revisou; o revisor e a data vêm da sessão, não do formulário.
  Rascunho nunca aparece nas rotas públicas. Teste.
- [ ] REQ-8: destino já publicado não é excluído, só despublicado. Teste.
- [ ] REQ-9: uma alteração aparece no site em até 5 minutos, sem novo deploy. Verificado em produção.
- [ ] REQ-10: cada gravação registra quem e quando. Teste.

### Lugares, fontes e mídia
- [ ] REQ-11: o admin lista lugares com busca, filtro por município, categoria, situação e pendências, paginado.
- [ ] REQ-12: o admin publica, retém com motivo, libera e responde "é o mesmo lugar?", com as mesmas regras da
  curadoria por linha de comando. As respostas sobrevivem a uma reimportação. Teste.
- [ ] REQ-13: o admin adiciona e remove mídia de um lugar, com autor, licença e página de origem obrigatórios.
- [ ] REQ-14: fontes são exibidas, não editadas.

## Decisões

- Entrada por e-mail e senha no Supabase Auth, contas só por convite, sem cadastro público (respondido).
- Destinos passam do arquivo para o banco (respondido).
- Sem projeto Supabase de teste: Auth e banco são os de produção (respondido). Testes automáticos seguem no
  Postgres local/CI e com autenticação simulada.
- Assumido: dados de lugar vindos das fontes **não são editáveis**, porque a ADR 0003 proíbe misturar curadoria
  própria no registro do OpenStreetMap. "CRUD" de lugares é curadoria; erro se corrige no OpenStreetMap.
- Assumido: reaproveitar a validação de token e o papel `admin` que a API já tem.
- Assumido: o servidor do site fala com o Supabase Auth; sem biblioteca nova e sem mudar a CSP.
- Assumido: o destino fica numa linha com o documento em JSON, validado pelo esquema atual; sem uma tabela por
  lista (atrações, comida, fontes).
- Assumido: o arquivo atual continua no repositório só como carga inicial e dados de teste.
- Assumido: se o banco falhar, o catálogo usa a última resposta boa; sem nenhuma, 503.
- Assumido: troca de senha e convite são feitos no painel do Supabase.

## Critérios de concluído

- Gates do `CLAUDE.md` verdes em `web/` e `api/`.
- Entrar, editar, publicar e conferir no site, no navegador, em celular e desktop, em produção, com um destino rascunho.
- `api/README.md` com o passo a passo para criar um admin.

## Fora de escopo

Leads, guias, passeios, reservas, tabelas antigas de `supabase/schema.sql`, origens, cenas, outros papéis, login
do viajante (#95) ou do guia (#10), envio de arquivo de foto (issue futura).

## Riscos

- O catálogo público passa a depender do banco, que já ficou fora do ar em produção.
- Sem envio de foto, destino novo só publica depois de a imagem entrar no site por commit.
- A migração precisa do lote 1 de destinos (#91) já mesclado, ou os rascunhos ficam de fora.
- A migração grava no banco de produção e ainda não há backup testado (#81): exportar o banco antes e só rodar com
  autorização.

## Em aberto

- Duas pessoas editando o mesmo destino: → recomendado: recusar a gravação se ele mudou desde a leitura.
