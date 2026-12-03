-- =====================================================================================
-- TUCTOUR — supabase/schema.sql
-- Cria as 6 tabelas da Seção 2 do SPEC.md no banco Supabase (PostgreSQL).
--
-- COMO USAR: cole este arquivo INTEIRO no "SQL Editor" do Supabase e clique em "Run".
-- Pode rodar uma segunda vez sem medo: ele usa "IF NOT EXISTS" e não apaga nada.
--
-- Ordem de criação (importa por causa das ligações entre tabelas):
--   1) guias_cadastur                  4) cofre_nano_viajantes
--   2) passeios_guia                   5) reservas_e_pacotes
--   3) esquadrao_parceiros_confianca   6) planejador_seo_keywords
-- (No SPEC a Tabela 4 é "reservas" e a 5 é "cofre"; aqui o cofre vem antes porque a
--  reserva aponta para ele. Os nomes e as colunas são exatamente os do SPEC.)
-- =====================================================================================


-- =====================================================================================
-- TABELA 1: guias_cadastur
-- Espelho da planilha Cadastur_Lote4_Completo_TucTour_2026.xlsx (43.335 guias).
-- =====================================================================================
CREATE TABLE IF NOT EXISTS public.guias_cadastur (
    id_unico_cadastur             TEXT PRIMARY KEY,                     -- Número oficial do certificado Cadastur
    handle_url                    TEXT UNIQUE,                          -- Nome na URL: tuctour.com.br/@handle
    tipo_cadastro                 TEXT NOT NULL
        CHECK (tipo_cadastro IN ('PF - Guia Autônomo', 'PJ - MEI/Agência')),
    nota_score_0_100              INTEGER
        CHECK (nota_score_0_100 BETWEEN 0 AND 100),                     -- Completude e potencial inicial
    score_confiabilidade_agenda   INTEGER NOT NULL DEFAULT 100
        CHECK (score_confiabilidade_agenda BETWEEN 0 AND 100),          -- Ranking de substituição às 06:30
    tier_qualidade_guia           TEXT,                                 -- Ex.: '1 - Diamante (Prioridade Máxima)'
    cluster_estrategico_cidade    TEXT
        CHECK (cluster_estrategico_cidade IN (
            '1_BOUTIQUE_ALTO_TICKET', '2_HUB_CAPITAL_MASSIVO',
            '3_REGIONAL_CONSOLIDADO', '4_EMISSOR_OU_LOCAL')),
    vocacao_turistica_cidade      TEXT,
    ranking_nacional_cidade       INTEGER,
    uf                            TEXT NOT NULL,                        -- Sigla do Estado (PB, RS, MG...)
    municipio_base                TEXT NOT NULL,                        -- Cidade sede do guia
    total_guias_no_municipio      INTEGER,
    municipios_atuacao            TEXT,                                 -- Cidades separadas por barra vertical (|)
    nome_profissional_limpo       TEXT NOT NULL,                        -- Higienizado pela LGPD (sem CPF/RG/endereço)
    nome_fantasia_ou_tratamento   TEXT,                                 -- Nome comercial ou apelido
    idade_2026                    INTEGER,
    tempo_empresa_anos            NUMERIC,                              -- Opcional
    macro_tipo_turismo            TEXT
        CHECK (macro_tipo_turismo IN (
            '1. Buggy, 4x4 & Receptivo Motorizado',
            '2. Sol, Praia & Turismo Náutico',
            '3. Ecoturismo, Trilhas & Aventura',
            '4. Cultural, Histórico & City Tour',
            '5. Excursões Rodoviárias & Grupos',
            '6. Receptivo Bilíngue & Negócios/Eventos')),
    guia_motorista                TEXT
        CHECK (guia_motorista IN ('Sim', 'Não')),
    modelo_placa_veiculo          TEXT,                                 -- Opcional. Ex.: 'Buggy Amarelo Placa XXX-0000'
    foto_veiculo_url              TEXT,                                 -- Opcional
    idiomas_atendimento           TEXT,
    telefone_padronizado          TEXT,
    link_whatsapp_direto          TEXT,                                 -- https://wa.me/55...
    email_comercial_limpo         TEXT,
    instagram_padronizado         TEXT,                                 -- @usuario
    url_instagram_direto          TEXT,
    website_ou_linktree_limpo     TEXT,
    validade_certificado_cadastur TEXT,                                 -- DD/MM/AAAA. Vencido = agenda pausada (Lei 8.623/93)
    perfil_reivindicado           BOOLEAN NOT NULL DEFAULT FALSE,       -- TRUE quando o guia assume a página
    ocultar_lgpd_optout           BOOLEAN NOT NULL DEFAULT FALSE,       -- TRUE = some da vitrine na hora
    aceita_collab_influencer_30off BOOLEAN NOT NULL DEFAULT TRUE,       -- Aceita Nano-Viajantes com 30% off
    id_carteira_asaas             TEXT,                                 -- Opcional. Conta do guia para o Split de pagamento
    calendario_sync_url           TEXT                                  -- Opcional. Google Calendar / Apple (.ics)
);

