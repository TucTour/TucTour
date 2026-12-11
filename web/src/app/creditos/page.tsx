import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PageCover, coverTitle } from "@/components/hybrid/cover";
import credits from "@/data/tuc/credits.json";

export const metadata: Metadata = { title: "Créditos das fotos | Viajômetro" };

export default function CreditosPage() {
  return (
    <main>
      <PageCover width="max-w-3xl">
        <Link href="/viajometro" className="text-sm font-semibold underline">
          <ChevronLeft className="inline size-4" aria-hidden /> Viajômetro
        </Link>
        <h1 className={coverTitle}>Créditos das fotos</h1>
        <p className="mt-2">As fotografias vêm do Wikimedia Commons, publicadas por seus autores sob as licenças indicadas. Os limites dos estados no mapa são do IBGE.</p>
      </PageCover>
      <div className="mx-auto max-w-3xl px-4 pb-12">
      <ul className="mt-6 space-y-2">
        {credits.map((c) => (
          <li key={c.file}>
            <a href={c.source} target="_blank" rel="noreferrer" className="underline">
              {c.artist}
            </a>{" "}
            · {c.license}
          </li>
        ))}
      </ul>
      </div>
    </main>
  );
}
