import type { Metadata } from "next";
import { Home } from "@/components/hybrid/home";

export const metadata: Metadata = {
  title: "Viajômetro | TucTour",
  description: "Descubra o destino que combina com o seu mês, seu bolso e seu estilo.",
};

export default function ViajometroPage() {
  return <Home />;
}
