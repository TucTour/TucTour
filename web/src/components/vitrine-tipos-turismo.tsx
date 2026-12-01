"use client";

import Image from "next/image";
import {
  Anchor,
  ArrowRight,
  Building2,
  CarFront,
  Church,
  Droplets,
  Fish,
  Landmark,
  Leaf,
  Mountain,
  Sparkles,
  UtensilsCrossed,
  Waves,
  type LucideIcon,
} from "lucide-react";

import { TrilhoHorizontalModerno } from "@/components/ui/trilho-horizontal-moderno";
import { usePlanejador } from "@/components/planejador-contexto";
import { TIPOS_TURISMO_VITRINE, type TipoTurismoVitrine } from "@/lib/tipos-turismo-vitrine";
import { cn } from "@/lib/utils";

const ICONES: Record<string, LucideIcon> = {
  litoraneo: Waves,
  nautico: Anchor,
  "mergulho-snorkel": Fish,
  "ilhas-costa-verde": Landmark,
  ecologico: Leaf,
  "cataratas-parques": Droplets,
  gastronomico: UtensilsCrossed,
  historico: Sparkles,
  "patrimonio-vivo": Building2,
  religioso: Church,
  aventura: CarFront,
  serra: Mountain,
};

function CartaoTipoTurismo({
  tipo,
  aoPlanejar,
}: {
  tipo: TipoTurismoVitrine;
  aoPlanejar: (poloId: string) => void;
}) {
  const Icone = ICONES[tipo.id] ?? Waves;

  return (
    <article
      className={cn(
        "group cartao-solar-interativo flex h-full w-[min(88vw,320px)] shrink-0 snap-center flex-col self-stretch overflow-hidden",
        "sm:w-[340px]",
      )}
    >
      <div className="relative aspect-[5/4] overflow-hidden">
        <Image
          src={tipo.imagem}
          alt={tipo.textoImagem}
          fill
          sizes="340px"
          quality={78}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-marinho/85 via-marinho/20 to-transparent"
          aria-hidden
        />
        <span className="absolute left-4 top-4 flex size-11 items-center justify-center rounded-2xl bg-white/95 text-marinho shadow-sm ring-1 ring-white/50 backdrop-blur-sm">
          <Icone className="size-5 text-menta-escuro" strokeWidth={2.25} aria-hidden />
        </span>
        <h3 className="absolute inset-x-4 bottom-4 font-titulo text-2xl font-semibold leading-tight text-white drop-shadow-sm">
          {tipo.titulo}
        </h3>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-5">
        <p className="line-clamp-4 min-h-[5.25rem] text-sm leading-relaxed text-marinho-suave">
          {tipo.descricao}
        </p>

        <div className="mt-4 flex min-h-[5.5rem] flex-col">
          <p className="text-[11px] font-bold uppercase tracking-wide text-marinho-suave">
            Referências no Brasil
          </p>
          <ul
            className="mt-2 flex flex-wrap content-start gap-1.5"
            aria-label={`Cidades referência para ${tipo.titulo}`}
          >
            {tipo.cidadesReferencia.map((cidade) => (
              <li
                key={cidade}
                className="rounded-full bg-menta-claro px-2.5 py-1 text-[11px] font-semibold text-marinho"
              >
                {cidade}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto border-t border-borda pt-4">
          <button
            type="button"
            onClick={() => aoPlanejar(tipo.poloSugeridoId)}
            className="aperta-no-clique inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-marinho px-3 text-sm font-bold leading-tight text-white transition-colors hover:bg-marinho-suave focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta focus-visible:ring-offset-2"
          >
            Montar roteiro nesse estilo
            <ArrowRight className="size-4 shrink-0" aria-hidden />
          </button>
        </div>
      </div>
    </article>
  );
}

export function VitrineTiposTurismo() {
  const { planejarViagemPara } = usePlanejador();

  return (
    <section
      id="experiencias"
      aria-labelledby="titulo-experiencias"
      className="scroll-mt-16 border-t border-borda bg-fundo"
    >
      <div className="mx-auto max-w-6xl px-4 pb-4 pt-14 sm:px-6 lg:pt-20">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-wider text-menta-escuro">
            Experiências
          </p>
          <h2
            id="titulo-experiencias"
            className="mt-2 font-titulo text-4xl font-semibold leading-tight tracking-tight text-marinho sm:text-5xl"
          >
            O turismo que combina com vocês
          </h2>
          <p className="mt-3 text-lg leading-relaxed text-marinho-suave">
            Explore perfis — ecológico, gastronômico, litorâneo, histórico, religioso e mais. Cada
            cartão mostra cidades onde isso já é forte.
          </p>
        </div>
      </div>

      <div className="-mx-4 overflow-x-hidden px-0 pb-10 sm:mx-auto sm:max-w-6xl sm:px-6 lg:px-14">
        <TrilhoHorizontalModerno
          variante="claro"
          ariaLabel="Carrossel de tipos de turismo — arraste para o lado"
          classNameTrilho="trilho-gesto items-stretch gap-4 px-4 pb-4 pt-2 scroll-px-4 sm:gap-5 sm:px-0"
        >
          {TIPOS_TURISMO_VITRINE.map((tipo) => (
            <CartaoTipoTurismo key={tipo.id} tipo={tipo} aoPlanejar={planejarViagemPara} />
          ))}
        </TrilhoHorizontalModerno>

        <p className="mx-4 mt-3 text-center text-xs text-marinho-suave sm:mx-0 lg:hidden">
          Passe o dedo para o lado nos cartões — a rolagem é só por gesto, sem barra na tela.
        </p>
        <p className="mt-3 hidden text-center text-xs text-marinho-suave lg:block">
          Use as setas ao lado ou o trackpad para navegar pelos cartões.
        </p>
      </div>
    </section>
  );
}