"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Anchor,
  Calendar,
  ChevronRight,
  HelpCircle,
  MapPin,
  Route,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

import {
  ModosEntradaPlanejador,
  type ModoEntradaPlanejador,
} from "@/components/planejador/modos-entrada-planejador";
import { PainelConsensoMes } from "@/components/planejador/painel-consenso-mes";
import { SeloStatusMes } from "@/components/planejador/selo-status-mes";
import {
  QuestionarioPlanejadorInteligente,
  aplicarConclusaoQuestionario,
} from "@/components/planejador/questionario-planejador-inteligente";
import { TrilhaRoteiroConstrucao } from "@/components/planejador/trilha-roteiro-construcao";
import { Button } from "@/components/ui/button";
import {
  chipsDaTrilhaQuestionario,
  criarRespostasVazias,
  type RespostasQuestionarioPlanejador,
} from "@/lib/planejador-questionario";
import {
  BORAVIAJAR_SMART_DB,
  getCitySmartPlannerProfile,
  predictDailyTideForCity,
} from "@/lib/planejador-inteligente-db";
import {
  PLANEJADOR_POLOS,
  SLUG_CIDADE_POR_POLO,
  TEXTO_DISCLAIMER_ROTEIRO,
  TEXTO_TOOLTIP_GUIAS_ATUACAO,
  buscarPoloMvpPorSlugCidade,
  rodapeCompliancePlanejador,
} from "@/lib/planejador-polos";
import {
  PACOTE_DEMONSTRACAO_4_DIAS,
  SEED_JP,
  cidadeUsaSeedTarifarioJp,
  obterIndiceClimaAguaJoaoPessoa,
} from "@/lib/engenharia-tarifaria-jp";
import { formatarMoeda } from "@/lib/precos";
import {
  SLUG_PADRAO_PLANEJADOR,
  listarBiomasPlanejador,
  listarDestinosPlanejador,
  listarUfsPlanejador,
  nomeBiomaPorId,
  semAcentoPlanejador,
} from "@/lib/planejador-inteligente-util";
import { resolveViajometroSlugFromPlannerSlug } from "@/lib/viajometro/seo-viajometro";
import { cn } from "@/lib/utils";

const DESTINOS = listarDestinosPlanejador();
const UFS = listarUfsPlanejador();
const BIOMAS = listarBiomasPlanejador();

function limparEmoji(texto: string): string {
  return texto.replace(/^[\s\p{Extended_Pictographic}]+/u, "").trim();
}

function classeStatusMes(st: "gold" | "mid" | "low"): string {
  if (st === "gold") return "ring-menta/50 bg-menta-claro/80";
  if (st === "mid") return "ring-dourado/50 bg-coral-claro/50";
  return "ring-borda bg-fundo";
}

