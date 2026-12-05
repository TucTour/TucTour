import type { Metadata } from "next";
import { Experiences } from "@/components/hybrid/experiences";

// Not part of the hybrid diagram; kept until the owner decides where it goes (spec hybrid-frontend).
export const metadata: Metadata = { title: "Passeios perto de você | Viajômetro" };

export default function PasseiosPage() {
  return <Experiences />;
}
