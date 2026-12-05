import type { Metadata } from "next";
import { Destinations } from "@/components/hybrid/destinations";

export const metadata: Metadata = { title: "Destinos | Viajômetro" };

export default function DestinosPage() {
  return <Destinations />;
}
