"use client";

import { useEffect, useRef, useState } from "react";

import { limitar, useMovimentoReduzido } from "@/lib/movimento";

/*
  FRASE QUE ACENDE (o segundo "momento" da página)
  Uma frase grande cujas palavras vão ficando escuras, uma a uma, conforme a pessoa
  rola a tela - como se alguém lesse em voz alta. Funciona no celular.
  Com "reduzir movimento", a frase já aparece inteira, escura.
*/
type Propriedades = {
  texto: string;
  /** Marca ("h2", "p"...) usada para a frase. */
  como?: "h2" | "p";
  id?: string;
  className?: string;
};

export function FraseQueAcende({ texto, como: Marca = "p", id, className }: Propriedades) {
  const reduzido = useMovimentoReduzido();
  const [noCliente, setNoCliente] = useState(false);
  const caixaRef = useRef<HTMLElement>(null);
  const palavrasRef = useRef<(HTMLSpanElement | null)[]>([]);
  const palavras = texto.split(" ");

  useEffect(() => {
    setNoCliente(true);
  }, []);

  useEffect(() => {
    if (!noCliente || reduzido) return;

    let quadro = 0;

    function atualizar() {
      quadro = 0;
      const caixa = caixaRef.current;
      if (!caixa) return;

      const altura = window.innerHeight;
      const { top, height } = caixa.getBoundingClientRect();
      // Começa quando a frase entra por baixo (85% da tela) e termina quando passa de 45%.
      const progresso = limitar((altura * 0.85 - top) / (altura * 0.4 + height), 0, 1);
      const total = palavrasRef.current.length;

      palavrasRef.current.forEach((palavra, posicao) => {
        if (!palavra) return;
        const luz = limitar(progresso * (total + 1) - posicao, 0, 1);
        palavra.style.opacity = String(0.2 + 0.8 * luz);
      });
    }

    function aoRolar() {
      if (quadro === 0) quadro = window.requestAnimationFrame(atualizar);
    }

    atualizar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
      if (quadro !== 0) window.cancelAnimationFrame(quadro);
    };
  }, [noCliente, reduzido]);

  const opacidadeFixa = !noCliente ? 0.2 : reduzido ? 1 : 0.2;

  return (
    <Marca id={id} ref={caixaRef as React.Ref<never>} className={className} suppressHydrationWarning>
      {palavras.map((palavra, posicao) => (
        <span
          key={`${palavra}-${posicao}`}
          ref={(elemento) => {
            palavrasRef.current[posicao] = elemento;
          }}
          style={{ opacity: opacidadeFixa }}
          className="transition-opacity duration-200"
        >
          {palavra}
          {posicao < palavras.length - 1 ? " " : ""}
        </span>
      ))}
    </Marca>
  );
}
