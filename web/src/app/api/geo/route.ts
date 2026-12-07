import { nearestOrigin } from "@/lib/tuc/geo";

/**
 * Where the traveller is leaving from, from the approximate position the host derives from the request
 * (Vercel sets these headers). Only the closest departure city leaves the server, never the coordinates,
 * and nothing is stored. Without the headers (local runs, other hosts) the answer is empty and the app keeps its default.
 */
export function GET(request: Request) {
  const num = (name: string) => {
    const raw = request.headers.get(name);
    return raw === null || raw.trim() === "" ? null : Number(raw);
  };
  const origin = nearestOrigin(num("x-vercel-ip-latitude"), num("x-vercel-ip-longitude"));
  return Response.json({ origin }, { headers: { "Cache-Control": "private, no-store" } });
}
