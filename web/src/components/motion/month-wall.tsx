"use client";

import type { CSSProperties } from "react";
import { MONTHS } from "@/data/tuc/destinations";
import { allDestinations } from "@/lib/tuc/catalog";
import { focusRing } from "../hybrid/button-style";
import { Photo } from "../hybrid/ui";

interface Winner {
  name: string;
  photo: string;
}

/**
 * The year as twelve glazed tiles. Each one says how many destinations are great to visit that month (their best season);
 * picking one turns the wall in a wave from that tile, which then shows the month's first place.
 */
export function MonthWall({ month, onPick, winner }: { month: number; onPick: (month: number) => void; winner?: Winner }) {
  const counts = MONTHS.map((_, i) => allDestinations().filter((d) => d.bestMonths.includes(i)).length);
  const most = Math.max(1, ...counts);

  return (
    <div className="mt-4 grid grid-cols-4 gap-1 lg:grid-cols-6" role="group" aria-label="Mês do ranking">
      {MONTHS.map((name, i) => {
        const on = i === month;
        return (
          <button key={name} type="button" aria-pressed={on} onClick={() => onPick(i)} className={`h-28 cursor-pointer rounded-lg [perspective:40rem] aria-pressed:relative aria-pressed:z-10 aria-pressed:ring-4 aria-pressed:ring-sol sm:h-32 ${focusRing}`}>
            <span
              key={month}
              style={{ "--d": `${Math.abs(i - month) * 45}ms` } as CSSProperties}
              className={`vira relative flex size-full flex-col items-start overflow-hidden rounded-lg p-2.5 text-left text-mata ${on ? "bg-sol" : "bg-white"}`}
            >
              {on && winner ? (
                <span aria-hidden className="absolute inset-0">
                  <Photo src={winner.photo} alt="" className="size-full" sizes="12rem" />
                </span>
              ) : (
                // The glaze: a quarter circle that grows with the month's count.
                <span aria-hidden style={{ scale: counts[i] / most }} className={`absolute right-0 bottom-0 size-20 origin-bottom-right rounded-tl-full ${on ? "bg-white/60" : "bg-anil/12"}`} />
              )}
              <span className={`relative rounded-md text-sm font-bold capitalize ${on && winner ? "bg-sol px-1.5" : ""}`}>{name.slice(0, 3)}</span>
              {on && winner ? (
                <span aria-hidden className="relative mt-auto max-w-full truncate rounded-md bg-sol px-1.5 text-xs font-semibold">{winner.name}</span>
              ) : (
                <span className="relative mt-auto text-[11px] leading-tight sm:text-xs">
                  <strong className="font-titulo block text-xl tabular-nums sm:text-2xl">{counts[i]}</strong>
                  {counts[i] === 1 ? "destino ótimo" : "destinos ótimos"} na época
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
