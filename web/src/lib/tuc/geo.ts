import { type OriginId } from "@/data/tuc/destinations";
import { allOrigins } from "@/lib/tuc/catalog";

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in km. */
function km(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** The departure city closest to a position, or null when the position is missing or not a coordinate. */
export function nearestOrigin(lat: number | null | undefined, lng: number | null | undefined): OriginId | null {
  if (lat == null || lng == null || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  let best: OriginId | null = null;
  let bestKm = Infinity;
  for (const { id, lat: oLat, lng: oLng } of allOrigins()) {
    const d = km(lat, lng, oLat, oLng);
    if (d < bestKm) { best = id; bestKm = d; }
  }
  return best;
}
