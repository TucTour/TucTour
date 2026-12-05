import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SceneScreen } from "@/components/hybrid/scene";
import { worldById, WORLDS } from "@/data/immersive/worlds";

export const generateStaticParams = () => WORLDS.flatMap((w) => w.scenes.map((s) => ({ id: w.id, cena: s.id })));

export const metadata: Metadata = { title: "Experiência | Viajômetro", robots: { index: false } };

export default async function CenaPage({ params }: PageProps<"/viajometro/destino/[id]/[cena]">) {
  const { id, cena } = await params;
  if (!worldById(id)?.scenes.some((s) => s.id === cena)) notFound();
  return <SceneScreen key={`${id}/${cena}`} id={id} sceneId={cena} />;
}
