# SPEC.md — DOCUMENTO MESTRE DE ENGENHARIA E REGRAS DE NEGÓCIO
# PROJETO: BORA VIAJAR! (O "AVEC + DOCTORALIA" DOS PASSEIOS TURÍSTICOS)

## 1. VISÃO GERAL E IDENTIDADE VISUAL DO PRODUTO
O **Bora Viajar!** é uma plataforma híbrida (SaaS de Agendamento com IA 24h para Guias de Turismo + Marketplace de Pacotes Multi-Guia para Turistas), construída sobre a base oficial higienizada de 43.335 guias do Ministério do Turismo (Cadastur).

### 1.1. Padrão Visual e Design System (Inspirado no Doctoralia)
- **Estética:** Minimalista, limpa, alegre, solar, com amplo espaço em branco e foco em fotografia vibrante de alta resolução (praias com coqueiros, buggys nas dunas, quadriciclos, piscinas naturais na maré 0.1m, serra gaúcha em Gramado-RS, igrejas históricas barrocas de Minas Gerais e lanchas).
- **Paleta de Cores Oficial:**
  - Azul Marinho Profundo (Confiança Institucional / Textos e Títulos): `#0F2C59`
  - Verde Menta Tropical (Ação Principal / Selos Verificados / Estilo Doctoralia): `#00C3A5`
  - Coral Solar (Botões de Conversão Emocional / Destaque / Alertas): `#FF6B4A`
  - Dourado Minimalista (Selo Diamante / Ouro / Estrelas / Destaques VIP): `#E5C158`
  - Fundo Limpo Claro: `#F8FAFC` e Cards em Branco Puro `#FFFFFF`.

---

## 2. ARQUITETURA DO BANCO DE DADOS (SUPABASE POSTGRESQL)
O banco de dados possui 6 tabelas centrais. As Tabelas 1 e 2 refletem exatamente as colunas das nossas planilhas Excel oficiais para permitir importação direta sem erros:

### Tabela 1: `guias_cadastur` (Espelho exato da planilha `Cadastur_Lote4_Completo_BoraViajar_2026.xlsx`)
- `id_unico_cadastur` (TEXT, Chave Primária) — Número oficial do certificado Cadastur.
- `handle_url` (TEXT, Único) — Nome de usuário na URL (ex: `boraviajar.com.br/@zeno`).
- `tipo_cadastro` (TEXT) — `PF - Guia Autônomo` ou `PJ - MEI/Agência`.
- `nota_score_0_100` (INTEGER) — Pontuação inicial de completude e potencial (0 a 100).
- `score_confiabilidade_agenda` (INTEGER, Padrão: 100) — Pontuação dinâmica interna para o ranking de substituição às 06:30.
- `tier_qualidade_guia` (TEXT) — `1 - Diamante`, `2 - Ouro`, `3 - Prata`, `4 - Bronze`.
- `cluster_estrategico_cidade` (TEXT) — `1_BOUTIQUE_ALTO_TICKET`, `2_HUB_CAPITAL_MASSIVO`, `3_REGIONAL_CONSOLIDADO`, `4_EMISSOR_OU_LOCAL`.
- `vocacao_turistica_cidade` (TEXT)
- `ranking_nacional_cidade` (INTEGER)
- `uf` (TEXT) — Sigla do Estado (ex: `PB`, `RS`, `MG`, `RN`, `AL`, `PE`, `RJ`, `CE`, `BA`).
- `municipio_base` (TEXT) — Cidade sede do guia (ex: `João Pessoa`, `Gramado`, `Tiradentes`).
- `total_guias_no_municipio` (INTEGER)
- `municipios_atuacao` (TEXT) — Cidades atendidas separadas por barra vertical (`|`).
- `nome_profissional_limpo` (TEXT) — Nome completo higienizado segundo a LGPD (sem CPF/RG/Endereço).
- `nome_fantasia_ou_tratamento` (TEXT) — Nome comercial ou apelido pelo qual atende (ex: `Zeno`, `Alex Turismo`, `Bruno Holanda`).
- `idade_2026` (INTEGER)
- `tempo_empresa_anos` (NUMERIC, Opcional)
- `macro_tipo_turismo` (TEXT) — `1. Buggy, 4x4 & Receptivo Motorizado`, `2. Sol, Praia & Turismo Náutico`, `3. Ecoturismo, Trilhas & Aventura`, `4. Cultural, Histórico & City Tour`, `5. Excursões Rodoviárias & Grupos`, `6. Receptivo Bilíngue & Negócios/Eventos`.
- `guia_motorista` (TEXT) — `Sim` ou `Não`.
- `modelo_placa_veiculo` (TEXT, Opcional) — Ex: `Buggy Amarelo Placa XXX-0000` ou `Spin Executiva Prata`.
- `foto_veiculo_url` (TEXT, Opcional)
- `video_boas_vindas_perfil_url` (TEXT, Opcional) — Vídeo vertical de 15 segundos do guia apresentando o trabalho e o veículo. Aparece no anel do perfil da página `boraviajar.com.br/@handle`.
- `idiomas_atendimento` (TEXT)
- `telefone_padronizado` (TEXT)
- `link_whatsapp_direto` (TEXT) — Formato `https://wa.me/55...`
- `email_comercial_limpo` (TEXT)
- `instagram_padronizado` (TEXT) — Formato `@usuario`.
- `url_instagram_direto` (TEXT)
- `website_ou_linktree_limpo` (TEXT)
- `validade_certificado_cadastur` (TEXT) — Formato `DD/MM/AAAA`. Se vencido, o sistema pausa a agenda automaticamente (Trava Legal Lei 8.623/93).
- `perfil_reivindicado` (BOOLEAN, Padrão: FALSE) — Muda para TRUE quando o guia assume a página.
- `ocultar_lgpd_optout` (BOOLEAN, Padrão: FALSE) — Se o guia clicar em ocultar dados, some da vitrine imediatamente.
- `aceita_collab_influencer_30off` (BOOLEAN, Padrão: TRUE) — Chave para aceitar Nano-Viajantes com 30% de desconto em troca de 3 Stories.
- `id_carteira_asaas` (TEXT, Opcional) — Identificador da conta do guia para receber o Split automático de pagamento.
- `calendario_sync_url` (TEXT, Opcional) — Conexão Google Calendar (OAuth) ou Apple Calendar (iCloud CalDAV / `.ics`).

### Tabela 2: `passeios_guia` (Roteiros Cadastrados por Voz ou Texto pelo Guia)
- `id_passeio` (UUID, Chave Primária)
- `id_unico_cadastur` (TEXT, Chave Estrangeira -> `guias_cadastur`)
- `titulo_passeio` (TEXT) — Ex: `Buggy Privativo Litoral Sul - Costa do Conde e Mirantes`.
- `modalidade_capacidade` (TEXT) — `Privativo (Fechado até 4 pessoas)` ou `Compartilhado (Por Pessoa - Controle de Vagas)`.
- `vagas_maximas_diarias` (INTEGER, Padrão: 4 para Buggy/Carro, ou 10 a 40 para Van/Catamarã).
- `horario_saida_padrao` (TEXT) — Ex: `08:30` ou `Dinâmico conforme Maré Baixa (<= 0.3m)`.
- `horario_retorno_padrao` (TEXT) — Ex: `16:30`.
- `tipo_embarque` (TEXT) — `Busca Gratuita nos Hotéis da Orla` ou `Ponto de Encontro Fixo no Mapa`.
- `ponto_encontro_maps_url` (TEXT, Opcional) — Ex: link do Google Maps quando não há busca no hotel.
- `paradas_e_mirantes` (TEXT[]) — Lista de praias e paradas inclusas (ex: `['Barra do Gramame', 'Praia do Amor', 'Praia de Coqueirinho', 'Tambaba', 'Mirante Dedo de Deus']`).
- `regras_e_recomendacoes_vespera` (TEXT) — Texto disparado às 20h00 da véspera (ex: `Levar roupa seca para o pôr do sol. Proibido cooler rígido na van`).
- `nivel_esforco_fisico_0_100` (INTEGER) — Usado pela Gangorra Fisiológica (ex: `80` para Buggy/Quadriciclo sob sol; `30` para Catamarã/Cultural).
- `depende_mare_baixa` (BOOLEAN) — Se TRUE, o calendário cruza com a tábua de marés e prioriza dias com maré <= 0.3m.
- `valor_liquido_guia_alta` (NUMERIC) — Valor 100% líquido do guia na Alta Temporada (ex: R$ 480,00).
- `valor_liquido_guia_media` (NUMERIC) — Valor 100% líquido do guia na Média Temporada (ex: R$ 350,00).
- `valor_liquido_guia_baixa` (NUMERIC) — Valor 100% líquido do guia na Baixa Temporada (ex: R$ 300,00).
- `fotos_videos_urls` (TEXT[]) — Galeria de fotos e vídeos reais subidos pelo guia.

