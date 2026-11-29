import type {
  BiomeType,
  BudgetTier,
  ComfortProfile,
  CompanionProfile,
  DetailedBiomeProfile,
  TripTypeCategory,
} from "@/data/viajometro/types";

export type BiomeIconName =
  | "waves"
  | "cloud-fog"
  | "droplets"
  | "mountain"
  | "landmark";

export interface BiomePresentation {
  type: BiomeType;
  /** Selo Ambiental Dinâmico exibido em cards, cabeçalhos e Story 9:16 */
  badgeLabel: string;
  /** Nome curto do bioma para filtros e comparador */
  shortLabel: string;
  /** Rótulo do indicador ambiental principal */
  metricLabel: string;
  /** Rótulo curto do 2º pilar na barra dos 5 Pilares */
  shortPillarLabel: string;
  /** Rótulo completo do 2º pilar no tooltip/detalhe */
  pillarFullLabel: string;
  /** Emoji representativo do 2º pilar */
  pillarEmoji: string;
  /** Texto contextual para o bloco de aluguel de carro e seguro */
  carRentalHint: string;
  /** Base técnica exibida no texto do card de PDF/WhatsApp */
  pdfBasisLabel: string;
  /** Ícone semântico do bioma */
  iconName: BiomeIconName;
  /** Dica leve e prática em português do dia a dia */
  readingTip: string;
  /** Referência ambiental típica */
  environmentalBasis: string;
}

const BIOME_MAP: Record<BiomeType, BiomePresentation> = {
  litoral: {
    type: "litoral",
    badgeLabel: "Praia & Marés",
    shortLabel: "Praia",
    metricLabel: "Mar e Piscinas Naturais",
    shortPillarLabel: "Maré",
    pillarFullLabel: "Maré & Fenômenos",
    pillarEmoji: "🌊",
    carRentalHint:
      "Carro alugado para explorar praias com flexibilidade e seguro para viajar tranquilo.",
    pdfBasisLabel: "previsão do tempo, tábua de marés oficial da Marinha e plano B de chuva",
    iconName: "waves",
    readingTip:
      "Em praias com recifes, sol firme junto com Lua Nova ou Lua Cheia deixa as piscinas naturais rasinhas e transparentes!",
    environmentalBasis: "Clima histórico INMET + marés calibradas por porto (DHN)",
  },
  serra: {
    type: "serra",
    badgeLabel: "Serra & Clima de Montanha",
    shortLabel: "Serra",
    metricLabel: "Céu Aberto & Clima",
    shortPillarLabel: "Serra",
    pillarFullLabel: "Clima de Serra & Paisagem",
    pillarEmoji: "⛰️",
    carRentalHint:
      "Carro alugado para subir a serra, visitar vinícolas e explorar cânions com segurança.",
    pdfBasisLabel: "previsão serrana, janelas de mirante sem neblina e plano B de lareira",
    iconName: "cloud-fog",
    readingTip:
      "Na serra, dias abertos revelam vistas incríveis nos mirantes; quando o friozinho ou a neblina chegam, vinícolas e cafés brilham!",
    environmentalBasis: "Clima histórico INMET da Serra Gaúcha",
  },
  ecoturismo: {
    type: "ecoturismo",
    badgeLabel: "Rios Cristalinos & Natureza",
    shortLabel: "Natureza",
    metricLabel: "Transparência dos Rios",
    shortPillarLabel: "Águas",
    pillarFullLabel: "Rios & Natureza",
    pillarEmoji: "💧",
    carRentalHint:
      "Carro alugado para acessar balneários, rios e cachoeiras com total autonomia.",
    pdfBasisLabel: "previsão de chuvas, transparência dos rios e plano B em grutas e nascentes",
    iconName: "droplets",
    readingTip:
      "Na estação seca os rios ficam parecidos com aquários; nos meses quentes e chuvosos, nascentes curtas e grutas seguem incríveis!",
    environmentalBasis: "Clima histórico INMET + regime das águas",
  },
  cataratas: {
    type: "cataratas",
    badgeLabel: "Cataratas & Força das Águas",
    shortLabel: "Cataratas",
    metricLabel: "Força das Cataratas",
    shortPillarLabel: "Quedas",
    pillarFullLabel: "Força das Cataratas",
    pillarEmoji: "🏞️",
    carRentalHint:
      "Carro alugado para circular entre o parque, Itaipu e a fronteira com segurança.",
    pdfBasisLabel: "previsão do tempo, vazão oficial do Rio Iguaçu (Copel) e roteiro alternativo",
    iconName: "mountain",
    readingTip:
      "As Cataratas são lindas o ano inteiro! Só em cheias muito fortes alguma passarela pode fechar por segurança — aí Itaipu e o Parque das Aves entram em cena.",
    environmentalBasis:
      "Clima histórico INMET + monitoramento do Rio Iguaçu (Copel)",
  },
  historico: {
    type: "historico",
    badgeLabel: "História, Arte & Natureza",
    shortLabel: "História",
    metricLabel: "Sol para Trilhas & Ladeiras",
    shortPillarLabel: "Cenário",
    pillarFullLabel: "Ladeiras, Cânions & Arte",
    pillarEmoji: "🏛️",
    carRentalHint:
      "Carro alugado para rodar entre cidades históricas, ateliês e cânions sem pressa.",
    pdfBasisLabel: "previsão do tempo, conforto para caminhar nas ladeiras e plano B cultural",
    iconName: "landmark",
    readingTip:
      "Nos meses secos, caminhar pelas ladeiras históricas e visitar os cânions fica super tranquilo; no verão, museus, cafés e Inhotim garantem o passeio!",
    environmentalBasis: "Clima histórico INMET de Minas Gerais",
  },
};

