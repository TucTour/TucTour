"use client";

import { Layers, Pointer, X } from "lucide-react";

import { Button } from "@/components/ui/button";

export type ChipTrilha = { id: string; rotulo: string; removivel?: boolean };

type Propriedades = {
  chips: ChipTrilha[];
  aoLimpar: () => void;
  aoRemoverChip?: (id: string) => void;
};

/** Painel “Seu roteiro em construção” (inspirado no protótipo v6, paleta Bora Viajar). */
export function TrilhaRoteiroConstrucao({ chips, aoLimpar, aoRemoverChip }: Propriedades) {
  return (
    <div className="cartao-solar ring-2 ring-dourado/40 bg-gradient-to-br from-white to-menta-claro/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-menta-escuro">
          <Layers className="size-4" aria-hidden />
          Seu roteiro em construção
        </p>
        {chips.length > 0 && (
          <Button type="button" variant="fantasma" size="pequeno" onClick={aoLimpar} className="text-marinho-suave">
            Limpar tudo
          </Button>
        )}
      </div>
      <div className="mt-3 flex min-h-8 flex-wrap gap-2">
        {chips.length === 0 ? (
          <span className="inline-flex items-center gap-2 text-sm italic text-marinho-suave">
            <Pointer className="size-4" aria-hidden />
            Nenhuma escolha ainda — use a busca, os polos ou o calendário abaixo.
          </span>
        ) : (
          chips.map((chip) =>
            chip.removivel && aoRemoverChip ? (
              <ChipRemovivel key={chip.id} rotulo={chip.rotulo} aoRemover={() => aoRemoverChip(chip.id)} />
            ) : (
              <span
                key={chip.id}
                className="entra inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-marinho ring-1 ring-dourado/50"
              >
                {chip.rotulo}
              </span>
            ),
          )
        )}
      </div>
    </div>
  );
}

/** Chip removível (reservado para questionário futuro). */
export function ChipRemovivel({ rotulo, aoRemover }: { rotulo: string; aoRemover: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-marinho ring-1 ring-menta/40">
      {rotulo}
      <button type="button" onClick={aoRemover} className="rounded p-0.5 hover:bg-menta-claro" aria-label={`Remover ${rotulo}`}>
        <X className="size-3" />
      </button>
    </span>
  );
}