import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { City } from "@/components/hybrid/city";
import { byId, DESTINATIONS } from "@/data/tuc/destinations";

export const generateStaticParams = () => DESTINATIONS.map((d) => ({ id: d.id }));

// Not indexed until a city has enough real content (ADR 0005).
export async function generateMetadata({ params }: PageProps<"/viajometro/destino/[id]">): Promise<Metadata> {
  const destination = byId((await params).id);
  return { title: `${destination?.name ?? "Destino"} | Viajômetro`, robots: { index: false } };
}

export default async function CidadePage({ params }: PageProps<"/viajometro/destino/[id]">) {
  const { id } = await params;
  if (!byId(id)) notFound();
  return <City id={id} />;
}
