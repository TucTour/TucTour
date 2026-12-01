"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

import type { BiomaId } from "@/lib/biomas";

type Poleiro = { x: string; dy: string; style: React.CSSProperties };
type PoleirosGlobais = { get: (bioma: string, largura: number, espelho?: boolean) => Poleiro };

/**
 * O Tuc do design (tuc-rig.js, JS puro) passeando entre os poleiros do bioma enquanto os passeios carregam.
 * O elemento <tuc-voo> é criado à mão (React tentaria gravar `size` como propriedade, que ele só lê) e
 * entra como filho do pai deste componente, porque ele procura os [data-poleiro] ali.
 */
export function TucVoo({ bioma, tamanho }: { bioma: BiomaId; tamanho: number }) {
  const [pronto, setPronto] = useState(false);
  const ancora = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pai = ancora.current?.parentElement;
    if (!pronto || !pai || !customElements.get("tuc-voo")) return;
    const voo = document.createElement("tuc-voo");
    voo.setAttribute("size", String(tamanho));
    voo.setAttribute("pausa", "1.8");
    pai.appendChild(voo);
    return () => voo.remove();
  }, [pronto, tamanho, bioma]);

  const poleiros = pronto ? (window as unknown as { TUC_POLEIROS: PoleirosGlobais }).TUC_POLEIROS : null;
  const a = poleiros?.get(bioma, 170);
  const b = poleiros?.get(bioma, 170, true);

  return (
    <>
      <Script src="/design/tuc-rig.js" strategy="afterInteractive" onReady={() => setPronto(true)} />
      <span ref={ancora} hidden />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, height: 148, paddingTop: 16 }}>
        {a && <div data-poleiro="a" data-poleiro-x={a.x} data-poleiro-dy={a.dy} style={a.style} />}
        {b && <div data-poleiro="b" data-poleiro-x={b.x} data-poleiro-dy={b.dy} style={b.style} />}
      </div>
    </>
  );
}
