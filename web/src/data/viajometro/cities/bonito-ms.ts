import type { ViajometroLiteConfig } from "../types";
import { getCityPhotoAsset } from "../city-photos";

const SOURCE_NOTE =
  "Baseado nas normais climatológicas históricas do INMET (Mato Grosso do Sul / Serra da Bodoquena) e comportamento sazonal das águas calcárias.";

const BONITO_PHOTO = getCityPhotoAsset("bonito-ms", "Bonito");

export const bonitoConfig: ViajometroLiteConfig = {
  kind: "LITE",
  slug: "bonito-ms",
  name: "Bonito",
  state: "MS",
  stateName: "Mato Grosso do Sul",
  region: "Centro-Oeste",
  biome: "ecoturismo",
  biomeProfile: "ECOTOURISM",
  styleCategory: "natureza",
  tripTypes: ["natureza", "aventura"],
  styleTags: ["natureza", "aventura"],
  profileScores: {
    coupleRomantic: 4.8,
    familyWithBabiesKids: 4.4,
    seniorsReducedMobility: 3.3,
    adventureAdrenaline: 3.8,
    cultureHistoryGastro: 2.6,
    soloFriends: 3.7,
  },
  baseCostBRL: 1480,
  budgetTier: "conforto",
  heroImageUrl: BONITO_PHOTO.heroImageUrl,
  cardImageUrl: BONITO_PHOTO.cardImageUrl,
  imageAlt: BONITO_PHOTO.imageAlt,
  tagline: "Rios transparentes como aquário, grutas azuis e cachoeiras rodeadas de natureza viva!",
  overview:
    "Um verdadeiro paraíso de águas cristalinas! Em Bonito, os meses secos deixam os rios parecidos com um aquário natural, enquanto o verão entrega muito calor, mata verdinha e cachoeiras cheias — escolhendo a data certa, cada dia vira um cartão-postal.",
  idealTripLength: "5 a 7 dias",
  coordinates: {
    lat: -21.1261,
    lng: -56.4836,
  },
  monetizationMode: "AFFILIATE",
  climateReference: SOURCE_NOTE,
  weekdayClosures: [],
  months: [
    {
      month: 1,
      rating: "atencao",
      tempMinC: 22,
      tempMaxC: 33,
      rainfallMm: 220,
      rainyDays: 16,
      biomeConditionLabel: "Cachoeiras cheias · risco de rio turvo",
      biomeConditionDetail:
        "Chuvas fortes de verão podem turvar temporariamente rios maiores (Formoso e Prata) por 1 a 2 dias; nascentes curtas como Rio Sucuri seguem claras quase sempre.",
      season: "alta",
      crowd: "cheio",
      priceLevel: "elevado",
      summary:
        "Auge do verão sul-mato-grossense: mata super verde, calor intenso e cachoeiras volumosas, mas é também o período com maior chance de chuvas fortes e alteração na cor dos rios.",
      sourceNote: SOURCE_NOTE,
      alert: "Compre ingressos com flexibilidade e priorize nascentes mais resistentes à chuva.",
      climateShield: {
        savingsHint: "Na segunda quinzena de janeiro, a procura começa a baixar em relação ao Réveillon.",
        whyStillWorthIt: "O calor de 32°C torna os mergulhos nas cachoeiras deliciosos e a vegetação da Serra da Bodoquena está no ponto mais verde do ano.",
        weatherProofPlans: [
          "Flutuação em nascentes curtas (Rio Sucuri e Aquário Natural), que mantêm água clara mesmo após chuvas",
          "Gruta do Lago Azul e Gruta de São Miguel (acesso preservado em chuvas leves)",
          "Projeto Jiboia e passeios culturais/gastronômicos no centro de Bonito à noite",
        ],
      },
    },
    {
      month: 2,
      rating: "atencao",
      tempMinC: 22,
      tempMaxC: 32,
      rainfallMm: 195,
      rainyDays: 14,
      biomeConditionLabel: "Água variável · matas exuberantes",
      biomeConditionDetail:
        "Pancadas de verão ainda ocorrem com frequência; cachoeiras estão lindas, mas a visibilidade dos rios maiores depende das chuvas das últimas 24h.",
      season: "media",
      crowd: "moderado",
      priceLevel: "equilibrado",
      summary:
        "Ainda dentro da temporada chuvosa, com muito calor e fauna bem ativa. Fora do feriado de Carnaval, fica mais fácil conseguir vagas nos atrativos mais disputados.",
      sourceNote: SOURCE_NOTE,
      alert: "Acompanhe a condição dos rios com as agências locais na véspera da flutuação.",
      climateShield: {
        savingsHint: "Fora do Carnaval, pousadas voltam a tarifas intermediárias em pleno verão.",
        whyStillWorthIt: "Cachoeiras com volume espetacular (Estância Mimosa e Boca da Onça) e água na temperatura ideal sem necessidade de roupa de neoprene grossa em dias de sol.",
        weatherProofPlans: [
          "Nascente do Rio Sucuri e Barra do Sucuri (água quase sempre clara mesmo com chuva)",
          "Grutas calcárias (Gruta do Lago Azul e Catedral)",
          "Buraco das Araras no início da manhã (antes das pancadas de fim de tarde)",
        ],
      },
    },
    {
      month: 3,
      rating: "bom",
      tempMinC: 21,
      tempMaxC: 31,
      rainfallMm: 145,
      rainyDays: 11,
      biomeConditionLabel: "Rios estabilizando · ótimo volume",
      biomeConditionDetail:
        "As chuvas começam a espaçar, devolvendo transparência consistente às flutuações enquanto as cachoeiras ainda mantêm excelente vazão.",
      season: "baixa",
      crowd: "tranquilo",
      priceLevel: "economico",
      summary:
        "Excelente mês de transição: ainda quente para nadar à vontade, cachoeiras cheias, bem menos gente nos passeios e diárias mais acessíveis.",
      sourceNote: SOURCE_NOTE,
      alert: null,
      climateShield: {
        savingsHint: "Tarifas de baixa temporada com ótimo equilíbrio entre água clara e cachoeiras cheias.",
        whyStillWorthIt: "Você pega o melhor dos dois mundos: natureza verde de verão com chuvas já recuando.",
        weatherProofPlans: [
          "Gruta do Lago Azul pela manhã + flutuação no Rio Sucuri",
          "Circuito de cachoeiras da Serra da Bodoquena",
        ],
      },
    },
    {
      month: 4,
      rating: "ideal",
      tempMinC: 19,
      tempMaxC: 29,
      rainfallMm: 105,
      rainyDays: 8,
      biomeConditionLabel: "Rios cristalinos · cachoeiras cheias",
      biomeConditionDetail:
        "Combinação rara e disputada: rios calcários já super límpidos e cachoeiras ainda com ótimo volume herdado do verão.",
      season: "baixa",
      crowd: "moderado",
      priceLevel: "equilibrado",
      summary:
        "Um dos melhores meses do ano para conhecer Bonito! Calor agradável, pouca chuva, água transparente nas flutuações e cachoeiras ainda muito bonitas.",
      sourceNote: SOURCE_NOTE,
      alert: "Feriados de Páscoa e Tiradentes têm limite de vagas esgotado cedo — reserve com antecedência.",
    },
    {
      month: 5,
      rating: "ideal",
      tempMinC: 16,
      tempMaxC: 27,
      rainfallMm: 85,
      rainyDays: 7,
      biomeConditionLabel: "Transparência altíssima · clima seco",
      biomeConditionDetail:
        "Início da seca garante visibilidade de aquário no Rio da Prata, Sucuri e Nascente Azul quase 100% dos dias.",
      season: "baixa",
      crowd: "tranquilo",
      priceLevel: "economico",
      summary:
        "Clima excelente, preços de baixa temporada e trilhas secas. À noite já faz um fresquinho agradável, mas os dias continuam ensolarados e confortáveis.",
      sourceNote: SOURCE_NOTE,
      alert: null,
    },
    {
      month: 6,
      rating: "ideal",
      tempMinC: 14,
      tempMaxC: 26,
      rainfallMm: 60,
      rainyDays: 5,
      biomeConditionLabel: "Auge da nitidez · rios espelhados",
      biomeConditionDetail:
        "Chuva muito baixa mantém todos os rios cristalinos; a água das nascentes permanece constante por volta de 22°C a 24°C o ano inteiro.",
      season: "baixa",
      crowd: "tranquilo",
      priceLevel: "economico",
      summary:
        "Céu azul constante e máxima transparência subaquática. A roupa de neoprene fornecida nas flutuações garante conforto mesmo nas manhãs mais frescas.",
      sourceNote: SOURCE_NOTE,
      alert: "Traga um agasalho leve para o início da manhã e para jantar na cidade à noite.",
    },
    {
      month: 7,
      rating: "bom",
      tempMinC: 13,
      tempMaxC: 26,
      rainfallMm: 45,
      rainyDays: 4,
      biomeConditionLabel: "Água 100% clara · manhãs frias",
      biomeConditionDetail:
        "Um dos meses mais secos e cristalinos do ano, com visibilidade impecável nos rios; porém frentes frias podem derrubar a temperatura do ar cedo.",
      season: "alta",
      crowd: "cheio",
      priceLevel: "elevado",
      summary:
        "Visibilidade espetacular na água e quase zero chuva. Só não entra como 'Ideal' geral por causa das tarifas de férias escolares, filas de reserva e manhãs frias para sair da água.",
      sourceNote: SOURCE_NOTE,
      alert: "Reserve flutuações e Gruta do Lago Azul com semanas de antecedência em julho.",
    },
    {
      month: 8,
      rating: "ideal",
      tempMinC: 15,
      tempMaxC: 29,
      rainfallMm: 48,
      rainyDays: 4,
      biomeConditionLabel: "Mês seco · visibilidade máxima",
      biomeConditionDetail:
        "Rios extremamente límpidos e dias ensolarados; o calor volta a subir à tarde, deixando os banhos de rio ainda mais gostosos.",
      season: "baixa",
      crowd: "tranquilo",
      priceLevel: "economico",
      summary:
        "Fantástico para ecoturismo! Chuva quase inexistente, temperaturas diurnas subindo, excelente disponibilidade de vagas e custos de baixa temporada.",
      sourceNote: SOURCE_NOTE,
      alert: null,
    },
    {
      month: 9,
      rating: "ideal",
      tempMinC: 17,
      tempMaxC: 30,
      rainfallMm: 85,
      rainyDays: 7,
      biomeConditionLabel: "Rios muito claros · calor gostoso",
      biomeConditionDetail:
        "Mantém água cristalina com dias mais quentes, ideal para combinar flutuações, boia cross e observação de aves no Buraco das Araras.",
      season: "baixa",
      crowd: "moderado",
      priceLevel: "equilibrado",
      summary:
        "Calor na medida certa sem as chuvas fortes do verão. Ótimo mês para quem quer mergulhar sem sentir frio ao sair do rio.",
      sourceNote: SOURCE_NOTE,
      alert: null,
    },
    {
      month: 10,
      rating: "bom",
      tempMinC: 19,
      tempMaxC: 31,
      rainfallMm: 135,
      rainyDays: 10,
      biomeConditionLabel: "Água clara · chuvas voltando",
      biomeConditionDetail:
        "A maioria dos dias segue com rios transparentes, mas pancadas isoladas já podem começar a elevar o volume das cachoeiras.",
      season: "media",
      crowd: "moderado",
      priceLevel: "equilibrado",
      summary:
        "Primavera quente e vibrante com a mata voltando a ficar bem verde. Muito bom para viajar em família, observando apenas o feriado de 12 de outubro.",
      sourceNote: SOURCE_NOTE,
      alert: null,
    },
    {
      month: 11,
      rating: "bom",
      tempMinC: 21,
      tempMaxC: 32,
      rainfallMm: 165,
      rainyDays: 12,
      biomeConditionLabel: "Cachoeiras fortes · pancadas isoladas",
      biomeConditionDetail:
        "Rios continuam lindos na maioria dos dias, com maior atenção após chuvas fortes de fim de tarde; a iluminação na Gruta do Lago Azul começa a atingir o auge.",
      season: "media",
      crowd: "moderado",
      priceLevel: "equilibrado",
      summary:
        "Muito calor e paisagem exuberante. Boa pedida antes das férias de verão, especialmente para quem ama cachoeiras volumosas e a luz azul intensa na Gruta.",
      sourceNote: SOURCE_NOTE,
      alert: "Prefira flutuações pela manhã, quando há menos chance de pancadas de chuva.",
    },
    {
      month: 12,
      rating: "atencao",
      tempMinC: 22,
      tempMaxC: 32,
      rainfallMm: 210,
      rainyDays: 15,
      biomeConditionLabel: "Luz mágica na Gruta · chuva forte",
      biomeConditionDetail:
        "É o ápice do raio de sol azul dentro da Gruta do Lago Azul, mas as chuvas de dezembro podem turvar rios maiores após temporais.",
      season: "alta",
      crowd: "cheio",
      priceLevel: "elevado",
      summary:
        "Mês icônico pela luz solar que ilumina diretamente o lago subterrâneo da Gruta do Lago Azul (de meados de dezembro a início de janeiro), mas exige plano B contra temporais de verão.",
      sourceNote: SOURCE_NOTE,
      alert: "Vagas para Natal e Ano Novo costumam esgotar com 2 a 3 meses de antecedência.",
      climateShield: {
        savingsHint: "Viajar na primeira quinzena de dezembro evita os preços máximos de Natal/Réveillon mantendo o espetáculo de luz na Gruta.",
        whyStillWorthIt: "Dezembro entrega o fenômeno raro do feixe de sol direto na Gruta do Lago Azul e cachoeiras no auge do volume.",
        weatherProofPlans: [
          "Gruta do Lago Azul pela manhã (melhor época do ano para ver o raio de sol azul)",
          "Flutuação no Rio Sucuri (nascente curta que quase não perde transparência)",
          "Gruta de São Miguel e passeios de contemplação no Buraco das Araras",
        ],
      },
    },
  ],
  neighborhoods: [
    {
      name: "Centro de Bonito (Rua Pilad Rebuá)",
      vibe: "Restaurantes, sorveterias, praça e agências tudo a pé à noite",
      idealFor: "Quem quer praticidade nos jantares após voltar dos passeios de natureza",
      bookingQuery: "Centro, Bonito, Mato Grosso do Sul",
    },
    {
      name: "Entorno Verde / Estrada das Fazendas",
      vibe: "Pousadas cercadas de jardim, silêncio e contato direto com aves nativas",
      idealFor: "Casais e famílias que buscam descanso em pousadas com piscina ampla",
      bookingQuery: "Bonito, Mato Grosso do Sul",
    },
    {
      name: "Vila Jaraguá / Próximo ao Balneário",
      vibe: "Região tranquila, bom custo-benefício e acesso rápido às estradas dos passeios",
      idealFor: "Viajantes de carro que buscam pousadas aconchegantes fora do burburinho",
      bookingQuery: "Vila Jaraguá, Bonito",
    },
  ],
  experiences: [
    {
      title: "Flutuação no Rio Sucuri ou Recanto Ecológico Rio da Prata",
      category: "Flutuação em Rios Cristalinos",
      duration: "Meio período (3h30 a 5h)",
      bestMonthsHint: "Maio a Setembro (auge da nitidez); Rio Sucuri funciona bem o ano todo",
      weatherProof: true,
      searchQuery: "Flutuação Rio Sucuri Rio da Prata Bonito",
    },
    {
      title: "Gruta do Lago Azul e Grutas de São Miguel",
      category: "Cavernas e Geologia",
      duration: "Manhã (2h a 3h)",
      bestMonthsHint: "O ano todo; raio de sol no lago mais intenso em Dezembro/Janeiro",
      weatherProof: true,
      searchQuery: "Gruta do Lago Azul Bonito",
    },
    {
      title: "Trilha de Cachoeiras (Estância Mimosa ou Boca da Onça)",
      category: "Cachoeiras e Trilhas",
      duration: "Meio período ou dia inteiro",
      bestMonthsHint: "Novembro a Maio (cachoeiras com maior volume de água)",
      weatherProof: false,
      searchQuery: "Cachoeiras Bonito Estância Mimosa",
    },
    {
      title: "Buraco das Araras (Dolinas e Observação de Aves)",
      category: "Ecoturismo e Fauna",
      duration: "1h30 a 2h",
      bestMonthsHint: "O ano todo — ideal no início da manhã ou fim da tarde",
      weatherProof: false,
      searchQuery: "Buraco das Araras Bonito",
    },
  ],
  localCares: [
    {
      title: "Todos os passeios têm limite rígido de visitantes por dia",
      detail:
        "Em Bonito, os ingressos têm preço tabelado e vagas limitadas para preservar os rios. Reserve os atrativos mais disputados (como Gruta do Lago Azul e Rio da Prata) antes de embarcar.",
    },
    {
      title: "Proibido usar protetor solar ou repelente antes da flutuação",
      detail:
        "Para proteger os peixes e manter a água cristalina, os passeios de flutuação não permitem químicos na pele. Leve camiseta UV de manga longa para se proteger do sol na água.",
    },
    {
      title: "As atrações ficam em fazendas afastadas do centro",
      detail:
        "Os passeios ficam entre 15 km e 55 km da cidade, muitas vezes com trechos curtos de estrada de terra. Alugar carro ou contratar transporte compartilhado local é indispensável.",
    },
    {
      title: "Combine o fuso horário e a distância desde Campo Grande",
      detail:
        "Mato Grosso do Sul fica 1 hora atrás de Brasília. A viagem de carro ou transfer desde o Aeroporto de Campo Grande leva cerca de 3h30 a 4h em estrada asfaltada.",
    },
  ],
  affiliate: {
    bookingDestination: "Bonito, Mato Grosso do Sul, Brasil",
    toursDestination: "Bonito MS",
    carRentalPickup: "Aeroporto de Campo Grande (CGR) ou Bonito (BYO)",
    whatsappChecklistHint: "Checklist de Bonito com regras de preservação e melhor ordem de passeios",
  },
  faqs: [
    {
      question: "Qual a melhor época para ver os rios mais transparentes em Bonito?",
      answer:
        "A estação seca (de maio a setembro) entrega o auge absoluto da transparência nos rios calcários. Abril e maio são especialmente amados porque juntam água já cristalina com cachoeiras ainda cheias e tarifas de baixa temporada.",
    },
    {
      question: "A água das flutuações em Bonito fica gelada no inverno?",
      answer:
        "Não muito! As nascentes subterrâneas mantêm a temperatura da água praticamente estável entre 22°C e 24°C o ano todo, e os passeios fornecem roupa de neoprene. O frio é sentido mais no ar ao sair da água nas manhãs de junho e julho.",
    },
    {
      question: "Se chover em Bonito eu perco meus passeios?",
      answer:
        "Na maioria das vezes, não. Chuvas leves não cancelam passeios. Apenas temporais fortes podem suspender temporariamente o banho em rios maiores ou turvar a água — por isso vale incluir nascentes curtas (como o Rio Sucuri) e a Gruta do Lago Azul no roteiro nos meses de verão.",
    },
  ],
};
