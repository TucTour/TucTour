import type { Metadata } from "next";
import { LegalDocumentLayout } from "@/components/viajometro/LegalDocumentLayout";
import { buildTermsSections } from "@/data/viajometro/legal-content";
import { URL_DO_SITE } from "@/lib/site";
import { LEGAL_CONFIG } from "@/lib/viajometro/legal-config";

export const metadata: Metadata = {
  title: "Termos de Uso | TucTour | Viajômetro",
  description:
    "Condições de uso do Viajômetro TucTour, natureza informativa das previsões climáticas e marés, e transparência sobre links de parceiros.",
  alternates: {
    canonical: `${URL_DO_SITE}/termos`,
  },
};

export default function TermosPage() {
  const sections = buildTermsSections(LEGAL_CONFIG);

  return (
    <LegalDocumentLayout
      title="Termos de Uso"
      intro="Regras simples de uso do Viajômetro TucTour, como funcionam nossas estimativas de clima, marés e preços e nossa transparência sobre links de parceiros."
      lastUpdated={LEGAL_CONFIG.lastUpdated}
      sections={sections}
      activeSlug="termos"
    />
  );
}