function formatarDataParaInput(data: Date): string {
  const y = data.getFullYear();
  const m = String(data.getMonth() + 1).padStart(2, "0");
  const d = String(data.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/*
  Planejador Inteligente de Viagem — consome BORAVIAJAR_SMART_DB + previsão astronômica de marés.
  A data padrão do calendário só é definida no navegador (evita new Date() na pré-renderização do Next 16).
*/
export function PlanejadorInteligenteViagem() {
  const parametrosUrl = useSearchParams();
  const [slug, setSlug] = useState(SLUG_PADRAO_PLANEJADOR);
  const nomePadrao = BORAVIAJAR_SMART_DB.destinations[SLUG_PADRAO_PLANEJADOR]?.cityName ?? "";
  const [busca, setBusca] = useState(nomePadrao);
  const [filtroUf, setFiltroUf] = useState("");
  const [filtroBioma, setFiltroBioma] = useState("");
  const [dataIso, setDataIso] = useState("");
  const [anoReferencia, setAnoReferencia] = useState(2026);
  const [modoEntrada, setModoEntrada] = useState<ModoEntradaPlanejador>("descoberta");
  const [indiceMesSelecionado, setIndiceMesSelecionado] = useState(8);
  const [respostasQuestionario, setRespostasQuestionario] = useState<RespostasQuestionarioPlanejador>(
    () => criarRespostasVazias(SLUG_PADRAO_PLANEJADOR),
  );

  useEffect(() => {
    const hoje = new Date();
    setDataIso(formatarDataParaInput(hoje));
    setAnoReferencia(hoje.getFullYear());
  }, []);

  useEffect(() => {
    const cidade = parametrosUrl.get("cidade");
    const polo = parametrosUrl.get("polo");
    const checkin = parametrosUrl.get("checkin");
    if (checkin && /^\d{4}-\d{2}-\d{2}$/.test(checkin)) {
      const [y, m] = checkin.split("-").map(Number);
      setDataIso(checkin);
      if (y) setAnoReferencia(y);
      if (m >= 1 && m <= 12) setIndiceMesSelecionado(m - 1);
    }
    if (polo && SLUG_CIDADE_POR_POLO[polo]) {
      const ancora = SLUG_CIDADE_POR_POLO[polo];
      setSlug(ancora);
      setBusca(BORAVIAJAR_SMART_DB.destinations[ancora]?.cityName ?? busca);
      return;
    }
    if (cidade && BORAVIAJAR_SMART_DB.destinations[cidade]) {
      setSlug(cidade);
      setBusca(BORAVIAJAR_SMART_DB.destinations[cidade].cityName);
    }
  }, [parametrosUrl]);

  const termo = semAcentoPlanejador(busca.trim());

  const destinosFiltrados = useMemo(() => {
    return DESTINOS.filter((destino) => {
      if (filtroUf && destino.uf !== filtroUf) return false;
      if (filtroBioma && destino.climateZoneId !== filtroBioma) return false;
      if (!termo) return true;
      const alvo = semAcentoPlanejador(`${destino.cityName} ${destino.uf} ${destino.slug}`);
      return alvo.includes(termo);
    });
  }, [filtroBioma, filtroUf, termo]);

  const perfil = getCitySmartPlannerProfile(slug);
  const maré = useMemo(() => {
    const [ano, mes, dia] = dataIso.split("-").map(Number);
    if (!ano || !mes || !dia) return null;
    return predictDailyTideForCity(slug, new Date(ano, mes - 1, dia));
  }, [dataIso, slug]);

  const destinoAtual = BORAVIAJAR_SMART_DB.destinations[slug];
  const poloMvp = buscarPoloMvpPorSlugCidade(slug);
  const viajometroSlug = resolveViajometroSlugFromPlannerSlug(slug);

  const mesesParaGrade = useMemo(() => {
    if (poloMvp) {
      return poloMvp.months.map((mes) => ({
        key: mes.m,
        nome: mes.m,
        indice: mes.mesNumero - 1,
        status: mes.status,
        badge: mes.badge,
        temp: mes.temp,
        cond: mes.cond,
        price: mes.price,
        verdict: mes.verdict,
      }));
    }
    if (!perfil) return [];
    return perfil.climateZone.months.map((mes, indice) => ({
      key: mes.m,
      nome: mes.m,
      indice,
      status: mes.st,
      badge: limparEmoji(mes.badge),
      temp: limparEmoji(mes.temp),
      cond: limparEmoji(mes.cond),
      price: limparEmoji(mes.price),
      verdict: mes.verdict.startsWith("Recomendação") ? mes.verdict : `Recomendação Editorial: ${mes.verdict}`,
    }));
  }, [perfil, poloMvp]);

  useEffect(() => {
    if (poloMvp?.melhorMesPadrao) setIndiceMesSelecionado(poloMvp.melhorMesPadrao - 1);
    else if (perfil?.climateZone.bestMonthsIndices[0] !== undefined) {
      setIndiceMesSelecionado(perfil.climateZone.bestMonthsIndices[0]);
    }
  }, [slug, poloMvp, perfil?.climateZone.bestMonthsIndices]);

  const chipsTrilha = useMemo(() => {
    if (modoEntrada === "oraculo") {
      const lista: { id: string; rotulo: string; removivel?: boolean }[] = [];
      if (destinoAtual) lista.push({ id: "destino", rotulo: `${destinoAtual.cityName} (${destinoAtual.uf})` });
      const mes = mesesParaGrade[indiceMesSelecionado];
      if (mes) lista.push({ id: "mes", rotulo: mes.nome });
      if (dataIso) lista.push({ id: "data", rotulo: `Viagem em ${dataIso.split("-").reverse().join("/")}` });
      return lista;
    }
    const nome =
      BORAVIAJAR_SMART_DB.destinations[respostasQuestionario.slugCidade]?.cityName ?? destinoAtual?.cityName ?? "";
    return chipsDaTrilhaQuestionario(respostasQuestionario, nome);
  }, [
    dataIso,
    destinoAtual,
    indiceMesSelecionado,
    mesesParaGrade,
    modoEntrada,
    respostasQuestionario,
  ]);

  const contagemGuiasFallback = poloMvp?.guidesCount ?? destinoAtual?.cadasturGuidesAtuacao ?? 0;
  const contagemGuias = cidadeUsaSeedTarifarioJp(slug, poloMvp?.idLegadoHome)
    ? SEED_JP.cadasturStats.totalRegisteredGuides
    : contagemGuiasFallback;
  const regraCiencia = poloMvp?.scienceRule ?? destinoAtual?.scienceSchedulingRule ?? "";

  const avisoLegal =
    typeof BORAVIAJAR_SMART_DB.metadata.legalDisclaimer === "string"
      ? BORAVIAJAR_SMART_DB.metadata.legalDisclaimer
      : "Previsões maregráficas e climáticas destinadas exclusivamente ao planejamento turístico de lazer. Não utilizar para navegação oficial.";

  function escolherDestino(novoSlug: string) {
    setSlug(novoSlug);
    const nome = BORAVIAJAR_SMART_DB.destinations[novoSlug]?.cityName ?? "";
    setBusca(nome);
  }

  function escolherPoloOficial(poloId: string) {
    const ancora = SLUG_CIDADE_POR_POLO[poloId];
    if (!ancora) return;
    escolherDestino(ancora);
  }

  function aoClicarMes(indiceMes: number) {
    setIndiceMesSelecionado(indiceMes);
    const data = new Date(anoReferencia, indiceMes, 15);
    setDataIso(formatarDataParaInput(data));
    const alvo = document.getElementById("painel-mare-data");
    alvo?.scrollIntoView({ behavior: "smooth", block: "start" });
    alvo?.focus({ preventScroll: true });
  }

  function limparTrilha() {
    setSlug(SLUG_PADRAO_PLANEJADOR);
    setBusca(nomePadrao);
    setFiltroUf("");
    setFiltroBioma("");
    setIndiceMesSelecionado(8);
    setRespostasQuestionario(criarRespostasVazias(SLUG_PADRAO_PLANEJADOR));
    if (typeof window !== "undefined") {
      const hoje = new Date();
      setDataIso(formatarDataParaInput(hoje));
      setAnoReferencia(hoje.getFullYear());
    }
  }

  function removerChipTrilha(id: string) {
    if (modoEntrada === "oraculo") return;
    setRespostasQuestionario((atual) => {
      const proximo = { ...atual };
      if (id === "destino") proximo.slugCidade = SLUG_PADRAO_PLANEJADOR;
      if (id === "datas") {
        proximo.entrada = null;
        proximo.saida = null;
      }
      if (id === "mes-flex") proximo.mesFlexivel = null;
      if (id === "perfil") proximo.perfil = null;
      if (id === "interesses") proximo.interesses = [];
      if (id === "mobilidade") proximo.mobilidade = null;
      if (id === "prioridade") proximo.prioridade = null;
      return proximo;
    });
  }

  function gradeMesesPorSlug(slugCidade: string): { indice: number; status: "gold" | "mid" | "low" }[] {
    const polo = buscarPoloMvpPorSlugCidade(slugCidade);
    if (polo) return polo.months.map((m) => ({ indice: m.mesNumero - 1, status: m.status }));
    const perfilLocal = getCitySmartPlannerProfile(slugCidade);
    if (!perfilLocal) return [];
    return perfilLocal.climateZone.months.map((m, indice) => ({ indice, status: m.st }));
  }

  function aoConcluirQuestionario(respostas: RespostasQuestionarioPlanejador) {
    setSlug(respostas.slugCidade);
    const nome = BORAVIAJAR_SMART_DB.destinations[respostas.slugCidade]?.cityName ?? "";
    setBusca(nome);
    setRespostasQuestionario(respostas);
    setModoEntrada("oraculo");
    const gradeResumo = gradeMesesPorSlug(respostas.slugCidade);
    const { dataIso: novaData, indiceMes } = aplicarConclusaoQuestionario(
      respostas,
      gradeResumo.length ? gradeResumo : Array.from({ length: 12 }, (_, i) => ({ indice: i, status: "mid" as const })),
    );
    setIndiceMesSelecionado(indiceMes);
    setDataIso(novaData);
    setAnoReferencia(Number(novaData.slice(0, 4)) || new Date().getFullYear());
    requestAnimationFrame(() => {
      document.getElementById("painel-oraculo-pos-questionario")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  const mesAtivo = mesesParaGrade[indiceMesSelecionado];

  const sincronizarRespostasQuestionario = useCallback((r: RespostasQuestionarioPlanejador) => {
    setRespostasQuestionario(r);
    setSlug(r.slugCidade);
    const nome = BORAVIAJAR_SMART_DB.destinations[r.slugCidade]?.cityName ?? "";
    if (nome) setBusca(nome);
  }, []);

  return (
    <div className="space-y-10">
      <ModosEntradaPlanejador ativo={modoEntrada} aoMudar={setModoEntrada} />

      <TrilhaRoteiroConstrucao
        chips={chipsTrilha}
        aoLimpar={limparTrilha}
        aoRemoverChip={modoEntrada !== "oraculo" ? removerChipTrilha : undefined}
      />

      {modoEntrada !== "oraculo" && (
        <QuestionarioPlanejadorInteligente
          key={modoEntrada}
          modo={modoEntrada}
          slugAtual={respostasQuestionario.slugCidade}
          aoMudarRespostas={sincronizarRespostasQuestionario}
          aoConcluir={aoConcluirQuestionario}
        />
      )}

      {modoEntrada === "oraculo" && (
        <div id="painel-oraculo-pos-questionario" className="scroll-mt-28 space-y-10">
      {/* A — Busca e filtros */}
      <section aria-labelledby="titulo-busca-destinos" className="cartao-solar p-6 sm:p-8">
        <h2 id="titulo-busca-destinos" className="font-titulo text-2xl font-semibold text-marinho">
          Raio-X climático e marés — escolha a cidade
        </h2>
        <p className="mt-2 text-marinho-suave">
          Pesquise entre {DESTINOS.length} destinos auditados. Filtre por estado ou zona bioclimática quando quiser.
        </p>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="relative flex-1">
            <label htmlFor="busca-cidade-planejador" className="sr-only">
              Buscar cidade
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-marinho-suave"
              aria-hidden
            />
            <input
              id="busca-cidade-planejador"
              type="search"
              list="lista-destinos-planejador"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              onBlur={() => {
                const match = destinosFiltrados.find(
                  (d) => semAcentoPlanejador(d.cityName) === semAcentoPlanejador(busca),
                );
                if (match) setSlug(match.slug);
                else if (destinosFiltrados.length === 1) setSlug(destinosFiltrados[0].slug);
              }}
              placeholder="Digite o nome da cidade (ex.: João Pessoa, Maragogi, Gramado)"
              className="w-full rounded-2xl border border-borda bg-white py-3.5 pl-12 pr-4 text-base text-marinho shadow-sm outline-none placeholder:text-marinho-suave/70 focus:border-menta focus:ring-2 focus:ring-menta/30"
            />
            <datalist id="lista-destinos-planejador">
              {destinosFiltrados.slice(0, 40).map((d) => (
                <option key={d.slug} value={`${d.cityName} — ${d.uf}`} />
              ))}
            </datalist>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
            <label className="sr-only" htmlFor="filtro-uf-planejador">
              Filtrar por UF
            </label>
            <select
              id="filtro-uf-planejador"
              value={filtroUf}
              onChange={(e) => setFiltroUf(e.target.value)}
              className="min-h-11 rounded-2xl border border-borda bg-white px-4 text-sm font-semibold text-marinho focus:border-menta focus:ring-2 focus:ring-menta/30"
            >
              <option value="">Todos os estados</option>
              {UFS.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="filtro-bioma-planejador">
              Filtrar por bioma
            </label>
            <select
              id="filtro-bioma-planejador"
              value={filtroBioma}
              onChange={(e) => setFiltroBioma(e.target.value)}
              className="min-h-11 max-w-xs rounded-2xl border border-borda bg-white px-4 text-sm font-semibold text-marinho focus:border-menta focus:ring-2 focus:ring-menta/30"
            >
              <option value="">Todas as zonas bioclimáticas</option>
              {BIOMAS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nome.length > 48 ? `${b.nome.slice(0, 45)}…` : b.nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        {termo &&
          destinosFiltrados.length > 0 &&
          semAcentoPlanejador(busca) !== semAcentoPlanejador(destinoAtual?.cityName ?? "") && (
          <ul
            className="mt-4 max-h-52 space-y-1 overflow-y-auto rounded-2xl border border-borda bg-white p-2"
            role="listbox"
            aria-label="Resultados da busca"
          >
            {destinosFiltrados.slice(0, 12).map((d) => (
              <li key={d.slug}>
                <button
                  type="button"
                  role="option"
                  aria-selected={d.slug === slug}
                  onClick={() => escolherDestino(d.slug)}
                  className={cn(
                    "cartao-solar-interativo flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold",
                    d.slug === slug ? "ring-2 ring-menta" : "",
                  )}
                >
                  <span>
                    {d.cityName} <span className="text-marinho-suave">({d.uf})</span>
                  </span>
                  <ChevronRight className="size-4 text-menta-escuro" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}

        <Bloco className="mt-5 flex flex-wrap gap-2">
          {PLANEJADOR_POLOS.map((polo) => {
            const ancora = SLUG_CIDADE_POR_POLO[polo.id];
            const ativo = ancora === slug;
            return (
              <Button
                key={polo.id}
                type="button"
                variant={ativo ? "acao" : "contorno"}
                size="pequeno"
                className="rounded-full"
                onClick={() => escolherPoloOficial(polo.id)}
              >
                {polo.nomeExibicao}
              </Button>
            );
          })}
        </Bloco>
      </section>

      {perfil && destinoAtual && (
        <>
          {/* B — Perfil + 12 meses */}
          <section aria-labelledby="titulo-perfil-destino" className="space-y-6">
            <div className="cartao-solar p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2
                    id="titulo-perfil-destino"
                    className="font-titulo text-3xl font-semibold text-marinho sm:text-4xl"
                  >
                    {destinoAtual.cityName}
                    <span className="text-marinho-suave"> / {destinoAtual.uf}</span>
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-menta-escuro">
                    {nomeBiomaPorId(destinoAtual.climateZoneId)}
                  </p>
                  {cidadeUsaSeedTarifarioJp(slug, poloMvp?.idLegadoHome) && (
                    <p className="mt-2 max-w-xl text-sm text-marinho-suave">
                      Pacote Passaporte VIP (4 dias): {formatarMoeda(PACOTE_DEMONSTRACAO_4_DIAS.vipPassportPortalSumBRL)}{" "}
                      no portal — referência avulsa {formatarMoeda(PACOTE_DEMONSTRACAO_4_DIAS.standaloneAvulsoSumBRL)}{" "}
                      e agências {formatarMoeda(PACOTE_DEMONSTRACAO_4_DIAS.traditionalAgencySumBRL)} (seed João Pessoa).
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-3">
                  <span
                    title={TEXTO_TOOLTIP_GUIAS_ATUACAO}
                    className="inline-flex items-center gap-2 rounded-full bg-menta-claro px-4 py-2 text-sm font-bold text-menta-escuro ring-1 ring-menta/40"
                  >
                    <ShieldCheck className="size-4" aria-hidden />
                    {contagemGuias.toLocaleString("pt-BR")} guias credenciados atuantes na região
                    <HelpCircle className="size-3.5 opacity-70" aria-hidden />
                  </span>
                  {poloMvp && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-fundo px-4 py-2 text-sm font-semibold text-marinho ring-1 ring-borda">
                      <Users className="size-4 text-marinho-suave" aria-hidden />
                      {poloMvp.guidesCountSede.toLocaleString("pt-BR")} residentes na sede do polo
                    </span>
                  )}
                  {!poloMvp && destinoAtual.cadasturGuidesSede !== destinoAtual.cadasturGuidesAtuacao && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-fundo px-4 py-2 text-sm font-semibold text-marinho ring-1 ring-borda">
                      <Users className="size-4 text-marinho-suave" aria-hidden />
                      {destinoAtual.cadasturGuidesSede.toLocaleString("pt-BR")} na sede
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-5 leading-relaxed text-marinho">{regraCiencia}</p>

              {perfil.tideStation && (
                <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-marinho-suave">
                  <Anchor className="size-4 shrink-0 text-menta-escuro" aria-hidden />
                  Estação maregráfica de referência: {perfil.tideStation.portName} ({perfil.tideStation.regime})
                </p>
              )}

              {destinoAtual.topAttractions.length > 0 && (
                <p className="mt-3 text-sm text-marinho-suave">
                  <MapPin className="mr-1 inline size-4 text-menta-escuro" aria-hidden />
                  Destaques: {destinoAtual.topAttractions.slice(0, 4).join(" · ")}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-borda pt-4">
                <Button
                  asChild
                  variant="contorno"
                  size="pequeno"
                  className="h-auto max-w-full rounded-full whitespace-normal py-2.5 text-center leading-snug"
                >
                  <Link href={viajometroSlug ? `/viajometro/${viajometroSlug}` : "/"}>
                    <Calendar className="mr-1.5 size-3.5 shrink-0 text-menta-escuro" aria-hidden />
                    {viajometroSlug
                      ? `Abrir Viajômetro de ${destinoAtual.cityName}`
                      : "Abrir TucTour | Viajômetro"}
                  </Link>
                </Button>
              </div>
            </div>

            <Bloco>
              <h3 className="font-titulo text-xl font-semibold text-marinho">Melhor época — 12 meses</h3>
              <p className="mt-1 text-sm text-marinho-suave">
                Clique em um mês para sugerir uma data no calendário de marés (dia 15 daquele mês).
              </p>
              <Bloco className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {mesesParaGrade.map((mes) => (
                  <Bloco key={mes.key}>
                    <button
                      type="button"
                      onClick={() => aoClicarMes(mes.indice)}
                      className={cn(
                        "cartao-solar-interativo h-full w-full p-4 text-left ring-1 transition-shadow",
                        classeStatusMes(mes.status),
                        mes.indice === indiceMesSelecionado && "ring-2 ring-menta",
                      )}
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <span className="font-titulo text-lg font-semibold text-marinho">{mes.nome}</span>
                        <SeloStatusMes status={mes.status} rotulo={mes.badge} />
                      </div>
                      <ul className="mt-3 space-y-1.5 text-sm text-marinho">
                        <li>{mes.temp}</li>
                        <li>{mes.cond}</li>
                        <li>{mes.price}</li>
                      </ul>
                      <p className="mt-3 text-sm leading-snug text-marinho-suave">{mes.verdict}</p>
                      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-menta-escuro">
                        Ver maré para {mes.nome}
                        <ChevronRight className="size-4" aria-hidden />
                      </span>
                    </button>
                  </Bloco>
                ))}
              </Bloco>

              {mesAtivo && destinoAtual && (
                <PainelConsensoMes
                  cidade={poloMvp?.nomeExibicao ?? destinoAtual.cityName}
                  ano={anoReferencia}
                  mes={{
                    nome: mesAtivo.nome,
                    status: mesAtivo.status,
                    badge: mesAtivo.badge,
                    verdict: mesAtivo.verdict,
                    price: mesAtivo.price,
                  }}
                  poloLegado={poloMvp?.idLegadoHome}
                  dataIso={dataIso}
                  indiceAguaCristalinaPct={
                    cidadeUsaSeedTarifarioJp(slug, poloMvp?.idLegadoHome)
                      ? obterIndiceClimaAguaJoaoPessoa(indiceMesSelecionado + 1).clearWaterProbabilityPct
                      : undefined
                  }
                  alertaClimaSeed={
                    cidadeUsaSeedTarifarioJp(slug, poloMvp?.idLegadoHome)
                      ? obterIndiceClimaAguaJoaoPessoa(indiceMesSelecionado + 1).weatherAlertCopy
                      : undefined
                  }
                />
              )}
            </Bloco>
          </section>

          {/* C — Calendário + maré ao vivo */}
          <section
            id="painel-mare-data"
            tabIndex={-1}
            aria-labelledby="titulo-mare-dia"
            className="cartao-solar scroll-mt-28 p-6 sm:p-8 ring-2 ring-menta/30"
          >
            <h3 id="titulo-mare-dia" className="font-titulo text-2xl font-semibold text-marinho">
              Maré e embarque — data escolhida
            </h3>
            <p className="mt-2 text-marinho-suave">
              Escolha qualquer dia (2026, 2027, 2028…). Usamos a estação DHN ligada a {destinoAtual.cityName} e o
              algoritmo lunissolar do banco de dados.
            </p>

            <label htmlFor="data-viagem-planejador" className="mt-5 flex flex-col gap-2 text-sm font-semibold text-marinho">
              <span className="inline-flex items-center gap-2">
                <Calendar className="size-4 text-menta-escuro" aria-hidden />
                Data da viagem
              </span>
              <input
                id="data-viagem-planejador"
                type="date"
                value={dataIso}
                min="2024-01-01"
                max="2035-12-31"
                onChange={(e) => {
                  setDataIso(e.target.value);
                  const partes = e.target.value.split("-");
                  if (partes.length === 3) {
                    const mesIndice = Number(partes[1]) - 1;
                    if (mesIndice >= 0 && mesIndice <= 11) setIndiceMesSelecionado(mesIndice);
                  }
                }}
                className="max-w-xs min-h-11 rounded-2xl border border-borda bg-white px-4 text-marinho focus:border-menta focus:ring-2 focus:ring-menta/30"
              />
            </label>

            {!dataIso && (
              <p className="mt-6 text-sm text-marinho-suave" aria-live="polite">
                Carregando a data de hoje para calcular a maré…
              </p>
            )}

            {dataIso && maré && (
              <Bloco className="mt-6 space-y-4 border-t border-borda pt-6">
                <p
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm font-bold leading-snug",
                    maré.status === "IDEAL" || maré.status === "INLAND"
                      ? "bg-menta-claro text-menta-escuro"
                      : maré.status === "MODERATE"
                        ? "bg-coral-claro text-coral-escuro"
                        : "bg-fundo text-marinho",
                  )}
                >
                  {limparEmoji(maré.badge) || maré.badge}
                </p>

                {maré.hasTide && (
                  <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-bold text-marinho-suave">Fase da lua</dt>
                      <dd className="text-marinho">{maré.moonPhaseName}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-marinho-suave">Pico da baixa-mar (ajustado)</dt>
                      <dd className="text-marinho">{maré.formattedPeakTime}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-marinho-suave">Maré mínima prevista</dt>
                      <dd className="text-marinho">
                        {typeof maré.predictedLowTideM === "number"
                          ? `${maré.predictedLowTideM.toFixed(2)} m`
                          : "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-marinho-suave">Porto de referência</dt>
                      <dd className="text-marinho">{maré.stationName}</dd>
                    </div>
                  </dl>
                )}

                <p className="text-base leading-relaxed text-marinho">
                  <strong className="text-menta-escuro">Embarque sugerido:</strong> {maré.recommendation}
                </p>
              </Bloco>
            )}
          </section>

          {poloMvp && poloMvp.itinerary.length > 0 && (
            <section aria-labelledby="titulo-roteiro-sugerido" className="space-y-4">
              <h3 id="titulo-roteiro-sugerido" className="font-titulo text-2xl font-semibold text-marinho">
                Roteiro sugerido — {poloMvp.nomeExibicao}
              </h3>
              <p className="text-sm text-marinho-suave">{TEXTO_DISCLAIMER_ROTEIRO}</p>
              <div className="space-y-4">
                {poloMvp.itinerary.map((dia) => (
                  <article key={dia.dayNumber} className="cartao-solar p-5">
                    <h4 className="flex items-center gap-2 font-titulo text-lg font-semibold text-marinho">
                      <Route className="size-5 text-menta-escuro" aria-hidden />
                      {dia.day}
                    </h4>
                    <dl className="mt-4 space-y-3 text-sm text-marinho">
                      <div>
                        <dt className="font-bold text-menta-escuro">Manhã</dt>
                        <dd className="mt-1 text-marinho-suave">{dia.morning}</dd>
                      </div>
                      <div>
                        <dt className="font-bold text-menta-escuro">Almoço</dt>
                        <dd className="mt-1 text-marinho-suave">{dia.lunch}</dd>
                      </div>
                      <div>
                        <dt className="font-bold text-menta-escuro">Tarde</dt>
                        <dd className="mt-1 text-marinho-suave">{dia.afternoon}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
              <Button
                asChild
                variant="conversao"
                size="grande"
                className="h-auto max-w-full whitespace-normal py-3 text-center leading-snug"
              >
                <Link
                  href={`/roteiro?polo=${encodeURIComponent(poloMvp.idLegadoHome)}&checkin=${dataIso || "2026-09-15"}`}
                >
                  Simular pacote e ver guias (demonstração — Pix e cartão)
                </Link>
              </Button>
            </section>
          )}
        </>
      )}

      {!perfil && (
        <p className="cartao-solar p-6 text-center text-marinho-suave">
          Selecione uma cidade na busca para ver clima, guias Cadastur e marés.
        </p>
      )}
        </div>
      )}

      <footer className="border-t border-borda pt-6 text-xs leading-relaxed text-marinho-suave">
        <p className="font-semibold text-marinho">Avisos legais e fontes</p>
        <ul className="mt-2 list-disc space-y-2 pl-4">
          <li>{avisoLegal}</li>
          {rodapeCompliancePlanejador().map((linha) => (
            <li key={linha}>{linha}</li>
          ))}
        </ul>
      </footer>
    </div>
  );
}

function Bloco({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}