import type {
  CityMasterConfigBase,
  HotelPickupPod,
  MandatoryClosureLock,
  MicroSurgeEvent,
  TideDependencyType,
  TourCatalogItem,
} from '@/data/cities/types';
import {
  arredondarCentavos,
  calcularMultiplicadorEfetivo,
  classificarDegrau,
  formatarMoedaBRL,
  obterClimaDoMes,
  precoUnitarioTurista,
  type PricingChannel,
  type PricingDegrau,
} from '@/lib/pricing-engine';
import { montarViajometro } from '@/lib/biome-adapter';

export type PerfilAtivo =
  | 'TODOS'
  | 'CASAL'
  | 'FAMILIA'
  | 'IDOSO_CADEIRANTE'
  | 'GESTANTE'
  | 'AVENTURA'
  | 'DIA_CHUVA';

export const ROTULOS_PERFIL: Record<PerfilAtivo, string> = {
  TODOS: 'Todos',
  CASAL: 'Casal Romântico',
  FAMILIA: 'Família c/ Bebê',
  IDOSO_CADEIRANTE: 'Idosos & Cadeirante',
  GESTANTE: 'Gestante',
  AVENTURA: 'Aventura',
  DIA_CHUVA: 'À Prova de Chuva',
};

const CHAVE_PERFIL: Record<
  Exclude<PerfilAtivo, 'TODOS' | 'DIA_CHUVA'>,
  keyof TourCatalogItem['profileAndAccessibility']['scores0to5']
> = {
  CASAL: 'coupleRomantic',
  FAMILIA: 'familyWithBabiesKids',
  IDOSO_CADEIRANTE: 'seniorsReducedMobility',
  GESTANTE: 'familyWithBabiesKids',
  AVENTURA: 'adventureAdrenaline',
};

const DEPENDENCIA_CLIMATICA_LEGIVEL: Partial<Record<TideDependencyType, string>> = {
  EXIGE_MARE_BAIXA_04: 'Ideal com maré baixa (até 0,4 m)',
  EXIGE_MARE_EXTREMA_03: 'Exige maré bem baixa (até 0,3 m)',
  PREFERENCIA_BAIXA: 'Melhor aproveitamento na maré baixa',
  PREFERENCIA_BAIXA_05: 'Melhor aproveitamento com maré até 0,5 m',
  QUALQUER_MARE: 'Acontece em qualquer maré',
  IDEAL_MARE_ALTA_CHUVA: 'Ótima opção em maré alta ou chuva',
  IDEAL_CHUVA_COSTEIRA: 'Excelente opção mesmo com chuva',
  EXIGE_MAR_CALMO: 'Depende de mar calmo na saída',
  QUALQUER_CLIMA: 'Acontece em qualquer clima',
  OPERACAO_24H: 'Disponível o dia todo',
  IDEAL_FIM_TARDE: 'Ideal no fim da tarde',
  IDEAL_SEGUNDA_TARDE: 'Ótima opção para segunda-feira à tarde',
  PREFERENCIA_SEM_CHUVA: 'Melhor com tempo firme',
  PREFERENCIA_TEMPO_ABERTO: 'Melhor com céu aberto',
  VETADO_CHUVA_FORTE: 'Reagendado em caso de chuva forte',
  VETADO_TEMPORAL_FORTE: 'Reagendado em caso de temporal',
  DELFURNAS_CHUVA_VETO: 'Depende de clima seco no lago',
  IDEAL_CHUVA_NEBLINA: 'Funciona muito bem com chuva ou neblina',
  FECHADO_SEGUNDAS_IPHAN: 'Museus fecham às segundas-feiras',
};

export function descreverDependenciaClimatica(tipo: TideDependencyType): string {
  return DEPENDENCIA_CLIMATICA_LEGIVEL[tipo] ?? 'Horário ajustado pelo guia conforme o clima';
}

/**
 * Pontuação de adequação (0 a 5) para cada perfil do turista.
 * No filtro Gestante, passeios com alerta de vibração (buggy/4x4) são rebaixados
 * automaticamente para destacar opções seguras primeiro.
 */
