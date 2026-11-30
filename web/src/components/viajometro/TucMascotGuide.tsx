"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import {
  TUC_PLAYFUL_CHIRPS,
  type TucSpeechContent,
} from "@/lib/viajometro/tuc-messages";
import {
  TucAnimatedRig,
  type TucIdleBehavior,
  type TucRigMode,
} from "./TucAnimatedRig";

interface TucMascotContextValue {
  activeTargetId: string;
  restingTargetId: string;
  rigMode: TucRigMode;
  idleBehavior: TucIdleBehavior;
  lookOffset: { x: number; y: number };
  isHovered: boolean;
  isFlying: boolean;
  bubbleOpen: boolean;
  displayedSpeech: TucSpeechContent;
  registerPerch: (targetId: string, el: HTMLElement | null) => void;
  setActiveButtonEl: (el: HTMLButtonElement | null) => void;
  handleTucClick: () => void;
  setIsHovered: (hovered: boolean) => void;
  setBubbleOpen: (open: boolean) => void;
}

const TucMascotContext = createContext<TucMascotContextValue | null>(null);

interface TucMascotProviderProps {
  activeTargetId: string;
  message: TucSpeechContent;
  scrollTargets?: string[];
  onScrollTargetChange?: (targetId: string | null) => void;
  children: ReactNode;
}

interface FlightCoords {
  x: number;
  y: number;
  tiltDeg: number;
  facingLeft: boolean;
  flightProgress: number;
  sizePx: number;
}

interface WindWisp {
  id: number;
  x: number;
  y: number;
}

const IDLE_BEHAVIOR_POOL: Array<{
  behavior: Exclude<TucIdleBehavior, "calm">;
  durationMs: number;
}> = [
  { behavior: "look_at_user", durationMs: 2400 },
  { behavior: "scratch_beak", durationMs: 2300 },
  { behavior: "wing_warmup", durationMs: 2400 },
  { behavior: "chirp", durationMs: 1400 },
];

