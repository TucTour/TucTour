/**
 * Configuração institucional das páginas legais (/privacidade e /termos).
 * Os campos vazios só são exibidos quando preenchidos nas variáveis de ambiente.
 */
export interface LegalConfig {
  brandName: string;
  entityName: string;
  document: string;
  contactEmail: string;
  lastUpdated: string;
}

export const LEGAL_CONFIG: LegalConfig = {
  brandName: "TucTour",
  entityName: (process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME ?? "").trim(),
  document: (process.env.NEXT_PUBLIC_LEGAL_DOCUMENT ?? "").trim(),
  contactEmail: (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim(),
  lastUpdated: "27 de novembro de 2026",
};