### Tabela 3: `esquadrao_parceiros_confianca` (Rede de Backup às 06:30 e Parceiros de Pacote 8%)
- `id_vinculo` (UUID, Chave Primária)
- `id_guia_titular` (TEXT -> `guias_cadastur`)
- `id_guia_parceiro` (TEXT -> `guias_cadastur`)
- `tipo_parceria` (TEXT) — `BACKUP_MESMA_CATEGORIA_0630` (para emergências/substituição) ou `COMPLEMENTAR_PACOTE_MULTIDIA` (ex: amigo do Catamarã, do Quadriciclo ou da Van/Transfer para compor pacotes de 4 a 5 dias).
- `ordem_prioridade` (INTEGER) — 1, 2 ou 3.

### Tabela 4: `reservas_e_pacotes` (Vouchers Vivos, Split Financeiro e Eventos de Agenda)
- `id_reserva` (UUID, Chave Primária)
- `codigo_voucher` (TEXT, Único) — Ex: `BV-2027-JP894`.
- `nome_turista_contratante` (TEXT) — Ex: `Matheus Amaral`.
- `nome_conjuge_acompanhante` (TEXT, Opcional) — Ex: `Milena` (usado para personalizar o Vídeo Emocional Pré-Venda e o título na agenda do Guia).
- `whatsapp_turista` (TEXT) — Com leitura automática do DDD para identificar Polos Emissores de Alta Renda.
- `hotel_hospedagem` (TEXT) — Ex: `Hotel Rede Andrade Solmar - Av. Cabo Branco`.
- `dados_voo_chegada_saida` (TEXT, Opcional)
- `data_checkin_viagem` (DATE) e `data_checkout_viagem` (DATE)
- `origem_venda` (TEXT) — `LINK_BIO_PRIVADO_GUIA`, `PORTAL_BUSCA_DOCTORALIA`, ou `VITRINE_NANO_VIAJANTE`.
- `id_guia_anfitriao_origem` (TEXT, Opcional) — Guia dono do link da bio que originou o cliente.
- `id_nano_viajante_afiliado` (UUID, Opcional) — Criador de conteúdo (2k–10k seguidores) que indicou a venda.
- `itens_roteiro_json` (JSONB) — Lista dos dias agendados, cada um com: `data`, `horario`, `id_passeio`, `id_guia_executor`, `valor_liquido_guia`, `taxa_plataforma`, `comissao_8pct_anfitriao`, `status_checkin_19h`, `status_confirmacao_06h`.
- `valor_liquido_total_guias` (NUMERIC) — Soma que vai 100% para os guias executores (ex: R$ 990,00 no pacote compacto de 4 dias).
- `valor_taxa_total_plataforma` (NUMERIC) — Sinal pago pelo turista, conforme o canal. No pacote compacto de R$ 990,00: R$ 217,80 no Portal (+22% nos 4 dias) ou R$ 182,80 no Link da Bio (+12% no dia do titular e +22% nos 3 dias dos parceiros). Desses R$ 182,80 da bio, R$ 42,00 são a taxa do dia do titular, R$ 51,20 são a comissão de 8% do anfitrião e R$ 89,60 são a margem de 14% da plataforma.
- `valor_total_pago_turista` (NUMERIC) — Soma final do mesmo pacote compacto: R$ 1.207,80 no Portal Público (`boraviajar.com.br`) e R$ 1.172,80 no Link Privado da Bio (`boraviajar.com.br/@guia`). A diferença de R$ 35,00 é a vantagem de quem compra pelo link do guia.
- `video_pre_venda_url` (TEXT) — Link do vídeo emocional de 40s gerado para enviar à esposa/cônjuge.
- `video_d15_checklist_enviado` (BOOLEAN, Padrão: FALSE) — Disparo automático 15 dias antes do check-in com links de afiliados Mercado Livre / Amazon.

### Tabela 5: `cofre_nano_viajantes` (Programa Embaixadores KOC 2 mil a 10 mil Seguidores)
- `id_embaixador` (UUID, Chave Primária)
- `nome_criador` (TEXT)
- `instagram_handle` (TEXT) — Ex: `@apenasmis`.
- `whatsapp_criador` (TEXT) e `ddd_origem` (TEXT)
- `numero_seguidores` (INTEGER) — Foco prioritário na faixa de 2.000 a 10.000 seguidores (e micro seletivo até 50k).
- `codigo_cupom_exclusivo` (TEXT) — Ex: `MIS10`.
- `slug_vitrine_viagem` (TEXT) — Gera a página `boraviajar.com.br/roteiro/apenasmis` listando todos os guias que atenderam o criador na viagem.
- `saldo_bonus_entrada_bloqueado` (NUMERIC, Padrão: 150.00) — Bônus de R$ 150,00 creditado no cadastro (Custo D1 Zero para o caixa da plataforma), desbloqueado ao gerar 2 vendas indicadas ou reservar pacote próprio de 4+ dias.
- `saldo_cashback_disponivel` (NUMERIC, Padrão: 0.00) — Acumula 8% do valor dos pacotes comprados pelos seguidores.
- `data_expiracao_18_meses` (DATE) — Validade estrita de 18 meses a partir do crédito.

### Tabela 6: `planejador_seo_keywords` (Espelho da planilha `Planejador_Palavras_Chave_e_Polos_BoraViajar_2026.xlsx`)
- Contém as 216 palavras-chave auditadas (`guia em joão pessoa`, `piscinas naturais... tábua de marés`, `melhores praias de recife`, `melhores lugares para passear em porto seguro`, etc.) para geração automática de páginas públicas de SEO Local (estilo "Pergunte ao Especialista" do Doctoralia).

---

## 3. REGRAS DE NEGÓCIO E ALGORITMOS OBRIGATÓRIOS (ETAPAS 1 A 5)

### 3.1. Algoritmo de Arbitragem e Split Financeiro (Etapa 1 e Etapa 2)
1. **Regra Sagrada do Guia:** O guia SEMPRE recebe 100% integral do valor líquido sazonal (`Alta`, `Média` ou `Baixa` temporada) configurado para o passeio dele. Nenhuma comissão é descontada do valor base do guia.
2. **Quem Paga a Comissão é o Turista (Embutida no Preço Final da Vitrine):**
   - **No Portal Principal (`boraviajar.com.br`):** O preço exibido ao turista é `Valor_Liquido_Guia * 1.22` (+22% de taxa de tecnologia, seguro de substituição às 06:30 e roteiro inteligente). Sem opção de pechincha no chat da IA.
   - **No Link Privado da Bio do Guia (`boraviajar.com.br/@guia`):**
     - **Regra 1 (Ambiente Blindado):** É proibido exibir barra de busca para outros guias concorrentes quando o turista entra pelo link privado da bio de um guia.
     - **Regra 2 (Monopólio do Anfitrião):** Para um roteiro de vários dias, o Guia Anfitrião (dono do link) recebe 100% dos dias em que ele possui modal habilitado (ex: se ele é bugueiro, faz o Dia 2 Buggy Litoral Sul e o Dia 4 Buggy Extremo Norte). Nesses dias executados por ele mesmo vindos do link da bio dele, a taxa de conveniência para o turista é reduzida (+12%).
     - **Regra 3 (Split de 8% nos Dias dos Parceiros Complementares — Opção 3A):** Nos dias do pacote em que o turista precisa de modais que o Guia Anfitrião NÃO possui (ex: Catamarã nos Seixas, Quadriciclo ou Van de Transfer), o sistema aloca os **Parceiros de Confiança Complementares** cadastrados pelo Guia Anfitrião. Sobre esses dias de parceiros, aplica-se a taxa de +22% paga pelo turista, dividida automaticamente no gateway Asaas da seguinte forma:
       - **100% do Valor Líquido** -> Vai para o Guia Parceiro Executor;
       - **8% de Comissão Passiva de Indicação** -> Cai automaticamente no Pix do Guia Anfitrião dono do link da bio;
       - **14% Líquidos** -> Ficam no caixa da plataforma Bora Viajar!.
