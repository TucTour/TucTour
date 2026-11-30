export type ToucanBiomeFilterId =
  | "todos"
  | "mata-atlantica"
  | "cerrado-pantanal"
  | "amazonia";

export type IucnStatusCode = "LC" | "NT" | "VU";

export interface BrazilianToucanSpecies {
  id: string;
  popularName: string;
  scientificName: string;
  nickname: string;
  biomeFilters: Array<Exclude<ToucanBiomeFilterId, "todos">>;
  biomesLabel: string;
  sizeLabel: string;
  weightLabel: string;
  iucnStatus: IucnStatusCode;
  iucnLabel: string;
  visualSignature: string;
  curiosity: string;
  imageSrc: string;
  photoCredit: string;
  relatedDestinations: Array<{ slug: string; label: string }>;
}

export interface TucAdoptionPillar {
  id: string;
  title: string;
  description: string;
  iconKey: "palette" | "smile" | "sparkles" | "compass";
}

export interface TucScienceFact {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  sourceLabel: string;
}

export const BRAZIL_TOUCAN_STATS: Array<{
  value: string;
  label: string;
  detail: string;
}> = [
  {
    value: "22 espécies no Brasil",
    label: "Família Ramphastidae",
    detail: "Entre tucanos, araçaris e tucaninhos registrados (CBRO / WikiAves).",
  },
  {
    value: "Até 65 cm",
    label: "Tucano-toco (maior do mundo)",
    detail: "Com bico de até 22 cm, leve e altamente vascularizado.",
  },
  {
    value: "5 biomas brasileiros",
    label: "Presença viva nas matas",
    detail: "Amazônia, Mata Atlântica, Cerrado, Pantanal e zonas de transição.",
  },
];

export const TOUCAN_BIOME_FILTERS: Array<{
  id: ToucanBiomeFilterId;
  label: string;
}> = [
  { id: "todos", label: "Todos" },
  { id: "mata-atlantica", label: "Mata Atlântica" },
  { id: "cerrado-pantanal", label: "Cerrado & Pantanal" },
  { id: "amazonia", label: "Amazônia" },
];

export const TUC_ADOPTION_PILLARS: TucAdoptionPillar[] = [
  {
    id: "cores",
    title: "Cores vibrantes do Brasil",
    description:
      "O contraste entre o azul-marinho profundo e o laranja-manga solar traduz a energia viva dos destinos brasileiros que ajudamos você a descobrir.",
    iconKey: "palette",
  },
  {
    id: "alegria",
    title: "Alegria e espírito de grupo",
    description:
      "Tucanos e araçaris costumam sobrevoar a copa das árvores em duplas e bandos, celebrando justamente o prazer de viajar em boa companhia.",
    iconKey: "smile",
  },
  {
    id: "beleza",
    title: "Beleza exuberante e presença",
    description:
      "Inconfundível à primeira vista, a silhueta do tucano traz identidade brasileira autêntica e calor humano em vez de ícones genéricos de viagem.",
    iconKey: "sparkles",
  },
  {
    id: "visao",
    title: "Visão do alto para guiar sua viagem",
    description:
      "Como quem observa o horizonte da copa das matas, o Tuc antecipa clima, marés e melhor época para você viajar sem surpresas.",
    iconKey: "compass",
  },
];

