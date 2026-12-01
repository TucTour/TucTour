"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, CalendarDays, Hotel, MapPin, Phone, Users } from "lucide-react";

import { Cabecalho } from "@/components/cabecalho";
import { CabecalhoGuia } from "@/components/guia/cabecalho-guia";
import { EstadoVazioViagem } from "@/components/layout/estado-vazio-viagem";
import { FaixaTituloPagina } from "@/components/layout/faixa-titulo-pagina";
import { Rodape } from "@/components/rodape";
import { PainelAntiFuro, filaDeSubstitutosDoItem } from "@/components/reserva/painel-anti-furo";
import { PainelD15 } from "@/components/reserva/painel-d15";
import { PainelDeAgenda } from "@/components/reserva/painel-de-agenda";
import { Button } from "@/components/ui/button";
import {
  ESTADO_INICIAL_DO_DIA,
  reduzirDia,
  type AcaoDoDia,
  type EstadoDoDia,
} from "@/lib/anti-furo";
import type { SubstituicoesAprovadas } from "@/lib/calendario";
import { converterTextoEmData, formatarDataCurta, formatarDataLonga } from "@/lib/datas";
import type { Reserva } from "@/lib/fechamento";
import { formatarMoeda } from "@/lib/precos";
import { lerSimulacaoSalva, salvarSimulacao, useReservaSalva } from "@/lib/reservas-salvas";

/*
  TELA DA RESERVA CONFIRMADA (voucher)
  Reúne: o voucher, a Linha do Tempo Anti-Furo (19:00, 20:00, 06:00, 06:30 e 30 min antes) e a Agenda (.ics).
  A reserva é lida do navegador (simulação) pelo código do voucher no endereço: /reserva?codigo=BV-...
*/

export function PaginaDaReserva() {
  const parametros = useSearchParams();
  const codigo = parametros.get("codigo");
  const { reserva, pronto } = useReservaSalva(codigo);

  if (!pronto) {
    return (
      <main className="flex min-h-screen flex-1 items-center justify-center bg-fundo">
        <p className="text-lg font-semibold text-marinho">Abrindo a sua reserva... 🎟️</p>
      </main>
    );
  }

  if (!reserva) {
    return (
      <EstadoVazioViagem
        emoji="🎟️"
        titulo="Não encontramos esta reserva neste navegador"
        descricao="Nesta demonstração a reserva fica guardada só no aparelho em que o pagamento foi simulado. Monte o roteiro de novo e simule o pagamento para gerar um voucher."
      />
    );
  }

  return <ReservaAberta reserva={reserva} />;
}

