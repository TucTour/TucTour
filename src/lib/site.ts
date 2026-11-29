/*
  ENDEREÇO OFICIAL DO SITE
  Usado nos mapas do Google (sitemap), no robots.txt e nos endereços canônicos das páginas de SEO.
  Quando o domínio oficial estiver no ar, basta definir NEXT_PUBLIC_URL_DO_SITE (ou trocar aqui).
*/
export const NOME_DA_MARCA = "TucTour";
export const DOMINIO_EXIBICAO = "tuctour.com.br";

export const URL_DO_SITE = (
  process.env.NEXT_PUBLIC_URL_DO_SITE ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://tuctour.com.br"
).replace(/\/$/, "");

/** Pasta pública das páginas de SEO local ("Pergunte ao Especialista"). */
export const CAMINHO_DO_ESPECIALISTA = "/pergunte-ao-especialista";

/** Planejador Inteligente de Viagem (80 destinos + maré + clima). */
export const CAMINHO_PLANEJADOR_INTELIGENTE = "/planejador-inteligente";

/** Guia de época e clima do Viajômetro. */
export const CAMINHO_VIAJOMETRO = "/viajometro";

/** Página editorial dedicada ao mascote Tuc e às espécies de tucanos do Brasil. */
export const CAMINHO_CONHECA_O_TUC = "/conheca-o-tuc";
