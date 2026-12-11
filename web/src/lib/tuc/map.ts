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

/** Where a point falls inside the box, in percent. */
export function place({ lat, lng }: Point, box: Box) {
  return { left: ((lng - box.x) / box.w) * 100, top: ((-lat - box.y) / box.h) * 100 };
}