export const BRAZILIAN_TOUCAN_SPECIES: BrazilianToucanSpecies[] = [
  {
    id: "tucano-toco",
    popularName: "Tucano-toco",
    scientificName: "Ramphastos toco",
    nickname: "O maior tucano do planeta",
    biomeFilters: ["cerrado-pantanal", "mata-atlantica", "amazonia"],
    biomesLabel: "Cerrado, Pantanal, interior da Mata Atlântica e bordas amazônicas",
    sizeLabel: "55 a 65 cm",
    weightLabel: "500 a 860 g",
    iucnStatus: "LC",
    iucnLabel: "Pouco Preocupante",
    visualSignature:
      "Garganta branca pura, anel azul intenso ao redor dos olhos e bico laranja-manga gigante de até 22 cm com ponta preta.",
    curiosity:
      "Inspira o visual do Tuc: ao contrário das espécies estritamente florestais, voa com desenvoltura por campos abertos, cerrados e áreas pantaneiras.",
    imageSrc: "/viajometro/species/tucano-toco.jpg",
    photoCredit: "Giles Laurent · CC BY-SA 4.0 (Pantanal, Brasil)",
    relatedDestinations: [
      { slug: "bonito-ms", label: "Bonito (MS)" },
      { slug: "foz-do-iguacu-pr", label: "Foz do Iguaçu (PR)" },
      {
        slug: "ouro-preto-tiradentes-capitolio-mg",
        label: "Ouro Preto & Capitólio (MG)",
      },
    ],
  },
  {
    id: "tucano-bico-verde",
    popularName: "Tucano-de-bico-verde",
    scientificName: "Ramphastos dicolorus",
    nickname: "Ícone das serras da Mata Atlântica",
    biomeFilters: ["mata-atlantica"],
    biomesLabel: "Mata Atlântica (serras e planaltos do Sul e Sudeste até a Bahia)",
    sizeLabel: "~48 cm",
    weightLabel: "300 a 400 g",
    iucnStatus: "LC",
    iucnLabel: "Pouco Preocupante",
    visualSignature:
      "Bico verde-limão vivo, peito amarelo-ouro brilhante que se abre para um abdômen vermelho intenso e dorso negro-azulado.",
    curiosity:
      "Presença marcante nas matas de altitude e pinheirais de araucária, onde ajuda a dispersar sementes nativas e pinhões.",
    imageSrc: "/viajometro/species/tucano-bico-verde.jpg",
    photoCredit: "Jair Moreira · CC BY-SA 4.0 (Brasil)",
    relatedDestinations: [
      { slug: "gramado-canela-rs", label: "Gramado & Canela (RS)" },
      { slug: "foz-do-iguacu-pr", label: "Foz do Iguaçu (PR)" },
      { slug: "paraty-ilha-grande-rj", label: "Paraty & Ilha Grande (RJ)" },
    ],
  },
  {
    id: "tucano-bico-preto",
    popularName: "Tucano-de-bico-preto",
    scientificName: "Ramphastos vitellinus",
    nickname: "Voz sonora das florestas costeiras",
    biomeFilters: ["amazonia", "mata-atlantica"],
    biomesLabel: "Amazônia e trechos litorâneos da Mata Atlântica",
    sizeLabel: "46 a 56 cm",
    weightLabel: "~320 g",
    iucnStatus: "VU",
    iucnLabel: "Vulnerável",
    visualSignature:
      "Bico escuro elegante marcado por faixa azul-turquesa na base e papo que varia do amarelo-ouro ao laranja vibrante conforme a subespécie.",
    curiosity:
      "Na subespécie da Mata Atlântica (R. v. ariel), seu canto rítmico reverbera cedo pelo dossel próximo às cachoeiras e trilhas litorâneas.",
    imageSrc: "/viajometro/species/tucano-bico-preto.jpg",
    photoCredit: "Louis Imbeau · CC BY 4.0",
    relatedDestinations: [
      { slug: "paraty-ilha-grande-rj", label: "Paraty & Ilha Grande (RJ)" },
      { slug: "porto-seguro-ba", label: "Porto Seguro (BA)" },
      { slug: "salvador-ba", label: "Salvador (BA)" },
    ],
  },
  {
    id: "tucano-papo-branco",
    popularName: "Tucano-grande-de-papo-branco",
    scientificName: "Ramphastos tucanus",
    nickname: "Guardião do dossel amazônico",
    biomeFilters: ["amazonia"],
    biomesLabel: "Floresta Amazônica (terra firme, várzea e igapó)",
    sizeLabel: "53 a 58 cm",
    weightLabel: "550 a 700 g",
    iucnStatus: "VU",
    iucnLabel: "Vulnerável",
    visualSignature:
      "Amplo papo branco emoldurado por faixa escarlate fina e bico robusto avermelhado com crista superior amarelo-vivo.",
    curiosity:
      "Seu chamado grave ecoa a mais de um quilômetro acima da copa das árvores na Amazônia, marcando território logo ao amanhecer.",
    imageSrc: "/viajometro/species/tucano-papo-branco.jpg",
    photoCredit: "Fernando Flores · CC BY-SA 3.0",
    relatedDestinations: [],
  },
  {
    id: "aracari-banana",
    popularName: "Araçari-banana",
    scientificName: "Pteroglossus bailloni",
    nickname: "Joia dourada da Mata Atlântica",
    biomeFilters: ["mata-atlantica"],
    biomesLabel: "Endêmico da Mata Atlântica (sul da Bahia ao Rio Grande do Sul)",
    sizeLabel: "35 a 40 cm",
    weightLabel: "~160 g",
    iucnStatus: "NT",
    iucnLabel: "Quase Ameaçado",
    visualSignature:
      "Plumagem única em amarelo-açafrão radiante da cabeça ao peito, dorso verde-oliva e bico esverdeado com base vermelha.",
    curiosity:
      "Muito procurado por observadores de aves do mundo inteiro, costuma se alimentar em pequenos grupos silenciosos nas copas úmidas.",
    imageSrc: "/viajometro/species/aracari-banana.jpg",
    photoCredit: "Arthur Bruck · CC0 (Wikimedia Commons)",
    relatedDestinations: [
      { slug: "porto-seguro-ba", label: "Porto Seguro (BA)" },
      { slug: "paraty-ilha-grande-rj", label: "Paraty & Ilha Grande (RJ)" },
      { slug: "gramado-canela-rs", label: "Gramado & Canela (RS)" },
    ],
  },
  {
    id: "aracari-castanho",
    popularName: "Araçari-castanho",
    scientificName: "Pteroglossus castanotis",
    nickname: "Viajante ágil de bico tricolor",
    biomeFilters: ["cerrado-pantanal", "amazonia"],
    biomesLabel: "Amazônia, Cerrado, Pantanal e matas do Centro-Sul",
    sizeLabel: "~43 cm",
    weightLabel: "220 a 310 g",
    iucnStatus: "LC",
    iucnLabel: "Pouco Preocupante",
    visualSignature:
      "Cabeça e pescoço marrom-castanho aveludados, barriga amarela cortada por uma faixa vermelha horizontal e bico longo serrilhado.",
    curiosity:
      "Ágil como um acrobata entre os galhos, usa a borda serrilhada do bico para alcançar e segurar frutas lisas com precisão.",
    imageSrc: "/viajometro/species/aracari-castanho.jpg",
    photoCredit: "Giles Laurent · CC BY-SA 4.0 (Pantanal, Brasil)",
    relatedDestinations: [
      { slug: "bonito-ms", label: "Bonito (MS)" },
      { slug: "foz-do-iguacu-pr", label: "Foz do Iguaçu (PR)" },
    ],
  },
];

