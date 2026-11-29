import dadosBrutos from "@/data/planejador-polos.json";

/** Mês do polo MVP (sem emojis; verdict editorial). */
export type MesDoPolo = {
  mesNumero: number;
  m: string;
  status: "gold" | "mid" | "low";
  badge: string;
  temp: string;
  cond: string;
  price: string;
  verdict: string;
};

export type DiaDoRoteiroPolo = {
  dayNumber: number;
  day: string;
  morning: string;
  lunch: string;
  afternoon: string;
};

export type PoloPlanejadorMvp = {
  id: string;
  idLegadoHome: string;
  nomeExibicao: string;
  uf: string;
  municipios: string[];
  guidesCount: number;
  guidesCountSede: number;
  guidesCountCluster: number;
  melhorMesPadrao: number;
  familiaBioma: string;
  estacaoMareDHN: string;
  limiteMareIdealMetros: number;
  scienceRule: string;
  months: MesDoPolo[];
  itinerary: DiaDoRoteiroPolo[];
};

type ArquivoPolos = {
  schemaVersion: string;
  dataReferenciaCadastur: string;
  totalGuiasBrasil2026: { totalRegistrosAtivos: number };
  auditoriaCampos: Record<
    string,
    { fonte: string; dataReferencia: string; podeExibirNoSite: boolean; notaLegalOuDisclaimer: string }
  >;
  polos: PoloPlanejadorMvp[];
};

const ARQUIVO = dadosBrutos as ArquivoPolos;

export const PLANEJADOR_POLOS = ARQUIVO.polos;

export const AUDITORIA_PLANEJADOR = ARQUIVO.auditoriaCampos;

export const TOTAL_GUIAS_BRASIL_CADASTUR = ARQUIVO.totalGuiasBrasil2026.totalRegistrosAtivos;

export const DATA_REFERENCIA_CADASTUR = ARQUIVO.dataReferenciaCadastur;

/**
 * Cidade-âncora no catálogo de 80 destinos (boraviajar_planejador_inteligente_db)
 * para cada um dos 6 polos oficiais do MVP.
 */
export const SLUG_CIDADE_POR_POLO: Record<string, string> = {
  "joao-pessoa-pb": "joao-pessoa-pb",
  "maragogi-maceio-al": "maceio-al",
  "natal-pipa-rn": "natal-rn",
  "gramado-canela-rs": "gramado-rs",
  "bonito-ms": "bonito-ms",
  "ouro-preto-mg": "ouro-preto-mg",
};

/** Slug da cidade no catálogo de 80 → polo MVP, se existir. */
const POLO_POR_SLUG_CIDADE = new Map<string, string>();
for (const polo of PLANEJADOR_POLOS) {
  const ancora = SLUG_CIDADE_POR_POLO[polo.id];
  if (ancora) POLO_POR_SLUG_CIDADE.set(ancora, polo.id);
  for (const municipio of polo.municipios) {
    const chave = municipio
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/\s+/g, "-");
    POLO_POR_SLUG_CIDADE.set(`${chave}-${polo.uf.toLowerCase()}`, polo.id);
  }
}

export function buscarPoloMvpPorId(poloId: string): PoloPlanejadorMvp | undefined {
  return PLANEJADOR_POLOS.find((p) => p.id === poloId);
}

export function buscarPoloMvpPorSlugCidade(citySlug: string): PoloPlanejadorMvp | undefined {
  const poloId = POLO_POR_SLUG_CIDADE.get(citySlug);
  if (!poloId) return undefined;
  return buscarPoloMvpPorId(poloId);
}

export function buscarPoloMvpPorIdLegadoHome(idLegado: string): PoloPlanejadorMvp | undefined {
  return PLANEJADOR_POLOS.find((p) => p.idLegadoHome === idLegado);
}

/** Textos de compliance para o rodapé do planejador (único bloco, conforme produto). */
export function rodapeCompliancePlanejador(): string[] {
  const linhas: string[] = [];
  const campos = ["months", "scienceRule", "itinerary", "guidesCount"] as const;
  for (const chave of campos) {
    const item = AUDITORIA_PLANEJADOR[chave];
    if (item?.notaLegalOuDisclaimer) linhas.push(item.notaLegalOuDisclaimer);
  }
  linhas.push(
    "Dados climatológicos baseados nas séries históricas do INMET (1991–2020) e reanálise costeira Open-Meteo (CC-BY 4.0).",
  );
  return linhas;
}

export const TEXTO_TOOLTIP_GUIAS_ATUACAO =
  "Contabiliza profissionais (PF e PJ) com certificado Cadastur ativo no Ministério do Turismo (1º Sem/2026) habilitados para operar passeios neste destino e municípios do roteiro. Nem todos já operam pacotes comerciais na Bora Viajar!.";

export const TEXTO_DISCLAIMER_ROTEIRO =
  "Os horários e paradas apresentados são sugestão técnica de roteirização. Ao confirmar o pacote, o cronograma final é ajustado pelo guia conforme a tábua de marés do dia e o local do seu hotel.";