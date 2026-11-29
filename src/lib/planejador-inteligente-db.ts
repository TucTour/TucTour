/**
 * BORAVIAJAR! — BANCO DE DADOS RELACIONAL COMPACTO & MOTOR ASTRONÔMICO ATEMPORAL DE MARÉS (NEXT.JS)
 * Versão: 2026.1 | Compatível com Next.js App Router & Pages Router (Server & Client Components)
 *
 * FONTES OFICIAIS E CONFORMIDADE LEGAL:
 * 1. Tábua de Marés: Portos de Referência da Marinha do Brasil (DHN/CHM) + Algoritmo Harmônico Lunissolar Atemporal.
 * 2. Climatologia: Normais Climatológicas INMET + Zonas Bioclimáticas Costeiras e Continentais.
 * 3. Guias Credenciados: Base Aberta Oficial Cadastur / Ministério do Turismo (1º Sem/2026 - Higienizada LGPD).
 */

export type TideRegime = 'MACROMARE' | 'MESOMARE' | 'MICROMARE';
export type TideDependency =
  | 'CRITICAL_NATURAL_POOLS'
  | 'HIGH_SANDBAR_BEACH'
  | 'MODERATE_COASTAL'
  | 'SWELL_AND_WIND_DOMINATED'
  | 'INLAND_NO_TIDE';

export interface TideStation {
  stationId: string;
  portName: string;
  uf: string;
  lat: number;
  lon: number;
  regime: TideRegime;
  meanSpringLowM: number;
  meanNeapLowM: number;
  meanSpringHighM: number;
  baseMorningSpringLowHour: number;
  notes: string;
}

export interface MonthClimateInfo {
  m: string;
  st: 'gold' | 'mid' | 'low';
  badge: string;
  temp: string;
  cond: string;
  price: string;
  verdict: string;
}

export interface ClimateZone {
  zoneId: string;
  zoneName: string;
  bestMonthsIndices: number[];
  months: MonthClimateInfo[];
}

export interface TouristDestination {
  slug: string;
  cityName: string;
  uf: string;
  isCoastal: boolean;
  tideStationId: string | null;
  tideOffsetMin: number;
  maxIdealLowTideM: number | null;
  tideDependency: TideDependency;
  climateZoneId: string;
  cadasturGuidesSede: number;
  cadasturGuidesAtuacao: number;
  topAttractions: string[];
  scienceSchedulingRule: string;
}

