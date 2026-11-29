import { Suspense } from "react";
import type { Metadata } from "next";
import { DestinationDuelView } from "@/components/viajometro/DestinationDuelView";
import { getAllViajometroCities } from "@/data/viajometro/registry";

export const metadata: Metadata = {
  title: "Duelo de Destinos 1×1 | TucTour Viajômetro",
  description:
    "Compare duas cidades brasileiras frente a frente na mesma data e origem: clima, pilares do Viajômetro, acessibilidade e estimativa completa de custos.",
};

export default function ViajometroComparePage() {
  const cities = getAllViajometroCities();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-bv-bg px-4 py-12 text-center text-sm font-bold text-bv-primary">
          Preparando Duelo de Destinos 1×1...
        </div>
      }
    >
      <DestinationDuelView cities={cities} />
    </Suspense>
  );
}
