import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import { ViajometroAnalytics } from "@/components/viajometro/ViajometroAnalytics";
import { URL_DO_SITE } from "@/lib/site";
import "./globals.css";

const fontePrincipal = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Fonte dos títulos grandes (estilo revista, calorosa). Usada na página inicial nova.
const fonteDosTitulos = Fraunces({
  variable: "--font-titulos",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  // Endereço-base para os links completos (Google, redes sociais). Veja src/lib/site.ts.
  metadataBase: new URL(URL_DO_SITE),
  title: "TucTour | Viajômetro — Descubra quando ir e para onde viajar no Brasil",
  description:
    "Compare clima estimado, marés, fenômenos naturais, eventos e orçamento por aeroporto de origem para escolher a melhor data e o melhor destino brasileiro.",
  openGraph: {
    siteName: "TucTour | Viajômetro",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function LayoutRaiz({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      data-type="service"
      data-motion="on"
      className={`${fontePrincipal.variable} ${fonteDosTitulos.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-fundo text-marinho">
        {children}
        <ViajometroAnalytics />
      </body>
    </html>
  );
}
