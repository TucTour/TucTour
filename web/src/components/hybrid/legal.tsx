import Link from "next/link";
import type { LegalSection } from "@/data/viajometro/legal-content";
import { ChevronLeft } from "lucide-react";

export function LegalDocument({ title, intro, lastUpdated, sections }: { title: string; intro: string; lastUpdated: string; sections: LegalSection[] }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <nav aria-label="Documentos legais" className="flex flex-wrap gap-4 text-sm font-semibold">
        <Link href="/viajometro" className="underline"><ChevronLeft className="inline size-4" aria-hidden /> Viajômetro</Link>
        <Link href="/privacidade" className="underline">Política de Privacidade</Link>
        <Link href="/termos" className="underline">Termos de Uso</Link>
      </nav>
      <h1 className="font-titulo mt-6 text-3xl font-semibold">{title}</h1>
      <p className="mt-2">{intro}</p>
      <p className="mt-1 text-sm">Atualizado em {lastUpdated}.</p>
      {sections.map((section) => (
        <section key={section.heading} className="mt-8 space-y-3">
          <h2 className="font-titulo text-xl font-semibold">{section.heading}</h2>
          {section.paragraphs.map((p) => <p key={p}>{p}</p>)}
          {section.bullets && (
            <ul className="list-disc space-y-2 pl-5">{section.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          )}
        </section>
      ))}
    </main>
  );
}
