"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Binoculars,
  BookOpen,
  Compass,
  Eye,
  Feather,
  HeartHandshake,
  Leaf,
  MapPin,
  MessageCircle,
  Music,
  Palette,
  Ruler,
  ShieldCheck,
  Smile,
  Sparkles,
  Wind,
} from "lucide-react";
import {
  BRAZIL_TOUCAN_STATS,
  BRAZILIAN_TOUCAN_SPECIES,
  TOUCAN_BIOME_FILTERS,
  TUC_ADOPTION_PILLARS,
  TUC_CONSERVATION_TIPS,
  TUC_SCIENCE_FACTS,
  type IucnStatusCode,
  type ToucanBiomeFilterId,
  type TucAdoptionPillar,
} from "@/data/viajometro/tuc-species";
import {
  getTucStoryMessage,
  type TucStoryTargetId,
} from "@/lib/viajometro/tuc-messages";
import { BrandLogoSlot } from "./BrandLogoSlot";
import { TucAnimatedRig, type TucIdleBehavior } from "./TucAnimatedRig";
import { TucMascotProvider, TucSectionPerchBar } from "./TucMascotGuide";

const TUC_STORY_SCROLL_TARGETS = [
  "tuc-especies",
  "tuc-ciencia",
  "tuc-conservacao",
];

type StageIconKey =
  | "eye"
  | "wind"
  | "sparkles"
  | "feather"
  | "smile"
  | "bow"
  | "music"
  | "chat";

const STAGE_BEHAVIORS: Array<{
  id: Exclude<TucIdleBehavior, "calm">;
  label: string;
  caption: string;
  iconKey: StageIconKey;
}> = [
  {
    id: "look_at_user",
    label: "Seguir o olhar",
    caption:
      "Mova o mouse ou deslize o dedo na cena: o Tuc acompanha você com olhos e cabeça.",
    iconKey: "eye",
  },
  {
    id: "hover_flight",
    label: "Voo no lugar",
    caption:
      "Impulso suave, asas abertas no ar e pouso macio — igual ao voo no Viajômetro.",
    iconKey: "wind",
  },
  {
    id: "happy_hop",
    label: "Pulo de alegria",
    caption:
      "Aquele entusiasmo de quando o calendário acerta a época perfeita da viagem!",
    iconKey: "sparkles",
  },
  {
    id: "wing_warmup",
    label: "Aquecer as asas",
    caption:
      "Tuc alonga as duas asas antes de decolar para outro bioma brasileiro.",
    iconKey: "feather",
  },
  {
    id: "scratch_beak",
    label: "Coçar o bico",
    caption:
      "Momento relaxado de cuidado natural entre um destino e outro.",
    iconKey: "smile",
  },
  {
    id: "playful_bow",
    label: "Cumprimentar",
    caption:
      "Boas-vindas calorosas de quem conhece o Brasil de norte a sul.",
    iconKey: "bow",
  },
  {
    id: "proud_tail",
    label: "Dança tropical",
    caption:
      "Ritmo alegre na cauda e nas asas celebrando as cores brasileiras.",
    iconKey: "music",
  },
  {
    id: "chirp",
    label: "Bater papo",
    caption:
      "Sempre pronto para compartilhar dicas de clima, maré e orçamento.",
    iconKey: "chat",
  },
];

function getStageIcon(key: StageIconKey) {
  switch (key) {
    case "eye":
      return Eye;
    case "wind":
      return Wind;
    case "sparkles":
      return Sparkles;
    case "feather":
      return Feather;
    case "smile":
      return Smile;
    case "bow":
      return HeartHandshake;
    case "music":
      return Music;
    case "chat":
      return MessageCircle;
  }
}

function getPillarIcon(key: TucAdoptionPillar["iconKey"]) {
  switch (key) {
    case "palette":
      return Palette;
    case "smile":
      return Smile;
    case "sparkles":
      return Sparkles;
    case "compass":
      return Compass;
  }
}

function getIucnBadgeClass(code: IucnStatusCode): string {
  switch (code) {
    case "LC":
      return "bg-emerald-700 text-white";
    case "NT":
      return "bg-amber-700 text-white";
    case "VU":
      return "bg-orange-700 text-white";
  }
}

