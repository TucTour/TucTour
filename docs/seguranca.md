# Plano de segurança dos dados e da arquitetura

Estado em 2026-12-01. Cobre o MVP do Viajômetro (leads e PDF) e o que vem depois (guias, reservas, pagamento).
Itens marcados **[feito]** estão no `main`; **[falta]** viram issues (lista no fim).

## O que protegemos

| Dado | Onde fica | Sensibilidade |
|---|---|---|
| Nome, WhatsApp, cidade e datas do lead | `leads` (Postgres/Supabase) | Pessoal (LGPD) |
| Consentimento (versão do texto, origem, data) | `consentimentos` | Prova legal |
| Dados dos guias (Cadastur, contatos) | `guias`, `guias_cadastur` | Pessoal + comercial |
| Reservas e valores | `reservas`, `reservas_e_pacotes` | Pessoal + financeiro |
| Código e regras de negócio (motor da nota, tarifas) | Repositório GitHub | Segredo comercial |
| Chaves (Supabase service role, gateway de pagamento) | Variáveis de ambiente | Crítico |

## Riscos priorizados

### P0 (antes do go-live)

1. **Segredos vazando.** Chave `service role` do Supabase dá acesso total ao banco.
   - [feito] `.env*` ignorado pelo git; hook `no-secrets` e `detect-private-key` no pre-commit; job `gitleaks` no CI; `API_URL` e chaves só no servidor (checado: nada disso aparece em `.next/static`).
   - [falta] Guardar as chaves só nas variáveis da Vercel/API (nunca em arquivo), com chaves diferentes por ambiente, e fazer rodízio das que já passaram por Drive/chat.
2. **Acesso indevido ao banco.** O navegador nunca deve ler leads, consentimentos nem reservas de outros.
   - [feito] RLS ligada em todas as tabelas novas: catálogo público só do que está publicado; guia vê só o dele; `leads`, `consentimentos` e `auditoria_lgpd` sem política (só a chave de serviço da API); testado com dono, estranho e anônimo.
   - [feito no repositório, falta aplicar no Supabase] As 6 tabelas antigas de `supabase/schema.sql`: RLS ligada, `REVOKE ALL` de `anon`/`authenticated` (a RLS não cobre `TRUNCATE`) e leitura pública só das palavras-chave; testado em `api/app/tests/test_legacy_rls.py`. Não há política por dono porque nenhuma tem coluna de usuário. Para aplicar: rodar de novo o arquivo no SQL Editor.
3. **Dados pessoais (LGPD).**
   - [feito] Consentimento com versão do texto e origem; exclusão por pedido e rotina de retenção de 12 meses com auditoria sem o número (hash); política de privacidade alinhada (#19); formulário não guarda mais nome e WhatsApp no navegador.
   - [falta] Agendar a rotina de retenção (cron no deploy); canal de pedido de exclusão (e-mail de contato configurado); revisão jurídica do texto.
4. **Abuso do endpoint público de leads.**
   - [feito] Validação estrita, limite de 10 requisições por minuto por IP, campo isca (honeypot), corpo máximo de 8 KB, erros sem dados pessoais nos logs.
   - [falta] O limite é por processo (em memória): com mais de um servidor, mover para Redis. Captcha se o spam aparecer. Atrás de proxy, usar o IP real (`X-Forwarded-For` confiável) em vez do IP do proxy.
5. **Navegador (XSS, clickjacking).**
   - [feito] Cabeçalhos de segurança (CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`); JSON-LD com escape.
   - [falta] A CSP usa `'unsafe-inline'` em scripts (GA4/Clarity); migrar para nonce. Em `next dev` a CSP pode bloquear `eval`; avaliar `media-src` para vídeos do guia.

### P1 (antes de abrir guias e pagamento)

6. **Autenticação e autorização do guia (#10).** Login via Supabase Auth; a API valida o JWT e confere que o recurso pertence ao guia (a RLS é a segunda camada, não a única).
7. **Pagamento com retenção (#14).** Usar o gateway (Asaas foi citado) em modo sandbox primeiro; assinar e validar webhooks; guardar só identificadores do gateway, nunca dados de cartão; valores sempre em centavos e conferidos no servidor.
8. **Verificação de identidade do guia (#12).** Cadastur é público, mas só o dono da conta pode reivindicar o perfil; exigir prova de controle do WhatsApp/e-mail cadastrado.
9. **Backups e recuperação.** Ativar backup diário do Postgres (Supabase), testar a restauração uma vez antes do go-live e documentar o procedimento. Migrações só pelo Alembic, nunca à mão em produção.
10. **Observabilidade (#18).** Logs estruturados sem dados pessoais, alerta de erros 5xx e de falha de envio de lead.

### P2

11. **Dependências.** Dependabot (npm e pip) e `npm audit`/`pip` no CI como aviso; atualizar semanalmente.
12. **Prestadores.** Lista de terceiros que recebem dado (Supabase, Vercel, Google Analytics e Clarity só após aceite de cookies, WhatsApp) refletida na política de privacidade.

## Proteção do código contra cópia

O receio levantado na reunião foi alguém copiar o código usando IA. Não existe bloqueio técnico completo para código que alguém consegue ler; o que reduz o risco:

- **Repositório privado** [feito]. Dar acesso só a quem precisa, com 2FA obrigatório na organização/conta [falta confirmar].
- **Acesso mínimo e revogável**: convidar por pessoa (nunca link público), remover ao fim da colaboração, revisar a lista a cada trimestre.
- **Segredo comercial fica no servidor.** O motor de tarifas, comissões, ranking e despacho dos guias (§3.6 e §3.7 da spec) deve rodar na API, não no pacote do navegador. Hoje o motor da nota do Viajômetro roda no navegador, então é visível a quem abrir o site: aceitável para o topo de funil; o que gera dinheiro (comissão, despacho) não deve ir para o cliente (#17).
- **Marca e licença**: o código não tem licença. Sem licença, o padrão legal é "todos os direitos reservados"; vale registrar isso num `LICENSE` proprietário e formalizar a titularidade do código no acordo societário (assunto de contrato, não técnico).
- **Rastro**: commits assinados e histórico no GitHub servem de prova de autoria.
- **Limites do plano gratuito**: o GitHub gratuito não oferece proteção de branch em repositório privado (testado: a API recusa). Compensar com CODEOWNERS, PR obrigatório por convenção e CI; reavaliar se o plano mudar.

## Acesso e papéis

- Hoje: um dono (`@LorenzoMarty`) no CODEOWNERS. Colaboradores entram por convite com acesso de escrita; ninguém usa a conta do outro.
- Supabase e Vercel: contas nominais, 2FA ligado, sem compartilhar senha. Chave de serviço só no ambiente de execução.
- Ambientes separados (local, staging, produção) com bancos e chaves distintos (#44).

## Issues derivadas

Criadas a partir deste plano: rodízio e guarda das chaves, revisão das tabelas antigas, limite de requisições em Redis com IP real, CSP com nonce, backup e restauração testados, 2FA e licença do repositório.
