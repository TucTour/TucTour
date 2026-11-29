"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

type Item = { pergunta: string; resposta: string };

export function FaqAncoraJp({ itens }: { itens: Item[] }) {
  const [aberto, setAberto] = useState<number | null>(null);

  return (
    <div className="divide-y divide-borda rounded-2xl bg-white ring-1 ring-borda">
      {itens.map((item, indice) => {
        const expandido = aberto === indice;
        return (
          <div key={item.pergunta}>
            <button
              type="button"
              onClick={() => setAberto(expandido ? null : indice)}
              className="flex min-h-12 w-full items-start justify-between gap-3 px-4 py-4 text-left sm:min-h-14 sm:px-5"
              aria-expanded={expandido}
            >
              <span className="font-semibold text-marinho">{item.pergunta}</span>
              <ChevronDown className={cn("size-5 shrink-0 text-marinho-suave transition-transform", expandido && "rotate-180")} />
            </button>
            {expandido && <p className="px-4 pb-4 text-sm leading-relaxed text-marinho-suave sm:px-5">{item.resposta}</p>}
          </div>
        );
      })}
    </div>
  );
}