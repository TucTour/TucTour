import Link from "next/link";
import type { LegalSection } from "@/data/viajometro/legal-content";
import { ChevronLeft } from "lucide-react";
import { PageCover, coverTitle } from "./cover";

export function LegalDocument({ title, intro, lastUpdated, sections }: { title: string; intro: string; lastUpdated: string; sections: LegalSection[] }) {
  return (
    <main>
      <PageCover width="max-w-3xl">
        <nav aria-label="Documentos legais" className="flex flex-wrap gap-4 text-sm font-semibold">
          <Link href="/viajometro" className="underline"><ChevronLeft className="inline size-4" aria-hidden /> Viajômetro</Link>
          <Link href="/privacidade" className="underline">Política de Privacidade</Link>
          <Link href="/termos" className="underline">Termos de Uso</Link>
        </nav>
        <h1 className={coverTitle}>{title}</h1>
        <p className="mt-2">{intro}</p>
        <p className="mt-1 text-sm text-white/80">Atualizado em {lastUpdated}.</p>
      </PageCover>
      <div className="mx-auto max-w-3xl px-4 pb-12">
      {sections.map((section) => (
        <section key={section.heading} className="mt-8 space-y-3">
          <h2 className="font-titulo text-xl font-semibold text-anil">{section.heading}</h2>
          {section.paragraphs.map((p) => <p key={p}>{p}</p>)}
          {section.bullets && (
            <ul className="list-disc space-y-2 pl-5">{section.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          )}
        </section>
      ))}
      </div>
    </main>
  );
}
