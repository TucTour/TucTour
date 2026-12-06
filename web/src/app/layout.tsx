import type { Metadata } from "next";
import { Fraunces, Geist } from "next/font/google";
import { Analytics } from "@/components/hybrid/analytics";
import { URL_DO_SITE } from "@/lib/site";
import "./globals.css";

const fontePrincipal = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Fonte dos títulos grandes (estilo revista, calorosa).
const fonteDosTitulos = Fraunces({
  variable: "--font-titulos",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  // Endereço-base para os links completos (Google, redes sociais). Veja src/lib/site.ts.
  metadataBase: new URL(URL_DO_SITE),
  title: "TucTour | Viajômetro: descubra quando ir e para onde viajar no Brasil",
  description:
    "Ranking de destinos brasileiros por mês, orçamento e estilo, com valores ilustrativos.",
  openGraph: {
    siteName: "TucTour | Viajômetro",
    locale: "pt_BR",
    type: "website",
  },
};

export default function LayoutRaiz({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${fontePrincipal.variable} ${fonteDosTitulos.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-fundo text-marinho">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