export const BORAVIAJAR_SMART_DB: {
  metadata: Record<string, unknown>;
  tideStations: Record<string, TideStation>;
  climateZones: Record<string, ClimateZone>;
  destinations: Record<string, TouristDestination>;
} = {
  "metadata": {
    "version": "2026.1-NextJS-Compact",
    "sources": {
      "tides": "Diretoria de Hidrografia e Navegação (DHN / CHM - Marinha do Brasil) + Efemérides Astronômicas Lunissolares",
      "climate": "Instituto Nacional de Meteorologia (INMET - Normais Climatológicas 1991-2020) + Open-Meteo API",
      "guides": "Ministério do Turismo - Base Oficial Cadastur 1º Semestre 2026 (Higienizada LGPD)"
    },
    "legalDisclaimer": "Previsões maregráficas e climáticas destinadas exclusivamente ao planejamento turístico de lazer. Não utilizar para navegação oficial."
  },
  "tideStations": {
    "PA_SALINOPOLIS": {
      "stationId": "PA_SALINOPOLIS",
      "portName": "Porto de Salinópolis / Belém (DHN)",
      "uf": "PA",
      "lat": -0.613,
      "lon": -47.356,
      "regime": "MACROMARE",
      "meanSpringLowM": 0.2,
      "meanNeapLowM": 1.35,
      "meanSpringHighM": 5.2,
      "baseMorningSpringLowHour": 9.5,
      "notes": "Macromaré amazônica/equatorial com forte corrente de vazante e variação superior a 5 metros."
    },
    "MA_ITAQUI": {
      "stationId": "MA_ITAQUI",
      "portName": "Porto do Itaqui / São Luís (DHN)",
      "uf": "MA",
      "lat": -2.578,
      "lon": -44.369,
      "regime": "MACROMARE",
      "meanSpringLowM": 0.15,
      "meanNeapLowM": 1.6,
      "meanSpringHighM": 6.6,
      "baseMorningSpringLowHour": 10.2,
      "notes": "Segunda maior variação de maré da América do Sul (até 6,8m); define navegação em Alcântara e deltas."
    },
    "PI_LUIS_CORREIA": {
      "stationId": "PI_LUIS_CORREIA",
      "portName": "Porto de Luís Correia / Delta do Parnaíba (DHN)",
      "uf": "PI",
      "lat": -2.875,
      "lon": -41.667,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.1,
      "meanNeapLowM": 0.9,
      "meanSpringHighM": 3.3,
      "baseMorningSpringLowHour": 9.8,
      "notes": "Controla as piscinas naturais da Praia de Macapá/Maramar e os igarapés do Delta do Parnaíba."
    },
    "CE_MUCURIPE": {
      "stationId": "CE_MUCURIPE",
      "portName": "Porto de Mucuripe / Fortaleza (DHN)",
      "uf": "CE",
      "lat": -3.715,
      "lon": -38.477,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.05,
      "meanNeapLowM": 0.85,
      "meanSpringHighM": 3.1,
      "baseMorningSpringLowHour": 9.4,
      "notes": "Referência para todo o litoral cearense (Jericoacoara, Lagoinha, Morro Branco e Canoa Quebrada)."
    },
    "RN_NATAL": {
      "stationId": "RN_NATAL",
      "portName": "Porto de Natal / Capitania dos Portos (DHN)",
      "uf": "RN",
      "lat": -5.779,
      "lon": -35.205,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.05,
      "meanNeapLowM": 0.78,
      "meanSpringHighM": 2.7,
      "baseMorningSpringLowHour": 9.25,
      "notes": "Essencial para os Parrachos de Maracajaú, Rio do Fogo, travessias de buggy e Praia da Pipa."
    },
    "PB_CABEDELO": {
      "stationId": "PB_CABEDELO",
      "portName": "Porto de Cabedelo / João Pessoa (DHN)",
      "uf": "PB",
      "lat": -6.974,
      "lon": -34.839,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.05,
      "meanNeapLowM": 0.75,
      "meanSpringHighM": 2.6,
      "baseMorningSpringLowHour": 9.15,
      "notes": "Rege as Piscinas Naturais do Seixas, Picãozinho, Caribessa e a emersão da Ilha de Areia Vermelha."
    },
    "PE_RECIFE_SUAPE": {
      "stationId": "PE_RECIFE_SUAPE",
      "portName": "Porto do Recife & Suape (DHN)",
      "uf": "PE",
      "lat": -8.055,
      "lon": -34.871,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.05,
      "meanNeapLowM": 0.72,
      "meanSpringHighM": 2.5,
      "baseMorningSpringLowHour": 9.1,
      "notes": "Determina a visitação às Piscinas Naturais de Porto de Galinhas, Praia dos Carneiros e Itamaracá."
    },
    "PE_NORONHA": {
      "stationId": "PE_NORONHA",
      "portName": "Porto de Santo Antônio / Fernando de Noronha (DHN)",
      "uf": "PE",
      "lat": -3.834,
      "lon": -32.403,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.1,
      "meanNeapLowM": 0.8,
      "meanSpringHighM": 2.6,
      "baseMorningSpringLowHour": 9.3,
      "notes": "Governa a abertura e cota diária da Piscina Natural do Atalaia e Baía dos Porcos."
    },
    "AL_MACEIO": {
      "stationId": "AL_MACEIO",
      "portName": "Porto de Maceió / Jaraguá (DHN)",
      "uf": "AL",
      "lat": -9.673,
      "lon": -35.723,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.0,
      "meanNeapLowM": 0.7,
      "meanSpringHighM": 2.45,
      "baseMorningSpringLowHour": 9.05,
      "notes": "Coração do Caribe Brasileiro: Galés de Maragogi, Caminho de Moisés, Milagres, Patacho e Pajuçara."
    },
    "SE_ARACAJU": {
      "stationId": "SE_ARACAJU",
      "portName": "Terminal de Inácio Barbosa / Aracaju (DHN)",
      "uf": "SE",
      "lat": -10.916,
      "lon": -37.047,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.1,
      "meanNeapLowM": 0.75,
      "meanSpringHighM": 2.3,
      "baseMorningSpringLowHour": 9.15,
      "notes": "Regula a emersão da Croa do Goré, Ilha dos Namorados e bancos de areia de Mangue Seco."
    },
    "BA_SALVADOR": {
      "stationId": "BA_SALVADOR",
      "portName": "Porto de Salvador / Baía de Todos-os-Santos (DHN)",
      "uf": "BA",
      "lat": -12.967,
      "lon": -38.514,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.05,
      "meanNeapLowM": 0.78,
      "meanSpringHighM": 2.65,
      "baseMorningSpringLowHour": 9.1,
      "notes": "Controla as piscinas de Praia do Forte, Guarajuba, Morro de São Paulo (Garapuá) e Moreré (Boipeba)."
    },
    "BA_ILHEUS_PORTO_SEGURO": {
      "stationId": "BA_ILHEUS_PORTO_SEGURO",
      "portName": "Porto de Ilhéus / Recife de Fora / Abrolhos (DHN)",
      "uf": "BA",
      "lat": -14.782,
      "lon": -39.023,
      "regime": "MESOMARE",
      "meanSpringLowM": 0.05,
      "meanNeapLowM": 0.72,
      "meanSpringHighM": 2.35,
      "baseMorningSpringLowHour": 9.0,
      "notes": "Crítico para Taipu de Fora (Maraú), Parque Marinho de Recife de Fora (Porto Seguro), Corumbau e Abrolhos."
    },
    "ES_VITORIA": {
      "stationId": "ES_VITORIA",
      "portName": "Porto de Vitória / Tubarão (DHN)",
      "uf": "ES",
      "lat": -20.322,
      "lon": -40.338,
      "regime": "MICROMARE",
      "meanSpringLowM": 0.05,
      "meanNeapLowM": 0.55,
      "meanSpringHighM": 1.65,
      "baseMorningSpringLowHour": 8.9,
      "notes": "Transição para micromaré; afeta piscinas costeiras de Vila Velha, Guarapari e Dunas de Itaúnas."
    },
    "RJ_ARRAIAL_FORNO": {
      "stationId": "RJ_ARRAIAL_FORNO",
      "portName": "Porto do Forno / Arraial do Cabo (DHN)",
      "uf": "RJ",
      "lat": -22.971,
      "lon": -42.016,
      "regime": "MICROMARE",
      "meanSpringLowM": 0.1,
      "meanNeapLowM": 0.48,
      "meanSpringHighM": 1.3,
      "baseMorningSpringLowHour": 8.85,
      "notes": "Micromaré; a transparência da água depende da Ressurgência (vento NE) e ausência de ressaca de Sul."
    },
    "RJ_RIO_ANGRA": {
      "stationId": "RJ_RIO_ANGRA",
      "portName": "Porto do Rio de Janeiro & Angra dos Reis (DHN)",
      "uf": "RJ",
      "lat": -22.896,
      "lon": -43.165,
      "regime": "MICROMARE",
      "meanSpringLowM": 0.1,
      "meanNeapLowM": 0.5,
      "meanSpringHighM": 1.35,
      "baseMorningSpringLowHour": 9.0,
      "notes": "Regula entrada no Saco do Mamanguá (Paraty), Lagoa Azul (Ilha Grande) e praias oceânicas."
    },
    "SP_SAO_SEBASTIAO": {
      "stationId": "SP_SAO_SEBASTIAO",
      "portName": "Porto de São Sebastião & Santos (DHN)",
      "uf": "SP",
      "lat": -23.812,
      "lon": -45.401,
      "regime": "MICROMARE",
      "meanSpringLowM": 0.1,
      "meanNeapLowM": 0.52,
      "meanSpringHighM": 1.4,
      "baseMorningSpringLowHour": 8.8,
      "notes": "Influencia faixa de areia em Ubatuba, Ilhabela e travessias para Ilha das Couves e As Ilhas."
    },
    "PR_PARANAGUA": {
      "stationId": "PR_PARANAGUA",
      "portName": "Porto de Paranaguá / Ilha do Mel (DHN)",
      "uf": "PR",
      "lat": -25.502,
      "lon": -48.525,
      "regime": "MICROMARE",
      "meanSpringLowM": 0.1,
      "meanNeapLowM": 0.6,
      "meanSpringHighM": 1.75,
      "baseMorningSpringLowHour": 9.2,
      "notes": "Importante para acesso à Gruta das Encantadas na Ilha do Mel e baía de Guaraqueçaba."
    },
    "SC_ITAJAI_FLORIPA": {
      "stationId": "SC_ITAJAI_FLORIPA",
      "portName": "Porto de Itajaí & Florianópolis (DHN)",
      "uf": "SC",
      "lat": -27.595,
      "lon": -48.562,
      "regime": "MICROMARE",
      "meanSpringLowM": 0.1,
      "meanNeapLowM": 0.45,
      "meanSpringHighM": 1.2,
      "baseMorningSpringLowHour": 8.75,
      "notes": "Micromaré; afeta piscinas naturais de Bombinhas (Sepultura), Ilha do Campeche e Guarda do Embaú."
    },
    "RS_IMBITUBA_TORRES": {
      "stationId": "RS_IMBITUBA_TORRES",
      "portName": "Porto de Imbituba & Torres (DHN)",
      "uf": "RS",
      "lat": -28.231,
      "lon": -48.651,
      "regime": "MICROMARE",
      "meanSpringLowM": 0.15,
      "meanNeapLowM": 0.4,
      "meanSpringHighM": 0.95,
      "baseMorningSpringLowHour": 8.6,
      "notes": "Menor variação astronômica do país; nível do mar é dominado por maré meteorológica (vento Sul vs. NE)."
    }
  },
  "climateZones": {
    "ZONA_01_NE_ORIENTAL_CORAIS": {
      "zoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "zoneName": "Litoral Oriental do Nordeste (RN, PB, PE, AL, SE)",
      "bestMonthsIndices": [
        0,
        1,
        2,
        8,
        9,
        10,
        11
      ],
      "months": [
        {
          "m": "Janeiro",
          "st": "gold",
          "badge": "🟢 Janela Ideal",
          "temp": "☀️ 31°C",
          "cond": "🌊 Mar Azul-Turquesa",
          "price": "🔥 Alta Temporada",
          "verdict": "Água morna e cristalina todos os dias; priorize dias de Lua Nova ou Cheia (maré 0.1m)."
        },
        {
          "m": "Fevereiro",
          "st": "gold",
          "badge": "🟢 Janela Ideal",
          "temp": "☀️ 31°C",
          "cond": "🌊 Visibilidade Máxima",
          "price": "🔥 Carnaval / Alta",
          "verdict": "Corais e piscinas naturais no auge da transparência e sol forte."
        },
        {
          "m": "Março",
          "st": "gold",
          "badge": "🟢 Janela Ideal",
          "temp": "☀️ 30°C",
          "cond": "🌊 Águas Quentes",
          "price": "💰 Preço Equilibrado",
          "verdict": "Fim das férias escolares: praias mais vazias e mar ainda claríssimo."
        },
        {
          "m": "Abril",
          "st": "mid",
          "badge": "🟡 Transição",
          "temp": "🌤️ 29°C",
          "cond": "🌊 Chuvas Rápidas",
          "price": "💰 Economia (-20%)",
          "verdict": "Sol predomina, mas exige escolher estritamente a semana de maré 0.0m a 0.2m."
        },
        {
          "m": "Maio",
          "st": "low",
          "badge": "🌧️ Mês Chuvoso",
          "temp": "🌧️ 28°C",
          "cond": "🌊 Mar Mais Turvo",
          "price": "💰 Baixa Temporada",
          "verdict": "Chuvas costeiras aumentam a vazão dos rios e reduzem a visibilidade nos recifes."
        },
        {
          "m": "Junho",
          "st": "low",
          "badge": "🌧️ Chuva / São João",
          "temp": "🌧️ 27°C",
          "cond": "🪗 Forte Cultural",
          "price": "💰 Baixa no Litoral",
          "verdict": "Mês mais chuvoso no mar, mas excelente para festas juninas e gastronomia."
        },
        {
          "m": "Julho",
          "st": "mid",
          "badge": "🟡 Férias / Instável",
          "temp": "🌤️ 27°C",
          "cond": "🌊 Vento & Nuvens",
          "price": "🔥 Férias Escolares",
          "verdict": "Intercala dias de sol com chuvas passageiras; foque em praias abrigadas e buggies."
        },
        {
          "m": "Agosto",
          "st": "mid",
          "badge": "🟡 Mar Clareando",
          "temp": "🌤️ 28°C",
          "cond": "💨 Sol & Brisa",
          "price": "💎 Ótimo Custo-Benefício",
          "verdict": "Segunda quinzena já apresenta céu azul firme e água voltando ao tom esmeralda."
        },
        {
          "m": "Setembro",
          "st": "gold",
          "badge": "🟢 Mês Campeão",
          "temp": "☀️ 29°C",
          "cond": "🌊 Maré 0.1m Perfeita",
          "price": "💎 25% Mais Barato",
          "verdict": "Favorito dos viajantes experientes: sol pleno, mar de vidro e tarifas de baixa temporada."
        },
        {
          "m": "Outubro",
          "st": "gold",
          "badge": "🟢 Mês Campeão",
          "temp": "☀️ 30°C",
          "cond": "🌊 Seca & Corais Claros",
          "price": "💎 Melhor Época",
          "verdict": "Índice mínimo de chuvas no ano e marés baixas espetaculares pela manhã."
        },
        {
          "m": "Novembro",
          "st": "gold",
          "badge": "🟢 Janela Ideal",
          "temp": "☀️ 31°C",
          "cond": "🌊 Transparência 10/10",
          "price": "💰 Pré-Verão VIP",
          "verdict": "Calor de verão e mar caribenho antes da lotação de dezembro."
        },
        {
          "m": "Dezembro",
          "st": "gold",
          "badge": "🟢 Janela Ideal",
          "temp": "☀️ 31°C",
          "cond": "☀️ Verão Vibrante",
          "price": "🔥 Alta / Festas",
          "verdict": "Clima perfeito para famílias, lanchas e catamarãs."
        }
      ]
    },
    "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS": {
      "zoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "zoneName": "Litoral Setentrional & Equatorial (CE, PI, MA, PA)",
      "bestMonthsIndices": [
        5,
        6,
        7,
        8,
        9,
        10,
        11
      ],
      "months": [
        {
          "m": "Janeiro",
          "st": "mid",
          "badge": "🟡 Verão / Transição",
          "temp": "🌤️ 30°C",
          "cond": "💨 Brisa & Sol",
          "price": "🔥 Alta Temporada",
          "verdict": "Bom para praias do Ceará, mas lagoas dos Lençóis ainda estão começando a encher."
        },
        {
          "m": "Fevereiro",
          "st": "low",
          "badge": "🌧️ Início das Chuvas",
          "temp": "🌧️ 29°C",
          "cond": "🌧️ Chuvas Tropicais",
          "price": "💰 Baixa (exceto Carnaval)",
          "verdict": "Período chuvoso na faixa norte (época em que as lagoas acumulam água)."
        },
        {
          "m": "Março",
          "st": "low",
          "badge": "🌧️ Mês Chuvoso",
          "temp": "🌧️ 29°C",
          "cond": "🌧️ Alta Precipitação",
          "price": "💰 Baixa Temporada",
          "verdict": "Mês mais chuvoso em Jericoacoara, Lençóis e Salinópolis."
        },
        {
          "m": "Abril",
          "st": "low",
          "badge": "🌧️ Chuvas de Outono",
          "temp": "🌧️ 29°C",
          "cond": "🌧️ Lagoas Enchendo",
          "price": "💰 Baixa Temporada",
          "verdict": "Ainda chove com frequência; estradas de areia ficam pesadas."
        },
        {
          "m": "Maio",
          "st": "mid",
          "badge": "🟡 Fim das Chuvas",
          "temp": "🌤️ 30°C",
          "cond": "💧 Lagoas 100% Cheias",
          "price": "💰 Excelente Valor",
          "verdict": "As chuvas diminuem no fim do mês e as lagoas das dunas atingem volume máximo."
        },
        {
          "m": "Junho",
          "st": "gold",
          "badge": "🟢 Auge das Lagoas",
          "temp": "☀️ 30°C",
          "cond": "💎 Lagoas Azul-Cristal",
          "price": "💎 Melhor Época",
          "verdict": "Ápice absoluto para Lençóis Maranhenses, Delta e Jeri: sol firme e lagoas transbordando."
        },
        {
          "m": "Julho",
          "st": "gold",
          "badge": "🟢 Sol & Lagoas Cheias",
          "temp": "☀️ 30°C",
          "cond": "☀️ Zero Chuva",
          "price": "🔥 Férias de Julho",
          "verdict": "Céu de brigadeiro todos os dias em Salinópolis, Lençóis e Ceará."
        },
        {
          "m": "Agosto",
          "st": "gold",
          "badge": "🟢 Sol & Bons Ventos",
          "temp": "☀️ 31°C",
          "cond": "🪁 Paraíso Kitesurf",
          "price": "💎 Ótimo Valor",
          "verdict": "Seca absoluta, pôr do sol cinematográfico nas dunas e ventos perfeitos."
        },
        {
          "m": "Setembro",
          "st": "gold",
          "badge": "🟢 Janela Ideal",
          "temp": "☀️ 31°C",
          "cond": "☀️ 100% Sol",
          "price": "💰 Preço Equilibrado",
          "verdict": "Excelente para todo o litoral do Ceará, Piauí e Santo Amaro."
        },
        {
          "m": "Outubro",
          "st": "gold",
          "badge": "🟢 Seca & Praias",
          "temp": "☀️ 31°C",
          "cond": "🌊 Mar Calmo na Baixa",
          "price": "💰 Bom Valor",
          "verdict": "Perfeito para Jericoacoara e Canoa Quebrada (nos Lençóis, priorize Santo Amaro)."
        },
        {
          "m": "Novembro",
          "st": "gold",
          "badge": "🟢 Pré-Verão",
          "temp": "☀️ 31°C",
          "cond": "☀️ Sol Garantido",
          "price": "💰 Pré-Verão",
          "verdict": "Clima seco e quente em toda a costa norte/nordeste."
        },
        {
          "m": "Dezembro",
          "st": "gold",
          "badge": "🟢 Verão & Festas",
          "temp": "☀️ 31°C",
          "cond": "☀️ Festas & Praia",
          "price": "🔥 Alta Temporada",
          "verdict": "Altíssima energia em Jeri, Fortaleza e Atins."
        }
      ]
    },
    "ZONA_03_BAHIA_COSTA_RECIFES": {
      "zoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "zoneName": "Litoral da Bahia (Salvador, Morro, Boipeba, Maraú, Itacaré, Porto Seguro, Abrolhos)",
      "bestMonthsIndices": [
        0,
        1,
        2,
        7,
        8,
        9,
        10,
        11
      ],
      "months": [
        {
          "m": "Janeiro",
          "st": "gold",
          "badge": "🟢 Verão Baiano",
          "temp": "☀️ 31°C",
          "cond": "🌊 Piscinas Cristalina",
          "price": "🔥 Alta Temporada",
          "verdict": "Água quente e transparente em Moreré, Taipu de Fora e Recife de Fora."
        },
        {
          "m": "Fevereiro",
          "st": "gold",
          "badge": "🟢 Carnaval & Sol",
          "temp": "☀️ 31°C",
          "cond": "🌊 Mar de Piscina",
          "price": "🔥 Alta / Carnaval",
          "verdict": "Excelente visibilidade marinha e energia única na Bahia."
        },
        {
          "m": "Março",
          "st": "gold",
          "badge": "🟢 Mês Campeão",
          "temp": "☀️ 30°C",
          "cond": "🌊 Águas Mornas",
          "price": "💎 Ótimo Valor",
          "verdict": "Calor de verão com praias muito mais tranquilas e preços menores."
        },
        {
          "m": "Abril",
          "st": "mid",
          "badge": "🟡 Outono Tropical",
          "temp": "🌤️ 29°C",
          "cond": "🌦️ Pancadas Rápidas",
          "price": "💰 Economia (-20%)",
          "verdict": "Intercala dias lindos de sol com chuvas passageiras noturnas."
        },
        {
          "m": "Maio",
          "st": "low",
          "badge": "🌧️ Chuvas Costeiras",
          "temp": "🌧️ 27°C",
          "cond": "🌊 Mar Mais Mexido",
          "price": "💰 Baixa Temporada",
          "verdict": "Mês mais chuvoso em Salvador, Morro de São Paulo e Costa do Dendê."
        },
        {
          "m": "Junho",
          "st": "mid",
          "badge": "🟡 Inverno Tropical",
          "temp": "🌤️ 26°C",
          "cond": "🐋 Temporada Baleias",
          "price": "💰 Baixa Temporada",
          "verdict": "No sul da Bahia (Porto Seguro/Abrolhos) já começa a temporada das Baleias Jubarte!"
        },
        {
          "m": "Julho",
          "st": "mid",
          "badge": "🟡 Baleias Jubarte",
          "temp": "🌤️ 26°C",
          "cond": "🐋 Avistamento Jubarte",
          "price": "🔥 Férias Escolares",
          "verdict": "Auge das baleias em Abrolhos, Prado e Praia do Forte; escolha dias de maré 0.1m."
        },
        {
          "m": "Agosto",
          "st": "gold",
          "badge": "🟢 Sol + Baleias",
          "temp": "☀️ 27°C",
          "cond": "🌊 Mar Clareando",
          "price": "💎 Custo-Benefício",
          "verdict": "Chuvas diminuem drasticamente e as baleias Jubarte dão show no mar."
        },
        {
          "m": "Setembro",
          "st": "gold",
          "badge": "🟢 Primavera Seca",
          "temp": "☀️ 28°C",
          "cond": "🌊 Taipu & Moreré 10/10",
          "price": "💎 25% Mais Barato",
          "verdict": "Maré viva da primavera deixa as piscinas naturais espetaculares."
        },
        {
          "m": "Outubro",
          "st": "gold",
          "badge": "🟢 Janela Ideal",
          "temp": "☀️ 29°C",
          "cond": "🌊 Sol Firme",
          "price": "💰 Excelente Valor",
          "verdict": "Excelente em toda a costa baiana, de Praia do Forte a Trancoso/Caraíva."
        },
        {
          "m": "Novembro",
          "st": "gold",
          "badge": "🟢 Pré-Verão",
          "temp": "☀️ 30°C",
          "cond": "🌊 Água Azul",
          "price": "💰 Pré-Verão VIP",
          "verdict": "Dias quentes e mar calmo sem filas nos passeios de lancha."
        },
        {
          "m": "Dezembro",
          "st": "gold",
          "badge": "🟢 Verão Pleno",
          "temp": "☀️ 31°C",
          "cond": "☀️ Alto Astral",
          "price": "🔥 Alta / Réveillon",
          "verdict": "Um dos destinos de fim de ano mais desejados do mundo."
        }
      ]
    },
    "ZONA_04_SUDESTE_RESSURGENCIA_ES_RJ": {
      "zoneId": "ZONA_04_SUDESTE_RESSURGENCIA_ES_RJ",
      "zoneName": "Região dos Lagos, Arraial do Cabo, Búzios, Rio & Espírito Santo",
      "bestMonthsIndices": [
        1,
        2,
        3,
        4,
        7,
        8,
        9,
        10
      ],
      "months": [
        {
          "m": "Janeiro",
          "st": "mid",
          "badge": "🟡 Verão Lotado",
          "temp": "☀️ 31°C",
          "cond": "🌊 Calor + Trânsito",
          "price": "🔥 Alta Máxima",
          "verdict": "Muito sol e mar bonito pela manhã, mas praias lotadas e pancadas de verão à tarde."
        },
        {
          "m": "Fevereiro",
          "st": "gold",
          "badge": "🟢 Águas Claras",
          "temp": "☀️ 31°C",
          "cond": "🌊 Ressurgência Ativa",
          "price": "🔥 Alta (Fora Carnaval)",
          "verdict": "Vento Nordeste ativa o fenômeno da ressurgência, deixando Arraial com água caribenha."
        },
        {
          "m": "Março",
          "st": "gold",
          "badge": "🟢 Mês Campeão",
          "temp": "☀️ 29°C",
          "cond": "🌊 Mar Calmo & Quente",
          "price": "💎 Melhor Época",
          "verdict": "Sem a multidão de janeiro, sem chuvas fortes e com mar incrivelmente transparente."
        },
        {
          "m": "Abril",
          "st": "gold",
          "badge": "🟢 Outono Cristalino",
          "temp": "☀️ 27°C",
          "cond": "🌊 Visibilidade 15m+",
          "price": "💎 Ótimo Valor",
          "verdict": "Um dos melhores meses para passeio de barco e mergulho em Arraial, Búzios e Guarapari."
        },
        {
          "m": "Maio",
          "st": "gold",
          "badge": "🟢 Seca & Céu Azul",
          "temp": "🌤️ 25°C",
          "cond": "🌊 Sem Chuva",
          "price": "💰 Baixa Temporada",
          "verdict": "Dias secos e ensolarados com preços excelentes (evite apenas dias de frente fria)."
        },
        {
          "m": "Junho",
          "st": "mid",
          "badge": "🟡 Inverno Seco",
          "temp": "🌤️ 24°C",
          "cond": "🌊 Água Mais Fria",
          "price": "💰 Baixa Temporada",
          "verdict": "Quase não chove e os mirantes estão limpos, mas a água do mar fica gelada."
        },
        {
          "m": "Julho",
          "st": "mid",
          "badge": "🟡 Atenção ao Vento Sul",
          "temp": "🌤️ 23°C",
          "cond": "💨 Risco de Ressaca",
          "price": "🔥 Férias Escolares",
          "verdict": "Frentes frias de Sul podem suspender saídas de barco na Marinha por 1 ou 2 dias."
        },
        {
          "m": "Agosto",
          "st": "gold",
          "badge": "🟢 Sol de Inverno",
          "temp": "☀️ 25°C",
          "cond": "🌊 Dias Límpidos",
          "price": "💰 Ótimo Preço",
          "verdict": "Excelente para trilhas costeiras, mirantes e passeios em dias de vento Leste/Nordeste."
        },
        {
          "m": "Setembro",
          "st": "gold",
          "badge": "🟢 Primavera Clara",
          "temp": "☀️ 26°C",
          "cond": "🌊 Água Turquesa",
          "price": "💎 Custo-Benefício",
          "verdict": "Retorno dos ventos de Nordeste que deixam as Prainhas do Pontal do Atalaia cristalinas."
        },
        {
          "m": "Outubro",
          "st": "gold",
          "badge": "🟢 Janela Ideal",
          "temp": "☀️ 27°C",
          "cond": "🌊 Mar Azul",
          "price": "💰 Bom Valor",
          "verdict": "Clima quente e praias ainda tranquilas durante a semana."
        },
        {
          "m": "Novembro",
          "st": "gold",
          "badge": "🟢 Pré-Verão",
          "temp": "☀️ 28°C",
          "cond": "🌊 Excelente p/ Barco",
          "price": "💰 Pré-Verão",
          "verdict": "Ótima janela antes das chuvas de verão de dezembro/janeiro."
        },
        {
          "m": "Dezembro",
          "st": "mid",
          "badge": "🟡 Início do Verão",
          "temp": "☀️ 30°C",
          "cond": "🌦️ Sol + Chuva Tarde",
          "price": "🔥 Alta / Festas",
          "verdict": "Saia sempre nos primeiros barcos das 08h00 da manhã."
        }
      ]
    },
    "ZONA_05_COSTA_VERDE_LITORAL_SP": {
      "zoneId": "ZONA_05_COSTA_VERDE_LITORAL_SP",
      "zoneName": "Costa Verde & Litoral Norte SP (Paraty, Angra, Ilha Grande, Ubatuba, Ilhabela, São Sebastião)",
      "bestMonthsIndices": [
        2,
        3,
        4,
        7,
        8,
        9,
        10
      ],
      "months": [
        {
          "m": "Janeiro",
          "st": "low",
          "badge": "🌧️ Verão Chuvoso",
          "temp": "🌧️ 30°C",
          "cond": "🌦️ Chuvas de Serra",
          "price": "🔥 Alta Máxima",
          "verdict": "A Serra do Mar retém umidade no verão; faz calor, mas chove forte quase todo fim de tarde."
        },
        {
          "m": "Fevereiro",
          "st": "mid",
          "badge": "🟡 Calor & Cachoeiras",
          "temp": "🌤️ 30°C",
          "cond": "🌊 Manhãs de Sol",
          "price": "🔥 Alta / Carnaval",
          "verdict": "Faça passeios de lancha sempre entre 08h30 e 14h30 antes da chuva de verão."
        },
        {
          "m": "Março",
          "st": "gold",
          "badge": "🟢 Mês Campeão",
          "temp": "☀️ 29°C",
          "cond": "🌊 Água Quente & Clara",
          "price": "💎 Melhor Época",
          "verdict": "As chuvas despencam na 2ª quinzena e a água do mar continua quentinha (26°C)!"
        },
        {
          "m": "Abril",
          "st": "gold",
          "badge": "🟢 Outono Esmeralda",
          "temp": "☀️ 27°C",
          "cond": "🌊 Mar de Piscina",
          "price": "💎 Custo-Benefício",
          "verdict": "Água verde-esmeralda perfeita na Lagoa Azul (Ilha Grande), Saco do Mamanguá e Ilha das Couves."
        },
        {
          "m": "Maio",
          "st": "gold",
          "badge": "🟢 Seca & Sol",
          "temp": "☀️ 25°C",
          "cond": "🌊 Visibilidade Máxima",
          "price": "💰 Baixa Temporada",
          "verdict": "Excelente para lancha, mergulho, centro histórico de Paraty e trilhas."
        },
        {
          "m": "Junho",
          "st": "mid",
          "badge": "🟡 Inverno Seco",
          "temp": "🌤️ 23°C",
          "cond": "☀️ Sem Chuvas",
          "price": "💰 Baixa Temporada",
          "verdict": "Dias lindos de céu azul sem chuva, ideal para gastronomia e passeios de barco."
        },
        {
          "m": "Julho",
          "st": "gold",
          "badge": "🟢 FLIP & Baleias",
          "temp": "☀️ 23°C",
          "cond": "🐋 Baleias em Ilhabela",
          "price": "🔥 Férias / Eventos",
          "verdict": "Temporada de avistamento de baleias em Ilhabela/São Sebastião e eventos culturais em Paraty."
        },
        {
          "m": "Agosto",
          "st": "gold",
          "badge": "🟢 Seca Garantida",
          "temp": "☀️ 24°C",
          "cond": "🌊 Mar Calmo",
          "price": "💰 Ótimo Valor",
          "verdict": "O mês com menor índice de chuva do ano inteiro na Costa Verde."
        },
        {
          "m": "Setembro",
          "st": "gold",
          "badge": "🟢 Primavera",
          "temp": "☀️ 25°C",
          "cond": "🌊 Águas Claras",
          "price": "💰 Bom Preço",
          "verdict": "Temperatura sobe e as praias continuam vazias e preservadas."
        },
        {
          "m": "Outubro",
          "st": "mid",
          "badge": "🟡 Bom",
          "temp": "🌤️ 26°C",
          "cond": "🌊 Sol & Brisa",
          "price": "💰 Preço Moderado",
          "verdict": "Boa janela para fins de semana prolongados."
        },
        {
          "m": "Novembro",
          "st": "mid",
          "badge": "🟡 Pré-Verão",
          "temp": "🌤️ 28°C",
          "cond": "🌊 Calor Voltando",
          "price": "💰 Pré-Verão",
          "verdict": "Priorize saídas matinais de lancha."
        },
        {
          "m": "Dezembro",
          "st": "low",
          "badge": "🌧️ Chuvas de Verão",
          "temp": "🌧️ 29°C",
          "cond": "🌦️ Instável à Tarde",
          "price": "🔥 Alta / Réveillon",
          "verdict": "Alta energia de festas, mas sujeito a trovoadas vespertinas."
        }
      ]
    },
    "ZONA_06_LITORAL_SUL_SUBTROPICAL": {
      "zoneId": "ZONA_06_LITORAL_SUL_SUBTROPICAL",
      "zoneName": "Litoral Sul do Brasil (Florianópolis, Bombinhas, Baln. Camboriú, Imbituba, Ilha do Mel, Torres)",
      "bestMonthsIndices": [
        0,
        1,
        2,
        3,
        10,
        11
      ],
      "months": [
        {
          "m": "Janeiro",
          "st": "gold",
          "badge": "🟢 Auge do Verão Sul",
          "temp": "☀️ 29°C",
          "cond": "🌊 Água Boa p/ Banho",
          "price": "🔥 Alta Temporada",
          "verdict": "Diferente do Sudeste, no Sul o verão é a época em que a água do mar fica gostosa para banho!"
        },
        {
          "m": "Fevereiro",
          "st": "gold",
          "badge": "🟢 Mar Quente & Claro",
          "temp": "☀️ 29°C",
          "cond": "🌊 Ilha do Campeche 10/10",
          "price": "🔥 Alta / Carnaval",
          "verdict": "Água na temperatura mais quente do ano em Bombinhas e Florianópolis."
        },
        {
          "m": "Março",
          "st": "gold",
          "badge": "🟢 Mês Campeão",
          "temp": "☀️ 28°C",
          "cond": "🌊 Mar de Vidro",
          "price": "💎 30% Mais Barato",
          "verdict": "O melhor segredo de Santa Catarina: mar ainda quente e cristalino, zero trânsito e preços baixos."
        },
        {
          "m": "Abril",
          "st": "gold",
          "badge": "🟢 Outono Dourado",
          "temp": "☀️ 25°C",
          "cond": "🌊 Sem Vento / Calmo",
          "price": "💎 Ótimo Valor",
          "verdict": "Dias perfeitos de outono com céu limpo e mar super calmo."
        },
        {
          "m": "Maio",
          "st": "mid",
          "badge": "🟡 Clima Ameno",
          "temp": "🌤️ 22°C",
          "cond": "🍽️ Gastronomia & Trilhas",
          "price": "💰 Baixa Temporada",
          "verdict": "Frio para entrar na água, mas excelente para trilhas, ostras e parques (Beto Carrero/BC)."
        },
        {
          "m": "Junho",
          "st": "low",
          "badge": "❄️ Inverno no Litoral",
          "temp": "❄️ 19°C",
          "cond": "🌊 Mar Gelado",
          "price": "💰 Baixa Temporada",
          "verdict": "Baixa temporada de praia; bom apenas para parques urbanos e gastronomia."
        },
        {
          "m": "Julho",
          "st": "mid",
          "badge": "🟡 Baleia Franca",
          "temp": "❄️ 18°C",
          "cond": "🐋 Baleias em Imbituba/Garopaba",
          "price": "💰 Férias",
          "verdict": "Começa a temporada da Baleia Franca em Garopaba, Praia do Rosa e Imbituba!"
        },
        {
          "m": "Agosto",
          "st": "mid",
          "badge": "🟡 Auge Baleia Franca",
          "temp": "🌤️ 19°C",
          "cond": "🐋 Berçário de Baleias",
          "price": "💰 Baixa Temporada",
          "verdict": "Ápice do avistamento de baleias com filhotes bem perto da areia em SC."
        },
        {
          "m": "Setembro",
          "st": "mid",
          "badge": "🟡 Primavera",
          "temp": "🌤️ 21°C",
          "cond": "🐋 Baleias + Flores",
          "price": "💰 Bom Preço",
          "verdict": "Fim da temporada das baleias e início do aquecimento."
        },
        {
          "m": "Outubro",
          "st": "mid",
          "badge": "🟡 Festas Alemãs",
          "temp": "🌤️ 23°C",
          "cond": "🍺 Oktoberfest & Praias",
          "price": "🔥 Eventos em SC",
          "verdict": "Mês das grandes festas germânicas em SC combinado com passeios no litoral."
        },
        {
          "m": "Novembro",
          "st": "gold",
          "badge": "🟢 Pré-Verão",
          "temp": "☀️ 26°C",
          "cond": "🌊 Calor Voltando",
          "price": "💎 Excelente Janela",
          "verdict": "Praias lindas e ensolaradas antes do congestionamento de fim de ano."
        },
        {
          "m": "Dezembro",
          "st": "gold",
          "badge": "🟢 Verão Vibrante",
          "temp": "☀️ 28°C",
          "cond": "☀️ Sol & Beach Clubs",
          "price": "🔥 Alta Temporada",
          "verdict": "Clima perfeito para curtir Ilha do Campeche, Guarda do Embaú e Bombinhas."
        }
      ]
    },
    "ZONA_07_SERRA_FRIO_VINHOS": {
      "zoneId": "ZONA_07_SERRA_FRIO_VINHOS",
      "zoneName": "Serras de Inverno & Enoturismo (Gramado, Canela, Bento Gonçalves, Cambará, Campos do Jordão, Petrópolis)",
      "bestMonthsIndices": [
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        9,
        10,
        11
      ],
      "months": [
        {
          "m": "Janeiro",
          "st": "mid",
          "badge": "🟡 Verão Fresco",
          "temp": "🌤️ 22°C",
          "cond": "🌿 Refúgio do Calor",
          "price": "🔥 Fim Natal Luz",
          "verdict": "Clima ameno para fugir do calor de 40°C do restante do país."
        },
        {
          "m": "Fevereiro",
          "st": "gold",
          "badge": "🟢 Vindima (Colheita)",
          "temp": "☀️ 22°C",
          "cond": "🍇 Pisa da Uva",
          "price": "💰 Ótimo Valor",
          "verdict": "Época mágica da colheita da uva nas vinícolas da Serra Gaúcha e Mantiqueira."
        },
        {
          "m": "Março",
          "st": "gold",
          "badge": "🟢 Fim da Vindima",
          "temp": "🌤️ 20°C",
          "cond": "🍷 Clima Perfeito",
          "price": "💎 Custo-Benefício",
          "verdict": "Temperaturas amenas, parreirais bonitos e hotéis com tarifas excelentes."
        },
        {
          "m": "Abril",
          "st": "gold",
          "badge": "🟢 Outono & Páscoa",
          "temp": "🍂 17°C",
          "cond": "🍁 Folhas de Outono",
          "price": "💰 Preço Moderado",
          "verdict": "Folhas avermelhadas nos plátanos e clima romântico de outono."
        },
        {
          "m": "Maio",
          "st": "gold",
          "badge": "🟢 Frio c/ Economia",
          "temp": "❄️ 13°C",
          "cond": "🔥 Lareira & Vinho",
          "price": "💎 30% Mais Barato",
          "verdict": "Você já curte frio de 10°C, lareira e fondue pagando preço de baixa temporada!"
        },
        {
          "m": "Junho",
          "st": "gold",
          "badge": "🟢 Inverno Romântico",
          "temp": "❄️ 11°C",
          "cond": "🍷 Fondue & Charme",
          "price": "🔥 Alta Temporada",
          "verdict": "Clima europeu clássico para casais e famílias."
        },
        {
          "m": "Julho",
          "st": "gold",
          "badge": "🟢 Auge do Inverno",
          "temp": "❄️ 9°C",
          "cond": "❄️ Geada & Festivais",
          "price": "🔥 Alta Máxima",
          "verdict": "O mês mais frio e charmoso do ano nas serras brasileiras."
        },
        {
          "m": "Agosto",
          "st": "gold",
          "badge": "🟢 Cânions Limpos",
          "temp": "❄️ 12°C",
          "cond": "🏔️ Pouca Neblina",
          "price": "💰 Bom Valor",
          "verdict": "Frio continua firme com visibilidade excelente nos cânions pela manhã."
        },
        {
          "m": "Setembro",
          "st": "mid",
          "badge": "🟡 Primavera",
          "temp": "🌤️ 15°C",
          "cond": "🌸 Flores & Neblina",
          "price": "💰 Baixa Temporada",
          "verdict": "Mês mais tranquilo e econômico; suba aos mirantes sempre antes das 10h."
        },
        {
          "m": "Outubro",
          "st": "gold",
          "badge": "🟢 Início Natal Luz",
          "temp": "🌤️ 17°C",
          "cond": "🎄 Luzes & Flores",
          "price": "💎 Melhor Janela Natal",
          "verdict": "Decoração de Natal já acesa no fim do mês com preços menores que dezembro."
        },
        {
          "m": "Novembro",
          "st": "gold",
          "badge": "🟢 Hortênsias & Natal",
          "temp": "☀️ 19°C",
          "cond": "🎄 Shows Completos",
          "price": "🔥 Alta Temporada",
          "verdict": "Estradas azuis de hortênsias e espetáculos de Natal a todo vapor."
        },
        {
          "m": "Dezembro",
          "st": "gold",
          "badge": "🟢 Magia de Natal",
          "temp": "☀️ 21°C",
          "cond": "🎄 Natal Inesquecível",
          "price": "🔥 Alta Máxima",
          "verdict": "Experiência emocionante para famílias inteiras."
        }
      ]
    },
    "ZONA_08_ECOTURISMO_CACHOEIRAS_CENTRO": {
      "zoneId": "ZONA_08_ECOTURISMO_CACHOEIRAS_CENTRO",
      "zoneName": "Ecoturismo, Nascentes & Chapadas (Bonito, Chapada dos Veadeiros, Capitólio, Brotas, Piranhas)",
      "bestMonthsIndices": [
        3,
        4,
        5,
        6,
        7,
        8
      ],
      "months": [
        {
          "m": "Janeiro",
          "st": "low",
          "badge": "🌧️ Alerta de Chuvas",
          "temp": "🌧️ 29°C",
          "cond": "⚠️ Risco Cabeça d'Água",
          "price": "🔥 Férias Escolares",
          "verdict": "Chuvas de verão no Centro-Oeste/MG podem fechar cânions e turvar cachoeiras."
        },
        {
          "m": "Fevereiro",
          "st": "low",
          "badge": "🌧️ Verão Chuvoso",
          "temp": "🌧️ 29°C",
          "cond": "🌿 Cachoeiras Fortes",
          "price": "💰 Baixa (exceto Carnaval)",
          "verdict": "Bom para rafting (Brotas), mas arriscado para cânions estreitos."
        },
        {
          "m": "Março",
          "st": "mid",
          "badge": "🟡 Fim das Chuvas",
          "temp": "🌤️ 28°C",
          "cond": "💧 Cachoeiras Volumosas",
          "price": "💰 Bom Preço",
          "verdict": "As chuvas começam a parar e as quedas d'água estão no volume máximo."
        },
        {
          "m": "Abril",
          "st": "gold",
          "badge": "🟢 Água Cristalina",
          "temp": "☀️ 27°C",
          "cond": "💎 Rios Transparentes",
          "price": "💎 Melhor Época",
          "verdict": "Começa a temporada seca: vegetação verdinha, cachoeiras cheias e zero lama!"
        },
        {
          "m": "Maio",
          "st": "gold",
          "badge": "🟢 Mês Campeão",
          "temp": "☀️ 25°C",
          "cond": "💎 Visibilidade 40m+",
          "price": "💎 Baixa Temporada",
          "verdict": "Céu azul todos os dias, poços azul-turquesa e segurança total nas trilhas."
        },
        {
          "m": "Junho",
          "st": "gold",
          "badge": "🟢 Seca Absoluta",
          "temp": "☀️ 24°C",
          "cond": "☀️ Zero Chuva",
          "price": "💰 Preço Moderado",
          "verdict": "Nenhuma chuva atrapalha o roteiro; noites estreladas perfeitas nas chapadas."
        },
        {
          "m": "Julho",
          "st": "gold",
          "badge": "🟢 Alta de Ecoturismo",
          "temp": "☀️ 24°C",
          "cond": "💎 Poços Encantados",
          "price": "🔥 Férias de Julho",
          "verdict": "Auge da temporada nas chapadas e em Bonito; reserve guias com antecedência."
        },
        {
          "m": "Agosto",
          "st": "gold",
          "badge": "🟢 Calor + Seca",
          "temp": "☀️ 27°C",
          "cond": "☀️ Sol & Banho Ótimo",
          "price": "💎 Ótimo Valor",
          "verdict": "A água das cachoeiras fica mais agradável devido ao calor diurno sem chuvas."
        },
        {
          "m": "Setembro",
          "st": "gold",
          "badge": "🟢 Último Mês Seco",
          "temp": "☀️ 29°C",
          "cond": "☀️ Muito Calor",
          "price": "💰 Bom Valor",
          "verdict": "Excelente para flutuação e banhos de cachoeira refrescantes."
        },
        {
          "m": "Outubro",
          "st": "mid",
          "badge": "🟡 Retorno das Chuvas",
          "temp": "🌤️ 29°C",
          "cond": "🌦️ Primeiras Chuvas",
          "price": "💰 Baixa Temporada",
          "verdict": "Primeira quinzena ainda é boa; depois começam as pancadas de primavera."
        },
        {
          "m": "Novembro",
          "st": "low",
          "badge": "🌧️ Chuvas de Primavera",
          "temp": "🌧️ 28°C",
          "cond": "✨ Sol na Gruta (Bonito)",
          "price": "💰 Baixa Temporada",
          "verdict": "Chuvoso nas chapadas, mas em Bonito o sol ilumina o fundo da Gruta Azul."
        },
        {
          "m": "Dezembro",
          "st": "low",
          "badge": "🌧️ Verão Úmido",
          "temp": "🌧️ 28°C",
          "cond": "🌦️ Saídas às 07h30",
          "price": "🔥 Festas",
          "verdict": "Exige iniciar todas as trilhas e passeios de lancha bem cedo pela manhã."
        }
      ]
    },
    "ZONA_09_HISTORICO_CULTURAL_MG": {
      "zoneId": "ZONA_09_HISTORICO_CULTURAL_MG",
      "zoneName": "Cidades Históricas & Barroco Mineiro (Ouro Preto, Tiradentes, Diamantina, Congonhas)",
      "bestMonthsIndices": [
        3,
        4,
        5,
        6,
        7,
        8
      ],
      "months": [
        {
          "m": "Janeiro",
          "st": "low",
          "badge": "🌧️ Ladeiras Úmidas",
          "temp": "🌧️ 23°C",
          "cond": "⚠️ Pedras Escorregadias",
          "price": "🔥 Férias",
          "verdict": "Chuvas fortes de verão em Minas dificultam caminhadas nas ladeiras históricas."
        },
        {
          "m": "Fevereiro",
          "st": "mid",
          "badge": "🟡 Carnaval Histórico",
          "temp": "🌤️ 24°C",
          "cond": "🎭 Tradição Cultural",
          "price": "🔥 Carnaval",
          "verdict": "Fora dos 5 dias de Carnaval, o mês é calmo e econômico."
        },
        {
          "m": "Março",
          "st": "mid",
          "badge": "🟡 Fim das Chuvas",
          "temp": "🌤️ 23°C",
          "cond": "🏛️ Clima Ameno",
          "price": "💰 Bom Valor",
          "verdict": "Segunda metade do mês já garante ótimas caminhadas guiadas."
        },
        {
          "m": "Abril",
          "st": "gold",
          "badge": "🟢 Semana Santa & Outono",
          "temp": "☀️ 21°C",
          "cond": "📸 Céu Azul",
          "price": "💰 Ótimo Valor",
          "verdict": "Tradição dos tapetes de serragem e início da temporada seca."
        },
        {
          "m": "Maio",
          "st": "gold",
          "badge": "🟢 Mês Campeão",
          "temp": "☀️ 19°C",
          "cond": "📸 Luz Dourada",
          "price": "💎 Melhor Época",
          "verdict": "Céu azul limpíssimo para fotografar as igrejas barrocas e zero chuva."
        },
        {
          "m": "Junho",
          "st": "gold",
          "badge": "🟢 Frio & Fogão a Lenha",
          "temp": "❄️ 17°C",
          "cond": "🍷 Mostra de Vinhos",
          "price": "💰 Preço Moderado",
          "verdict": "Clima perfeito de montanha para alta gastronomia mineira."
        },
        {
          "m": "Julho",
          "st": "gold",
          "badge": "🟢 Festivais de Inverno",
          "temp": "❄️ 16°C",
          "cond": "🎶 Cultura & Seca",
          "price": "🔥 Alta Temporada",
          "verdict": "Programação cultural intensa e seca absoluta."
        },
        {
          "m": "Agosto",
          "st": "gold",
          "badge": "🟢 Festival Gastronômico",
          "temp": "☀️ 18°C",
          "cond": "🍽️ Alta Gastronomia",
          "price": "🔥 Festival Tiradentes",
          "verdict": "Mês do famoso Festival de Cultura e Gastronomia de Tiradentes e sol em Ouro Preto."
        },
        {
          "m": "Setembro",
          "st": "gold",
          "badge": "🟢 Ipês Floridos",
          "temp": "☀️ 21°C",
          "cond": "🌸 Paisagem Florida",
          "price": "💎 Ótimo Custo-Benefício",
          "verdict": "Ipês amarelos e roxos contrastando com o casario colonial."
        },
        {
          "m": "Outubro",
          "st": "mid",
          "badge": "🟡 Primavera",
          "temp": "🌤️ 22°C",
          "cond": "🏛️ Tranquilo",
          "price": "💰 Baixa Temporada",
          "verdict": "Bom para visitar museus e minas de ouro sem filas."
        },
        {
          "m": "Novembro",
          "st": "low",
          "badge": "🌧️ Chuvas de Primavera",
          "temp": "🌧️ 22°C",
          "cond": "🏛️ Museus & Minas",
          "price": "💰 Baixa Temporada",
          "verdict": "Priorize passeios internos nas igrejas, museus e minas subterrâneas."
        },
        {
          "m": "Dezembro",
          "st": "low",
          "badge": "🌧️ Verão Mineiro",
          "temp": "🌧️ 23°C",
          "cond": "🌧️ Chuvas de Tarde",
          "price": "💰 Moderado",
          "verdict": "Inicie os passeios sempre às 08h30 da manhã."
        }
      ]
    }
  },
  "destinations": {
    "salinopolis-pa": {
      "slug": "salinopolis-pa",
      "cityName": "Salinópolis",
      "uf": "PA",
      "isCoastal": true,
      "tideStationId": "PA_SALINOPOLIS",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.8,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 1,
      "cadasturGuidesAtuacao": 66,
      "topAttractions": [
        "Praia do Atalaia",
        "Farol Velho & Lagoa da Coca-Cola"
      ],
      "scienceSchedulingRule": "Em Salinópolis (macromaré de 5,2m), a faixa de areia da Praia do Atalaia sofre forte submersão na preamar; passeios às dunas e furos exigem sincronia com a vazante."
    },
    "sao-luis-ma": {
      "slug": "sao-luis-ma",
      "cityName": "São Luís",
      "uf": "MA",
      "isCoastal": true,
      "tideStationId": "MA_ITAQUI",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 1.0,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 129,
      "cadasturGuidesAtuacao": 144,
      "topAttractions": [
        "Centro Histórico UNESCO",
        "Travessia de Alcântara & Raposa"
      ],
      "scienceSchedulingRule": "A travessia de catamarã para Alcântara e os passeios pelas Fronhas Maranhenses (Raposa) dependem da macromaré de até 6,6m do Golfão Maranhense."
    },
    "barreirinhas-ma": {
      "slug": "barreirinhas-ma",
      "cityName": "Barreirinhas (Lençóis Maranhenses)",
      "uf": "MA",
      "isCoastal": true,
      "tideStationId": "MA_ITAQUI",
      "tideOffsetMin": 35,
      "maxIdealLowTideM": 0.9,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 10,
      "cadasturGuidesAtuacao": 81,
      "topAttractions": [
        "Circuito Lagoa Azul",
        "Lagoa Bonita",
        "Atins & Rio Preguiças"
      ],
      "scienceSchedulingRule": "Nos Lençóis Maranhenses, o fator decisivo é o nível pluviométrico das lagoas (auge entre maio e setembro) combinado à maré para navegação na foz em Atins/Caburé."
    },
    "santo-amaro-ma": {
      "slug": "santo-amaro-ma",
      "cityName": "Santo Amaro do Maranhão",
      "uf": "MA",
      "isCoastal": true,
      "tideStationId": "MA_ITAQUI",
      "tideOffsetMin": 25,
      "maxIdealLowTideM": 0.9,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 2,
      "cadasturGuidesAtuacao": 22,
      "topAttractions": [
        "Lagoa da Gaivota",
        "Lagoa da Andorinha & Betânia"
      ],
      "scienceSchedulingRule": "Santo Amaro mantém lagoas perenes por mais tempo na estação seca; saídas 4x4 às 08h30 e pôr do sol nas dunas às 16h30."
    },
    "luis-correia-pi": {
      "slug": "luis-correia-pi",
      "cityName": "Luís Correia & Barra Grande",
      "uf": "PI",
      "isCoastal": true,
      "tideStationId": "PI_LUIS_CORREIA",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.3,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 0,
      "cadasturGuidesAtuacao": 3,
      "topAttractions": [
        "Praia de Macapá",
        "Maramar",
        "Barra Grande & Cavalo-Marinho"
      ],
      "scienceSchedulingRule": "Os bancos de areia e piscinas naturais de Macapá/Maramar exigem maré entre 0.0m e 0.3m para formar as lagoas rasas de água morna."
    },
    "parnaiba-pi": {
      "slug": "parnaiba-pi",
      "cityName": "Parnaíba (Delta do Parnaíba)",
      "uf": "PI",
      "isCoastal": true,
      "tideStationId": "PI_LUIS_CORREIA",
      "tideOffsetMin": 20,
      "maxIdealLowTideM": 0.5,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 12,
      "cadasturGuidesAtuacao": 17,
      "topAttractions": [
        "Expedição Delta do Parnaíba",
        "Baía do Caju & Revoada dos Guarás"
      ],
      "scienceSchedulingRule": "A entrada nos igarapés estreitos do Delta e a parada nas dunas do Morro do Meio são otimizadas pela maré, encerrando às 17h00 na Revoada dos Guarás."
    },
    "jericoacoara-ce": {
      "slug": "jericoacoara-ce",
      "cityName": "Jijoca de Jericoacoara",
      "uf": "CE",
      "isCoastal": true,
      "tideStationId": "CE_MUCURIPE",
      "tideOffsetMin": -18,
      "maxIdealLowTideM": 0.4,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 2,
      "cadasturGuidesAtuacao": 61,
      "topAttractions": [
        "Pedra Furada",
        "Lagoa do Paraíso",
        "Buraco Azul & Mangue Seco"
      ],
      "scienceSchedulingRule": "O acesso caminhando pela faixa de areia até a Pedra Furada e a travessia de balsa em Camocim/Guriú exigem consulta prévia da maré baixa."
    },
    "fortaleza-ce": {
      "slug": "fortaleza-ce",
      "cityName": "Fortaleza",
      "uf": "CE",
      "isCoastal": true,
      "tideStationId": "CE_MUCURIPE",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.5,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 709,
      "cadasturGuidesAtuacao": 792,
      "topAttractions": [
        "Praia do Futuro",
        "Passeio de Veleiro na Orla & Cumbuco"
      ],
      "scienceSchedulingRule": "Passeios de buggy pelas dunas de Cumbuco pela manhã e veleiro ao pôr do sol no Mucuripe às 16h00."
    },
    "aracati-ce": {
      "slug": "aracati-ce",
      "cityName": "Aracati (Canoa Quebrada)",
      "uf": "CE",
      "isCoastal": true,
      "tideStationId": "CE_MUCURIPE",
      "tideOffsetMin": -12,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 17,
      "cadasturGuidesAtuacao": 83,
      "topAttractions": [
        "Falésias de Canoa Quebrada",
        "Ponta Grossa",
        "Buggy & Tirolesa"
      ],
      "scienceSchedulingRule": "O passeio de buggy pela praia até Ponta Grossa só passa pelas falésias na janela de maré vazante/baixa."
    },
    "beberibe-ce": {
      "slug": "beberibe-ce",
      "cityName": "Beberibe (Morro Branco & Fontes)",
      "uf": "CE",
      "isCoastal": true,
      "tideStationId": "CE_MUCURIPE",
      "tideOffsetMin": -5,
      "maxIdealLowTideM": 0.4,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 5,
      "cadasturGuidesAtuacao": 35,
      "topAttractions": [
        "Labirinto das Falésias de Morro Branco",
        "Praia das Fontes & Gruta"
      ],
      "scienceSchedulingRule": "A visita à Gruta da Mãe d'Água na Praia das Fontes é 100% dependente da maré baixa (submerge na maré cheia)."
    },
    "caucaia-ce": {
      "slug": "caucaia-ce",
      "cityName": "Caucaia (Cumbuco)",
      "uf": "CE",
      "isCoastal": true,
      "tideStationId": "CE_MUCURIPE",
      "tideOffsetMin": 4,
      "maxIdealLowTideM": 0.5,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 36,
      "cadasturGuidesAtuacao": 50,
      "topAttractions": [
        "Dunas de Cumbuco",
        "Lagoa do Cauípe & Esquibunda"
      ],
      "scienceSchedulingRule": "Ventos alísios constantes de julho a dezembro tornam a Lagoa do Cauípe o epicentro mundial do kitesurf."
    },
    "aquiraz-ce": {
      "slug": "aquiraz-ce",
      "cityName": "Aquiraz (Prainha & Porto das Dunas)",
      "uf": "CE",
      "isCoastal": true,
      "tideStationId": "CE_MUCURIPE",
      "tideOffsetMin": -2,
      "maxIdealLowTideM": 0.4,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_02_NE_SETENTRIONAL_VENTOS_DUNAS",
      "cadasturGuidesSede": 8,
      "cadasturGuidesAtuacao": 29,
      "topAttractions": [
        "Porto das Dunas",
        "Prainha & Presídio"
      ],
      "scienceSchedulingRule": "Foco em lazer familiar e passeios de buggy pela faixa costeira na maré baixa."
    },
    "natal-rn": {
      "slug": "natal-rn",
      "cityName": "Natal",
      "uf": "RN",
      "isCoastal": true,
      "tideStationId": "RN_NATAL",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 767,
      "cadasturGuidesAtuacao": 1051,
      "topAttractions": [
        "Dunas de Genipabu",
        "Parrachos de Maracajaú & Maior Cajueiro"
      ],
      "scienceSchedulingRule": "Para mergulhar nos Parrachos de Maracajaú ou Pirangi, nosso motor exige maré entre 0.0m e 0.3m; já o buggy no Litoral Norte exige maré vazante para atravessar as praias."
    },
    "tibau-do-sul-rn": {
      "slug": "tibau-do-sul-rn",
      "cityName": "Tibau do Sul (Praia da Pipa)",
      "uf": "RN",
      "isCoastal": true,
      "tideStationId": "RN_NATAL",
      "tideOffsetMin": 8,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 8,
      "cadasturGuidesAtuacao": 123,
      "topAttractions": [
        "Baía dos Golfinhos",
        "Praia do Madeiro",
        "Praia do Amor & Lagoa de Guaraíras"
      ],
      "scienceSchedulingRule": "ATENÇÃO CRÍTICA: O acesso caminhando à Baía dos Golfinhos e às piscinas da Praia do Centro/Sibaúma fica isolado na maré cheia! Saída sincronizada exclusivamente na vazante."
    },
    "extremoz-rn": {
      "slug": "extremoz-rn",
      "cityName": "Extremoz (Genipabu)",
      "uf": "RN",
      "isCoastal": true,
      "tideStationId": "RN_NATAL",
      "tideOffsetMin": -3,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 42,
      "cadasturGuidesAtuacao": 109,
      "topAttractions": [
        "Dunas Móveis de Genipabu",
        "Travessia de Balsa em Barra do Rio & Pitangui"
      ],
      "scienceSchedulingRule": "Saídas de buggy credenciado às 08h30 para evitar filas nas balsas de Barra do Rio."
    },
    "maxaranguape-rn": {
      "slug": "maxaranguape-rn",
      "cityName": "Maxaranguape (Maracajaú)",
      "uf": "RN",
      "isCoastal": true,
      "tideStationId": "RN_NATAL",
      "tideOffsetMin": -8,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 3,
      "cadasturGuidesAtuacao": 19,
      "topAttractions": [
        "Flutuação nos Parrachos de Maracajaú & Quadriciclo nas Dunas"
      ],
      "scienceSchedulingRule": "Os Parrachos de Maracajaú ficam a 7 km da costa; o horário do catamarã/lancha muda diariamente conforme o pico exato da maré baixa (0.0m a 0.25m)."
    },
    "touros-rn": {
      "slug": "touros-rn",
      "cityName": "Touros (Perobas & Rio do Fogo)",
      "uf": "RN",
      "isCoastal": true,
      "tideStationId": "RN_NATAL",
      "tideOffsetMin": -12,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 3,
      "cadasturGuidesAtuacao": 16,
      "topAttractions": [
        "Parrachos de Perobas",
        "Parrachos de Rio do Fogo & Farol do Calcanhar"
      ],
      "scienceSchedulingRule": "Águas rasas e cristalinas a 5 km da praia; embarque permitido apenas 1h30 antes da baixa-mar."
    },
    "sao-miguel-do-gostoso-rn": {
      "slug": "sao-miguel-do-gostoso-rn",
      "cityName": "São Miguel do Gostoso",
      "uf": "RN",
      "isCoastal": true,
      "tideStationId": "RN_NATAL",
      "tideOffsetMin": -18,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 1,
      "cadasturGuidesAtuacao": 20,
      "topAttractions": [
        "Praia de Tourinhos",
        "Ponta do Santo Cristo & Pôr do Sol"
      ],
      "scienceSchedulingRule": "Na Praia de Tourinhos, o fenômeno do 'Suspiro da Baleia' nos arrecifes ocorre na transição da maré, e os bancos de areia emergem na baixa-mar."
    },
    "joao-pessoa-pb": {
      "slug": "joao-pessoa-pb",
      "cityName": "João Pessoa",
      "uf": "PB",
      "isCoastal": true,
      "tideStationId": "PB_CABEDELO",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.3,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 1072,
      "cadasturGuidesAtuacao": 1284,
      "topAttractions": [
        "Piscinas Naturais do Seixas",
        "Picãozinho",
        "Caribessa & Pôr do Sol no Jacaré"
      ],
      "scienceSchedulingRule": "As Piscinas do Seixas e Picãozinho só revelam corais cristalinos na cintura com maré entre 0.0m e 0.3m pela manhã; tardes reservadas para Cabo Branco e Sax no Jacaré."
    },
    "conde-pb": {
      "slug": "conde-pb",
      "cityName": "Conde (Coqueirinho, Tambaba & Tabatinga)",
      "uf": "PB",
      "isCoastal": true,
      "tideStationId": "PB_CABEDELO",
      "tideOffsetMin": 6,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 59,
      "cadasturGuidesAtuacao": 486,
      "topAttractions": [
        "Praia de Coqueirinho",
        "Cânions",
        "Mirante Dedo de Deus & Piscinas de Tambaba"
      ],
      "scienceSchedulingRule": "Em Tambaba e Tabatinga, as piscinas naturais nas pedras só se formam na maré baixa (< 0.35m); saídas de buggy às 08h00 para fotos nos mirantes vazios."
    },
    "cabedelo-pb": {
      "slug": "cabedelo-pb",
      "cityName": "Cabedelo (Ilha de Areia Vermelha)",
      "uf": "PB",
      "isCoastal": true,
      "tideStationId": "PB_CABEDELO",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.3,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 85,
      "cadasturGuidesAtuacao": 424,
      "topAttractions": [
        "Banco de Corais da Ilha de Areia Vermelha",
        "Fortaleza de Santa Catarina & Jacaré"
      ],
      "scienceSchedulingRule": "A Ilha de Areia Vermelha DESAPARECE completamente no fundo do mar quando a maré sobe acima de 0.6m! Passeio 100% travado na janela de maré 0.0m a 0.3m."
    },
    "lucena-pb": {
      "slug": "lucena-pb",
      "cityName": "Lucena",
      "uf": "PB",
      "isCoastal": true,
      "tideStationId": "PB_CABEDELO",
      "tideOffsetMin": -3,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 5,
      "cadasturGuidesAtuacao": 35,
      "topAttractions": [
        "Bancos de Areia de Lucena",
        "Igreja da Guia & Ruínas de Bonsucesso"
      ],
      "scienceSchedulingRule": "Travessia de balsa a partir de Cabedelo e caminhada nos imensos bancos de areia que surgem na baixa-mar."
    },
    "baia-da-traicao-pb": {
      "slug": "baia-da-traicao-pb",
      "cityName": "Baía da Traição & Barra de Camaratuba",
      "uf": "PB",
      "isCoastal": true,
      "tideStationId": "PB_CABEDELO",
      "tideOffsetMin": -8,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 5,
      "cadasturGuidesAtuacao": 11,
      "topAttractions": [
        "Arrecifes da Baía da Traição",
        "Aldeias Potiguaras & Lagoa Encantada"
      ],
      "scienceSchedulingRule": "Trilhas ecológicas indígenas e banho nas piscinas protegidas pela linha de arrecifes na maré baixa."
    },
    "ipojuca-pe": {
      "slug": "ipojuca-pe",
      "cityName": "Ipojuca (Porto de Galinhas & Muro Alto)",
      "uf": "PE",
      "isCoastal": true,
      "tideStationId": "PE_RECIFE_SUAPE",
      "tideOffsetMin": 5,
      "maxIdealLowTideM": 0.3,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 183,
      "cadasturGuidesAtuacao": 409,
      "topAttractions": [
        "Piscinas Naturais de Porto de Galinhas (Jangada)",
        "Muro Alto & Pontal de Maracaípe"
      ],
      "scienceSchedulingRule": "As jangadas para as piscinas naturais de Porto de Galinhas só operam no pico da maré baixa (0.0m a 0.3m); na Praia de Muro Alto o arrecife forma uma lagoa permanente."
    },
    "tamandare-pe": {
      "slug": "tamandare-pe",
      "cityName": "Tamandaré (Praia dos Carneiros)",
      "uf": "PE",
      "isCoastal": true,
      "tideStationId": "PE_RECIFE_SUAPE",
      "tideOffsetMin": 10,
      "maxIdealLowTideM": 0.3,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 5,
      "cadasturGuidesAtuacao": 66,
      "topAttractions": [
        "Capela de São Benedito na Praia dos Carneiros",
        "Bancos de Areia & Piscinas Naturais"
      ],
      "scienceSchedulingRule": "Os bancos de areia e piscinas de corais em frente à Igrejinha dos Carneiros exigem maré <= 0.3m para o cenário azul-esmeralda clássico."
    },
    "recife-pe": {
      "slug": "recife-pe",
      "cityName": "Recife",
      "uf": "PE",
      "isCoastal": true,
      "tideStationId": "PE_RECIFE_SUAPE",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.4,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 421,
      "cadasturGuidesAtuacao": 804,
      "topAttractions": [
        "Recife Antigo",
        "Catamarã Rio Capibaribe",
        "Instituto Ricardo Brennand & Boa Viagem"
      ],
      "scienceSchedulingRule": "Nas praias urbanas (Boa Viagem), o banho seguro ocorre apenas nas piscinas naturais rasas durante a maré baixa."
    },
    "olinda-pe": {
      "slug": "olinda-pe",
      "cityName": "Olinda",
      "uf": "PE",
      "isCoastal": true,
      "tideStationId": "PE_RECIFE_SUAPE",
      "tideOffsetMin": -2,
      "maxIdealLowTideM": 0.5,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 102,
      "cadasturGuidesAtuacao": 368,
      "topAttractions": [
        "Centro Histórico UNESCO",
        "Alto da Sé",
        "Mosteiro de São Bento & Bonecos Gigantes"
      ],
      "scienceSchedulingRule": "Roteiro histórico a pé pela manhã (08h30) com término no mirante do Alto da Sé no pôr do sol."
    },
    "fernando-de-noronha-pe": {
      "slug": "fernando-de-noronha-pe",
      "cityName": "Fernando de Noronha",
      "uf": "PE",
      "isCoastal": true,
      "tideStationId": "PE_NORONHA",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 18,
      "cadasturGuidesAtuacao": 24,
      "topAttractions": [
        "Baía do Sancho",
        "Baía dos Porcos",
        "Praia do Atalaia & Passeio de Barco"
      ],
      "scienceSchedulingRule": "A trilha para a piscina natural do Atalaia e os aquários naturais de Sueste/Cacimba são rigorosamente controlados pelo ICMBio no horário exato da maré 0.0m a 0.2m."
    },
    "ilha-de-itamaraca-pe": {
      "slug": "ilha-de-itamaraca-pe",
      "cityName": "Ilha de Itamaracá (Coroa do Avião)",
      "uf": "PE",
      "isCoastal": true,
      "tideStationId": "PE_RECIFE_SUAPE",
      "tideOffsetMin": -5,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 17,
      "cadasturGuidesAtuacao": 32,
      "topAttractions": [
        "Ilhota da Coroa do Avião",
        "Forte Orange & Peixe-Boi"
      ],
      "scienceSchedulingRule": "Travessia de barco no Canal de Santa Cruz na maré baixa para curtir o banco de areia da Coroa do Avião."
    },
    "maragogi-al": {
      "slug": "maragogi-al",
      "cityName": "Maragogi",
      "uf": "AL",
      "isCoastal": true,
      "tideStationId": "AL_MACEIO",
      "tideOffsetMin": -12,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 112,
      "cadasturGuidesAtuacao": 2045,
      "topAttractions": [
        "Galés de Maragogi",
        "Piscinas de Taocas/Barra Grande & Caminho de Moisés"
      ],
      "scienceSchedulingRule": "O Caminho de Moisés (banco de areia que entra mar adentro) e as Galés só funcionam na janela de maré entre 0.0m e 0.25m (luas Cheia e Nova). Acima de 0.5m os barcos não saem!"
    },
    "maceio-al": {
      "slug": "maceio-al",
      "cityName": "Maceió",
      "uf": "AL",
      "isCoastal": true,
      "tideStationId": "AL_MACEIO",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.3,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 1560,
      "cadasturGuidesAtuacao": 2051,
      "topAttractions": [
        "Piscinas Naturais de Pajuçara",
        "Ponta Verde (Caminho de Moisés) & Ipioca"
      ],
      "scienceSchedulingRule": "Na maré 0.0m a 0.2m abre-se o Caminho de Moisés no Farol de Ponta Verde e as jangadas levam às piscinas de Pajuçara."
    },
    "sao-miguel-dos-milagres-al": {
      "slug": "sao-miguel-dos-milagres-al",
      "cityName": "São Miguel dos Milagres",
      "uf": "AL",
      "isCoastal": true,
      "tideStationId": "AL_MACEIO",
      "tideOffsetMin": -6,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 13,
      "cadasturGuidesAtuacao": 30,
      "topAttractions": [
        "Piscinas Naturais de Milagres (Jangada)",
        "Praia do Toque & Marceneiro"
      ],
      "scienceSchedulingRule": "Costa dos Corais preservada: jangadas credenciadas saem 1h antes do pico da maré baixa para os aquários naturais."
    },
    "porto-de-pedras-al": {
      "slug": "porto-de-pedras-al",
      "cityName": "Porto de Pedras (Praia do Patacho)",
      "uf": "AL",
      "isCoastal": true,
      "tideStationId": "AL_MACEIO",
      "tideOffsetMin": -8,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 7,
      "cadasturGuidesAtuacao": 7,
      "topAttractions": [
        "Piscinas da Praia do Patacho (Bandeira Azul)",
        "Rio Tatuamunha (Peixe-Boi) & Farol"
      ],
      "scienceSchedulingRule": "Na Praia do Patacho, a maré 0.0m permite caminhar quase 1 km mar adentro sobre tapetes de areia branca e corais."
    },
    "japaratinga-al": {
      "slug": "japaratinga-al",
      "cityName": "Japaratinga",
      "uf": "AL",
      "isCoastal": true,
      "tideStationId": "AL_MACEIO",
      "tideOffsetMin": -10,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 8,
      "cadasturGuidesAtuacao": 8,
      "topAttractions": [
        "Piscinas Naturais de Picão",
        "Barreiras do Boqueirão & Bitingui"
      ],
      "scienceSchedulingRule": "Vizinha tranquila de Maragogi com piscinas naturais cristalinas menos disputadas na maré 0.1m."
    },
    "marechal-deodoro-al": {
      "slug": "marechal-deodoro-al",
      "cityName": "Marechal Deodoro (Praia do Francês)",
      "uf": "AL",
      "isCoastal": true,
      "tideStationId": "AL_MACEIO",
      "tideOffsetMin": 4,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 108,
      "cadasturGuidesAtuacao": 108,
      "topAttractions": [
        "Arrecifes da Praia do Francês",
        "Lagoa Manguaba & Centro Histórico"
      ],
      "scienceSchedulingRule": "O lado esquerdo da Praia do Francês é cercado por uma barreira de corais que vira uma imensa piscina calma na baixa-mar."
    },
    "barra-de-sao-miguel-al": {
      "slug": "barra-de-sao-miguel-al",
      "cityName": "Barra de São Miguel & Praia do Gunga",
      "uf": "AL",
      "isCoastal": true,
      "tideStationId": "AL_MACEIO",
      "tideOffsetMin": 6,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 29,
      "cadasturGuidesAtuacao": 29,
      "topAttractions": [
        "Travessia de Barco até a Praia do Gunga",
        "Mirante dos Coqueirais & Falésias Coloridas"
      ],
      "scienceSchedulingRule": "Mar protegido por recifes na Barra de São Miguel e passeio de buggy/quadriciclo pelas falésias do Gunga."
    },
    "aracaju-se": {
      "slug": "aracaju-se",
      "cityName": "Aracaju",
      "uf": "SE",
      "isCoastal": true,
      "tideStationId": "SE_ARACAJU",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_01_NE_ORIENTAL_CORAIS",
      "cadasturGuidesSede": 406,
      "cadasturGuidesAtuacao": 469,
      "topAttractions": [
        "Catamarã Croa do Goré & Ilha dos Namorados",
        "Orla de Atalaia & Mangue Seco"
      ],
      "scienceSchedulingRule": "O banco de areia da Croa do Goré e as redes dentro d'água na Ilha dos Namorados emergem no pico da maré baixa no Rio Vaza-Barris."
    },
    "salvador-ba": {
      "slug": "salvador-ba",
      "cityName": "Salvador",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_SALVADOR",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 601,
      "cadasturGuidesAtuacao": 634,
      "topAttractions": [
        "Pelourinho",
        "Escuna Ilha dos Frades (Ponta de Nossa Senhora) & Farol da Barra"
      ],
      "scienceSchedulingRule": "Nas praias do Porto da Barra e Buracão, bem como na Ilha dos Frades (Bandeira Azul), a maré baixa amplia a faixa de areia e acalma a água."
    },
    "mata-de-sao-joao-ba": {
      "slug": "mata-de-sao-joao-ba",
      "cityName": "Mata de São João (Praia do Forte & Imbassaí)",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_SALVADOR",
      "tideOffsetMin": -5,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 3,
      "cadasturGuidesAtuacao": 84,
      "topAttractions": [
        "Piscinas do Papa-Gente (Praia do Forte)",
        "Projeto Tamar",
        "Castelo Garcia d'Ávila & Imbassaí"
      ],
      "scienceSchedulingRule": "As famosas Piscinas do Papa-Gente e do Lord na Praia do Forte exigem maré <= 0.25m e máscara de snorkel pela manhã."
    },
    "camacari-ba": {
      "slug": "camacari-ba",
      "cityName": "Camaçari (Guarajuba & Itacimirim)",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_SALVADOR",
      "tideOffsetMin": -3,
      "maxIdealLowTideM": 0.3,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 8,
      "cadasturGuidesAtuacao": 25,
      "topAttractions": [
        "Piscinas Naturais de Guarajuba",
        "Praias de Itacimirim & Arembepe"
      ],
      "scienceSchedulingRule": "Excelente para famílias com crianças na janela de maré baixa."
    },
    "cairu-ba": {
      "slug": "cairu-ba",
      "cityName": "Cairu (Morro de São Paulo & Ilha de Boipeba)",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_SALVADOR",
      "tideOffsetMin": 12,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 1,
      "cadasturGuidesAtuacao": 23,
      "topAttractions": [
        "Piscinas Naturais de Moreré (Boipeba)",
        "Garapuá",
        "Quarta Praia & Volta à Ilha"
      ],
      "scienceSchedulingRule": "O passeio de lancha 'Volta à Ilha' (Morro + Boipeba) faz parada cronometrada nas piscinas de Moreré e Garapuá no horário exato da maré 0.0m a 0.25m."
    },
    "marau-ba": {
      "slug": "marau-ba",
      "cityName": "Maraú (Barra Grande & Taipu de Fora)",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_ILHEUS_PORTO_SEGURO",
      "tideOffsetMin": -10,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 0,
      "cadasturGuidesAtuacao": 7,
      "topAttractions": [
        "Piscinas Gigantes de Taipu de Fora",
        "Quadriciclo Trilha das Bromélias & Baía de Camamu"
      ],
      "scienceSchedulingRule": "Taipu de Fora possui uma das maiores piscinas naturais do Brasil: obrigatória visita em semana de Lua Cheia ou Lua Nova (maré <= 0.2m)."
    },
    "itacare-ba": {
      "slug": "itacare-ba",
      "cityName": "Itacaré",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_ILHEUS_PORTO_SEGURO",
      "tideOffsetMin": -5,
      "maxIdealLowTideM": 0.4,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 12,
      "cadasturGuidesAtuacao": 30,
      "topAttractions": [
        "Trilha das 4 Praias (Engenhoca",
        "Havaizinho",
        "Camboinha",
        "Itacarezinho)",
        "Prainha & Jeribucaçu"
      ],
      "scienceSchedulingRule": "Combina trilhas na Mata Atlântica, cachoeiras que deságuam na areia e piscinas de pedra na maré baixa."
    },
    "ilheus-ba": {
      "slug": "ilheus-ba",
      "cityName": "Ilhéus",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_ILHEUS_PORTO_SEGURO",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 41,
      "cadasturGuidesAtuacao": 54,
      "topAttractions": [
        "Rota de Jorge Amado (Bataclan/Vesúvio)",
        "Fazendas Históricas de Cacau & Praias do Sul"
      ],
      "scienceSchedulingRule": "Roteiro cultural e gastronômico do cacau ao chocolate combinado com praias costeiras."
    },
    "porto-seguro-ba": {
      "slug": "porto-seguro-ba",
      "cityName": "Porto Seguro (Arraial d'Ajuda, Trancoso & Caraíva)",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_ILHEUS_PORTO_SEGURO",
      "tideOffsetMin": 15,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 283,
      "cadasturGuidesAtuacao": 340,
      "topAttractions": [
        "Parque Marinho de Recife de Fora",
        "Praia do Espelho",
        "Quadrado de Trancoso & Rio Caraíva"
      ],
      "scienceSchedulingRule": "Tanto a escuna para Recife de Fora quanto as piscinas da Praia do Espelho e Corumbau dependem estritamente da maré baixa (0.0m a 0.3m)."
    },
    "santa-cruz-cabralia-ba": {
      "slug": "santa-cruz-cabralia-ba",
      "cityName": "Santa Cruz Cabrália (Coroa Alta & Santo André)",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_ILHEUS_PORTO_SEGURO",
      "tideOffsetMin": 12,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 28,
      "cadasturGuidesAtuacao": 45,
      "topAttractions": [
        "Recife de Coroa Alta",
        "Vila de Santo André & Centro Histórico do Descobrimento"
      ],
      "scienceSchedulingRule": "Passeio de escuna para o banco de corais de Coroa Alta sincronizado com a baixa-mar."
    },
    "prado-ba": {
      "slug": "prado-ba",
      "cityName": "Prado (Cumuruxatiba & Corumbau)",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_ILHEUS_PORTO_SEGURO",
      "tideOffsetMin": 20,
      "maxIdealLowTideM": 0.25,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 3,
      "cadasturGuidesAtuacao": 4,
      "topAttractions": [
        "Ponta do Corumbau",
        "Recifes de Guaratiba",
        "Falésias de Cumuruxatiba & Baleias"
      ],
      "scienceSchedulingRule": "Na Ponta do Corumbau, um longo caminho de areia entra no mar cristalino exclusivamente durante a maré baixa."
    },
    "caravelas-ba": {
      "slug": "caravelas-ba",
      "cityName": "Caravelas (Arquipélago de Abrolhos)",
      "uf": "BA",
      "isCoastal": true,
      "tideStationId": "BA_ILHEUS_PORTO_SEGURO",
      "tideOffsetMin": 25,
      "maxIdealLowTideM": 0.3,
      "tideDependency": "CRITICAL_NATURAL_POOLS",
      "climateZoneId": "ZONA_03_BAHIA_COSTA_RECIFES",
      "cadasturGuidesSede": 3,
      "cadasturGuidesAtuacao": 4,
      "topAttractions": [
        "Parque Nacional Marinho de Abrolhos",
        "Mergulho nos Chapeirões & Baleias Jubarte (Jul–Nov)"
      ],
      "scienceSchedulingRule": "Capital brasileira da biodiversidade marinha e berçário das Baleias Jubarte entre julho e novembro."
    },
    "guarapari-es": {
      "slug": "guarapari-es",
      "cityName": "Guarapari",
      "uf": "ES",
      "isCoastal": true,
      "tideStationId": "ES_VITORIA",
      "tideOffsetMin": 5,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_04_SUDESTE_RESSURGENCIA_ES_RJ",
      "cadasturGuidesSede": 27,
      "cadasturGuidesAtuacao": 113,
      "topAttractions": [
        "Praia dos Padres",
        "Bacutia",
        "Três Praias & Mergulho nas Ilhas Rasas"
      ],
      "scienceSchedulingRule": "Micromaré capixaba: piscinas naturais entre as rochas na Praia dos Padres e Setiba surgem na baixa-mar."
    },
    "vitoria-es": {
      "slug": "vitoria-es",
      "cityName": "Vitória & Vila Velha",
      "uf": "ES",
      "isCoastal": true,
      "tideStationId": "ES_VITORIA",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.35,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_04_SUDESTE_RESSURGENCIA_ES_RJ",
      "cadasturGuidesSede": 194,
      "cadasturGuidesAtuacao": 346,
      "topAttractions": [
        "Convento da Penha",
        "Ilha do Boi",
        "Costa da Vitória & Piscinas da Praia da Costa"
      ],
      "scienceSchedulingRule": "Passeio histórico ao Convento da Penha e praias urbanas de águas claras em dias de vento Nordeste."
    },
    "conceicao-da-barra-es": {
      "slug": "conceicao-da-barra-es",
      "cityName": "Conceição da Barra (Dunas de Itaúnas)",
      "uf": "ES",
      "isCoastal": true,
      "tideStationId": "ES_VITORIA",
      "tideOffsetMin": -10,
      "maxIdealLowTideM": 0.4,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_04_SUDESTE_RESSURGENCIA_ES_RJ",
      "cadasturGuidesSede": 0,
      "cadasturGuidesAtuacao": 6,
      "topAttractions": [
        "Parque Estadual de Itaúnas",
        "Dunas Móveis",
        "Riacho Doce & Forró Pé de Serra"
      ],
      "scienceSchedulingRule": "Pôr do sol no topo das dunas de Itaúnas às 17h00 e festival de forró em julho."
    },
    "arraial-do-cabo-rj": {
      "slug": "arraial-do-cabo-rj",
      "cityName": "Arraial do Cabo",
      "uf": "RJ",
      "isCoastal": true,
      "tideStationId": "RJ_ARRAIAL_FORNO",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_04_SUDESTE_RESSURGENCIA_ES_RJ",
      "cadasturGuidesSede": 141,
      "cadasturGuidesAtuacao": 818,
      "topAttractions": [
        "Passeio de Barco (Ilha do Farol",
        "Prainhas do Pontal do Atalaia",
        "Gruta Azul) & Praia do Forno"
      ],
      "scienceSchedulingRule": "Em Arraial (micromaré), o segredo da água azul-caribe é o Vento Nordeste (Ressurgência) e mar calmo (< 1,5m de onda) para a Marinha liberar o desembarque no Farol."
    },
    "armacao-dos-buzios-rj": {
      "slug": "armacao-dos-buzios-rj",
      "cityName": "Armação dos Búzios",
      "uf": "RJ",
      "isCoastal": true,
      "tideStationId": "RJ_ARRAIAL_FORNO",
      "tideOffsetMin": -5,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_04_SUDESTE_RESSURGENCIA_ES_RJ",
      "cadasturGuidesSede": 268,
      "cadasturGuidesAtuacao": 632,
      "topAttractions": [
        "Azeda e Azedinha",
        "João Fernandes",
        "Ferradurinha",
        "Tartaruga & Rua das Pedras"
      ],
      "scienceSchedulingRule": "Península com mais de 20 praias: passeio de lancha/escuna pelas águas calmas do norte e pôr do sol no Porto da Barra."
    },
    "cabo-frio-rj": {
      "slug": "cabo-frio-rj",
      "cityName": "Cabo Frio",
      "uf": "RJ",
      "isCoastal": true,
      "tideStationId": "RJ_ARRAIAL_FORNO",
      "tideOffsetMin": -2,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_04_SUDESTE_RESSURGENCIA_ES_RJ",
      "cadasturGuidesSede": 266,
      "cadasturGuidesAtuacao": 628,
      "topAttractions": [
        "Ilha do Japonês",
        "Praia do Forte",
        "Praia das Conchas & Bairro da Passagem"
      ],
      "scienceSchedulingRule": "Na Ilha do Japonês, a maré baixa permite atravessar o canal caminhando com água na cintura."
    },
    "rio-de-janeiro-rj": {
      "slug": "rio-de-janeiro-rj",
      "cityName": "Rio de Janeiro",
      "uf": "RJ",
      "isCoastal": true,
      "tideStationId": "RJ_RIO_ANGRA",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.5,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_04_SUDESTE_RESSURGENCIA_ES_RJ",
      "cadasturGuidesSede": 8102,
      "cadasturGuidesAtuacao": 10481,
      "topAttractions": [
        "Cristo Redentor",
        "Pão de Açúcar",
        "Veleiro na Baía de Guanabara & Praias da Zona Sul/Prainha"
      ],
      "scienceSchedulingRule": "Subida ao Cristo Redentor no primeiro trem das 08h00 (antes das nuvens) e Pão de Açúcar na Golden Hour (16h30)."
    },
    "angra-dos-reis-rj": {
      "slug": "angra-dos-reis-rj",
      "cityName": "Angra dos Reis & Ilha Grande",
      "uf": "RJ",
      "isCoastal": true,
      "tideStationId": "RJ_RIO_ANGRA",
      "tideOffsetMin": 10,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_05_COSTA_VERDE_LITORAL_SP",
      "cadasturGuidesSede": 158,
      "cadasturGuidesAtuacao": 493,
      "topAttractions": [
        "Lagoa Azul",
        "Lagoa Verde",
        "Lopes Mendes",
        "Ilhas Botinas & Cataguás"
      ],
      "scienceSchedulingRule": "Mais de 365 ilhas de águas verde-esmeralda protegidas de ondas; priorize saídas de lancha às 08h30 entre março e setembro."
    },
    "paraty-rj": {
      "slug": "paraty-rj",
      "cityName": "Paraty & Trindade",
      "uf": "RJ",
      "isCoastal": true,
      "tideStationId": "RJ_RIO_ANGRA",
      "tideOffsetMin": 15,
      "maxIdealLowTideM": 0.4,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_05_COSTA_VERDE_LITORAL_SP",
      "cadasturGuidesSede": 175,
      "cadasturGuidesAtuacao": 370,
      "topAttractions": [
        "Centro Histórico UNESCO",
        "Saco do Mamanguá (Fiorde)",
        "Lancha Ilha Comprida & Piscina do Caixa d'Aço"
      ],
      "scienceSchedulingRule": "Curiosidade histórica: na maré cheia as águas do mar entram charmosamente nas ruas de pedra do Centro Histórico de Paraty!"
    },
    "ubatuba-sp": {
      "slug": "ubatuba-sp",
      "cityName": "Ubatuba",
      "uf": "SP",
      "isCoastal": true,
      "tideStationId": "SP_SAO_SEBASTIAO",
      "tideOffsetMin": -8,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_05_COSTA_VERDE_LITORAL_SP",
      "cadasturGuidesSede": 186,
      "cadasturGuidesAtuacao": 442,
      "topAttractions": [
        "Ilha das Couves",
        "Ilha do Prumirim",
        "Praia do Félix",
        "Itamambuca & Trilha das 7 Praias"
      ],
      "scienceSchedulingRule": "Para a Ilha das Couves (cota diária controlada), agende o primeiro turno da manhã (08h00) com mar calmo e água cristalina."
    },
    "ilhabela-sp": {
      "slug": "ilhabela-sp",
      "cityName": "Ilhabela",
      "uf": "SP",
      "isCoastal": true,
      "tideStationId": "SP_SAO_SEBASTIAO",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_05_COSTA_VERDE_LITORAL_SP",
      "cadasturGuidesSede": 63,
      "cadasturGuidesAtuacao": 138,
      "topAttractions": [
        "Expedição 4x4 Castelhanos",
        "Lancha Praia do Bonete",
        "Praia do Julião & Avistamento de Baleias"
      ],
      "scienceSchedulingRule": "Combina jipe 4x4 pela Mata Atlântica até a Baía de Castelhanos com mergulho na Ilha das Cabras e Julião."
    },
    "sao-sebastiao-sp": {
      "slug": "sao-sebastiao-sp",
      "cityName": "São Sebastião (Maresias, Juquehy & As Ilhas)",
      "uf": "SP",
      "isCoastal": true,
      "tideStationId": "SP_SAO_SEBASTIAO",
      "tideOffsetMin": 2,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_05_COSTA_VERDE_LITORAL_SP",
      "cadasturGuidesSede": 32,
      "cadasturGuidesAtuacao": 94,
      "topAttractions": [
        "Lancha para 'As Ilhas' (Barra do Sahy)",
        "Ilha Montão de Trigo",
        "Maresias & Toque-Toque"
      ],
      "scienceSchedulingRule": "Passeio de lancha pela manhã para a areia branca das Ilhas e pôr do sol em Toque-Toque Pequeno."
    },
    "guaruja-sp": {
      "slug": "guaruja-sp",
      "cityName": "Guarujá & Santos",
      "uf": "SP",
      "isCoastal": true,
      "tideStationId": "SP_SAO_SEBASTIAO",
      "tideOffsetMin": 12,
      "maxIdealLowTideM": 0.5,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_05_COSTA_VERDE_LITORAL_SP",
      "cadasturGuidesSede": 131,
      "cadasturGuidesAtuacao": 189,
      "topAttractions": [
        "Praia de São Pedro",
        "Iporanga (Cachoeira)",
        "Escuna & Centro Histórico de Santos (Museu do Café)"
      ],
      "scienceSchedulingRule": "Praias preservadas na Serra do Guararu com controle de limite diário de veículos."
    },
    "paranagua-pr": {
      "slug": "paranagua-pr",
      "cityName": "Paranaguá (Ilha do Mel)",
      "uf": "PR",
      "isCoastal": true,
      "tideStationId": "PR_PARANAGUA",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "HIGH_SANDBAR_BEACH",
      "climateZoneId": "ZONA_06_LITORAL_SUL_SUBTROPICAL",
      "cadasturGuidesSede": 14,
      "cadasturGuidesAtuacao": 61,
      "topAttractions": [
        "Ilha do Mel (Farol das Conchas",
        "Fortaleza e Gruta das Encantadas) + Trem da Serra do Mar (Morretes)"
      ],
      "scienceSchedulingRule": "A entrada na Gruta das Encantadas e a caminhada pelo istmo de Brasília na Ilha do Mel dependem diretamente da maré baixa!"
    },
    "florianopolis-sc": {
      "slug": "florianopolis-sc",
      "cityName": "Florianópolis",
      "uf": "SC",
      "isCoastal": true,
      "tideStationId": "SC_ITAJAI_FLORIPA",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_06_LITORAL_SUL_SUBTROPICAL",
      "cadasturGuidesSede": 271,
      "cadasturGuidesAtuacao": 353,
      "topAttractions": [
        "Ilha do Campeche (Patrimônio Arqueológico)",
        "Lagoa da Conceição",
        "Santo Antônio de Lisboa & Jurerê"
      ],
      "scienceSchedulingRule": "A Ilha do Campeche possui água azul-turquesa e limite estrito de 800 visitantes/dia no verão; reserve travessia com guia credenciado."
    },
    "bombinhas-sc": {
      "slug": "bombinhas-sc",
      "cityName": "Bombinhas",
      "uf": "SC",
      "isCoastal": true,
      "tideStationId": "SC_ITAJAI_FLORIPA",
      "tideOffsetMin": -6,
      "maxIdealLowTideM": 0.4,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_06_LITORAL_SUL_SUBTROPICAL",
      "cadasturGuidesSede": 8,
      "cadasturGuidesAtuacao": 20,
      "topAttractions": [
        "Praia da Sepultura",
        "Lagoinha",
        "Reserva do Arvoredo (Mergulho) & Mirante Eco 360º"
      ],
      "scienceSchedulingRule": "Capital do Mergulho Ecológico do Sul do Brasil: águas transparentes nas piscinas da Sepultura e Lagoinha de dezembro a abril."
    },
    "balneario-camboriu-sc": {
      "slug": "balneario-camboriu-sc",
      "cityName": "Balneário Camboriú & Penha",
      "uf": "SC",
      "isCoastal": true,
      "tideStationId": "SC_ITAJAI_FLORIPA",
      "tideOffsetMin": -8,
      "maxIdealLowTideM": 0.5,
      "tideDependency": "MODERATE_COASTAL",
      "climateZoneId": "ZONA_06_LITORAL_SUL_SUBTROPICAL",
      "cadasturGuidesSede": 72,
      "cadasturGuidesAtuacao": 141,
      "topAttractions": [
        "Parque Unipraias",
        "Roda Gigante",
        "Barco Pirata",
        "Laranjeiras & Beto Carrero World"
      ],
      "scienceSchedulingRule": "Roteiro familiar que funciona o ano inteiro combinando atrações urbanas modernas e o maior parque temático da América Latina."
    },
    "imbituba-sc": {
      "slug": "imbituba-sc",
      "cityName": "Imbituba & Garopaba (Praia do Rosa)",
      "uf": "SC",
      "isCoastal": true,
      "tideStationId": "SC_ITAJAI_FLORIPA",
      "tideOffsetMin": 8,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_06_LITORAL_SUL_SUBTROPICAL",
      "cadasturGuidesSede": 25,
      "cadasturGuidesAtuacao": 44,
      "topAttractions": [
        "Praia do Rosa",
        "Lagoa de Ibiraquera",
        "Dunas do Siriú & Avistamento da Baleia Franca (Jul–Out)"
      ],
      "scienceSchedulingRule": "Entre julho e outubro, as Baleias Francas vêm amamentar os filhotes nas enseadas da Praia do Rosa e Garopaba."
    },
    "torres-rs": {
      "slug": "torres-rs",
      "cityName": "Torres",
      "uf": "RS",
      "isCoastal": true,
      "tideStationId": "RS_IMBITUBA_TORRES",
      "tideOffsetMin": 0,
      "maxIdealLowTideM": 0.45,
      "tideDependency": "SWELL_AND_WIND_DOMINATED",
      "climateZoneId": "ZONA_06_LITORAL_SUL_SUBTROPICAL",
      "cadasturGuidesSede": 14,
      "cadasturGuidesAtuacao": 40,
      "topAttractions": [
        "Parque da Guarita",
        "Morro do Farol",
        "Ilha dos Lobos & Festival de Balonismo (Abril/Maio)"
      ],
      "scienceSchedulingRule": "Única praia do Rio Grande do Sul com falésias basálticas à beira-mar e voo de balão ao amanhecer."
    },
    "gramado-rs": {
      "slug": "gramado-rs",
      "cityName": "Gramado & Canela",
      "uf": "RS",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_07_SERRA_FRIO_VINHOS",
      "cadasturGuidesSede": 172,
      "cadasturGuidesAtuacao": 596,
      "topAttractions": [
        "Lago Negro",
        "Olivas de Gramado",
        "Cascata do Caracol",
        "Skyglass & Natal Luz"
      ],
      "scienceSchedulingRule": "Sem influência marítima; a regra de ouro é visitar mirantes e cânions entre 08h00 e 11h00 antes da subida da cerração/neblina serrana."
    },
    "bento-goncalves-rs": {
      "slug": "bento-goncalves-rs",
      "cityName": "Bento Gonçalves (Vale dos Vinhedos)",
      "uf": "RS",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_07_SERRA_FRIO_VINHOS",
      "cadasturGuidesSede": 65,
      "cadasturGuidesAtuacao": 307,
      "topAttractions": [
        "Vale dos Vinhedos",
        "Trem Maria Fumaça",
        "Caminhos de Pedra & Cave Geisse"
      ],
      "scienceSchedulingRule": "Enoturismo de excelência o ano todo, com pico da Vindima (colheita e pisa da uva) de janeiro a março e frio de maio a agosto."
    },
    "cambara-do-sul-rs": {
      "slug": "cambara-do-sul-rs",
      "cityName": "Cambará do Sul (Cânions Aparados da Serra)",
      "uf": "RS",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_07_SERRA_FRIO_VINHOS",
      "cadasturGuidesSede": 11,
      "cadasturGuidesAtuacao": 51,
      "topAttractions": [
        "Cânion Itaimbezinho",
        "Cânion Fortaleza & Voo de Balão nos Cânions"
      ],
      "scienceSchedulingRule": "Saída obrigatória às 07h30/08h00 da manhã para contemplar os paredões de 700 metros antes da virada térmica."
    },
    "campos-do-jordao-sp": {
      "slug": "campos-do-jordao-sp",
      "cityName": "Campos do Jordão",
      "uf": "SP",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_07_SERRA_FRIO_VINHOS",
      "cadasturGuidesSede": 160,
      "cadasturGuidesAtuacao": 620,
      "topAttractions": [
        "Parque Amantikir",
        "Morro do Elefante",
        "Horto Florestal",
        "Tarundu & Vila Capivari"
      ],
      "scienceSchedulingRule": "Auge da estação seca e fria da Serra da Mantiqueira entre abril e agosto."
    },
    "petropolis-rj": {
      "slug": "petropolis-rj",
      "cityName": "Petrópolis (Cidade Imperial)",
      "uf": "RJ",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_07_SERRA_FRIO_VINHOS",
      "cadasturGuidesSede": 262,
      "cadasturGuidesAtuacao": 980,
      "topAttractions": [
        "Museu Imperial",
        "Palácio de Cristal",
        "Catedral de São Pedro & Tour Cervejeiro/Itaipava"
      ],
      "scienceSchedulingRule": "Melhor janela de visitação de abril a setembro (inverno seco serrano)."
    },
    "bonito-ms": {
      "slug": "bonito-ms",
      "cityName": "Bonito & Serra da Bodoquena",
      "uf": "MS",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_08_ECOTURISMO_CACHOEIRAS_CENTRO",
      "cadasturGuidesSede": 256,
      "cadasturGuidesAtuacao": 338,
      "topAttractions": [
        "Rio Sucuri",
        "Gruta do Lago Azul",
        "Rio da Prata",
        "Lagoa Misteriosa & Boca da Onça"
      ],
      "scienceSchedulingRule": "Vagas controladas por voucher único diário; águas calcárias atingem transparência máxima (40m+) na seca (abril a setembro)."
    },
    "alto-paraiso-de-goias-go": {
      "slug": "alto-paraiso-de-goias-go",
      "cityName": "Chapada dos Veadeiros (Alto Paraíso & São Jorge)",
      "uf": "GO",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_08_ECOTURISMO_CACHOEIRAS_CENTRO",
      "cadasturGuidesSede": 15,
      "cadasturGuidesAtuacao": 45,
      "topAttractions": [
        "Cachoeira Santa Bárbara (Kalunga)",
        "Vale da Lua",
        "Saltos do Parque Nacional & Almécegas"
      ],
      "scienceSchedulingRule": "A Cachoeira Santa Bárbara tem limite de 1h de permanência por grupo; programe de abril a setembro para água azul-turquesa e zero risco de cabeça d'água."
    },
    "lencois-ba": {
      "slug": "lencois-ba",
      "cityName": "Chapada Diamantina (Lençóis, Ibicoara & Iraquara)",
      "uf": "BA",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_08_ECOTURISMO_CACHOEIRAS_CENTRO",
      "cadasturGuidesSede": 15,
      "cadasturGuidesAtuacao": 45,
      "topAttractions": [
        "Morro do Pai Inácio",
        "Poço Azul",
        "Poço Encantado",
        "Cachoeira do Buracão & Fumacinha"
      ],
      "scienceSchedulingRule": "O feixe de raio solar dentro do Poço Encantado e do Poço Azul ocorre entre abril e setembro (das 10h00 às 13h30)."
    },
    "capitolio-mg": {
      "slug": "capitolio-mg",
      "cityName": "Capitólio (Mar de Minas & Cânions de Furnas)",
      "uf": "MG",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_08_ECOTURISMO_CACHOEIRAS_CENTRO",
      "cadasturGuidesSede": 10,
      "cadasturGuidesAtuacao": 27,
      "topAttractions": [
        "Passeio de Lancha pelos Cânions de Furnas",
        "Lagoa Azul",
        "Mirante dos Cânions & Paraíso Perdido"
      ],
      "scienceSchedulingRule": "Priorize a estação seca (abril a setembro) para águas verdes límpidas e segurança total nas cachoeiras."
    },
    "piranhas-al": {
      "slug": "piranhas-al",
      "cityName": "Piranhas (Cânions do São Francisco / Xingó)",
      "uf": "AL",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_08_ECOTURISMO_CACHOEIRAS_CENTRO",
      "cadasturGuidesSede": 32,
      "cadasturGuidesAtuacao": 559,
      "topAttractions": [
        "Catamarã/Lancha Cânions do Xingó",
        "Rota do Cangaço (Grota do Angico) & Centro Histórico"
      ],
      "scienceSchedulingRule": "Águas represadas do Rio São Francisco permanecem verdes e navegáveis os 365 dias do ano!"
    },
    "foz-do-iguacu-pr": {
      "slug": "foz-do-iguacu-pr",
      "cityName": "Foz do Iguaçu",
      "uf": "PR",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_08_ECOTURISMO_CACHOEIRAS_CENTRO",
      "cadasturGuidesSede": 1542,
      "cadasturGuidesAtuacao": 1587,
      "topAttractions": [
        "Cataratas do Iguaçu (Brasil e Argentina)",
        "Macuco Safari",
        "Parque das Aves & Usina de Itaipu"
      ],
      "scienceSchedulingRule": "Destino de classe mundial: de outubro a março as quedas têm volume máximo; de abril a agosto o clima é seco e mais fresco."
    },
    "ouro-preto-mg": {
      "slug": "ouro-preto-mg",
      "cityName": "Ouro Preto & Mariana",
      "uf": "MG",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_09_HISTORICO_CULTURAL_MG",
      "cadasturGuidesSede": 65,
      "cadasturGuidesAtuacao": 150,
      "topAttractions": [
        "Igreja de São Francisco (Aleijadinho)",
        "Matriz do Pilar",
        "Museu da Inconfidência & Mina da Passagem"
      ],
      "scienceSchedulingRule": "Segundas-feiras têm igrejas e museus fechados (reserve a segunda para a Mina da Passagem e Lavras Novas)."
    },
    "tiradentes-mg": {
      "slug": "tiradentes-mg",
      "cityName": "Tiradentes & São João del-Rei",
      "uf": "MG",
      "isCoastal": false,
      "tideStationId": null,
      "tideOffsetMin": 0,
      "maxIdealLowTideM": null,
      "tideDependency": "INLAND_NO_TIDE",
      "climateZoneId": "ZONA_09_HISTORICO_CULTURAL_MG",
      "cadasturGuidesSede": 13,
      "cadasturGuidesAtuacao": 68,
      "topAttractions": [
        "Matriz de Santo Antônio",
        "Maria Fumaça",
        "Serra de São José",
        "Bichinho & Tour Gastronômico"
      ],
      "scienceSchedulingRule": "Seca de abril a setembro garante céu azul nas ladeiras de pedra e o renomado Festival de Cultura e Gastronomia em agosto."
    }
  }
};

