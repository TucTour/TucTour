export type HomeTucTargetId =
  | "wizard-step-1"
  | "wizard-step-2"
  | "wizard-step-3"
  | "wizard-step-4"
  | "home-results";

export type CityTucTargetId = "city-calendar" | "city-budget" | "city-pdf";

export type TucStoryTargetId =
  | "tuc-especies"
  | "tuc-ciencia"
  | "tuc-conservacao";

export type AnyTucTargetId =
  | HomeTucTargetId
  | CityTucTargetId
  | TucStoryTargetId;

export interface TucSpeechContent {
  badge: string;
  text: string;
}

export const TUC_PLAYFUL_CHIRPS: TucSpeechContent[] = [
  {
    badge: "Oi, viajante!",
    text: "Sou o Tuc! Vou voando com você até escolhermos as melhores datas da viagem.",
  },
  {
    badge: "Dica do Tuc",
    text: "Em destinos de praia, confira as datas em Ouro para pegar piscinas naturais bem rasinhas.",
  },
  {
    badge: "Sem pressa",
    text: "Aqui você compara clima estimado, maré e orçamento de graça e sem precisar criar senha.",
  },
];

export function getHomeTucMessage(params: {
  activeTarget: HomeTucTargetId;
  periodHeadline: string;
  rankedCount: number;
  selectedTripTypesCount: number;
  companionLabel: string | null;
}): TucSpeechContent {
  switch (params.activeTarget) {
    case "wizard-step-1":
      return {
        badge: "Passo 1 · Datas",
        text: `Bora escolher quando viajar! Hoje estamos vendo ${params.periodHeadline}.`,
      };
    case "wizard-step-2":
      return params.selectedTripTypesCount > 0
        ? {
            badge: "Passo 2 · Estilos",
            text: `Boa escolha! ${params.selectedTripTypesCount} ${
              params.selectedTripTypesCount === 1 ? "estilo marcado" : "estilos marcados"
            } — já filtrei os melhores destinos.`,
          }
        : {
            badge: "Passo 2 · Estilos",
            text: "Marque o que não pode faltar no passeio que eu destaco quem combina mais!",
          };
    case "wizard-step-3":
      return params.companionLabel
        ? {
            badge: "Passo 3 · Companhia",
            text: `Roteiro ajustado para ${params.companionLabel.toLowerCase()}! Agora falta só o orçamento.`,
          }
        : {
            badge: "Passo 3 · Companhia",
            text: "Me conta quem vai com você para eu calibrar ritmo, conforto e passeios.",
          };
    case "wizard-step-4":
      return {
        badge: "Passo 4 · Origem",
        text: "Escolha sua cidade de saída para ver a estimativa completa com aéreo e hotel!",
      };
    case "home-results":
      return {
        badge: "Ranking pronto",
        text: `Separei ${params.rankedCount} ${
          params.rankedCount === 1 ? "destino brasileiro" : "destinos brasileiros"
        } pela sua época. Clique em um para ver dia a dia!`,
      };
  }
}

export function getCityTucMessage(params: {
  activeTarget: CityTucTargetId;
  cityName: string;
  bestScoreLabel: string;
  travelersCount?: number;
}): TucSpeechContent {
  if (params.activeTarget === "city-pdf") {
    return {
      badge: "Seu roteiro em PDF",
      text: `Quer levar ${params.cityName} no bolso? Baixe o PDF grátis com clima, marés e links prontos!`,
    };
  }

  if (params.activeTarget === "city-budget") {
    const count = params.travelersCount ?? 2;
    if (count === 1) {
      return {
        badge: "Viagem solo",
        text: `Viagem solo dá liberdade total! Ajustei o orçamento de ${params.cityName} sob medida para você.`,
      };
    }
    if (count === 2) {
      return {
        badge: "Tuc & Tuca · Casal",
        text: `Eu e a Tuca já estamos juntinhos planejando a viagem de casal em ${params.cityName}!`,
      };
    }
    return {
      badge: `Família Tuc (${count} pessoas)`,
      text: `Família reunida para ${params.cityName}! Use − e + para ajustar o grupo e ver a turma comemorar.`,
    };
  }

  return {
    badge: "Calendário inteligente",
    text: `Estou de olho em ${params.cityName}! ${params.bestScoreLabel}. Clique nos dias para comparar.`,
  };
}

export function getTucStoryMessage(params: {
  activeTarget: TucStoryTargetId;
  filteredCount: number;
}): TucSpeechContent {
  switch (params.activeTarget) {
    case "tuc-especies":
      return {
        badge: "Guia de campo brasileiro",
        text: `Aqui no Brasil vivem 22 espécies da minha família! Filtre pelos biomas para conhecer ${params.filteredCount} destaques e os destinos onde nos avistar.`,
      };
    case "tuc-ciencia":
      return {
        badge: "Curiosidade científica",
        text: "Sabia que meu bico funciona como radiador térmico natural e ainda ajuda a replantar as florestas brasileiras?",
      };
    case "tuc-conservacao":
      return {
        badge: "Turismo consciente",
        text: "Bora viajar respeitando a natureza e planejar seu próximo roteiro com clima e marés certas no Viajômetro?",
      };
  }
}