COMMENT ON TABLE public.guias_cadastur IS 'Tabela 1 do SPEC: espelho da planilha Cadastur_Lote4_Completo_TucTour_2026.xlsx';

-- Índices para as buscas mais comuns da vitrine (por estado, cidade, categoria e qualidade)
CREATE INDEX IF NOT EXISTS idx_guias_uf_municipio ON public.guias_cadastur (uf, municipio_base);
CREATE INDEX IF NOT EXISTS idx_guias_macro_tipo   ON public.guias_cadastur (macro_tipo_turismo);
CREATE INDEX IF NOT EXISTS idx_guias_tier         ON public.guias_cadastur (tier_qualidade_guia);
CREATE INDEX IF NOT EXISTS idx_guias_visiveis     ON public.guias_cadastur (uf, municipio_base)
    WHERE ocultar_lgpd_optout = FALSE;


-- =====================================================================================
-- TABELA 2: passeios_guia
-- Roteiros cadastrados por voz ou texto pelo guia.
-- =====================================================================================
CREATE TABLE IF NOT EXISTS public.passeios_guia (
    id_passeio                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_unico_cadastur             TEXT NOT NULL
        REFERENCES public.guias_cadastur (id_unico_cadastur) ON DELETE CASCADE,
    titulo_passeio                TEXT NOT NULL,                        -- Ex.: 'Buggy Privativo Litoral Sul - Costa do Conde e Mirantes'
    modalidade_capacidade         TEXT NOT NULL
        CHECK (modalidade_capacidade LIKE 'Privativo%' OR modalidade_capacidade LIKE 'Compartilhado%'),
    vagas_maximas_diarias         INTEGER NOT NULL DEFAULT 4
        CHECK (vagas_maximas_diarias > 0),                              -- 4 para Buggy/Carro; 10 a 40 para Van/Catamarã
    horario_saida_padrao          TEXT,                                 -- Ex.: '08:30' ou 'Dinâmico conforme Maré Baixa (<= 0.3m)'
    horario_retorno_padrao        TEXT,                                 -- Ex.: '16:30'
    tipo_embarque                 TEXT
        CHECK (tipo_embarque LIKE 'Busca Gratuita%' OR tipo_embarque LIKE 'Ponto de Encontro%'),
    ponto_encontro_maps_url       TEXT,                                 -- Opcional. Link do Google Maps
    paradas_e_mirantes            TEXT[],                               -- Lista de praias e paradas inclusas
    regras_e_recomendacoes_vespera TEXT,                                -- Texto enviado às 20h00 da véspera
    nivel_esforco_fisico_0_100    INTEGER
        CHECK (nivel_esforco_fisico_0_100 BETWEEN 0 AND 100),           -- Usado pela Gangorra Fisiológica
    depende_mare_baixa            BOOLEAN NOT NULL DEFAULT FALSE,       -- TRUE = prioriza dias com maré <= 0.3m
    valor_liquido_guia_alta       NUMERIC(12,2) CHECK (valor_liquido_guia_alta  >= 0),   -- 100% do guia, Alta Temporada
    valor_liquido_guia_media      NUMERIC(12,2) CHECK (valor_liquido_guia_media >= 0),   -- 100% do guia, Média Temporada
    valor_liquido_guia_baixa      NUMERIC(12,2) CHECK (valor_liquido_guia_baixa >= 0),   -- 100% do guia, Baixa Temporada
    fotos_videos_urls             TEXT[]                                -- Galeria de fotos e vídeos reais do guia
);