3. **Exemplo Oficial do Pacote Compacto de 4 Dias (líquido R$ 990,00):** um dia do Guia Titular a R$ 350,00 e três dias de parceiros somando R$ 640,00. O preço muda só conforme o canal de entrada. O líquido dos executores não muda. Os **três degraus de exibição** (avulso R$ 1.480,00 → combo R$ 1.268,50 → Passaporte VIP R$ 1.207,80 / R$ 1.172,80) estão na **§3.7.3** (Regra C4).
   - **Portal Público (`boraviajar.com.br`):** +22% sobre os 4 dias no **Degrau 3 — Passaporte VIP** (4+ passeios no roteiro). Sinal/taxa de R$ 217,80. Total do casal: **R$ 1.207,80**.
   - **Link Privado da Bio (`boraviajar.com.br/@zeno`):** +12% no dia do próprio titular no Passaporte VIP (R$ 350,00 × 12% = R$ 42,00) e +22% nos 3 dias dos parceiros (R$ 640,00 × 22% = R$ 140,80, sendo R$ 51,20 de comissão de 8% para o anfitrião e R$ 89,60 de margem de 14% para a plataforma). Sinal/taxa total de R$ 182,80. Total do casal: **R$ 1.172,80**.
   - Quem compra pelo link da bio paga R$ 35,00 a menos do que no portal (R$ 1.207,80 − R$ 1.172,80), porque só o dia do titular muda de 22% para 12% no Passaporte VIP. Os dias dos parceiros permanecem a 22% nos dois canais.
   - **Passeios avulsos (1 dia solto):** taxas do Portal na faixa base e taxa **dinâmica** na Bio conforme dia da semana (§3.7.2 — Regras C2 e C3). Não usar +22% / +12% fixos da linha acima no avulso.

### 3.2. Calendário Espelhado Google / Apple e Protocolo de Substituição às 06:30 (Etapa 1)
1. **Padronização Estrita dos Eventos de Calendário (`.ics` / Google Calendar API / Apple CalDAV):**
   - **Na Agenda do Turista:** Título = `Passeio [Modalidade] [Nome do Passeio] - Guia [Nome Fantasia do Guia]` (Ex: `Passeio Privativo Litoral Sul - Praia de Coqueirinho e Mirantes - Guia Carlos`).
   - **Na Agenda do Guia:** Título = `Passeio [Modalidade] [Nome do Passeio] - [Nome do Turista e Cônjuge]` (Ex: `Passeio Privativo Litoral Sul - Praia de Coqueirinho e Mirantes - Matheus e Milena`).
   - Ambos os eventos contêm o link do Google Maps do Hotel de embarque (ou ponto de encontro fixo), horário exato, telefone de contato e saldo financeiro a receber.
   - Para passeios compartilhados (ex: 10 vagas), o sistema atualiza o mesmo bloco na agenda do guia (`[2/10 Vagas Confirmadas]`, `[8/10 Vagas]`, `[LOTADO 10/10]`) sem travar a data antes de lotar.
2. **Linha do Tempo Anti-Furo (18:00 cascata de alocação -> 19:00 -> 20:00 -> 06:00 -> 06:30 -> 1 h antes da saída -> 30 min antes do embarque):**
   - **Das 18:00 às 19:30 da Véspera (quando aplicável):** O **Motor de Alocação** (§3.6.6) dispara as ondas de oferta aos guias até confirmar executor; em compras D-1/D-2 a confirmação deve ocorrer até 19:30 para alimentar a mensagem das 20:00.
   - **Às 19:00 da Véspera:** O Bot envia mensagem no WhatsApp do **Guia** perguntando se o dia seguinte continua livre (para agendas abertas) ou confirmando o veículo/saída (para passeios já vendidos). **No mesmo horário**, para passeios com `depende_mare_baixa` = TRUE ou sensíveis a clima/mar aberto, o sistema roda o **Plano B VIP Anti-Chuva** (§3.7.4 — Regra C5) e, se o clima impedir o passeio original, dispara ao **turista** a troca gratuita em 1 clique.
   - **Às 20:00 da Véspera:** O Bot envia ao Turista, no WhatsApp, a mensagem da véspera daquele passeio. A intenção é ele ler e imaginar o dia: mirante, parada, foto. O texto sai personalizado com os nomes de quem vai, o nome do guia previsto, o horário de saída, os lugares daquele dia e uma cena concreta do roteiro (mirante, falésia, pôr do sol ou piscina natural). A cena vem do passeio marcado. No fim, um cuidado prático curto (ex.: levar roupa seca, deixar o cooler rígido no hotel). Esta mensagem não leva placa, foto do veículo nem pedido de aprovação. Vale a mesma regra de copy da seção 3.3: prova concreta, sem jargão frio e sem o clichê "feito com amor e carinho". Modelo, com os dados reais da reserva no lugar do exemplo:
     *"Prepare-se para amanhã, Matheus e Milena. Às 8:30 o Zeno busca vocês no hotel. O buggy desce pelo litoral sul. A primeira parada é a Barra do Gramame. Depois a Praia do Amor, o Coqueirinho e o mirante do Dedo de Deus. Lá em cima o verde da falésia encontra o mar. Vale a foto de vocês dois com o vento na cara, antes de descer para a areia. A maré ajuda a entrar na água com calma. Levem roupa seca para a volta e deixem o cooler rígido no hotel. Durmam bem. Amanhã o dia começa na porta do hotel."*
   - **Às 06:00 da Manhã do Passeio:** Prazo limite para o Guia Titular confirmar reservas feitas durante a madrugada (21:00 às 05:30) ou reportar imprevisto mecânico/saúde.
   - **Às 06:01 às 06:30 (Motor de Substituição Automática):** Se o Guia Titular não confirmar até as 06:00 ou acionar imprevisto, o sistema dispara a oferta de substituição (mantendo exatamente o mesmo roteiro e preço contratado) primeiro para os **3 Parceiros de Confiança de Backup** indicados pelo próprio guia titular e, em segundo lugar, para os **Top 5 do Score de Confiabilidade de Agenda** da cidade. Às 06:30 a troca está encerrada do lado do guia. O guia de saída de manhã recebe nesse horário o recado para se preparar: roteiro, horário, ponto e quem vai. O turista não recebe WhatsApp às 06:30, não é acordado e não aprova o substituto. A agenda dele é atualizada com o guia definido, sem mensagem no WhatsApp. Passeio com saída à tarde não dispara essa mensagem das 06:30. O aviso de 1 hora antes só sai depois que o guia do dia já está definido. Se a saída for tão cedo que 1 hora antes caia dentro desta janela, a troca fecha antes desse aviso e o guia recebe o recado de preparação nesse fechamento.
   - **1 hora antes da saída:** O Bot envia ao turista um único aviso com quem vem buscá-lo, a foto, a placa e o ponto de encontro. Se o guia for o mesmo da mensagem das 20:00, o aviso confirma esse nome. Se houve troca, o texto diz o nome novo e que o roteiro e o preço não mudaram. O horário acompanha a saída daquele passeio (ex.: saída às 08:30, aviso às 07:30; saída às 07:00 por causa da maré, aviso às 06:00).
   - **30 minutos antes do horário de embarque:** O Bot envia ao turista, no WhatsApp, somente o link da localização ao vivo do guia a caminho do hotel ou do ponto de encontro, sem repetir foto, placa ou o texto da véspera. O horário acompanha a saída daquele passeio (ex.: saída às 08:30, localização por volta das 08:00). O link é do guia que ficou definido.

### 3.3. Triagem pelo Calendário Real, Gangorra Fisiológica (3B) e os 2 Vídeos (Etapa 2)
1. **Triagem Estilo Doctoralia Guiada pela Data Real da Viagem:**
   - O questionário inicial captura: (1) Destino + Datas exatas de Check-in e Check-out no calendário (seja amanhã ou daqui a 45 dias); (2) Perfil do grupo (Casal, Família, Amigos); (3) Experiências desejadas; (4) Formato (Privativo vs. Mix Inteligente); (5) Hotel/Voo.
2. **Motor de Roteiro com "Gangorra Fisiológica" Traduzida em Cuidado Tangível (Opção 3B):**
   - O sistema nunca agenda dois passeios de desgaste físico alto (`nivel_esforco_fisico > 75`, como 8h de Buggy sob sol) em dias seguidos quando há passeio náutico ou cultural no pacote. Ele intercala um dia de esforço menor e encaixa os passeios de piscinas naturais nos dias de **Maré Baixa (`0.0m` a `0.3m`)**.
   - **Regra de Copywriting Psicológico na Tela:** É proibido usar o jargão frio ("curva de fadiga térmica") e proibido usar o clichê abstrato ("feito com amor e carinho"). O sistema deve exibir selos de **Prova de Carinho Tangível**:
     - *"💛 Cuidamos do descanso de vocês: depois da adrenalina do Buggy na quinta-feira, deixamos a sexta-feira mais leve no Catamarã."*
     - *"😴 Manhã sem despertador: escolhemos o sábado para Areia Vermelha porque a maré baixa perfeita acontece às 11h20 — assim vocês dormem até mais tarde."*
     - *"🌅 Pôr do sol tranquilo: colocamos a Praia do Jacaré na quarta-feira para vocês curtirem a música a dois longe da lotação de fim de semana."*
