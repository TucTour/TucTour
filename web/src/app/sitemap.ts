import type { MetadataRoute } from "next";
import { URL_DO_SITE } from "@/lib/site";

// City pages stay out until they have enough real content (ADR 0005).
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/viajometro", "/viajometro/destinos", "/viajometro/comparar", "/privacidade", "/termos"].map((path) => ({
    url: `${URL_DO_SITE}${path}`,
  }));
}