COMMENT ON TABLE public.passeios_guia IS 'Tabela 2 do SPEC: passeios de cada guia, com valor líquido por temporada';

CREATE INDEX IF NOT EXISTS idx_passeios_guia ON public.passeios_guia (id_unico_cadastur);


-- =====================================================================================
-- TABELA 3: esquadrao_parceiros_confianca
-- Rede de backup às 06:30 e parceiros de pacote (8% para o anfitrião).
-- =====================================================================================
CREATE TABLE IF NOT EXISTS public.esquadrao_parceiros_confianca (
    id_vinculo                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_guia_titular               TEXT NOT NULL
        REFERENCES public.guias_cadastur (id_unico_cadastur) ON DELETE CASCADE,
    id_guia_parceiro              TEXT NOT NULL
        REFERENCES public.guias_cadastur (id_unico_cadastur) ON DELETE CASCADE,
    tipo_parceria                 TEXT NOT NULL
        CHECK (tipo_parceria IN ('BACKUP_MESMA_CATEGORIA_0630', 'COMPLEMENTAR_PACOTE_MULTIDIA')),
    ordem_prioridade              INTEGER NOT NULL
        CHECK (ordem_prioridade IN (1, 2, 3)),
    CHECK (id_guia_titular <> id_guia_parceiro),                        -- Ninguém é parceiro de si mesmo
    UNIQUE (id_guia_titular, id_guia_parceiro, tipo_parceria)           -- Sem vínculo repetido
);

COMMENT ON TABLE public.esquadrao_parceiros_confianca IS 'Tabela 3 do SPEC: parceiros de confiança (backup 06:30 e pacotes multi-dia)';

CREATE INDEX IF NOT EXISTS idx_esquadrao_titular ON public.esquadrao_parceiros_confianca (id_guia_titular, tipo_parceria, ordem_prioridade);


-- =====================================================================================
-- TABELA 5 DO SPEC: cofre_nano_viajantes (criada antes da reserva, que aponta para ela)
-- Programa Embaixadores KOC (2 mil a 10 mil seguidores).
-- =====================================================================================
CREATE TABLE IF NOT EXISTS public.cofre_nano_viajantes (
    id_embaixador                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome_criador                  TEXT NOT NULL,
    instagram_handle              TEXT UNIQUE,                          -- Ex.: '@apenasmis'
    whatsapp_criador              TEXT,
    ddd_origem                    TEXT,
    numero_seguidores             INTEGER CHECK (numero_seguidores >= 0),  -- Foco: 2.000 a 10.000 (micro seletivo até 50k)
    codigo_cupom_exclusivo        TEXT UNIQUE,                          -- Ex.: 'MIS10'
    slug_vitrine_viagem           TEXT UNIQUE,                          -- Página tuctour.com.br/roteiro/apenasmis
    saldo_bonus_entrada_bloqueado NUMERIC(12,2) NOT NULL DEFAULT 150.00
        CHECK (saldo_bonus_entrada_bloqueado >= 0),                     -- Bônus de R$ 150 (desbloqueia com 2 vendas ou pacote de 4+ dias)
    saldo_cashback_disponivel     NUMERIC(12,2) NOT NULL DEFAULT 0.00
        CHECK (saldo_cashback_disponivel >= 0),                         -- 8% dos pacotes comprados pelos seguidores
    data_expiracao_18_meses       DATE NOT NULL
        DEFAULT ((CURRENT_DATE + INTERVAL '18 months')::DATE)           -- Validade estrita de 18 meses a partir do crédito
);

