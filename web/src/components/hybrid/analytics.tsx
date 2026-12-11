"use client";

import Link from "next/link";
import Script from "next/script";
import { useState, useSyncExternalStore } from "react";
import { Button } from "./ui";

const GA4 = (process.env.NEXT_PUBLIC_GA4_ID ?? "").trim();
const CLARITY = (process.env.NEXT_PUBLIC_CLARITY_ID ?? "").trim();
// The ids are interpolated into inline scripts: only the vendors' own formats get through.
const ga4 = /^G-[A-Z0-9]+$/i.test(GA4) ? GA4 : "";
const clarity = /^[a-z0-9]+$/i.test(CLARITY) ? CLARITY : "";

const KEY = "bv_analytics_consent";

function stored() {
  // The admin area is never measured, and never asks.
  if (window.location.pathname.startsWith("/admin")) return "denied";
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

const never = () => () => {};

/** Third-party measurement, loaded only after the visitor accepts. */
export function Analytics() {
  const [choice, setChoice] = useState<string | null>(null);
  // "unknown" while rendering on the server, so the banner never flashes for who already chose.
  const saved = useSyncExternalStore(never, stored, () => "unknown");
  const consent = choice ?? saved;
  if (!ga4 && !clarity) return null;

  const save = (value: "granted" | "denied") => {
    setChoice(value);
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      // Storage blocked: ask again next visit.
    }
  };

  if (consent === "granted") {
    return (
      <>
        {ga4 && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
            <Script id="tt-ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}',{anonymize_ip:true});`}
            </Script>
          </>
        )}
        {clarity && (
          <Script id="tt-clarity" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarity}");`}
          </Script>
        )}
      </>
    );
  }
  if (consent !== null) return null;

  return (
    <aside aria-label="Aviso de cookies de medição" className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-3xl flex-wrap items-center gap-3 rounded-xl border border-mata/15 bg-white p-4 text-sm shadow-xl">
      <p className="min-w-0 flex-1">
        Usamos cookies de medição para entender o uso do site.{" "}
        <Link href="/privacidade" className="font-semibold underline">Saiba mais</Link>.
      </p>
      <Button variant="ghost" onClick={() => save("denied")}>Recusar</Button>
      <Button onClick={() => save("granted")}>Aceitar</Button>
    </aside>
  );
}