export function pontuacaoPerfil(tour: TourCatalogItem, perfil: PerfilAtivo): number {
  if (perfil === 'TODOS') return 5;
  if (perfil === 'GESTANTE') {
    const flags = tour.profileAndAccessibility.accessibilityFlags;
    if (flags.pregnancyVibrationAlert) {
      return flags.closedCarAlternativeAvailable ? 2 : 1;
    }
    const base = tour.profileAndAccessibility.scores0to5.familyWithBabiesKids;
    return flags.requiresBoatLadder ? Math.min(base, 3) : base;
  }
  if (perfil === 'DIA_CHUVA') {
    const tags = tour.tideDependency;
    if (
      tags === 'QUALQUER_CLIMA' ||
      tags === 'IDEAL_MARE_ALTA_CHUVA' ||
      tags === 'IDEAL_CHUVA_COSTEIRA' ||
      tags === 'IDEAL_CHUVA_NEBLINA' ||
      tags === 'OPERACAO_24H'
    ) {
      return 5;
    }
    if (tags === 'QUALQUER_MARE') return 4;
    if (tour.planBAlternativeTourId) return 3;
    if (tags.includes('VETADO') || tags.includes('CHUVA')) return 1;
    return 2;
  }
  return tour.profileAndAccessibility.scores0to5[CHAVE_PERFIL[perfil]];
}

export function ordenarToursPorPerfil(tours: TourCatalogItem[], perfil: PerfilAtivo): TourCatalogItem[] {
  return [...tours].sort((a, b) => pontuacaoPerfil(b, perfil) - pontuacaoPerfil(a, perfil));
}

export function precoExibicaoTour(opcoes: {
  city: CityMasterConfigBase;
  tour: TourCatalogItem;
  selectedMonth: number;
  selectedTourIds: string[];
  channel: PricingChannel;
  indiceNoRoteiro: number;
}): { pago: number; avulso: number; riscarAvulso: boolean } {
  const mult = calcularMultiplicadorEfetivo(opcoes.city, opcoes.selectedMonth);
  const degrau = classificarDegrau(opcoes.selectedTourIds.length);
  const incluso = opcoes.selectedTourIds.includes(opcoes.tour.id);
  const degrauAtivo: PricingDegrau = incluso ? degrau : 1;
  const pago = arredondarCentavos(
    precoUnitarioTurista(opcoes.tour, degrauAtivo, opcoes.channel, opcoes.indiceNoRoteiro) * mult,
  );
  const avulso = arredondarCentavos(opcoes.tour.pricingCoupleBRL.standaloneAvulsoPrice * mult);
  return { pago, avulso, riscarAvulso: incluso && degrau >= 2 && avulso > pago };
}

export function selecionarLocksCriticos(locks: MandatoryClosureLock[], limite = 3): MandatoryClosureLock[] {
  return locks.slice(0, limite);
}

export function rotuloTemporada(tier: 'ALTA' | 'MEDIA' | 'BAIXA', multiplier: number): string {
  if (tier === 'ALTA') return `Alta (+${Math.round((multiplier - 1) * 100)}%)`;
  if (tier === 'BAIXA') return `Baixa (−${Math.round((1 - multiplier) * 100)}%)`;
  return 'Média (Base)';
}

/**
 * Filtra eventos de alta procura que incidem no mês selecionado sem falsos positivos
 * (ex.: evitar que o dígito "1" de janeiro case com "12/10" ou "31/12").
 */
export function filtrarEventosPicoNoMes(city: CityMasterConfigBase, selectedMonth: number): MicroSurgeEvent[] {
  const mesNorm = obterClimaDoMes(city, selectedMonth);
  const nomeMes = mesNorm.monthName.toLowerCase();
  const abrevMes = nomeMes.slice(0, 3);
  const padMes = String(selectedMonth).padStart(2, '0');
  const regexData = new RegExp(`\\/${padMes}(?:\\b|\\D)`);

  return city.microSurgeEvents.filter((evento) => {
    const texto = `${evento.name} ${evento.periodRule}`.toLowerCase();
    if (regexData.test(texto)) return true;
    if (texto.includes(nomeMes)) return true;
    if (new RegExp(`\\b${abrevMes}\\b`).test(texto)) return true;
    if (selectedMonth === 2 && texto.includes('carnaval')) return true;
    if ((selectedMonth === 3 || selectedMonth === 4) && texto.includes('semana santa')) return true;
    if (selectedMonth === 6 && texto.includes('são joão')) return true;
    if (selectedMonth === 12 && texto.includes('réveillon')) return true;
    return false;
  });
}

