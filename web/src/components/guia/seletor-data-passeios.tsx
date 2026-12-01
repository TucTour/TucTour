"use client";

import { useId, useRef } from "react";
import { CalendarDays, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

type SeletorDataPasseiosProps = {
  valorCampo: string;
  dataExibida: Date | null;
  mostrarSeloHoje?: boolean;
  aoMudar: (valorHtml: string) => void;
  className?: string;
};

function formatarDataLegivel(data: Date): string {
  const formatado = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(data);
  return formatado.charAt(0).toUpperCase() + formatado.slice(1);
}

/** Abre o seletor nativo do sistema (iOS/Android/desktop) quando o navegador permitir. */
function abrirCalendarioNativo(input: HTMLInputElement | null) {
  if (!input) return;
  input.focus({ preventScroll: true });
  if (typeof input.showPicker === "function") {
    try {
      input.showPicker();
    } catch {
      input.click();
    }
    return;
  }
  input.click();
}

export function SeletorDataPasseios({
  valorCampo,
  dataExibida,
  mostrarSeloHoje = false,
  aoMudar,
  className,
}: SeletorDataPasseiosProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const idCampo = useId();

  const textoPrincipal = dataExibida
    ? formatarDataLegivel(dataExibida)
    : "Toque para escolher a data";

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-menta/25 via-menta-claro/50 to-fundo p-px shadow-[0_8px_30px_rgba(1,79,96,0.06)]",
        className,
      )}
    >
      <label
        htmlFor={idCampo}
        className="relative flex w-full min-h-[4.25rem] cursor-pointer items-center gap-3 rounded-[calc(1rem-1px)] bg-white p-3 text-left transition-colors active:bg-fundo/50 hover:bg-fundo/40 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-menta/40 sm:min-h-0 sm:gap-4 sm:p-4"
      >
        <span
          className="pointer-events-none flex size-10 shrink-0 items-center justify-center rounded-xl bg-menta-claro text-menta-escuro ring-1 ring-menta/20 sm:size-12"
          aria-hidden
        >
          <CalendarDays className="size-[18px] sm:size-[22px]" strokeWidth={2.25} />
        </span>

        <span className="pointer-events-none min-w-0 flex-1 pr-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wide text-marinho-suave sm:text-[11px]">
              Data da viagem
            </span>
            {mostrarSeloHoje && (
              <span className="rounded-full bg-menta/25 px-2 py-0.5 text-[10px] font-bold uppercase text-marinho">
                Hoje
              </span>
            )}
          </span>
          <span
            className="mt-0.5 block text-pretty font-titulo text-[15px] font-semibold leading-snug text-marinho sm:text-lg"
            suppressHydrationWarning
          >
            {textoPrincipal}
          </span>
          <span className="mt-0.5 block text-[11px] leading-snug text-marinho-suave sm:hidden">
            Toque para abrir o calendário
          </span>
          <span className="mt-0.5 hidden text-xs text-marinho-suave sm:block">
            Clique para escolher outra data
          </span>
        </span>

        <ChevronRight
          className="pointer-events-none size-4 shrink-0 text-marinho-suave sm:size-5"
          aria-hidden
        />

        <input
          ref={inputRef}
          id={idCampo}
          type="date"
          value={valorCampo}
          onChange={(evento) => aoMudar(evento.target.value)}
          onClick={(evento) => abrirCalendarioNativo(evento.currentTarget)}
          className="seletor-data-passeios-input absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
          aria-label="Escolher data da viagem para atualizar os preços dos passeios"
        />
      </label>
    </div>
  );
}