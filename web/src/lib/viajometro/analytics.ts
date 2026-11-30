declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export const ANALYTICS_CONFIG = {
  ga4Id: (process.env.NEXT_PUBLIC_GA4_ID ?? "").trim(),
  clarityId: (process.env.NEXT_PUBLIC_CLARITY_ID ?? "").trim(),
};

export const CONSENT_STORAGE_KEY = "bv_analytics_consent";

export type AnalyticsConsentState = "granted" | "denied";

export function isValidGa4Id(id: string): boolean {
  return /^G-[A-Z0-9]+$/i.test(id.trim());
}

export function isValidClarityId(id: string): boolean {
  return /^[a-z0-9]+$/i.test(id.trim());
}

export function hasConfiguredAnalytics(): boolean {
  return (
    isValidGa4Id(ANALYTICS_CONFIG.ga4Id) ||
    isValidClarityId(ANALYTICS_CONFIG.clarityId)
  );
}

export type AffiliatePartnerId =
  | "decolar"
  | "booking"
  | "civitatis"
  | "getyourguide"
  | "rentcars"
  | "seguro"
  | "skyscanner"
  | "google_flights"
  | "whatsapp";

export function classifyPartner(
  href: string,
  depth = 0
): AffiliatePartnerId | null {
  if (!href) return null;
  try {
    const parsed = new URL(href);
    const host = parsed.hostname.toLowerCase();

    if (
      host === "wa.me" ||
      host === "whatsapp.com" ||
      host.endsWith(".whatsapp.com")
    ) {
      return "whatsapp";
    }
    if (host.includes("decolar.com")) return "decolar";
    if (host.includes("booking.com")) return "booking";
    if (host.includes("civitatis.com")) return "civitatis";
    if (host.includes("getyourguide.com")) return "getyourguide";
    if (host.includes("rentcars.com")) return "rentcars";
    if (host.includes("segurospromo.com")) return "seguro";
    if (host.includes("skyscanner.com")) return "skyscanner";
    if (host.includes("google.com") && parsed.pathname.startsWith("/travel")) {
      return "google_flights";
    }

    if (depth < 1) {
      const wrappedTarget = parsed.searchParams.get("ued");
      if (wrappedTarget) {
        return classifyPartner(wrappedTarget, depth + 1);
      }
    }

    return null;
  } catch {
    return null;
  }
}

function isAnalyticsDebugEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("bv_debug") === "1") return true;
    return window.localStorage.getItem("bv_analytics_debug") === "1";
  } catch {
    return false;
  }
}

export type ViajometroEventParams = Record<string, string | number | boolean>;

/**
 * Envia evento para GA4 e Microsoft Clarity quando carregados (nunca incluir PII).
 */
export function trackViajometroEvent(
  name: string,
  params: ViajometroEventParams = {}
): void {
  if (typeof window === "undefined") return;

  if (isAnalyticsDebugEnabled()) {
    console.info("[tt-analytics]", name, params);
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }

  if (typeof window.clarity === "function") {
    window.clarity("event", name);
  }
}
