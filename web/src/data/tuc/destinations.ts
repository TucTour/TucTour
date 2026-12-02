// Mock data for the /tuc prototype. Prices and climate are illustrative, not quotes.

export type Vibe = "praia" | "natureza" | "serra" | "romance" | "descanso" | "aventura" | "cultura" | "gastronomia";
export type Profile = "casal" | "familia" | "amigos" | "solo";

export const VIBES: Record<Vibe, string> = {
  praia: "Praia",
  natureza: "Natureza",
  serra: "Serra e friozinho",
  romance: "Romance",
  descanso: "Descanso",
  aventura: "Aventura",
  cultura: "História e cultura",
  gastronomia: "Boa mesa",
};

export const PROFILES: Record<Profile, string> = {
  casal: "Casal",
  familia: "Família com crianças",
  amigos: "Amigos",
  solo: "Só eu",
};

export const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

export const ORIGINS = {
  sao: { name: "São Paulo", lat: -23.55, lng: -46.63 },
  rio: { name: "Rio de Janeiro", lat: -22.91, lng: -43.17 },
  bhz: { name: "Belo Horizonte", lat: -19.92, lng: -43.94 },
  poa: { name: "Porto Alegre", lat: -30.03, lng: -51.23 },
  cwb: { name: "Curitiba", lat: -25.43, lng: -49.27 },
  bsb: { name: "Brasília", lat: -15.79, lng: -47.88 },
  rec: { name: "Recife", lat: -8.05, lng: -34.9 },
} as const;
export type OriginId = keyof typeof ORIGINS;

/** Item that may be especially good for some profiles. */
export interface Pick {
  name: string;
  text: string;
  for?: Profile[];
}

export interface Destination {
  id: string;
  name: string;
  uf: string;
  region: "Sul" | "Sudeste" | "Centro-Oeste" | "Nordeste";
  lat: number;
  lng: number;
  tagline: string;
  /** Less obvious destination, surfaced when the traveller wants something new. */
  hidden?: boolean;
  /** Illustrative daily cost per person (lodging, food, local transport). */
  daily: number;
  minDays: number;
  vibes: Partial<Record<Vibe, 1 | 2 | 3>>;
  fit: Record<Profile, 1 | 2 | 3>;
  /** Mean temperature (°C) and rain (mm), January first. */
  temps: number[];
  rain: number[];
  /** 0 = January. */
  bestMonths: number[];
  gallery: string[];
  story: string;
  culture: string;
  attractions: Pick[];
  food: Pick[];
  experiences: (Pick & { price: number })[];
  itinerary: { title: string; text: string }[];
  intro: Record<Profile, string>;
}

