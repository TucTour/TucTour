import type { Metadata } from "next";
import { TucApp } from "@/components/tuc/tuc-app";

export const metadata: Metadata = {
  title: "TUC | Protótipo do assistente de viagens",
  description: "Protótipo demonstrativo com dados fictícios.",
  robots: { index: false, follow: false },
};

export default function TucPage() {
  return <TucApp />;
}
