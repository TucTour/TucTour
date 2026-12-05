import type { Metadata } from "next";
import { LegalDocument } from "@/components/hybrid/legal";
import { buildTermsSections } from "@/data/viajometro/legal-content";
import { URL_DO_SITE } from "@/lib/site";
import { LEGAL_CONFIG } from "@/lib/viajometro/legal-config";

export const metadata: Metadata = {
  title: "Termos de Uso | TucTour | Viajômetro",
  description: "Condições de uso do Viajômetro TucTour e natureza informativa das notas, clima e preços.",
  alternates: {
    canonical: `${URL_DO_SITE}/termos`,
  },
};

export default function TermosPage() {
  const sections = buildTermsSections(LEGAL_CONFIG);

  return (
    <LegalDocument
      title="Termos de Uso"
      intro="Regras de uso do Viajômetro e o que é ilustrativo."
      lastUpdated={LEGAL_CONFIG.lastUpdated}
      sections={sections}
    />
  );
}
