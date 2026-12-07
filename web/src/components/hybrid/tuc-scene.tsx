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
export type Company = "solo" | "casal" | "familia";

export function chapterFor(path: string, step: number, company: Company): Chapter | null {
  const id = destinationOf(path);
  const d = id ? byId(id) : undefined;
  // Scene pages (/destino/bonito/flutuacao) tell their own story; the four steps belong to the city page only.
  if (id && path.split("/").filter(Boolean).length > 3) return null;
  if (d) {
    const s = Math.min(Math.max(step, 0), 3);
    const months = d.bestMonths.length ? ` Melhor época: ${d.bestMonths.map((m) => MONTHS[m].toLowerCase()).slice(0, 3).join(", ")}.` : "";
    const love = s === 0 && company === "casal" ? " Eu e a Tuca aprovamos para casais." : s === 0 && company === "familia" ? " A Tuca e os filhotes aprovam para a família." : "";
    return { key: `${d.id}:${s}`, line: `${STEP_LINES[s](d.name)}${s === 0 ? months : ""}${love}` };
  }
  if (path === "/viajometro") return { key: "home", line: "Oi, eu sou o Tuc! Vou voar com você até a viagem certa." };
  if (path.startsWith("/viajometro/destinos")) {
    const who = company === "familia" ? " A Tuca e os filhotes vieram junto." : company === "casal" ? " A Tuca veio junto." : "";
    return { key: `destinos:${company}`, line: `Cada cartão é um destino. Filtre por mês e orçamento para ver quem combina.${who}` };
  }
  if (path.startsWith("/viajometro/comparar")) return { key: "comparar", line: "Em dúvida entre dois? Compare lado a lado." };
  return null;
}


/** The home perch is rooted in the screen's bottom edge (trunk, rock, post, wall), so it never floats over the page. */
const LEAF = "M0 0C22-30 72-32 112 0C72 30 22 28 0 0Z";
const leaf = (x: number, y: number, angle: number, scale: number, fill: string, i: number) => (
  <g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <g className="tuc-folha" style={{ animationDelay: `${i * -1.1}s` }}>
      <path d={LEAF} fill={fill} />
      <path d="M4 0C40-3 70-3 104 0" fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.25" />
    </g>
  </g>
);

