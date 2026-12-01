import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Satellite, ShieldCheck } from "lucide-react";

import { TOTAL_GUIAS_BRASIL_CADASTUR } from "@/lib/planejador-polos";

/** Faixa compacta abaixo do título (equivalente ao hero do HTML v6, paleta SPEC). */
export function FaixaDestaquePlanejador() {
  return (
    <section className="relative overflow-hidden border-y border-borda bg-marinho text-white">
      <div className="absolute inset-0 opacity-35">
        <Image
          src="/imagens/polo-joao-pessoa.jpg"
          alt=""
          fill
          className="object-cover"
          sizes="100vw"
          priority
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-marinho via-marinho/92 to-marinho/80" />
      <div className="relative mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-coral px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
              <ShieldCheck className="size-3.5" aria-hidden />
              Guias verificados Cadastur
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white ring-1 ring-white/25">
              <Satellite className="size-3.5 text-menta" aria-hidden />
              Clima INMET · Marés DHN
            </span>
          </div>
          <h2 className="entra mt-3 font-titulo text-2xl font-semibold leading-snug sm:text-3xl" style={{ "--atraso": "80ms" } as CSSProperties}>
            Reserve no timing certo da natureza — maré, estação e roteiro dia a dia.
          </h2>
          <p className="entra mt-2 text-sm text-white/85 sm:text-base" style={{ "--atraso": "160ms" } as CSSProperties}>
            {TOTAL_GUIAS_BRASIL_CADASTUR.toLocaleString("pt-BR")} guias na base nacional 2026 · 80 destinos mapeados · 6
            polos com roteiro editorial de 3 dias.
          </p>
        </div>

        <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-dourado">
            <CalendarDays className="size-3.5" aria-hidden />
            Calendário &amp; Simulador de Preço
          </p>
          <p className="mt-1.5 text-sm font-semibold text-white">
            Quer comparar 18 destinos por clima, altura da maré e orçamento saindo do seu aeroporto?
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-marinho shadow-xs transition-colors hover:bg-menta-claro"
          >
            Abrir TucTour | Viajômetro →
          </Link>
        </div>
      </div>
    </section>
  );
}