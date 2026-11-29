import Image from "next/image";
import {
  AlertTriangle,
  Clock,
  MapPinned,
  MessageCircleHeart,
  PauseCircle,
  ShieldCheck,
  Users,
  Waves,
} from "lucide-react";

import type { DiaDoRoteiro, SeloDeCarinho } from "@/lib/motor-roteiro";
import { descreverEsforco } from "@/lib/motor-roteiro";
import { formatarAlturaDaMare, formatarMinutosComoHorario } from "@/lib/mares";
import { formatarMoeda } from "@/lib/precos";
import { NOMES_DAS_TEMPORADAS } from "@/lib/temporadas";
import { cn } from "@/lib/utils";

type Propriedades = {
  dia: DiaDoRoteiro;
  selosDoDia: SeloDeCarinho[];
  hotel: string;
  nomeDoAnfitriao: string | null;
  /** Menos blocos coloridos; selos ficam só na seção do vídeo. */
  compacto?: boolean;
};

function formatarDiaCompleto(data: Date): string {
  const texto = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(data);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Cartão de um dia do roteiro, com guia, horário, maré, selos de carinho e preço. */
export function DiaDoRoteiroCartao({ dia, selosDoDia, hotel, nomeDoAnfitriao, compacto }: Propriedades) {
  const { passeio, guia, mare } = dia;
  const esforco = descreverEsforco(passeio.nivelEsforco);

  const localDeEmbarque =
    passeio.tipoEmbarque === "hotel"
      ? hotel.trim()
        ? `Busca gratuita em: ${hotel.trim()}`
        : "Busca gratuita no seu hotel"
      : "Ponto de encontro fixo (enviamos o mapa na véspera)";

  return (
    <article className="cartao-solar-interativo overflow-hidden">
      <div className="grid md:grid-cols-[280px_1fr]">
        <div className="relative min-h-52 md:min-h-full">
          <Image
            src={passeio.fotos[0]}
            alt={`Foto do passeio do dia ${dia.numero}: ${passeio.titulo}`}
            fill
            sizes="(min-width: 768px) 280px, 100vw"
            className="object-cover"
          />
          <span className="absolute left-3 top-3 rounded-full bg-marinho px-3 py-1 text-xs font-extrabold text-white shadow">
            Dia {dia.numero}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="text-marinho-suave">{formatarDiaCompleto(dia.data)}</span>
            <span className="rounded-full bg-fundo px-2.5 py-1 text-marinho ring-1 ring-borda">
              {NOMES_DAS_TEMPORADAS[dia.temporada]}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-1",
                esforco.cor === "alto" && "bg-coral-claro text-coral-escuro",
                esforco.cor === "medio" && "bg-dourado/30 text-marinho",
                esforco.cor === "leve" && "bg-menta-claro text-menta-escuro",
              )}
            >
              {esforco.rotulo}
            </span>
          </div>

          <h3 className="mt-2 text-xl font-extrabold text-marinho">{passeio.titulo}</h3>

          {/* Guia executor */}
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-marinho">
            <ShieldCheck className="size-4 text-menta-escuro" aria-hidden />
            <span>
              Com <strong>{guia.nomeFantasia}</strong>
            </span>
            <span className="rounded-full bg-menta-claro px-2 py-0.5 text-[11px] font-bold text-menta-escuro">
              Cadastur Verificado
            </span>
            {dia.ehDoAnfitriao && (
              <span className="rounded-full bg-dourado/30 px-2 py-0.5 text-[11px] font-bold text-marinho">
                Seu guia anfitrião
              </span>
            )}
            {dia.ehParceiroDoAnfitriao && nomeDoAnfitriao && (
              <span className="rounded-full bg-fundo px-2 py-0.5 text-[11px] font-semibold text-marinho-suave ring-1 ring-borda">
                Parceiro de confiança de {nomeDoAnfitriao}
              </span>
            )}
          </p>

          <ul className="mt-3 space-y-1.5 text-sm text-marinho">
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
              <span>
                Saída às {dia.horarioDeSaida}
                {!passeio.dependeMareBaixa && ` · volta ${passeio.horarioRetorno}`}
                {passeio.dependeMareBaixa && ` · ${passeio.horarioRetorno.toLowerCase()}`}
              </span>
            </li>
            {mare && (
              <li className="flex items-start gap-2">
                <Waves className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                <span>
                  Maré baixa de <strong>{formatarAlturaDaMare(mare.alturaEmMetros)}</strong> às{" "}
                  {formatarMinutosComoHorario(mare.minutoDoDia)}
                  <span className="text-marinho-suave"> (horário ilustrativo)</span>
                </span>
              </li>
            )}
            <li className="flex items-start gap-2">
              <MapPinned className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
              {localDeEmbarque}
            </li>
            <li className="flex items-start gap-2">
              <Users className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
              {dia.descricaoDoPreco}
            </li>
          </ul>

          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Paradas do passeio">
            {passeio.paradas.map((parada) => (
              <li
                key={parada}
                className="rounded-full bg-menta-claro px-2.5 py-1 text-xs font-semibold text-marinho"
              >
                {parada}
              </li>
            ))}
          </ul>

          {!compacto &&
            selosDoDia.map((selo) => (
              <p
                key={selo.id}
                className="mt-4 flex gap-2 rounded-2xl bg-menta-claro p-3 text-sm leading-relaxed text-marinho"
              >
                <span aria-hidden>{selo.emoji}</span>
                <span>{selo.texto}</span>
              </p>
            ))}

          {dia.avisoDeModalidade && (
            <p className="mt-3 flex gap-2 rounded-xl bg-coral-claro p-3 text-xs leading-relaxed text-marinho">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
              {dia.avisoDeModalidade}
            </p>
          )}
          {dia.agendaPausadaPorCertificado && (
            <p className="mt-3 flex gap-2 rounded-xl bg-coral-claro p-3 text-xs leading-relaxed text-marinho">
              <PauseCircle className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
              Agenda pausada: o certificado Cadastur deste guia vence antes desta data.
            </p>
          )}

          {!compacto && (
            <p className="mt-3 flex gap-2 text-xs leading-relaxed text-marinho-suave">
              <MessageCircleHeart className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
              <span>
                Às 20h da véspera enviamos o Card de Embarque no seu WhatsApp.
                {passeio.regrasDaVespera.trim() && <> Recomendação do guia: {passeio.regrasDaVespera}</>}
              </span>
            </p>
          )}

          <div className="mt-4 flex items-end justify-between border-t border-borda pt-3">
            <span className="text-xs font-semibold text-marinho-suave">
              Valor deste dia (taxas inclusas)
            </span>
            <span className="text-2xl font-extrabold text-marinho">
              {formatarMoeda(dia.divisao.totalPagoTurista)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
