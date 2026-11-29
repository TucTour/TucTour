"use client";

import { CalendarCheck, CalendarX2 } from "lucide-react";

import { useEdicaoFacil } from "@/components/guia/edicao-facil";
import type { Guia, Passeio } from "@/lib/guias-demo";
import { somarDiasIso } from "@/lib/datas";
import {
  amanhaIso,
  descreverDataIsoCurta,
  diaEstaBloqueado,
  useDataDeHojeIso,
  vagasRestantes,
  vagasVendidasNaAreia,
} from "@/lib/modo-dono";
import { cn } from "@/lib/utils";

/*
  DISPONIBILIDADE DO GUIA (SPEC.md, Seções 3.3 e 3.5)

  Mostra os próximos 7 dias da agenda do guia (só no Modo Edição — o turista não vê no lançamento).
  Um dia travado pelo botão "Bloquear amanhã" do Modo Dono aparece aqui como indisponível.
  Nos passeios
  compartilhados, mostra quantas vagas restam amanhã depois das vendas feitas na areia.
  Nesta demonstração a agenda vem do navegador; o Google Calendar e o Apple Calendar entram depois.
*/

export function DisponibilidadeDoGuia({ guia, passeios }: { guia: Guia; passeios: Passeio[] }) {
  const { edicoes } = useEdicaoFacil();
  const hoje = useDataDeHojeIso();
  if (!hoje) return null;

  const amanha = amanhaIso(hoje);
  const dias = Array.from({ length: 7 }, (_, posicao) => somarDiasIso(amanha, posicao));
  const compartilhados = passeios.filter((passeio) => passeio.modalidade === "compartilhado");

  return (
    <section aria-labelledby="titulo-disponibilidade" className="border-t border-borda bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h2 id="titulo-disponibilidade" className="text-xl font-extrabold text-marinho sm:text-2xl">
          Agenda de {guia.nomeFantasia} nos próximos dias
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {dias.map((dia) => {
            const bloqueado = diaEstaBloqueado(edicoes, dia);
            return (
              <li
                key={dia}
                data-testid={`dia-${dia}`}
                data-situacao={bloqueado ? "indisponivel" : "livre"}
                className={cn(
                  "flex items-center gap-2 rounded-2xl px-3 py-2.5 text-sm ring-1",
                  bloqueado ? "bg-coral-claro text-marinho ring-coral/40" : "bg-menta-claro text-marinho ring-menta/40",
                )}
              >
                {bloqueado ? (
                  <CalendarX2 className="size-5 shrink-0 text-coral" aria-hidden />
                ) : (
                  <CalendarCheck className="size-5 shrink-0 text-menta-escuro" aria-hidden />
                )}
                <span>
                  <span className="block font-bold">{descreverDataIsoCurta(dia)}</span>
                  <span className="block text-xs">{bloqueado ? "Indisponível" : "Livre"}</span>
                </span>
              </li>
            );
          })}
        </ul>

        {compartilhados.length > 0 && (
          <ul className="mt-4 space-y-1 text-sm text-marinho-suave">
            {compartilhados.map((passeio) => {
              const restantes = vagasRestantes(passeio, vagasVendidasNaAreia(edicoes, passeio.id, amanha));
              return (
                <li key={passeio.id} data-testid={`vagas-${passeio.id}`}>
                  <strong className="text-marinho">{passeio.titulo.split(" - ")[0]}</strong>: amanhã restam{" "}
                  <strong className="text-marinho">
                    {restantes} de {passeio.capacidade}
                  </strong>{" "}
                  vagas.
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
