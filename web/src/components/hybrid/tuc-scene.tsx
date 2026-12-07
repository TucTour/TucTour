import { byId, MONTHS } from "@/data/tuc/destinations";

/** The scenery behind Tuc's home perch changes with the page: what the traveller is looking at is where he lives. */
export type SceneKind = "mata" | "praia" | "serra" | "agua" | "cerrado" | "colonial";

const BY_DESTINATION: Record<string, SceneKind> = {
  gramado: "serra",
  urubici: "serra",
  florianopolis: "praia",
  milagres: "praia",
  foz: "agua",
  bonito: "agua",
  veadeiros: "cerrado",
  tiradentes: "colonial",
};

export const destinationOf = (path: string) => /^\/viajometro\/destino\/([^/]+)/.exec(path)?.[1] ?? null;

export const sceneFor = (path: string): SceneKind => BY_DESTINATION[destinationOf(path) ?? ""] ?? "mata";

export interface Chapter {
  key: string;
  line: string;
}

const STEP_LINES = [
  (name: string) => `Bem-vindo a ${name}! Vamos conhecer o lugar antes de montar o roteiro.`,
  () => "Escolha o que não pode faltar. Eu distribuo nos dias e você ajusta como quiser.",
  () => "Agora o caminho. São estimativas, não o preço de uma passagem.",
  (name: string) => `Pronto! Está desenhada a sua viagem a ${name}.`,
];

/** One line per page of the story, from real data only. Shown once per visit. */
export function chapterFor(path: string, step: number, couple: boolean): Chapter | null {
  const id = destinationOf(path);
  const d = id ? byId(id) : undefined;
  // Scene pages (/destino/bonito/flutuacao) tell their own story; the four steps belong to the city page only.
  if (id && path.split("/").filter(Boolean).length > 3) return null;
  if (d) {
    const s = Math.min(Math.max(step, 0), 3);
    const months = d.bestMonths.length ? ` Melhor época: ${d.bestMonths.map((m) => MONTHS[m].toLowerCase()).slice(0, 3).join(", ")}.` : "";
    const love = couple && s === 0 ? " Eu e a Tuca aprovamos para casais." : "";
    return { key: `${d.id}:${s}`, line: `${STEP_LINES[s](d.name)}${s === 0 ? months : ""}${love}` };
  }
  if (path === "/viajometro") return { key: "home", line: "Oi, eu sou o Tuc! Vou voar com você até a viagem certa." };
  if (path.startsWith("/viajometro/destinos")) return { key: "destinos", line: "Cada cartão é um destino. Filtre por mês e orçamento para ver quem combina." };
  if (path.startsWith("/viajometro/comparar")) return { key: "comparar", line: "Em dúvida entre dois? Compare lado a lado." };
  return null;
}

const LEAF = "M0 0C22-30 72-32 112 0C72 30 22 28 0 0Z";
const LEAVES: [number, number, number, number, string][] = [
  [238, 87, -150, 0.5, "#2f8f5f"],
  [248, 91, 150, 0.45, "#1f6b4a"],
  [234, 82, -110, 0.5, "#3a9a63"],
  [392, 100, 35, 0.45, "#1f7a55"],
  [268, 84, -120, 0.4, "#2f8f5f"],
];

const LOG = "M440 84C400 83 340 82 300 83.5C268 85 246 84.5 232 87Q224 88.5 230 92.5C262 99 330 104 440 108Z";

const SURFACE: Record<SceneKind, { top: string; mid: string; low: string; shine: string }> = {
  mata: { top: "#9a6a3f", mid: "#6b4223", low: "#301b0c", shine: "#d3a06a" },
  praia: { top: "#e2c391", mid: "#b8905c", low: "#7d5c36", shine: "#fff1d2" },
  serra: { top: "#7a5a3c", mid: "#4f3622", low: "#25170c", shine: "#ffffff" },
  agua: { top: "#8f9a9a", mid: "#5f6b6c", low: "#2f3a3b", shine: "#cfe3e0" },
  cerrado: { top: "#c28a4a", mid: "#8a5a2a", low: "#4a2d12", shine: "#f2c27a" },
  colonial: { top: "#d4673a", mid: "#a8431f", low: "#6a2410", shine: "#ffb48a" },
};

