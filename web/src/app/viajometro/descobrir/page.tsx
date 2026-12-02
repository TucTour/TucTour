import type { Metadata } from "next";
import { TucApp } from "@/components/tuc/tuc-app";

export const metadata: Metadata = {
  title: "TucTour | Viajômetro: descubra com o Tuc",
  description: "Descubra para onde e quando viajar. Versão de validação com dados ilustrativos.",
  robots: { index: false, follow: false },
};

export default function ViajometroDescobrirPage() {
  return <TucApp />;
}
