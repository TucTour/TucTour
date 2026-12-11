import { cacheLife, cacheTag } from "next/cache";
import type { Catalog } from "./catalog";

/**
 * The catalogue for the first paint, or null when the API is unreachable (the browser then asks for it).
 * The failure is caught inside the cache: an error thrown out of it would fail the build.
 * A null is refreshed within a minute like any other answer.
 */
export async function loadCatalog(): Promise<Catalog | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog"); // dropped by an edit in /admin
  const api = (process.env.API_URL ?? "http://localhost:8000").replace(/\/+$/, "");
  try {
    const [destinations, origins] = await Promise.all(
      ["destinations", "origins"].map(async (path) => {
        const res = await fetch(`${api}/${path}`, { signal: AbortSignal.timeout(4000) });
        if (!res.ok) throw new Error(`${path}: ${res.status}`);
        return res.json();
      }),
    );
    return { destinations, origins };
  } catch {
    return null;
  }
}