/** Rótulos legíveis para os tempos de deslocamento dinâmicos dos Pods (todas as 17 cidades). */
const ROTULOS_DESTINO_POD: Record<string, string> = {
  travelTimeMinutesToConde: 'Conde (Litoral Sul)',
  travelTimeMinutesToCabedelo: 'Cabedelo (Litoral Norte)',
  travelTimeMinutesToVila: 'Vila / Piscinas',
  travelTimeMinutesToCarneiros: 'Praia dos Carneiros',
  travelTimeMinutesToCentro: 'Centro',
  travelTimeMinutesToOlinda: 'Olinda',
  travelTimeMinutesToGenipabu: 'Genipabu',
  travelTimeMinutesToPipa: 'Pipa',
  travelTimeMinutesToGunga: 'Praia do Gunga',
  travelTimeMinutesToMilagres: 'São Miguel dos Milagres',
  travelTimeMinutesToJaparatinga: 'Japaratinga',
  travelTimeMinutesToPelourinho: 'Pelourinho',
  travelTimeMinutesToPraiaDoForte: 'Praia do Forte',
  travelTimeMinutesToTrancoso: 'Trancoso',
  travelTimeMinutesToEspelho: 'Praia do Espelho',
  travelTimeMinutesToCumbuco: 'Cumbuco',
  travelTimeMinutesToCanoaQuebrada: 'Canoa Quebrada',
  travelTimeMinutesToParaiso: 'Lagoa do Paraíso',
  travelTimeMinutesToTatajuba: 'Tatajuba',
  travelTimeMinutesToCais: 'Cais de Embarque',
  travelTimeMinutesToPontal: 'Pontal do Atalaia',
  travelTimeMinutesToPier: 'Píer de Embarque',
  travelTimeMinutesToGeriba: 'Geribá',
  travelTimeMinutesToCanal: 'Canal do Itajuru',
  travelTimeMinutesToPero: 'Praia do Peró',
  travelTimeMinutesToCaisParaty: 'Cais de Paraty',
  travelTimeMinutesToAbraao: 'Vila do Abraão',
  travelTimeMinutesToCanela: 'Canela',
  travelTimeMinutesToBentoCanyons: 'Bento / Cânions',
  travelTimeMinutesToCataratasBR: 'Cataratas (BR)',
  travelTimeMinutesToFriendshipBridge: 'Ponte da Amizade',
  travelTimeMinutesToOuroPreto: 'Ouro Preto',
  travelTimeMinutesToTiradentes: 'Tiradentes',
  travelTimeMinutesToCapitolio: 'Capitólio',
};

/** Extrai dinamicamente os tempos de deslocamento de qualquer bairro/Pod da cidade. */
export function extrairTemposDeslocamentoPod(pod: HotelPickupPod): { destino: string; minutos: number }[] {
  const saida: { destino: string; minutos: number }[] = [];
  for (const [chave, valor] of Object.entries(pod)) {
    if (!chave.startsWith('travelTimeMinutesTo') || typeof valor !== 'number') continue;
    const destino =
      ROTULOS_DESTINO_POD[chave] ??
      chave
        .replace('travelTimeMinutesTo', '')
        .replace(/([A-Z])/g, ' $1')
        .trim();
    saida.push({ destino, minutos: valor });
  }
  return saida;
}

/**
 * Remove códigos técnicos internos (ex.: "JP-08", "LOCK-02") de textos exibidos ao turista,
 * mantendo a linguagem 100% humana conforme docs/CONTEXTO_PROJETO.md.
 */
export function limparSiglasInternasParaTurista(texto: string): string {
  return texto
    .replace(/\b(?:LOCK|POD|MS)-[A-Z0-9-]+\b/g, '')
    .replace(/\(\s*(?:[A-Z]{2,3}-\d{2}(?:\s*[,/]\s*)?)+\s*\)/g, '')
    .replace(/\bdo\s+[A-Z]{2,3}-\d{2}\b/gi, 'deste passeio')
    .replace(/\bno\s+[A-Z]{2,3}-\d{2}\b/gi, 'neste passeio')
    .replace(/\b[A-Z]{2,3}-\d{2}\b/g, 'o roteiro')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:])/g, '$1')
    .trim();
}