3. **Vídeo 1 — Vídeo Emocional PRÉ-FECHAMENTO (Gatilho Marido -> Esposa):**
   - Gerado instantaneamente após o questionário (antes do pagamento!), com 35 a 40 segundos, música solar, nome do casal, cenas vibrantes dos passeios, veículos e marés de cada dia, com o botão: **`[💝 Enviar Vídeo do Nosso Roteiro para Minha Esposa / Amor no WhatsApp]`** e dois botões de fechamento imediato abaixo do vídeo (`[😍 Amei! Avisar meu amor que podemos fechar]` e `[💳 Garantir Nossas Datas Agora no Cartão ou Pix]`).
4. **Vídeo 2 — Vídeo PÓS-FECHAMENTO em "D-15" (15 Dias Antes da Viagem + Afiliados Mercado Livre / Amazon):**
   - Disparado automaticamente no WhatsApp do turista 15 dias antes do check-in, listando o Checklist Oficial do que levar para aquele destino específico (Sapatilha Aquática Neoprene para corais, Camisa UV50+, Protetor Solar, Capinha Impermeável IPX8, Óculos Polarizado, Bolsa Térmica Flexível) com os nossos links de afiliados do **Mercado Livre e Amazon**.

### 3.4. Cronograma de Lançamento, Onda 1 (18 Polos Receptivos) e Revisão Sazonal (Etapas 3, 4 e 5)

#### 3.4.0. Lançamento simultâneo para o turista (decisão do fundador)
- Na **primeira versão pública do site**, os **17 polos da Onda 1** aparecem juntos no questionário, no planejador e na vitrine de experiências — o viajante não fica preso a uma praça só.
- **Operação com pagamento/split (Asaas):** piloto reforçado em **João Pessoa**; demais praças seguem a mesma janela comercial acordada com o fundador (padrão documentado: a partir de **1º/04/2027**), sem esconder destinos na interface.
- Métricas de mercado (buscas/mês, elite, ratio): `src/data/polos-receptivos-wave1.json`.

#### 3.4.1. Taxonomia em duas camadas (inviólavel)
1. **Camada A — `macro_tipo_turismo` (tabela `guias_cadastur`):** espelha os 6 macrotipos oficiais do Cadastur/MTur (coluna já definida na Tabela 1). Usada para ranking, filtros internos e substituição às 06:30 por categoria.
2. **Camada B — `experiencia_turista` (IDs estáveis):** linguagem do turista na vitrine, no questionário e no roteiro. Lista fechada e mapeamento N:N para macrotipos em `src/lib/experiencias-turista.ts` — cada item tem `rotulo` (tela) e `fraseDeApoio` (copy e curadoria humana).
3. **Proibição:** misturar vocações incompatíveis no mesmo polo operacional (ex.: **Capitólio (eco/lago)** é polo à parte).
4. **Regra de ouro de copy:** o turista **nunca** vê nomenclatura Cadastur na interface; o guia **nunca** é obrigado a falar como o card da vitrine — o sistema faz a ponte por IDs.
5. **Minas histórica (decisão fundador):** polo `rota-do-ouro` exibe-se ao turista como **Estrada Real — Rota do Ouro**, incluindo **Tiradentes** no eixo; buscas por “Ouro Preto”, “Tiradentes” e “Estrada Real” devem convergir para o mesmo polo até haver dados próprios de Tiradentes.

#### 3.4.2. Onda 1 — 17 polos receptivos priorizados (demanda Google × oferta elite)
Fonte auditável: `src/data/polos-receptivos-wave1.json` (buscas/mês e guias 1º Sem/2026). Catálogo de produto (textos, experiências, imagens): `src/lib/polos-wave1-catalogo.ts`.

| ID polo (`polos.ts`) | Praça comercial | UF | Guias | Elite | Buscas/mês | Buscas/guia elite/mês |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| `gramado-canela` | Gramado & Canela | RS | 343 | 169 | 108.030 | 639,2 |
| `porto-de-galinhas` | Porto de Galinhas / Ipojuca | PE | 188 | 131 | 97.920 | 747,5 |
| `maceio-litoral` | Maceió & Litoral | AL | 1.697 | 1.634 | 95.030 | 58,2 |
| `porto-seguro-trancoso` | Porto Seguro & Trancoso | BA | 311 | 163 | 92.160 | 565,4 |
| `fortaleza-jeri` | Fortaleza & Jeri | CE | 722 | 314 | 92.160 | 293,5 |
| `arraial-do-cabo` | Arraial do Cabo | RJ | 141 | 109 | 90.830 | 833,3 |
| `salvador-litoral` | Salvador & Praia do Forte | BA | 604 | 320 | 86.400 | 270,0 |
| `foz-do-iguacu` | Foz do Iguaçu | PR | 1.542 | 496 | 83.700 | 168,8 |
| `maragogi-japaratinga` | Maragogi & Japaratinga | AL | 120 | 119 | 83.510 | 701,8 |
| `natal-pipa` | Natal & Pipa | RN | 1.045 | 546 | 80.640 | 147,7 |
| `joao-pessoa` | João Pessoa, Conde & Cabedelo | PB | 1.216 | 699 | 77.770 | 111,3 |
| `buzios` | Armação dos Búzios | RJ | 268 | 207 | 76.180 | 368,0 |
| `paraty-angra` | Paraty & Angra | RJ | 333 | 205 | 73.250 | 357,3 |
| `cabo-frio` | Cabo Frio | RJ | 266 | 195 | 70.320 | 360,6 |
| `recife-olinda` | Recife & Olinda | PE | 523 | 247 | 66.230 | 268,1 |
| `rota-do-ouro` | Estrada Real — Rota do Ouro (Ouro Preto, Mariana, Congonhas, Tiradentes, SJDR) | MG | 253 | 153 | * | * |
| `capitolio` | Capitólio & Cânions | MG | 85 | 52 | * | * |

\* Cluster MG: buscas Google ainda serem recortadas por município; **Tiradentes** permanece no polo Estrada Real por decisão do fundador.

**Interface:** todos os polos da tabela acima visíveis desde o go-live da Onda 1 (ver §3.4.0).

#### 3.4.3. Experiências do turista na vitrine (home)
12 cards em `src/lib/tipos-turismo-vitrine.ts`, cobrindo as vocações das 17 praças, incluindo **Cataratas**, **Mergulho**, **Ilhas/Costa Verde** e **Patrimônio vivo**. Cada card encaminha o planejador para um `poloSugeridoId` da Onda 1.

#### 3.4.3.1. Capa da home (carrossel de fotos)
O carrossel **rotaciona por todos os 17 polos**, com seletor horizontal rolável. A **ordem é dinâmica** (`src/lib/ordem-capa-dinamica.ts`): combina buscas/mês da planilha de mercado, bônus de **temporada do mês** e leve reforço ao piloto João Pessoa — quem abre o site vê primeiro o que está mais “quente” naquele período.

#### 3.4.6. Páginas para busca no Google (estratégia faseada — decisão fundador)
- **Termos secundários JP:** `src/data/ancora-joao-pessoa-termos.json` (9 clusters, ~110 variações mapeadas; exibição compacta em `<details>` na âncora).
- **Imagens públicas JP:** `src/data/ancora-joao-pessoa-imagens.json` + pasta `public/imagens/ancora-jp/` (Wikimedia quando disponível; substituição editorial obrigatória com crédito).
1. **Modelo-mestre:** lapidar **uma página âncora de João Pessoa e arredores** (Conde, Cabedelo, Lucena) com layout de excelência antes de replicar nas outras 16 praças.
2. **Réplica:** cada praça ganha **1 página âncora** no mesmo molde, só depois da aprovação do fundador no piloto PB.
3. **Pacote profundo PB:** as demais frases da planilha (216 temas) para Paraíba entram **após** a âncora estar aprovada — não publicar escala nacional com layout provisório.
4. **Página âncora candidata inicial:** slug `guia-em-joao-pessoa` (ajustável com o fundador).

#### 3.4.4. Gatilho de Reajuste Anual de Preços
O Bot chama os guias para atualizar preços de Alta, Média e Baixa temporada sempre no mês mais ocioso de cada região (Maio na Paraíba/Nordeste litorâneo; Fevereiro/Março em Minas Gerais e Serra Gaúcha; calendário específico para Foz/PR a definir).

#### 3.4.5. Aliases de URL legados
- `serra-gaucha` → `gramado-canela`
- `minas-gerais` → `rota-do-ouro`
- `ouro-preto` / `tiradentes` → `rota-do-ouro`

