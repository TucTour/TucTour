"use client";

import { usePathname } from "next/navigation";

import { varsDoBioma } from "@/lib/biomas";

import { CabecalhoDestino, ITENS_DO_MENU } from "./menu-destino";
import "./destino-home.css";

/** Cabeçalho do design nas demais páginas: mesmo logo, menu e cores (tema neutro), com a página atual marcada. */
export function CabecalhoSite() {
  const caminho = usePathname();
  const atual = ITENS_DO_MENU.find((i) => (i.href === "/" ? caminho === "/" : caminho.startsWith(i.href)))?.rotulo ?? "";
  return (
    <div className="dh-root" style={{ ...varsDoBioma("neutro"), minHeight: 0 } as React.CSSProperties}>
      <CabecalhoDestino atual={atual} />
    </div>
  );
}
