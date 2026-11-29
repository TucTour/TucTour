import fs from 'fs';
import path from 'path';

const layers = [
  {
    n: 1,
    name: 'Transacional Direta',
    cc: 14,
    rc: 5,
    split: [3, 3, 3, 2, 3],
    routes: [
      ['reservar guia ouro preto privativo', 'passeio suv minas cadastur', 'contratar guia tiradentes'],
      ['lancha capitolio credenciada delfurnas', 'passeio cânions furnas 2 pessoas', 'expedição 4x4 canastra'],
      ['ingresso inhotim com transfer', 'roteiro barroco ouro preto mariana', 'combo maria fumaça tiradentes'],
      ['passaporte vip 4 dias barroco', 'pacote circuito minas bora viajar'],
      ['transfer confins ouro preto', 'guia elite minas gerais', '12 passeios op catalogo'],
    ],
    paths: [
      '/ouro-preto/reservar-passeios-privativos',
      '/capitolio/lancha-credenciada',
      '/inhotim/transfer-privativo',
      '/minas/passaporte-vip-4-dias',
      '/confins/transfer-ouro-preto',
    ],
    h1: [
      'Reservar passeios barrocos privativos',
      'Lancha DelFurnas credenciada',
      'Inhotim com SUV privativo',
      'Passaporte VIP — 4 dias barroco',
      'Transfer CNF x Ouro Preto',
    ],
  },
  {
    n: 2,
    name: 'Batalhas A vs B',
    cc: 16,
    rc: 6,
    split: [3, 3, 3, 3, 2, 2],
    routes: [
      ['ouro preto ou tiradentes', 'capitolio ou canastra', 'inhotim ou ouro preto'],
      ['mariana ou ouro preto passeio', 'mina passagem ou chico rei', 'congonhas ou caraça'],
      ['lancha capitolio ou 4x4 mirante', 'trilha do sol ou lagoa azul', 'casca danta ou cânions'],
      ['ficar ouro preto ou tiradentes', 'ficar capitolio ou bh', 'belo horizonte hub inhotim'],
      ['agência ou guia minas', 'bora viajar ouro preto'],
      ['semana chuva capitolio ou barroco', 'op04 mirante ou igrejas segunda'],
    ],
    paths: [
      '/minas/comparativo-sub-polos',
      '/minas/comparativo-mariana-ouro-preto',
      '/capitolio/comparativo-lancha-4x4',
      '/minas/comparativo-onde-ficar',
      '/minas/comparativo-agencia-guia',
      '/minas/comparativo-chuva-plano-b',
    ],
    h1: [
      'Ouro Preto, Tiradentes ou Capitólio?',
      'Mariana ou centro histórico OP?',
      'Lancha ou 4x4 nos cânions?',
      'Onde hospedar no circuito',
      'Agência vs guia Cadastur',
      'Chuva: barroco ou lago',
    ],
  },
  {
    n: 3,
    name: 'Sazonal Mês a Mês / Seca vs Chuva ZCAS',
    cc: 18,
    rc: 3,
    split: [6, 6, 6],
    routes: [
      [
        'melhor época ouro preto',
        'julho inverno seco minas',
        'maio seca capitolio',
        'dezembro chuva zcas',
        'janeiro cabeça dágua capitolio',
        'multilicador 0.86 1.30 minas',
      ],
      [
        'outubro cachoeiras minas',
        'abril semana santa barroca',
        'junho corpus christi tapetes',
        'agosto festival gastronomia tiradentes',
        'novembro seguro climático c5',
        'fevereiro carnaval ouro preto',
      ],
      [
        'temperatura ouro preto inverno',
        'chuva 30mm bloqueio trilha',
        'segurança cânions percentual mês',
        '1576mm inmet minas',
        'estação seca maio setembro',
        'zcas novembro março minas',
      ],
    ],
    paths: ['/minas/melhor-epoca', '/minas/calendario-eventos-sazonal', '/minas/clima-seguranca-canion'],
    h1: ['Melhor mês no circuito', 'Eventos e estações', 'Clima e segurança cânions'],
  },
  {
    n: 4,
    name: 'Igrejas, Cânions, Inhotim & Canastra',
    cc: 20,
    rc: 5,
    split: [4, 4, 4, 4, 4],
    routes: [
      [
        'igreja são francisco ouro preto',
        'aleijadinho profetas congonhas',
        'matriz tiradentes santo antônio',
        'orgão mariana schnitger',
      ],
      [
        'cânions de furnas lancha',
        'lagoa azul capitolio',
        'paredões quartzito 50 metros',
        'cascata eco parque',
      ],
      [
        'instituto inhotim brumadinho',
        'galeria adriana varejão',
        'quarta grátis inhotim',
        'museu arte contemporânea latam',
      ],
      [
        'serra canastra casca danta',
        'nascente são francisco',
        'queijo canastra patrimônio',
        'parque nacional canastra 4x4',
      ],
      [
        'mina passagem trolley',
        'lavras novas vilarejo',
        'maria fumaça tiradentes sjdr',
        'estrada real fazendas históricas',
      ],
    ],
    paths: [
      '/minas/barroco-igrejas-unesco',
      '/capitolio/canions-furnas',
      '/inhotim/roteiro-completo',
      '/canastra/expedicao-casca-danta',
      '/estrada-real-minas-passagem',
    ],
    h1: [
      'Barroco e Aleijadinho',
      'Cânions de Furnas',
      'Instituto Inhotim',
      'Serra da Canastra',
      'Mina da Passagem e trem',
    ],
  },
  {
    n: 5,
    name: 'Roteiros & Dias Semana',
    cc: 12,
    rc: 2,
    split: [6, 6],
    routes: [
      [
        'roteiro 3 dias ouro preto',
        'roteiro 5 dias minas barroco',
        'roteiro 7 dias circuito completo',
        '4 dias op01 op02 op03 op04',
        'bate volta inhotim bh',
        'separar sub polos minas',
      ],
      [
        'igrejas fecham segunda iphan',
        'inhotim fechado seg ter',
        'maria fumaça sexta domingo',
        'op04 mirante segunda',
        'mina passagem aberta segunda',
        'trem reservar 15 dias',
      ],
    ],
    paths: ['/minas/roteiros-3-7-dias', '/minas/passeios-dia-semana'],
    h1: ['Roteiros 3 a 7 dias', 'Segunda, trem e Inhotim'],
  },
  {
    n: 6,
    name: 'Perfis & Acessibilidade',
    cc: 12,
    rc: 2,
    split: [6, 6],
    routes: [
      [
        'passeio família ouro preto',
        'lua mel tiradentes',
        'idoso ladeiras ouro preto',
        'casal inhotim privativo',
        'gestante capitolio lancha',
        'aventura 4x4 canastra',
      ],
      [
        'cadeirante inhotim acessível',
        'op01 ladeira apoio',
        'op07 trem acessível',
        'op12 transfer cadeirante',
        'gestante vibração 4x4 vetado',
        'colete obrigatório lancha',
      ],
    ],
    paths: ['/minas/passeios-perfil-familia', '/minas/acessibilidade-ladeiras'],
    h1: ['Família, casal e aventura', 'Cadeirante, gestante e lancha'],
  },
  {
    n: 7,
    name: 'Onde Ficar & Distâncias Sub-Polos',
    cc: 14,
    rc: 2,
    split: [7, 7],
    routes: [
      [
        'hotel ouro preto centro histórico',
        'pousada tiradentes largo forras',
        'capitolio escarpas lago',
        'bh savassi base minas',
        'pod op01 pickup 08h',
        'distância ouro preto tiradentes 155km',
        'proibido bate volta capitolio',
      ],
      [
        'lavras novas hospedagem',
        'brumadinho inhotim hotel',
        'são joão del rei pousada',
        'canastra são roque minas',
        'hub confins aeroporto',
        '330 km ouro preto capitolio',
        'frota independente sub polo',
      ],
    ],
    paths: ['/minas/onde-ficar-sub-polos', '/minas/distancias-logistica'],
    h1: ['Micro-zonas e pods OP', 'Distâncias e frota local'],
  },
  {
    n: 8,
    name: 'Orçamento & Segurança DelFurnas',
    cc: 10,
    rc: 1,
    split: [10],
    routes: [
      [
        'quanto gastar 5 dias minas',
        'preço justo suv ouro preto',
        'orçamento casal capitolio',
        'comparar agência 2390',
        'passaporte vip 1610',
        'del furnas 50 metros paredão',
        'chuva 30mm bloqueio 19h',
        '58 guias elite minas',
        'escassez extrema minas',
        'pix pagar guia cadastur',
      ],
    ],
    paths: ['/minas/orcamento-seguranca-delfurnas'],
    h1: ['Orçamento, DelFurnas e escassez'],
  },
  {
    n: 9,
    name: 'Megaeventos',
    cc: 8,
    rc: 1,
    split: [8],
    routes: [
      [
        'semana santa ouro preto 1.30',
        '21 abril tiradentes feriado',
        'festival inverno ouro preto julho',
        'réveillon capitolio lago',
        'mostra cinema tiradentes janeiro',
        'bike fest tiradentes junho',
        'festival gastronomia agosto 1.32',
        'carnaval universitário ouro preto 1.45',
      ],
    ],
    paths: ['/minas/megaeventos-barroco'],
    h1: ['Semana Santa, Bike Fest e Réveillon'],
  },
  {
    n: 10,
    name: 'Estrada Real & Queijos',
    cc: 6,
    rc: 1,
    split: [6],
    routes: [
      [
        'estrada real roteiro guiado',
        'degustação queijo canastra',
        'cachaça alambique minas',
        'fazenda histórica estrada real',
        'op04 queijo cachaça mirante',
        'op11 queijo unesco canastra',
      ],
    ],
    paths: ['/minas/estrada-real-queijos'],
    h1: ['Estrada Real, queijo e cachaça'],
  },
];

