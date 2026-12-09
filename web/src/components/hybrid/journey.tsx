"use client";

import { Fragment } from "react";
import { focusRing } from "./ui";
import { Check, Maximize, Minimize } from "lucide-react";
import { buttonClass } from "./button-style";

const STEPS = ["Conhecer", "Explorar", "Como chegar", "Resumo"] as const;

/** The four steps pinned under the site header: quiet, always there, and every step is one click away. */
export function JourneyNav({ step, go, full, onFullscreen }: { step: number; go: (step: number) => void; full: boolean; onFullscreen?: () => void }) {
  return (
    <nav aria-label="Etapas da viagem" className="[view-transition-name:etapas] sticky top-[var(--shell-h,4rem)] in-[:fullscreen]:top-0 z-20 border-b border-mata/10 bg-white/95 backdrop-blur">
      <ol className="mx-auto flex max-w-6xl items-center gap-0.5 px-2 py-2 sm:gap-2 sm:px-4">
        {STEPS.map((label, i) => (
          <Fragment key={label}>
            <li>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === step ? "step" : undefined}
                className={`flex cursor-pointer items-center gap-2 rounded-full py-1 pr-1 pl-1 text-sm whitespace-nowrap sm:pr-3 font-semibold transition-colors ${i === step ? "bg-louca text-anil" : "hover:bg-louca"} ${focusRing}`}
              >
                <span aria-hidden className={`grid size-7 place-items-center rounded-full text-xs tabular-nums transition-colors ${i === step ? "bg-anil text-white" : i < step ? "bg-folha text-white" : "border border-mata/25 text-mata/70"}`}>
                  {i < step ? <Check className="size-3.5" /> : i + 1}
                </span>
                <span className={i === step ? "" : "sr-only sm:not-sr-only"}>{label}</span>
                {i < step && <span className="sr-only"> (concluída)</span>}
              </button>
            </li>
            {i < STEPS.length - 1 && <li aria-hidden className={`h-px min-w-1 flex-1 sm:min-w-3 ${i < step ? "bg-folha" : "bg-mata/15"}`} />}
          </Fragment>
        ))}
        {onFullscreen && (
          <li className="ml-auto sm:pl-2">
            <button type="button" onClick={onFullscreen} aria-pressed={full} className={`${buttonClass("icon")} sm:w-auto sm:px-4 sm:text-sm`}>
              {full ? <Minimize className="size-4" aria-hidden /> : <Maximize className="size-4" aria-hidden />}
              <span className="sr-only sm:not-sr-only">{full ? "Sair da tela cheia" : "Tela cheia"}</span>
            </button>
          </li>
        )}
      </ol>
    </nav>
  );
}
