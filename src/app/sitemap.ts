import type { MetadataRoute } from "next";

import { getAllViajometroSlugs } from "@/data/viajometro/registry";
import { PALAVRAS_CHAVE, enderecoDaPalavra } from "@/lib/seo-local";
import {
  CAMINHO_CONHECA_O_TUC,
  CAMINHO_PLANEJADOR_INTELIGENTE,
  CAMINHO_VIAJOMETRO,
  URL_DO_SITE,
} from "@/lib/site";

/*
  MAPA DO SITE PARA O GOOGLE (sitemap.xml)
  Lista as páginas públicas canônicas: início (/), Conheça o Tuc, 18 destinos do Viajômetro, páginas legais, planejador, embaixadores e as 216 páginas de SEO local.
  URLs que redirecionam (/viajometro e /pergunte-ao-especialista) e rotas privadas ficam de fora.
*/
export default function sitemap(): MetadataRoute.Sitemap {
  const paginasFixas: MetadataRoute.Sitemap = [
    { url: `${URL_DO_SITE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${URL_DO_SITE}${CAMINHO_CONHECA_O_TUC}`, changeFrequency: "monthly", priority: 0.75 },
    { url: `${URL_DO_SITE}/embaixadores`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${URL_DO_SITE}${CAMINHO_PLANEJADOR_INTELIGENTE}`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${URL_DO_SITE}/privacidade`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${URL_DO_SITE}/termos`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const paginasDoViajometro: MetadataRoute.Sitemap = getAllViajometroSlugs().map(
    (slug) => ({
      url: `${URL_DO_SITE}${CAMINHO_VIAJOMETRO}/${slug}`,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  const paginasDeSeo: MetadataRoute.Sitemap = PALAVRAS_CHAVE.map((palavra) => ({
    url: `${URL_DO_SITE}${enderecoDaPalavra(palavra)}`,
    changeFrequency: "monthly",
    // Buscas de "fundo de funil" (quem quer contratar) recebem um pouco mais de prioridade.
    priority: palavra.funil === 1 ? 0.7 : 0.5,
  }));

  return [...paginasFixas, ...paginasDoViajometro, ...paginasDeSeo];
}