### 3.5. Página Oficial do Guia: Vídeo de Boas-Vindas e Barra do Modo Dono
1. **Vídeo de Boas-Vindas do Perfil (15 segundos):** Na página `boraviajar.com.br/@handle`, o perfil do guia exibe um anel com o vídeo vertical curto gravado por ele (`video_boas_vindas_perfil_url`), apresentando o trabalho e o veículo. Esse vídeo é a apresentação fixa do perfil. Ele não substitui o Vídeo Emocional de 35 a 40 segundos de antes do pagamento, nem o vídeo de preparação enviado 15 dias antes da viagem.
2. **Barra do Modo Dono (visão exclusiva do próprio guia):** Quando o guia abre a própria página autenticado pelo link seguro do WhatsApp dele, o topo mostra uma barra de controle de bolso, sem digitação. O turista não vê essa barra. As cinco funções são:
   - **Venda na areia:** `[ Bloquear Amanhã ]` trava a data privativa. `[ -1 Vaga ]` e `[ +1 Vaga ]` abatem ou devolvem assentos vendidos presencialmente.
   - **Cobrança express:** `[ Gerar Cobrança Express para Cliente do Meu WhatsApp ]` monta o card oficial do passeio, com o valor líquido definido pelo guia, e envia no chat daquele cliente. O pagamento, o voucher com horário, a foto do veículo e os eventos na agenda do casal e do guia seguem as mesmas regras da venda feita na página.
   - **Edição fácil:** `[ Modo Edição Fácil na Tela ]` libera a edição direta de texto, paradas, fotos, vídeos e dos valores de alta, média e baixa temporada, mostrando como referência a mediana dos guias da mesma cidade. Passeio novo entra por áudio ou por texto colado.
   - **Esquadrão e extrato:** o painel mostra o saldo em reais já recebido nos 8% dos passeios de parceiros e permite gerenciar os 3 parceiros de backup das 06:30 e os 3 parceiros complementares de pacote.
   - **Collab:** `[ Aceitar Nano-Viajantes Verificados (Tarifa Collab -30% por 3 Stories) ]` liga ou desliga o campo `aceita_collab_influencer_30off`.
   - **Índice de Guia Organizado (visível ao guia):** barra gamificada no Painel de Bolso (ver §3.6.2). Incentiva manter a agenda Google/Apple conectada e registrar bloqueios manuais de passeios vendidos por fora (`Venda na Areia`), para subir de nível na vitrine interna. O turista não vê o índice nem a Taxa Tau; só o guia vê a barra e o nível exibido (Ouro, Prata, Diamante).

### 3.6. Motor Matemático de Alocação, Cascata de Mérito e Elasticidade de Longevidade (da Escassez à Hiper-Escala)

Esta seção governa **quem executa cada passeio**, **em qual ordem o sistema oferece a vaga** e **como a fila se adapta** conforme a cidade cresce de poucos guias a centenas. O motor é único; as regras de split financeiro da §3.1 permanecem invioláveis. O motor consome: `tier_qualidade_guia`, `score_confiabilidade_agenda`, `nota_score_0_100`, agenda sincronizada (`calendario_sync_url`), bloqueios do Modo Dono, `esquadrao_parceiros_confianca`, `origem_venda`, antecedência da compra, perfil do grupo, bairro de embarque do hotel e contagem `N` de guias ativos por **município + modal** (Cadastur ativo, perfil reivindicado, certificado válido, opt-out LGPD falso).

**Fases da praça (para Tau e elasticidade):**
- **Fase Escassez:** menos de 12 guias ativos na cidade/modal.
- **Fase Tração:** de 12 a 29 guias ativos na cidade/modal.
- **Fase Abundância:** 30 ou mais guias ativos na cidade/modal (dispara também o fatiamento em pelotões da §3.6.5).

**Score_Mérito (0–100, interno):** pontuação usada na equação de despacho. Combina `tier_qualidade_guia` (Diamante pesa mais que Ouro), `score_confiabilidade_agenda`, completude do perfil (`nota_score_0_100`), taxa de confirmação na cascata e avaliações pós-passeio. Não é exibido ao turista; o turista vê apenas o selo de nível (Diamante, Ouro, etc.).

#### 3.6.1. Arquitetura de Dupla Porta e Governança dos Parceiros da Bio

**Porta 1 — Portal público e Google Ads (`origem_venda` = `PORTAL_BUSCA_DOCTORALIA`):**
1. O turista reserva com a garantia institucional **"Operado por Guia Credenciado Nível Diamante"** (sem paralisia de escolha: não precisa escolher nome na vitrine) **ou** escolhe um guia específico na vitrine, se quiser.
2. O sistema aloca o profissional via **Agenda Sincronizada** e **Cascata de Mérito** (§3.6.3 a §3.6.6), respeitando a matriz de risco (§3.6.4).
3. **Revelação imediata na Porta 1:** assim que o guia **confirma** a vaga na cascata, o turista recebe no app/WhatsApp o **nome**, **número Cadastur**, **foto** e **placa/modelo do veículo** do guia alocado. Isso é independente da mensagem da véspera das 20:00 (§3.2) e do aviso operacional de 1 hora antes da saída.
4. **Taxa:** +22% embutidos no preço final exibido, conforme §3.1.

**Porta 2 — Link privado da bio do guia (`origem_venda` = `LINK_BIO_PRIVADO_GUIA`):**
1. **100% exclusivo do Guia Anfitrião** (`id_guia_anfitriao_origem`) nos **dias e modais** que ele opera. Taxa do dia do titular: **+12%** sobre o líquido daquele dia, conforme §3.1.
2. Nos **dias complementares** do pacote (Catamarã, Van, Quadriciclo, Transfer) ou em **substituição às 06:30** (§3.2), o sistema aciona primeiro os **3 Parceiros de Confiança** cadastrados em `esquadrao_parceiros_confianca` (`tipo_parceria` = `COMPLEMENTAR_PACOTE_MULTIDIA` ou `BACKUP_MESMA_CATEGORIA_0630`, conforme o caso), na `ordem_prioridade` 1 → 2 → 3.
3. Sobre os dias executados por parceiro (não pelo titular), a taxa ao turista permanece **+22%**, com split: **100% líquido ao executor**, **8% de comissão passiva no Pix do Guia Anfitrião**, **14% à plataforma** (§3.1).

**Trava silenciosa de segurança na Porta 2:**
- Se qualquer Parceiro de Confiança indicado pelo dono da página tiver **`score_confiabilidade_agenda` menor que 70** **ou** não responder dentro do **cronômetro da onda** vigente (§3.6.6), o sistema **substitui automaticamente** esse parceiro por um **Guia Diamante** da fila oficial da praça/modal, sem aviso público ao turista de que houve troca de fila interna.
- O **repasse de 8% de comissão passiva para o Guia Anfitrião dono do link permanece intacto**, mesmo quando quem executa for o substituto Diamante da fila oficial (o anfitrião não perde a indicação financeira por falha do parceiro escolhido).

#### 3.6.2. Progressão visível de agenda vs. trava oculta anti-carona (Taxa Tau)

**Visível ao guia no Painel de Bolso:**
- Barra gamificada **"Índice de Guia Organizado"**, ligada ao uso honesto da agenda: conexão Google/Apple ativa, confirmações pontuais e registro de bloqueios de venda externa via `[ Bloquear Amanhã ]` / vagas do Modo Dono (**"Venda na Areia"**).
- O guia sobe de nível na barra ao manter a agenda sincronizada e declarar bloqueios manuais em vez de esconder corridas vendidas por fora.

**Regra oculta no backend — Taxa de Reciprocidade Tau:**
- O sistema calcula nos bastidores, por guia, nos **últimos 45 dias corridos:**

  `Tau = Vendas_Pagas_na_Plataforma / (Vendas_Pagas_na_Plataforma + Bloqueios_Externos_Manuais)`

  onde **Vendas_Pagas_na_Plataforma** são reservas com pagamento confirmado via Bora Viajar! e **Bloqueios_Externos_Manuais** são bloqueios de data/vaga registrados pelo guia no Modo Dono sem venda correspondente na plataforma (proxy de venda na areia).

- **Piso mínimo de Tau por fase da praça** (na cidade/modal do guia):
  - Fase Escassez: **0,15**
  - Fase Tração: **0,20**
  - Fase Abundância: **0,25**

- Se **Tau < piso da fase**, o **multiplicador do bônus de organização cai a zero** e o guia fica **travado no nível Ouro ou Prata** na fila e na vitrine interna — **não sobe a Diamante** — impedindo uso do software apenas como agenda particular gratuita sem converter vendas pela plataforma.
- O turista **nunca** vê Tau nem a trava; só o guia vê a barra e mensagens de melhoria no Painel de Bolso.

#### 3.6.3. Equação de despacho, prioridade do 1º passeio/sábado e amortecedor elástico de longevidade

**Peso de prioridade na fila** (maior peso = mais chance de receber a oferta na cascata):

