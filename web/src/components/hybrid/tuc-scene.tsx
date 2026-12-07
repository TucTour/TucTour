import { byId, MONTHS } from "@/data/tuc/destinations";

import { sceneKindOf, type SceneKind } from "@/lib/tuc/scene-kind";

export type { SceneKind };

export const destinationOf = (path: string) => /^\/viajometro\/destino\/([^/]+)/.exec(path)?.[1] ?? null;

/** The scenery follows what the destination is like (see sceneKindOf), so a new city needs no entry here. */
export const sceneFor = (path: string): SceneKind => {
  const id = destinationOf(path);
  const d = id ? byId(id) : undefined;
  return d ? sceneKindOf(d) : "mata";
};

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
  if (path === "/viajometro") {
    const who = company === "familia" ? " A Tuca e os filhotes vão junto!" : company === "casal" ? " A Tuca vem comigo!" : "";
    return { key: `home:${company}`, line: `Oi, eu sou o Tuc! Vou voar com você até a viagem certa.${who}` };
  }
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
const flower = (x: number, y: number, scale: number, petal = "#ffb347", i = 0) => (
  <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
    {[0, 72, 144, 216, 288].map((angle) => <ellipse key={angle} cx="0" cy="-9" rx="6.5" ry="9" fill={petal} transform={`rotate(${angle})`} />)}
    <circle r="4.5" fill="#b84209" />
  </g>
);
const cloud = (x: number, y: number, s: number, i: number) => (
  <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity="0.85"><g className="tuc-deriva" style={{ animationDelay: `${i * -3}s` }}><ellipse cx="0" cy="0" rx="22" ry="8" fill="#fff" /><ellipse cx="14" cy="-5" rx="14" ry="8" fill="#fff" /><ellipse cx="-12" cy="-4" rx="11" ry="6" fill="#fff" /></g></g>
);

