import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

export type FotoHeroAncoraJp = {
  id: string;
  arquivo: string;
  legendaLocal: string;
  textoAlternativo: string;
  destaque?: boolean;
};

export type SeloGuiaAncoraJp = {
  handle: string;
  frase: string;
  foto: string;
};

export function CartaoSeloGuiaDemo({
  seloGuia,
  className,
  tituloLongo,
}: {
  seloGuia: SeloGuiaAncoraJp;
  className?: string;
  tituloLongo?: boolean;
}) {
  return (
    <Link
      href={`/@${seloGuia.handle}`}
      className={cn(
        "cartao-solar-interativo flex min-h-14 items-center gap-3 rounded-2xl p-3 ring-1 ring-borda",
        className,
      )}
    >
      <div className="relative size-12 shrink-0 overflow-hidden rounded-full ring-2 ring-dourado">
        <Image src={seloGuia.foto} alt="" fill sizes="48px" className="object-cover" />
      </div>
      <div className="min-w-0 text-left">
        <p className="text-sm font-bold text-marinho">
          {tituloLongo ? `Perfil demonstrativo @${seloGuia.handle}` : `@${seloGuia.handle}`}
        </p>
        <p className="text-xs leading-snug text-marinho-suave">{seloGuia.frase}</p>
      </div>
      <ChevronRight className="ml-auto size-5 shrink-0 text-marinho-suave" aria-hidden />
    </Link>
  );
}

export function TrilhoFotosHeroMobile({ fotos }: { fotos: FotoHeroAncoraJp[] }) {
  return (
    <div className="w-full">
      <div className="ancora-trilho-fotos flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
        {fotos.map((foto, indice) => (
          <figure
            key={foto.id}
            className="cartao-solar foto-zoom w-[76%] max-w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[70%]"
          >
            <div className="relative aspect-[5/6] w-full bg-marinho/5">
              <Image
                src={foto.arquivo}
                alt={foto.textoAlternativo}
                fill
                sizes="76vw"
                className="object-cover"
                priority={indice === 0}
              />
            </div>
          </figure>
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-1 text-center text-xs font-semibold text-marinho sm:grid-cols-3 sm:text-left">
        {fotos.map((f) => (
          <li key={f.id}>{f.legendaLocal}</li>
        ))}
      </ul>
    </div>
  );
}

export function BentoFotosHeroDesktop({
  fotoPrincipal,
  fotosSecundarias,
}: {
  fotoPrincipal: FotoHeroAncoraJp;
  fotosSecundarias: FotoHeroAncoraJp[];
  fotos?: FotoHeroAncoraJp[];
}) {
  const [secundariaA, secundariaB] = fotosSecundarias;

  return (
    <section className="flex w-full flex-col gap-3" aria-label="Lugares do roteiro na Paraíba">
      <div className="overflow-hidden rounded-3xl bg-fundo p-2 ring-1 ring-borda">
        <div className="relative aspect-[4/5] w-full">
          <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-2">
            <figure className="foto-zoom relative col-span-1 row-span-2 min-h-0 overflow-hidden rounded-2xl bg-marinho/5">
              <Image
                src={fotoPrincipal.arquivo}
                alt={fotoPrincipal.textoAlternativo}
                fill
                sizes="(min-width:1024px) 280px, 45vw"
                className="object-cover"
                priority
              />
            </figure>
            {secundariaA && (
              <figure className="foto-zoom relative min-h-0 overflow-hidden rounded-2xl bg-marinho/5">
                <Image
                  src={secundariaA.arquivo}
                  alt={secundariaA.textoAlternativo}
                  fill
                  sizes="(min-width:1024px) 220px, 40vw"
                  className="object-cover"
                />
              </figure>
            )}
            {secundariaB && (
              <figure className="foto-zoom relative min-h-0 overflow-hidden rounded-2xl bg-marinho/5">
                <Image
                  src={secundariaB.arquivo}
                  alt={secundariaB.textoAlternativo}
                  fill
                  sizes="(min-width:1024px) 220px, 40vw"
                  className="object-cover"
                />
              </figure>
            )}
          </div>
        </div>
      </div>

      <ul className="grid grid-cols-3 gap-2 px-1 text-[11px] font-semibold leading-snug text-marinho sm:text-xs">
        <li className="text-left">{fotoPrincipal.legendaLocal}</li>
        <li className="text-center text-marinho-suave">{secundariaA?.legendaLocal ?? ""}</li>
        <li className="text-right text-marinho-suave">{secundariaB?.legendaLocal ?? ""}</li>
      </ul>
    </section>
  );
}