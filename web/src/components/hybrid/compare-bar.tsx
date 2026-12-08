"use client";

import Link from "next/link";
import { byId } from "@/lib/tuc/catalog";
import { MAX_COMPARE, useTrip } from "./state";
import { Button, focusRing } from "./ui";
import { X } from "lucide-react";

/** Follows the traveller from the first mark to the comparison, on every screen that lists destinations. */
export function CompareBar() {
  const { compare, toggleCompare } = useTrip();
  if (!compare.length) return null;
  return (
    <div data-bottom-bar className="fixed inset-x-0 bottom-0 z-20 border-t border-mata/10 bg-white p-3 shadow-lg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <ul className="flex flex-wrap items-center gap-2" aria-label="Destinos marcados para comparar">
          {compare.map((id) => (
            <li key={id}><Button variant="chip" onClick={() => toggleCompare(id)}>{byId(id)!.name} <X className="size-3.5" aria-hidden /><span className="sr-only"> (remover da comparação)</span></Button></li>
          ))}
        </ul>
        {/* Says what is missing, or what happens next, instead of dropping a mark without a word. */}
        <p className="text-sm text-mata/75" aria-live="polite">
          {compare.length === 1 ? "Marque mais um para comparar." : compare.length === MAX_COMPARE ? "Limite atingido: marcar outro troca o mais antigo." : ""}
        </p>
        <Link href="/viajometro/comparar" className={`rounded-xl bg-mata-viva px-5 py-3 font-semibold text-white ${focusRing}`}>
          Comparar ({compare.length} de {MAX_COMPARE})
        </Link>
      </div>
    </div>
  );
}
