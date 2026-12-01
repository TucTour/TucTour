"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";

import { CalendarioViagem } from "@/components/calendario-viagem";
import { Button } from "@/components/ui/button";
import { PACOTE_DEMONSTRACAO_4_DIAS } from "@/lib/engenharia-tarifaria-jp";
import { formatarMoeda } from "@/lib/precos";
import { CAMINHO_PLANEJADOR_INTELIGENTE } from "@/lib/site";
import { formatarDataIso } from "@/lib/parametros-roteiro";
import type { PerfilDoGrupo } from "@/lib/motor-roteiro";
import { cn } from "@/lib/utils";

const PERFIS: { id: PerfilDoGrupo; rotulo: string }[] = [
  { id: "casal", rotulo: "Casal" },
  { id: "familia", rotulo: "Família" },
  { id: "amigos", rotulo: "Amigos" },
];

type Propriedades = {
  textoBotao: string;
  microcopy: string;
};

/*
  Widget acima da dobra: calendário visual (sem datas passadas) + perfil + CTA.
*/
export function WidgetRoteiroAncoraJp({ textoBotao, microcopy }: Propriedades) {
  const [entrada, setEntrada] = useState<Date | null>(null);
  const [saida, setSaida] = useState<Date | null>(null);
  const [perfil, setPerfil] = useState<PerfilDoGrupo>("casal");
  const [semData, setSemData] = useState(false);

  const datasCompletas = entrada !== null && saida !== null && saida.getTime() > entrada.getTime();

  const hrefPrincipal = useMemo(() => {
    if (semData) {
      const parametros = new URLSearchParams();
      parametros.set("polo", "joao-pessoa-pb");
      parametros.set("cidade", "joao-pessoa-pb");
      return `${CAMINHO_PLANEJADOR_INTELIGENTE}?${parametros.toString()}`;
    }
    if (!datasCompletas || !entrada || !saida) {
      return `${CAMINHO_PLANEJADOR_INTELIGENTE}?polo=joao-pessoa-pb&cidade=joao-pessoa-pb`;
    }
    const parametros = new URLSearchParams();
    parametros.set("destino", "joao-pessoa");
    parametros.set("entrada", formatarDataIso(entrada));
    parametros.set("saida", formatarDataIso(saida));
    parametros.set("perfil", perfil);
    parametros.set("pessoas", perfil === "familia" ? "4" : "2");
    parametros.set("formato", "privativo");
    return `/roteiro?${parametros.toString()}`;
  }, [entrada, saida, perfil, semData, datasCompletas]);

  function aoMudarDatas(novaEntrada: Date | null, novaSaida: Date | null) {
    setSemData(false);
    setEntrada(novaEntrada);
    setSaida(novaSaida);
  }

  return (
    <div className="cartao-solar-interativo rounded-2xl p-4 sm:p-5">
      <p className="text-sm font-semibold text-marinho">Quando vocês vêm a João Pessoa?</p>

      {semData ? (
        <p className="mt-3 rounded-xl bg-fundo px-3 py-4 text-sm text-marinho-suave">
          Sem problema: o planejador mostra a melhor época e a maré mês a mês, mesmo sem data fechada.
        </p>
      ) : (
        <div className="mt-3" id="calendario-ancora-jp">
          <CalendarioViagem entrada={entrada} saida={saida} aoMudar={aoMudarDatas} />
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setSemData((atual) => !atual);
          if (!semData) {
            setEntrada(null);
            setSaida(null);
          }
        }}
        className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-menta-escuro hover:underline"
      >
        {semData ? "Quero escolher datas no calendário" : "Ainda não tenho data"}
      </button>

      <p className="mt-4 flex items-center gap-1 text-sm font-semibold text-marinho">
        <Users className="size-4 text-menta-escuro" aria-hidden /> Quem vai com você?
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {PERFIS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPerfil(item.id)}
            className={cn(
              "min-h-11 rounded-full px-4 py-2 text-sm font-bold transition-colors",
              perfil === item.id ? "bg-marinho text-white" : "bg-fundo text-marinho ring-1 ring-borda",
            )}
          >
            {item.rotulo}
          </button>
        ))}
      </div>

      {datasCompletas || semData ? (
        <Button asChild variant="conversao" size="grande" className="mt-4 w-full">
          <Link href={hrefPrincipal}>🌞 {textoBotao}</Link>
        </Button>
      ) : (
        <Button type="button" variant="conversao" size="grande" className="mt-4 w-full opacity-80" disabled>
          🌞 Escolha check-in e check-out no calendário
        </Button>
      )}

      <p className="mt-2 text-center text-xs text-marinho-suave">
        {microcopy} Pacote de 4 dias a partir de {formatarMoeda(PACOTE_DEMONSTRACAO_4_DIAS.vipPassportPortalSumBRL)} no
        portal (referência {formatarMoeda(PACOTE_DEMONSTRACAO_4_DIAS.traditionalAgencySumBRL)} em agências).
      </p>
    </div>
  );
}