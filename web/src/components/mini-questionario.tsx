"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Heart,
  Info,
  Loader2,
  Minus,
  Plane,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CalendarioViagem } from "@/components/calendario-viagem";
import { usePlanejador } from "@/components/planejador-contexto";
import { cn } from "@/lib/utils";
import { POLOS, buscarPoloPorId } from "@/lib/polos";
import { converterTextoEmData, formatarDataCurta } from "@/lib/datas";
import type { FormatoDoPasseio, PerfilDoGrupo } from "@/lib/motor-roteiro";
import { validarPasseiosNoPolo } from "@/lib/compositor-passeios";
import { useCompositorPasseiosOpcional } from "@/components/guia/contexto-compositor-passeios";
import { montarEnderecoDoRoteiro } from "@/lib/parametros-roteiro";

/*
  MINI-QUESTIONÁRIO ESTILO DOCTORALIA (SPEC.md, Seção 3.3 - item 1)
  Captura, em 5 passos:
  (1) Destino + datas exatas de check-in e check-out no calendário real
  (2) Perfil do grupo (Casal, Família, Amigos)
  (3) Experiências desejadas
  (4) Formato (Privativo ou Mix Inteligente)
  (5) Hotel e voo
  No final, leva o turista para a tela de Resultado do Roteiro.

  Dois modos de uso:
  - Portal principal: o turista escolhe o destino.
  - Link da Bio de um guia (modo blindado): o destino já vem fixo e o roteiro
    é montado com aquele guia e seus parceiros de confiança.
*/

const PERFIS: { id: PerfilDoGrupo; emoji: string; rotulo: string; dica: string }[] = [
  { id: "casal", emoji: "👫", rotulo: "Casal", dica: "Viagem a dois" },
  { id: "familia", emoji: "👨‍👩‍👧", rotulo: "Família", dica: "Com crianças ou parentes" },
  { id: "amigos", emoji: "🎉", rotulo: "Amigos", dica: "Turma animada" },
];

const FORMATOS: {
  id: FormatoDoPasseio;
  titulo: string;
  descricao: string;
  emoji: string;
}[] = [
  {
    id: "privativo",
    emoji: "🔒",
    titulo: "Privativo",
    descricao: "Só o seu grupo no veículo, no seu ritmo e com horário combinado.",
  },
  {
    id: "mix",
    emoji: "✨",
    titulo: "Mix Inteligente",
    descricao: "Combinamos passeios privativos e compartilhados para você gastar melhor.",
  },
];

const TOTAL_DE_PASSOS = 5;

type Propriedades = {
  /** Destino fixo (usado na página do guia). */
  poloFixoId?: string;
  /** Handle do guia dono do Link da Bio (sem @). */
  guiaHandle?: string;
  /** Nome do guia, para o título do cartão. */
  nomeDoGuia?: string;
};

