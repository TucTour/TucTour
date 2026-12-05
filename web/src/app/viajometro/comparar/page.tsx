import type { Metadata } from "next";
import { Compare } from "@/components/hybrid/compare";

export const metadata: Metadata = { title: "Comparar destinos | Viajômetro" };

export default function CompararPage() {
  return <Compare />;
}
