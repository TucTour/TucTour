import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { LegalSection } from "@/data/viajometro/legal-content";
import { BrandLogoSlot } from "./BrandLogoSlot";

interface LegalDocumentLayoutProps {
  title: string;
  intro: string;
  lastUpdated: string;
  sections: LegalSection[];
  activeSlug: "privacidade" | "termos";
}

export function LegalDocumentLayout({
  title,
  intro,
  lastUpdated,
  sections,
  activeSlug,
}: LegalDocumentLayoutProps) {
  return (
    <div className="min-h-screen bg-tt-bg text-tt-primary">
      <header className="sticky top-0 z-30 border-b tt-border-subtle bg-tt-surface/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
          <div className="min-w-0 shrink">
            <BrandLogoSlot href="/" />
          </div>
          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border tt-border-subtle bg-tt-bg px-3.5 py-2 text-xs font-bold text-tt-primary transition-colors hover:tt-border-accent sm:px-4"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-tt-accent" aria-hidden="true" />
            <span className="sm:hidden">Voltar</span>
            <span className="hidden sm:inline">Voltar ao Viajômetro</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <article className="rounded-3xl border tt-border-subtle bg-tt-surface p-6 shadow-xs sm:p-10">
          <p className="text-xs font-bold uppercase tracking-wider text-tt-toucan-deep">
            Transparência TucTour · Atualizado em {lastUpdated}
          </p>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-tt-primary sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed tt-muted-text sm:text-base">
            {intro}
          </p>

          <div className="mt-8 space-y-7 border-t tt-border-subtle pt-7">
            {sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="text-lg font-extrabold text-tt-primary sm:text-xl">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-tt-primary/85 sm:text-[15px]"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-tt-primary/85 sm:text-[15px]">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>
      </main>

      <footer className="border-t tt-border-subtle bg-tt-surface">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs sm:flex-row sm:px-6 sm:text-left">
          <span className="tt-muted-text">
            TucTour | Viajômetro — Planejamento gratuito de viagens pelo Brasil
          </span>
          <nav aria-label="Documentos legais" className="flex flex-wrap items-center gap-3 font-bold">
            <Link
              href="/privacidade"
              className={`inline-flex min-h-11 items-center px-1 ${
                activeSlug === "privacidade"
                  ? "text-tt-primary underline"
                  : "tt-muted-text transition-colors hover:text-tt-primary hover:underline"
              }`}
            >
              Política de Privacidade
            </Link>
            <span className="opacity-30" aria-hidden="true">•</span>
            <Link
              href="/termos"
              className={`inline-flex min-h-11 items-center px-1 ${
                activeSlug === "termos"
                  ? "text-tt-primary underline"
                  : "tt-muted-text transition-colors hover:text-tt-primary hover:underline"
              }`}
            >
              Termos de Uso
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
