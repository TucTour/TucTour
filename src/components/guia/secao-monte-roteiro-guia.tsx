import { ShieldCheck } from "lucide-react";

import { CompositorPasseiosRoteiro } from "@/components/guia/compositor-passeios-roteiro";
import { MiniQuestionario } from "@/components/mini-questionario";
import type { Guia } from "@/lib/guias-demo";

/*
  Convite para montar o pacote com o guia — aparece cedo na página,
  antes de galeria e preços (evita impressão de agenda vazia no início).
*/
export function SecaoMonteRoteiroGuia({ guia }: { guia: Guia }) {
  return (
    <section
      id="planejar"
      aria-labelledby="titulo-monte-roteiro"
      className="scroll-mt-20 border-t border-borda bg-marinho"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_1fr]">
        <div className="text-white">
          <p className="text-sm font-bold uppercase tracking-wider text-menta">Roteiro de 4 a 5 dias</p>
          <h2 id="titulo-monte-roteiro" className="mt-2 font-titulo text-3xl font-semibold leading-tight sm:text-4xl">
            Monte sua viagem completa com {guia.nomeFantasia}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white/85">
            Responda 5 perguntas rápidas. {guia.nomeFantasia} faz os dias que ele já faz e chama os
            parceiros de confiança dele para o resto. Você vê tudo antes de pagar.
          </p>
          <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-white/90">
            <ShieldCheck className="size-5 shrink-0 text-menta" aria-hidden />
            Se houver imprevisto, trocamos o guia até as 06h30 sem mudar o seu roteiro.
          </p>
        </div>
        <MiniQuestionario
          poloFixoId={guia.poloId}
          guiaHandle={guia.handle}
          nomeDoGuia={guia.nomeFantasia}
        />
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-16">
        <CompositorPasseiosRoteiro
          modo="pagina-guia"
          poloId={guia.poloId}
          nomeDoGuia={guia.nomeFantasia}
          guiaHandle={guia.handle}
          guiaId={guia.id}
        />
      </div>
    </section>
  );
}