function clamp(val: number, min: number, max: number): number {
  if (max <= min) return min;
  return Math.max(min, Math.min(max, val));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function TucMascotProvider({
  activeTargetId,
  message,
  scrollTargets,
  onScrollTargetChange,
  children,
}: TucMascotProviderProps) {
  const [restingTargetId, setRestingTargetId] = useState(activeTargetId);
  const [rigMode, setRigMode] = useState<TucRigMode>("perched");
  const [idleBehavior, setIdleBehavior] = useState<TucIdleBehavior>("calm");
  const [lookOffset, setLookOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isHovered, setIsHoveredState] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [chirpIndex, setChirpIndex] = useState<number | null>(null);
  const [flightCoords, setFlightCoords] = useState<FlightCoords | null>(null);
  const [windWisps, setWindWisps] = useState<WindWisp[]>([]);

  const registryRef = useRef<Map<string, Set<HTMLElement>>>(new Map());
  const activeButtonRef = useRef<HTMLButtonElement | null>(null);
  const restingTargetRef = useRef<string>(activeTargetId);
  const flightCoordsRef = useRef<FlightCoords | null>(null);
  const rigModeRef = useRef<TucRigMode>("perched");
  const animFrameRef = useRef<number | null>(null);
  const takeoffTimerRef = useRef<number | null>(null);
  const landTimerRef = useRef<number | null>(null);
  const idleStartTimerRef = useRef<number | null>(null);
  const idleResetTimerRef = useRef<number | null>(null);
  const lastBehaviorRef = useRef<TucIdleBehavior>("calm");
  const clickToggleRef = useRef(0);
  const wispIdRef = useRef(0);

  const updateRestingTarget = useCallback((nextId: string) => {
    restingTargetRef.current = nextId;
    setRestingTargetId(nextId);
  }, []);

  const updateFlightCoords = useCallback((next: FlightCoords | null) => {
    flightCoordsRef.current = next;
    setFlightCoords(next);
  }, []);

  useEffect(() => {
    rigModeRef.current = rigMode;
  }, [rigMode]);

  useEffect(() => {
    setChirpIndex(null);
  }, [activeTargetId]);

  const registerPerch = useCallback(
    (targetId: string, el: HTMLElement | null) => {
      const map = registryRef.current;
      if (!el) return;
      let set = map.get(targetId);
      if (!set) {
        set = new Set();
        map.set(targetId, set);
      }
      set.add(el);
    },
    []
  );

  const findVisibleAnchorCenterBottom = useCallback((targetId: string) => {
    const candidates = registryRef.current.get(targetId);
    if (!candidates) return null;

    // Remove referências desconectadas do DOM
    for (const el of Array.from(candidates)) {
      if (!el.isConnected) {
        candidates.delete(el);
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return {
          x: rect.left + rect.width / 2,
          y: rect.bottom,
          rect,
        };
      }
    }
    return null;
  }, []);

  const setActiveButtonEl = useCallback((el: HTMLButtonElement | null) => {
    activeButtonRef.current = el;
  }, []);

  // Agendador orgânico quando pousado (alterna entre olhar, coçar bico, alongar asas e piar)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (rigMode !== "perched" || prefersReducedMotion) return;

    const scheduleNext = () => {
      const waitMs = 3800 + Math.floor(Math.random() * 2400);
      idleStartTimerRef.current = window.setTimeout(() => {
        if (rigModeRef.current !== "perched") return;

        const candidates = IDLE_BEHAVIOR_POOL.filter(
          (item) => item.behavior !== lastBehaviorRef.current
        );
        const picked =
          candidates[Math.floor(Math.random() * candidates.length)] ??
          IDLE_BEHAVIOR_POOL[0];

        lastBehaviorRef.current = picked.behavior;
        setIdleBehavior(picked.behavior);

        idleResetTimerRef.current = window.setTimeout(() => {
          setIdleBehavior("calm");
          scheduleNext();
        }, picked.durationMs);
      }, waitMs);
    };

    scheduleNext();

    return () => {
      if (idleStartTimerRef.current) window.clearTimeout(idleStartTimerRef.current);
      if (idleResetTimerRef.current) window.clearTimeout(idleResetTimerRef.current);
    };
  }, [rigMode]);

  // Olhar sutil acompanhando o ponteiro do usuário
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let rafLock = false;
    const onMouseMove = (e: MouseEvent) => {
      if (rafLock || rigModeRef.current !== "perched") return;
      rafLock = true;
      requestAnimationFrame(() => {
        rafLock = false;
        const btn = activeButtonRef.current;
        if (!btn) return;
        const rect = btn.getBoundingClientRect();
        if (rect.width <= 0) return;
        const dx = clamp((e.clientX - (rect.left + rect.width * 0.5)) / 300, -1, 1);
        const dy = clamp((e.clientY - (rect.top + rect.height * 0.35)) / 240, -1, 1);
        setLookOffset({ x: dx, y: dy });
      });
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  // Observador de rolagem para voar entre seções (ranking, calendário, PDF)
  useEffect(() => {
    if (!scrollTargets?.length || !onScrollTargetChange) return;

    let rafLock = false;
    const evaluateScroll = () => {
      rafLock = false;
      const vh = window.innerHeight || 800;
      const focusLine = vh * 0.4;

      let chosen: string | null = null;
      let bestDist = Infinity;

      for (const id of scrollTargets) {
        const el = document.querySelector<HTMLElement>(
          `[data-tuc-section="${id}"]`
        );
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 120 && rect.top < vh * 0.62) {
          const dist = Math.abs(rect.top - focusLine);
          if (dist < bestDist) {
            bestDist = dist;
            chosen = id;
          }
        }
      }

      onScrollTargetChange(chosen);
    };

    const handleScroll = () => {
      if (!rafLock) {
        rafLock = true;
        window.requestAnimationFrame(evaluateScroll);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrollTargets, onScrollTargetChange]);

  // Transição FLIP em fluxo real: mantém o Tuc no poleiro de origem durante o impulso
  // e só move restingTargetId ao iniciar o voo (ou redireciona suavemente em pleno ar)
  useEffect(() => {
    const cancelAllMotion = () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      if (takeoffTimerRef.current) {
        window.clearTimeout(takeoffTimerRef.current);
        takeoffTimerRef.current = null;
      }
      if (landTimerRef.current) {
        window.clearTimeout(landTimerRef.current);
        landTimerRef.current = null;
      }
    };

    const startFlightFrom = (
      startX: number,
      startY: number,
      destId: string,
      initialEndAnchor: { x: number; y: number },
      isMidAirRedirect = false
    ) => {
      const initDx = initialEndAnchor.x - startX;
      const initDist = Math.hypot(initDx, initialEndAnchor.y - startY);
      const isMobile = typeof window !== "undefined" && window.innerWidth < 640;
      const sizePx = isMobile ? 64 : 74;

      // Voo sereno, natural e fluido (1.25s–1.65s normal; ágil se redirecionado no ar)
      const duration = isMidAirRedirect
        ? Math.min(1350, Math.max(680, Math.round(580 + initDist * 0.45)))
        : Math.min(1650, Math.max(1250, Math.round(1050 + initDist * 0.45)));

      // Atualiza poleiro lógico e camada fixa sincronizadamente no mesmo quadro
      updateRestingTarget(destId);
      updateFlightCoords({
        x: startX,
        y: startY,
        tiltDeg: 0,
        facingLeft: initDx < -18,
        flightProgress: 0,
        sizePx,
      });
      setRigMode("flying");

      const startTime = performance.now();
      let lastWispTime = 0;

      const step = (now: number) => {
        const rawT = Math.min(1, (now - startTime) / duration);
        const u = easeInOutCubic(rawT);

        // Lê destino AO VIVO a cada frame para manter pouso exato mesmo em scroll/resize
        const liveEnd = findVisibleAnchorCenterBottom(destId) ?? initialEndAnchor;
        const endX = liveEnd.x;
        const endY = liveEnd.y;
        const dx = endX - startX;
        const dist = Math.hypot(dx, endY - startY);
        const midY = Math.min(startY, endY) - Math.min(148, 64 + dist * 0.18);

        // Leve ondulação orgânica ao longo do voo
        const waveLift =
          Math.sin(rawT * Math.PI * 3) * 5 * Math.sin(rawT * Math.PI);
        const curX = startX + dx * u;
        const curY =
          (1 - u) * (1 - u) * startY +
          2 * (1 - u) * u * midY +
          u * u * endY +
          waveLift;

        const verticalSlope =
          2 * (1 - u) * (midY - startY) + 2 * u * (endY - midY);
        const rawTilt = clamp(verticalSlope * 0.028, -11, 11);
        const facingLeft = dx < -18;
        const frameMobile =
          typeof window !== "undefined" && window.innerWidth < 640;

        updateFlightCoords({
          x: curX,
          y: curY,
          tiltDeg: facingLeft ? -rawTilt : rawTilt,
          facingLeft,
          flightProgress: rawT,
          sizePx: frameMobile ? 64 : 74,
        });

        if (now - lastWispTime > 165 && rawT < 0.88) {
          lastWispTime = now;
          wispIdRef.current += 1;
          const id = wispIdRef.current;
          setWindWisps((prev) => [
            ...prev.slice(-2),
            { id, x: curX + (facingLeft ? 18 : -24), y: curY - 30 },
          ]);
        }

        if (rawT < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
          updateFlightCoords(null);
          setWindWisps([]);
          setRigMode("landing");

          landTimerRef.current = window.setTimeout(() => {
            landTimerRef.current = null;
            setRigMode("perched");
            setIdleBehavior("chirp");
            if (idleResetTimerRef.current) {
              window.clearTimeout(idleResetTimerRef.current);
            }
            idleResetTimerRef.current = window.setTimeout(() => {
              setIdleBehavior("calm");
            }, 1350);
          }, 420);
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    };

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const currentFlight = flightCoordsRef.current;
    const destAnchor = findVisibleAnchorCenterBottom(activeTargetId);

    if (prefersReducedMotion || !destAnchor) {
      cancelAllMotion();
      updateFlightCoords(null);
      setWindWisps([]);
      updateRestingTarget(activeTargetId);
      setRigMode("perched");
      return;
    }

    // Caso 1: Já está no ar — redireciona da coordenada exata atual sem voltar ao início
    if (currentFlight !== null) {
      cancelAllMotion();
      startFlightFrom(
        currentFlight.x,
        currentFlight.y,
        activeTargetId,
        destAnchor,
        true
      );
      return cancelAllMotion;
    }

    // Caso 2: Pousado (ou em preparo de impulso no poleiro de origem)
    const originId = restingTargetRef.current;
    if (originId === activeTargetId) {
      cancelAllMotion();
      updateRestingTarget(activeTargetId);
      setRigMode("perched");
      return;
    }

    const startAnchor = findVisibleAnchorCenterBottom(originId);
    if (!startAnchor) {
      cancelAllMotion();
      updateFlightCoords(null);
      setWindWisps([]);
      updateRestingTarget(activeTargetId);
      setRigMode("perched");
      return;
    }

    const initialDist = Math.hypot(
      destAnchor.x - startAnchor.x,
      destAnchor.y - startAnchor.y
    );

    // Ex.: Mobile mantendo o Tuc na mesma posição visual à esquerda entre passos do questionário
    if (initialDist < 10) {
      cancelAllMotion();
      updateFlightCoords(null);
      setWindWisps([]);
      updateRestingTarget(activeTargetId);
      setRigMode("perched");
      setIdleBehavior("chirp");
      if (idleResetTimerRef.current) {
        window.clearTimeout(idleResetTimerRef.current);
      }
      idleResetTimerRef.current = window.setTimeout(() => {
        setIdleBehavior("calm");
      }, 950);
      return;
    }

    cancelAllMotion();
    setIdleBehavior("calm");
    // IMPORTANTE: Mantém restingTargetId na origem durante o takeoff — ZERO teleporte!
    setRigMode("takeoff");

    takeoffTimerRef.current = window.setTimeout(() => {
      takeoffTimerRef.current = null;
      const liveOrigin = findVisibleAnchorCenterBottom(originId) ?? startAnchor;
      const liveDest =
        findVisibleAnchorCenterBottom(activeTargetId) ?? destAnchor;
      startFlightFrom(liveOrigin.x, liveOrigin.y, activeTargetId, liveDest, false);
    }, 220);

    return cancelAllMotion;
  }, [
    activeTargetId,
    findVisibleAnchorCenterBottom,
    updateFlightCoords,
    updateRestingTarget,
  ]);

  const handleTucClick = useCallback(() => {
    if (!bubbleOpen) {
      setBubbleOpen(true);
      setChirpIndex(null);
    } else {
      setChirpIndex((prev) => (prev === null ? 0 : prev + 1));
    }

    if (rigModeRef.current === "perched") {
      if (idleResetTimerRef.current) window.clearTimeout(idleResetTimerRef.current);
      clickToggleRef.current += 1;
      const pool: Array<Exclude<TucIdleBehavior, "calm">> = [
        "chirp",
        "wing_warmup",
        "scratch_beak",
      ];
      const nextAct = pool[clickToggleRef.current % pool.length];
      lastBehaviorRef.current = nextAct;
      setIdleBehavior(nextAct);
      idleResetTimerRef.current = window.setTimeout(
        () => setIdleBehavior("calm"),
        nextAct === "chirp" ? 1400 : 2300
      );
    }
  }, [bubbleOpen]);

  const setIsHovered = useCallback((hovered: boolean) => {
    setIsHoveredState(hovered);
    if (hovered && rigModeRef.current === "perched") {
      setIdleBehavior((prev) => (prev === "calm" ? "look_at_user" : prev));
    } else if (!hovered) {
      setIdleBehavior((prev) => (prev === "look_at_user" ? "calm" : prev));
    }
  }, []);

  const displayedSpeech =
    chirpIndex !== null
      ? TUC_PLAYFUL_CHIRPS[chirpIndex % TUC_PLAYFUL_CHIRPS.length]
      : message;

  const isFlying = rigMode === "flying" && flightCoords !== null;

  const ctxValue = useMemo<TucMascotContextValue>(
    () => ({
      activeTargetId,
      restingTargetId,
      rigMode,
      idleBehavior,
      lookOffset,
      isHovered,
      isFlying,
      bubbleOpen,
      displayedSpeech,
      registerPerch,
      setActiveButtonEl,
      handleTucClick,
      setIsHovered,
      setBubbleOpen,
    }),
    [
      activeTargetId,
      restingTargetId,
      rigMode,
      idleBehavior,
      lookOffset,
      isHovered,
      isFlying,
      bubbleOpen,
      displayedSpeech,
      registerPerch,
      setActiveButtonEl,
      handleTucClick,
      setIsHovered,
    ]
  );

  return (
    <TucMascotContext.Provider value={ctxValue}>
      {children}

      {/* Camada temporária FLIP apenas durante os ~700ms de voo real entre âncoras */}
      {isFlying && flightCoords && (
        <div
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          aria-hidden="true"
        >
          {windWisps.map((wisp) => (
            <span
              key={wisp.id}
              className="tuc-wind-wisp pointer-events-none fixed h-0.5 w-5 rounded-full bg-gradient-to-r from-tt-mango/80 to-transparent"
              style={{ left: `${wisp.x}px`, top: `${wisp.y}px` }}
            />
          ))}
          <div
            style={{
              position: "fixed",
              left: `${flightCoords.x - flightCoords.sizePx / 2}px`,
              top: `${flightCoords.y - flightCoords.sizePx}px`,
              width: `${flightCoords.sizePx}px`,
              height: `${flightCoords.sizePx}px`,
              transform: `rotate(${flightCoords.tiltDeg.toFixed(1)}deg) scaleX(${
                flightCoords.facingLeft ? -1 : 1
              })`,
              transformOrigin: "center bottom",
            }}
          >
            <TucAnimatedRig
              mode="flying"
              idleBehavior="calm"
              lookOffset={{ x: 0, y: 0 }}
              flightProgress={flightCoords.flightProgress}
              sizePx={flightCoords.sizePx}
            />
          </div>
        </div>
      )}
    </TucMascotContext.Provider>
  );
}

function useTucMascot() {
  const ctx = useContext(TucMascotContext);
  if (!ctx) {
    throw new Error("useTucMascot deve ser usado dentro de TucMascotProvider.");
  }
  return ctx;
}

export function useTucMascotStatus() {
  const { activeTargetId, restingTargetId, rigMode, isFlying } = useTucMascot();
  return { activeTargetId, restingTargetId, rigMode, isFlying };
}

function TucSpeechBubbleCard({
  speech,
  onClose,
  visible,
  align = "left",
}: {
  speech: TucSpeechContent;
  onClose: () => void;
  visible: boolean;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`min-w-0 max-w-full transition-opacity duration-200 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      } ${align === "right" ? "sm:ml-auto" : ""}`}
    >
      <div className="flex items-start gap-2 rounded-2xl border tt-border-toucan bg-tt-surface/98 px-3 py-2 text-left text-tt-primary shadow-sm">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold tracking-wide text-tt-toucan-deep uppercase">
            {speech.badge}
          </p>
          <p className="mt-0.5 text-[11px] leading-snug font-semibold text-tt-primary/90 sm:text-xs">
            {speech.text}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Minimizar mensagem do Tuc"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-tt-primary/70 transition-colors hover:bg-tt-bg hover:text-tt-primary"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export interface TucInlinePerchSlotProps {
  perchId: string;
  sizePx?: number;
  overrideIdleBehavior?: TucIdleBehavior | null;
  replayKey?: number;
  onClickOverride?: () => void;
  expressiveGaze?: boolean;
  lookOffsetOverride?: { x: number; y: number } | null;
  nestMode?: boolean;
  frontTurn?: number;
  className?: string;
}

function TucAnchorButton({
  perchId,
  sizePx,
  overrideIdleBehavior = null,
  replayKey = 0,
  onClickOverride,
  expressiveGaze = false,
  lookOffsetOverride = null,
  nestMode = false,
  frontTurn = 0,
  className = "",
}: TucInlinePerchSlotProps & { sizePx: number }) {
  const {
    restingTargetId,
    rigMode,
    idleBehavior,
    lookOffset,
    isHovered,
    isFlying,
    displayedSpeech,
    bubbleOpen,
    registerPerch,
    setActiveButtonEl,
    handleTucClick,
    setIsHovered,
  } = useTucMascot();

  const isHere = restingTargetId === perchId;
  const showRestingSprite = isHere && !isFlying;
  const effectiveBehavior =
    overrideIdleBehavior && rigMode === "perched"
      ? overrideIdleBehavior
      : idleBehavior;

  const handleClick = () => {
    if (onClickOverride) {
      onClickOverride();
      return;
    }
    handleTucClick();
  };

  return (
    <div
      ref={(el) => registerPerch(perchId, el)}
      data-tuc-perch={perchId}
      style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
      className={`flex shrink-0 items-end justify-center ${
        showRestingSprite ? "" : "pointer-events-none"
      } ${className}`.trim()}
    >
      {showRestingSprite && (
        <button
          ref={setActiveButtonEl}
          type="button"
          onClick={handleClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          title={bubbleOpen ? "Conversar com o Tuc" : "Abrir dica do Tuc"}
          aria-label={`Mascote Tuc: ${displayedSpeech.text}`}
          className="cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tt-toucan"
        >
          <TucAnimatedRig
            mode={rigMode === "flying" ? "perched" : rigMode}
            idleBehavior={effectiveBehavior}
            lookOffset={lookOffsetOverride ?? lookOffset}
            expressiveGaze={expressiveGaze}
            nestMode={nestMode}
            frontTurn={frontTurn}
            isHovered={isHovered}
            sizePx={sizePx}
            replayKey={replayKey}
          />
        </button>
      )}
    </div>
  );
}

/**
 * Slot embutível para hospedar o poleiro real do Tuc junto à Tuca e filhotes.
 */
export function TucInlinePerchSlot({
  perchId,
  sizePx = 56,
  overrideIdleBehavior = null,
  replayKey = 0,
  onClickOverride,
  expressiveGaze = false,
  lookOffsetOverride = null,
  nestMode = false,
  frontTurn = 0,
  className = "",
}: TucInlinePerchSlotProps) {
  return (
    <TucAnchorButton
      perchId={perchId}
      sizePx={sizePx}
      overrideIdleBehavior={overrideIdleBehavior}
      replayKey={replayKey}
      onClickOverride={onClickOverride}
      expressiveGaze={expressiveGaze}
      lookOffsetOverride={lookOffsetOverride}
      nestMode={nestMode}
      frontTurn={frontTurn}
      className={className}
    />
  );
}

/**
 * Barra de pouso em fluxo normal logo acima do questionário de 4 passos da Home.
 * Garante 0 sobreposição de texto, 4 âncoras sempre montadas no grid e alinhamento automático no resize.
 */
export function TucWizardPerchBar({ activeStep }: { activeStep: 1 | 2 | 3 | 4 }) {
  const {
    activeTargetId,
    restingTargetId,
    rigMode,
    isFlying,
    bubbleOpen,
    displayedSpeech,
    setBubbleOpen,
  } = useTucMascot();

  const isTucOnWizard = restingTargetId.startsWith("wizard-step-");
  const showBubble =
    isTucOnWizard &&
    bubbleOpen &&
    !isFlying &&
    rigMode === "perched" &&
    restingTargetId === activeTargetId;

  const mobilePerchId = isTucOnWizard
    ? restingTargetId
    : `wizard-step-${activeStep}`;

  const bubblePlacementClass =
    restingTargetId === "wizard-step-1"
      ? "col-start-2 col-span-3 justify-self-start"
      : restingTargetId === "wizard-step-2"
        ? "col-start-3 col-span-2 justify-self-start"
        : restingTargetId === "wizard-step-3"
          ? "col-start-1 col-span-2 justify-self-end"
          : "col-start-1 col-span-3 justify-self-end";

  return (
    <div className="mb-1.5 min-h-[72px] sm:mb-1 sm:min-h-[84px]">
      {/* MOBILE (< 640px): Flex fluido — nunca sobrepõe busca nem sai do lugar ao estender a tela */}
      <div className="flex items-end gap-2.5 px-1 sm:hidden">
        <TucAnchorButton perchId={mobilePerchId} sizePx={64} />
        <div className="min-w-0 flex-1 pb-1">
          {showBubble && (
            <TucSpeechBubbleCard
              speech={displayedSpeech}
              onClose={() => setBubbleOpen(false)}
              visible={showBubble}
            />
          )}
        </div>
      </div>

      {/* DESKTOP (>= 640px): Grade 4 colunas fixa com todas as 4 âncoras sempre montadas */}
      <div className="hidden sm:grid sm:min-h-[84px] sm:grid-cols-4 sm:items-end sm:gap-2 sm:px-4 sm:pr-14">
        <div className="col-start-1 row-start-1 flex justify-center">
          <TucAnchorButton perchId="wizard-step-1" sizePx={74} />
        </div>
        <div className="col-start-2 row-start-1 flex justify-center">
          <TucAnchorButton perchId="wizard-step-2" sizePx={74} />
        </div>
        <div className="col-start-3 row-start-1 flex justify-center">
          <TucAnchorButton perchId="wizard-step-3" sizePx={74} />
        </div>
        <div className="col-start-4 row-start-1 flex justify-center">
          <TucAnchorButton perchId="wizard-step-4" sizePx={74} />
        </div>

        {showBubble && (
          <div
            className={`relative z-10 row-start-1 w-full max-w-md self-end pb-2 ${bubblePlacementClass}`}
          >
            <TucSpeechBubbleCard
              speech={displayedSpeech}
              onClose={() => setBubbleOpen(false)}
              visible={showBubble}
              align={
                restingTargetId === "wizard-step-3" ||
                restingTargetId === "wizard-step-4"
                  ? "right"
                  : "left"
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Barra de pouso em fluxo normal acima de seções roláveis (Ranking, Calendário, PDF).
 */
export function TucSectionPerchBar({
  perchId,
  className = "",
}: {
  perchId: string;
  className?: string;
}) {
  const {
    activeTargetId,
    restingTargetId,
    rigMode,
    isFlying,
    bubbleOpen,
    displayedSpeech,
    setBubbleOpen,
  } = useTucMascot();

  const isHere = restingTargetId === perchId;
  const showBubble =
    isHere &&
    bubbleOpen &&
    !isFlying &&
    rigMode === "perched" &&
    restingTargetId === activeTargetId;

  return (
    <div
      className={`mb-2 flex min-h-[68px] items-end gap-3 sm:min-h-[76px] ${className}`.trim()}
    >
      <TucAnchorButton perchId={perchId} sizePx={74} />
      {showBubble && (
        <div className="min-w-0 flex-1 pb-1 sm:max-w-md">
          <TucSpeechBubbleCard
            speech={displayedSpeech}
            onClose={() => setBubbleOpen(false)}
            visible={showBubble}
          />
        </div>
      )}
    </div>
  );
}
