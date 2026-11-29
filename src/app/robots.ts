import type { MetadataRoute } from "next";

import { URL_DO_SITE } from "@/lib/site";

/** Orientação para o Google: pode ler as páginas públicas, mas não as privadas (Link da Bio, fechamento e reserva). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/guia/", "/@", "/guia-onboarding", "/fechamento", "/reserva"] }],
    sitemap: `${URL_DO_SITE}/sitemap.xml`,
  };
}
