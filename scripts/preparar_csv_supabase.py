# -*- coding: utf-8 -*-
"""
Converte as planilhas Excel do Bora Viajar! em arquivos CSV prontos para importar no Supabase.

Gera na pasta `importacao_supabase/`:
  - guias_cadastur_parte_01.csv ... (43 mil guias divididos em partes menores)
  - planejador_seo_keywords.csv     (216 palavras-chave)

As colunas dos CSV têm exatamente os nomes das colunas do `supabase/schema.sql`.
As planilhas originais NÃO são alteradas.
"""
import csv
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

import openpyxl

sys.stdout.reconfigure(encoding="utf-8")

CAMINHO_CADASTUR = r"C:\Users\mathe\Downloads\Cadastur_Lote4_Completo_BoraViajar_2026.xlsx"
CAMINHO_KEYWORDS = r"C:\Users\mathe\Downloads\Planejador_Palavras_Chave_e_Polos_BoraViajar_2026.xlsx"
PASTA_SAIDA = Path(__file__).resolve().parent.parent / "importacao_supabase"
LINHAS_POR_PARTE = 9000

# Nomes que o sistema já usa em endereços do site: nenhum guia pode ficar com eles.
HANDLES_RESERVADOS = {
    "admin", "api", "app", "guia", "guias", "roteiro", "login", "entrar", "cadastro",
    "painel", "suporte", "ajuda", "contato", "sobre", "termos", "privacidade",
    "boraviajar", "bora", "viajar", "www", "blog", "destinos", "polos",
}

# Coluna da planilha -> coluna da tabela guias_cadastur (na ordem do arquivo CSV).
# As colunas "Candidato_Instagram_via_Email" e "Query_Google_Hacking_OSINT" ficam de fora
# de propósito: não existem na Tabela 1 do .claude/specs/tuctour-v1/spec.md.
COLUNAS_GUIAS = [
    ("ID_Unico_Cadastur", "id_unico_cadastur"),
    ("__handle__", "handle_url"),
    ("Tipo_Cadastro", "tipo_cadastro"),
    ("Nota_Score_0_100", "nota_score_0_100"),
    ("Tier_Qualidade_Guia", "tier_qualidade_guia"),
    ("Cluster_Estrategico_Cidade", "cluster_estrategico_cidade"),
    ("Vocacao_Turistica_Cidade", "vocacao_turistica_cidade"),
    ("Ranking_Nacional_Cidade", "ranking_nacional_cidade"),
    ("UF", "uf"),
    ("Municipio_Base", "municipio_base"),
    ("Total_Guias_no_Municipio", "total_guias_no_municipio"),
    ("Municipios_Atuacao", "municipios_atuacao"),
    ("Nome_Profissional_Limpo", "nome_profissional_limpo"),
    ("Nome_Fantasia_ou_Tratamento", "nome_fantasia_ou_tratamento"),
    ("Idade_2026", "idade_2026"),
    ("Tempo_Empresa_Anos", "tempo_empresa_anos"),
    ("Macro_Tipo_Turismo", "macro_tipo_turismo"),
    ("Guia_Motorista", "guia_motorista"),
    ("Idiomas_Atendimento", "idiomas_atendimento"),
    ("Telefone_Padronizado", "telefone_padronizado"),
    ("Link_WhatsApp_Direto", "link_whatsapp_direto"),
    ("Email_Comercial_Limpo", "email_comercial_limpo"),
    ("Instagram_Padronizado", "instagram_padronizado"),
    ("URL_Instagram_Direto", "url_instagram_direto"),
    ("Website_ou_Linktree_Limpo", "website_ou_linktree_limpo"),
    ("Validade_Certificado_Cadastur", "validade_certificado_cadastur"),
]

COLUNAS_KEYWORDS = [
    ("ID_Keyword", "id_keyword"),
    ("Corredor_Estrategico", "corredor_estrategico"),
    ("UF_Destino", "uf_destino"),
    ("Destino_Turistico", "destino_turistico"),
    ("Palavra_Chave_Google", "palavra_chave_google"),
    ("Intencao_de_Busca_Funil", "intencao_de_busca_funil"),
    ("Categoria_Modal_Associado", "categoria_modal_associado"),
    ("Buscas_Mensais_Media_Anual", "buscas_mensais_media_anual"),
    ("Buscas_Pico_Alta_Temporada", "buscas_pico_alta_temporada"),
    ("Buscas_Vale_Baixa_Temporada", "buscas_vale_baixa_temporada"),
    ("Meses_Pico_de_Procura", "meses_pico_de_procura"),
    ("Meses_Baixa_Procura", "meses_baixa_procura"),
    ("Indice_Sazonalidade_Pico_Media", "indice_sazonalidade_pico_media"),
    ("CPC_Medio_Google_Ads_R$", "cpc_medio_google_ads_rs"),
    ("Concorrencia_Leilao_Ads", "concorrencia_leilao_ads"),
    ("Dificuldade_SEO_0_100", "dificuldade_seo_0_100"),
    ("Taxa_Conversao_Esperada_Pct", "taxa_conversao_esperada_pct"),
    ("CAC_Estimado_Google_Ads_R$", "cac_estimado_google_ads_rs"),
    ("Score_Oportunidade_ROI_0_100", "score_oportunidade_roi_0_100"),
    ("Guias_Cadastur_no_Destino", "guias_cadastur_no_destino"),
    ("Guias_Elite_Diamante_Ouro", "guias_elite_diamante_ouro"),
    ("Estrategia_Captura_BoraViajar", "estrategia_captura_boraviajar"),
]


