"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Coins,
  MapPin,
  Minus,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";

import { BarraProgressoPassos } from "@/components/layout/barra-progresso-passos";
import { CalendarioViagem } from "@/components/calendario-viagem";
import { Button } from "@/components/ui/button";
import { BORAVIAJAR_SMART_DB } from "@/lib/planejador-inteligente-db";
import {
  INTERESSES_PLANEJADOR,
  MOBILIDADE_PLANEJADOR,
  PERFIS_GRUPO_PLANEJADOR,
  TOTAL_PASSOS_QUESTIONARIO_PLANEJADOR,
  type ModoQuestionarioPlanejador,
  type PrioridadeFechamentoPlanejador,
  type RespostasQuestionarioPlanejador,
  criarRespostasVazias,
} from "@/lib/planejador-questionario";
import { PLANEJADOR_POLOS, SLUG_CIDADE_POR_POLO } from "@/lib/planejador-polos";
import {
  SLUG_PADRAO_PLANEJADOR,
  listarDestinosPlanejador,
  semAcentoPlanejador,
} from "@/lib/planejador-inteligente-util";
import { cn } from "@/lib/utils";

const DESTINOS = listarDestinosPlanejador();

type Propriedades = {
  modo: ModoQuestionarioPlanejador;
  slugAtual: string;
  aoMudarRespostas: (respostas: RespostasQuestionarioPlanejador) => void;
  /** Após o passo 5: pai aplica cidade, datas, prioridade e abre o oráculo / roteiro. */
  aoConcluir: (respostas: RespostasQuestionarioPlanejador) => void;
};

