import fs from 'fs';
import path from 'path';

const perfis = {
  'OP-01': { s: [5, 4, 3, 2, 5], w: 'PARCIAL_COM_APOIO', preg: false, boat: false, sand: 'MODERADO', max: 75 },
  'OP-02': { s: [5, 5, 4, 2, 5], w: 'PARCIAL_COM_APOIO', preg: false, boat: false, sand: 'BAIXO', max: 80 },
  'OP-03': { s: [5, 5, 5, 1, 5], w: 'TOTAL', preg: false, boat: false, sand: 'BAIXO', max: 90 },
  'OP-04': { s: [5, 5, 5, 1, 5], w: 'TOTAL', preg: false, boat: false, sand: 'BAIXO', max: 50 },
  'OP-05': { s: [4, 4, 4, 1, 5], w: 'PARCIAL_COM_APOIO', preg: false, boat: false, sand: 'MODERADO', max: 85 },
  'OP-06': { s: [5, 5, 4, 1, 5], w: 'PARCIAL_COM_APOIO', preg: false, boat: false, sand: 'MODERADO', max: 70 },
  'OP-07': { s: [5, 5, 5, 1, 5], w: 'TOTAL', preg: false, boat: false, sand: 'BAIXO', max: 65 },
  'OP-08': { s: [5, 3, 1, 5, 3], w: 'INCOMPATIVEL', preg: true, boat: false, sand: 'ALTO', max: 90 },
  'OP-09': { s: [5, 4, 3, 2, 2], w: 'PARCIAL_COM_APOIO', preg: false, boat: true, sand: 'NENHUM', max: 55 },
  'OP-10': { s: [5, 3, 2, 5, 2], w: 'INCOMPATIVEL', preg: true, boat: false, sand: 'ALTO', max: 95 },
  'OP-11': { s: [5, 3, 2, 5, 4], w: 'INCOMPATIVEL', preg: true, boat: false, sand: 'ALTO', max: 100 },
  'OP-12': { s: [5, 5, 5, 0, 1], w: 'TOTAL', preg: false, boat: false, sand: 'NENHUM', max: 180 },
};

