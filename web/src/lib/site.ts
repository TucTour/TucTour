/*
  ENDEREÇO OFICIAL DO SITE
  Usado no sitemap, no robots.txt e nos endereços canônicos.
  Quando o domínio oficial estiver no ar, basta definir NEXT_PUBLIC_URL_DO_SITE (ou trocar aqui).
*/
export const NOME_DA_MARCA = "TucTour";
export const DOMINIO_EXIBICAO = "tuctour.com.br";

export const URL_DO_SITE = (
  process.env.NEXT_PUBLIC_URL_DO_SITE ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://tuctour.com.br"
).replace(/\/$/, "");
