# -*- coding: utf-8 -*-
"""
GERADOR DOS DADOS PÚBLICOS DE SEO LOCAL (.claude/specs/tuctour-v1/spec.md, Seção 2, Tabela 6)

Lê o CSV das 216 palavras-chave (importacao_supabase/planejador_seo_keywords.csv, que veio da planilha
Planejador_Palavras_Chave_e_Polos_BoraViajar_2026.xlsx) e grava src/data/palavras-chave-seo.json,
que alimenta as páginas públicas /pergunte-ao-especialista/<palavra-chave>.

IMPORTANTE (privacidade comercial): colunas internas como CPC, CAC, concorrência de anúncios e
"estratégia de captura" NÃO vão para o arquivo público. Só entra o que pode aparecer no site.

Como rodar:  python scripts/gerar_dados_seo.py
"""
import csv
import json
import re
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ENTRADA = RAIZ / "importacao_supabase" / "planejador_seo_keywords.csv"
SAIDA = RAIZ / "src" / "data" / "palavras-chave-seo.json"


def criar_slug(texto: str) -> str:
    """'guia em joão pessoa' -> 'guia-em-joao-pessoa' (sem acento, só letras, números e hífen)."""
    sem_acento = "".join(
        c for c in unicodedata.normalize("NFD", texto.lower()) if unicodedata.category(c) != "Mn"
    )
    return re.sub(r"[^a-z0-9]+", "-", sem_acento).strip("-")


def descobrir_familia(palavra: str) -> str:
    """
    Agrupa as palavras-chave em 7 "famílias" de página. Cada família tem um texto
    diferente, porque quem busca "quanto custa" quer algo diferente de quem busca "o que levar".
    """
    p = palavra.lower()
    if p.startswith("o que levar para"):
        return "checklist"
    if "tábua de marés" in p or p.startswith("melhor época e tábua"):
        return "mare"
    if p.startswith("transfer aeroporto"):
        return "transfer"
    if p.startswith("roteiro"):
        return "roteiro"
    if p.startswith("melhores") or p.startswith("passeios em "):
        return "descoberta"
    if p.startswith("guia ") or p.startswith("passeios privativos em"):
        return "guia"
    # preço, valor, quanto custa, buggy, quadriciclo, lancha, barco, 4x4, cânions e balão
    return "preco"


def inteiro(valor: str) -> int:
    try:
        return int(float(valor))
    except (TypeError, ValueError):
        return 0


def main() -> None:
    with ENTRADA.open(encoding="utf-8", newline="") as arquivo:
        linhas = list(csv.DictReader(arquivo))

    palavras = []
    for linha in linhas:
        palavra = linha["palavra_chave_google"].strip()
        palavras.append(
            {
                "id": linha["id_keyword"].strip(),
                "slug": criar_slug(palavra),
                "palavra": palavra,
                "familia": descobrir_familia(palavra),
                "corredor": linha["corredor_estrategico"].strip(),
                "uf": linha["uf_destino"].strip(),
                "destino": linha["destino_turistico"].strip(),
                "funil": inteiro(linha["intencao_de_busca_funil"][:1]),
                "modal": linha["categoria_modal_associado"].strip(),
                "mesesPico": linha["meses_pico_de_procura"].strip(),
                "mesesBaixa": linha["meses_baixa_procura"].strip(),
                "guiasNoDestino": inteiro(linha["guias_cadastur_no_destino"]),
                "guiasElite": inteiro(linha["guias_elite_diamante_ouro"]),
            }
        )

    # Ordem estável (corredor, destino, palavra) para o arquivo não mudar à toa.
    palavras.sort(key=lambda x: (x["corredor"], x["destino"], x["palavra"]))

    slugs = [x["slug"] for x in palavras]
    assert len(palavras) == 216, f"Esperava 216 palavras-chave, encontrei {len(palavras)}"
    assert len(set(slugs)) == len(slugs), "Existem endereços (slugs) repetidos"

    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    SAIDA.write_text(json.dumps(palavras, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"OK: {len(palavras)} palavras-chave gravadas em {SAIDA}")


if __name__ == "__main__":
    main()