def limpar_valor(valor):
    """Transforma uma célula do Excel em texto limpo para o CSV (vazio vira célula em branco)."""
    if valor is None:
        return ""
    if isinstance(valor, float):
        return str(int(valor)) if valor.is_integer() else repr(valor)
    texto = str(valor).strip()
    return texto


def sem_acentos(texto):
    return "".join(c for c in unicodedata.normalize("NFD", texto) if unicodedata.category(c) != "Mn")


def virar_handle(texto):
    """'Zé do Buggy!' -> 'zedobuggy' (só letras minúsculas e números, até 30 caracteres)."""
    return re.sub(r"[^a-z0-9]", "", sem_acentos(texto).lower())[:30]


def ler_aba(caminho, nome_da_aba):
    pasta = openpyxl.load_workbook(caminho, read_only=True, data_only=True)
    linhas = pasta[nome_da_aba].iter_rows(values_only=True)
    cabecalho = list(next(linhas))
    dados = [dict(zip(cabecalho, l)) for l in linhas if any(c is not None for c in l)]
    return cabecalho, dados


def gerar_guias():
    cabecalho, linhas = ler_aba(CAMINHO_CADASTUR, "Base_Completa_Lote4")
    print(f"Guias lidos da planilha: {len(linhas)}")

    # 1) Remove IDs repetidos: mantém o registro de maior nota (empate: o primeiro da planilha).
    melhor_por_id = {}
    for posicao, linha in enumerate(linhas):
        chave = str(linha["ID_Unico_Cadastur"]).strip()
        atual = melhor_por_id.get(chave)
        if atual is None or (linha["Nota_Score_0_100"] or 0) > (atual[1]["Nota_Score_0_100"] or 0):
            melhor_por_id[chave] = (posicao, linha)
    unicos = sorted(melhor_por_id.values(), key=lambda par: par[0])
    removidos = len(linhas) - len(unicos)
    print(f"Registros repetidos removidos: {removidos}  ->  guias únicos: {len(unicos)}")

    # 2) Gera o handle_url único de cada guia (a ordem da planilha já é do melhor para o pior,
    #    então quem tem maior nota fica com o nome "limpo" quando há homônimos).
    usados = set(HANDLES_RESERVADOS)
    linhas_csv = []
    for _, linha in unicos:
        base = virar_handle(str(linha.get("Nome_Fantasia_ou_Tratamento") or ""))
        if len(base) < 3:
            base = virar_handle(str(linha["Nome_Profissional_Limpo"]))
        candidato = base
        if candidato in usados:
            candidato = (base + virar_handle(str(linha["Municipio_Base"])))[:30]
        numero = 2
        while candidato in usados:
            sufixo = str(numero)
            candidato = base[: 30 - len(sufixo)] + sufixo
            numero += 1
        usados.add(candidato)

        registro = []
        for origem, destino in COLUNAS_GUIAS:
            registro.append(candidato if origem == "__handle__" else limpar_valor(linha.get(origem)))
        linhas_csv.append(registro)

    # 3) Grava os CSV em partes.
    PASTA_SAIDA.mkdir(parents=True, exist_ok=True)
    for antigo in PASTA_SAIDA.glob("guias_cadastur_parte_*.csv"):
        antigo.unlink()
    cabecalho_csv = [destino for _, destino in COLUNAS_GUIAS]
    total_partes = (len(linhas_csv) + LINHAS_POR_PARTE - 1) // LINHAS_POR_PARTE
    for n in range(total_partes):
        pedaco = linhas_csv[n * LINHAS_POR_PARTE : (n + 1) * LINHAS_POR_PARTE]
        arquivo = PASTA_SAIDA / f"guias_cadastur_parte_{n + 1:02d}.csv"
        with open(arquivo, "w", encoding="utf-8", newline="") as f:
            escritor = csv.writer(f, quoting=csv.QUOTE_MINIMAL)
            escritor.writerow(cabecalho_csv)
            escritor.writerows(pedaco)
        print(f"  {arquivo.name}: {len(pedaco)} guias, {arquivo.stat().st_size / 1024 / 1024:.1f} MB")
    return len(linhas_csv)


def gerar_keywords():
    _, linhas = ler_aba(CAMINHO_KEYWORDS, "Matriz_Palavras_Chave_Google")
    arquivo = PASTA_SAIDA / "planejador_seo_keywords.csv"
    with open(arquivo, "w", encoding="utf-8", newline="") as f:
        escritor = csv.writer(f, quoting=csv.QUOTE_MINIMAL)
        escritor.writerow([destino for _, destino in COLUNAS_KEYWORDS])
        for linha in linhas:
            escritor.writerow([limpar_valor(linha.get(origem)) for origem, _ in COLUNAS_KEYWORDS])
    print(f"planejador_seo_keywords.csv: {len(linhas)} palavras-chave")
    return len(linhas)


if __name__ == "__main__":
    total_guias = gerar_guias()
    total_keywords = gerar_keywords()
    print(f"\nPRONTO. {total_guias} guias e {total_keywords} palavras-chave em: {PASTA_SAIDA}")
