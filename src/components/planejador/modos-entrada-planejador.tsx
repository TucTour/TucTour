"use client";

import { CalendarCheck, Compass, PlaneLanding } from "lucide-react";

import { cn } from "@/lib/utils";

export type ModoEntradaPlanejador = "descoberta" | "passagem" | "oraculo";

const MODOS: {
  id: ModoEntradaPlanejador;
  titulo: string;
  texto: string;
  Icone: typeof Compass;
}[] = [
  {
    id: "descoberta",
    titulo: "Descoberta completa",
    texto: "Quero descobrir o destino ideal e montar o roteiro passo a passo.",
    Icone: Compass,
  },
  {
    id: "passagem",
    titulo: "Já comprei a passagem",
    texto: "Já sei cidade e datas — ajuste clima, marés e passeios para lá.",
    Icone: PlaneLanding,
  },
  {
    id: "oraculo",
    titulo: "Melhor data e maré",
    texto: "Compare os 12 meses, avaliações editoriais e a maré do dia escolhido.",
    Icone: CalendarCheck,
  },
];

type Propriedades = {
  ativo: ModoEntradaPlanejador;
  aoMudar: (modo: ModoEntradaPlanejador) => void;
};

/** Três formas de entrar no planejador (equivalente à barra do HTML v6). */
export function ModosEntradaPlanejador({ ativo, aoMudar }: Propriedades) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {MODOS.map(({ id, titulo, texto, Icone }) => {
        const selecionado = id === ativo;
        return (
          <button
            key={id}
            type="button"
            onClick={() => aoMudar(id)}
            className={cn(
              "cartao-solar-interativo flex min-h-[4.5rem] items-start gap-3 p-4 text-left transition-all",
              selecionado && "ring-2 ring-menta bg-marinho text-white",
            )}
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl",
                selecionado ? "bg-menta text-marinho" : "bg-menta-claro text-menta-escuro",
              )}
            >
              <Icone className="size-5" aria-hidden />
            </span>
            <span>
              <span className={cn("block text-sm font-bold", selecionado ? "text-white" : "text-marinho")}>{titulo}</span>
              <span className={cn("mt-1 block text-xs leading-snug", selecionado ? "text-white/85" : "text-marinho-suave")}>
                {texto}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}