export function MiniQuestionario({ poloFixoId, guiaHandle, nomeDoGuia }: Propriedades) {
  const router = useRouter();
  const { destinoId: destinoEscolhido, escolherDestino } = usePlanejador();
  const compositor = useCompositorPasseiosOpcional();

  const destinoId = poloFixoId ?? destinoEscolhido;

  const [passo, setPasso] = useState(0);
  const [navegando, setNavegando] = useState(false);

  const [entrada, setEntrada] = useState<Date | null>(null);
  const [saida, setSaida] = useState<Date | null>(null);
  const [perfil, setPerfil] = useState<PerfilDoGrupo | null>(null);
  const [pessoas, setPessoas] = useState(2);
  const [nome, setNome] = useState("");
  const [nomeAcompanhante, setNomeAcompanhante] = useState("");
  const [experiencias, setExperiencias] = useState<string[]>([]);
  const [formato, setFormato] = useState<FormatoDoPasseio | null>(null);
  const [hotel, setHotel] = useState("");
  const [horarioChegadaVoo, setHorarioChegadaVoo] = useState("");
  const [horarioSaidaVoo, setHorarioSaidaVoo] = useState("");

  // Se o turista clicar em "Planejar viagem" na vitrine, recomeçamos do passo 1
  // já com o destino escolhido.
  const [destinoAnterior, setDestinoAnterior] = useState(destinoId);
  if (destinoId !== destinoAnterior) {
    setDestinoAnterior(destinoId);
    setPasso(0);
  }

  const polo = buscarPoloPorId(destinoId);
  const experienciasValidas = polo
    ? experiencias.filter((id) => polo.experiencias.some((exp) => exp.id === id))
    : [];

  // O passo só libera o botão "Continuar" quando o essencial foi preenchido.
  const passoCompleto = (() => {
    switch (passo) {
      case 0:
        return Boolean(polo && entrada && saida);
      case 1:
        return Boolean(perfil);
      case 2:
        return experienciasValidas.length > 0;
      case 3:
        return Boolean(formato);
      default:
        return true;
    }
  })();

  const avisoDeInicio = (() => {
    if (!polo || !entrada) return null;
    const inicio = converterTextoEmData(polo.inicioDaOperacao);
    if (entrada.getTime() >= inicio.getTime()) return null;
    return `Os passeios em ${polo.nome} começam a operar em ${polo.textoInicioDaOperacao}. Você pode deixar seu roteiro pronto mesmo assim, e avisamos quando abrir.`;
  })();

  const titulosDosPassos = [
    poloFixoId ? "Quando vocês vão?" : "Para onde e quando vocês vão?",
    "Quem vai viajar?",
    "O que vocês querem viver?",
    "Como preferem passear?",
    "Onde vão ficar e como chegam?",
  ];

  function alternarExperiencia(id: string) {
    setExperiencias((atuais) =>
      atuais.includes(id) ? atuais.filter((item) => item !== id) : [...atuais, id],
    );
  }

  /** Leva o turista para a tela de Resultado do Roteiro. */
  function finalizar(hotelFinal: string, vooFinal: string) {
    if (!polo || !entrada || !saida || !perfil || !formato) return;
    setNavegando(true);
    const passeioIds =
      compositor && polo ? validarPasseiosNoPolo(polo.id, compositor.passeioIds) : [];

    router.push(
      montarEnderecoDoRoteiro({
        poloId: polo.id,
        entrada,
        saida,
        perfil,
        pessoas,
        nomeContratante: nome,
        nomeAcompanhante,
        experienciaIds: experienciasValidas,
        formato,
        hotel: hotelFinal,
        voo: vooFinal,
        guiaHandle: guiaHandle ?? null,
        passeioIds,
      }),
    );
  }

  function continuar() {
    if (!passoCompleto || navegando) return;
    if (passo === TOTAL_DE_PASSOS - 1) {
      finalizar(hotel, montarTextoDosVoos(horarioChegadaVoo, horarioSaidaVoo));
      return;
    }
    setPasso(passo + 1);
  }

  return (
    <section
      id="planejar"
      aria-labelledby="titulo-questionario"
      className="w-full scroll-mt-24 rounded-3xl bg-white p-5 shadow-2xl shadow-marinho/20 ring-1 ring-black/5 sm:p-7"
    >
      {/* Cabeçalho com barra de progresso */}
      <div className="mb-5">
        {nomeDoGuia && (
          <p className="mb-3 rounded-xl bg-menta-claro px-3 py-2 text-xs font-semibold text-marinho">
            🧭 Roteiro montado com {nomeDoGuia} e os parceiros de confiança dele
          </p>
        )}
        <div className="mb-2 flex items-center justify-between text-xs font-semibold">
          <span className="text-menta-escuro">
            Passo {passo + 1} de {TOTAL_DE_PASSOS}
          </span>
          <span className="text-marinho-suave">Leva menos de 1 minuto</span>
        </div>
        <div
          className="flex gap-1.5"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={TOTAL_DE_PASSOS}
          aria-valuenow={passo + 1}
          aria-label="Progresso do questionário"
        >
          {titulosDosPassos.map((_, posicao) => (
            <span
              key={posicao}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                posicao <= passo ? "bg-menta" : "bg-borda",
              )}
            />
          ))}
        </div>
        <h2
          id="titulo-questionario"
          className="mt-4 text-xl font-extrabold text-marinho sm:text-2xl"
        >
          {titulosDosPassos[passo]}
        </h2>
      </div>

      {/* PASSO 1: Destino e calendário */}
      {passo === 0 && (
        <div className="space-y-4">
          {!poloFixoId && (
            <div>
              <p className="mb-2 text-sm font-semibold text-marinho">Escolha o destino</p>
              <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:max-h-72 sm:grid-cols-3">
                {POLOS.map((opcao) => (
                  <button
                    key={opcao.id}
                    type="button"
                    aria-pressed={destinoId === opcao.id}
                    onClick={() => escolherDestino(opcao.id)}
                    className={cn(
                      "cursor-pointer rounded-xl border-2 px-2 py-2.5 text-center transition-all",
                      destinoId === opcao.id
                        ? "border-menta bg-menta-claro"
                        : "border-borda bg-white hover:border-menta/50",
                    )}
                  >
                    <span className="block text-sm font-bold text-marinho">{opcao.nome}</span>
                    <span className="block text-[11px] font-semibold text-marinho-suave">
                      {opcao.uf}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-marinho">
              <CalendarDays className="size-4 text-menta-escuro" />
              Datas da viagem
            </p>
            <CalendarioViagem
              entrada={entrada}
              saida={saida}
              aoMudar={(novaEntrada, novaSaida) => {
                setEntrada(novaEntrada);
                setSaida(novaSaida);
              }}
            />
            {entrada && (
              <p className="mt-2 text-center text-sm font-semibold text-marinho">
                {formatarDataCurta(entrada)}
                {saida ? ` → ${formatarDataCurta(saida)}` : " → escolha o check-out"}
              </p>
            )}
          </div>

          {avisoDeInicio && (
            <p className="flex gap-2 rounded-xl bg-coral-claro p-3 text-xs leading-relaxed text-marinho">
              <Info className="mt-0.5 size-4 shrink-0 text-coral" />
              {avisoDeInicio}
            </p>
          )}
        </div>
      )}

      {/* PASSO 2: Perfil do grupo */}
      {passo === 1 && (
        <div className="space-y-5">
          <div className="grid gap-2 sm:grid-cols-3">
            {PERFIS.map((opcao) => (
              <button
                key={opcao.id}
                type="button"
                aria-pressed={perfil === opcao.id}
                onClick={() => {
                  setPerfil(opcao.id);
                  if (opcao.id === "casal") setPessoas(2);
                }}
                className={cn(
                  "cursor-pointer rounded-2xl border-2 p-4 text-center transition-all",
                  perfil === opcao.id
                    ? "border-menta bg-menta-claro"
                    : "border-borda bg-white hover:border-menta/50",
                )}
              >
                <span className="block text-3xl" aria-hidden>
                  {opcao.emoji}
                </span>
                <span className="mt-1 block font-bold text-marinho">{opcao.rotulo}</span>
                <span className="block text-xs text-marinho-suave">{opcao.dica}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-fundo p-4">
            <span className="flex items-center gap-2 text-sm font-semibold text-marinho">
              <Users className="size-4 text-menta-escuro" />
              Quantas pessoas?
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Diminuir quantidade de pessoas"
                disabled={pessoas <= 1}
                onClick={() => setPessoas((valor) => Math.max(1, valor - 1))}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-borda bg-white text-marinho transition-colors hover:border-menta disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-6 text-center text-lg font-extrabold" aria-live="polite">
                {pessoas}
              </span>
              <button
                type="button"
                aria-label="Aumentar quantidade de pessoas"
                disabled={pessoas >= 20}
                onClick={() => setPessoas((valor) => Math.min(20, valor + 1))}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-borda bg-white text-marinho transition-colors hover:border-menta disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>

          {perfil === "casal" && (
            <div className="space-y-3">
              <p className="flex items-center gap-1.5 text-sm text-marinho-suave">
                <Heart className="size-4 text-coral" />
                Usamos os nomes para personalizar o vídeo do seu roteiro.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Campo
                  rotulo="Seu nome"
                  valor={nome}
                  aoMudar={setNome}
                  placeholder="Ex.: Matheus"
                />
                <Campo
                  rotulo="Nome do seu amor"
                  valor={nomeAcompanhante}
                  aoMudar={setNomeAcompanhante}
                  placeholder="Ex.: Milena"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* PASSO 3: Experiências */}
      {passo === 2 && polo && (
        <div className="space-y-3">
          <p className="text-sm text-marinho-suave">
            Escolha quantas quiser em {polo.nome}/{polo.uf}.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {polo.experiencias.map((exp) => {
              const marcada = experienciasValidas.includes(exp.id);
              return (
                <button
                  key={exp.id}
                  type="button"
                  aria-pressed={marcada}
                  onClick={() => alternarExperiencia(exp.id)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-3 text-left transition-all",
                    marcada
                      ? "border-menta bg-menta-claro"
                      : "border-borda bg-white hover:border-menta/50",
                  )}
                >
                  <span className="text-xl" aria-hidden>
                    {exp.emoji}
                  </span>
                  <span className="flex-1 text-sm font-semibold text-marinho">{exp.rotulo}</span>
                  {marcada && <Check className="size-4 text-menta-escuro" />}
                </button>
              );
            })}
          </div>
          {guiaHandle && compositor && (
            <p className="rounded-xl bg-dourado/20 px-3 py-2 text-xs leading-relaxed text-marinho">
              Quer fechar o pacote dia a dia e ver a economia em tempo real? Role até{" "}
              <button
                type="button"
                className="font-extrabold text-menta-escuro underline"
                onClick={() =>
                  document.getElementById("compositor-passeios")?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                Componha o pacote
              </button>
              {compositor.passeioIds.length > 0
                ? ` — ${compositor.passeioIds.length} passeio(s) já marcado(s).`
                : " — marque até 5 passeios antes de finalizar."}
            </p>
          )}
        </div>
      )}

      {/* PASSO 4: Formato */}
      {passo === 3 && (
        <div className="grid gap-3">
          {FORMATOS.map((opcao) => (
            <button
              key={opcao.id}
              type="button"
              aria-pressed={formato === opcao.id}
              onClick={() => setFormato(opcao.id)}
              className={cn(
                "flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 text-left transition-all",
                formato === opcao.id
                  ? "border-menta bg-menta-claro"
                  : "border-borda bg-white hover:border-menta/50",
              )}
            >
              <span className="text-3xl" aria-hidden>
                {opcao.emoji}
              </span>
              <span>
                <span className="block font-bold text-marinho">{opcao.titulo}</span>
                <span className="mt-0.5 block text-sm text-marinho-suave">{opcao.descricao}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {/* PASSO 5: Hotel e voo */}
      {passo === 4 && (
        <div className="space-y-4">
          <p className="text-sm text-marinho-suave">
            Opcional: com isso o guia busca vocês no hotel e combina o melhor horário com o seu
            voo. Pode pular se ainda não decidiu.
          </p>
          <Campo
            rotulo="Hotel ou hospedagem"
            valor={hotel}
            aoMudar={setHotel}
            placeholder="Ex.: Hotel na orla de Cabo Branco"
          />
          <fieldset className="space-y-3">
            <legend className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-marinho">
              <Plane className="size-4 text-menta-escuro" aria-hidden />
              Horários do voo
            </legend>
            <p className="text-xs text-marinho-suave">
              Toque na hora ou nos minutos: abre o relógio do aparelho. Ajustamos de 5 em 5 minutos
              para o guia.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <SeletorDeHorarioDeVoo
                id="horario-chegada-voo"
                rotulo="Chegada (ida)"
                dica="Quando o avião pousa na cidade"
                valor={horarioChegadaVoo}
                aoMudar={setHorarioChegadaVoo}
              />
              <SeletorDeHorarioDeVoo
                id="horario-saida-voo"
                rotulo="Saída (volta)"
                dica="Quando vocês embarcam de volta"
                valor={horarioSaidaVoo}
                aoMudar={setHorarioSaidaVoo}
              />
            </div>
            {(horarioChegadaVoo || horarioSaidaVoo) && (
              <p className="rounded-xl bg-fundo px-3 py-2 text-xs text-marinho-suave">
                Resumo:{" "}
                <strong className="text-marinho">
                  {montarTextoDosVoos(horarioChegadaVoo, horarioSaidaVoo) || "—"}
                </strong>
              </p>
            )}
          </fieldset>
        </div>
      )}

      {/* Botões de navegação */}
      <div className="mt-6 flex items-center gap-3">
        {passo > 0 && (
          <Button variant="contorno" onClick={() => setPasso(passo - 1)} disabled={navegando}>
            <ArrowLeft />
            Voltar
          </Button>
        )}
        <Button
          variant="conversao"
          size="grande"
          className="flex-1"
          disabled={!passoCompleto || navegando}
          onClick={continuar}
        >
          {navegando ? (
            <>
              <Loader2 className="animate-spin" />
              Montando seu roteiro...
            </>
          ) : passo === TOTAL_DE_PASSOS - 1 ? (
            <>
              <Sparkles />
              Montar meu roteiro
            </>
          ) : (
            <>
              Continuar
              <ArrowRight />
            </>
          )}
        </Button>
      </div>
      {passo === TOTAL_DE_PASSOS - 1 && (
        <button
          type="button"
          disabled={navegando}
          onClick={() => finalizar("", "")}
          className="mx-auto mt-3 block cursor-pointer text-sm font-semibold text-marinho-suave underline-offset-4 hover:text-menta-escuro hover:underline disabled:opacity-50"
        >
          Pular esta etapa
        </button>
      )}
    </section>
  );
}

/* ---------- Peças menores do questionário ---------- */

function Campo({
  rotulo,
  valor,
  aoMudar,
  placeholder,
  icone,
}: {
  rotulo: string;
  valor: string;
  aoMudar: (novoValor: string) => void;
  placeholder: string;
  icone?: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-marinho">
        {icone}
        {rotulo}
      </span>
      <input
        type="text"
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
        placeholder={placeholder}
        maxLength={80}
        className="h-11 w-full rounded-xl border border-borda bg-white px-3 text-sm text-marinho placeholder:text-slate-400 focus:border-menta focus:outline-none focus:ring-2 focus:ring-menta/30"
      />
    </label>
  );
}

/** Arredonda o horário do input para o múltiplo de 5 minutos mais próximo (ex.: 09:42 → 09:40). */
function arredondarHorarioParaCincoMinutos(valorIso: string): string {
  if (!/^\d{2}:\d{2}$/.test(valorIso)) return valorIso;
  let horas = Number(valorIso.slice(0, 2));
  let minutos = Number(valorIso.slice(3, 5));
  minutos = Math.round(minutos / 5) * 5;
  if (minutos === 60) {
    minutos = 0;
    horas = (horas + 1) % 24;
  }
  return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}`;
}

/** Separa "09:40" em hora e minuto para exibição fixa (evita o cartão “pular” de tamanho). */
function partesDoHorario(valorIso: string): { hora: string; minuto: string } | null {
  if (!/^\d{2}:\d{2}$/.test(valorIso)) return null;
  const [horasTexto, minutosTexto] = valorIso.split(":");
  return {
    hora: String(Number(horasTexto)),
    minuto: minutosTexto,
  };
}

/** Transforma "09:40" (valor do input nativo) em "09h40" para o roteiro e para o guia. */
function formatarHorarioLegivel(valorIso: string): string {
  const partes = partesDoHorario(valorIso);
  if (!partes) return "";
  if (partes.minuto === "00") return `${partes.hora}h`;
  return `${partes.hora}h${partes.minuto}`;
}

/** Monta a frase única que vai para o roteiro (campo `voo` na URL). */
function montarTextoDosVoos(chegada: string, saida: string): string {
  const partes: string[] = [];
  if (chegada) partes.push(`Chego às ${formatarHorarioLegivel(chegada)}`);
  if (saida) partes.push(`Saio às ${formatarHorarioLegivel(saida)}`);
  return partes.join(", ");
}

/**
 * Seletor de horário: relógio nativo do aparelho por baixo, com cartão estável (Doctoralia / solar).
 * Altura e tipografia fixas para não “pular” ao escolher o horário.
 */
function SeletorDeHorarioDeVoo({
  id,
  rotulo,
  dica,
  valor,
  aoMudar,
}: {
  id: string;
  rotulo: string;
  dica: string;
  valor: string;
  aoMudar: (novoValor: string) => void;
}) {
  const entradaRef = useRef<HTMLInputElement>(null);
  const partes = valor ? partesDoHorario(valor) : null;
  const rotuloId = `${id}-rotulo`;
  const possuiValor = Boolean(partes);

  function registrarHorario(valorBruto: string) {
    if (!valorBruto) {
      aoMudar("");
      return;
    }
    aoMudar(arredondarHorarioParaCincoMinutos(valorBruto));
  }

  /** Abre o relógio nativo (celular) ou o seletor do Windows/macOS no computador. */
  function abrirRelogioNativo() {
    const entrada = entradaRef.current;
    if (!entrada) return;
    entrada.focus({ preventScroll: true });
    if (typeof entrada.showPicker === "function") {
      try {
        entrada.showPicker();
        return;
      } catch {
        // Alguns navegadores só abrem com gesto direto no input; o input cobre o cartão.
      }
    }
  }

  return (
    <div
      className={cn(
        "group relative min-h-[11.5rem] cursor-pointer rounded-2xl border-2 bg-white shadow-sm ring-menta/0 transition-[border-color,box-shadow,transform] duration-200",
        "hover:-translate-y-0.5 hover:border-menta/55 hover:shadow-md",
        "has-[:focus-visible]:border-menta has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-menta/35",
        possuiValor ? "border-menta/40" : "border-borda",
      )}
    >
      {/* Aparência fixa: não intercepta o toque (vai para o input nativo em cima). */}
      <div className="pointer-events-none p-4">
        <div className="flex items-start justify-between gap-2">
          <span>
            <span id={rotuloId} className="text-sm font-semibold text-marinho">
              {rotulo}
            </span>
            <span className="mt-0.5 block text-xs text-marinho-suave">{dica}</span>
          </span>
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors",
              possuiValor ? "bg-menta text-white" : "bg-menta-claro text-marinho",
            )}
          >
            <Clock className="size-4" aria-hidden />
          </span>
        </div>

        <div className="mt-3 grid h-[4.25rem] grid-cols-[1fr_auto_1fr] items-center gap-2">
          <CelulaDeHorario rotulo="Hora" destaque={possuiValor ? partes!.hora : "–"} vazio={!possuiValor} />
          <span className="text-xl font-light text-marinho-suave/80" aria-hidden>
            :
          </span>
          <CelulaDeHorario rotulo="Min" destaque={possuiValor ? partes!.minuto : "–"} vazio={!possuiValor} />
        </div>

        <p className="mt-2 text-center text-[11px] font-semibold text-menta-escuro opacity-90 group-hover:opacity-100">
          {possuiValor ? "Toque para alterar" : "Toque para escolher o horário"}
        </p>
      </div>

      {/*
        O toque precisa cair direto neste campo — cobre o cartão inteiro.
        Opacidade mínima (não zero): iOS e alguns Chromes ignoram clique em input totalmente invisível.
      */}
      <input
        ref={entradaRef}
        id={id}
        type="time"
        value={valor}
        onChange={(evento) => registrarHorario(evento.target.value)}
        onInput={(evento) => registrarHorario(evento.currentTarget.value)}
        onClick={abrirRelogioNativo}
        onPointerDown={(evento) => {
          if (evento.pointerType === "mouse") abrirRelogioNativo();
        }}
        aria-labelledby={rotuloId}
        className="absolute inset-0 z-20 m-0 h-full w-full cursor-pointer border-0 bg-transparent p-0 text-base opacity-[0.011]"
      />
    </div>
  );
}

function CelulaDeHorario({
  rotulo,
  destaque,
  vazio,
}: {
  rotulo: string;
  destaque: string;
  vazio: boolean;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-borda/80 bg-fundo px-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-marinho-suave">{rotulo}</span>
      <span
        className={cn(
          "mt-0.5 min-w-[2.5ch] text-center text-2xl font-extrabold tabular-nums leading-none",
          vazio ? "text-marinho-suave/50" : "text-marinho",
        )}
      >
        {destaque}
      </span>
    </div>
  );
}