export const TUC_SCIENCE_FACTS: TucScienceFact[] = [
  {
    id: "radiador-termico",
    kicker: "Fisiologia natural",
    title: "Bico que funciona como radiador térmico",
    summary:
      "Estudo brasileiro com câmeras infravermelhas publicado na revista Science (2009) mostrou que o bico do tucano-toco é altamente vascularizado: no calor ele amplia o fluxo de sangue para dissipar temperatura; no frio, reduz esse fluxo para preservar calor.",
    sourceLabel: "UNESP Rio Claro & Brock University · Science (2009)",
  },
  {
    id: "leveza-colmeia",
    kicker: "Arquitetura natural",
    title: "Gigante por fora, surpreendentemente leve no voo",
    summary:
      "Apesar de ocupar até um terço do tamanho total da ave, o bico do tucano tem interior oco em formato de colmeia porosa revestida por finas camadas de queratina — garantindo alcance nos galhos sem atrapalhar o equilíbrio no ar.",
    sourceLabel: "Anatomia comparada · Família Ramphastidae",
  },
  {
    id: "jardineiro-florestas",
    kicker: "Ecologia brasileira",
    title: "Jardineiro essencial das nossas florestas",
    summary:
      "Pesquisas brasileiras sobre o palmito-juçara (Euterpe edulis) demonstram que grandes tucanos engolem frutos inteiros e espalham sementes graúdas por quilômetros, mantendo a diversidade e o porte natural da Mata Atlântica e da Amazônia.",
    sourceLabel: "Pesquisas ecológicas UNESP · Conservação da Mata Atlântica",
  },
];

export const TUC_CONSERVATION_TIPS: Array<{
  title: string;
  description: string;
}> = [
  {
    title: "Observe em silêncio e sem flash",
    description:
      "Mantenha distância segura e desligue o flash ao fotografar, evitando assustar ninhos e rotas de alimentação.",
  },
  {
    title: "Não ofereça alimentos humanos",
    description:
      "Frutas nativas e sementes garantem a saúde da ave; pão, salgados ou doces prejudicam o organismo dos tucanos.",
  },
  {
    title: "Respeite trilhas e parques oficiais",
    description:
      "Prefira unidades de conservação e reservas particulares reconhecidas, onde o turismo financia a proteção da mata.",
  },
  {
    title: "Valorize guias locais e diga não ao tráfico",
    description:
      "Aves silvestres pertencem às matas brasileiras. Viaje com condutores locais credenciados que protegem os bandos livres.",
  },
];
