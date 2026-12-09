import type { MutableRefObject } from "react";
import {
  TUC_BODY,
  TUC_NECK,
  TUC_TAIL,
  TUC_WING_BACK,
  TUC_WING_FOLDED,
  TUC_WING_OPEN,
} from "./tuc-vector-art";

type Variant = "tuc" | "tuca" | "chick";

/** Tuca is the same drawing in pink. */
const TUCA_COLORS: Record<string, string> = {
  "#0B2063": "#DC3080",
  "#0C1442": "#B8236C",
  "#1A2C66": "#E8408C",
  "#24356F": "#EE5598",
  "#2F4783": "#F26AA6",
  "#0F2361": "#DC3480",
  "#0A1948": "#C42A70",
};

const paint = (variant: Variant, fill: string) =>
  variant === "tuca" ? (TUCA_COLORS[fill.toUpperCase()] ?? fill) : fill;

const rad = (deg: number) => (deg * Math.PI) / 180;

function turn(x: number, y: number, c: readonly [number, number] | readonly number[], cos: number, sin: number): [number, number] {
  const dx = x - c[0];
  const dy = y - c[1];
  return [c[0] + dx * cos - dy * sin, c[1] + dx * sin + dy * cos];
}

/** Path data of one skinned part with the neck and tail bones turned by the given degrees. */
export function skinnedPath(index: number, neckDeg: number, tailDeg: number): string {
  const v = TUC_BODY[index].v;
  const nc = Math.cos(rad(neckDeg));
  const ns = Math.sin(rad(neckDeg));
  const tc = Math.cos(rad(tailDeg));
  const ts = Math.sin(rad(tailDeg));
  const at = (o: number, wo: number): [number, number] => {
    const x = v[o];
    const y = v[o + 1];
    const wn = v[wo];
    const wt = v[wo + 1];
    const [nx, ny] = turn(x, y, TUC_NECK, nc, ns);
    const [tx, ty] = turn(x, y, TUC_TAIL, tc, ts);
    return [x + wn * (nx - x) + wt * (tx - x), y + wn * (ny - y) + wt * (ty - y)];
  };
  const n = v.length / 12;
  const f = (p: [number, number]) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
  let d = `M${f(at(0, 6))}`;
  for (let i = 1; i <= n; i += 1) {
    const prev = (i - 1) * 12;
    const cur = (i % n) * 12;
    d += `C${f(at(prev + 4, prev + 10))} ${f(at(cur + 2, cur + 8))} ${f(at(cur, cur + 6))}`;
  }
  return `${d}Z`;
}

export function TucVectorBody({
  variant,
  pathRefs,
}: {
  variant: Variant;
  pathRefs: MutableRefObject<(SVGPathElement | null)[]>;
}) {
  return (
    <>
      {TUC_BODY.map((part, i) => (
        <path
          key={i}
          ref={(el) => {
            pathRefs.current[i] = el;
          }}
          d={skinnedPath(i, 0, 0)}
          fill={paint(variant, part.fill)}
        />
      ))}
    </>
  );
}

export function TucVectorWing({ kind, variant }: { kind: "folded" | "open" | "back"; variant: Variant }) {
  const parts = kind === "folded" ? TUC_WING_FOLDED : kind === "open" ? TUC_WING_OPEN : TUC_WING_BACK;
  return (
    <>
      {parts.map((p, i) => (
        <path key={i} d={p.d} fill={paint(variant, p.fill)} />
      ))}
    </>
  );
}

/** Joints, in the order the rig turns them. */
export const LEG_JOINTS = ["hip", "knee", "heel", "foot"] as const;
export type LegRefs = Record<(typeof LEG_JOINTS)[number], SVGGElement | null>;

/** Resting leg geometry (hip -> knee -> heel -> toe base), as built in the Rive scene. */
const KNEE = [4.66, 12.67];
const HEEL = [-6.66, 18.33];
const FOOT = [3, 10.5];
const HIP = { back: [146, 204], front: [161, 204] } as const;
const TOES: ReadonlyArray<{ d: string; far: boolean }> = [
  { d: "M0 .5L6 2.5L9 4.8", far: true },
  { d: "M0 .5L-4 3L-6.5 4.8", far: true },
  { d: "M0 .5L8 1.5L13 4.5", far: false },
  { d: "M0 .5L-6 1.8L-10 4.4", far: false },
];

export function TucVectorLeg({ side, refs }: { side: "back" | "front"; refs: MutableRefObject<LegRefs> }) {
  const main = side === "front" ? "#FF7A14" : "#E8620C";
  const far = side === "front" ? "#E8620C" : "#C9540A";
  const set = (j: (typeof LEG_JOINTS)[number]) => (el: SVGGElement | null) => {
    refs.current[j] = el;
  };
  const line = (d: string, w: number, c: string) => (
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  );
  return (
    <g transform={`translate(${HIP[side][0]} ${HIP[side][1]})`}>
      <g ref={set("hip")}>
        <g transform={`translate(${KNEE[0]} ${KNEE[1]})`}>
          <g ref={set("knee")}>
            {line(`M0 0L${HEEL[0]} ${HEEL[1]}`, 5.5, main)}
            <g transform={`translate(${HEEL[0]} ${HEEL[1]})`}>
              <g ref={set("heel")}>
                {line(`M0 0L${FOOT[0]} ${FOOT[1]}`, 4.8, main)}
                <circle r="3.2" fill={main} />
                <g transform={`translate(${FOOT[0]} ${FOOT[1]})`}>
                  <g ref={set("foot")}>
                    {TOES.map((t, i) => (
                      <g key={i}>{line(t.d, 4, t.far ? far : main)}</g>
                    ))}
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}
