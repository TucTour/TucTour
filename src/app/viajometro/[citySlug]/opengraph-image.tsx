import { ImageResponse } from "next/og";
import {
  getAllViajometroSlugs,
  getViajometroCityBySlug,
} from "@/data/viajometro/registry";
import {
  HOME_OG_PHOTO,
  LOCAL_OG_PHOTO_BY_SLUG,
  TUC_EMBLEM_ASSET,
  loadPublicImageAsDataUrl,
  renderCityOgCard,
  renderHomeOgCard,
} from "@/lib/viajometro/og-card-helpers";

export const alt =
  "TucTour | Viajômetro — Melhores datas, clima, marés e orçamento";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllViajometroSlugs().map((citySlug) => ({ citySlug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ citySlug: string }>;
}) {
  const { citySlug } = await params;
  const city = getViajometroCityBySlug(citySlug);
  const tucEmblemSrc = await loadPublicImageAsDataUrl(TUC_EMBLEM_ASSET);

  if (!city) {
    const fallbackSrc = await loadPublicImageAsDataUrl(HOME_OG_PHOTO);
    return new ImageResponse(renderHomeOgCard(fallbackSrc, tucEmblemSrc), {
      ...size,
    });
  }

  const relativePhoto = LOCAL_OG_PHOTO_BY_SLUG[city.slug] ?? HOME_OG_PHOTO;
  const photoSrc = await loadPublicImageAsDataUrl(relativePhoto);

  return new ImageResponse(renderCityOgCard(city, photoSrc, tucEmblemSrc), {
    ...size,
  });
}