function esc(s) {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function perfilBlock(id) {
  const p = perfis[id];
  const [c, f, s, a, g] = p.s;
  return `  '${id}': {
    scores0to5: { coupleRomantic: ${c}, familyWithBabiesKids: ${f}, seniorsReducedMobility: ${s}, adventureAdrenaline: ${a}, cultureHistoryGastro: ${g} },
    accessibilityFlags: {
      airConditioning: true,
      requiresBoatLadder: ${p.boat},
      unevenSandTerrain: '${p.sand}',
      maxMinutesWithoutStop: ${p.max},
      wheelchairCompatibility: '${p.w}',
      pregnancyVibrationAlert: ${p.preg},
      closedCarAlternativeAvailable: true,
    },
  },`;
}

const tours = [
  {
    id: 'OP-01',
    slug: 'ouro-preto-barroco-descida',
    title:
      'Ouro Preto Barroco em Descida (Drop-Off Estratégico no Topo Santa Efigênia/Praça Tiradentes + Igreja São Francisco de Assis, Matriz do Pilar & Mina do Chico Rei/Jeje — SUV + Guia Cadastur)',
    short: 'Barroco em Descida',
    focus: 'Ouro Preto',
    modal: 'SUV_HISTORICO',
    tide: 'FECHADO_SEGUNDAS_IPHAN',
    dur: 7.5,
    effort: 'MODERADO',
    planB: 'OP-02',
    prices: [292.4, 340, 442, 620, 510, 440, 414.8, 380.8],
    tags: ['Drop-off topo', 'Barroco IPHAN'],
  },
  {
    id: 'OP-02',
    slug: 'mariana-historica-mina-passagem',
    title:
      'Mariana Histórica (Praça Minas Gerais Plana + Órgão Arp Schnitger) + Mina da Passagem (Descida de Trolley 120m Subterrâneo) + Vilarejo de Lavras Novas (SUV Privativo)',
    short: 'Mariana & Mina',
    focus: 'Mariana',
    modal: 'SUV_HISTORICO',
    tide: 'QUALQUER_CLIMA',
    dur: 8,
    effort: 'LEVE',
    planB: 'OP-04',
    prices: [309.6, 360, 468, 650, 540, 464, 439.2, 403.2],
    tags: ['Mina aberta segundas', 'Lavras Novas'],
  },
  {
    id: 'OP-03',
    slug: 'expedicao-inhotim-brumadinho',
    title:
      'Expedição Instituto Inhotim — Maior Museu de Arte Contemporânea e Jardim Botânico a Céu Aberto da América Latina (Brumadinho — SUV Privativo)',
    short: 'Inhotim Privativo',
    focus: 'Brumadinho',
    modal: 'SUV_HISTORICO',
    tide: 'INHOTIM_QUA_DOM',
    dur: 9.5,
    effort: 'MODERADO',
    planB: 'OP-05',
    prices: [378.4, 440, 572, 790, 660, 566, 536.8, 492.8],
    tags: ['Quarta grátis', 'Fecha seg/ter'],
  },
  {
    id: 'OP-04',
    slug: 'mirantes-por-do-sol-degustacao',
    title:
      'Tour Mirantes de Ouro Preto, Pôr do Sol no Morro São Sebastião & Degustação Guiada de Queijo Canastra e Cachaça de Alambique (SUV Tarde Leve — Ideal para Segunda-Feira)',
    short: 'Mirantes & Degustação',
    focus: 'Ouro Preto',
    modal: 'SUV_HISTORICO',
    tide: 'IDEAL_SEGUNDA_TARDE',
    dur: 4,
    effort: 'LEVE',
    planB: 'OP-02',
    prices: [154.8, 180, 234, 330, 270, 234, 219.6, 201.6],
    tags: ['Plano B segunda', 'Queijo e cachaça'],
  },
  {
    id: 'OP-05',
    slug: 'congonhas-caraça-santuarios',
    title:
      'Congonhas (Santuário do Bom Jesus de Matosinhos — 12 Profetas de Aleijadinho UNESCO) + Santuário do Caraça (Arquitetura Neogótica & Hora do Lobo-Guará — SUV)',
    short: 'Congonhas & Caraça',
    focus: 'Congonhas',
    modal: 'SUV_HISTORICO',
    tide: 'QUALQUER_CLIMA',
    dur: 9.5,
    effort: 'LEVE',
    planB: 'OP-02',
    prices: [335.4, 390, 507, 700, 585, 502, 475.8, 436.8],
    tags: ['UNESCO Aleijadinho', 'Caraça neogótico'],
  },
  {
    id: 'OP-06',
    slug: 'tiradentes-gastronomia-bichinho',
    title:
      'Tiradentes Barroco & Gastronomia (Matriz de Santo Antônio + Chafariz + Largo das Forras) + Vila de Bichinho (Ateliês, Casa Torta & Alambiques — SUV + Walking)',
    short: 'Tiradentes & Bichinho',
    focus: 'Tiradentes',
    modal: 'SUV_HISTORICO',
    tide: 'FECHADO_SEGUNDAS_IPHAN',
    dur: 7.5,
    effort: 'LEVE',
    planB: 'OP-07',
    prices: [266.6, 310, 403, 560, 465, 400, 378.2, 347.2],
    tags: ['Gastronomia', 'Bichinho ateliês'],
  },
  {
    id: 'OP-07',
    slug: 'combo-maria-fumaca-sjdr',
    title:
      'Combo Ferroviário: Logística Maria Fumaça Histórica Tiradentes <-> São João del-Rei + Igrejas de São Francisco e Pilar em SJDR (SUV + Apoio Embarque Trem)',
    short: 'Maria Fumaça',
    focus: 'São João del-Rei',
    modal: 'SUV_HISTORICO',
    tide: 'TREM_SEX_DOM',
    dur: 6.5,
    effort: 'LEVE',
    planB: 'OP-06',
    prices: [240.8, 280, 364, 500, 420, 362, 341.6, 313.6],
    tags: ['Reserva antecipada', 'Sex–dom'],
  },
  {
    id: 'OP-08',
    slug: 'expedicao-serra-sao-jose-estrada-real',
    title:
      'Expedição 4x4 Serra de São José, Cachoeira do Mangue & Fazendas Históricas da Estrada Real (Sub-Polo Tiradentes)',
    short: 'Serra São José 4x4',
    focus: 'Tiradentes',
    modal: 'BUGGY_4X4_MIRANTE',
    tide: 'VETADO_TEMPORAL_FORTE',
    dur: 6,
    effort: 'INTENSO',
    planB: 'OP-06',
    prices: [301, 350, 455, 630, 525, 452, 427, 392],
    tags: ['Estrada Real', 'Sub-polo 2'],
  },
  {
    id: 'OP-09',
    slug: 'capitolio-nautico-delfurnas',
    title:
      'Capitólio Náutico Seguro: Lancha Credenciada DelFurnas nos Cânions de Furnas, Cascata Eco Parque, Lagoa Azul & Cascatinha (Distanciamento 50m + Coletes — 2 pax)',
    short: 'Capitólio Náutico',
    focus: 'Capitólio',
    modal: 'LANCHA_PRIVATIVA',
    tide: 'DELFURNAS_CHUVA_VETO',
    dur: 4.5,
    effort: 'LEVE',
    planB: 'OP-11',
    prices: [240.8, 280, 364, 510, 420, 362, 341.6, 313.6],
    tags: ['DelFurnas', 'Coletes 2 pax'],
  },
  {
    id: 'OP-10',
    slug: 'capitolio-4x4-mirante-trilha-sol',
    title:
      'Capitólio 4x4: Mirante dos Cânions (Estrutura Oficial Segura) + Trilha do Sol (Poço Dourado) + Pedreira Lagoa Azul (Sub-Polo Capitólio)',
    short: 'Capitólio 4x4',
    focus: 'Capitólio',
    modal: 'BUGGY_4X4_MIRANTE',
    tide: 'VETADO_CHUVA_FORTE',
    dur: 7.5,
    effort: 'INTENSO',
    planB: 'OP-11',
    prices: [361.2, 420, 546, 760, 630, 542, 512.4, 470.4],
    tags: ['Cabeça-dágua 30 mm', 'Sub-polo 3'],
  },
  {
    id: 'OP-11',
    slug: 'expedicao-serra-canastra',
    title:
      "Expedição 4x4 Parque Nacional da Serra da Canastra (Cachoeira Casca d'Anta 186m, Nascente do Rio São Francisco & Fazendas Produtoras de Queijo Canastra Patrimônio UNESCO)",
    short: 'Serra da Canastra',
    focus: 'São Roque de Minas',
    modal: 'BUGGY_4X4_MIRANTE',
    tide: 'EXIGE_4X4_ESTRADA_TERRA',
    dur: 9.5,
    effort: 'INTENSO',
    planB: 'OP-09',
    prices: [412.8, 480, 624, 860, 720, 618, 585.6, 537.6],
    tags: ['Casca dAnta 186m', 'Queijo UNESCO'],
  },
  {
    id: 'OP-12',
    slug: 'transfer-confins-ouro-preto',
    title:
      'Transfer Privativo Aeroporto Internacional de Confins (CNF) x Ouro Preto (140 km) ou Tiradentes (215 km) (Ida + Volta)',
    short: 'Transfer CNF',
    focus: 'Belo Horizonte',
    modal: 'TRANSFER_PRIVATIVO',
    tide: 'OPERACAO_24H',
    dur: 5,
    effort: 'REPOUSO',
    planB: 'OP-12',
    prices: [498.8, 580, 754, 950, 850, 744, 707.6, 649.6],
    tags: ['CNF hub', '+45 min BR-040/356'],
  },
];

const photoSpots = {
  'OP-01': [
    ['Igreja São Francisco de Assis', 'Ouro Preto', '09:00 - 10:30', 'Luz limpa matinal', 'Antes da feirinha lotar'],
    ['Vista Santa Efigênia', 'Ouro Preto', '11:00 - 12:00', 'Panorâmica torres barrocas', 'Drop-off estratégico no topo'],
  ],
  'OP-02': [
    ['Lago subterrâneo Mina da Passagem', 'Mariana', '10:00 - 11:30', 'Iluminação mineira', 'Trolley 120 m'],
    ['Mirante Pedra Lavras Novas', 'Lavras Novas', '15:00 - 16:30', 'Serra ao fundo', 'SUV privativo'],
  ],
  'OP-03': [
    ["Galeria Adriana Varejão", 'Brumadinho', '10:30 - 14:30', "Espelho d'água palmeiras", 'Dia de sol'],
    ['Fuscas Troca-Troca Jarbas Lopes', 'Brumadinho', '11:00 - 15:00', 'Cores vivas', 'Área externa Inhotim'],
  ],
  'OP-04': [
    ['Pôr do sol Morro São Sebastião', 'Ouro Preto', '17:00 - 17:50', 'Dourado sobre telhados', 'Ideal segunda tarde'],
  ],
  'OP-06': [
    ['Rua Direita Tiradentes', 'Tiradentes', '09:00 - 10:30', 'Serra de São José ao fundo', 'Enquadramento clássico'],
    ['Casa Torta Bichinho', 'Bichinho', '14:00 - 15:30', 'Fachada lúdica', 'Ateliês artesanais'],
  ],
  'OP-09': [
    ['Paredões Cânions Furnas', 'Capitólio', '10:30 - 13:30', 'Sol zenital quartzito', 'Distanciamento 50 m DelFurnas'],
    ['Lagoa Azul', 'Capitólio', '11:00 - 14:00', 'Águas esmeralda', 'Lancha credenciada'],
  ],
  'OP-10': [
    ['Mirante fenda Cânions Furnas', 'Capitólio', '09:00 - 11:00', 'Estrutura oficial segura', 'Evitar chuva > 30 mm'],
  ],
  'OP-11': [
    ["Cachoeira Casca d'Anta", 'São Roque de Minas', '12:00 - 15:00', 'Queda 186 m', 'Degustação queijo na fazenda'],
  ],
};

function tourBlock(t) {
  const spots = (photoSpots[t.id] ?? [])
    .map(
      ([name, mun, time, solar, tip]) => `        {
          name: '${esc(name)}',
          municipality: '${esc(mun)}',
          idealTimeWindow: '${time}',
          solarDirection: '${esc(solar)}',
          framingTip: '${esc(tip)}',
        }`,
    )
    .join(',\n');
  const tags = t.tags.map((x) => `'${esc(x)}'`).join(', ');
  const [lo, med, hi, ag, av, combo, portal, bio] = t.prices;
  return `    {
      id: '${t.id}',
      slug: '${t.slug}',
      title: '${esc(t.title)}',
      shortTitle: '${esc(t.short)}',
      municipalityFocus: '${esc(t.focus)}',
      modalType: '${t.modal}',
      tideDependency: '${t.tide}',
      maxTideMetersAllowed: null,
      solarEffortLevel: '${t.effort}',
      accessibilityTags: [${tags}],
      durationHours: ${t.dur},
      pricingCoupleBRL: {
        guideNetLowSeason: ${lo},
        guideNetMediumSeason: ${med},
        guideNetHighSeason: ${hi},
        traditionalAgencyAnchor: ${ag},
        standaloneAvulsoPrice: ${av},
        comboPartialPrice: ${combo},
        vipPassportPortal22: ${portal},
        vipPassportBio12: ${bio},
      },
      planBAlternativeTourId: '${t.planB}',
      highlights: ['${t.id} oficial', 'Guia Cadastur MG', 'Circuito Barroco & Lago'],
      photoSpots: [
${spots}
      ],
      profileAndAccessibility: PERFIS_ACESSIBILIDADE_OP['${t.id}'],
    }`;
}

const climate = [
  [1, 'Janeiro', 304, 17, 16.8, 26.4, 56, 'ALTA', 1.3, 'Férias + chuvas ZCAS; alerta cabeça-dágua Capitólio'],
  [2, 'Fevereiro', 218, 13, 16.6, 26.8, 64, 'BAIXA', 0.86, 'Pós-Carnaval chuvoso em tarifa Baixa + Overdrive Carnaval OP'],
  [3, 'Março', 186, 12, 15.8, 25.8, 71, 'MEDIA', 1.0, 'Transição fim das chuvas'],
  [4, 'Abril', 74, 6, 13.6, 24.2, 86, 'ALTA', 1.3, 'Semana Santa Barroca + 21 de Abril + início da seca'],
  [5, 'Maio', 32, 3, 10.8, 22.0, 94, 'MEDIA', 1.0, 'Mês ouro: seca total e frio ameno em tarifa Média'],
  [6, 'Junho', 14, 2, 8.8, 20.8, 97, 'ALTA', 1.3, 'Inverno seco absoluto + Corpus Christi + Bike Fest Tiradentes'],
  [7, 'Julho', 12, 2, 8.2, 20.6, 97, 'ALTA', 1.3, 'Mês mais seco e seguro do ano + Férias + Festival de Inverno OP'],
  [8, 'Agosto', 16, 2, 9.6, 22.8, 96, 'MEDIA', 1.0, 'Céu azul absoluto + Overdrive Festival Gastronomia Tiradentes'],
  [9, 'Setembro', 48, 5, 12.2, 24.4, 90, 'MEDIA', 1.0, 'Final da seca + feriado 07/09'],
  [10, 'Outubro', 118, 9, 14.6, 25.6, 79, 'MEDIA', 1.0, 'Primavera e água mais agradável nas cachoeiras'],
  [11, 'Novembro', 236, 14, 15.6, 25.4, 62, 'MEDIA', 1.0, 'Início chuvas ZCAS; Seguro Climático C5 em Capitólio'],
  [12, 'Dezembro', 318, 18, 16.4, 25.8, 54, 'ALTA', 1.3, 'Pico anual chuvas ZCAS + Natal e Réveillon'],
];

const climateTs = climate
  .map(
    ([m, name, p, days, tmin, tmax, canyon, tier, mult, alert]) => `    {
      month: ${m},
      monthName: '${name}',
      precipitationMm: ${p},
      rainyDays: ${days},
      solarHours: 172,
      clearWaterProbabilityPct: ${canyon},
      canyonSafetyProbabilityPct: ${canyon},
      meanTempMinCelsius: ${tmin},
      meanTempMaxCelsius: ${tmax},
      seasonTier: '${tier}',
      seasonalMultiplier: ${mult},
      weatherAlertCopy: '${esc(alert)}',
    }`,
  )
  .join(',\n');

const file = `// Fonte Única da Verdade — Onda 1 (Lote 4): Ouro Preto, Tiradentes & Capitólio (MG)

import { SEO_ARCHITECTURE_10_LAYERS_OP } from './ouro-preto-tiradentes-capitolio-mg-seo-architecture';
import {
  MICRO_SURGE_COMBINED_CEILING,
  calcularMultiplicadorMicroSurgeFinal,
  type HotelPickupPod,
  type MandatoryClosureLock,
  type MicroSurgeEvent,
  type MonthlyClimateNorm,
  type ProfileAndAccessibility,
  type SeoArchitectureLayer,
  type TourCatalogItem,
} from './types';

export { MICRO_SURGE_COMBINED_CEILING, calcularMultiplicadorMicroSurgeFinal };
export type { TourCatalogItem, ProfileAndAccessibility } from './types';

export const PERFIS_ACESSIBILIDADE_OP: Record<string, ProfileAndAccessibility> = {
${Object.keys(perfis).map(perfilBlock).join('\n')}
};

export const MICRO_SURGE_EVENTS_OP: MicroSurgeEvent[] = [
  {
    eventId: 'MS-OP-01',
    name: 'Semana Santa Barroca em Ouro Preto, Mariana & Tiradentes',
    periodRule: 'Março/abril — Pico Histórico Religioso',
    surgeMultiplier: 1.3,
    operationalNote: 'Tapetes e procissões — bolsões periféricos.',
    exampleHighSeasonFinalCap: 'Alta 1,30x × 1,30x → 1,45x (teto)',
  },
  {
    eventId: 'MS-OP-02',
    name: 'Dia de Tiradentes & Inconfidência Mineira (21/04)',
    periodRule: '21/04 — Mega-Feriado Estadual/Nacional',
    surgeMultiplier: 1.2,
    operationalNote: 'Demanda concentrada no Barroco.',
    exampleHighSeasonFinalCap: 'Alta 1,30x × 1,20x → 1,45x (teto)',
  },
  {
    eventId: 'MS-OP-03',
    name: 'Corpus Christi & Tapetes de Serragem',
    periodRule: 'Maio/junho (móvel)',
    surgeMultiplier: 1.18,
    operationalNote: 'Ruas estreitas bloqueadas.',
    exampleHighSeasonFinalCap: 'Alta 1,30x × 1,18x → 1,45x (teto)',
  },
  {
    eventId: 'MS-OP-04',
    name: 'Festival de Inverno de Ouro Preto e Mariana + Férias de Julho',
    periodRule: '01/07 a 31/07',
    surgeMultiplier: 1.15,
    operationalNote: 'Clima seco e seguro.',
    exampleHighSeasonFinalCap: 'Alta 1,30x × 1,15x → 1,45x (teto)',
  },
  {
    eventId: 'MS-OP-05',
    name: 'Réveillon Barroco & Lago de Furnas / Capitólio',
    periodRule: '27/12 a 03/01',
    surgeMultiplier: 1.22,
    operationalNote: 'Dual demanda histórico + lago.',
    exampleHighSeasonFinalCap: 'Alta 1,30x × 1,22x → 1,45x (teto)',
  },
  {
    eventId: 'MS-OP-06',
    name: 'Mostra de Cinema de Tiradentes & Tiradentes Bike Fest',
    periodRule: 'Final de jan / junho',
    surgeMultiplier: 1.15,
    operationalNote: 'Bike Fest em tarifa alta de junho.',
    exampleHighSeasonFinalCap: 'Final 1,15x',
  },
  {
    eventId: 'MS-OP-07',
    name: 'Festival de Cultura e Gastronomia de Tiradentes',
    periodRule: '2ª quinzena de agosto — Overdrive',
    surgeMultiplier: 1.32,
    operationalNote: 'LOCK-OP-08 bolsões periféricos.',
    exampleHighSeasonFinalCap: 'Final 1,32x',
  },
  {
    eventId: 'MS-OP-08',
    name: 'Carnaval Universitário das Repúblicas em Ouro Preto & Capitólio',
    periodRule: 'Fevereiro — Overdrive em baixa',
    surgeMultiplier: 1.45,
    operationalNote: 'Neutraliza Baixa 0,86x → ~1,25x efetivo.',
    exampleHighSeasonFinalCap: 'Baixa 0,86x × 1,45x → 1,25x',
  },
  {
    eventId: 'MS-OP-09',
    name: 'Feriados Estação Seca',
    periodRule: '07/09, 12/10, 02/11, 15/11, 20/11',
    surgeMultiplier: 1.22,
    operationalNote: 'Picos de escapada serrana.',
    exampleHighSeasonFinalCap: 'Final 1,22x',
  },
];

export const TRAVAS_FECHAMENTO_OP: MandatoryClosureLock[] = [
  {
    lockId: 'LOCK-OP-01',
    title: 'Protocolo de Segurança Geotécnica DelFurnas/CBMMG (Capitólio, OP-09)',
    scheduleRule:
      'Lanchas credenciadas — distanciamento mínimo 50 m dos paredões (boias); coletes obrigatórios; interdição imediata sob alerta meteorológico.',
    plannerInstruction: 'geotechnicalCanyonSafetyProtocol ativo — apenas embarcações credenciadas DelFurnas.',
    whatsappBotNote: 'Veto automático chuva forte/raio.',
    affectedTourIds: ['OP-09'],
  },
  {
    lockId: 'LOCK-OP-02',
    title: "Trava de Segurança Cabeça-d'Água (OP-10 e OP-08)",
    scheduleRule: 'Chuva > 30 mm em 24 h nas cabeceiras dispara bloqueio automático às 19h00.',
    plannerInstruction: 'Chavear para OP-11 (Canastra) ou roteiros cobertos (OP-05).',
    affectedTourIds: ['OP-08', 'OP-10'],
  },
  {
    lockId: 'LOCK-OP-03',
    title: 'Apagão Cultural de Segundas-Feiras (IPHAN)',
    scheduleRule: 'Igrejas barrocas, Museu da Inconfidência e Casa dos Contos fecham às segundas.',
    plannerInstruction: 'Bloquear OP-01/OP-06 às segundas — alocar OP-02 ou OP-04.',
    blockedWeekdays: [1],
    affectedTourIds: ['OP-01', 'OP-06'],
  },
  {
    lockId: 'LOCK-OP-04',
    title: 'Instituto Inhotim (OP-03) fechado seg/ter',
    scheduleRule: 'Abre qua–dom; entrada gratuita às quartas — reserva antecipada do ingresso.',
    plannerInstruction: 'Nunca agendar OP-03 segunda/terça.',
    blockedWeekdays: [1, 2],
    affectedTourIds: ['OP-03'],
  },
  {
    lockId: 'LOCK-OP-05',
    title: 'Trem Maria Fumaça Tiradentes ↔ São João del-Rei (OP-07)',
    scheduleRule: 'Opera exclusivamente sex–dom e feriados; bilhetes esgotam ~15 dias em alta.',
    plannerInstruction: 'Confirmar bilhetes antes de fechar OP-07.',
    affectedTourIds: ['OP-07'],
  },
  {
    lockId: 'LOCK-OP-06',
    title: 'Regra de Drop-Off em Descida Obrigatória em Ouro Preto (OP-01)',
    scheduleRule: 'Desembarque no ponto alto (Santa Efigênia / Praça Tiradentes) — percurso em descida.',
    plannerInstruction: 'topDownDropOffRequired — poupar joelhos nas ladeiras de pedra sabão.',
    affectedTourIds: ['OP-01'],
  },
  {
    lockId: 'LOCK-OP-07',
    title: 'Separação Estrita dos 3 Sub-Polos Independentes',
    scheduleRule: 'Proibir bate-volta diurno OP↔Capitólio (330 km) ou Tiradentes↔Capitólio (250 km).',
    plannerInstruction: 'crossSubPoloDayTripForbidden — frotas POD independentes.',
    affectedTourIds: ['OP-01', 'OP-02', 'OP-06', 'OP-09', 'OP-10'],
  },
  {
    lockId: 'LOCK-OP-08',
    title: 'Restrições viárias Centro Histórico OP e Tiradentes',
    scheduleRule: 'Semana Santa, Corpus Christi, Carnaval e Festival de Gastronomia — bolsões periféricos.',
    plannerInstruction: 'Embarque fora do centro em megaeventos.',
    affectedTourIds: ['OP-01', 'OP-06'],
  },
  {
    lockId: 'LOCK-OP-09',
    title: 'Margem obrigatória Transfer OP-12 → CNF',
    scheduleRule: 'BR-040, BR-356 e MG-050 sinuosas — +45 min no Transfer aeroporto.',
    plannerInstruction: 'Planejar OP-12 com folga para voo internacional.',
    affectedTourIds: ['OP-12'],
  },
];

export const MINAS_GERAIS_CIRCUITO_MASTER_CONFIG = {
  cityId: 'ouro-preto-tiradentes-capitolio-mg',
  cityName: 'Ouro Preto, Tiradentes & Capitólio',
  stateCode: 'MG',
  metropolitanBelt: [
    'Ouro Preto & Lavras Novas (Sub-Polo 1)',
    'Mariana & Congonhas',
    'Brumadinho (Instituto Inhotim)',
    'Tiradentes, Bichinho & São João del-Rei (Sub-Polo 2)',
    'Capitólio, Escarpas do Lago & São João Batista do Glória (Sub-Polo 3)',
    'São Roque de Minas (Serra da Canastra)',
    'Belo Horizonte / Confins CNF (Hub Aéreo)',
  ],
  anchorPageUrl: '/pergunte-ao-especialista/guia-em-ouro-preto-tiradentes-e-capitolio',
  scarcityPhaseOverride: 'ESCASSEZ_EXTREMA',
  fridayIsPrePeakWeekend: true,
  geotechnicalCanyonSafetyProtocol: true,
  topDownDropOffRequired: true,
  cadasturStats: {
    totalRegisteredGuides: 112,
    eliteDiamondGoldGuides: 58,
    monthlyGoogleSearchesAvg: 61380,
    monthlyGoogleSearchesPeak: 113550,
  },
  safetyAndLogisticsReference: {
    marineAuthorityFurnas: 'Delegacia Fluvial de Furnas — DelFurnas (Marinha do Brasil) & CBMMG',
    canyonWallMinDistanceMeters: 50,
    flashFloodRain24hThresholdMm: 30,
    interSubPoloDistancesKm: {
      ouroPretoToTiradentes: 155,
      tiradentesToCapitolio: 250,
      ouroPretoToCapitolio: 330,
    },
    crossSubPoloDayTripForbidden: true,
  },
  decoyBundleBenchmark4Days: {
    tourIdsIncluded: ['OP-01', 'OP-02', 'OP-03', 'OP-04'],
    baseNetSumBRL: 1320.0,
    traditionalAgencySumBRL: 2390.0,
    standaloneAvulsoSumBRL: 1980.0,
    comboPartialSumBRL: 1704.0,
    vipPassportPortalSumBRL: 1610.4,
    vipPassportBioSumBRL: 1576.4,
    fourthTourMarginalCostPortalBRL: 140.4,
    fourthTourMarginalCostBioBRL: 106.4,
  },
  climatologicalNormals60YearsINMET: [
${climateTs}
  ] as MonthlyClimateNorm[],
  hotelPickupPods: [
    {
      podId: 'POD-OP-01',
      zoneName: 'Ouro Preto (Centro Histórico, Pilar, Antônio Dias & Lavras Novas)',
      neighborhoods: ['Centro Histórico', 'Pilar', 'Antônio Dias', 'Lavras Novas'],
      touristSharePct: 42.0,
      morningPickupWindow: '08:00 - 08:30',
      travelTimeMinutesToOuroPreto: 0,
      travelTimeMinutesToTiradentes: 150,
      travelTimeMinutesToCapitolio: 300,
      operationalNote:
        'Frota local independente; centro com ruas estreitas de pedra e bloqueios em feriados religiosos.',
    },
    {
      podId: 'POD-OP-02',
      zoneName: 'Tiradentes, Bichinho & São João del-Rei (Sub-Polo Campo das Vertentes)',
      neighborhoods: ['Tiradentes', 'Bichinho', 'São João del-Rei'],
      touristSharePct: 28.0,
      morningPickupWindow: '08:15 - 08:45',
      travelTimeMinutesToOuroPreto: 150,
      travelTimeMinutesToTiradentes: 0,
      travelTimeMinutesToCapitolio: 225,
      operationalNote: 'Frota local independente; atenção dias Maria Fumaça (sex–dom).',
    },
    {
      podId: 'POD-OP-03',
      zoneName: 'Capitólio, Escarpas do Lago & Ponte do Turvo (Sub-Polo Lago de Furnas)',
      neighborhoods: ['Capitólio', 'Escarpas do Lago', 'Ponte do Turvo'],
      touristSharePct: 22.0,
      morningPickupWindow: '07:45 - 08:15',
      travelTimeMinutesToOuroPreto: 300,
      travelTimeMinutesToTiradentes: 225,
      travelTimeMinutesToCapitolio: 0,
      operationalNote: 'Frota independente de lanchas credenciadas DelFurnas e veículos 4x4.',
    },
    {
      podId: 'POD-OP-04',
      zoneName: 'Belo Horizonte (Savassi/Lourdes) & Brumadinho (Hub Base p/ Inhotim e Bate-Voltas)',
      neighborhoods: ['Savassi', 'Lourdes', 'Brumadinho', 'Confins'],
      touristSharePct: 8.0,
      morningPickupWindow: '07:15 - 07:45',
      travelTimeMinutesToOuroPreto: 95,
      travelTimeMinutesToTiradentes: 195,
      travelTimeMinutesToCapitolio: 250,
      operationalNote: 'Hub aéreo CNF e base para Inhotim sem cruzar sub-polos distantes.',
    },
  ] as HotelPickupPod[],
  microSurgeCombinedCeiling: MICRO_SURGE_COMBINED_CEILING,
  microSurgeFormula: 'multiplicadorFinal = Math.min(1.45, seasonalMultiplier * surgeMultiplier)',
  microSurgeEvents: MICRO_SURGE_EVENTS_OP,
  mandatoryClosuresAndLocks: TRAVAS_FECHAMENTO_OP,
  seoArchitecture10Layers: SEO_ARCHITECTURE_10_LAYERS_OP as SeoArchitectureLayer[],
  toursCatalog: [
${tours.map(tourBlock).join(',\n')}
  ] as TourCatalogItem[],
} as const;
`;

const target = path.join(process.cwd(), 'src/data/cities/ouro-preto-tiradentes-capitolio-mg.seed.ts');
fs.writeFileSync(target, file, 'utf8');
console.log('Wrote', target);