let out = `// Arquitetura SEO — Ouro Preto, Tiradentes & Capitólio (130 → 28 rotas)

import type { SeoArchitectureLayer, SeoSearchCluster } from './types';

const cluster = (id: string, kw: string, intent: SeoSearchCluster['intent'] = 'INFORMATIVO'): SeoSearchCluster => ({
  clusterId: id,
  primaryKeyword: kw,
  intent,
});

export const SEO_ARCHITECTURE_10_LAYERS_OP: SeoArchitectureLayer[] = [
`;

let globalC = 0;
let globalR = 0;
for (const L of layers) {
  out += `  {\n    layerNumber: ${L.n},\n    layerName: '${L.name}',\n    clusterCount: ${L.cc},\n    routeCount: ${L.rc},\n    canonicalRoutes: [\n`;
  for (let r = 0; r < L.rc; r++) {
    globalR++;
    const routeId = `OP-SEO-R${String(globalR).padStart(2, '0')}`;
    const kws = L.routes[r];
    const intent = L.n === 1 ? 'TRANSACIONAL' : L.n === 2 ? 'COMPARATIVO' : 'INFORMATIVO';
    out += `      {\n        routeId: '${routeId}',\n        canonicalPath: '${L.paths[r]}',\n        h1Title: '${L.h1[r].replace(/'/g, "\\'")}',\n        jsonLdTypes: ['TouristDestination', 'FAQPage', 'BreadcrumbList'],\n        clusters: [\n`;
    for (const kw of kws) {
      globalC++;
      const cId = `OP-L${L.n}-C${String(globalC - layers.slice(0, L.n - 1).reduce((a, x) => a + x.cc, 0)).padStart(2, '0')}`;
      // fix cluster id per layer
    }
  }
}