`Peso = [Score_Mérito × Phi_Preco × (1 + Bônus_Primeiro_Passeio + Bônus_Sábado_Feriado + Bônus_Urgência)] / [1 + (Lambda_N × Corridas_Recebidas_Na_Semana)]`

  onde **`Phi_Preco`** = 1 se o preço estiver dentro do teto justo; caso contrário segue a fórmula da **§3.7.1** (Regra C1).

- **Bônus_Primeiro_Passeio:** incremento aplicável quando o item é o **1º dia do roteiro** do turista (ver também matriz §3.6.4 item d).
- **Bônus_Sábado_Feriado:** incremento em sábados e feriados municipais/estaduais cadastrados para o polo.
- **Bônus_Urgência:** incremento em compras com antecedência **D-1**, **D-2** ou **menos de 24 horas** (cruzado com §3.6.7).
- **Corridas_Recebidas_Na_Semana:** corridas **aceitas e concluídas** pelo guia na semana corrente (segunda 00:00 a domingo 23:59, fuso da praça).

**Coeficiente de rotação semanal Lambda_N** (elasticidade por tamanho da base):

`Lambda_N = 0,08 × ln(N)`

onde **N** = total de guias **ativos** naquele **município + modal** (mesma definição do cabeçalho da §3.6).

- Com **N pequeno** (lançamento), **Lambda_N** é baixo: os melhores podem receber **várias corridas** na semana sem a fila “travar” artificialmente.
- Com **N grande** (centenas de guias), **Lambda_N** sobe: as corridas **rodem de forma equilibrada** entre todo o pelotão Diamante (e demais níveis liberados pela matriz).

#### 3.6.4. Matriz de risco e incubadora de novos guias

O motor sorteia ou oferece a vaga dentro dos percentuais abaixo, **depois** de ordenar candidatos elegíveis pelo **Peso** (§3.6.3) dentro de cada faixa de nível:

| Cenário | Diamante | Ouro | Incubadora |
|--------|----------|------|------------|
| **a)** Terça a quinta, compra com **4+ dias** de antecedência, a partir do **2º dia** do roteiro | 40% | 35% | 25% |
| **b)** Sexta ou domingo, **3+ dias** de antecedência | 65% | 25% | 10% |
| **c)** Sábado ou feriado, **2 dias** de antecedência | 85% | 15% | 0% |
| **d)** **1º passeio** do roteiro do turista **ou** compra de **véspera (D-1)** | 100% | 0% | 0% |
| **e) Transbordo automático (auto-overflow de escassez)** | — | — | — |

**Incubadora de Novos Guias:**
- Reserva oportunidade calibrada para guias **recém-cadastrados** que completaram **100% do perfil** (`nota_score_0_100` = 100 e `perfil_reivindicado` = TRUE).
- Conta apenas as **5 primeiras corridas** concluídas com sucesso de cada guia na incubadora; depois disso o guia concorre só pelas faixas Diamante/Ouro conforme mérito e Tau.

**Regra e) — Transbordo automático de escassez:**
- Se a cidade/modal estiver na **Fase Escassez** (**N < 12** guias ativos) **e** todos os guias **Diamante elegíveis** já estiverem **ocupados** na data/modal, o sistema **destrava imediatamente** vagas para **Ouro** e **Incubadora** naquela data, garantindo **100% de atendimento** ao turista (sem recusar a reserva por falta de Diamante livre).

#### 3.6.5. Fatiamento celular para hiper-escala (centenas de guias)

Quando uma cidade ultrapassar **30 guias ativos no mesmo modal**, o motor deixa de usar uma única fila global e **divide automaticamente** em **Pelotões Micro-Regionais (Pods)** de **no mínimo 15 e no máximo 27 guias** cada, conforme:
1. **Bairro de embarque** do hotel do turista (ex.: Cabo Branco, Tambaú, Manaíra, Bessa em João Pessoa).
2. **Perfil da viagem** capturado no questionário (§3.3): Casal Aventura, Família/Crianças, Acessibilidade/Idosos, Histórico-Religioso.

Dentro de cada Pod, aplicam-se as mesmas regras de Peso, Lambda_N, matriz de risco e cascata. O objetivo é evitar congestionamento psicológico e operacional quando a base passar de centenas de guias.

#### 3.6.6. Cronômetro de cascata noturna (18:00 às 19:30) antes do cartão das 20:00

A cascata de **confirmação de quem executa o passeio na véspera** (ou no dia, conforme antecedência) roda **antes** da mensagem da véspera das **20:00** (§3.2). O guia alocado na cascata deve estar definido a tempo de alimentar o texto das 20:00 com nome e roteiro corretos.

**Compras com 3 ou mais dias de antecedência** (janela noturna padrão, soma 225 min se todas as ondas forem usadas):
| Onda | Alvo | Prazo |
|------|------|-------|
| Onda 1 | Guia Top 1 da fila (maior Peso elegível) | **90 min**, disparo **18:00** → limite **19:30** |
| Onda 2 | Próximo elegível | **60 min** |
| Onda 3 | Próximo elegível | **45 min** |
| Onda 4 | **Top 3 simultâneos** | **30 min** (primeiro a confirmar leva) |

**Compras de véspera D-1 e D-2** (o cartão das 20:00 **deve** sair; soma **90 min** entre 18:00 e 19:30):
| Onda | Prazo | Janela horária |
|------|-------|----------------|
| Onda 1 | **40 min** | 18:00 – 18:40 |
| Onda 2 | **25 min** | 18:40 – 19:05 |
| Onda 3 | **15 min** | 19:05 – 19:20 |
| Onda 4 | **10 min**, disparo **simultâneo** ao Pelotão Diamante livre | 19:20 – 19:30 |

**Compras de última hora** (após **19:30** do dia anterior **ou** no próprio dia do passeio):
| Onda | Prazo |
|------|-------|
| Onda 1 | **12 min** |
| Onda 2 | **10 min** |
| Onda 3 | **8 min** |
| Onda 4 | **5 min** |

Em todas as ondas, a mensagem ao guia no WhatsApp segue o protocolo anti-furo; em reservas **< 24 h** (§3.6.7), o **Prêmio Extra de Prontidão** aparece **no topo** do texto.

**Encadeamento com §3.2:** se a compra for D-1/D-2, a cascata das 18:00–19:30 **precisa** encerrar com guia confirmado até **19:30** para a mensagem da véspera das **20:00** sair com dados corretos. A foto/placa definitiva para o turista na Porta 1 pode já ter sido enviada na confirmação (§3.6.1); o aviso de 1 hora antes da saída (§3.2) permanece para o dia do passeio.

#### 3.6.7. Prêmio financeiro de prontidão (reservas de última hora < 24 horas)

1. Em reservas com **menos de 24 horas** entre o pagamento confirmado e o **início do passeio**, o checkout aplica **Taxa de Reserva Expressa de +8%** sobre o **valor líquido base** daquele passeio (não altera a regra sagrada: o guia continua recebendo 100% do líquido contratado **mais** o prêmio abaixo).
2. Desse **+8% adicional pago pelo turista**:
   - **64%** vão integralmente como **"Prêmio Extra de Prontidão"** para o **guia que aceitar na cascata e concluir** a corrida com êxito;
   - **36%** ficam como **margem adicional da plataforma** sobre essa taxa expressa.
3. **Exemplo oficial** (líquido base R$ 350,00): +8% = R$ 28,00; **64%** = **R$ 17,92** (arredondamento comercial **R$ 18,00**) ao guia; **36%** = **R$ 10,08** (arredondamento comercial **R$ 10,00**) à plataforma.
4. O aviso no WhatsApp do guia na cascata destaca o **valor do bônus financeiro no topo** da mensagem para acelerar o aceite imediato.
5. O split no gateway Asaas deve segregar prêmio de prontidão, líquido do passeio, taxa canal (12%/22%) e comissões de anfitrião (8%) conforme §3.1, sem descontar o prêmio do líquido base do guia.

### 3.7. Módulo de Engenharia Tarifária, Efeito Chamariz de Duplo Corte, Trava Anti-Ganância e Seguro Climático (Regras C1 a C5)

Este módulo governa **como os preços são sugeridos, limitados, escalonados por dia da semana, empilhados no pacote** e **como o clima entra no checkout e na véspera**. A **Regra Sagrada do Guia** (§3.1) permanece: o guia recebe **100% do líquido contratado** daquele passeio, **incluindo adicionais de quinta/sexta/fim de semana** quando aplicáveis; a plataforma e o turista arcam com taxas e engenharia de vitrine, nunca com desconto no líquido do guia.

**Referência externa de mercado (pacote 4 dias, João Pessoa):** agências tradicionais **R$ 1.650,00** (comparativo de exibição). O motor usa mediana auditada por cidade/modal/temporada para onboarding e para `Phi_Preco`.

#### 3.7.1. Regra C1 — Trava anti-ganância e sugestão de preços sazonais (WhatsApp e app)

