export type Box = { x: number; y: number; w: number; h: number };
type Point = { lat: number; lng: number };

/** The whole country, in degrees: x = longitude, y = -latitude. Square, with room for the islands. */
export const BRAZIL_BOX: Box = { x: -74.5, y: -7.5, w: 43, h: 43 };

/** The square box around the points. Never closer than `min` degrees, so a lone point keeps its surroundings. */
export function fitBox(points: Point[], margin = 1.5, min = 8): Box {
  if (!points.length) return BRAZIL_BOX;
  const xs = points.map((p) => p.lng);
  const ys = points.map((p) => -p.lat);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const side = Math.max(x1 - x0 + margin * 2, y1 - y0 + margin * 2, min);
  return { x: (x0 + x1 - side) / 2, y: (y0 + y1 - side) / 2, w: side, h: side };
}

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const MIN_SIDE = 5;

/** Keeps a view inside the country: it may go no further than half of itself past the edge. */
function keep(v: Box): Box {
  const w = clamp(v.w, MIN_SIDE, BRAZIL_BOX.w);
  return {
    x: clamp(v.x, BRAZIL_BOX.x - w / 2, BRAZIL_BOX.x + BRAZIL_BOX.w - w / 2),
    y: clamp(v.y, BRAZIL_BOX.y - w / 2, BRAZIL_BOX.y + BRAZIL_BOX.h - w / 2),
    w,
    h: w,
  };
}

/** The view moved by some degrees. */
export const pan = (v: Box, dx: number, dy: number): Box => keep({ ...v, x: v.x + dx, y: v.y + dy });

/** The view zoomed by a factor (more than 1 comes closer) around a spot given as a fraction of its width and height. */
export function zoomAt(v: Box, factor: number, fx: number, fy: number): Box {
  const w = clamp(v.w / factor, MIN_SIDE, BRAZIL_BOX.w);
  return keep({ x: v.x + fx * (v.w - w), y: v.y + fy * (v.h - w), w, h: w });
}

/** Where a point falls inside the box, in percent. */
export function place({ lat, lng }: Point, box: Box) {
  return { left: ((lng - box.x) / box.w) * 100, top: ((-lat - box.y) / box.h) * 100 };
}

export type Pin = { x: number; y: number };

/**
 * Pushes pins apart until no two are closer than `gap` pixels, inside a square of `size` pixels.
 * Each is drawn back to its own spot while there is room, and the first `leaders` give way to nobody else.
 * ponytail: pairwise relaxation, fine for the few hundred pins a country holds.
 */
export function spread(pins: Pin[], gap: number, size: number, leaders = 0): Pin[] {
  const out = pins.map((p) => ({ ...p }));
  const inside = (n: number) => Math.min(size - gap / 2, Math.max(gap / 2, n));
  const move = (p: Pin, x: number, y: number) => {
    p.x = inside(p.x + x);
    p.y = inside(p.y + y);
  };
  for (let round = 0; round < 600; round++) {
    // The last rounds drop the pull, so nothing is left overlapping.
    const pulling = round < 400;
    if (pulling) out.forEach((p, i) => move(p, (pins[i].x - p.x) * 0.1, (pins[i].y - p.y) * 0.1));
    let moved = false;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i];
        const b = out[j];
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d >= gap - 0.5) continue;
        // Two pins on the very same spot part in a direction of their own.
        const [ux, uy] = d > 0.01 ? [(b.x - a.x) / d, (b.y - a.y) / d] : [Math.cos(j), Math.sin(j)];
        const share = i < leaders && j >= leaders ? 0.02 : 0.5;
        const push = gap - d;
        move(a, -ux * push * share, -uy * push * share);
        move(b, ux * push * (1 - share), uy * push * (1 - share));
        moved = true;
      }
    }
    if (!moved && !pulling) break;
  }
  return out;
}
