"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  ANALYTICS_CONFIG,
  CONSENT_STORAGE_KEY,
  classifyPartner,
  hasConfiguredAnalytics,
  isValidClarityId,
  isValidGa4Id,
  trackViajometroEvent,
  type AnalyticsConsentState,
} from "@/lib/viajometro/analytics";

export function ViajometroAnalytics() {
  const [mounted, setMounted] = useState(false);
  const [consent, setConsent] = useState<AnalyticsConsentState | null>(null);

  const ga4Id = ANALYTICS_CONFIG.ga4Id;
  const clarityId = ANALYTICS_CONFIG.clarityId;
  const ga4Valid = isValidGa4Id(ga4Id);
  const clarityValid = isValidClarityId(clarityId);
  const analyticsConfigured = hasConfiguredAnalytics();

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (saved === "granted" || saved === "denied") {
        setConsent(saved);
      }
    } catch {
      // Ignora indisponibilidade de storage
    }
  }, []);

  useEffect(() => {
    function handleNavigationClick(event: MouseEvent) {
      if (event.type === "auxclick" && event.button !== 1) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const partner = classifyPartner(anchor.href);
      if (!partner) return;

      const relTokens = (anchor.getAttribute("rel") ?? "")
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
      const isSponsored = relTokens.includes("sponsored");

      if (!isSponsored && partner !== "whatsapp") return;

      const pagePath = window.location.pathname;
      const cityMatch = pagePath.match(/^\/viajometro\/([^/?#]+)/);
      const citySlug = cityMatch ? decodeURIComponent(cityMatch[1]) : "";
      const linkLabel = (anchor.textContent ?? "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 80);

      trackViajometroEvent(
        partner === "whatsapp" ? "whatsapp_click" : "affiliate_click",
        {
          partner,
          page_path: pagePath,
          ...(citySlug ? { city_slug: citySlug } : {}),
          ...(linkLabel ? { link_label: linkLabel } : {}),
        }
      );
    }

    document.addEventListener("click", handleNavigationClick, true);
    document.addEventListener("auxclick", handleNavigationClick, true);
    return () => {
      document.removeEventListener("click", handleNavigationClick, true);
      document.removeEventListener("auxclick", handleNavigationClick, true);
    };
  }, []);

  function saveConsent(choice: AnalyticsConsentState) {
    setConsent(choice);
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignora indisponibilidade de storage
    }
  }

  const shouldLoadScripts = mounted && consent === "granted";
  const shouldShowBanner = mounted && analyticsConfigured && consent === null;

  return (
    <>
      {shouldLoadScripts && ga4Valid && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="tt-ga4" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
gtag('js', new Date());
gtag('config', '${ga4Id}', { anonymize_ip: true });`}
          </Script>
        </>
      )}

      {shouldLoadScripts && clarityValid && (
        <Script id="tt-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${clarityId}");`}
        </Script>
      )}

      {shouldShowBanner && (
        <aside
          aria-label="Aviso de cookies de medição"
          className="fixed inset-x-3 bottom-20 z-50 mx-auto max-w-4xl rounded-2xl border tt-border-subtle bg-tt-surface p-4 text-tt-primary shadow-xl sm:inset-x-6 lg:bottom-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed tt-muted-text sm:text-sm">
              Usamos cookies de medição para entender o uso do site e melhorar o Viajômetro.{" "}
              <Link
                href="/privacidade"
                className="font-bold text-tt-primary underline hover:text-tt-accent"
              >
                Saiba mais
              </Link>
              .
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => saveConsent("denied")}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border tt-border-subtle bg-tt-bg px-4 py-2 text-xs font-bold text-tt-primary transition-colors hover:tt-border-accent sm:flex-none"
              >
                Recusar
              </button>
              <button
                type="button"
                onClick={() => saveConsent("granted")}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-tt-primary px-4 py-2 text-xs font-extrabold text-white shadow-2xs transition-opacity hover:opacity-95 sm:flex-none"
              >
                Aceitar
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