/**
 * MOTOR ASTRONÔMICO ATEMPORAL DE TÁBUA DE MARÉS E FASES DA LUA (ZERO CUSTO DE API)
 * Calcula para qualquer data (2026, 2027, 2028, 2035...) a idade lunar, o índice de Sizígia (Lua Nova/Cheia)
 * vs. Quadratura (Quarto Crescente/Minguante), a altura estimada da maré baixa matinal (em metros)
 * e o horário exato do pico da baixa-mar ajustado pelo offset de minutos da praia específica.
 */
export function predictDailyTideForCity(citySlug: string, targetDate: Date) {
  const city = BORAVIAJAR_SMART_DB.destinations[citySlug];
  if (!city || !city.isCoastal || !city.tideStationId) {
    return {
      hasTide: false,
      status: 'INLAND',
      badge: '🏔️ Destino Continental (Sem Influência de Maré)',
      recommendation: city?.scienceSchedulingRule || 'Priorize saídas matinais às 08h30 para melhor luz e clima.'
    };
  }

  const station = BORAVIAJAR_SMART_DB.tideStations[city.tideStationId];
  // Época astronômica de referência de Lua Nova conhecida: 18 de Maio de 2026 às 20:00 UTC
  const KNOWN_NEW_MOON_MS = Date.UTC(2026, 4, 18, 20, 0, 0);
  const SYNODIC_MONTH_DAYS = 29.530588853;

  const targetMs = Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 12, 0, 0);
  const diffDays = (targetMs - KNOWN_NEW_MOON_MS) / (1000 * 60 * 60 * 24);
  const lunarAgeDays = ((diffDays % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  const lunarCycleFraction = lunarAgeDays / SYNODIC_MONTH_DAYS;

  // Fator de Sizígia (Spring-Neap Factor):
  // Vale +1.0 na Lua Nova (0) e na Lua Cheia (0.5) -> Maré Viva / Seca (0.0m a 0.2m)
  // Vale -1.0 nas Luas Quarto Crescente (0.25) e Minguante (0.75) -> Maré Morta (0.6m a 0.8m)
  const syzygyFactor = Math.cos(4 * Math.PI * lunarCycleFraction);
  const normalizedSpring = (syzygyFactor + 1) / 2;

  const rawLowTideM =
    station.meanNeapLowM - normalizedSpring * (station.meanNeapLowM - station.meanSpringLowM);
  const predictedLowTideM = Math.max(0.0, Number(rawLowTideM.toFixed(2)));

  // Cálculo do horário da baixa-mar diurna (atrasa ~50.47 minutos por dia lunar)
  const semiDiurnalAge = lunarAgeDays % (SYNODIC_MONTH_DAYS / 2);
  const rawHour =
    (station.baseMorningSpringLowHour + semiDiurnalAge * 0.8412 + city.tideOffsetMin / 60) % 12.4206;
  const morningAdjustedHour = rawHour < 6.0 ? rawHour + 6.21 : rawHour;

  const hh = Math.floor(morningAdjustedHour);
  const mm = Math.round((morningAdjustedHour - hh) * 60);
  const formattedPeakTime = `${String(hh).padStart(2, '0')}:${String(mm === 60 ? 59 : mm).padStart(2, '0')}`;

  let moonPhaseName = 'Lua Nova (Maré Viva)';
  if (lunarAgeDays >= 1.8 && lunarAgeDays < 5.5) moonPhaseName = 'Lua Crescente Inicial';
  else if (lunarAgeDays >= 5.5 && lunarAgeDays < 9.2) moonPhaseName = 'Quarto Crescente (Maré Morta)';
  else if (lunarAgeDays >= 9.2 && lunarAgeDays < 12.9) moonPhaseName = 'Crescente Gibosa';
  else if (lunarAgeDays >= 12.9 && lunarAgeDays < 16.6) moonPhaseName = 'Lua Cheia (Maré Viva)';
  else if (lunarAgeDays >= 16.6 && lunarAgeDays < 20.3) moonPhaseName = 'Minguante Gibosa';
  else if (lunarAgeDays >= 20.3 && lunarAgeDays < 24.0) moonPhaseName = 'Quarto Minguante (Maré Morta)';
  else if (lunarAgeDays >= 24.0 && lunarAgeDays < 27.7) moonPhaseName = 'Lua Minguante Final';

  const idealCeiling = city.maxIdealLowTideM ?? 0.35;
  const isExcellent = predictedLowTideM <= idealCeiling;
  const isModerate = predictedLowTideM > idealCeiling && predictedLowTideM <= idealCeiling + 0.22;

  return {
    hasTide: true,
    stationName: station.portName,
    lunarAgeDays: Number(lunarAgeDays.toFixed(1)),
    moonPhaseName,
    predictedLowTideM,
    formattedPeakTime,
    idealCeilingM: idealCeiling,
    status: isExcellent ? 'IDEAL' : isModerate ? 'MODERATE' : 'POOR_FOR_REEFS',
    badge: isExcellent
      ? `🟢 Maré ${predictedLowTideM.toFixed(1)}m às ${formattedPeakTime} (Cristalina / Ideal p/ Piscinas)`
      : isModerate
      ? `🟡 Maré ${predictedLowTideM.toFixed(1)}m às ${formattedPeakTime} (Moderada)`
      : `🔴 Maré ${predictedLowTideM.toFixed(1)}m às ${formattedPeakTime} (Maré Morta/Alta — Priorize Passeios Terrestres)`,
    recommendation: isExcellent
      ? `Janela perfeita! Agende o embarque para ${city.topAttractions[0]} saindo cerca de 45 min antes das ${formattedPeakTime}.`
      : `Nesta data a maré mínima será de ${predictedLowTideM.toFixed(1)}m (${moonPhaseName}). Para piscinas naturais rasas, prefira dias próximos à Lua Nova ou Lua Cheia.`
  };
}

/**
 * Helper pronto para buscar todos os dados consolidados de uma cidade no Next.js
 */
export function getCitySmartPlannerProfile(citySlug: string) {
  const city = BORAVIAJAR_SMART_DB.destinations[citySlug];
  if (!city) return null;
  const climate = BORAVIAJAR_SMART_DB.climateZones[city.climateZoneId];
  const tideStation = city.tideStationId ? BORAVIAJAR_SMART_DB.tideStations[city.tideStationId] : null;
  return {
    ...city,
    climateZone: climate,
    tideStation
  };
}