// rewrite with correct per-layer cluster ids
globalC = 0;
globalR = 0;
out = `// Arquitetura SEO — Ouro Preto, Tiradentes & Capitólio (130 → 28 rotas)

import type { SeoArchitectureLayer, SeoSearchCluster } from './types';

const cluster = (id: string, kw: string, intent: SeoSearchCluster['intent'] = 'INFORMATIVO'): SeoSearchCluster => ({
  clusterId: id,
  primaryKeyword: kw,
  intent,
});

export const SEO_ARCHITECTURE_10_LAYERS_OP: SeoArchitectureLayer[] = [
`;

for (const L of layers) {
  let layerC = 0;
  out += `  {\n    layerNumber: ${L.n},\n    layerName: '${L.name.replace(/'/g, "\\'")}',\n    clusterCount: ${L.cc},\n    routeCount: ${L.rc},\n    canonicalRoutes: [\n`;
  for (let r = 0; r < L.rc; r++) {
    globalR++;
    const routeId = `OP-SEO-R${String(globalR).padStart(2, '0')}`;
    const kws = L.routes[r];
    const defaultIntent = L.n === 1 ? 'TRANSACIONAL' : L.n === 2 ? 'COMPARATIVO' : 'INFORMATIVO';
    out += `      {\n        routeId: '${routeId}',\n        canonicalPath: '${L.paths[r]}',\n        h1Title: '${L.h1[r].replace(/'/g, "\\'")}',\n        jsonLdTypes: ['TouristDestination', 'FAQPage', 'BreadcrumbList'],\n        clusters: [\n`;
    for (const kw of kws) {
      layerC++;
      const cId = `OP-L${L.n}-C${String(layerC).padStart(2, '0')}`;
      const useIntent =
        kw.includes('comparar') || kw.includes(' ou ') ? 'COMPARATIVO' : defaultIntent;
      out += `          cluster('${cId}', '${kw.replace(/'/g, "\\'")}', '${useIntent}'),\n`;
    }
    out += `        ],\n      },\n`;
  }
  out += `    ],\n  },\n`;
}
out += `];\n`;

const target = path.join(process.cwd(), 'src/data/cities/ouro-preto-tiradentes-capitolio-mg-seo-architecture.ts');
fs.writeFileSync(target, out, 'utf8');
console.log('Wrote', target, 'clusters', globalC, 'routes', globalR);