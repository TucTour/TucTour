/*
  ENDEREÇO OFICIAL DO SITE
  Usado no sitemap, no robots.txt e nos endereços canônicos.
  Sem NEXT_PUBLIC_SITE_URL, vale o domínio de produção que a Vercel informa no build.
*/
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// `||`, not `??`: a variable copied empty from .env.example counts as not set.
export const URL_DO_SITE = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_URL_DO_SITE ||
  (vercel ? `https://${vercel}` : "http://localhost:3000")
).replace(/\/$/, "");
