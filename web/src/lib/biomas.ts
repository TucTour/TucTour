/* Temas TucTour por bioma (porta fiel de biomas.js do design). Cada tema sobrescreve SÓ cores,
   textura e ilustração; a estrutura das telas é a mesma. */

export type BiomaId = "neutro" | "amazonia" | "cerrado" | "mata" | "caatinga" | "pantanal" | "pampa";

export type FormaDoPoleiro = { x: number; y: number; w: number; h: number; r: string; c: string; rot: number };

export type TemaDeBioma = {
  nome: string;
  sub: string;
  cena: string;
  bg: string;
  surface: string;
  soft: string;
  line: string;
  ink: string;
  muted: string;
  action: string;
  actionHover: string;
  onAction: string;
  highlight: string;
  highlightSoft: string;
  decor: string;
  decor2: string;
  textura: string;
  poleiro: string;
  ilustracao: string;
  formas: FormaDoPoleiro[];
  pouso: [number, number];
};

export const TEMAS: Record<BiomaId, TemaDeBioma> = {
    neutro: {
      nome: 'Neutro', sub: 'Tema-base TucTour', cena: 'Céu de tucano-toco',
      bg: '#fcf9f2', surface: '#ffffff', soft: '#f4efe3', line: 'rgba(1,30,105,.12)',
      ink: '#011e69', muted: '#3d4f7c', action: '#011e69', actionHover: '#0137a1', onAction: '#ffffff',
      highlight: '#b84209', highlightSoft: '#fdeee4', decor: '#f97316', decor2: '#c4a068',
      textura: 'radial-gradient(circle at 1px 1px, rgba(196,160,104,.22) 1px, transparent 1.6px) 0 0/22px 22px',
      poleiro: 'Galho genérico', ilustracao: 'Sol creme + galho simples',
      formas: [
        { x: 6, y: 62, w: 150, h: 10, r: '6px', c: '#8a6a4a', rot: -3 },
        { x: 110, y: 50, w: 34, h: 6, r: '4px', c: '#8a6a4a', rot: -28 },
        { x: 132, y: 30, w: 16, h: 16, r: '50%', c: '#e6d2a4', rot: 0 }
      ], pouso: [0.38, 62]
    },
    amazonia: {
      nome: 'Amazônia', sub: 'Floresta e rios', cena: 'Galho de sumaúma sobre o rio',
      bg: '#f4f6f0', surface: '#ffffff', soft: '#e5eee3', line: 'rgba(12,42,34,.13)',
      ink: '#0c2a22', muted: '#3e5a50', action: '#0b5d47', actionHover: '#084a39', onAction: '#ffffff',
      highlight: '#6d3a73', highlightSoft: '#f1e6f1', decor: '#2f8f5b', decor2: '#8a4f92',
      textura: 'repeating-linear-gradient(115deg, rgba(47,143,91,.08) 0 1px, transparent 1px 14px), repeating-linear-gradient(65deg, rgba(47,143,91,.05) 0 1px, transparent 1px 23px)',
      poleiro: 'Galho de sumaúma', ilustracao: 'Folhas largas + cipó + rio',
      formas: [
        { x: 0, y: 60, w: 160, h: 11, r: '8px 40px 40px 8px', c: '#5a3b23', rot: -4 },
        { x: 104, y: 70, w: 4, h: 36, r: '2px', c: '#3f7a4c', rot: 8 },
        { x: 10, y: 34, w: 30, h: 18, r: '0 80% 0 80%', c: '#2f8f5b', rot: -20 },
        { x: 34, y: 42, w: 24, h: 14, r: '0 80% 0 80%', c: '#5fae7a', rot: 18 },
        { x: 124, y: 38, w: 28, h: 16, r: '80% 0 80% 0', c: '#2f8f5b', rot: 24 },
        { x: 96, y: 100, w: 18, h: 10, r: '0 80% 0 80%', c: '#5fae7a', rot: -10 }
      ], pouso: [0.5, 60]
    },
    cerrado: {
      nome: 'Cerrado', sub: 'Savana e chapadas', cena: 'Galho torto de ipê-amarelo',
      bg: '#faf6ec', surface: '#ffffff', soft: '#f2e9d2', line: 'rgba(46,31,18,.13)',
      ink: '#2e1f12', muted: '#65503c', action: '#8a4510', actionHover: '#6f370c', onAction: '#ffffff',
      highlight: '#7a5b00', highlightSoft: '#fbf1c9', decor: '#e0b100', decor2: '#a8623a',
      textura: 'radial-gradient(circle at 3px 3px, rgba(168,98,58,.16) 1.2px, transparent 1.9px) 0 0/18px 18px, radial-gradient(circle at 9px 12px, rgba(224,177,0,.18) 1.6px, transparent 2.3px) 0 0/31px 29px',
      poleiro: 'Ipê-amarelo', ilustracao: 'Ipê florido + chapada ao fundo',
      formas: [
        { x: 4, y: 64, w: 82, h: 10, r: '6px', c: '#6b4a2e', rot: 8 },
        { x: 76, y: 66, w: 80, h: 9, r: '6px', c: '#6b4a2e', rot: -14 },
        { x: 128, y: 34, w: 16, h: 16, r: '50%', c: '#e0b100', rot: 0 },
        { x: 142, y: 46, w: 12, h: 12, r: '50%', c: '#f0cb3a', rot: 0 },
        { x: 118, y: 48, w: 10, h: 10, r: '50%', c: '#f0cb3a', rot: 0 },
        { x: 10, y: 48, w: 13, h: 13, r: '50%', c: '#e0b100', rot: 0 },
        { x: 24, y: 58, w: 9, h: 9, r: '50%', c: '#f0cb3a', rot: 0 }
      ], pouso: [0.46, 66]
    },
    mata: {
      nome: 'Mata Atlântica', sub: 'Serra e litoral', cena: 'Bromélia num galho úmido',
      bg: '#f3f7f5', surface: '#ffffff', soft: '#ddeae5', line: 'rgba(16,40,58,.13)',
      ink: '#10283a', muted: '#45606b', action: '#11695a', actionHover: '#0c5347', onAction: '#ffffff',
      highlight: '#a62e4c', highlightSoft: '#fbe8ed', decor: '#3e9a74', decor2: '#d6476a',
      textura: 'radial-gradient(circle at 50% 100%, transparent 14px, rgba(62,154,116,.10) 14px 15px, transparent 15px) 0 0/34px 20px',
      poleiro: 'Galho com bromélia', ilustracao: 'Bromélias + neblina de serra',
      formas: [
        { x: 0, y: 62, w: 160, h: 10, r: '6px', c: '#4d3826', rot: 2 },
        { x: 112, y: 40, w: 10, h: 24, r: '0 80% 0 80%', c: '#3e9a74', rot: -24 },
        { x: 124, y: 38, w: 10, h: 26, r: '80% 0 80% 0', c: '#3e9a74', rot: 18 },
        { x: 118, y: 34, w: 8, h: 18, r: '50% 50% 20% 20%', c: '#d6476a', rot: 0 },
        { x: 16, y: 72, w: 6, h: 22, r: '3px', c: '#6faf93', rot: -6 }
      ], pouso: [0.4, 62]
    },
    caatinga: {
      nome: 'Caatinga', sub: 'Sertão e pedra', cena: 'Topo de mandacaru',
      bg: '#fbf5ee', surface: '#ffffff', soft: '#f2e3d3', line: 'rgba(58,35,23,.13)',
      ink: '#3a2317', muted: '#6e5243', action: '#9a3b1b', actionHover: '#7c2f15', onAction: '#ffffff',
      highlight: '#3c6656', highlightSoft: '#e3efe9', decor: '#c96b3c', decor2: '#6f9b84',
      textura: 'repeating-linear-gradient(30deg, rgba(150,90,60,.09) 0 1px, transparent 1px 26px), repeating-linear-gradient(-48deg, rgba(150,90,60,.07) 0 1px, transparent 1px 37px)',
      poleiro: 'Mandacaru', ilustracao: 'Mandacaru + lajedo + sol baixo',
      formas: [
        { x: 66, y: 30, w: 26, h: 90, r: '13px 13px 4px 4px', c: '#3c6656', rot: 0 },
        { x: 34, y: 54, w: 18, h: 40, r: '9px 9px 6px 6px', c: '#4f7d6b', rot: 0 },
        { x: 40, y: 86, w: 34, h: 12, r: '0 0 0 10px', c: '#4f7d6b', rot: 0 },
        { x: 106, y: 46, w: 18, h: 36, r: '9px 9px 6px 6px', c: '#4f7d6b', rot: 0 },
        { x: 86, y: 74, w: 30, h: 12, r: '0 0 10px 0', c: '#4f7d6b', rot: 0 },
        { x: 20, y: 110, w: 120, h: 8, r: '4px', c: '#d8b89c', rot: 0 }
      ], pouso: [0.49, 30]
    },
    pantanal: {
      nome: 'Pantanal', sub: 'Planície alagada', cena: 'Mourão do píer na água',
      bg: '#f3f6f4', surface: '#ffffff', soft: '#dfeaec', line: 'rgba(17,48,74,.13)',
      ink: '#11304a', muted: '#4a6273', action: '#1b5d88', actionHover: '#154a6d', onAction: '#ffffff',
      highlight: '#a8401a', highlightSoft: '#fbe9e1', decor: '#4a95b8', decor2: '#d65a2a',
      textura: 'repeating-linear-gradient(0deg, rgba(74,149,184,.10) 0 1px, transparent 1px 12px)',
      poleiro: 'Mourão do píer', ilustracao: 'Espelho d’água + aguapés',
      formas: [
        { x: 66, y: 40, w: 22, h: 72, r: '4px 4px 2px 2px', c: '#7a5a3e', rot: 0 },
        { x: 64, y: 38, w: 26, h: 6, r: '3px', c: '#5f4430', rot: 0 },
        { x: 0, y: 100, w: 160, h: 3, r: '2px', c: '#4a95b8', rot: 0 },
        { x: 18, y: 108, w: 110, h: 2, r: '2px', c: '#8fc0d6', rot: 0 },
        { x: 112, y: 92, w: 20, h: 10, r: '50% 50% 0 0', c: '#5c9a6e', rot: 0 }
      ], pouso: [0.5, 38]
    },
    pampa: {
      nome: 'Pampa', sub: 'Campos e coxilhas', cena: 'Moirão de cerca no campo',
      bg: '#f6f6f0', surface: '#ffffff', soft: '#e7eadc', line: 'rgba(30,43,40,.13)',
      ink: '#1e2b28', muted: '#52605a', action: '#3e6a34', actionHover: '#315529', onAction: '#ffffff',
      highlight: '#84532a', highlightSoft: '#f3ebdf', decor: '#8fae5a', decor2: '#b98552',
      textura: 'repeating-linear-gradient(176deg, rgba(143,174,90,.10) 0 1px, transparent 1px 30px)',
      poleiro: 'Moirão de cerca', ilustracao: 'Coxilhas + cerca + céu aberto',
      formas: [
        { x: 0, y: 64, w: 160, h: 2, r: '1px', c: '#9a8a74', rot: 0 },
        { x: 0, y: 84, w: 160, h: 2, r: '1px', c: '#9a8a74', rot: 0 },
        { x: 68, y: 44, w: 18, h: 72, r: '3px', c: '#84532a', rot: 0 },
        { x: 6, y: 56, w: 10, h: 60, r: '2px', c: '#a07049', rot: 0 },
        { x: 140, y: 56, w: 10, h: 60, r: '2px', c: '#a07049', rot: 0 },
        { x: 0, y: 112, w: 160, h: 6, r: '50% 50% 0 0', c: '#8fae5a', rot: 0 }
      ], pouso: [0.48, 44]
    }
  };

export const ORDEM_DOS_BIOMAS: BiomaId[] = ["neutro", "amazonia", "cerrado", "mata", "caatinga", "pantanal", "pampa"];

/** Variáveis CSS do tema (aplicadas na raiz da tela; as cores trocam com transição). */
export function varsDoBioma(id: BiomaId): Record<string, string> {
  const t = TEMAS[id];
  return {
    "--tt-bg": t.bg,
    "--tt-surface": t.surface,
    "--tt-soft": t.soft,
    "--tt-line": t.line,
    "--tt-ink": t.ink,
    "--tt-muted": t.muted,
    "--tt-action": t.action,
    "--tt-action-hover": t.actionHover,
    "--tt-on-action": t.onAction,
    "--tt-highlight": t.highlight,
    "--tt-highlight-soft": t.highlightSoft,
    "--tt-decor": t.decor,
    "--tt-decor-2": t.decor2,
    "--tt-texture": t.textura,
  };
}