/**
 * Gera perguntas e respostas úteis, naturais e 100% agnósticas a partir dos dados da cidade.
 * Sincronizado automaticamente com o JSON-LD (FAQPage) em src/lib/seo-jsonld.ts.
 */
export function extrairPerguntasFaq(city: CityMasterConfigBase, limite = 8): { pergunta: string; resposta: string }[] {
  const viajo = montarViajometro(city, 9);
  const melhorClimaMes = obterClimaDoMes(city, viajo.atalhoMelhorClima);
  const custoBeneficioMes = obterClimaDoMes(city, viajo.atalhoMelhorCustoBeneficio);
  const menorTarifaMes = obterClimaDoMes(city, viajo.atalhoMenorTarifa);
  const bundle = city.decoyBundleBenchmark4Days;
  const economiaVsAgencia = arredondarCentavos(bundle.traditionalAgencySumBRL - bundle.vipPassportPortalSumBRL);
  const diferencaBio = arredondarCentavos(bundle.vipPassportPortalSumBRL - bundle.vipPassportBioSumBRL);
  const principaisBairros = city.hotelPickupPods.slice(0, 3).map((p) => p.zoneName).join(', ');
  const totalAcessibilidadeTotal = city.toursCatalog.filter(
    (t) => t.profileAndAccessibility.accessibilityFlags.wheelchairCompatibility === 'TOTAL',
  ).length;
  const totalAlternativaCarro = city.toursCatalog.filter(
    (t) => t.profileAndAccessibility.accessibilityFlags.pregnancyVibrationAlert && t.profileAndAccessibility.accessibilityFlags.closedCarAlternativeAvailable,
  ).length;
  const primeiraTrava = city.mandatoryClosuresAndLocks[0];

  const perguntasBase: { pergunta: string; resposta: string }[] = [
    {
      pergunta: `Qual é a melhor época do ano para viajar para ${city.cityName}?`,
      resposta: `Pelo histórico de 60 anos do INMET no nosso Viajômetro, ${melhorClimaMes.monthName} entrega o melhor índice de clima (${viajo.todosMeses.find((m) => m.month === melhorClimaMes.month)?.primaryConditionPct ?? melhorClimaMes.clearWaterProbabilityPct}% em ${viajo.primaryConditionLabel.toLowerCase()}). Para equilibrar sol e preço, ${custoBeneficioMes.monthName} é destaque em custo-benefício; já ${menorTarifaMes.monthName} traz a tarifa mais baixa com proteção do Escudo Climático.`,
    },
    {
      pergunta: `Como funciona o Passaporte VIP de 4 dias em ${city.cityName}?`,
      resposta: `Você tem duplo desconto progressivo: 1 passeio sai no valor avulso, de 2 a 3 passeios libera o desconto de Combo e, a partir do 4º passeio, o Passaporte VIP destrava o menor preço. Na média temporada, o pacote de 4 dias para casal sai por ${formatarMoedaBRL(bundle.vipPassportPortalSumBRL)} no Portal — economia de ${formatarMoedaBRL(economiaVsAgencia)} frente à referência de agências tradicionais (${formatarMoedaBRL(bundle.traditionalAgencySumBRL)}).`,
    },
    {
      pergunta: `E se chover ou o tempo mudar durante minha viagem a ${city.cityName}?`,
      resposta: `Você conta com o Escudo Climático: às 19h da véspera, o guia avalia as condições reais de clima e operação e, se necessário, ativa a troca automática para o Plano B equivalente do seu roteiro — sem dor de cabeça e sem perder o dia de férias.`,
    },
    {
      pergunta: `Qual a vantagem de fechar pelo Link da Bio do guia em vez do Portal?`,
      resposta: `O guia recebe 100% do valor líquido dele nos dois canais. No Portal, a plataforma aplica +22% sobre todos os dias; já pelo Link da Bio do guia, o 1º dia tem taxa reduzida de +12%. No pacote de 4 dias em ${city.cityName}, isso reduz o total para ${formatarMoedaBRL(bundle.vipPassportBioSumBRL)} (economia extra de ${formatarMoedaBRL(diferencaBio)}).`,
    },
    {
      pergunta: `Quais são os melhores bairros para se hospedar e embarcar em ${city.cityName}?`,
      resposta: `Nossos guias realizam embarque organizado nos principais polos hoteleiros de ${city.cityName}: ${principaisBairros}. No bloco "Onde Ficar" acima, você confere a janela média de embarque matinal e o tempo estimado até os passeios a partir do seu bairro.`,
    },
    {
      pergunta: `Os passeios em ${city.cityName} são seguros para gestantes, idosos ou cadeirantes?`,
      resposta: `Sim. No catálogo acima, basta tocar no filtro do seu perfil para ver a adequação de cada passeio. ${totalAcessibilidadeTotal > 0 ? `Temos ${totalAcessibilidadeTotal} opções com selo de Acessibilidade Total.` : 'Sinalizamos claramente cada nível de apoio e embarque.'} ${totalAlternativaCarro > 0 ? `Para gestantes, bloqueamos automaticamente veículos com vibração forte (como buggy/4×4) e sinalizamos as ${totalAlternativaCarro} rotas com alternativa em carro fechado climatizado.` : 'Nossos guias adaptam ritmo, paradas e veículo ao seu conforto.'}`,
    },
    {
      pergunta: `Os guias em ${city.cityName} são credenciados e existe proteção contra furos?`,
      resposta: `Sim. Trabalhamos exclusivamente com guias cadastrados no Cadastur (Ministério do Turismo) — base de ${city.cadasturStats.totalRegisteredGuides.toLocaleString('pt-BR')} profissionais mapeados em ${city.cityName}. Além disso, há confirmação na véspera e protocolo de substituição rápida sem alterar o seu roteiro nem o preço combinado.`,
    },
    {
      pergunta: `Quais cuidados locais preciso saber antes de ir para ${city.cityName}?`,
      resposta: primeiraTrava
        ? `Nosso time monitora regras locais que pegam muitos viajantes de surpresa — por exemplo: ${primeiraTrava.title} (${primeiraTrava.scheduleRule}). Todos os ${city.mandatoryClosuresAndLocks.length} cuidados locais já entram na organização do seu roteiro e, mesmo em feriados de pico, nossa tarifa respeita o teto justo de 1,45×.`
        : `Nossos especialistas organizam horários de saída, marés e deslocamentos com antecedência e respeitam o teto tarifário justo de 1,45× mesmo em feriados de alta procura.`,
    },
  ];

  return perguntasBase.slice(0, limite);
}

