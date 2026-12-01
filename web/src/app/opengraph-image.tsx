import { ImageResponse } from "next/og";
import {
  HOME_OG_PHOTO,
  TUC_EMBLEM_ASSET,
  loadPublicImageAsDataUrl,
  renderHomeOgCard,
} from "@/lib/viajometro/og-card-helpers";

export const alt =
  "TucTour | Viajômetro — Descubra quando ir e para onde viajar no Brasil";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  const [photoSrc, tucEmblemSrc] = await Promise.all([
    loadPublicImageAsDataUrl(HOME_OG_PHOTO),
    loadPublicImageAsDataUrl(TUC_EMBLEM_ASSET),
  ]);
  return new ImageResponse(renderHomeOgCard(photoSrc, tucEmblemSrc), {
    ...size,
  });
}
