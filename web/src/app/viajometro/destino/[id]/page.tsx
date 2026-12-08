import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { City } from "@/components/hybrid/city";
import { WORLDS } from "@/data/immersive/worlds";
import { loadCatalog } from "@/lib/tuc/catalog-server";

// Without the API at build time the immersive cities are still prerendered; any other id renders on demand.
export async function generateStaticParams() {
  const catalog = await loadCatalog();
  return (catalog?.destinations ?? WORLDS).map((d) => ({ id: d.id }));
}

// Not indexed until a city has enough real content (ADR 0005). The tab title carries the city name (see City).
export const metadata: Metadata = { title: "Destino | Viajômetro", robots: { index: false } };

async function Cidade({ params }: Pick<PageProps<"/viajometro/destino/[id]">, "params">) {
  const { id } = await params;
  const catalog = await loadCatalog();
  if (catalog && !catalog.destinations.some((d) => d.id === id)) notFound();
  return <City id={id} />;
}

export default function CidadePage({ params }: PageProps<"/viajometro/destino/[id]">) {
  return (
    // The empty screen keeps the footer from jumping while the city is on its way.
    <Suspense fallback={<div className="min-h-svh" />}>
      <Cidade params={params} />
    </Suspense>
  );
}