function Art({ kind }: { kind: SceneKind }) {
  switch (kind) {
    case "praia":
      return (
        <>
          <rect x="0" y="112" width="440" height="30" fill="#4cb5c9" opacity="0.55" />
          <path d="M0 150V134C80 126 160 138 240 130S380 124 440 132V150Z" fill="#f0d9a2" />
          <path d="M0 150V144C90 138 180 148 260 142S400 140 440 146V150Z" fill="#e2c391" />
          <rect x="300" y="86" width="10" height="52" rx="2" fill="#7d5c36" />
          <rect x="412" y="86" width="10" height="48" rx="2" fill="#7d5c36" />
          {[[430, 78, -75], [432, 76, -20], [430, 80, 30], [428, 82, -125]].map(([x, y, a], i) => (
            <path key={i} d="M0 0C30-20 70-18 96 6C60-2 30 0 0 0Z" transform={`translate(${x} ${y}) rotate(${a})`} fill={i % 2 ? "#2f8f5f" : "#1f7a55"} className="tuc-folha" style={{ animationDelay: `${i * -0.8}s` }} />
          ))}
          <rect x="226" y="82" width="214" height="12" rx="6" fill="#b8905c" />
          <rect x="226" y="82" width="214" height="4" rx="2" fill="#e2c391" />
        </>
      );
    case "serra":
      return (
        <>
          <path d="M250 150C300 138 380 136 440 142V150Z" fill="#f4f7f8" />
          <rect x="408" y="56" width="22" height="94" fill="#4f3622" />
          <path d="M419 6L446 52H430L452 78H386L408 52H392Z" fill="#1f5a3c" />
          <path d="M419 6L428 22H410Z M392 52L402 52L398 60Z" fill="#fff" opacity="0.85" />
          <path d="M440 82C400 80.5 340 80 300 81.5C268 83 246 82.5 232 85Q224 87 230 91C262 97 330 102 440 106Z" fill="#4f3622" />
          <path d="M440 83C400 81.5 340 81 300 82.5C268 84 246 83.5 234 86" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
          {[[256, 92], [286, 98], [318, 99], [350, 99]].map(([x, y], i) => <path key={i} d={`M${x} ${y}l-6 12 6-4 6 4z`} fill="#1f5a3c" />)}
        </>
      );
    case "agua":
      return (
        <>
          <path d="M196 150L212 118C222 102 238 90 254 86C264 84 274 83.5 288 83.5H440V150Z" fill="#6c7778" />
          <path d="M254 86C264 84 274 83.5 288 83.5H440V90C400 88 340 90 288 90C270 90 258 92 246 98Z" fill="#8f9a9a" />
          <path d="M206 128C230 118 270 124 300 120S380 114 440 120V126C380 120 320 126 290 126S230 124 206 134Z" fill="#2f3a3b" opacity="0.35" />
          <path d="M240 88c10-6 24-6 36-2c12-4 26-4 40 0c-14 5-30 5-44 3c-12 4-24 4-32-1Z" fill="#5d8f3d" opacity="0.9" />
          {[420, 428, 436].map((x, i) => <path key={x} d={`M${x} 88V150`} stroke="#bfe6f2" strokeWidth="3.2" strokeLinecap="round" className="tuc-agua" style={{ animationDelay: `${i * -0.3}s` }} />)}
          <ellipse cx="426" cy="148" rx="26" ry="6" fill="#fff" opacity="0.55" />
        </>
      );
    case "cerrado":
      return (
        <>
          <circle cx="372" cy="58" r="22" fill="#ffb347" opacity="0.55" />
          <path d="M200 150C260 144 340 146 440 142V150Z" fill="#c9a05a" />
          <path d="M404 150C400 126 394 110 398 92L416 90C414 108 420 126 424 150Z" fill="#5a3818" />
          <path d="M440 84C400 83 340 82 300 83.5C268 85 246 84.5 232 87Q224 88.5 230 92.5C262 99 330 104 440 108Z" fill="#8a5a2a" />
          <path d="M440 85C400 84 340 83 300 84.5" fill="none" stroke="#f2c27a" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          {[250, 280, 440, 426, 214].map((x, i) => <path key={x} d={`M${x} 146C${x - 3} 132 ${x - 6} 124 ${x - 10} 116M${x} 146C${x} 132 ${x + 2} 122 ${x + 5} 114M${x} 146C${x + 3} 134 ${x + 8} 126 ${x + 12} 120`} fill="none" stroke="#d9a441" strokeWidth="2" strokeLinecap="round" className="tuc-folha" style={{ animationDelay: `${i * -0.7}s` }} />)}
          {leaf(250, 88, -150, 0.38, "#7a9a3a", 0)}
        </>
      );
    case "colonial":
      return (
        <>
          <rect x="252" y="100" width="188" height="50" fill="#f6ead3" />
          <path d="M332 150V128C332 116 352 116 352 128V150Z" fill="#6a2410" />
          <path d="M268 150V132C268 124 284 124 284 132V150Z M396 150V132C396 124 412 124 412 132V150Z" fill="#cdb98f" />
          <path d="M236 102L252 84.5H440V102Z" fill="#c4562a" />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${252 + i * 22} 102C${256 + i * 22} 108 ${266 + i * 22} 108 ${270 + i * 22} 102`} fill="none" stroke="#8a3216" strokeWidth="2" />)}
          <path d="M240 101L252 86H440" fill="none" stroke="#ffb48a" strokeWidth="1.6" opacity="0.6" />
          <g transform="translate(418 116)"><path d="M0 0H3V8" stroke="#6a2410" strokeWidth="2" fill="none" /><path d="M-8 20C-8 10 -4 6 0 6S8 10 8 20Z" fill="#e8b24a" /></g>
        </>
      );
    default:
      return (
        <>
          <path d="M404 150C400 126 396 108 400 88L440 84V150Z" fill="#4a2d17" />
          <path d="M392 150C396 140 400 132 402 126L404 150Z" fill="#33200f" />
          <ellipse cx="426" cy="64" rx="26" ry="18" fill="#1f6b4a" />
          <ellipse cx="410" cy="76" rx="18" ry="12" fill="#2f8f5f" />
          <path d="M440 84C400 83 340 82 300 83.5C268 85 246 84.5 232 87Q224 88.5 230 92.5C262 99 330 104 440 108Z" fill="#6b4223" />
          <path d="M440 85C400 84 340 83 300 84.5C268 86 246 85.5 234 88" fill="none" stroke="#d3a06a" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <g fill="none" stroke="#54321a" strokeLinecap="round"><path d="M300 90C294 100 290 108 282 116" strokeWidth="5" /><path d="M264 86C254 80 248 78 238 74" strokeWidth="4" /></g>
          {[[238, 87, -150, 0.5, "#2f8f5f"], [248, 91, 150, 0.45, "#1f6b4a"], [234, 82, -110, 0.5, "#3a9a63"], [268, 84, -120, 0.4, "#2f8f5f"]].map(([x, y, a, sc, f], i) => leaf(x as number, y as number, a as number, sc as number, f as string, i))}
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

export function Scene({ kind, width, height }: { kind: SceneKind; width: number; height: number }) {
  return (
    <svg viewBox="0 0 440 150" className="absolute right-0 bottom-0" style={{ width, height }} aria-hidden="true" data-tuc-scene={kind}>
      <Art kind={kind} />
    </svg>
  );
}
