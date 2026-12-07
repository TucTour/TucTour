/**
 * The traveller's approximate position, from the headers the host derives from the request (Vercel sets them).
 * It goes back only to the browser that made the request, which picks the closest departure city from the
 * catalogue; nothing is stored. Without the headers (local runs, other hosts) the answer is empty and the app keeps its default.
 */
export function GET(request: Request) {
  const num = (name: string) => {
    const raw = request.headers.get(name);
    return raw === null || raw.trim() === "" ? null : Number(raw);
  };
  return Response.json(
    { lat: num("x-vercel-ip-latitude"), lng: num("x-vercel-ip-longitude") },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