**Onboarding Ping-Pong (WhatsApp) e Painel Modo Dono:**
1. O sistema **nunca** faz pergunta aberta de preço sem referência.
2. Ao cadastrar `valor_liquido_guia_baixa`, `valor_liquido_guia_media` e `valor_liquido_guia_alta` (Tabela 2), o Bot/app **já sugere os 3 valores auditados daquela cidade/modal**:
   - **Baixa Temporada:** **−15%** da mediana auditada em temporada média (**base 100%**).
   - **Média Temporada:** **100%** (referência da praça).
   - **Alta Temporada:** **+30%** sobre a base 100%.
3. Exibe **simulador simples de renda mensal provável** demonstrando que o preço justo (na faixa sugerida) gera até **16× mais faturamento mensal** do que tentar cobrar preço de agência tradicional fora do padrão da praça. O simulador usa volume médio de corridas Diamante da cidade como premissa (documentada no backend, não editável pelo guia na demo).

**Amortecedor de fila por sobrepreço (`Phi_Preco`):**
- O guia é **livre** para editar o preço líquido.
- Se o valor líquido cadastrado (na temporada vigente) for **mais de 10% acima da mediana auditada** da cidade para aquele modal:
  - Defina **Preço_Referência** = mediana auditada (temporada média).
  - Defina **Teto_Justo** = `Preço_Referência × 1,10`.
  - O multiplicador na fila do **Portal** (cruzado com §3.6.3) é:

    `Phi_Preco = exp(−12 × ((Preço_Guia − Teto_Justo) / Preço_Referência)²)`

  - O **Peso** efetivo do guia na fila do Portal multiplica-se por `Phi_Preco` (0 a 1).
- **Exemplo oficial (SPEC):** passeio cujo padrão é **R$ 350,00** líquidos; guia cadastra **R$ 600,00** → `Phi_Preco = **0,0108**` (praticamente **fim da fila** no Portal).
- `Phi_Preco` **não** oculta o perfil do guia na Bio (Porta 2); afeta sobretudo **alocação Porta 1**.

**Trava dura de vitrine (Hard Cap):**
- O sistema **bloqueia o salvamento** de qualquer cadastro cujo **preço final de vitrine** (líquido + taxas + adicionais do dia, conforme canal) ultrapasse **85%** do **preço médio praticado pelas agências tradicionais** naquela praça para o **mesmo tipo de passeio/modal** (fonte: tabela de benchmark auditada por polo, atualizada na revisão sazonal §3.4.4).

#### 3.7.2. Regras C2 e C3 — Escada progressiva de dia da semana e variação dinâmica na Bio

Aplica-se somente a **compras avulsas** (**1 único passeio solto**, sem Passaporte VIP de §3.7.3). Objetivo: remunerar melhor o guia nos dias quentes e **reduzir fuga para "venda na areia"**, aumentando margem da plataforma onde a demanda permite.

| Faixa | Dias | Líquido do guia | Portal (taxa ao turista) | Link da Bio (taxa dinâmica ao turista) |
|-------|------|-----------------|--------------------------|----------------------------------------|
| **a) Vale de demanda** | Segunda a quarta | Líquido base da temporada + **bônus de saída única** (tabela municipal) | Faixa **base** de alocação unitária (taxa portal avulso; não o +22% do pacote) | **12,0%** |
| **b) Aquecimento** | Quinta-feira | Líquido base + **adicional progressivo de quinta** no líquido | Idem faixa avulso portal | **12,5%** |
| **c) Pré-pico** | Sexta-feira | Líquido base + **adicional de sexta** no líquido | Idem | **13,5%** |
| **d) Pico máximo** | Sábado, domingo e feriados cadastrados | Líquido base + **adicional máximo de fim de semana** no líquido | Idem | **14,5%** |

- Os **adicionais de quinta/sexta/fim de semana** entram no **líquido do guia** (turista paga embutido na vitrine avulsa).
- **Feriados** seguem a mesma linha do fim de semana (pico máximo).
- No **Passaporte VIP** (4+ passeios), a Regra C4 **isenta 100%** desses adicionais no Degrau 3 (ver §3.7.3c).

#### 3.7.3. Regra C4 — Engenharia psicológica do efeito chamariz e duplo corte no pacote

**Referência de ancoragem:** agências tradicionais **R$ 1.650,00** (4 dias comparáveis).

**Base líquida oficial do exemplo João Pessoa (4 dias):**
| Dia | Passeio | Líquido base |
|-----|---------|----------------|
| Quinta | Buggy Sul | R$ 350 |
| Sexta | Praia Bela | R$ 300 |
| Sábado | Litoral Norte | R$ 240 |
| Domingo | Catamarã Seixas | R$ 100 |
| **Total líquido executores** | | **R$ 990** |

**a) Degrau 1 — Tarifa avulsa solta (1 passeio isolado, sem pacote):**
- Inclui: adicional de **saída única** do guia + adicional de **quinta/sexta/fim de semana** (§3.7.2) + **taxa de alocação unitária** da plataforma (portal avulso).
- Preços **individuais avulsos exibidos no site** (exemplo oficial):
  - Quinta: **R$ 520,00**
  - Sexta: **R$ 450,00**
  - Sábado: **R$ 360,00**
  - Domingo: **R$ 150,00**
- **Soma real dos 4 avulsos = R$ 1.480,00** (ainda **R$ 170,00** abaixo dos R$ 1.650,00 das agências tradicionais).

**b) Degrau 2 — Tarifa combo parcial (2 a 3 passeios no carrinho):**
- Corta a taxa unitária avulsa e reduz o equivalente dos 4 itens de **R$ 1.480,00** para **R$ 1.268,50**, com composição oficial:
  - 3 primeiros passeios terrestres: **R$ 444,50** + **R$ 381,00** + **R$ 308,00** = **R$ 1.133,50**
  - 4º passeio (catamarã): **R$ 135,00** (ainda não “destravado” como VIP completo se o carrinho tiver só 3 itens — o 4º valor entra no total do combo quando no carrinho; com 3 itens o total exibido é **R$ 1.133,50**).

**c) Degrau 3 — Passaporte VIP Férias Completas (4 ou mais passeios no roteiro):**
- **Isenção de 100%** dos adicionais de quinta/sexta/fim de semana (volta ao líquido base R$ 990,00 dos executores).
- Taxa oficial de **pacote**: **+22%** no Portal Público; **+12%** no dia do Guia Titular e **+22%** nos Parceiros quando comprado pelo Link da Bio (§3.1).
- Totais finais oficiais: **R$ 1.207,80** (Portal) e **R$ 1.172,80** (Bio).

**d) Exibição obrigatória de duplo corte no checkout (roteiro 4 dias):**
- Valor avulso **riscado:** **R$ 1.480,00**
- Valor combo parcial **riscado:** **R$ 1.268,50**
- Preço final destravado:
  - **Portal:** **R$ 1.207,80** — economia exibida **R$ 272,20** sobre o avulso e **R$ 442,20** sobre agências.
  - **Bio:** **R$ 1.172,80** — economia exibida **R$ 307,20** sobre o avulso e **R$ 477,20** sobre agências.

**e) Gatilho de custo marginal do 4º passeio na interface:**
- Com **3 passeios** no carrinho (total combo **R$ 1.133,50**), o sistema exibe card pulsante obrigatório:

  *"Adicione o 4º passeio (Catamarã Seixas, valor avulso R$ 150,00) para ativar o Passaporte VIP e pague apenas **+R$ 74,30** no Portal (ou apenas **+R$ 39,30** pelo Link da Bio do Guia) pelo 4º dia completo do casal!"*

  (Diferenças: R$ 1.207,80 − R$ 1.133,50 = R$ 74,30; R$ 1.172,80 − R$ 1.133,50 = R$ 39,30.)

#### 3.7.4. Regra C5 — Índice de probabilidade climática no checkout e Plano B VIP Anti-Chuva às 19:00

**No momento da reserva (checkout / fechamento):**
1. Passeios que dependem de **mar aberto**, **limpidez de corais** ou **visibilidade de cânions** (`depende_mare_baixa` = TRUE ou flag `sensivel_clima_mar` no passeio) exibem o **Índice Histórico de Sol e Água Cristalina** daquele mês na praça (ex.: Outubro/Novembro no Nordeste = **94% a 95%**; Abril a Junho = **45% a 58%**). Fonte: série histórica municipal (INEA/CHM/Marinha + observações locais), atualizada na revisão sazonal.
2. Toda reserva nesses passeios inclui **gratuitamente** o **Selo Seguro Climático Bora Viajar!** no voucher e no checkout (sem custo extra ao turista).

