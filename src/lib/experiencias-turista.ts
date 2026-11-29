/*
  Taxonomia em duas camadas (SPEC §3.4.1):
  — Experiências na linguagem do turista (vitrine, questionário, roteiro).
  — Macrotipos Cadastur (classificação oficial do guia na base MTur).
*/

export type MacroTipoCadasturId =
  | "1-buggy-4x4-receptivo-motorizado"
  | "2-sol-praia-turismo-nautico"
  | "3-ecoturismo-trilhas-aventura"
  | "4-cultural-historico-city-tour"
  | "5-excursoes-rodoviarias-grupos"
  | "6-receptivo-bilingue-negocios-eventos";

export type ExperienciaTuristaId =
  | "litoraneo"
  | "nautico"
  | "mergulho-snorkel"
  | "ilhas-costa-verde"
  | "ecologico"
  | "cataratas-parques"
  | "gastronomico"
  | "historico"
  | "patrimonio-vivo"
  | "religioso"
  | "aventura"
  | "serra"
  | "capital-litoranea";

export const MACROS_CADASTUR: { id: MacroTipoCadasturId; rotulo: string }[] = [
  { id: "1-buggy-4x4-receptivo-motorizado", rotulo: "Buggy, 4x4 e receptivo motorizado" },
  { id: "2-sol-praia-turismo-nautico", rotulo: "Sol, praia e turismo náutico" },
  { id: "3-ecoturismo-trilhas-aventura", rotulo: "Ecoturismo, trilhas e aventura" },
  { id: "4-cultural-historico-city-tour", rotulo: "Cultural, histórico e city tour" },
  { id: "5-excursoes-rodoviarias-grupos", rotulo: "Excursões rodoviárias e grupos" },
  { id: "6-receptivo-bilingue-negocios-eventos", rotulo: "Receptivo bilíngue e negócios/eventos" },
];

export type ExperienciaTurista = {
  id: ExperienciaTuristaId;
  /** Nome no site (vitória do turista). */
  rotulo: string;
  /** Uma frase de apoio para cards, filtros e treinamento de copy. */
  fraseDeApoio: string;
  macrosPrimarios: MacroTipoCadasturId[];
};