export interface FilterOptionMeta<T extends string> {
  id: T;
  label: string;
  emoji: string;
}

/** 1) Tipo de Viagem (suporta seleção múltipla na interface) */
export const TRIP_TYPE_FILTERS: FilterOptionMeta<TripTypeCategory>[] = [
  { id: "praia", label: "Praia & Piscinas", emoji: "🏖️" },
  { id: "serra", label: "Serra & Frio", emoji: "🏔️" },
  { id: "natureza", label: "Natureza & Cachoeiras", emoji: "🌿" },
  { id: "historia", label: "História & Cultura", emoji: "🏛️" },
  { id: "religioso", label: "Turismo Religioso & Igrejas", emoji: "⛪" },
  { id: "gastronomia", label: "Gastronomia & Charme", emoji: "🍷" },
  { id: "aventura", label: "Aventura & Trilhas", emoji: "🚙" },
  { id: "mergulho", label: "Mergulho & Vida Marinha", emoji: "🤿" },
  { id: "compras", label: "Compras & Artesanato", emoji: "🛍️" },
  { id: "festas", label: "Festas & Eventos", emoji: "🎭" },
];

/** Alias de compatibilidade */
export const TRAVEL_STYLE_FILTERS = TRIP_TYPE_FILTERS;

/** 2) Quem vai? */
export const COMPANION_FILTERS: FilterOptionMeta<CompanionProfile>[] = [
  { id: "casal", label: "Casal", emoji: "💑" },
  { id: "familia", label: "Família", emoji: "👨‍👩‍👧‍👦" },
  { id: "solo", label: "Solo / Amigos", emoji: "🎒" },
  { id: "melhor_idade", label: "60+ / Ritmo Leve", emoji: "🌿" },
];

/** 3) Estilo Econômico */
export const BUDGET_FILTERS: FilterOptionMeta<BudgetTier>[] = [
  { id: "economico", label: "Econômico", emoji: "💰" },
  { id: "padrao", label: "Padrão", emoji: "💎" },
  { id: "conforto", label: "Conforto / Premium", emoji: "👑" },
];

/** 4) Conforto & Acessibilidade */
export const COMFORT_FILTERS: FilterOptionMeta<ComfortProfile>[] = [
  { id: "ritmo_leve", label: "Ritmo Leve & Ar-Cond.", emoji: "🚐" },
  { id: "sem_escadas", label: "Sem Escadas / Areia Fofa", emoji: "🚶" },
  { id: "gestante", label: "Ideal para Gestantes", emoji: "🤰" },
  { id: "cadeirante", label: "Acessível (Cadeira de Rodas)", emoji: "♿" },
];

export function getHeroEnvironmentalSeal(
  profile: DetailedBiomeProfile
): string {
  switch (profile) {
    case "CORAL_REEF_COAST":
      return "Tábua de Marés por Porto + Clima INMET";
    case "OPEN_COAST":
      return "Condição do Mar, Ventos & Ondas + Clima INMET";
    case "MOUNTAIN":
      return "Clima de Serra & Visibilidade + INMET";
    case "WATERFALLS":
      return "Força das Cataratas (Copel) + Clima INMET";
    case "HISTORIC":
      return "Clima para Ladeiras, Arte & Cânions + INMET";
    case "ECOTOURISM":
      return "Transparência dos Rios + Clima INMET";
  }
}

export function getComfortFiltersForBiome(
  biome: BiomeType
): FilterOptionMeta<ComfortProfile>[] {
  if (biome === "litoral") {
    return COMFORT_FILTERS;
  }
  return COMFORT_FILTERS.map((opt) =>
    opt.id === "sem_escadas"
      ? { ...opt, label: "Sem Escadas / Terreno Plano" }
      : opt
  );
}

export function getBiomePresentation(biome: BiomeType): BiomePresentation {
  return BIOME_MAP[biome];
}

export function getAllBiomes(): BiomePresentation[] {
  return Object.values(BIOME_MAP);
}