function formatarDataParaInput(data: Date): string {
  const y = data.getFullYear();
  const m = String(data.getMonth() + 1).padStart(2, "0");
  const d = String(data.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function QuestionarioPlanejadorInteligente({
  modo,
  slugAtual,
  aoMudarRespostas,
  aoConcluir,
}: Propriedades) {
  const [passo, setPasso] = useState(0);
  const [respostas, setRespostas] = useState<RespostasQuestionarioPlanejador>(() =>
    criarRespostasVazias(slugAtual || SLUG_PADRAO_PLANEJADOR),
  );
  const [buscaCidade, setBuscaCidade] = useState(
    () => BORAVIAJAR_SMART_DB.destinations[slugAtual]?.cityName ?? "",
  );
  const [abaDatas, setAbaDatas] = useState<"exatas" | "flex">("exatas");

  const titulosPassos = useMemo(() => {
    if (modo === "passagem") {
      return [
        "Passo 1: Destino da passagem e datas",
        "Passo 2: Quem viaja com você?",
        "Passo 3: O que vocês querem viver?",
        "Passo 4: Mobilidade e ritmo do grupo",
        "Passo 5: Preço ou maré — qual pesa mais?",
      ];
    }
    return [
      "Passo 1: Para onde e quando pretende ir?",
      "Passo 2: Quem embarca nessa viagem?",
      "Passo 3: Energia da viagem (escolha quantas quiser)",
      "Passo 4: Como vocês preferem se locomover?",
      "Passo 5: Fechar com economia ou com maré ideal?",
    ];
  }, [modo]);

  const destinosSugeridos = useMemo(() => {
    const termo = semAcentoPlanejador(buscaCidade.trim());
    if (!termo) return DESTINOS.slice(0, 8);
    return DESTINOS.filter((d) =>
      semAcentoPlanejador(`${d.cityName} ${d.uf}`).includes(termo),
    ).slice(0, 10);
  }, [buscaCidade]);

  function atualizar(parcial: Partial<RespostasQuestionarioPlanejador>) {
    setRespostas((atual) => ({ ...atual, ...parcial }));
  }

  // Sincroniza a trilha no pai após o commit — nunca durante o render nem dentro do updater do useState.
  useEffect(() => {
    aoMudarRespostas(respostas);
  }, [aoMudarRespostas, respostas]);

  function escolherSlug(slug: string) {
    const nome = BORAVIAJAR_SMART_DB.destinations[slug]?.cityName ?? "";
    setBuscaCidade(nome);
    atualizar({ slugCidade: slug });
  }

  const passoCompleto = (() => {
    switch (passo) {
      case 0:
        if (modo === "passagem") return Boolean(respostas.slugCidade && respostas.entrada && respostas.saida);
        return Boolean(
          respostas.slugCidade && (respostas.entrada || respostas.mesFlexivel !== null),
        );
      case 1:
        return Boolean(respostas.perfil);
      case 2:
        return respostas.interesses.length > 0;
      case 3:
        return Boolean(respostas.mobilidade);
      case 4:
        return Boolean(respostas.prioridade);
      default:
        return false;
    }
  })();

  function voltar() {
    setPasso((p) => Math.max(0, p - 1));
  }

  function continuar() {
    if (!passoCompleto) return;
    if (passo === TOTAL_PASSOS_QUESTIONARIO_PLANEJADOR - 1) {
      aoConcluir(respostas);
      return;
    }
    setPasso((p) => p + 1);
  }

  const mesesFlexiveis = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 12 }, (_, i) => {
      const data = new Date(base.getFullYear(), base.getMonth() + i, 1);
      return {
        indice: data.getMonth(),
        ano: data.getFullYear(),
        nome: data.toLocaleString("pt-BR", { month: "long" }),
      };
    });
  }, []);

  return (
    <section
      className="cartao-solar scroll-mt-28 p-6 sm:p-8"
      aria-labelledby="titulo-questionario-planejador"
    >
      <BarraProgressoPassos
        passoAtual={passo}
        total={TOTAL_PASSOS_QUESTIONARIO_PLANEJADOR}
        titulos={titulosPassos}
        idTitulo="titulo-questionario-planejador"
      />

      {passo === 0 && (
        <div className="space-y-5">
          {modo === "passagem" && (
            <div className="rounded-2xl border border-menta/40 bg-menta-claro/50 p-4">
              <p className="text-sm font-semibold text-marinho">
                Você já comprou a passagem — escolha o polo correspondente e confirme check-in e
                check-out.
              </p>
              <label className="sr-only" htmlFor="polo-passagem">
                Destino da passagem
              </label>
              <select
                id="polo-passagem"
                value={
                  Object.entries(SLUG_CIDADE_POR_POLO).find(([, slug]) => slug === respostas.slugCidade)?.[0] ??
                  PLANEJADOR_POLOS[0]?.id
                }
                onChange={(e) => {
                  const slug = SLUG_CIDADE_POR_POLO[e.target.value];
                  if (slug) escolherSlug(slug);
                }}
                className="mt-3 w-full min-h-11 rounded-2xl border border-borda bg-white px-4 text-sm font-semibold text-marinho focus:border-menta focus:ring-2 focus:ring-menta/30"
              >
                {PLANEJADOR_POLOS.map((polo) => (
                  <option key={polo.id} value={polo.id}>
                    {polo.nomeExibicao} — {polo.guidesCount} guias na região
                  </option>
                ))}
              </select>
            </div>
          )}

          {modo === "descoberta" && (
            <div>
              <p className="mb-2 text-sm font-semibold text-marinho">Buscar entre 80 destinos</p>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-marinho-suave"
                  aria-hidden
                />
                <input
                  type="search"
                  value={buscaCidade}
                  onChange={(e) => setBuscaCidade(e.target.value)}
                  placeholder="Ex.: João Pessoa, Gramado, Bonito…"
                  className="w-full rounded-2xl border border-borda bg-white py-3 pl-11 pr-4 text-sm text-marinho focus:border-menta focus:ring-2 focus:ring-menta/30"
                />
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">
                {destinosSugeridos.map((d) => (
                  <li key={d.slug}>
                    <button
                      type="button"
                      onClick={() => escolherSlug(d.slug)}
                      className={cn(
                        "cartao-solar-interativo rounded-full px-3 py-1.5 text-xs font-bold",
                        respostas.slugCidade === d.slug ? "ring-2 ring-menta" : "",
                      )}
                    >
                      {d.cityName} ({d.uf})
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-marinho-suave">
                Polos com roteiro editorial de 3 dias:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {PLANEJADOR_POLOS.map((polo) => {
                  const slug = SLUG_CIDADE_POR_POLO[polo.id];
                  return (
                    <button
                      key={polo.id}
                      type="button"
                      onClick={() => slug && escolherSlug(slug)}
                      className={cn(
                        "cartao-solar-interativo px-3 py-2 text-left text-xs font-semibold text-marinho",
                        respostas.slugCidade === slug && "ring-2 ring-menta",
                      )}
                    >
                      <MapPin className="mr-1 inline size-3 text-menta-escuro" aria-hidden />
                      {polo.nomeExibicao}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-marinho">
              <CalendarDays className="size-4 text-menta-escuro" aria-hidden />
              Quando pretende viajar?
            </p>
            {modo === "descoberta" && (
              <div className="mb-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAbaDatas("exatas")}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-bold",
                    abaDatas === "exatas" ? "bg-marinho text-white" : "bg-fundo text-marinho ring-1 ring-borda",
                  )}
                >
                  Datas exatas
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAbaDatas("flex");
                    atualizar({ entrada: null, saida: null });
                  }}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-bold",
                    abaDatas === "flex" ? "bg-marinho text-white" : "bg-fundo text-marinho ring-1 ring-borda",
                  )}
                >
                  Mês flexível (próximos 12 meses)
                </button>
              </div>
            )}

            {(modo === "passagem" || abaDatas === "exatas") && (
              <CalendarioViagem
                entrada={respostas.entrada}
                saida={respostas.saida}
                aoMudar={(entrada, saida) =>
                  atualizar({ entrada, saida, mesFlexivel: null })
                }
              />
            )}

            {modo === "descoberta" && abaDatas === "flex" && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {mesesFlexiveis.map((mes) => (
                  <button
                    key={`${mes.ano}-${mes.indice}`}
                    type="button"
                    onClick={() =>
                      atualizar({
                        mesFlexivel: mes.indice,
                        entrada: null,
                        saida: null,
                      })
                    }
                    className={cn(
                      "cartao-solar-interativo p-3 text-left",
                      respostas.mesFlexivel === mes.indice && "ring-2 ring-menta",
                    )}
                  >
                    <span className="block text-sm font-bold capitalize text-marinho">{mes.nome}</span>
                    <span className="text-xs text-marinho-suave">{mes.ano}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {passo === 1 && (
        <div className="space-y-5">
          <div className="grid gap-2 sm:grid-cols-2">
            {PERFIS_GRUPO_PLANEJADOR.map((opcao) => (
              <button
                key={opcao.id}
                type="button"
                onClick={() =>
                  atualizar({ perfil: opcao.id, pessoas: opcao.pessoasPadrao })
                }
                className={cn(
                  "cartao-solar-interativo p-4 text-left",
                  respostas.perfil === opcao.id && "ring-2 ring-menta bg-menta-claro/40",
                )}
              >
                <span className="font-titulo text-lg font-semibold text-marinho">{opcao.rotulo}</span>
                <span className="mt-1 block text-sm text-marinho-suave">{opcao.dica}</span>
              </button>
            ))}
          </div>
          <GrupoContadorPessoas
            rotulo="Quantas pessoas no grupo?"
            pessoas={respostas.pessoas}
            aoMudar={(n: number) => atualizar({ pessoas: n })}
          />
        </div>
      )}

      {passo === 2 && (
        <CartoesSelecao
          opcoes={INTERESSES_PLANEJADOR}
          selecionados={respostas.interesses}
          multiplo
          aoAlternar={(id: string) => {
            const lista = respostas.interesses.includes(id)
              ? respostas.interesses.filter((i) => i !== id)
              : [...respostas.interesses, id];
            atualizar({ interesses: lista });
          }}
        />
      )}

      {passo === 3 && (
        <CartoesSelecao
          opcoes={MOBILIDADE_PLANEJADOR}
          selecionados={respostas.mobilidade ? [respostas.mobilidade] : []}
          multiplo={false}
          aoAlternar={(id: string) => atualizar({ mobilidade: id })}
        />
      )}

      {passo === 4 && (
        <div className="grid gap-4 md:grid-cols-2">
          <CartaoPrioridade
            tipo="preco"
            ativo={respostas.prioridade === "preco"}
            icone={Coins}
            titulo="Priorizar melhor preço"
            texto="Sugerimos meses de tarifa mais baixa e alertamos quando a alta temporada encarece o destino."
            aoSelecionar={() => atualizar({ prioridade: "preco" })}
          />
          <CartaoPrioridade
            tipo="mare"
            ativo={respostas.prioridade === "mare"}
            icone={Anchor}
            titulo="Priorizar maré e clima ideal"
            texto="Destacamos meses com selo verde editorial e levamos você direto à tábua de marés do dia."
            aoSelecionar={() => atualizar({ prioridade: "mare" })}
            destaque
          />
          <p className="md:col-span-2 text-xs leading-relaxed text-marinho-suave">
            Na demonstração atual, os dois caminhos abrem o comparativo de 12 meses e o painel de
            marés da cidade escolhida. Na Fase 2, os pacotes de guias filtrarão passeios pelos
            interesses e pela mobilidade marcados acima.
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="contorno"
          size="grande"
          onClick={voltar}
          disabled={passo === 0}
          className="inline-flex items-center gap-2"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Voltar
        </Button>
        <Button
          type="button"
          variant={passo === TOTAL_PASSOS_QUESTIONARIO_PLANEJADOR - 1 ? "conversao" : "acao"}
          size="grande"
          disabled={!passoCompleto}
          onClick={continuar}
          className="inline-flex items-center gap-2"
        >
          {passo === TOTAL_PASSOS_QUESTIONARIO_PLANEJADOR - 1 ? (
            <>
              <Sparkles className="size-4" aria-hidden />
              Abrir painel climático e marés
            </>
          ) : (
            <>
              Continuar
              <ArrowRight className="size-4" aria-hidden />
            </>
          )}
        </Button>
      </div>
    </section>
  );
}

function GrupoContadorPessoas({
  rotulo,
  pessoas,
  aoMudar,
}: {
  rotulo: string;
  pessoas: number;
  aoMudar: (n: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-fundo px-4 py-3">
      <span className="text-sm font-semibold text-marinho">{rotulo}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => aoMudar(Math.max(1, pessoas - 1))}
          className="flex size-11 items-center justify-center rounded-xl border border-borda bg-white text-marinho hover:bg-menta-claro"
          aria-label="Menos uma pessoa"
        >
          <Minus className="size-4" />
        </button>
        <span className="min-w-8 text-center text-lg font-bold text-marinho">{pessoas}</span>
        <button
          type="button"
          onClick={() => aoMudar(Math.min(20, pessoas + 1))}
          className="flex size-11 items-center justify-center rounded-xl border border-borda bg-white text-marinho hover:bg-menta-claro"
          aria-label="Mais uma pessoa"
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

function CartoesSelecao({
  opcoes,
  selecionados,
  multiplo,
  aoAlternar,
}: {
  opcoes: { id: string; titulo: string; descricao: string }[];
  selecionados: string[];
  multiplo: boolean;
  aoAlternar: (id: string) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {opcoes.map((op) => {
        const ativo = selecionados.includes(op.id);
        return (
          <button
            key={op.id}
            type="button"
            onClick={() => {
              if (!multiplo) {
                aoAlternar(op.id);
                return;
              }
              aoAlternar(op.id);
            }}
            className={cn(
              "cartao-solar-interativo p-4 text-left",
              ativo && "ring-2 ring-menta bg-menta-claro/30",
            )}
          >
            <span className="font-titulo text-base font-semibold text-marinho">{op.titulo}</span>
            <span className="mt-1 block text-sm text-marinho-suave">{op.descricao}</span>
          </button>
        );
      })}
    </div>
  );
}

function CartaoPrioridade({
  tipo,
  ativo,
  icone: Icone,
  titulo,
  texto,
  destaque,
  aoSelecionar,
}: {
  tipo: PrioridadeFechamentoPlanejador;
  ativo: boolean;
  icone: typeof Coins;
  titulo: string;
  texto: string;
  destaque?: boolean;
  aoSelecionar: () => void;
}) {
  return (
    <button
      type="button"
      onClick={aoSelecionar}
      className={cn(
        "cartao-solar-interativo flex h-full flex-col gap-3 p-5 text-left",
        ativo && "ring-2 ring-menta",
        destaque && !ativo && "border-l-4 border-l-dourado",
      )}
      data-prioridade={tipo}
    >
      <span
        className={cn(
          "inline-flex size-12 items-center justify-center rounded-xl",
          ativo ? "bg-menta text-marinho" : "bg-menta-claro text-menta-escuro",
        )}
      >
        <Icone className="size-6" aria-hidden />
      </span>
      <span className="font-titulo text-lg font-semibold text-marinho">{titulo}</span>
      <span className="text-sm leading-relaxed text-marinho-suave">{texto}</span>
    </button>
  );
}

export function aplicarConclusaoQuestionario(
  respostas: RespostasQuestionarioPlanejador,
  mesesGrade: { indice: number; status: "gold" | "mid" | "low" }[],
): { dataIso: string; indiceMes: number } {
  let indiceMes = respostas.mesFlexivel ?? mesesGrade.find((m) => m.status === "gold")?.indice ?? 8;

  if (respostas.prioridade === "preco") {
    const barato = mesesGrade.find((m) => m.status === "low") ?? mesesGrade.find((m) => m.status === "mid");
    if (barato) indiceMes = barato.indice;
  } else if (respostas.prioridade === "mare") {
    const ideal = mesesGrade.find((m) => m.status === "gold");
    if (ideal) indiceMes = ideal.indice;
  }

  if (respostas.entrada) {
    return { dataIso: formatarDataParaInput(respostas.entrada), indiceMes: respostas.entrada.getMonth() };
  }

  const ano = new Date().getFullYear();
  const data = new Date(ano, indiceMes, 15);
  return { dataIso: formatarDataParaInput(data), indiceMes };
}