COMMENT ON TABLE public.cofre_nano_viajantes IS 'Tabela 5 do SPEC: Programa Embaixadores KOC (Nano-Viajantes)';


-- =====================================================================================
-- TABELA 4 DO SPEC: reservas_e_pacotes
-- Vouchers vivos, split financeiro e eventos de agenda.
-- =====================================================================================
CREATE TABLE IF NOT EXISTS public.reservas_e_pacotes (
    id_reserva                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_voucher                TEXT NOT NULL UNIQUE,                 -- Ex.: 'BV-2027-JP894'
    nome_turista_contratante      TEXT NOT NULL,                        -- Ex.: 'Matheus Amaral'
    nome_conjuge_acompanhante     TEXT,                                 -- Opcional. Personaliza o Vídeo Emocional
    whatsapp_turista              TEXT NOT NULL,                        -- O DDD identifica Polos Emissores de Alta Renda
    hotel_hospedagem              TEXT,
    dados_voo_chegada_saida       TEXT,                                 -- Opcional
    data_checkin_viagem           DATE NOT NULL,
    data_checkout_viagem          DATE NOT NULL,
    origem_venda                  TEXT NOT NULL
        CHECK (origem_venda IN ('LINK_BIO_PRIVADO_GUIA', 'PORTAL_BUSCA_DOCTORALIA', 'VITRINE_NANO_VIAJANTE')),
    id_guia_anfitriao_origem      TEXT
        REFERENCES public.guias_cadastur (id_unico_cadastur) ON DELETE SET NULL,   -- Dono do link da bio
    id_nano_viajante_afiliado     UUID
        REFERENCES public.cofre_nano_viajantes (id_embaixador) ON DELETE SET NULL, -- Criador que indicou a venda
    itens_roteiro_json            JSONB NOT NULL DEFAULT '[]'::JSONB,   -- Dias agendados: data, horario, id_passeio, id_guia_executor,
                                                                        -- valor_liquido_guia, taxa_plataforma, comissao_8pct_anfitriao,
                                                                        -- status_checkin_19h, status_confirmacao_06h
    valor_liquido_total_guias     NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (valor_liquido_total_guias >= 0),     -- 100% para os guias
    valor_taxa_total_plataforma   NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (valor_taxa_total_plataforma >= 0),   -- 22% (ou 12% no passeio próprio)
    valor_total_pago_turista      NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (valor_total_pago_turista >= 0),
    video_pre_venda_url           TEXT,                                 -- Vídeo emocional de 40s para o cônjuge
    video_d15_checklist_enviado   BOOLEAN NOT NULL DEFAULT FALSE,       -- Disparo 15 dias antes do check-in
    CHECK (data_checkout_viagem >= data_checkin_viagem)
);

COMMENT ON TABLE public.reservas_e_pacotes IS 'Tabela 4 do SPEC: reservas, vouchers e split financeiro';

CREATE INDEX IF NOT EXISTS idx_reservas_checkin    ON public.reservas_e_pacotes (data_checkin_viagem);
CREATE INDEX IF NOT EXISTS idx_reservas_anfitriao  ON public.reservas_e_pacotes (id_guia_anfitriao_origem);
CREATE INDEX IF NOT EXISTS idx_reservas_nano       ON public.reservas_e_pacotes (id_nano_viajante_afiliado);