export function coletarPhotoSpots(city: CityMasterConfigBase) {
  return city.toursCatalog.flatMap((t) =>
    t.photoSpots.map((p) => ({ ...p, tourShortTitle: t.shortTitle, tourId: t.id })),
  );
}

export function mesAtualCivil(): number {
  return new Date().getMonth() + 1;
}

/** Ano civil sugerido para o mês escolhido (se o mês já passou no ano corrente, próximo ano). */
export function resolverAnoViagem(mes: number): number {
  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  if (mes < hoje.getMonth() + 1) return anoAtual + 1;
  return anoAtual;
}

export function limitesDoMesViagem(mes: number): { minIso: string; maxIso: string; year: number } {
  const year = resolverAnoViagem(mes);
  const ultimoDia = new Date(year, mes, 0).getDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    year,
    minIso: `${year}-${pad(mes)}-01`,
    maxIso: `${year}-${pad(mes)}-${pad(ultimoDia)}`,
  };
}

export function sugerirDiaInicialDoMes(mes: number): number {
  const year = resolverAnoViagem(mes);
  const hoje = new Date();
  const mesAtual = hoje.getMonth() + 1;
  if (mes !== mesAtual || year !== hoje.getFullYear()) return 1;
  const amanha = hoje.getDate() + 1;
  const ultimoDia = new Date(year, mes, 0).getDate();
  return Math.min(Math.max(amanha, 1), ultimoDia);
}

