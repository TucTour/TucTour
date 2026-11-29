"use client";

import { useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  contarNoites,
  inicioDoDia,
  mesmoDia,
  montarGradeDoMes,
  nomeDoMes,
} from "@/lib/datas";

/*
  CALENDÁRIO REAL DE VIAGEM
  O turista toca no dia do check-in e depois no dia do check-out.
  Dias que já passaram ficam bloqueados (a data de hoje vem do aparelho do turista).
*/
type Propriedades = {
  entrada: Date | null;
  saida: Date | null;
  aoMudar: (entrada: Date | null, saida: Date | null) => void;
};

const NOMES_DOS_DIAS = ["D", "S", "T", "Q", "Q", "S", "S"];
const MAXIMO_DE_MESES_NO_FUTURO = 18;

/** A data de hoje nunca muda enquanto a página está aberta, então não há o que "assinar". */
function assinarNada() {
  return () => {};
}

export function CalendarioViagem({ entrada, saida, aoMudar }: Propriedades) {
  // Quantos meses o turista avançou a partir do mês atual (0 = mês atual).
  const [mesesAvancados, setMesesAvancados] = useState(0);

  // A data de hoje só é lida no navegador do turista (no servidor vem vazio).
  const hojeEmMilissegundos = useSyncExternalStore(
    assinarNada,
    () => inicioDoDia(new Date()).getTime(),
    () => null,
  );

  if (hojeEmMilissegundos === null) {
    return (
      <div
        className="h-[318px] animate-pulse rounded-2xl bg-fundo"
        aria-label="Carregando calendário"
      />
    );
  }

  const hoje = new Date(hojeEmMilissegundos);
  const mesVisivel = new Date(hoje.getFullYear(), hoje.getMonth() + mesesAvancados, 1);

  const podeVoltar = mesesAvancados > 0;
  const podeAvancar = mesesAvancados < MAXIMO_DE_MESES_NO_FUTURO;

  const grade = montarGradeDoMes(mesVisivel);

  function mudarMes(deslocamento: number) {
    setMesesAvancados((atual) =>
      Math.min(MAXIMO_DE_MESES_NO_FUTURO, Math.max(0, atual + deslocamento)),
    );
  }

  function aoTocarNoDia(dia: Date) {
    // Começa uma nova escolha se ainda não há check-in, se já há as duas datas,
    // ou se o turista tocou em um dia anterior ao check-in.
    if (!entrada || (entrada && saida) || dia.getTime() <= entrada.getTime()) {
      aoMudar(dia, null);
      return;
    }
    aoMudar(entrada, dia);
  }

  return (
    <div className="rounded-2xl border border-borda bg-white p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => mudarMes(-1)}
          disabled={!podeVoltar}
          aria-label="Mês anterior"
          className="flex size-9 cursor-pointer items-center justify-center rounded-full text-marinho transition-colors hover:bg-menta-claro disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="size-5" />
        </button>
        <p className="text-sm font-bold text-marinho" aria-live="polite">
          {nomeDoMes(mesVisivel)}
        </p>
        <button
          type="button"
          onClick={() => mudarMes(1)}
          disabled={!podeAvancar}
          aria-label="Próximo mês"
          className="flex size-9 cursor-pointer items-center justify-center rounded-full text-marinho transition-colors hover:bg-menta-claro disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase text-marinho-suave">
        {NOMES_DOS_DIAS.map((nome, posicao) => (
          <span key={posicao} className="py-1">
            {nome}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {grade.map((dia, posicao) => {
          if (!dia) return <span key={`vazio-${posicao}`} />;

          const jaPassou = dia.getTime() < hoje.getTime();
          const ehEntrada = entrada ? mesmoDia(dia, entrada) : false;
          const ehSaida = saida ? mesmoDia(dia, saida) : false;
          const estaNoIntervalo =
            entrada && saida
              ? dia.getTime() > entrada.getTime() && dia.getTime() < saida.getTime()
              : false;
          const ehHoje = mesmoDia(dia, hoje);

          return (
            <div
              key={dia.getTime()}
              className={cn(
                "flex justify-center",
                estaNoIntervalo && "bg-menta-claro",
                ehEntrada && saida && "rounded-l-full bg-menta-claro",
                ehSaida && "rounded-r-full bg-menta-claro",
              )}
            >
              <button
                type="button"
                disabled={jaPassou}
                onClick={() => aoTocarNoDia(dia)}
                aria-label={dia.toLocaleDateString("pt-BR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
                aria-pressed={ehEntrada || ehSaida}
                className={cn(
                  "flex size-9 cursor-pointer items-center justify-center rounded-full text-sm transition-colors",
                  jaPassou && "cursor-not-allowed text-slate-300 line-through",
                  !jaPassou && !ehEntrada && !ehSaida && "text-marinho hover:bg-menta-claro",
                  ehHoje && !ehEntrada && !ehSaida && "font-bold ring-1 ring-menta",
                  (ehEntrada || ehSaida) && "bg-menta font-bold text-marinho",
                )}
              >
                {dia.getDate()}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-center text-xs text-marinho-suave">
        {!entrada && "Toque no dia do seu check-in"}
        {entrada && !saida && "Agora toque no dia do seu check-out"}
        {entrada && saida && (
          <span className="font-semibold text-menta-escuro">
            {contarNoites(entrada, saida)}{" "}
            {contarNoites(entrada, saida) === 1 ? "noite" : "noites"} de viagem
          </span>
        )}
      </p>
    </div>
  );
}
