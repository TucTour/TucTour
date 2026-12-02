import type { Metadata } from "next";
import { Experience } from "@/components/immersive/experience";

export const metadata: Metadata = {
  title: "TucTour | Explore com o Tuc",
  description: "Protótipo: entre nos destinos e converse com o Tuc. Dados ilustrativos.",
  robots: { index: false, follow: false },
};

export default function ViajometroImersivoPage() {
  return <Experience />;
}