function ReservaAberta({ reserva }: { reserva: Reserva }) {
  // Este componente só aparece depois que a página abriu no navegador, então já pode ler o que foi simulado antes.
  const [estados, setEstados] = useState<Record<number, EstadoDoDia>>(
    () => lerSimulacaoSalva<Record<number, EstadoDoDia>>(reserva.codigoVoucher) ?? {},
  );

  const estadosCompletos = useMemo(() => {
    const todos: Record<number, EstadoDoDia> = {};
    for (const item of reserva.itens) todos[item.numero] = estados[item.numero] ?? ESTADO_INICIAL_DO_DIA;
    return todos;
  }, [estados, reserva.itens]);

  // Quem assumiu cada dia depois da aprovação do turista (alimenta a agenda e a linha do tempo).
  const substituicoes = useMemo(() => {
    const resultado: SubstituicoesAprovadas = {};
    for (const item of reserva.itens) {
      const aprovado = estadosCompletos[item.numero].substitutoAprovado;
      if (aprovado) resultado[item.numero] = aprovado;
    }
    return resultado;
  }, [estadosCompletos, reserva.itens]);

  function agir(numeroDoDia: number, acao: AcaoDoDia) {
    const item = reserva.itens.find((candidato) => candidato.numero === numeroDoDia);
    if (!item) return;
    const fila = filaDeSubstitutosDoItem(item);
    const proximos = {
      ...estados,
      [numeroDoDia]: reduzirDia(estados[numeroDoDia] ?? ESTADO_INICIAL_DO_DIA, acao, fila),
    };
    setEstados(proximos);
    salvarSimulacao(reserva.codigoVoucher, proximos);
  }

  const entrada = converterTextoEmData(reserva.dataCheckinIso);
  const saida = converterTextoEmData(reserva.dataCheckoutIso);
  const nomes = reserva.nomeConjuge ? `${reserva.nomeTurista} e ${reserva.nomeConjuge}` : reserva.nomeTurista;

  return (
    <>
      {reserva.anfitriaoNome ? <CabecalhoGuia nomeDoGuia={reserva.anfitriaoNome} /> : <Cabecalho />}
      <main className="flex-1 bg-fundo">
        <FaixaTituloPagina
          rotulo="Reserva confirmada (pagamento simulado)"
          titulo={`Tudo certo, ${reserva.nomeTurista.split(" ")[0]}!`}
          descricao={`Sua viagem a ${reserva.poloNome}/${reserva.uf} está reservada. Abaixo estão o voucher, a linha do tempo do embarque, a agenda para o seu calendário e o checklist da viagem.`}
          largura="5xl"
          abaixo={
            <>
            <div className="cartao-solar grid gap-4 p-5 ring-menta/30 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-marinho-suave">Código do voucher</p>
                <p className="mt-1 font-mono text-3xl font-extrabold text-marinho">{reserva.codigoVoucher}</p>
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-marinho-suave">Total pago</p>
                <p className="text-2xl font-extrabold text-marinho">{formatarMoeda(reserva.valorTotalPagoTurista)}</p>
              </div>
              <ul className="space-y-2 text-sm text-marinho">
                <li className="flex items-start gap-2">
                  <Users className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                  {nomes} · {reserva.pessoas} {reserva.pessoas === 1 ? "pessoa" : "pessoas"}
                </li>
                <li className="flex items-start gap-2">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                  {formatarDataLonga(entrada)} a {formatarDataLonga(saida)}
                </li>
                {reserva.hotel && (
                  <li className="flex items-start gap-2">
                    <Hotel className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                    {reserva.hotel}
                  </li>
                )}
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                  {reserva.whatsappTurista}
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                  {reserva.itens.length} {reserva.itens.length === 1 ? "dia" : "dias"} de passeio:{" "}
                  {reserva.itens.map((item) => formatarDataCurta(converterTextoEmData(item.dataIso))).join(" · ")}
                </li>
              </ul>
            </div>

            <nav aria-label="Seções da reserva" className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
              {[
                ["#anti-furo", "Linha do Tempo e Embarque"],
                ["#agenda", "Agenda (.ics)"],
                ["#d15", "Vídeo D-15 e checklist"],
              ].map(([destino, rotulo]) => (
                <a
                  key={destino}
                  href={destino}
                  className="rounded-full bg-white px-4 py-2 text-marinho ring-1 ring-borda hover:ring-menta"
                >
                  {rotulo}
                </a>
              ))}
            </nav>
            </>
          }
        />

        <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6">
          <section id="anti-furo" aria-labelledby="titulo-anti-furo" className="scroll-mt-24">
            <h2 id="titulo-anti-furo" className="font-titulo text-2xl font-semibold text-marinho sm:text-3xl">
              Linha do Tempo Anti-Furo
            </h2>
            <p className="mb-5 mt-1 text-marinho-suave">
              Você nunca fica sem guia: todo dia de passeio passa por 4 checagens, e existe um plano B automático.
            </p>
            <PainelAntiFuro reserva={reserva} estados={estadosCompletos} substituicoes={substituicoes} aoAgir={agir} />
          </section>

          <section id="agenda" aria-labelledby="titulo-agenda" className="scroll-mt-24">
            <h2 id="titulo-agenda" className="font-titulo text-2xl font-semibold text-marinho sm:text-3xl">
              Agenda Google e Apple
            </h2>
            <p className="mb-5 mt-1 text-marinho-suave">
              Os eventos já saem com o horário exato, o hotel no Google Maps e o contato de quem vai te buscar.
            </p>
            <PainelDeAgenda reserva={reserva} substituicoes={substituicoes} />
          </section>

          <section id="d15" aria-labelledby="titulo-d15" className="scroll-mt-24">
            <h2 id="titulo-d15" className="font-titulo text-2xl font-semibold text-marinho sm:text-3xl">
              Vídeo D-15 e checklist de bagagem
            </h2>
            <p className="mb-5 mt-1 text-marinho-suave">
              15 dias antes da viagem você recebe no WhatsApp um vídeo com tudo o que levar, e onde comprar com calma no
              Mercado Livre e na Amazon.
            </p>
            <PainelD15 reserva={reserva} />
          </section>
        </div>
      </main>

      <Rodape />
    </>
  );
}
