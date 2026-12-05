import type { Metadata } from "next";
import { LegalDocument } from "@/components/hybrid/legal";
import { buildPrivacySections } from "@/data/viajometro/legal-content";
import { URL_DO_SITE } from "@/lib/site";
import { LEGAL_CONFIG } from "@/lib/viajometro/legal-config";

export const metadata: Metadata = {
  title: "Política de Privacidade | TucTour | Viajômetro",
  description:
    "Saiba como a TucTour trata seus dados no Viajômetro conforme a LGPD, sem cadastro obrigatório e com controle total de consentimento.",
  alternates: {
    canonical: `${URL_DO_SITE}/privacidade`,
  },
};

export default function PrivacidadePage() {
  const sections = buildPrivacySections(LEGAL_CONFIG);

  return (
    <LegalDocument
      title="Política de Privacidade"
      intro="Quais dados o Viajômetro trata e por quê."
      lastUpdated={LEGAL_CONFIG.lastUpdated}
      sections={sections}
    />
  );
}