-- =====================================================================================
-- TABELA 6: planejador_seo_keywords
-- Espelho da planilha Planejador_Palavras_Chave_e_Polos_TucTour_2026.xlsx
-- (aba Matriz_Palavras_Chave_Google, 216 palavras-chave) para as páginas públicas de SEO.
-- =====================================================================================
CREATE TABLE IF NOT EXISTS public.planejador_seo_keywords (
    id_keyword                    TEXT PRIMARY KEY,                     -- Ex.: 'KW-137'
    corredor_estrategico          TEXT,
    uf_destino                    TEXT,
    destino_turistico             TEXT,
    palavra_chave_google          TEXT NOT NULL UNIQUE,                 -- Ex.: 'guia em gramado e canela'
    intencao_de_busca_funil       TEXT,
    categoria_modal_associado     TEXT,
    buscas_mensais_media_anual    INTEGER,
    buscas_pico_alta_temporada    INTEGER,
    buscas_vale_baixa_temporada   INTEGER,
    meses_pico_de_procura         TEXT,
    meses_baixa_procura           TEXT,
    indice_sazonalidade_pico_media NUMERIC,
    cpc_medio_google_ads_rs       NUMERIC,                              -- Na planilha: CPC_Medio_Google_Ads_R$
    concorrencia_leilao_ads       TEXT,
    dificuldade_seo_0_100         INTEGER CHECK (dificuldade_seo_0_100 BETWEEN 0 AND 100),
    taxa_conversao_esperada_pct   NUMERIC,
    cac_estimado_google_ads_rs    NUMERIC,                              -- Na planilha: CAC_Estimado_Google_Ads_R$
    score_oportunidade_roi_0_100  INTEGER CHECK (score_oportunidade_roi_0_100 BETWEEN 0 AND 100),
    guias_cadastur_no_destino     INTEGER,
    guias_elite_diamante_ouro     INTEGER,
    estrategia_captura_tuctour TEXT
);

COMMENT ON TABLE public.planejador_seo_keywords IS 'Tabela 6 do SPEC: espelho da planilha Planejador_Palavras_Chave_e_Polos_TucTour_2026.xlsx';

CREATE INDEX IF NOT EXISTS idx_keywords_destino ON public.planejador_seo_keywords (uf_destino, destino_turistico);


-- =====================================================================================
-- SEGURANÇA (LGPD): trava de linha ligada em TODAS as tabelas.
-- Por padrão o Supabase deixa tabelas novas abertas para qualquer pessoa na internet
-- (inclusive telefone e e-mail dos 43 mil guias). Aqui trancamos tudo.
--   * O site lê e grava pelo SERVIDOR (chave secreta), que ignora a trava.
--   * A importação de planilhas pelo painel também ignora a trava (usa o administrador).
--   * Única exceção pública: as palavras-chave de SEO (dados públicos e sem pessoas).
-- =====================================================================================
ALTER TABLE public.guias_cadastur                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passeios_guia                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.esquadrao_parceiros_confianca ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cofre_nano_viajantes          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservas_e_pacotes            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planejador_seo_keywords       ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS leitura_publica_keywords ON public.planejador_seo_keywords;
CREATE POLICY leitura_publica_keywords
    ON public.planejador_seo_keywords
    FOR SELECT
    TO anon, authenticated
    USING (TRUE);


-- =====================================================================================
-- PRIVILÉGIOS (#78)
-- A trava de linha não cobre TRUNCATE, e o Supabase concede tudo por padrão.
-- Estas tabelas não têm coluna de usuário dono: ninguém acessa pelo navegador, só o servidor.
-- Quando houver login do guia, o dono passa a existir nas tabelas do Alembic (api/migrations).
-- =====================================================================================
REVOKE ALL ON
    public.guias_cadastur,
    public.passeios_guia,
    public.esquadrao_parceiros_confianca,
    public.cofre_nano_viajantes,
    public.reservas_e_pacotes,
    public.planejador_seo_keywords
FROM anon, authenticated;
GRANT SELECT ON public.planejador_seo_keywords TO anon, authenticated;
