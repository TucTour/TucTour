"use client";

import { useEffect, useMemo, useState } from "react";

import { CompositorPasseiosRoteiro } from "@/components/guia/compositor-passeios-roteiro";
import type { EntradaDoRoteiro } from "@/lib/motor-roteiro";
import { filtrarIdsPasseiosDoPolo } from "@/lib/compositor-passeios-util";

type Propriedades = {
  entrada: EntradaDoRoteiro;
  passeioIdsIniciais: string[];
  textoDosParametros: string;
  layout?: "completo" | "barra-vendas";
};

export function CompositorRoteiroResultado({
  entrada,
  passeioIdsIniciais,
  textoDosParametros,
  layout = "completo",
}: Propriedades) {
  const idsSincronizadosComUrl = useMemo(() => {
    const parametros = new URLSearchParams(textoDosParametros);
    const naUrl = (parametros.get("passeios") ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    const fonte = naUrl.length > 0 ? naUrl : passeioIdsIniciais;
    return filtrarIdsPasseiosDoPolo(entrada.polo.id, fonte);
  }, [entrada.polo.id, textoDosParametros, passeioIdsIniciais.join(",")]);

  const [passeioIds, definirPasseioIds] = useState(idsSincronizadosComUrl);

  const chaveIdsUrl = idsSincronizadosComUrl.join(",");

  useEffect(() => {
    definirPasseioIds(idsSincronizadosComUrl);
  }, [chaveIdsUrl]); // eslint-disable-line react-hooks/exhaustive-deps -- ids derivados da URL

  return (
    <CompositorPasseiosRoteiro
      modo="resultado"
      layout={layout}
      poloId={entrada.polo.id}
      guiaHandle={entrada.anfitriao?.handle}
      guiaId={entrada.anfitriao?.id}
      passeioIds={passeioIds}
      aoMudarPasseios={definirPasseioIds}
      entradaRoteiro={{ ...entrada, passeioIdsPreferidos: passeioIds }}
      textoDosParametros={textoDosParametros}
    />
  );
}