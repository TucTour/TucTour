// Arquitetura SEO — Polo João Pessoa (10 camadas, 120 clusters → 26 rotas canônicas)
// Consumido por JOAO_PESSOA_MASTER_CONFIG.seoArchitecture10Layers

import type { SeoArchitectureLayer, SeoSearchCluster } from './types';

export type { SeoArchitectureLayer, SeoCanonicalRoute, SeoSearchCluster } from './types';

const cluster = (id: string, kw: string, intent: SeoSearchCluster['intent'] = 'INFORMATIVO'): SeoSearchCluster => ({
  clusterId: id,
  primaryKeyword: kw,
  intent,
});

export const SEO_ARCHITECTURE_10_LAYERS_JP: SeoArchitectureLayer[] = [
  {
    layerNumber: 1,
    layerName: 'Transacional Direta',
    clusterCount: 12,
    routeCount: 5,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R01',
        canonicalPath: '/joao-pessoa/reservar-passeios-privativos',
        h1Title: 'Reservar passeios privativos em João Pessoa com guia Cadastur',
        jsonLdTypes: ['TouristDestination', 'FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L1-C01', 'reservar passeio joão pessoa online', 'TRANSACIONAL'),
          cluster('L1-C02', 'contratar guia joão pessoa hoje', 'TRANSACIONAL'),
          cluster('L1-C03', 'passeio privativo casal joão pessoa', 'TRANSACIONAL'),
        ],
      },
      {
        routeId: 'JP-SEO-R02',
        canonicalPath: '/joao-pessoa/preco-buggy-litoral-sul-conde',
        h1Title: 'Preço do Buggy no Litoral Sul (Conde) — tabela atualizada',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L1-C04', 'preço buggy conde 2026', 'TRANSACIONAL'),
          cluster('L1-C05', 'buggy litoral sul quanto custa', 'TRANSACIONAL'),
          cluster('L1-C06', 'passeio buggy coqueirinho valor casal', 'TRANSACIONAL'),
        ],
      },
      {
        routeId: 'JP-SEO-R03',
        canonicalPath: '/joao-pessoa/catamara-piscinas-naturais',
        h1Title: 'Catamarã Picãozinho e Seixas — reserva e maré baixa',
        jsonLdTypes: ['TouristDestination', 'FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L1-C07', 'catamarã picãozinho preço', 'TRANSACIONAL'),
          cluster('L1-C08', 'piscinas naturais seixas ingresso', 'TRANSACIONAL'),
        ],
      },
      {
        routeId: 'JP-SEO-R04',
        canonicalPath: '/joao-pessoa/guia-cadastur-oficial',
        h1Title: 'Guias de turismo credenciados em João Pessoa (Cadastur)',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L1-C09', 'guia turismo joão pessoa cadastur', 'TRANSACIONAL'),
          cluster('L1-C10', 'contratar guia credenciado paraíba', 'TRANSACIONAL'),
        ],
      },
      {
        routeId: 'JP-SEO-R05',
        canonicalPath: '/joao-pessoa/passaporte-vip-4-dias',
        h1Title: 'Passaporte VIP — roteiro de 4 dias em João Pessoa',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L1-C11', 'pacote 4 dias joão pessoa preço', 'TRANSACIONAL'),
          cluster('L1-C12', 'roteiro completo férias jp', 'TRANSACIONAL'),
        ],
      },
    ],
  },
  {
    layerNumber: 2,
    layerName: 'Batalhas A vs B',
    clusterCount: 14,
    routeCount: 5,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R06',
        canonicalPath: '/joao-pessoa/comparativo-buggy-vs-quadriciclo',
        h1Title: 'Buggy Litoral Sul vs Quadriciclo Praia Bela — qual escolher?',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L2-C01', 'buggy ou quadriciclo conde', 'COMPARATIVO'),
          cluster('L2-C02', 'praia bela buggy vs quadriciclo', 'COMPARATIVO'),
          cluster('L2-C03', 'melhor passeio litoral sul jp', 'COMPARATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R07',
        canonicalPath: '/joao-pessoa/comparativo-picaozinho-vs-seixas',
        h1Title: 'Picãozinho vs Seixas — catamarãs e marés',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L2-C04', 'picãozinho ou seixas melhor', 'COMPARATIVO'),
          cluster('L2-C05', 'catamarã tambaú vs cabo branco', 'COMPARATIVO'),
          cluster('L2-C06', 'piscinas naturais jp comparação', 'COMPARATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R08',
        canonicalPath: '/joao-pessoa/comparativo-jacare-vs-areia-vermelha',
        h1Title: 'Jacaré ao pôr do sol vs Ilha de Areia Vermelha',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L2-C07', 'jacaré ou areia vermelha', 'COMPARATIVO'),
          cluster('L2-C08', 'litoral norte cabedelo roteiro', 'COMPARATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R09',
        canonicalPath: '/joao-pessoa/comparativo-lucena-vs-conde',
        h1Title: 'Lucena (Caminho de Moisés) vs Conde — extremos da Paraíba',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L2-C09', 'lucena ou conde passeio', 'COMPARATIVO'),
          cluster('L2-C10', 'caminho de moisés vale a pena', 'COMPARATIVO'),
          cluster('L2-C11', 'norte ou sul joão pessoa', 'COMPARATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R10',
        canonicalPath: '/joao-pessoa/comparativo-agencia-vs-guia-direto',
        h1Title: 'Agência tradicional vs reserva direta com guia Bora Viajar!',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L2-C12', 'agência ou guia local joão pessoa', 'COMPARATIVO'),
          cluster('L2-C13', 'passeio na areia ou online', 'COMPARATIVO'),
          cluster('L2-C14', 'bora viajar ou receptivo hotel', 'COMPARATIVO'),
        ],
      },
    ],
  },
  {
    layerNumber: 3,
    layerName: 'Sazonal Mês a Mês, Chuva e Marés',
    clusterCount: 18,
    routeCount: 3,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R11',
        canonicalPath: '/joao-pessoa/melhor-epoca-visitar',
        h1Title: 'Melhor época para visitar João Pessoa — mês a mês',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L3-C01', 'melhor mês joão pessoa', 'INFORMATIVO'),
          cluster('L3-C02', 'joão pessoa em janeiro', 'INFORMATIVO'),
          cluster('L3-C03', 'joão pessoa em outubro maré', 'INFORMATIVO'),
          cluster('L3-C04', 'temporada alta jp', 'INFORMATIVO'),
          cluster('L3-C05', 'verão paraíba praias', 'INFORMATIVO'),
          cluster('L3-C06', 'junho são joão jp', 'INFORMATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R12',
        canonicalPath: '/joao-pessoa/chuva-plano-b',
        h1Title: 'João Pessoa na chuva — Plano B e City Tour',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L3-C07', 'joão pessoa chove muito', 'INFORMATIVO'),
          cluster('L3-C08', 'passeio chuva joão pessoa', 'INFORMATIVO'),
          cluster('L3-C09', 'abril maio turismo pb', 'INFORMATIVO'),
          cluster('L3-C10', 'city tour histórico chuva', 'INFORMATIVO'),
          cluster('L3-C11', 'areia brejo dia nublado', 'INFORMATIVO'),
          cluster('L3-C12', 'selo seguro climático bora viajar', 'INFORMATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R13',
        canonicalPath: '/joao-pessoa/tabuas-mare-cabedelo',
        h1Title: 'Tábua de marés Cabedelo — Picãozinho, Seixas e Lucena',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L3-C13', 'maré baixa picãozinho hoje', 'INFORMATIVO'),
          cluster('L3-C14', 'maré seixas horário', 'INFORMATIVO'),
          cluster('L3-C15', 'caminho de moisés maré', 'INFORMATIVO'),
          cluster('L3-C16', 'maré astronômica extrema jp', 'INFORMATIVO'),
          cluster('L3-C17', 'porto cabedelo dhn maré', 'INFORMATIVO'),
          cluster('L3-C18', 'piscinas naturais maré 0.4m', 'INFORMATIVO'),
        ],
      },
    ],
  },
  {
    layerNumber: 4,
    layerName: 'Micro-Locais e Praias',
    clusterCount: 18,
    routeCount: 4,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R14',
        canonicalPath: '/joao-pessoa/praias-litoral-sul-conde',
        h1Title: 'Praias do Litoral Sul — Coqueirinho, Tabatinga e Tambaba',
        jsonLdTypes: ['TouristDestination', 'BreadcrumbList'],
        clusters: [
          cluster('L4-C01', 'praia coqueirinho conde', 'INFORMATIVO'),
          cluster('L4-C02', 'mirante dedo de deus', 'INFORMATIVO'),
          cluster('L4-C03', 'tambaba praia', 'INFORMATIVO'),
          cluster('L4-C04', 'falésias arapuca', 'INFORMATIVO'),
          cluster('L4-C05', 'praia bela conde', 'INFORMATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R15',
        canonicalPath: '/joao-pessoa/orla-joao-pessoa-cabo-branco',
        h1Title: 'Orla de João Pessoa — Cabo Branco, Tambaú e Manaíra',
        jsonLdTypes: ['TouristDestination', 'BreadcrumbList'],
        clusters: [
          cluster('L4-C06', 'orla cabo branco', 'INFORMATIVO'),
          cluster('L4-C07', 'ponta do seixas', 'INFORMATIVO'),
          cluster('L4-C08', 'praia tambaú hotéis', 'INFORMATIVO'),
          cluster('L4-C09', 'farol do cabo branco', 'INFORMATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R16',
        canonicalPath: '/joao-pessoa/cabedelo-jacare-forte',
        h1Title: 'Cabedelo, Forte Santa Catarina e Praia do Jacaré',
        jsonLdTypes: ['TouristDestination', 'BreadcrumbList'],
        clusters: [
          cluster('L4-C10', 'forte santa catarina cabedelo', 'INFORMATIVO'),
          cluster('L4-C11', 'praia do jacaré pôr do sol', 'INFORMATIVO'),
          cluster('L4-C12', 'bolero de ravel jacaré', 'INFORMATIVO'),
          cluster('L4-C13', 'ilha areia vermelha cabedelo', 'INFORMATIVO'),
          cluster('L4-C14', 'intermares praia', 'INFORMATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R17',
        canonicalPath: '/joao-pessoa/lucena-caminho-moises',
        h1Title: 'Lucena — Caminho de Moisés e Costa do Conde Norte',
        jsonLdTypes: ['TouristDestination', 'BreadcrumbList'],
        clusters: [
          cluster('L4-C15', 'caminho de moisés lucena', 'INFORMATIVO'),
          cluster('L4-C16', 'praia fagundes maré baixa', 'INFORMATIVO'),
          cluster('L4-C17', 'balsa cabedelo costinha', 'INFORMATIVO'),
          cluster('L4-C18', 'santuário nossa senhora guia', 'INFORMATIVO'),
        ],
      },
    ],
  },
  {
    layerNumber: 5,
    layerName: 'Roteiros por Duração e Dias da Semana',
    clusterCount: 10,
    routeCount: 2,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R18',
        canonicalPath: '/joao-pessoa/roteiro-3-5-7-dias',
        h1Title: 'Roteiros de 3, 5 e 7 dias em João Pessoa',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L5-C01', 'roteiro 3 dias joão pessoa', 'INFORMATIVO'),
          cluster('L5-C02', 'roteiro 5 dias paraíba', 'INFORMATIVO'),
          cluster('L5-C03', 'roteiro 7 dias litoral pb', 'INFORMATIVO'),
          cluster('L5-C04', 'fim de semana joão pessoa', 'INFORMATIVO'),
          cluster('L5-C05', 'o que fazer jp 4 dias', 'INFORMATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R19',
        canonicalPath: '/joao-pessoa/passeios-segunda-a-domingo',
        h1Title: 'Passeios por dia da semana — demanda e preços (C2/C3)',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L5-C06', 'passeio segunda joão pessoa', 'INFORMATIVO'),
          cluster('L5-C07', 'passeio sábado jp preço', 'INFORMATIVO'),
          cluster('L5-C08', 'feriado passeio cabedelo', 'INFORMATIVO'),
          cluster('L5-C09', 'quinta sexta roteiro jp', 'INFORMATIVO'),
          cluster('L5-C10', 'carnaval joão pessoa passeios', 'INFORMATIVO'),
        ],
      },
    ],
  },
  {
    layerNumber: 6,
    layerName: 'Perfis, Acessibilidade e Restrições',
    clusterCount: 12,
    routeCount: 2,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R20',
        canonicalPath: '/joao-pessoa/passeios-casal-melos',
        h1Title: 'Passeios românticos para casal em João Pessoa',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L6-C01', 'passeio romântico joão pessoa', 'INFORMATIVO'),
          cluster('L6-C02', 'lua de mel paraíba', 'INFORMATIVO'),
          cluster('L6-C03', 'pôr do sol casal jacaré', 'INFORMATIVO'),
          cluster('L6-C04', 'buggy casal conde', 'INFORMATIVO'),
          cluster('L6-C05', 'melhor passeio casal jp', 'INFORMATIVO'),
          cluster('L6-C06', 'fotos praia casal conde', 'INFORMATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R21',
        canonicalPath: '/joao-pessoa/acessibilidade-familia-gestante',
        h1Title: 'Passeios acessíveis — família, idosos e gestantes',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L6-C07', 'passeio idoso joão pessoa', 'INFORMATIVO'),
          cluster('L6-C08', 'passeio criança bebê jp', 'INFORMATIVO'),
          cluster('L6-C09', 'gestante pode buggy', 'INFORMATIVO'),
          cluster('L6-C10', 'cadeirante joão pessoa passeio', 'INFORMATIVO'),
          cluster('L6-C11', 'catamarã rampa jacaré', 'INFORMATIVO'),
          cluster('L6-C12', 'city tour suv climatizado', 'INFORMATIVO'),
        ],
      },
    ],
  },
  {
    layerNumber: 7,
    layerName: 'Onde Ficar e Logística Urbana',
    clusterCount: 10,
    routeCount: 2,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R22',
        canonicalPath: '/joao-pessoa/onde-ficar-tambaú-cabo-branco',
        h1Title: 'Onde ficar em João Pessoa — Tambaú, Cabo Branco e Manaíra',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L7-C01', 'hotel tambaú melhor bairro', 'INFORMATIVO'),
          cluster('L7-C02', 'ficar cabo branco ou tambaú', 'INFORMATIVO'),
          cluster('L7-C03', 'bessa intermares hospedagem', 'INFORMATIVO'),
          cluster('L7-C04', 'orla joão pessoa hotéis', 'INFORMATIVO'),
          cluster('L7-C05', 'pod hotel embarque passeio', 'INFORMATIVO'),
        ],
      },
      {
        routeId: 'JP-SEO-R23',
        canonicalPath: '/joao-pessoa/logistica-transfer-aeroporto',
        h1Title: 'Transfer aeroporto Castro Pinto e logística urbana',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L7-C06', 'transfer aeroporto joão pessoa preço', 'TRANSACIONAL'),
          cluster('L7-C07', 'aeroporto bayeux até orla', 'INFORMATIVO'),
          cluster('L7-C08', 'uber ou transfer jp', 'COMPARATIVO'),
          cluster('L7-C09', 'av cabo branco bloqueio 5h', 'INFORMATIVO'),
          cluster('L7-C10', 'embarque passeio hotel horário', 'INFORMATIVO'),
        ],
      },
    ],
  },
  {
    layerNumber: 8,
    layerName: 'Orçamento, Pix e Antigolpe',
    clusterCount: 10,
    routeCount: 1,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R24',
        canonicalPath: '/joao-pessoa/orcamento-pix-seguro-antigolpe',
        h1Title: 'Quanto gastar em João Pessoa — Pix, preços justos e antigolpe',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L8-C01', 'quanto custa ficar 5 dias jp', 'INFORMATIVO'),
          cluster('L8-C02', 'orçamento casal joão pessoa', 'INFORMATIVO'),
          cluster('L8-C03', 'pagar passeio pix guia', 'INFORMATIVO'),
          cluster('L8-C04', 'golpe passeio praia jp', 'INFORMATIVO'),
          cluster('L8-C05', 'preço justo buggy conde', 'INFORMATIVO'),
          cluster('L8-C06', 'tabela preço cadastur jp', 'INFORMATIVO'),
          cluster('L8-C07', 'economia passaporte vip', 'INFORMATIVO'),
          cluster('L8-C08', 'comparar agência 1650', 'COMPARATIVO'),
          cluster('L8-C09', 'taxa plataforma bora viajar', 'INFORMATIVO'),
          cluster('L8-C10', 'micro alta temporada 1.45', 'INFORMATIVO'),
        ],
      },
    ],
  },
  {
    layerNumber: 9,
    layerName: 'Megaeventos Locais e Feriados',
    clusterCount: 8,
    routeCount: 1,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R25',
        canonicalPath: '/joao-pessoa/eventos-reveillon-carnaval-festas',
        h1Title: 'Réveillon, Carnaval, Festa das Neves e São João em João Pessoa',
        jsonLdTypes: ['FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L9-C01', 'réveillon joão pessoa orla', 'INFORMATIVO'),
          cluster('L9-C02', 'carnaval jp bloqueio orla', 'INFORMATIVO'),
          cluster('L9-C03', 'muriçocas folia rua', 'INFORMATIVO'),
          cluster('L9-C04', 'festa das neves centro histórico', 'INFORMATIVO'),
          cluster('L9-C05', 'são joão joão pessoa junho', 'INFORMATIVO'),
          cluster('L9-C06', 'feriado 15 novembro jp', 'INFORMATIVO'),
          cluster('L9-C07', 'semana santa jp passeios', 'INFORMATIVO'),
          cluster('L9-C08', 'maré ouro outubro novembro', 'INFORMATIVO'),
        ],
      },
    ],
  },
  {
    layerNumber: 10,
    layerName: 'Bate-Voltas e Corredor Regional',
    clusterCount: 8,
    routeCount: 1,
    canonicalRoutes: [
      {
        routeId: 'JP-SEO-R26',
        canonicalPath: '/joao-pessoa/bate-volta-regiao-nordeste',
        h1Title: 'Bate-voltas saindo de João Pessoa — Recife, Natal e Serras',
        jsonLdTypes: ['TouristDestination', 'FAQPage', 'BreadcrumbList'],
        clusters: [
          cluster('L10-C01', 'bate volta recife joão pessoa', 'INFORMATIVO'),
          cluster('L10-C02', 'campina grande bate volta', 'INFORMATIVO'),
          cluster('L10-C03', 'areia pb engenhos', 'INFORMATIVO'),
          cluster('L10-C04', 'cupira serra jp', 'INFORMATIVO'),
          cluster('L10-C05', 'corredor litoral nordeste', 'INFORMATIVO'),
          cluster('L10-C06', 'piranhas alagoas de jp', 'INFORMATIVO'),
          cluster('L10-C07', 'litoral sul conde a pipa', 'INFORMATIVO'),
          cluster('L10-C08', 'combo jp cabedelo conde', 'INFORMATIVO'),
        ],
      },
    ],
  },
];