function Art({ kind }: { kind: SceneKind }) {
  switch (kind) {
    case "praia":
      return (
        <>
          <circle cx="262" cy="62" r="16" fill="#ffd27a" opacity="0.85" />
          {cloud(300, 40, 0.8, 0)}
          <rect x="0" y="108" width="440" height="34" fill="#4cb5c9" opacity="0.5" />
          <path d="M0 112H440" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
          <path d="M344 112l10-22 10 22Z" fill="#fff" /><path d="M354 90V112" stroke="#7d5c36" strokeWidth="1.5" />
          <g className="tuc-onda"><path d="M0 122c20-5 40 5 60 0s40-5 60 0 40 5 60 0 40-5 60 0 40 5 60 0 40-5 60 0 40 5 60 0 40-5 60 0" fill="none" stroke="#fff" strokeWidth="2" opacity="0.6" /></g>
          <path d="M0 150V134C80 126 160 138 240 130S380 124 440 132V150Z" fill="#f0d9a2" />
          <path d="M0 150V144C90 138 180 148 260 142S400 140 440 146V150Z" fill="#e2c391" />
          <path d="M230 138c6-4 12-4 18 0l-9 6Z" fill="#ff8f6b" /><circle cx="270" cy="146" r="3" fill="#fff" opacity="0.8" />
          <rect x="300" y="86" width="10" height="52" rx="2" fill="#7d5c36" />
          <rect x="412" y="86" width="10" height="48" rx="2" fill="#7d5c36" />
          <path d="M310 104H412M310 118H412" stroke="#c9a56c" strokeWidth="2.5" opacity="0.85" />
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
          <path d="M120 150L190 96L230 126L282 80L340 124L392 92L440 118V150Z" fill="#9fb3c4" opacity="0.5" />
          <path d="M282 80l10 12-10-3-10 3Z M190 96l8 10-8-2-8 2Z" fill="#fff" opacity="0.8" />
          <path d="M0 126H440V138H0Z" fill="#fff" opacity="0.25" className="tuc-deriva" />
          {[[262, 20], [300, 8], [344, 30], [380, 12], [420, 24], [326, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#fff" className="tuc-queda" style={{ animationDelay: `${i * -0.8}s` }} />)}
          <path d="M250 150C300 138 380 136 440 142V150Z" fill="#f4f7f8" />
          <g transform="translate(262 108)"><path d="M0 18V0L14-10L28 0V18Z" fill="#a8431f" /><path d="M-4 2L14-14L32 2Z" fill="#5b2a14" /><rect x="10" y="6" width="8" height="12" fill="#ffd27a" /><rect x="21" y="-14" width="5" height="9" fill="#5b2a14" /><circle cx="24" cy="-20" r="3" fill="#fff" opacity="0.6" className="tuc-deriva" /></g>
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
          <path d="M150 150C170 120 190 104 214 92C240 80 262 78 288 78H330V150Z" fill="#3f5a4a" opacity="0.5" />
          <path d="M196 150L212 118C222 102 238 90 254 86C264 84 274 83.5 288 83.5H440V150Z" fill="#6c7778" />
          <path d="M254 86C264 84 274 83.5 288 83.5H440V90C400 88 340 90 288 90C270 90 258 92 246 98Z" fill="#8f9a9a" />
          <path d="M206 128C230 118 270 124 300 120S380 114 440 120V126C380 120 320 126 290 126S230 124 206 134Z" fill="#2f3a3b" opacity="0.35" />
          <path d="M240 88c10-6 24-6 36-2c12-4 26-4 40 0c-14 5-30 5-44 3c-12 4-24 4-32-1Z" fill="#5d8f3d" opacity="0.9" />
          <g transform="translate(296 83)"><path d="M0 0C-2-10 0-16 2-22M6 0C8-8 10-12 14-18" stroke="#5d8f3d" strokeWidth="2" fill="none" strokeLinecap="round" /><ellipse cx="2" cy="-24" rx="3" ry="5" fill="#a56b3f" /></g>
          {[420, 428, 436].map((x, i) => <path key={x} d={`M${x} 88V150`} stroke="#bfe6f2" strokeWidth="3.2" strokeLinecap="round" className="tuc-agua" style={{ animationDelay: `${i * -0.3}s` }} />)}
          <ellipse cx="426" cy="148" rx="26" ry="6" fill="#fff" opacity="0.55" />
          <path d="M392 146C396 120 410 112 430 114" fill="none" stroke="#ffe08a" strokeWidth="2" opacity="0.5" /><path d="M396 146C400 124 412 118 430 120" fill="none" stroke="#9fe0ff" strokeWidth="2" opacity="0.5" />
          {[[232, 112], [248, 104], [262, 116]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#ffe9a8" className="tuc-pisca" style={{ animationDelay: `${i * -0.9}s` }} />)}
        </>
      );
    case "cerrado":
      return (
        <>
          <circle cx="372" cy="58" r="22" fill="#ffb347" opacity="0.55" />
          <path d="M120 150C170 120 230 128 290 118S400 104 440 112V150Z" fill="#b98a4a" opacity="0.55" />
          <path d="M200 150C260 144 340 146 440 142V150Z" fill="#c9a05a" />
          <path d="M404 150C400 126 394 110 398 92L416 90C414 108 420 126 424 150Z" fill="#5a3818" />
          <g transform="translate(330 150)"><path d="M0 0C-2-30 0-44 2-52" stroke="#4a2d12" strokeWidth="3" fill="none" /><path d="M2-52C-14-56-26-48-30-40M2-52C16-58 28-50 32-42M2-52C-6-66 4-72 10-64M2-52C8-62 -4-68-10-62" stroke="#5d7a2a" strokeWidth="2.2" fill="none" strokeLinecap="round" /></g>
          <path d="M440 84C400 83 340 82 300 83.5C268 85 246 84.5 232 87Q224 88.5 230 92.5C262 99 330 104 440 108Z" fill="#8a5a2a" />
          <path d="M440 85C400 84 340 83 300 84.5" fill="none" stroke="#f2c27a" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          {[250, 280, 440, 426, 214].map((x, i) => <path key={x} d={`M${x} 146C${x - 3} 132 ${x - 6} 124 ${x - 10} 116M${x} 146C${x} 132 ${x + 2} 122 ${x + 5} 114M${x} 146C${x + 3} 134 ${x + 8} 126 ${x + 12} 120`} fill="none" stroke="#d9a441" strokeWidth="2" strokeLinecap="round" className="tuc-folha" style={{ animationDelay: `${i * -0.7}s` }} />)}
          {[[360, 20], [388, 6], [420, 30], [300, 12]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="3" ry="1.8" fill="#f2c200" className="tuc-queda" style={{ animationDelay: `${i * -1.1}s` }} />)}
          {leaf(250, 88, -150, 0.38, "#7a9a3a", 0)}
        </>
      );
    case "colonial":
      return (
        <>
          <g fill="#d9c7a0" opacity="0.7"><rect x="150" y="86" width="40" height="64" /><path d="M150 86L170 70L190 86Z" /><rect x="196" y="100" width="34" height="50" /></g>
          <g transform="translate(190 52)" fill="#e9dcbc"><rect x="0" y="0" width="22" height="98" /><path d="M-2 0L11-18L24 0Z" fill="#b5502c" /><circle cx="11" cy="20" r="6" fill="#6a2410" /></g>
          <rect x="252" y="100" width="188" height="50" fill="#f6ead3" />
          <path d="M332 150V128C332 116 352 116 352 128V150Z" fill="#6a2410" />
          <path d="M268 150V132C268 124 284 124 284 132V150Z M396 150V132C396 124 412 124 412 132V150Z" fill="#cdb98f" />
          <path d="M0 140H440" stroke="#a89572" strokeWidth="0" />
          <path d="M236 102L252 84.5H440V102Z" fill="#c4562a" />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${252 + i * 22} 102C${256 + i * 22} 108 ${266 + i * 22} 108 ${270 + i * 22} 102`} fill="none" stroke="#8a3216" strokeWidth="2" />)}
          <path d="M240 101L252 86H440" fill="none" stroke="#ffb48a" strokeWidth="1.6" opacity="0.6" />
          <g transform="translate(418 116)"><path d="M0 0H3V8" stroke="#6a2410" strokeWidth="2" fill="none" /><path d="M-8 20C-8 10 -4 6 0 6S8 10 8 20Z" fill="#e8b24a" /></g>
          <path d="M258 108C290 118 330 118 364 108" fill="none" stroke="#6a2410" strokeWidth="1" />
          {[[276, 113, "#e4572e"], [296, 117, "#f2c200"], [316, 119, "#2f8f5f"], [336, 119, "#3b82c4"], [356, 116, "#e4572e"]].map(([x, y, f], i) => <path key={i} d={`M${x} ${y}l6 0-3 9z`} fill={f as string} className="tuc-pisca" style={{ animationDelay: `${i * -0.5}s` }} />)}
        </>
      );
    case "dunas":
      return (
        <>
          <circle cx="360" cy="52" r="24" fill="#ffcf6a" opacity="0.75" />
          <path d="M0 150V128C60 100 120 112 180 122S300 96 360 112 420 104 440 108V150Z" fill="#e8c481" />
          <path d="M120 150V134C180 116 250 128 320 118S410 124 440 120V150Z" fill="#d9a85a" />
          <path d="M0 150V140C80 132 160 144 240 138S380 136 440 142V150Z" fill="#ecd29a" />
          <path d="M250 128c20-4 40-3 60 0M296 134c14-3 28-2 42 0" fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.55" />
          <ellipse cx="300" cy="136" rx="26" ry="4" fill="#4cb5c9" opacity="0.7" />
          <rect x="404" y="70" width="12" height="80" rx="3" fill="#7a5530" />
          <path d="M440 84C400 83 340 82 300 83.5C268 85 246 84.5 232 87Q224 88.5 230 92.5C262 99 330 104 440 108Z" fill="#9a6a3a" />
          <path d="M440 85C400 84 340 83 300 84.5" fill="none" stroke="#f2d18a" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          {[[428, 78, -35], [430, 74, 25], [426, 80, 80]].map(([x, y, a], i) => <path key={i} d="M0 0C20-12 46-10 60 4C38 0 18 0 0 0Z" transform={`translate(${x} ${y}) rotate(${a})`} fill="#7a9a3a" className="tuc-folha" style={{ animationDelay: `${i * -0.9}s` }} />)}
          <g className="tuc-deriva">{[[250, 60], [270, 52]].map(([x, y], i) => <path key={i} d={`M${x} ${y}q6-6 12 0q6-6 12 0`} fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.6" />)}</g>
        </>
      );
    case "pantanal":
      return (
        <>
          <path d="M0 150V120H440V150Z" fill="#6aa7a0" opacity="0.6" />
          <path d="M0 150V126C90 118 170 130 250 122S380 120 440 124V150Z" fill="#4f8f86" opacity="0.8" />
          <g className="tuc-onda"><path d="M0 134c30-4 50 4 80 0s50-4 80 0 50 4 80 0 50-4 80 0 50 4 80 0" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.4" /></g>
          {[[262, 132], [306, 138], [352, 130]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx="12" ry="4" fill="#4f8f3d" /><circle cx={x + 3} cy={y - 3} r="3.4" fill="#f9a8c9" /></g>)}
          {[236, 244, 252, 380, 388, 396, 404].map((x, i) => <g key={x} className="tuc-folha" style={{ animationDelay: `${i * -0.6}s` }}><path d={`M${x} 140C${x - 2} 120 ${x} 104 ${x + 3} 92`} stroke="#6b8f3a" strokeWidth="2.4" fill="none" strokeLinecap="round" /><ellipse cx={x + 3} cy="96" rx="2.6" ry="7" fill="#7a4a24" /></g>)}
          <rect x="406" y="84" width="18" height="66" fill="#5a3818" />
          <path d="M440 84C400 83 340 82 300 83.5C268 85 246 84.5 232 87Q224 88.5 230 92.5C262 99 330 104 440 108Z" fill="#6b4223" />
          <path d="M440 85C400 84 340 83 300 84.5" fill="none" stroke="#d3a06a" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <path d="M270 86C262 100 258 108 252 116M300 90C296 104 296 112 290 120" stroke="#7a9a5a" strokeWidth="2" fill="none" strokeLinecap="round" />
          {[[240, 70], [300, 66], [356, 56]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="#ffe9a8" className="tuc-pisca" style={{ animationDelay: `${i * -0.8}s` }} />)}
        </>
      );
    default:
      return (
        <>
          <path d="M404 150C400 126 396 108 400 88L440 84V150Z" fill="#4a2d17" />
          <path d="M392 150C396 140 400 132 402 126L404 150Z" fill="#33200f" />
          <ellipse cx="426" cy="64" rx="26" ry="18" fill="#1f6b4a" />
          <ellipse cx="410" cy="76" rx="18" ry="12" fill="#2f8f5f" />
          <path d="M420 84C418 100 422 112 420 128M432 84C434 104 430 116 434 134" stroke="#2f8f5f" strokeWidth="2" fill="none" strokeLinecap="round" className="tuc-folha" />
          <path d="M440 84C400 83 340 82 300 83.5C268 85 246 84.5 232 87Q224 88.5 230 92.5C262 99 330 104 440 108Z" fill="#6b4223" />
          <path d="M440 85C400 84 340 83 300 84.5C268 86 246 85.5 234 88" fill="none" stroke="#d3a06a" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <path d="M276 92c8 2 14 8 16 14c-8-2-14-6-16-14Z" fill="#5d8f3d" opacity="0.9" />
          <g fill="none" stroke="#54321a" strokeLinecap="round"><path d="M300 90C294 100 290 108 282 116" strokeWidth="5" /><path d="M264 86C254 80 248 78 238 74" strokeWidth="4" /></g>
          {[[238, 87, -150, 0.5, "#2f8f5f"], [248, 91, 150, 0.45, "#1f6b4a"], [234, 82, -110, 0.5, "#3a9a63"], [268, 84, -120, 0.4, "#2f8f5f"]].map(([x, y, a, sc, f], i) => leaf(x as number, y as number, a as number, sc as number, f as string, i))}
          {flower(256, 78, 0.55, "#ffb347", 0)}{flower(226, 93, 0.4, "#ff7a59", 1)}{flower(330, 80, 0.35, "#ffd166", 2)}
          <g className="tuc-deriva"><path d="M300 44c-6-8-14-6-14 2s8 8 14 4c6 4 14 4 14-4s-8-10-14-2Z" fill="#ff8a3d" opacity="0.9" /><path d="M300 44V52" stroke="#33200f" strokeWidth="1.4" /></g>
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