export const EXPERIENCIAS_TURISTA: ExperienciaTurista[] = [
  {
    id: "litoraneo",
    rotulo: "Litorâneo e praias",
    fraseDeApoio: "Mar, falésias e coqueirais — o turista pensa em praia, não em código do Cadastur.",
    macrosPrimarios: ["2-sol-praia-turismo-nautico"],
  },
  {
    id: "nautico",
    rotulo: "Turismo náutico",
    fraseDeApoio: "Barco, catamarã e maré — vocabulário do passeio, não do certificado do guia.",
    macrosPrimarios: ["2-sol-praia-turismo-nautico"],
  },
  {
    id: "mergulho-snorkel",
    rotulo: "Mergulho e snorkeling",
    fraseDeApoio: "Água cristalina e snorkel; vale destacar à parte do passeio de barco genérico.",
    macrosPrimarios: ["2-sol-praia-turismo-nautico", "3-ecoturismo-trilhas-aventura"],
  },
  {
    id: "ilhas-costa-verde",
    rotulo: "Ilhas, baías e Costa Verde",
    fraseDeApoio: "Colonial + escuna entre ilhas — linguagem de Paraty e Angra.",
    macrosPrimarios: ["2-sol-praia-turismo-nautico", "4-cultural-historico-city-tour"],
  },
  {
    id: "ecologico",
    rotulo: "Ecoturismo e natureza",
    fraseDeApoio: "Trilha, cânion e lago — turista busca natureza, não sigla de agência.",
    macrosPrimarios: ["3-ecoturismo-trilhas-aventura"],
  },
  {
    id: "cataratas-parques",
    rotulo: "Cataratas e parques nacionais",
    fraseDeApoio: "Foz e grandes parques — chip obrigatório fora do eixo praia.",
    macrosPrimarios: ["3-ecoturismo-trilhas-aventura", "4-cultural-historico-city-tour"],
  },
  {
    id: "gastronomico",
    rotulo: "Gastronômico",
    fraseDeApoio: "Fondue, mesa e roteiro pelo paladar.",
    macrosPrimarios: ["4-cultural-historico-city-tour"],
  },
  {
    id: "historico",
    rotulo: "Histórico e cultural",
    fraseDeApoio: "Pedra, museu e centro colonial — inclui Estrada Real sem juridiquês.",
    macrosPrimarios: ["4-cultural-historico-city-tour"],
  },
  {
    id: "patrimonio-vivo",
    rotulo: "Patrimônio vivo e cultura popular",
    fraseDeApoio: "Pelô, frevo e cultura que acontece na rua — Salvador e Olinda.",
    macrosPrimarios: ["4-cultural-historico-city-tour"],
  },
  {
    id: "religioso",
    rotulo: "Religioso e romarias",
    fraseDeApoio: "Santuário e arte sacra com respeito a horários e vestimenta.",
    macrosPrimarios: ["4-cultural-historico-city-tour"],
  },
  {
    id: "aventura",
    rotulo: "Aventura motorizada",
    fraseDeApoio: "Buggy, 4x4 e dunas — bate com macro 1 do Cadastur.",
    macrosPrimarios: ["1-buggy-4x4-receptivo-motorizado"],
  },
  {
    id: "serra",
    rotulo: "Serra e clima frio",
    fraseDeApoio: "Frio, hortênsias e inverno — Gramado e Campos do Jordão.",
    macrosPrimarios: ["3-ecoturismo-trilhas-aventura", "4-cultural-historico-city-tour"],
  },
  {
    id: "capital-litoranea",
    rotulo: "Capital litorânea e city tour",
    fraseDeApoio: "Orla + centro urbano — Maceió, Fortaleza, Recife.",
    macrosPrimarios: ["4-cultural-historico-city-tour", "2-sol-praia-turismo-nautico"],
  },
];

/** Polos Wave 1 → experiências ofereidas no questionário (IDs estáveis). */
export const EXPERIENCIAS_POR_POLO_WAVE1: Record<string, ExperienciaTuristaId[]> = {
  "joao-pessoa": ["litoraneo", "nautico", "aventura", "historico", "gastronomico"],
  "gramado-canela": ["serra", "gastronomico", "ecologico", "historico"],
  "porto-de-galinhas": ["litoraneo", "nautico", "aventura"],
  "maceio-litoral": ["litoraneo", "nautico", "capital-litoranea", "gastronomico"],
  "porto-seguro-trancoso": ["litoraneo", "aventura", "patrimonio-vivo", "historico"],
  "fortaleza-jeri": ["litoraneo", "aventura", "ecologico", "capital-litoranea"],
  "arraial-do-cabo": ["litoraneo", "nautico", "mergulho-snorkel"],
  "salvador-litoral": ["patrimonio-vivo", "historico", "litoraneo", "gastronomico"],
  "foz-do-iguacu": ["cataratas-parques", "ecologico", "historico"],
  "maragogi-japaratinga": ["litoraneo", "nautico", "mergulho-snorkel"],
  "natal-pipa": ["litoraneo", "aventura", "nautico"],
  "buzios": ["litoraneo", "nautico", "gastronomico"],
  "paraty-angra": ["ilhas-costa-verde", "historico", "nautico", "ecologico"],
  "cabo-frio": ["litoraneo", "nautico", "aventura"],
  "recife-olinda": ["patrimonio-vivo", "historico", "litoraneo", "capital-litoranea"],
  "rota-do-ouro": ["historico", "religioso", "gastronomico"],
  capitolio: ["ecologico", "nautico", "aventura"],
};