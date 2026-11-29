"use client";

import { useMemo } from "react";
import { Pencil } from "lucide-react";

import { BarraDoModoDono } from "@/components/guia/barra-do-modo-dono";
import { CabecalhoGuia } from "@/components/guia/cabecalho-guia";
import { DisponibilidadeDoGuia } from "@/components/guia/disponibilidade-do-guia";
import { SecaoMonteRoteiroGuia } from "@/components/guia/secao-monte-roteiro-guia";
import { EdicaoFacilProvider, useEdicaoFacil } from "@/components/guia/edicao-facil";
import { GaleriaGuia } from "@/components/guia/galeria-guia";
import { PasseiosGuia } from "@/components/guia/passeios-guia";
import { PerfilGuia } from "@/components/guia/perfil-guia";
import { SecretariaConcierge } from "@/components/guia/secretaria-concierge";
import { Logo } from "@/components/logo";
import { CompositorPasseiosProvider } from "@/components/guia/contexto-compositor-passeios";
import { PlanejadorProvider } from "@/components/planejador-contexto";
import { aplicarEdicoesAoGuia, aplicarEdicoesAosPasseios } from "@/lib/edicoes-do-guia";
import type { Guia, Passeio } from "@/lib/guias-demo";
import { cn } from "@/lib/utils";

/*
  PÁGINA DO GUIA (parte interativa)
  Junta os dados oficiais do guia com as edições que ele fez (Modo Edição Fácil e
  Onboarding Ping-Pong) e mostra a Secretária Concierge IA 24h para o turista.
  O Link da Bio continua BLINDADO: nenhum outro guia aparece além dos parceiros de confiança.
*/

export function GuiaInterativo({ guia, passeios }: { guia: Guia; passeios: Passeio[] }) {
  return (
    <EdicaoFacilProvider handle={guia.handle}>
      <Conteudo guiaOriginal={guia} passeiosOriginais={passeios} />
    </EdicaoFacilProvider>
  );
}

function Conteudo({ guiaOriginal, passeiosOriginais }: { guiaOriginal: Guia; passeiosOriginais: Passeio[] }) {
  const { ativo, edicoes } = useEdicaoFacil();
  const guia = useMemo(() => aplicarEdicoesAoGuia(guiaOriginal, edicoes), [guiaOriginal, edicoes]);
  const passeios = useMemo(
    () => aplicarEdicoesAosPasseios(passeiosOriginais, edicoes),
    [passeiosOriginais, edicoes],
  );

  return (
    <PlanejadorProvider>
      <CompositorPasseiosProvider>
      <CabecalhoGuia nomeDoGuia={guia.nomeFantasia} />
      <main className={cn("flex-1", ativo && "pb-24")}>
        {/* Só aparece para o dono da página (?editar=1). O turista não vê. */}
        <BarraDoModoDono guia={guia} passeios={passeios} />
        <PerfilGuia guia={guia} />
        <SecaoMonteRoteiroGuia guia={guia} />
        <GaleriaGuia midias={guia.galeria} nomeDoGuia={guia.nomeFantasia} />
        <PasseiosGuia guia={guia} passeios={passeios} />
        {/* Agenda só no Modo Dono: no começo, muitos dias “livres” passam imagem de pouco movimento. */}
        {ativo && <DisponibilidadeDoGuia guia={guia} passeios={passeios} />}
      </main>

      <footer className={cn("border-t border-borda bg-white", ativo && "mb-24")}>
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-8 text-center sm:px-6">
          <Logo />
          <p className="text-xs text-marinho-suave">
            Reserva protegida pelo Bora Viajar! · Guia com cadastro oficial no Cadastur (Ministério
            do Turismo) · Dados tratados conforme a LGPD
          </p>
          {!ativo && (
            <a
              href={`/@${guia.handle}?editar=1`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-marinho-suave underline-offset-2 hover:text-menta-escuro hover:underline"
            >
              <Pencil className="size-3.5" aria-hidden />
              Sou {guia.nomeFantasia}: editar minha página (simulação de login)
            </a>
          )}
        </div>
      </footer>

      {/* A secretária fica escondida enquanto o guia está editando a própria página. */}
      {!ativo && <SecretariaConcierge guia={guia} passeios={passeios} />}
      </CompositorPasseiosProvider>
    </PlanejadorProvider>
  );
}