**Às 19:00 da véspera (§3.2):**
1. A **API meteorológica/marítima** integrada avalia chuva forte, vento impeditivo da Marinha ou água turva pós-temporal **impeditivos** para aquele passeio.
2. Se o passeio **não puder ocorrer com segurança/qualidade**, o Bot do WhatsApp envia **automaticamente ao turista** (em paralelo à mensagem de confirmação do guia) a opção **Troca Gratuita em 1 Clique** para **Rota Terrestre / Histórica / Gastronômica VIP equivalente** daquela cidade, com o **mesmo guia** ou **parceiro da rede** (§3.6 / `esquadrao_parceiros_confianca`), **preservando o valor pago** e a experiência (sem cancelamento involuntário).
3. Se o turista aceitar em 1 clique, o voucher, a agenda espelhada e a mensagem das 20:00 (§3.2) são **reemitidos** com o novo roteiro; o líquido dos executores é **realocado** conforme o passeio substituto (diferença de líquido, se houver, não cobrada do turista no Plano B).
4. Se o clima estiver **favorável**, nenhuma mensagem de troca é enviada; segue o fluxo normal da véspera.

**Copy obrigatório:** prova concreta do índice (percentual e mês), sem jargão médio (“probabilidade estatística de insolação”) e sem clichê abstrato; selo como **benefício incluído**, não como venda de seguro à parte.

#### 3.7.5. Polo piloto João Pessoa — escopo cortado (Fase 1) e fonte de dados

**Fonte única de implementação:** `src/data/cities/joao-pessoa-pb.seed.ts` (`JOAO_PESSOA_MASTER_CONFIG`), alinhado a esta seção.

**Explicitamente fora do escopo nesta fase (backlog):**
- Passeios de **encaixe com mala no porta-malas** para turista recém-chegado (vetado: prioridade é descanso no hotel).
- Módulo de **custos ocultos / day-use** de hotel (Fase 2).
- Checklists operacionais completos: no catálogo de passeios permanece apenas o campo opcional `smartChecklist?: string[]`; o preenchimento exaustivo ocorre somente na etapa futura de mapeamento de **100%** dos passeios da praça.

#### 3.7.6. Micro-surge (demanda explosiva) com teto combinado 1,45x

Em janelas de **micro-surge** cadastradas em `microSurgeEvents`, aplica-se sobre o multiplicador sazonal mensal (`seasonalMultiplier` do seed climatológico) um **surgeMultiplier** do evento, com **teto único anti-abuso** versus agências tradicionais:

`multiplicadorFinal = Math.min(1,45, seasonalMultiplier × surgeMultiplier)`

Implementação de referência no seed: `calcularMultiplicadorMicroSurgeFinal()` e constante `MICRO_SURGE_COMBINED_CEILING = 1.45`.

**Eventos oficiais João Pessoa (8):**
| ID | Evento | Regra de período | Surge | Nota de teto (ex. alta 1,29x) |
|----|--------|------------------|-------|-------------------------------|
| MS-JP-01 | Réveillon da Orla | 27/12–03/01 | 1,20x | Final **1,45x** (teto) |
| MS-JP-02 | Carnaval | Sexta → quarta de cinzas | 1,15x | Final **1,45x** (teto) |
| MS-JP-03 | Pré-Carnaval / Muriçocas | Semana anterior ao Carnaval | 1,10x | Final **1,42x** |
| MS-JP-04 | Feriados Maré Ouro | 12/10, 02/11, 15/11, 20/11 | 1,12x | Final **1,44x** |
| MS-JP-05 | Semana Santa & Tiradentes | Março/abril | 1,15x | Limitado pelo teto 1,45x |
| MS-JP-06 | Festa das Neves / Aniversário JP | 01/08–05/08 | 1,12x | Limitado pelo teto 1,45x |
| MS-JP-07 | FDS maré astronômica extrema | Baixa-mar diurna ≤ 0,2 m (08h–13h) | 1,10x | Limitado pelo teto 1,45x |
| MS-JP-08 | Pico São João | 20/06–25/06 | 1,25x | Neutraliza junho 0,86x → **~1,08x** efetivo |

#### 3.7.7. Travas de fechamento e bloqueios viários (`mandatoryClosuresAndLocks`)

O **Planejador Inteligente** e o **Bot do WhatsApp** devem interpretar as travas **LOCK-01** a **LOCK-09** do seed antes de confirmar horário, rota ou voucher:

| Lock | Resumo operacional |
|------|-------------------|
| LOCK-01 | Av. Cabo Branco e Tambaú: carros bloqueados **05h–08h**; embarques via ruas transversais antes das 08h. |
| LOCK-02 | Centro Cultural São Francisco: **fechado segunda** — bloquear visita interna no JP-08. |
| LOCK-03 | Estação Cabo Branco (Niemeyer): **fechada segunda**. |
| LOCK-04 | Hotel Globo: última entrada **17h15** — iniciar JP-08 **≤ 13h30**. |
| LOCK-05 | Pôr do sol **17h15–17h45** — embarque JP-07 (Jacaré) **≤ 16h00**; WhatsApp **15h00**. |
| LOCK-06 | Balsa Cabedelo–Costinha (JP-05): domingos/feriados, retorno **≤ 15h45** ou desvio rodoviário. |
| LOCK-07 | Areia-PB (Teatro Minerva / museus): **fechado segunda** — JP-09 terça–domingo. |
| LOCK-08 | Epitácio Pessoa/Orla: bloqueios **≥ 15h** (Muriçocas; Réveillon **31/12**). |
| LOCK-09 | Centro Histórico: interdições Festa das Neves (**27/07–05/08**). |

#### 3.7.8. Matriz de adequação por perfil (0–5) e acessibilidade real

Cada passeio **JP-01** a **JP-10** carrega `profileAndAccessibility` com:
- `scores0to5`: `{ coupleRomantic, familyWithBabiesKids, seniorsReducedMobility, adventureAdrenaline, cultureHistoryGastro }` (inteiros 0–5).
- `accessibilityFlags`: ar-condicionado, escada de embarque, terreno de areia, minutos sem parada, cadeira de rodas, alerta de vibração para gestantes, alternativa em carro fechado climatizado.

**Matriz auditada (ordem das chaves acima):**
JP-01 `[5,3,2,5,2]` · JP-02 `[4,4,2,5,2]` · JP-03 `[5,4,3,2,4]` · JP-04 `[5,4,2,2,1]` · JP-05 `[5,3,2,5,3]` · JP-06 `[4,4,2,2,1]` · JP-07 `[5,5,5,1,4]` · JP-08 `[4,4,5,1,5]` · JP-09 `[5,4,4,2,5]` · JP-10 `[5,5,5,0,1]`.

**Regras UX do Planejador:**
1. Se o turista marcar **Gestante** ou **Idoso / Mobilidade Reduzida**, o algoritmo **bloqueia** passeios com `pregnancyVibrationAlert: true` (JP-01 Buggy, JP-02 Quadriciclo, JP-05 Buggy).
2. Bloqueia também passeios com `seniorsReducedMobility ≤ 2`, exceto quando houver substituto explícito na interface.
3. Quando `closedCarAlternativeAvailable: true`, oferecer versão adaptada em **carro fechado climatizado** (Spin/SUV).
4. **Destaque prioritário:** JP-07 (Jacaré — rampa plana) e JP-08 (City Tour SUV) para perfis de mobilidade reduzida.

#### 3.7.9. Arquitetura SEO — 10 camadas, 120 clusters, 26 rotas canônicas

Array oficial: `seoArchitecture10Layers` no seed de João Pessoa (detalhe de clusters em `joao-pessoa-pb-seo-architecture.ts`, referenciado pelo master config).

| Camada | Nome | Clusters | Rotas |
|--------|------|----------|-------|
| 1 | Transacional direta | 12 | 5 |
| 2 | Batalhas “A vs B” | 14 | 5 |
| 3 | Sazonal mês a mês, chuva e marés | 18 | 3 |
| 4 | Micro-locais e praias | 18 | 4 |
| 5 | Roteiros por duração e dia da semana | 10 | 2 |
| 6 | Perfis, acessibilidade e restrições | 12 | 2 |
| 7 | Onde ficar e logística urbana | 10 | 2 |
| 8 | Orçamento, Pix e antigolpe | 10 | 1 |
| 9 | Megaeventos locais e feriados | 8 | 1 |
| 10 | Bate-voltas e corredor regional | 8 | 1 |
| **Total** | | **120** | **26** |

**Regra anti-canibalização (obrigatória):** nunca gerar **120 páginas rasas** isoladas. Todos os clusters apontam para **uma das 26 rotas canônicas** (média ≈ 4,62 clusters por rota), alimentando títulos **H2/H3**, blocos comparativos, pílulas internas de navegação e schemas JSON-LD: `TouristDestination`, `FAQPage`, `BreadcrumbList` (por rota, conforme flags no seed).
