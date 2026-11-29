/*
  LINKS DE AFILIADOS: MERCADO LIVRE E AMAZON (SPEC.md, Seção 3.3, item 4)

  Os links do checklist do Vídeo D-15 levam para a busca do produto em cada loja. Quando o
  Bora Viajar! tiver as contas de afiliado, os identificadores entram AQUI (ou nas variáveis de
  ambiente abaixo) e todos os links passam a gerar comissão automaticamente.

  Enquanto os identificadores estão vazios, os links funcionam como uma busca normal na loja,
  sem nenhum rastreio. Nada é inventado: não existe "ID de teste".

  Variáveis de ambiente (opcionais):
    NEXT_PUBLIC_AFILIADO_AMAZON_TAG   -> a "tag" da Amazon Associados (ex.: boraviajar-20)
    NEXT_PUBLIC_AFILIADO_ML_TOOL      -> identificador da ferramenta do programa de afiliados do Mercado Livre
    NEXT_PUBLIC_AFILIADO_ML_WORD      -> a palavra/apelido de afiliado no Mercado Livre
  Confirme os nomes exatos dos parâmetros no painel dos programas de afiliados quando abrir as contas.
*/

export type Loja = "mercado-livre" | "amazon";

export const NOMES_DAS_LOJAS: Record<Loja, string> = {
  "mercado-livre": "Mercado Livre",
  amazon: "Amazon",
};

const AMAZON_TAG = process.env.NEXT_PUBLIC_AFILIADO_AMAZON_TAG ?? "";
const ML_TOOL = process.env.NEXT_PUBLIC_AFILIADO_ML_TOOL ?? "";
const ML_WORD = process.env.NEXT_PUBLIC_AFILIADO_ML_WORD ?? "";

/** Verdadeiro quando pelo menos uma das lojas já tem identificador de afiliado. */
export function afiliadosConfigurados(): boolean {
  return Boolean(AMAZON_TAG || (ML_TOOL && ML_WORD));
}

function semAcentoEHifens(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Link de busca do produto na loja, com o identificador de afiliado quando existir. */
export function linkDaLoja(loja: Loja, termoDeBusca: string): string {
  if (loja === "mercado-livre") {
    const base = `https://lista.mercadolivre.com.br/${semAcentoEHifens(termoDeBusca)}`;
    return ML_TOOL && ML_WORD
      ? `${base}?matt_tool=${encodeURIComponent(ML_TOOL)}&matt_word=${encodeURIComponent(ML_WORD)}`
      : base;
  }
  const base = `https://www.amazon.com.br/s?k=${encodeURIComponent(termoDeBusca)}`;
  return AMAZON_TAG ? `${base}&tag=${encodeURIComponent(AMAZON_TAG)}` : base;
}