function isoDoDia(ano: number, mes: number, dia: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${ano}-${pad(mes)}-${pad(dia)}`;
}

/** Datas consecutivas no mês do Viajômetro para N passeios. */
export function gerarDatasSequenciaisParaRoteiro(mes: number, quantidade: number, diaInicio?: number): string[] {
  const { year } = limitesDoMesViagem(mes);
  const inicio = diaInicio ?? sugerirDiaInicialDoMes(mes);
  const ultimoDia = new Date(year, mes, 0).getDate();
  const saida: string[] = [];
  let d = Math.min(Math.max(1, inicio), ultimoDia);
  for (let i = 0; i < quantidade; i++) {
    saida.push(isoDoDia(year, mes, d));
    if (d < ultimoDia) d += 1;
  }
  return saida;
}

export function mesIsoEstaNoMesPlanejado(iso: string, mesPlanejado: number): boolean {
  const partes = iso.split('-');
  if (partes.length !== 3) return false;
  const mes = Number(partes[1]);
  const ano = Number(partes[0]);
  return mes === mesPlanejado && ano === resolverAnoViagem(mesPlanejado);
}

export function sincronizarDatasRoteiro(
  tourIds: readonly string[],
  mes: number,
  anteriores: Record<string, string>,
): Record<string, string> {
  const sequencia = gerarDatasSequenciaisParaRoteiro(mes, tourIds.length);
  const proximo: Record<string, string> = {};
  tourIds.forEach((id, i) => {
    const guardada = anteriores[id];
    proximo[id] =
      guardada && mesIsoEstaNoMesPlanejado(guardada, mes)
        ? guardada
        : (sequencia[i] ?? sequencia[sequencia.length - 1] ?? '');
  });
  return proximo;
}

export function formatarDataPasseioLegivel(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return 'Data a definir';
  const data = new Date(y, m - 1, d);
  const txt = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).format(data);
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

export type HeroGaleriaSlide = {
  src: string;
  alt: string;
  legenda: string;
  tag: string;
};

/**
 * Galeria dinâmica do Hero por cidade (100% agnóstica — cada cidade define suas fotos
 * editoriais e legendas; fallback automático para as demais praças da Onda 1).
 */
export function obterGaleriaHeroCidade(cityId: string, cityName?: string): HeroGaleriaSlide[] {
  const galeriasPorCidade: Record<string, HeroGaleriaSlide[]> = {
    'joao-pessoa-pb': [
      {
        src: '/imagens/hero-jp/hero-jp-1-coqueirinho.jpg',
        alt: 'Enseada de falésias coloridas, coqueiral e mar turquesa na Praia de Coqueirinho em João Pessoa',
        legenda: 'Falésias coloridas, coqueiros e mar cristalino no Litoral Sul',
        tag: 'Praia de Coqueirinho',
      },
      {
        src: '/imagens/hero-jp/hero-jp-2-piscinas.jpg',
        alt: 'Piscinas naturais cristalinas na maré baixa com corais e catamarã em João Pessoa',
        legenda: 'Piscinas naturais agendadas na janela exata da maré baixa',
        tag: 'Piscinas Naturais',
      },
      {
        src: '/imagens/hero-jp/hero-jp-3-buggy.jpg',
        alt: 'Buggy privativo em mirante panorâmico sobre falésias com vista para o mar turquesa',
        legenda: 'Passeios privativos no seu ritmo, sem pressa e sem lotação',
        tag: 'Buggy Privativo',
      },
      {
        src: '/imagens/hero-jp/hero-jp-4-jacare.jpg',
        alt: 'Pôr do sol dourado e coral refletido nas águas calmas com catamarã em João Pessoa',
        legenda: 'Fim de tarde dourado com embarque organizado pelo seu guia',
        tag: 'Pôr do Sol no Jacaré',
      },
    ],
  };

  if (galeriasPorCidade[cityId]) {
    return galeriasPorCidade[cityId];
  }

  const principal = obterImagemHeroCidade(cityId, cityName);
  return [
    {
      ...principal,
      tag: cityName ?? 'Destino',
    },
  ];
}

/** Foto editorial do herói por praça (preparada para todas as 17 cidades da Onda 1). */
export function obterImagemHeroCidade(cityId: string, cityName?: string): { src: string; alt: string; legenda: string } {
  const mapa: Record<string, { src: string; alt: string; legenda: string }> = {
    'joao-pessoa-pb': {
      src: '/imagens/ancora-jp/coqueirinho.jpg',
      alt: 'Paisagem costeira com falésias e coqueiros em João Pessoa',
      legenda: 'Mar claro, coqueiros e roteiro privativo sob medida',
    },
    'porto-de-galinhas-pe': {
      src: '/imagens/polos/porto-de-galinhas.jpg',
      alt: 'Piscinas naturais de Porto de Galinhas',
      legenda: 'Recifes de coral e maré planejada com especialista',
    },
    'recife-olinda-pe': {
      src: '/imagens/polos/recife-olinda.jpg',
      alt: 'Vista histórica de Recife e Olinda',
      legenda: 'História viva, mar e logística privativa',
    },
    'natal-pipa-rn': {
      src: '/imagens/polos/natal-pipa.jpg',
      alt: 'Falésias e praias de Natal e Pipa',
      legenda: 'Dunas, falésias e passeios com guia local',
    },
    'maceio-al': {
      src: '/imagens/polos/maceio-litoral.jpg',
      alt: 'Litoral azul-turquesa de Maceió',
      legenda: 'Águas cristalinas e embarque no seu ritmo',
    },
    'maragogi-al': {
      src: '/imagens/polos/maragogi-japaratinga.jpg',
      alt: 'Piscinas naturais de Maragogi',
      legenda: 'Galés na maré exata e atendimento privativo',
    },
    'salvador-ba': {
      src: '/imagens/polos/salvador-litoral.jpg',
      alt: 'Centro histórico e litoral de Salvador',
      legenda: 'Cultura, baía e litoral com guia credenciado',
    },
    'porto-seguro-ba': {
      src: '/imagens/polos/porto-seguro-trancoso.jpg',
      alt: 'Costa do Descobrimento em Porto Seguro e Trancoso',
      legenda: 'Falésias, praias e conforto porta a porta',
    },
    'fortaleza-ce': {
      src: '/imagens/polos/fortaleza-jeri.jpg',
      alt: 'Litoral ensolarado do Ceará',
      legenda: 'Vento favorável, praias e roteiro sob medida',
    },
    'jericoacoara-ce': {
      src: '/imagens/polos/fortaleza-jeri.jpg',
      alt: 'Dunas e lagoas de Jericoacoara',
      legenda: 'Lagoas, 4×4 e pôr do sol sem correria',
    },
    'arraial-do-cabo-rj': {
      src: '/imagens/polos/arraial-do-cabo.jpg',
      alt: 'Mar cristalino de Arraial do Cabo',
      legenda: 'Navegação segura e vistas inesquecíveis',
    },
    'buzios-rj': {
      src: '/imagens/polos/buzios.jpg',
      alt: 'Enseadas de Búzios',
      legenda: 'Enseadas abrigadas e experiência boutique',
    },
    'cabo-frio-rj': {
      src: '/imagens/polos/cabo-frio.jpg',
      alt: 'Praias e canal de Cabo Frio',
      legenda: 'Mar azul, areia clara e plano B protegido',
    },
    'paraty-ilha-grande-rj': {
      src: '/imagens/polos/paraty-angra.jpg',
      alt: 'Baía de Paraty e Ilha Grande',
      legenda: 'Mata Atlântica, baía calma e roteiro exclusivo',
    },
    'gramado-canela-rs': {
      src: '/imagens/polos/gramado-canela.jpg',
      alt: 'Serra Gaúcha em Gramado e Canela',
      legenda: 'Serra, cânions e zero parada comissionada',
    },
    'foz-do-iguacu-pr': {
      src: '/imagens/polos/foz-do-iguacu.jpg',
      alt: 'Cataratas do Iguaçu',
      legenda: 'Fronteira organizada e travessia sem filas',
    },
    'ouro-preto-tiradentes-capitolio-mg': {
      src: '/imagens/polos/rota-do-ouro.jpg',
      alt: 'Cidades históricas e cânions de Minas Gerais',
      legenda: 'História, gastronomia e natureza com especialista',
    },
  };
  return (
    mapa[cityId] ?? {
      src: '/imagens/hero-praia.jpg',
      alt: cityName ? `Paisagem turística de ${cityName}` : 'Destino turístico no Brasil',
      legenda: 'Roteiro privativo com guia credenciado Cadastur',
    }
  );
}

export function selecoesIniciais(city: CityMasterConfigBase) {
  return {
    tourIds: [...city.decoyBundleBenchmark4Days.tourIdsIncluded].slice(0, 3),
    podId: city.hotelPickupPods[0]?.podId ?? '',
    month: mesAtualCivil(),
  };
}

export { obterClimaDoMes, arredondarCentavos };