export function ConhecaOTucPage() {
  const [activeStoryTarget, setActiveStoryTarget] =
    useState<TucStoryTargetId>("tuc-especies");
  const [stageBehavior, setStageBehavior] =
    useState<Exclude<TucIdleBehavior, "calm">>("look_at_user");
  const [stageReplayKey, setStageReplayKey] = useState(0);
  const [stageGaze, setStageGaze] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [stageFacingLeft, setStageFacingLeft] = useState(false);
  const [pointerSpot, setPointerSpot] = useState<{
    leftPct: number;
    topPct: number;
    active: boolean;
  }>({ leftPct: 50, topPct: 50, active: false });
  const [selectedBiome, setSelectedBiome] =
    useState<ToucanBiomeFilterId>("todos");

  const stageArenaRef = useRef<HTMLDivElement | null>(null);
  const touchResetTimerRef = useRef<number | null>(null);
  const tapStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    pointerType: string;
  } | null>(null);
  const pointerRafRef = useRef<number | null>(null);

  const updateGazeFromClient = useCallback(
    (clientX: number, clientY: number, isLocalArena: boolean) => {
      const arena = stageArenaRef.current;
      if (!arena) return;
      const rect = arena.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.48;
      const spanX = isLocalArena
        ? Math.max(rect.width * 0.48, 120)
        : Math.max(rect.width * 0.85, 280);
      const spanY = isLocalArena
        ? Math.max(rect.height * 0.48, 110)
        : Math.max(rect.height * 0.9, 240);

      const normX = Math.max(-1, Math.min(1, (clientX - cx) / spanX));
      const normY = Math.max(-1, Math.min(1, (clientY - cy) / spanY));

      setStageGaze({ x: normX, y: normY });
      setStageFacingLeft((prev) => {
        if (normX < -0.22) return true;
        if (normX > 0.14) return false;
        return prev;
      });

      const isInside =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;

      if (isInside) {
        const leftPct = Math.max(
          8,
          Math.min(92, ((clientX - rect.left) / rect.width) * 100)
        );
        const topPct = Math.max(
          8,
          Math.min(92, ((clientY - rect.top) / rect.height) * 100)
        );
        setPointerSpot({ leftPct, topPct, active: true });
      } else {
        setPointerSpot((prev) =>
          prev.active ? { ...prev, active: false } : prev
        );
      }
    },
    []
  );

  // Desktop: acompanha o cursor do mouse por toda a viewport com suavidade
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const onWindowPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
      const cx = e.clientX;
      const cy = e.clientY;
      pointerRafRef.current = requestAnimationFrame(() => {
        pointerRafRef.current = null;
        updateGazeFromClient(cx, cy, false);
      });
    };

    window.addEventListener("pointermove", onWindowPointerMove, {
      passive: true,
    });
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove);
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
      if (touchResetTimerRef.current) {
        window.clearTimeout(touchResetTimerRef.current);
      }
    };
  }, [updateGazeFromClient]);

  const handleSelectStageBehavior = (
    id: Exclude<TucIdleBehavior, "calm">
  ) => {
    setStageBehavior(id);
    setStageReplayKey((prev) => prev + 1);
  };

  const handleArenaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchResetTimerRef.current) {
      window.clearTimeout(touchResetTimerRef.current);
      touchResetTimerRef.current = null;
    }
    tapStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      pointerType: e.pointerType,
    };
    const isTouchLike = e.pointerType !== "mouse";
    updateGazeFromClient(e.clientX, e.clientY, isTouchLike);
  };

  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    if (touchResetTimerRef.current) {
      window.clearTimeout(touchResetTimerRef.current);
      touchResetTimerRef.current = null;
    }
    updateGazeFromClient(e.clientX, e.clientY, true);
  };

  const handleArenaPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = tapStartRef.current;
    tapStartRef.current = null;

    if (start) {
      const elapsed = performance.now() - start.time;
      const moveDist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (elapsed < 180 && moveDist < 10) {
        setStageBehavior((prev) =>
          prev === "happy_hop" ? "chirp" : "happy_hop"
        );
        setStageReplayKey((k) => k + 1);
      }
    }

    if (e.pointerType !== "mouse") {
      setPointerSpot((prev) => ({ ...prev, active: false }));
      if (touchResetTimerRef.current) {
        window.clearTimeout(touchResetTimerRef.current);
      }
      touchResetTimerRef.current = window.setTimeout(() => {
        setStageGaze({ x: 0, y: 0 });
        setStageFacingLeft(false);
      }, 2200);
    }
  };

  const handleArenaPointerCancel = () => {
    tapStartRef.current = null;
    setPointerSpot((prev) => ({ ...prev, active: false }));
  };

  const filteredSpecies = useMemo(() => {
    if (selectedBiome === "todos") return BRAZILIAN_TOUCAN_SPECIES;
    return BRAZILIAN_TOUCAN_SPECIES.filter((item) =>
      item.biomeFilters.includes(selectedBiome)
    );
  }, [selectedBiome]);

  const countsByBiome = useMemo(() => {
    const counts: Record<ToucanBiomeFilterId, number> = {
      todos: BRAZILIAN_TOUCAN_SPECIES.length,
      "mata-atlantica": 0,
      "cerrado-pantanal": 0,
      amazonia: 0,
    };
    for (const sp of BRAZILIAN_TOUCAN_SPECIES) {
      for (const b of sp.biomeFilters) {
        counts[b] += 1;
      }
    }
    return counts;
  }, []);

  const activeStageMeta =
    STAGE_BEHAVIORS.find((b) => b.id === stageBehavior) ?? STAGE_BEHAVIORS[0];

  const storyTucMessage = useMemo(
    () =>
      getTucStoryMessage({
        activeTarget: activeStoryTarget,
        filteredCount: filteredSpecies.length,
      }),
    [activeStoryTarget, filteredSpecies.length]
  );

  return (
    <TucMascotProvider
      activeTargetId={activeStoryTarget}
      message={storyTucMessage}
      scrollTargets={TUC_STORY_SCROLL_TARGETS}
      onScrollTargetChange={(id) =>
        setActiveStoryTarget((id as TucStoryTargetId | null) ?? "tuc-especies")
      }
    >
      <div className="min-h-screen overflow-x-clip bg-bv-bg text-bv-primary">
        {/* CABEÇALHO LIMPO E COMPACTO NO MOBILE */}
        <header className="sticky top-0 z-30 border-b bv-border-subtle bg-bv-surface/94 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3">
            <BrandLogoSlot href="/" />
            <div className="flex shrink-0 items-center gap-2">
              <a
                href="#especies-do-brasil"
                className="hidden min-h-9 items-center gap-1.5 rounded-full border bv-border-toucan bv-tint-toucan px-3.5 py-1.5 text-xs font-bold text-bv-toucan-deep transition-colors hover:bg-bv-toucan/15 sm:inline-flex"
              >
                <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                Ver espécies
              </a>
              <Link
                href="/"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-bv-primary px-3 py-1.5 text-[11px] font-bold whitespace-nowrap text-bv-surface shadow-2xs transition-opacity hover:opacity-95 sm:px-4 sm:text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sm:hidden">Viajômetro</span>
                <span className="hidden sm:inline">Voltar ao Viajômetro</span>
              </Link>
            </div>
          </div>
        </header>

        {/* HERO EDITORIAL + PALCO INTERATIVO DO TUC */}
        <section className="bv-solar-hero border-b bv-border-subtle">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
            <div className="grid items-center gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border bv-border-toucan bg-bv-surface/95 px-3 py-1 text-xs font-bold text-bv-toucan-deep shadow-2xs">
                  <Sparkles className="h-3.5 w-3.5 text-bv-toucan" aria-hidden="true" />
                  Mascote oficial TucTour
                </span>

                <h1 className="mt-4 text-3xl leading-[1.08] font-black tracking-tight text-bv-primary sm:text-5xl">
                  Por que um tucano{" "}
                  <span className="bv-brand-serif italic text-bv-toucan-deep">
                    dá asas à TucTour
                  </span>
                </h1>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed bv-muted-text sm:text-base">
                  Escolhemos o <strong>Tuc</strong> para representar o espírito das viagens pelo
                  Brasil: cores vibrantes, alegria natural, beleza exuberante e a presença calorosa
                  de quem conhece nossas matas, praias e serras de ponta a ponta. Enquanto você
                  escolhe datas e estilos no Viajômetro, ele acompanha cada passo mostrando o melhor
                  momento para embarcar.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="#especies-do-brasil"
                    className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-bv-toucan-deep px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition-opacity hover:opacity-95"
                  >
                    Explorar espécies do Brasil
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <Link
                    href="/"
                    className="inline-flex min-h-11 items-center gap-2 rounded-2xl border bv-border-subtle bg-bv-surface px-5 py-2.5 text-sm font-bold text-bv-primary shadow-2xs transition-colors hover:bv-border-accent"
                  >
                    Planejar viagem no Viajômetro
                  </Link>
                </div>
              </div>

              {/* PALCO INTERATIVO DO MASCOTE */}
              <div
                data-tuc-stage="true"
                data-tuc-facing={stageFacingLeft ? "left" : "right"}
                data-tuc-gaze-x={stageGaze.x.toFixed(2)}
                data-tuc-gaze-y={stageGaze.y.toFixed(2)}
                className="rounded-3xl border bv-border-toucan bg-bv-surface p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="whitespace-nowrap text-[11px] font-extrabold tracking-wide text-bv-toucan-deep uppercase">
                    Palco interativo do Tuc
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bv-tint-gold border bv-border-gold px-2.5 py-0.5 text-[11px] font-bold text-bv-primary">
                    Interaja ao vivo
                  </span>
                </div>

                <div
                  ref={stageArenaRef}
                  data-tuc-arena="true"
                  tabIndex={0}
                  role="button"
                  aria-label="Palco interativo do Tuc — pressione Enter ou Espaço para fazê-lo pular"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setStageBehavior((prev) =>
                        prev === "happy_hop" ? "chirp" : "happy_hop"
                      );
                      setStageReplayKey((k) => k + 1);
                    }
                  }}
                  onPointerDown={handleArenaPointerDown}
                  onPointerMove={handleArenaPointerMove}
                  onPointerUp={handleArenaPointerUp}
                  onPointerCancel={handleArenaPointerCancel}
                  className="bv-solar-hero relative mt-3 flex min-h-[236px] touch-pan-y flex-col items-center justify-end overflow-hidden rounded-2xl border bv-border-subtle px-4 pt-7 pb-4 select-none focus:outline-none focus:ring-2 focus:ring-bv-accent/40 sm:min-h-[250px]"
                >
                  {/* Brilho solar sutil que acompanha o dedo (mobile) ou mouse (desktop) dentro do palco */}
                  <span
                    aria-hidden="true"
                    style={{
                      left: `${pointerSpot.leftPct}%`,
                      top: `${pointerSpot.topPct}%`,
                    }}
                    className={`pointer-events-none absolute h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bv-mango/25 blur-xl transition-opacity duration-200 ${
                      pointerSpot.active ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <div
                    style={{
                      transform: `scaleX(${stageFacingLeft ? -1 : 1})`,
                    }}
                    className="relative z-10 transition-transform duration-300 ease-out"
                  >
                    <TucAnimatedRig
                      mode="perched"
                      idleBehavior={stageBehavior}
                      lookOffset={{
                        x: stageFacingLeft ? -stageGaze.x : stageGaze.x,
                        y: stageGaze.y,
                      }}
                      replayKey={stageReplayKey}
                      expressiveGaze={true}
                      sizePx={160}
                    />
                  </div>

                  <p className="relative z-10 mt-2 text-center text-xs font-semibold text-bv-primary/85">
                    {activeStageMeta.caption}
                  </p>
                </div>

                {stageBehavior !== "look_at_user" && (
                  <p className="mt-2.5 text-center text-[11px] font-semibold bv-muted-text">
                    <span className="hidden sm:inline">
                      Mova o mouse pela tela para o Tuc acompanhar · toque nele para pular
                    </span>
                    <span className="sm:hidden">
                      Deslize o dedo na cena para guiar o olhar do Tuc · toque rápido nele para pular
                    </span>
                  </p>
                )}

                <div
                  role="group"
                  aria-label="Escolher gesto do mascote Tuc"
                  className="mt-3 grid grid-cols-2 gap-2"
                >
                  {STAGE_BEHAVIORS.map((item) => {
                    const isSelected = stageBehavior === item.id;
                    const Icon = getStageIcon(item.iconKey);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectStageBehavior(item.id)}
                        className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors ${
                          isSelected
                            ? "border-bv-toucan-deep bg-bv-toucan-deep text-white shadow-2xs"
                            : "bv-border-subtle bg-bv-bg text-bv-primary hover:bv-border-toucan"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* FAIXA DE DADOS REAIS DA FAUNA BRASILEIRA */}
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {BRAZIL_TOUCAN_STATS.map((stat) => (
                <div
                  key={stat.value}
                  className="rounded-2xl border bv-border-subtle bg-bv-surface/95 p-4 shadow-2xs"
                >
                  <p className="text-base font-black text-bv-toucan-deep sm:text-lg">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-bv-primary">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed bv-muted-text">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-12">
          {/* SEÇÃO 2: MANIFESTO DA ADOÇÃO DO MASCOTE */}
          <section
            aria-labelledby="titulo-manifesto-tuc"
            className="relative overflow-hidden rounded-3xl border border-bv-gold/30 bg-bv-primary p-6 text-bv-surface shadow-sm sm:p-10"
          >
            <div className="max-w-3xl">
              <p className="text-[11px] font-extrabold tracking-widest text-bv-mango uppercase">
                Identidade TucTour
              </p>
              <h2
                id="titulo-manifesto-tuc"
                className="mt-2 text-2xl font-black tracking-tight sm:text-3xl"
              >
                Por que o tucano é a cara da nossa forma de viajar?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-bv-surface/85 sm:text-base">
                Mais do que um desenho simpático, o tucano simboliza a natureza viva do país em cada
                detalhe — da plumagem contrastante ao hábito de explorar o alto das copas antes de
                descer para aproveitar os frutos da estação.
              </p>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TUC_ADOPTION_PILLARS.map((pillar) => {
                const Icon = getPillarIcon(pillar.iconKey);
                return (
                  <article
                    key={pillar.id}
                    className="rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-xs"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-bv-toucan/20 text-bv-mango">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-bv-surface/80">
                      {pillar.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* SEÇÃO 3: GUIA DE CAMPO — ESPÉCIES BRASILEIRAS */}
          <section
            id="especies-do-brasil"
            data-tuc-section="tuc-especies"
            aria-labelledby="titulo-especies-brasil"
            className="scroll-mt-24"
          >
            <TucSectionPerchBar perchId="tuc-especies" />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-bv-toucan-deep uppercase">
                  <Binoculars className="h-3.5 w-3.5" aria-hidden="true" />
                  Guia de campo no Brasil
                </p>
                <h2
                  id="titulo-especies-brasil"
                  className="mt-1 text-2xl font-black tracking-tight text-bv-primary sm:text-3xl"
                >
                  Tucanos e araçaris que dão cor aos biomas brasileiros
                </h2>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed bv-muted-text sm:text-sm">
                  Conheça 6 espécies reais registradas em território nacional, seus hábitos, status
                  de conservação na IUCN e os destinos do Viajômetro onde habitam.
                </p>
              </div>
            </div>

            {/* FILTROS INTERATIVOS POR BIOMA */}
            <div
              role="group"
              aria-label="Filtrar espécies por bioma brasileiro"
              className="mt-5 flex flex-wrap gap-2"
            >
              {TOUCAN_BIOME_FILTERS.map((filter) => {
                const isSelected = selectedBiome === filter.id;
                const count = countsByBiome[filter.id];
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedBiome(filter.id)}
                    className={`min-h-10 cursor-pointer rounded-full border px-4 py-2 text-xs font-extrabold transition-colors ${
                      isSelected
                        ? "border-bv-primary bg-bv-primary text-bv-surface shadow-2xs"
                        : "bv-border-subtle bg-bv-surface text-bv-primary hover:bv-border-toucan"
                    }`}
                  >
                    {filter.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* GRADE DE ESPÉCIES */}
            <div
              data-testid="species-grid"
              className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredSpecies.map((species) => (
                <article
                  key={species.id}
                  data-species-card={species.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border bv-border-subtle bg-bv-surface shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="foto-zoom relative aspect-[4/3] w-full overflow-hidden bg-bv-bg">
                    <img
                      src={species.imageSrc}
                      alt={`${species.popularName} (${species.scientificName}) em ambiente natural`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-xs ${getIucnBadgeClass(
                        species.iucnStatus
                      )}`}
                      title={`Classificação IUCN: ${species.iucnLabel}`}
                    >
                      IUCN · {species.iucnLabel}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-black tracking-tight text-bv-primary">
                          {species.popularName}
                        </h3>
                        <p className="bv-brand-serif text-sm italic text-bv-toucan-deep">
                          {species.scientificName}
                        </p>
                      </div>
                    </div>

                    <p className="mt-1 text-xs font-bold text-bv-accent">
                      {species.nickname}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold text-bv-primary/85">
                      <span className="inline-flex items-center gap-1 rounded-full bv-tint-gold border bv-border-gold px-2.5 py-0.5">
                        <Ruler className="h-3 w-3 text-bv-toucan-deep" aria-hidden="true" />
                        {species.sizeLabel} · {species.weightLabel}
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-bv-primary/85">
                      <strong className="text-bv-primary">Biomas:</strong> {species.biomesLabel}.
                    </p>

                    <p className="mt-2 text-xs leading-relaxed bv-muted-text">
                      <strong className="text-bv-primary">Como reconhecer:</strong>{" "}
                      {species.visualSignature}
                    </p>

                    <div className="mt-3 rounded-xl bv-tint-toucan px-3 py-2.5">
                      <p className="text-xs leading-relaxed text-bv-primary/90">
                        <strong className="text-bv-toucan-deep">Sabia?</strong> {species.curiosity}
                      </p>
                    </div>

                    <div className="mt-4 border-t bv-border-subtle pt-3">
                      {species.relatedDestinations.length > 0 ? (
                        <div>
                          <p className="mb-2 flex items-center gap-1 text-[11px] font-extrabold text-bv-primary uppercase">
                            <MapPin className="h-3 w-3 text-bv-toucan-deep" aria-hidden="true" />
                            Onde planejar no Viajômetro
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {species.relatedDestinations.map((dest) => (
                              <Link
                                key={dest.slug}
                                href={`/viajometro/${dest.slug}`}
                                className="inline-flex items-center gap-1 rounded-full border bv-border-accent bv-tint-accent px-2.5 py-1 text-[11px] font-bold text-bv-accent transition-colors hover:bg-bv-accent hover:text-white"
                              >
                                {dest.label}
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold bv-muted-text">
                            Região amazônica (em expansão no guia)
                          </span>
                          <Link
                            href="/"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-bv-accent hover:underline"
                          >
                            Ver destinos ativos
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        </div>
                      )}
                      <p className="mt-2.5 text-[11px] bv-muted-text">
                        Foto: {species.photoCredit}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* SEÇÃO 4: CIÊNCIA E ECOLOGIA NO BRASIL */}
          <section
            id="ciencia-do-tucano"
            data-tuc-section="tuc-ciencia"
            aria-labelledby="titulo-ciencia-tuc"
            className="scroll-mt-24"
          >
            <TucSectionPerchBar perchId="tuc-ciencia" />

            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-bv-accent uppercase">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Ciência brasileira e curiosidades
              </p>
              <h2
                id="titulo-ciencia-tuc"
                className="mt-1 text-2xl font-black tracking-tight text-bv-primary sm:text-3xl"
              >
                Muito além de um bico colorido
              </h2>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {TUC_SCIENCE_FACTS.map((fact) => (
                <article
                  key={fact.id}
                  className="flex flex-col justify-between rounded-3xl border bv-border-subtle bg-bv-surface p-5 shadow-sm"
                >
                  <div>
                    <span className="inline-flex rounded-full bv-tint-accent border bv-border-accent px-2.5 py-0.5 text-[11px] font-extrabold text-bv-accent">
                      {fact.kicker}
                    </span>
                    <h3 className="mt-3 text-base font-black text-bv-primary">
                      {fact.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed bv-muted-text sm:text-sm">
                      {fact.summary}
                    </p>
                  </div>
                  <p className="mt-4 border-t bv-border-subtle pt-3 text-[11px] font-bold text-bv-primary/75">
                    Fonte: {fact.sourceLabel}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* SEÇÃO 5: CONSERVAÇÃO E CONVITE PARA VIAJAR */}
          <section
            id="conservacao"
            data-tuc-section="tuc-conservacao"
            aria-labelledby="titulo-conservacao-tuc"
            className="scroll-mt-24"
          >
            <TucSectionPerchBar perchId="tuc-conservacao" />

            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-3xl border bv-border-subtle bg-bv-surface p-6 shadow-sm">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-bv-success uppercase">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Turismo de natureza responsável
                </p>
                <h2
                  id="titulo-conservacao-tuc"
                  className="mt-1.5 text-2xl font-black tracking-tight text-bv-primary"
                >
                  Como observar tucanos em liberdade sem perturbar a mata
                </h2>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {TUC_CONSERVATION_TIPS.map((tip) => (
                    <div
                      key={tip.title}
                      className="rounded-2xl border bv-border-subtle bg-bv-bg p-4"
                    >
                      <h3 className="flex items-start gap-2 text-xs font-extrabold text-bv-primary sm:text-sm">
                        <Leaf
                          className="mt-0.5 h-4 w-4 shrink-0 text-bv-success"
                          aria-hidden="true"
                        />
                        <span>{tip.title}</span>
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed bv-muted-text">
                        {tip.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bv-solar-hero flex flex-col justify-between rounded-3xl border bv-border-toucan p-6 shadow-sm">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-bv-surface px-3 py-1 text-xs font-extrabold text-bv-toucan-deep shadow-2xs">
                    <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
                    Pronto para escolher sua próxima data?
                  </span>
                  <h3 className="mt-3 text-2xl font-black tracking-tight text-bv-primary">
                    Deixe o Tuc guiar sua escolha no Viajômetro
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed bv-muted-text sm:text-sm">
                    Compare 18 destinos brasileiros por época, previsão climática, tábua de marés e
                    orçamento completo por cidade de saída.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <Link
                    href="/"
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-bv-primary px-5 py-3 text-sm font-extrabold text-bv-surface shadow-sm transition-opacity hover:opacity-95"
                  >
                    Abrir planejador Viajômetro
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <div>
                    <p className="mb-2 text-[11px] font-bold bv-muted-text uppercase">
                      Atalhos para destinos com presença de tucanos
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href="/viajometro/foz-do-iguacu-pr"
                        className="inline-flex items-center gap-1 rounded-full border bv-border-subtle bg-bv-surface px-3 py-1.5 text-xs font-bold text-bv-primary hover:bv-border-accent"
                      >
                        Foz do Iguaçu (PR)
                      </Link>
                      <Link
                        href="/viajometro/bonito-ms"
                        className="inline-flex items-center gap-1 rounded-full border bv-border-subtle bg-bv-surface px-3 py-1.5 text-xs font-bold text-bv-primary hover:bv-border-accent"
                      >
                        Bonito (MS)
                      </Link>
                      <Link
                        href="/viajometro/gramado-canela-rs"
                        className="inline-flex items-center gap-1 rounded-full border bv-border-subtle bg-bv-surface px-3 py-1.5 text-xs font-bold text-bv-primary hover:bv-border-accent"
                      >
                        Gramado & Canela (RS)
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* RODAPÉ LEVE COM CRÉDITOS REAIS */}
        <footer className="mt-10 border-t bv-border-subtle bg-bv-surface">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-8 text-center sm:px-6">
            <BrandLogoSlot href="/" />
            <p className="mx-auto max-w-xl text-xs leading-relaxed bv-muted-text">
              Informações ornitológicas baseadas em registros do CBRO, WikiAves, Lista Vermelha da
              IUCN e estudos científicos da UNESP publicados na revista Science. Fotografias em
              licenças abertas (CC0 / CC BY-SA) via Wikimedia Commons.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold">
              <Link
                href="/"
                className="bv-muted-text transition-colors hover:text-bv-primary hover:underline"
              >
                Viajômetro
              </Link>
              <span className="opacity-30" aria-hidden="true">
                •
              </span>
              <Link
                href="/privacidade"
                className="bv-muted-text transition-colors hover:text-bv-primary hover:underline"
              >
                Política de Privacidade
              </Link>
              <span className="opacity-30" aria-hidden="true">
                •
              </span>
              <Link
                href="/termos"
                className="bv-muted-text transition-colors hover:text-bv-primary hover:underline"
              >
                Termos de Uso
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </TucMascotProvider>
  );
}