function Decor({ kind }: { kind: SceneKind }) {
  switch (kind) {
    case "praia":
      return (
        <>
          <path d="M0 132C60 122 120 140 180 130S300 124 440 134V150H0Z" fill="#f3dca8" opacity="0.9" />
          <path d="M0 142C70 134 130 148 200 140S330 136 440 144V150H0Z" fill="#4cb5c9" opacity="0.55" />
          {[[392, 84, -70], [404, 82, -20], [398, 88, 30], [386, 90, -120]].map(([x, y, a], i) => (
            <path key={i} d="M0 0C30-20 70-18 96 6C60-2 30 0 0 0Z" transform={`translate(${x} ${y}) rotate(${a})`} fill={i % 2 ? "#2f8f5f" : "#1f7a55"} className="tuc-folha" style={{ animationDelay: `${i * -0.8}s` }} />
          ))}
        </>
      );
    case "serra":
      return (
        <>
          {[[404, 96, 1], [356, 100, 0.8]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <path d="M0 -62L26 -22H10L34 8H-34L-10 -22H-26Z" fill="#1f5a3c" />
              <path d="M0 -62L10 -44H-10Z M-26 -22L-14 -22L-20 -12Z" fill="#fff" opacity="0.85" />
              <rect x="-4" y="8" width="8" height="12" fill="#4f3622" />
            </g>
          ))}
          <path d="M258 83.5C290 82 330 82 380 83C340 80 298 80 258 83.5Z" fill="#fff" opacity="0.9" />
        </>
      );
    case "agua":
      return (
        <>
          {[392, 404, 416, 428].map((x, i) => (
            <path key={x} d={`M${x} 90V150`} stroke="#8fd3e8" strokeWidth="3" strokeLinecap="round" className="tuc-agua" style={{ animationDelay: `${i * -0.3}s` }} />
          ))}
          <path d="M370 150C384 140 440 140 440 150Z" fill="#4cb5c9" opacity="0.5" />
          <path d="M232 87C250 92 262 98 270 104" fill="none" stroke="#5d8f3d" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
        </>
      );
    case "cerrado":
      return (
        <>
          <circle cx="400" cy="70" r="26" fill="#ffb347" opacity="0.7" />
          {[250, 270, 290, 410, 428].map((x, i) => (
            <path key={x} d={`M${x} 108C${x - 4} 96 ${x - 8} 90 ${x - 12 + i} 82M${x} 108C${x} 96 ${x + 2} 88 ${x + 6} 80M${x} 108C${x + 4} 98 ${x + 10} 92 ${x + 14} 86`} fill="none" stroke="#d9a441" strokeWidth="2" strokeLinecap="round" className="tuc-folha" style={{ animationDelay: `${i * -0.7}s` }} />
          ))}
        </>
      );
    case "colonial":
      return (
        <>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${244 + i * 22} 100C${250 + i * 22} 108 ${262 + i * 22} 108 ${268 + i * 22} 100`} fill="none" stroke="#6a2410" strokeWidth="2" opacity="0.6" />
          ))}
          <g transform="translate(398 40)">
            <path d="M0 0H3V30" stroke="#6a2410" strokeWidth="2" fill="none" />
            <path d="M-12 42C-12 26 -6 18 0 18S12 26 12 42Z" fill="#e8b24a" />
            <circle cx="0" cy="45" r="3.2" fill="#6a2410" />
          </g>
        </>
      );
    default:
      return (
        <>
          <g fill="none" stroke="#54321a" strokeLinecap="round">
            <path d="M300 90C294 100 290 108 282 116" strokeWidth="5" />
            <path d="M264 86C254 80 248 78 238 74" strokeWidth="4" />
          </g>
          {LEAVES.map(([x, y, angle, scale, fill], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
              <g className="tuc-folha" style={{ animationDelay: `${i * -1.1}s` }}>
                <path d={LEAF} fill={fill} />
                <path d="M4 0C40-3 70-3 104 0" fill="none" stroke="#a6dc9a" strokeWidth="1.6" opacity="0.55" />
              </g>
            </g>
          ))}
          {[[256, 78, 0.55], [226, 93, 0.4]].map(([x, y, scale], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
              {[0, 72, 144, 216, 288].map((angle) => <ellipse key={angle} cx="0" cy="-9" rx="6.5" ry="9" fill="#ffb347" transform={`rotate(${angle})`} />)}
              <circle r="4.5" fill="#b84209" />
            </g>
          ))}
        </>
      );
  }
}

/** The home perch: a surface at y = 83 under Tuc's feet plus the decoration of the current context. */
export function Scene({ kind, width, height }: { kind: SceneKind; width: number; height: number }) {
  const c = SURFACE[kind];
  return (
    <svg viewBox="0 0 440 150" className="absolute right-0 bottom-0" style={{ width, height }} aria-hidden="true" data-tuc-scene={kind}>
      <defs>
        <linearGradient id="tuc-surface" x1="0" y1="80" x2="0" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.top} />
          <stop offset="0.5" stopColor={c.mid} />
          <stop offset="1" stopColor={c.low} />
        </linearGradient>
      </defs>
      <Decor kind={kind} />
      <path d={LOG} fill="url(#tuc-surface)" />
      <path d="M440 85C400 84 340 83 300 84.5C268 86 246 85.5 234 88" fill="none" stroke={c.shine} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
