"use client";

/*
  Monta o roteiro a partir do endereço da página (/roteiro?... ou /fechamento?...).
  Os passeios que o guia anfitrião criou no WhatsApp ou editou no Modo Edição Fácil entram juntos.
  É usado pela tela do Roteiro e pela tela de Fechamento, para as duas mostrarem sempre os mesmos dias e valores.
*/

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";

import { aplicarEdicoesAosPasseios, useEdicoesDoGuia } from "@/lib/edicoes-do-guia";
import { gerarRoteiro, type EntradaDoRoteiro, type RoteiroGerado } from "@/lib/motor-roteiro";
import { lerEnderecoDoRoteiro } from "@/lib/parametros-roteiro";

export function useRoteiroDoEndereco(): {
  entrada: EntradaDoRoteiro | null;
  roteiro: RoteiroGerado | null;
  /** Texto dos parâmetros do endereço (sem o "?"), para montar links para outras telas. */
  textoDosParametros: string;
} {
  const parametros = useSearchParams();
  const textoDosParametros = parametros.toString();

  const entrada = useMemo(
    () => lerEnderecoDoRoteiro(new URLSearchParams(textoDosParametros)),
    [textoDosParametros],
  );

  // Passeios que o guia anfitrião criou (WhatsApp) ou editou entram no roteiro também.
  const edicoesDoAnfitriao = useEdicoesDoGuia(entrada?.anfitriao?.handle ?? null);

  const roteiro = useMemo(
    () =>
      entrada
        ? gerarRoteiro({
            ...entrada,
            ajustarPasseios: (catalogo) => {
              const doPolo = (edicoesDoAnfitriao.passeiosCriados ?? []).filter(
                (passeio) => passeio.poloId === entrada.polo.id,
              );
              return aplicarEdicoesAosPasseios(catalogo, {
                ...edicoesDoAnfitriao,
                passeiosCriados: doPolo,
              });
            },
          })
        : null,
    [entrada, edicoesDoAnfitriao],
  );

  return { entrada, roteiro, textoDosParametros };
}
