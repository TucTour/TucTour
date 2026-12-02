// Immersive content. Prices, durations and map positions are illustrative estimates, not offers.

export type Interest = "agua" | "cachoeira" | "trilha" | "praia" | "frio" | "comida" | "cultura" | "bichos";

export interface Media {
  src: string;
  /** When present, `src` is the poster. */
  video?: string;
  alt: string;
}

export interface Scene {
  id: string;
  title: string;
  line: string;
  /** What Tuc says on arriving at this scene. */
  tuc: string;
  media: Media;
  price?: string;
  duration?: string;
  when?: string;
  /** Position on the illustrated map, 0-100. */
  pin: [number, number];
  interests: Interest[];
}

export interface World {
  id: string;
  arrival: { line: string; tuc: string; media: Media };
  scenes: Scene[];
  /** Short history told over a photo, never an article. */
  story: { media: Media; beats: [string, string][] };
  town: string;
}

const img = (name: string, alt: string): Media => ({ src: `/tuc/${name}.jpg`, alt });
const video = (name: string, alt: string): Media => ({ src: `/tuc/x/${name}-poster.jpg`, video: `/tuc/x/${name}.mp4`, alt });

export const WORLDS: World[] = [
  {
    id: "bonito",
    town: "Centro de Bonito",
    arrival: {
      line: "Aqui a água é tão clara que o peixe parece voar.",
      tuc: "Chegamos! Respira. Está vendo o fundo do rio? Não é filtro, não.",
      media: img("x/bonito-rio", "Rio Sucuri, de água transparente, cercado de mata"),
    },
    scenes: [
      {
        id: "flutuacao",
        title: "Flutuar com as piraputangas",
        line: "Máscara no rosto e a correnteza faz o resto.",
        tuc: "Olha esse cardume! Aqui você flutua e vê os peixes bem de pertinho. Eles já estão acostumados com a plateia.",
        media: img("x/bonito-peixes", "Cardume de piraputangas em água cristalina"),
        price: "R$ 200 a 400",
        duration: "meio dia",
        when: "água mais clara na seca, de maio a setembro",
        pin: [40, 74],
        interests: ["agua", "bichos"],
      },
      {
        id: "gruta",
        title: "Descer à Gruta do Lago Azul",
        line: "Uma escadaria de pedra até um azul que não parece de verdade.",
        tuc: "Sou tucano, não morcego, mas essa gruta eu visito feliz. Leve calçado que não escorrega.",
        media: img("bonito", "Lago azul dentro da Gruta do Lago Azul"),
        price: "R$ 90 a 160",
        duration: "cerca de 2 h",
        when: "visitas com número limitado",
        pin: [26, 56],
        interests: ["agua", "cultura"],
      },
      {
        id: "cachoeira",
        title: "Banho na Boca da Onça",
        line: "Trilha na mata e um paredão de água no fim.",
        tuc: "Essa é para quem gosta de merecer o mergulho. A água acorda até defunto.",
        media: img("x/bonito-cachoeira", "Cachoeira da Boca da Onça caindo em uma piscina natural"),
        price: "R$ 250 a 450",
        duration: "dia inteiro",
        when: "o ano todo; mais volume no verão",
        pin: [24, 16],
        interests: ["cachoeira", "trilha"],
      },
      {
        id: "araras",
        title: "Ver as araras no buraco",
        line: "Do mirante, elas passam voando na altura dos olhos.",
        tuc: "Minhas primas barulhentas! Vá cedo ou no fim da tarde, que é quando elas aparecem mais.",
        media: img("x/bonito-araras", "Araras voando junto ao paredão vermelho do Buraco das Araras"),
        price: "R$ 60 a 120",
        duration: "cerca de 1 h",
        when: "manhã e fim de tarde",
        pin: [64, 90],
        interests: ["bichos", "trilha"],
      },
      {
        id: "mesa",
        title: "Sopa que se come de garfo",
        line: "Sopa paraguaia: milho, queijo e cebola em fatia.",
        tuc: "Chamam de sopa só para confundir turista. Peça junto com um peixe de rio.",
        media: img("x/bonito-comida", "Fatias de sopa paraguaia sobre uma tábua"),
        price: "R$ 40 a 110 por refeição",
        pin: [60, 32],
        interests: ["comida", "cultura"],
      },
    ],
    story: {
      media: img("bonito-2", "Interior de gruta com água azul"),
      beats: [
        ["Antes", "Terra indígena e depois de fazendas de gado."],
        ["Anos 1990", "Passeios passam a ser guiados e com vagas limitadas."],
        ["Hoje", "Referência em ecoturismo, com cultura pantaneira e tereré."],
      ],
    },
  },
  {
    id: "gramado",
    town: "Centro de Gramado",
    arrival: {
      line: "Neblina, madeira e cheiro de chocolate.",
      tuc: "Trouxe um casaco? Eu tenho penas, você não tem essa sorte.",
      media: img("gramado", "Lago Negro cercado de pinheiros"),
    },
    scenes: [
      {
        id: "lago",
        title: "Pedalinho no Lago Negro",
        line: "Cisnes, hortênsias e pinheiros em volta.",
        tuc: "Pedalar em cisne de plástico é brega? É. Todo mundo ama? Também.",
        media: img("gramado-3", "Pedalinhos em forma de cisne no Lago Negro"),
        price: "R$ 40 a 80",
        duration: "cerca de 1 h",
        when: "o ano todo",
        pin: [60, 64],
        interests: ["agua", "frio"],
      },
      {
        id: "catedral",
        title: "A Catedral de Pedra, em Canela",
        line: "A vizinha de Gramado guarda o cartão-postal da serra.",
        tuc: "Fica ainda mais bonita iluminada. Chegue no fim da tarde e espere acender.",
        media: img("x/gramado-catedral", "Catedral de Pedra de Canela sob céu com nuvens"),
        price: "entrada livre",
        duration: "cerca de 1 h",
        when: "o ano todo",
        pin: [82, 52],
        interests: ["cultura"],
      },
      {
        id: "caracol",
        title: "Cascata do Caracol",
        line: "Um fio de água de mais de cem metros no meio da mata.",
        tuc: "Do mirante dá para ver o vale inteiro. Se a neblina cobrir, espere dez minutos: ela costuma passear.",
        media: img("x/gramado-caracol", "Cascata do Caracol vista do alto, entre a mata"),
        price: "R$ 30 a 90",
        duration: "meio dia",
        when: "o ano todo",
        pin: [86, 20],
        interests: ["cachoeira", "trilha"],
      },
      {
        id: "natal",
        title: "Noites de Natal Luz",
        line: "No fim do ano a cidade inteira vira cenário.",
        tuc: "É lindo e é lotado, as duas coisas. Se vier nessa época, reserve com bastante antecedência.",
        media: img("x/gramado-natal", "Rua de Gramado decorada com luzes de Natal à noite"),
        price: "ruas livres; espetáculos pagos à parte",
        duration: "uma noite",
        when: "fim de outubro a meados de janeiro",
        pin: [64, 36],
        interests: ["cultura", "frio"],
      },
      {
        id: "mesa",
        title: "Fondue perto da lareira",
        line: "Queijo, carne e chocolate, sem pressa.",
        tuc: "Meu conselho de amigo: almoce leve. A sequência é longa.",
        media: img("x/gramado-fondue", "Panela de fondue de queijo com pães"),
        price: "R$ 130 a 250 por pessoa",
        pin: [30, 36],
        interests: ["comida", "frio"],
      },
    ],
    story: {
      media: img("gramado-2", "Prédios em estilo europeu no centro de Gramado"),
      beats: [
        ["Século XIX", "Parada de tropeiros no alto da serra."],
        ["1954", "Vira município, já com forte presença alemã e italiana."],
        ["1973", "Começa o Festival de Cinema."],
      ],
    },
  },
  {
    id: "foz",
    town: "Centro de Foz",
    arrival: {
      line: "Você ouve as Cataratas antes de ver.",
      tuc: "Sente a névoa? Guarde o celular num saquinho e deixe o queixo cair à vontade.",
      media: video("foz", "Vídeo da Garganta do Diabo com visitantes no mirante"),
    },
    scenes: [
      {
        id: "passarela",
        title: "Caminhar até a Garganta do Diabo",
        line: "A passarela avança sobre o rio até a névoa te alcançar.",
        tuc: "Com sol, aparece arco-íris. Vá cedo para ter a passarela mais livre.",
        media: img("x/foz-passarela", "Panorâmica das Cataratas com arco-íris"),
        price: "R$ 90 a 130",
        duration: "meio dia",
        when: "o ano todo",
        pin: [60, 90],
        interests: ["cachoeira", "trilha", "agua"],
      },
      {
        id: "barco",
        title: "De barco até debaixo das quedas",
        line: "Ninguém volta seco. Esse é o combinado.",
        tuc: "Leve uma muda de roupa. Eu aviso porque já vi muita gente voltar pingando no ônibus.",
        media: img("x/foz-barco", "Barco com turistas aos pés das quedas, foto do lado argentino"),
        price: "R$ 350 a 450",
        duration: "cerca de 2 h",
        when: "depende do nível do rio",
        pin: [86, 70],
        interests: ["agua", "cachoeira"],
      },
      {
        id: "aves",
        title: "Parque das Aves",
        line: "Viveiros enormes, de pertinho, na entrada das Cataratas.",
        tuc: "EI, É O MEU PRIMO! Tucano-toco, igualzinho a mim, só que menos conversador.",
        media: img("x/foz-aves", "Tucano-toco pousado em um galho no Parque das Aves"),
        price: "R$ 80 a 110",
        duration: "cerca de 2 h",
        when: "o ano todo",
        pin: [58, 66],
        interests: ["bichos"],
      },
      {
        id: "itaipu",
        title: "A gigante Itaipu",
        line: "Uma das maiores hidrelétricas do mundo, vista de perto.",
        tuc: "Quando o vertedouro abre é um espetáculo, mas isso depende do rio. Não vou prometer.",
        media: img("x/foz-itaipu", "Barragem e vertedouro da usina de Itaipu"),
        price: "R$ 50 a 150",
        duration: "meio dia",
        when: "com visita agendada",
        pin: [46, 10],
        interests: ["cultura"],
      },
      {
        id: "marco",
        title: "Três países num fim de tarde",
        line: "Brasil, Argentina e Paraguai no mesmo horizonte.",
        tuc: "Fique até escurecer, que tem show de luz e água.",
        media: img("x/foz-marco", "Marco das Três Fronteiras iluminado à noite"),
        price: "R$ 40 a 70",
        duration: "cerca de 2 h",
        when: "fim de tarde",
        pin: [28, 60],
        interests: ["cultura"],
      },
      {
        id: "mesa",
        title: "Esfiha da fronteira",
        line: "Foz tem uma das maiores comunidades árabes do país.",
        tuc: "Peça variado e finja que é só um lanche.",
        media: img("x/foz-esfiha", "Três esfihas abertas em um prato"),
        price: "R$ 30 a 90 por refeição",
        pin: [38, 28],
        interests: ["comida", "cultura"],
      },
    ],
    story: {
      media: img("foz-2", "Várias quedas das Cataratas do Iguaçu"),
      beats: [
        ["Antes", "Território guarani, que deu nome ao rio: água grande."],
        ["1914", "Foz do Iguaçu vira município."],
        ["1986", "O Parque Nacional do Iguaçu é reconhecido pela UNESCO."],
      ],
    },
  },
  {
    id: "florianopolis",
    town: "Centro de Floripa",
    arrival: {
      line: "Uma ilha onde cada lado tem um mar diferente.",
      tuc: "Olha esse fim de tarde. Se quiser, pode ficar só olhando, eu espero.",
      media: img("florianopolis", "Pôr do sol alaranjado sobre o mar com um barco"),
    },
    scenes: [
      {
        id: "lagoinha",
        title: "Trilha até a Lagoinha do Leste",
        line: "Uma praia sem prédios, alcançada a pé ou de barco.",
        tuc: "A subida cansa e a vista paga tudo. Leve água, lá não tem muita estrutura.",
        media: img("x/floripa-lagoinha", "Praia da Lagoinha do Leste vista do alto do morro"),
        price: "trilha livre",
        duration: "dia inteiro",
        when: "melhor em dia seco",
        pin: [60, 82],
        interests: ["praia", "trilha"],
      },
      {
        id: "ilha",
        title: "Atravessar para a Ilha do Campeche",
        line: "Areia clara e água esverdeada, com visitação controlada.",
        tuc: "O número de visitantes é limitado. No verão, não deixe para a última hora.",
        media: img("x/floripa-ilha", "Praia de areia branca e pedras na Ilha do Campeche"),
        price: "R$ 150 a 250",
        duration: "dia inteiro",
        when: "principalmente no verão",
        pin: [74, 68],
        interests: ["praia", "agua"],
      },
      {
        id: "dunas",
        title: "Descer as dunas de prancha",
        line: "Areia, lagoa e mar na mesma vista.",
        tuc: "Você vai cair. Todo mundo cai. A areia é macia.",
        media: img("x/floripa-dunas", "Dunas com vista para o mar e a vegetação"),
        price: "R$ 30 a 60 a prancha",
        duration: "cerca de 2 h",
        when: "evite o sol do meio-dia",
        pin: [66, 54],
        interests: ["praia"],
      },
      {
        id: "santoantonio",
        title: "Santo Antônio de Lisboa",
        line: "Casario açoriano, namoradeiras na janela e baía calma.",
        tuc: "Repare nas janelas. As namoradeiras já viram mais pôr do sol que nós dois juntos.",
        media: img("x/floripa-santoantonio", "Janela com bonecas namoradeiras em casa açoriana"),
        price: "passeio livre",
        duration: "uma tarde",
        when: "o ano todo",
        pin: [36, 26],
        interests: ["cultura"],
      },
      {
        id: "mesa",
        title: "Ostras direto do cultivo",
        line: "Santa Catarina lidera a produção de ostras no país.",
        tuc: "Nunca provou? Comece pela gratinada. É a porta de entrada.",
        media: img("x/floripa-ostra", "Ostra gratinada servida na concha"),
        price: "R$ 60 a 160 por refeição",
        pin: [40, 76],
        interests: ["comida", "praia"],
      },
    ],
    story: {
      media: img("x/floripa-ponte", "Ponte Hercílio Luz sobre o mar"),
      beats: [
        ["Século XVIII", "Chegam os açorianos, com a pesca e a renda de bilro."],
        ["1894", "Nossa Senhora do Desterro passa a se chamar Florianópolis."],
        ["1926", "A ponte Hercílio Luz liga a ilha ao continente."],
      ],
    },
  },
  {
    id: "veadeiros",
    town: "Alto Paraíso",
    arrival: {
      line: "Cerrado, pedra antiga e água gelada.",
      tuc: "Escuta isso. Cachoeira de um lado, passarinho do outro. Eu me sinto em casa.",
      media: video("veadeiros", "Vídeo de cachoeira caindo em poço esverdeado na Chapada"),
    },
    scenes: [
      {
        id: "santabarbara",
        title: "O azul de Santa Bárbara",
        line: "Em território Kalunga, com guia da comunidade.",
        tuc: "Essa cor é de verdade. O guia local é obrigatório e as histórias dele são metade do passeio.",
        media: img("x/veadeiros-santabarbara", "Cachoeira Santa Bárbara com poço azul-turquesa"),
        price: "R$ 80 a 180",
        duration: "dia inteiro",
        when: "cor mais bonita na seca",
        pin: [66, 12],
        interests: ["cachoeira", "agua", "cultura"],
      },
      {
        id: "valedalua",
        title: "Andar no Vale da Lua",
        line: "A água passou milênios esculpindo essas pedras.",
        tuc: "Parece outro planeta. Cuidado na época de chuva: o rio sobe de repente.",
        media: video("valedalua", "Vídeo das rochas cinzentas esculpidas do Vale da Lua"),
        price: "R$ 30 a 60",
        duration: "cerca de 2 h",
        when: "na seca é mais seguro",
        pin: [36, 60],
        interests: ["trilha", "agua"],
      },
      {
        id: "saltos",
        title: "Os Saltos do Rio Preto",
        line: "Trilha dentro do parque até o mirante das quedas.",
        tuc: "É uma caminhada de respeito. Boné, água e calçado de trilha.",
        media: img("x/veadeiros-salto", "Duas quedas altas do Salto do Rio Preto"),
        price: "R$ 40 a 80",
        duration: "meio dia ou mais",
        when: "abril a setembro",
        pin: [28, 46],
        interests: ["cachoeira", "trilha"],
      },
      {
        id: "noite",
        title: "Noite de céu aberto",
        line: "Longe das luzes, o cerrado acende por cima.",
        tuc: "Aqui eu falo baixo. Deite, espere os olhos acostumarem e conte estrelas.",
        media: img("x/veadeiros-noite", "Pessoas em volta de fogueira sob céu estrelado"),
        price: "R$ 0 a 150",
        duration: "uma noite",
        when: "céu mais limpo na seca",
        pin: [32, 70],
        interests: ["cultura"],
      },
      {
        id: "mesa",
        title: "Sabores do cerrado",
        line: "Baru, pequi e cagaita em prato e sorvete.",
        tuc: "Baru torrado é vício. Pequi a gente raspa com o dente, NUNCA morde.",
        media: img("x/veadeiros-baru", "Castanhas de baru sobre um prato branco"),
        price: "R$ 40 a 100 por refeição",
        pin: [70, 46],
        interests: ["comida"],
      },
    ],
    story: {
      media: img("veadeiros", "Duas quedas d'água entre paredões e mata"),
      beats: [
        ["Século XVIII", "Comunidades quilombolas Kalunga se formam nos vales."],
        ["1912", "Garimpo de cristal movimenta a região."],
        ["1961", "Nasce o parque nacional."],
      ],
    },
  },
];

export const worldById = (id: string) => WORLDS.find((w) => w.id === id);