export const DESTINATIONS: Destination[] = [
  {
    id: "gramado",
    name: "Gramado",
    uf: "RS",
    region: "Sul",
    lat: -29.38,
    lng: -50.87,
    tagline: "Neblina, lareira e chocolate na Serra Gaúcha",
    daily: 520,
    minDays: 3,
    vibes: { serra: 3, romance: 3, gastronomia: 3, descanso: 2, cultura: 2, natureza: 1 },
    fit: { casal: 3, familia: 3, amigos: 2, solo: 1 },
    temps: [21, 21, 20, 17, 14, 12, 12, 13, 14, 16, 18, 20],
    rain: [150, 140, 130, 130, 140, 160, 170, 160, 180, 190, 140, 150],
    bestMonths: [4, 5, 6, 7, 10, 11],
    gallery: ["/tuc/gramado.jpg", "/tuc/gramado-2.jpg", "/tuc/gramado-3.jpg"],
    story:
      "Antiga parada de tropeiros, Gramado cresceu com a chegada de imigrantes alemães e italianos e virou município em 1954. O clima de serra fez dela refúgio de veraneio e, depois, um dos destinos mais visitados do Sul.",
    culture:
      "A herança europeia aparece no enxaimel, nas cantinas e no café colonial. O Festival de Cinema acontece desde 1973 e o Natal Luz enche as ruas no fim do ano.",
    attractions: [
      { name: "Lago Negro", text: "Pedalinhos entre pinheiros e hortênsias, perto do centro.", for: ["familia", "casal"] },
      { name: "Rua Coberta e centro", text: "Cafés, música e vitrines para ir a pé sem pressa.", for: ["casal", "solo"] },
      { name: "Mini Mundo", text: "Cidade em miniatura que prende criança por horas.", for: ["familia"] },
      { name: "Snowland", text: "Parque de neve coberto, para brincar no frio em qualquer mês.", for: ["familia", "amigos"] },
      { name: "Vale do Quilombo", text: "Mirante para ver o fim de tarde cair sobre a serra.", for: ["casal", "solo"] },
    ],
    food: [
      { name: "Café colonial", text: "Mesa farta com cucas, pães, geleias e frios. Pule o almoço.", for: ["familia", "amigos"] },
      { name: "Fondue", text: "Queijo, carne e chocolate, quase um ritual à noite.", for: ["casal"] },
      { name: "Chocolate artesanal", text: "Várias fábricas abrem para visita e degustação.", for: ["familia"] },
    ],
    experiences: [
      { name: "Jantar de fondue à luz de velas", text: "Mesa reservada perto da lareira.", price: 190, for: ["casal"] },
      { name: "Rota dos vinhos até Bento", text: "Duas vinícolas e almoço italiano.", price: 260, for: ["casal", "amigos"] },
      { name: "Oficina de chocolate para crianças", text: "Cada um monta a própria barra.", price: 70, for: ["familia"] },
      { name: "Interior de colônia", text: "Moinho, erva-mate e prosa com produtores.", price: 120, for: ["solo", "familia"] },
    ],
    itinerary: [
      { title: "Chegada com calma", text: "Centro a pé, Rua Coberta e fondue à noite." },
      { title: "Lago e parques", text: "Lago Negro de manhã, Mini Mundo ou Snowland à tarde." },
      { title: "Canela", text: "Catedral de Pedra e Cascata do Caracol." },
      { title: "Sabores da colônia", text: "Roteiro rural e café colonial no fim do dia." },
      { title: "Vale dos Vinhedos", text: "Bate-volta até Bento Gonçalves." },
    ],
    intro: {
      casal: "Montei sua Gramado para dois: noites de lareira primeiro, correria nenhuma.",
      familia: "Priorizei o que as crianças aguentam bem: distâncias curtas, parques e chocolate.",
      amigos: "Para o grupo, vinho, café colonial e parque de neve rendem as melhores histórias.",
      solo: "Para ir só, o centro a pé e o interior de colônia, onde a conversa vem fácil.",
    },
  },
  {
    id: "florianopolis",
    name: "Florianópolis",
    uf: "SC",
    region: "Sul",
    lat: -27.6,
    lng: -48.55,
    tagline: "Dezenas de praias numa ilha com sotaque açoriano",
    daily: 430,
    minDays: 4,
    vibes: { praia: 3, natureza: 2, aventura: 2, gastronomia: 3, descanso: 2, cultura: 2, romance: 2 },
    fit: { casal: 3, familia: 3, amigos: 3, solo: 2 },
    temps: [25, 25, 24, 22, 19, 17, 16, 17, 18, 20, 22, 24],
    rain: [210, 200, 180, 110, 110, 90, 100, 100, 140, 150, 130, 150],
    bestMonths: [0, 1, 2, 10, 11],
    gallery: ["/tuc/florianopolis.jpg", "/tuc/florianopolis-2.jpg", "/tuc/florianopolis-3.jpg"],
    story:
      "A antiga Nossa Senhora do Desterro recebeu no século XVIII levas de açorianos que deixaram na ilha a pesca artesanal e a renda de bilro. Ganhou o nome atual em 1894.",
    culture:
      "Santo Antônio de Lisboa e Ribeirão da Ilha guardam o casario açoriano. Rendeiras, engenhos de farinha e a pesca da tainha no inverno continuam vivos.",
    attractions: [
      { name: "Lagoa da Conceição", text: "Barco até a Costa da Lagoa e almoço na beira d'água.", for: ["casal", "familia"] },
      { name: "Praia do Campeche", text: "Mar aberto, areia clara e travessia até a ilha em frente.", for: ["amigos", "casal"] },
      { name: "Jurerê e Daniela", text: "Mar calmo e raso, bom para criança pequena.", for: ["familia"] },
      { name: "Lagoinha do Leste", text: "Trilha até uma praia sem construções.", for: ["amigos", "solo"] },
      { name: "Santo Antônio de Lisboa", text: "Pôr do sol na baía com casario colonial.", for: ["casal", "solo"] },
    ],
    food: [
      { name: "Ostras da ilha", text: "Santa Catarina lidera a produção no país. Prove no Ribeirão.", for: ["casal", "amigos"] },
      { name: "Sequência de camarão", text: "Camarão de vários jeitos, feito para dividir.", for: ["familia", "amigos"] },
      { name: "Tainha com pirão", text: "Clássico do inverno, quando os cardumes chegam.", for: ["solo"] },
    ],
    experiences: [
      { name: "Jantar na fazenda de ostras", text: "Do cultivo para a mesa no pôr do sol.", price: 180, for: ["casal"] },
      { name: "Sandboard na Joaquina", text: "Descida nas dunas, com prancha alugada.", price: 50, for: ["amigos", "familia"] },
      { name: "Aula de surfe", text: "Duas horas com instrutor em ondas leves.", price: 150, for: ["amigos", "solo"] },
      { name: "Barco pirata na baía", text: "Passeio até a fortaleza com animação a bordo.", price: 90, for: ["familia"] },
    ],
    itinerary: [
      { title: "Leste da ilha", text: "Joaquina, dunas e fim de tarde na Lagoa." },
      { title: "Sul preservado", text: "Campeche de manhã, ostras no Ribeirão." },
      { title: "Norte de mar calmo", text: "Jurerê e a Fortaleza de São José da Ponta Grossa." },
      { title: "Trilha ou barco", text: "Lagoinha do Leste ou Costa da Lagoa." },
      { title: "Centro histórico", text: "Mercado Público e Santo Antônio de Lisboa." },
    ],
    intro: {
      casal: "Para vocês, separei pôr do sol, ostras e praias onde dá para sumir um pouco.",
      familia: "Comecei pelo mar calmo do norte e por passeios curtos de barco.",
      amigos: "Trilha, surfe e mesa grande: a ilha rende muito para um grupo.",
      solo: "Para ir só, a trilha da Lagoinha e o centro açoriano seguem o seu ritmo.",
    },
  },
  {
    id: "foz",
    name: "Foz do Iguaçu",
    uf: "PR",
    region: "Sul",
    lat: -25.55,
    lng: -54.59,
    tagline: "O estrondo das Cataratas e três países na mesma esquina",
    daily: 360,
    minDays: 3,
    vibes: { natureza: 3, aventura: 3, cultura: 2, gastronomia: 2 },
    fit: { casal: 2, familia: 3, amigos: 3, solo: 3 },
    temps: [27, 26, 25, 22, 18, 16, 16, 18, 19, 22, 24, 26],
    rain: [180, 160, 140, 160, 170, 150, 110, 100, 140, 230, 180, 180],
    bestMonths: [2, 3, 4, 7, 8],
    gallery: ["/tuc/foz.jpg", "/tuc/foz-2.jpg", "/tuc/foz-3.jpg"],
    story:
      "Território guarani, a região recebeu uma colônia militar no fim do século XIX e virou município em 1914. A construção da usina de Itaipu, a partir dos anos 1970, multiplicou a cidade.",
    culture:
      "Na tríplice fronteira convivem brasileiros, paraguaios, argentinos e uma grande comunidade árabe. Há mesquita, templo budista e feiras em três idiomas.",
    attractions: [
      { name: "Cataratas, lado brasileiro", text: "Passarela que termina de frente para a Garganta do Diabo.", for: ["casal", "familia", "solo", "amigos"] },
      { name: "Parque das Aves", text: "Tucanos ao alcance dos olhos. Sou suspeito para falar.", for: ["familia", "solo"] },
      { name: "Cataratas, lado argentino", text: "Um dia inteiro de trilhas por cima das quedas.", for: ["amigos", "solo"] },
      { name: "Itaipu", text: "Visita à usina e ao refúgio biológico.", for: ["familia", "solo"] },
      { name: "Marco das Três Fronteiras", text: "Fim de tarde com vista para Argentina e Paraguai.", for: ["casal", "amigos"] },
    ],
    food: [
      { name: "Comida árabe", text: "Esfihas, shawarma e doces de uma das maiores comunidades do país.", for: ["amigos", "solo"] },
      { name: "Parrilla em Puerto Iguazú", text: "Jantar do outro lado da fronteira.", for: ["casal", "amigos"] },
      { name: "Peixe de rio", text: "Pintado e surubim à beira do Paraná.", for: ["familia"] },
    ],
    experiences: [
      { name: "Macuco Safari", text: "Barco até debaixo das quedas. Leve roupa seca.", price: 420, for: ["amigos", "solo"] },
      { name: "Aves com monitor infantil", text: "Visita guiada no ritmo das crianças.", price: 130, for: ["familia"] },
      { name: "Jantar na Argentina", text: "Transporte, parrilla e vinho.", price: 240, for: ["casal"] },
      { name: "Itaipu iluminada", text: "Visita noturna à barragem.", price: 60, for: ["casal", "familia", "solo"] },
    ],
    itinerary: [
      { title: "Cataratas brasileiras", text: "Parque Nacional cedo e Parque das Aves em frente." },
      { title: "Lado argentino", text: "Trilhas superiores e inferiores. Leve documento." },
      { title: "Itaipu", text: "Usina de manhã, Marco das Três Fronteiras no fim do dia." },
      { title: "Fronteira e mesa", text: "Templo budista, mesquita e comida árabe." },
    ],
    intro: {
      casal: "Para vocês: Cataratas cedo, sem fila, e noites do outro lado da fronteira.",
      familia: "Ordenei para cansar pouco: aves, Cataratas por passarela e Itaipu de ônibus.",
      amigos: "O grupo pede barco debaixo d'água e um dia inteiro no lado argentino.",
      solo: "Destino fácil para ir só: parques bem sinalizados e gente do mundo todo.",
    },
  },
  {
    id: "urubici",
    name: "Urubici",
    uf: "SC",
    region: "Sul",
    lat: -28.01,
    lng: -49.59,
    tagline: "Acima das nuvens, onde o Brasil congela de verdade",
    hidden: true,
    daily: 290,
    minDays: 2,
    vibes: { serra: 3, natureza: 3, romance: 3, descanso: 3, aventura: 2 },
    fit: { casal: 3, familia: 2, amigos: 2, solo: 2 },
    temps: [20, 20, 18, 15, 12, 10, 10, 11, 12, 15, 17, 19],
    rain: [180, 170, 130, 100, 110, 110, 130, 130, 160, 160, 130, 150],
    bestMonths: [3, 4, 5, 6, 7],
    gallery: ["/tuc/urubici.jpg", "/tuc/urubici-2.jpg"],
    story: "Vale agrícola da Serra Catarinense, conhecido pelas maçãs, pelas hortaliças e pelas madrugadas abaixo de zero.",
    culture: "Vida de interior serrano: fogão a lenha, pinhão na chapa e inscrições rupestres nas pedras do vale.",
    attractions: [
      { name: "Morro da Igreja e Pedra Furada", text: "Mirante acima do mar de nuvens. Peça autorização antes.", for: ["casal", "solo", "amigos"] },
      { name: "Serra do Corvo Branco", text: "Estrada cavada na rocha, de tirar o fôlego.", for: ["amigos", "casal"] },
      { name: "Cascata do Avencal", text: "Queda alta com mirante de acesso fácil.", for: ["familia"] },
    ],
    food: [
      { name: "Truta da serra", text: "Criada em água gelada, grelhada na manteiga.", for: ["casal"] },
      { name: "Pinhão e sopa de capeletti", text: "Comida de aquecer.", for: ["familia"] },
    ],
    experiences: [
      { name: "Cabana com lareira", text: "Uma noite com vista para o vale.", price: 350, for: ["casal"] },
      { name: "Amanhecer no Morro", text: "Saída guiada para ver a geada e as nuvens.", price: 110, for: ["solo", "amigos"] },
      { name: "Colheita em pomar", text: "Maçã direto do pé, na safra.", price: 40, for: ["familia"] },
    ],
    itinerary: [
      { title: "Vale", text: "Cascata do Avencal e jantar de truta." },
      { title: "Nuvens", text: "Morro da Igreja cedo, Corvo Branco à tarde." },
      { title: "Sem relógio", text: "Pomares, vinícola de altitude e lareira." },
    ],
    intro: {
      casal: "Se querem silêncio e lareira, essa é a minha dica pouco óbvia.",
      familia: "Vão agasalhados: as crianças vão lembrar da primeira geada.",
      amigos: "Estradas, mirantes e cabana dividida. Vão de carro.",
      solo: "Para desligar de tudo, com sinal de celular falhando.",
    },
  },
  {
    id: "milagres",
    name: "São Miguel dos Milagres",
    uf: "AL",
    region: "Nordeste",
    lat: -9.27,
    lng: -35.37,
    tagline: "Piscinas mornas e areia vazia na Rota Ecológica",
    hidden: true,
    daily: 480,
    minDays: 4,
    vibes: { praia: 3, descanso: 3, romance: 3, natureza: 2, gastronomia: 2 },
    fit: { casal: 3, familia: 2, amigos: 1, solo: 2 },
    temps: [27, 27, 27, 27, 26, 25, 24, 24, 25, 26, 27, 27],
    rain: [70, 100, 160, 220, 300, 290, 250, 150, 90, 50, 30, 40],
    bestMonths: [0, 8, 9, 10, 11],
    gallery: ["/tuc/milagres.jpg", "/tuc/milagres-2.jpg"],
    story: "O nome vem da lenda de um pescador curado depois de achar uma imagem de São Miguel na praia.",
    culture: "Vila de jangadeiros, onde a maré decide o horário do passeio.",
    attractions: [
      { name: "Piscinas naturais", text: "Jangada até os recifes na maré baixa.", for: ["casal", "familia"] },
      { name: "Praia do Patacho", text: "Faixa longa de areia, quase sem ninguém.", for: ["casal", "solo"] },
      { name: "Santuário do peixe-boi", text: "Observação no rio Tatuamunha com associação local.", for: ["familia", "solo"] },
    ],
    food: [
      { name: "Peixe na folha de bananeira", text: "Feito por cozinheiras da vila.", for: ["casal"] },
      { name: "Tapioca e cocada", text: "Lanche de beira de praia.", for: ["familia"] },
    ],
    experiences: [
      { name: "Jantar na areia", text: "Mesa para dois sob os coqueiros.", price: 320, for: ["casal"] },
      { name: "Jangada às piscinas", text: "Passeio com jangadeiro local.", price: 70, for: ["familia", "solo", "casal"] },
      { name: "Passeio ao peixe-boi", text: "Canoa silenciosa pelo mangue.", price: 90, for: ["familia", "solo"] },
    ],
    itinerary: [
      { title: "Pé na areia", text: "Chegada e fim de tarde na praia da vila." },
      { title: "Maré baixa", text: "Piscinas naturais de jangada." },
      { title: "Rio e mangue", text: "Peixe-boi no Tatuamunha." },
      { title: "Patacho", text: "Dia inteiro sem programa." },
    ],
    intro: {
      casal: "Lua de mel sem multidão. Escolhi o que acontece devagar.",
      familia: "Mar morno e raso, mas confiram a tábua de marés comigo.",
      amigos: "Aviso sincero: aqui a noite é quieta.",
      solo: "Para ler, nadar e dormir cedo.",
    },
  },
  {
    id: "veadeiros",
    name: "Chapada dos Veadeiros",
    uf: "GO",
    region: "Centro-Oeste",
    lat: -14.13,
    lng: -47.52,
    tagline: "Cachoeiras, cristal e céu enorme no cerrado",
    hidden: true,
    daily: 310,
    minDays: 4,
    vibes: { natureza: 3, aventura: 3, descanso: 2, cultura: 1, romance: 2 },
    fit: { casal: 3, familia: 1, amigos: 3, solo: 3 },
    temps: [23, 23, 23, 23, 21, 20, 20, 22, 24, 24, 23, 23],
    rain: [260, 220, 230, 110, 30, 5, 5, 10, 40, 150, 230, 280],
    bestMonths: [4, 5, 6, 7, 8],
    gallery: ["/tuc/veadeiros.jpg", "/tuc/veadeiros-2.jpg"],
    story: "Antiga região de garimpo de cristal, protegida por parque nacional desde 1961.",
    culture: "Alto Paraíso atrai quem busca vida alternativa; em Cavalcante vive a comunidade quilombola Kalunga.",
    attractions: [
      { name: "Saltos do Rio Preto", text: "Trilha no parque nacional até duas grandes quedas.", for: ["amigos", "solo"] },
      { name: "Vale da Lua", text: "Rochas esculpidas pela água, trilha curta.", for: ["casal", "familia"] },
      { name: "Santa Bárbara", text: "Água azul em território Kalunga, com guia local.", for: ["casal", "amigos", "solo"] },
    ],
    food: [
      { name: "Frutos do cerrado", text: "Pequi, baru e cagaita em pratos e sorvetes.", for: ["solo", "casal"] },
      { name: "Almoço kalunga", text: "Fogão a lenha em casa de família.", for: ["amigos"] },
    ],
    experiences: [
      { name: "Observação de estrelas", text: "Céu da estação seca com guia.", price: 120, for: ["casal"] },
      { name: "Canionismo", text: "Rapel em cachoeira com equipamento.", price: 220, for: ["amigos", "solo"] },
      { name: "Vivência Kalunga", text: "Dia guiado por moradores.", price: 160, for: ["solo", "familia"] },
    ],
    itinerary: [
      { title: "Vale da Lua", text: "Aquecimento e pôr do sol em Alto Paraíso." },
      { title: "Parque Nacional", text: "Saltos e corredeiras." },
      { title: "Santa Bárbara", text: "Dia em Cavalcante." },
      { title: "Água e céu", text: "Cachoeira leve e estrelas à noite." },
      { title: "Almécegas", text: "Duas quedas antes da estrada." },
    ],
    intro: {
      casal: "Cachoeira de dia, céu estrelado à noite. Vão de carro.",
      familia: "Trilhas podem ser longas: separei as curtas primeiro.",
      amigos: "O destino de quem volta contando do mergulho gelado.",
      solo: "Um dos melhores lugares do país para viajar só.",
    },
  },
  {
    id: "bonito",
    name: "Bonito",
    uf: "MS",
    region: "Centro-Oeste",
    lat: -21.13,
    lng: -56.48,
    tagline: "Rios tão claros que o peixe parece voar",
    daily: 540,
    minDays: 4,
    vibes: { natureza: 3, aventura: 3, descanso: 1, gastronomia: 1 },
    fit: { casal: 2, familia: 3, amigos: 3, solo: 2 },
    temps: [27, 27, 26, 24, 21, 19, 19, 21, 23, 26, 26, 27],
    rain: [220, 180, 150, 110, 100, 60, 40, 40, 80, 140, 170, 200],
    bestMonths: [4, 5, 6, 7, 8],
    gallery: ["/tuc/bonito.jpg", "/tuc/bonito-2.jpg"],
    story: "Terra de fazendas de gado que virou referência em ecoturismo, com número de visitantes controlado por voucher.",
    culture: "Cultura pantaneira e de fronteira: tereré, chamamé e comitivas.",
    attractions: [
      { name: "Gruta do Lago Azul", text: "Lago subterrâneo de um azul improvável.", for: ["familia", "casal"] },
      { name: "Rio da Prata", text: "Flutuação entre cardumes.", for: ["familia", "casal", "amigos", "solo"] },
      { name: "Buraco das Araras", text: "Dolina onde as araras fazem ninho.", for: ["familia", "solo"] },
    ],
    food: [
      { name: "Sopa paraguaia", text: "Que na verdade é uma torta salgada de milho.", for: ["familia"] },
      { name: "Pintado", text: "Peixe de rio grelhado.", for: ["casal"] },
    ],
    experiences: [
      { name: "Flutuação no Rio da Prata", text: "Roupa de neoprene e guia.", price: 330, for: ["familia", "amigos", "casal", "solo"] },
      { name: "Bote no Rio Formoso", text: "Corredeiras leves.", price: 150, for: ["amigos", "familia"] },
      { name: "Mergulho de batismo", text: "Primeiro cilindro em rio cristalino.", price: 380, for: ["amigos", "solo"] },
    ],
    itinerary: [
      { title: "Gruta", text: "Lago Azul e balneário." },
      { title: "Flutuação", text: "Rio da Prata e Buraco das Araras." },
      { title: "Bote", text: "Rio Formoso." },
      { title: "Cachoeiras", text: "Boca da Onça." },
    ],
    intro: {
      casal: "Passeios com poucos visitantes por vez: dá para curtir em silêncio.",
      familia: "Criança que nada flutua junto. Coloquei o que é leve primeiro.",
      amigos: "Flutuação, bote e mergulho: agenda cheia.",
      solo: "Os grupos guiados facilitam ir só.",
    },
  },
  {
    id: "tiradentes",
    name: "Tiradentes",
    uf: "MG",
    region: "Sudeste",
    lat: -21.11,
    lng: -44.18,
    tagline: "Pedra, ouro e fogão a lenha aos pés da serra",
    hidden: true,
    daily: 340,
    minDays: 2,
    vibes: { cultura: 3, gastronomia: 3, romance: 3, descanso: 2, serra: 1 },
    fit: { casal: 3, familia: 2, amigos: 2, solo: 3 },
    temps: [23, 23, 22, 21, 18, 16, 16, 18, 20, 21, 21, 22],
    rain: [280, 190, 170, 70, 40, 20, 10, 15, 60, 120, 220, 290],
    bestMonths: [3, 4, 5, 6, 7, 8],
    gallery: ["/tuc/tiradentes.jpg", "/tuc/tiradentes-2.jpg"],
    story: "Arraial do ciclo do ouro, rebatizado na República em homenagem ao inconfidente nascido na região.",
    culture: "Casario tombado, igrejas barrocas, ateliês e festivais de cinema e gastronomia.",
    attractions: [
      { name: "Matriz de Santo Antônio", text: "Uma das igrejas mais ricas em ouro do país.", for: ["solo", "casal"] },
      { name: "Maria Fumaça", text: "Trem a vapor até São João del-Rei.", for: ["familia", "casal"] },
      { name: "Ateliês de Bichinho", text: "Artesanato a poucos quilômetros do centro.", for: ["amigos", "familia"] },
    ],
    food: [
      { name: "Cozinha mineira", text: "Tutu, lombo e ora-pro-nóbis no fogão a lenha.", for: ["familia", "amigos"] },
      { name: "Queijo e cachaça", text: "Degustação em alambiques da região.", for: ["casal", "amigos"] },
    ],
    experiences: [
      { name: "Jantar harmonizado", text: "Menu mineiro contemporâneo.", price: 230, for: ["casal"] },
      { name: "Trem a vapor", text: "Ida e volta a São João del-Rei.", price: 90, for: ["familia", "casal", "solo"] },
      { name: "Aula de cozinha mineira", text: "Cozinhar e almoçar com a anfitriã.", price: 180, for: ["solo", "amigos"] },
    ],
    itinerary: [
      { title: "Centro histórico", text: "Largo das Forras, Matriz e jantar." },
      { title: "Trem e ateliês", text: "Maria Fumaça e tarde em Bichinho." },
      { title: "Serra de São José", text: "Caminhada guiada e almoço longo." },
    ],
    intro: {
      casal: "Ruas de pedra e jantar demorado. Fácil se apaixonar de novo.",
      familia: "O trem a vapor vira o ponto alto das crianças.",
      amigos: "Mesa, cachaça e ateliês: fim de semana perfeito.",
      solo: "Cidade pequena, boa de caminhar e cheia de história.",
    },
  },
];

export const byId = (id: string) => DESTINATIONS.find((d) => d.id === id);
