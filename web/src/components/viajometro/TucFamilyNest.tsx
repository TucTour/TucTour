"use client";

import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import {
  TucAnimatedRig,
  type TucIdleBehavior,
  type TucRigMode,
} from "./TucAnimatedRig";
import { TucInlinePerchSlot, useTucMascotStatus } from "./TucMascotGuide";

interface TucFamilyNestProps {
  travelersCount: number;
  cityName: string;
  onFocusNest?: () => void;
}

type ArrivingSlot = "tuca" | `chick-${number}` | "extra" | null;

interface ArrivalAnim {
  slot: Exclude<ArrivingSlot, null>;
  phase: "flying" | "landing";
  progress: number;
}

const CHICK_SIZES = [42, 41, 40, 38] as const;
const CHICK_PHASE_OFFSETS = [0.2, 1.9, 3.4, 4.9] as const;
const DEFAULT_USER_LOOK = { x: 0, y: 0.08 };
const NEST_FRONT_TURN = 0.6;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function TucFamilyNest({
  travelersCount,
  cityName,
  onFocusNest,
}: TucFamilyNestProps) {
  const { restingTargetId, isFlying } = useTucMascotStatus();
  const isTucHere = restingTargetId === "city-budget" && !isFlying;

  const nestRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef<number>(travelersCount);
  const arriveRafRef = useRef<number | null>(null);
  const landTimerRef = useRef<number | null>(null);
  const celebrateTimerRef = useRef<number | null>(null);
  const lookResetTimerRef = useRef<number | null>(null);

  const [userLook, setUserLook] = useState<{ x: number; y: number }>(
    DEFAULT_USER_LOOK
  );
  const [arrival, setArrival] = useState<ArrivalAnim | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [celebrateKey, setCelebrateKey] = useState(0);

  const scheduleLookReset = () => {
    if (lookResetTimerRef.current) {
      window.clearTimeout(lookResetTimerRef.current);
    }
    lookResetTimerRef.current = window.setTimeout(() => {
      setUserLook(DEFAULT_USER_LOOK);
      lookResetTimerRef.current = null;
    }, 2500);
  };

  // Acompanhamento orgânico do olhar do visitante (cursor no desktop / toque no mobile)
  useEffect(() => {
    if (typeof window === "undefined") return;

    let pendingRaf = 0;
    let lastClientX = 0;
    let lastClientY = 0;

    const updateGaze = () => {
      pendingRaf = 0;
      const el = nestRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = clamp((lastClientX - cx) / 260, -1, 1);
      const ny = clamp((lastClientY - cy) / 200, -1, 1);
      setUserLook({ x: nx, y: ny });
    };

    const handlePointerMove = (e: PointerEvent) => {
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      if (!pendingRaf) {
        pendingRaf = window.requestAnimationFrame(updateGaze);
      }
      scheduleLookReset();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (pendingRaf) window.cancelAnimationFrame(pendingRaf);
      if (lookResetTimerRef.current) {
        window.clearTimeout(lookResetTimerRef.current);
        lookResetTimerRef.current = null;
      }
    };
  }, []);

  const handleNestPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = nestRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setUserLook({
      x: clamp((e.clientX - cx) / 220, -1, 1),
      y: clamp((e.clientY - cy) / 180, -1, 1),
    });
    scheduleLookReset();
  };

  // Orquestra voo real a 60fps + pouso amortecido + comemoração ao adicionar integrante
  useEffect(() => {
    const prev = prevCountRef.current;
    if (travelersCount === prev) return;
    prevCountRef.current = travelersCount;

    if (arriveRafRef.current) {
      window.cancelAnimationFrame(arriveRafRef.current);
      arriveRafRef.current = null;
    }
    if (landTimerRef.current) {
      window.clearTimeout(landTimerRef.current);
      landTimerRef.current = null;
    }
    if (celebrateTimerRef.current) {
      window.clearTimeout(celebrateTimerRef.current);
      celebrateTimerRef.current = null;
    }

    if (travelersCount > prev) {
      let slot: Exclude<ArrivingSlot, null> | null = null;
      if (travelersCount === 2) {
        slot = "tuca";
      } else if (travelersCount >= 3 && travelersCount <= 6) {
        slot = `chick-${travelersCount - 3}`;
      } else if (travelersCount > 6) {
        slot = "extra";
      }

      if (!slot) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      setCelebrating(false);

      if (prefersReducedMotion || slot === "extra") {
        setArrival(slot === "extra" ? { slot, phase: "landing", progress: 1 } : null);
        landTimerRef.current = window.setTimeout(() => {
          setArrival(null);
          setCelebrating(true);
          setCelebrateKey((k) => k + 1);
          celebrateTimerRef.current = window.setTimeout(() => {
            setCelebrating(false);
          }, 1850);
        }, slot === "extra" ? 260 : 40);
        return;
      }

      const targetSlot = slot;
      const startTime = performance.now();
      const flyDuration = 900;
      const landDuration = 380;

      setArrival({ slot: targetSlot, phase: "flying", progress: 0 });

      const step = (now: number) => {
        const rawP = clamp((now - startTime) / flyDuration, 0, 1);
        setArrival({ slot: targetSlot, phase: "flying", progress: rawP });

        if (rawP < 1) {
          arriveRafRef.current = window.requestAnimationFrame(step);
          return;
        }

        arriveRafRef.current = null;
        setArrival({ slot: targetSlot, phase: "landing", progress: 1 });

        landTimerRef.current = window.setTimeout(() => {
          setArrival(null);
          setCelebrating(true);
          setCelebrateKey((k) => k + 1);

          celebrateTimerRef.current = window.setTimeout(() => {
            setCelebrating(false);
          }, 1850);
        }, landDuration);
      };

      arriveRafRef.current = window.requestAnimationFrame(step);
    } else {
      setArrival(null);
      setCelebrating(false);
    }
  }, [travelersCount]);

  useEffect(() => {
    return () => {
      if (arriveRafRef.current) window.cancelAnimationFrame(arriveRafRef.current);
      if (landTimerRef.current) window.clearTimeout(landTimerRef.current);
      if (celebrateTimerRef.current) window.clearTimeout(celebrateTimerRef.current);
    };
  }, []);

  const isCoupleMode = travelersCount === 2;
  const isPairTogether =
    travelersCount >= 2 && isTucHere && !celebrating && arrival === null;

  const visibleChicks = travelersCount >= 3 ? Math.min(4, travelersCount - 2) : 0;
  const extraCount = travelersCount > 6 ? travelersCount - 6 : 0;

  // Filhotes enquadrando o casal nas laterais
  const leftChickIndices = [3, 1].filter((idx) => idx < visibleChicks);
  const rightChickIndices = [0, 2].filter((idx) => idx < visibleChicks);

  const lookFor = (facingLeft: boolean) => ({
    x: facingLeft ? -userLook.x : userLook.x,
    y: userLook.y,
  });

  const tucOverrideBehavior: TucIdleBehavior | null = celebrating
    ? "family_celebrate"
    : isPairTogether
      ? "affection"
      : null;

  const tucaMode: TucRigMode =
    arrival?.slot === "tuca"
      ? arrival.phase === "flying"
        ? "flying"
        : "landing"
      : "perched";

  const tucaBehavior: TucIdleBehavior = celebrating
    ? "family_celebrate"
    : isPairTogether
      ? "affection"
      : "look_at_user";

  const getFlightWrapperStyle = (
    slot: Exclude<ArrivingSlot, null>,
    fromLeft: boolean
  ): React.CSSProperties | undefined => {
    if (!arrival || arrival.slot !== slot || arrival.phase !== "flying") {
      return undefined;
    }
    const p = arrival.progress;
    const ease = 1 - Math.pow(1 - p, 3);
    const startX = fromLeft ? -46 : 46;
    const startY = -26;
    const tx = startX * (1 - ease);
    const ty = startY * (1 - ease) - Math.sin(p * Math.PI) * 16;
    const rot = (fromLeft ? 12 : -12) * (1 - ease);
    const scale = 0.78 + 0.22 * ease;
    const opacity = Math.min(1, p * 4.5);

    return {
      transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
      opacity: Number(opacity.toFixed(3)),
      willChange: "transform, opacity",
    };
  };

  const renderChick = (idx: number, facingLeft: boolean) => {
    const slotKey: Exclude<ArrivingSlot, null> = `chick-${idx}`;
    const isThisArriving = arrival?.slot === slotKey;
    const mode: TucRigMode = isThisArriving
      ? arrival.phase === "flying"
        ? "flying"
        : "landing"
      : "perched";
    const chickSize = CHICK_SIZES[idx] ?? 38;
    const chickIdle: TucIdleBehavior = celebrating
      ? "family_celebrate"
      : "chick_playful";

    return (
      <div
        key={slotKey}
        data-tuc-chick={idx + 1}
        style={getFlightWrapperStyle(slotKey, !facingLeft)}
        className="flex shrink-0 items-end"
      >
        <div style={facingLeft ? { transform: "scaleX(-1)" } : undefined}>
          <TucAnimatedRig
            variant="chick"
            mode={mode}
            idleBehavior={chickIdle}
            flightProgress={
              isThisArriving && arrival.phase === "flying" ? arrival.progress : 0
            }
            lookOffset={lookFor(facingLeft)}
            expressiveGaze={true}
            nestMode={true}
            frontTurn={NEST_FRONT_TURN}
            phaseOffset={CHICK_PHASE_OFFSETS[idx] ?? 0}
            replayKey={celebrateKey}
            sizePx={chickSize}
          />
        </div>
      </div>
    );
  };

  const captionText =
    travelersCount === 1
      ? isTucHere
        ? `Viajando solo · Tuc acompanha seus passos em ${cityName}`
        : "Viajando solo · toque no +, − ou role para chamar o Tuc"
      : travelersCount === 2
        ? isTucHere
          ? `Tuc e Tuca juntinhos para sua viagem a dois em ${cityName}`
          : "Tuca está esperando o Tuc aqui — toque para chamá-lo"
        : isTucHere
          ? `Família reunida (${travelersCount} pessoas) · use − ou + para ajustar`
          : `Tuca e ${visibleChicks} ${
              visibleChicks === 1 ? "filhote" : "filhotes"
            } aguardando o Tuc aqui`;

  return (
    <div
      ref={nestRef}
      onPointerDown={handleNestPointerDown}
      data-tuc-family-nest="true"
      data-travelers={travelersCount}
      data-couple-affection={isPairTogether ? "true" : "false"}
      className="relative overflow-hidden rounded-xl border tt-border-toucan bg-tt-surface/95 px-3 pt-2.5 pb-2 shadow-2xs"
    >
      <div className="relative flex min-h-[76px] items-end justify-center">
        {/* Linha sutil do galho acolhedor */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-1 left-4 h-1 rounded-full bg-gradient-to-r from-transparent via-tt-gold/45 to-transparent"
        />

        <div
          className={`relative z-10 flex items-end justify-center ${
            extraCount > 0
              ? "origin-bottom scale-[0.76] sm:scale-[0.94] lg:scale-100"
              : travelersCount >= 5
                ? "origin-bottom scale-[0.86] sm:scale-100"
                : ""
          }`}
        >
          {/* Filhotes na lateral esquerda */}
          {leftChickIndices.length > 0 && (
            <div className="mr-1.5 flex items-end -space-x-2">
              {leftChickIndices.map((idx) => renderChick(idx, false))}
            </div>
          )}

          {/* Casal centralizado lado a lado (Tuc + Tuca) com corações sobrepostos acima */}
          <div className="relative flex items-end">
            {isPairTogether && (
              <div
                aria-hidden="true"
                data-tuc-hearts="true"
                className="pointer-events-none absolute -top-1 left-1/2 z-30 flex h-7 w-7 -translate-x-1/2 items-end justify-center"
              >
                <Heart
                  className="tuc-heart-float absolute bottom-0 left-1 h-3.5 w-3.5 fill-rose-500 text-rose-500"
                  style={{ animationDelay: "0s" }}
                />
                <Heart
                  className="tuc-heart-float absolute bottom-1 right-0.5 h-3 w-3 fill-pink-400 text-pink-400"
                  style={{ animationDelay: "0.7s" }}
                />
                {isCoupleMode && (
                  <Heart
                    className="tuc-heart-float absolute bottom-2 left-2 h-2.5 w-2.5 fill-rose-400 text-rose-400"
                    style={{ animationDelay: "1.35s" }}
                  />
                )}
              </div>
            )}

            {/* Poleiro real do Tuc (recebe voo FLIP de toda a página) */}
            <div className="relative z-20 flex items-end">
              <TucInlinePerchSlot
                perchId="city-budget"
                sizePx={56}
                overrideIdleBehavior={tucOverrideBehavior}
                expressiveGaze={true}
                lookOffsetOverride={lookFor(false)}
                nestMode={true}
                frontTurn={NEST_FRONT_TURN}
                replayKey={celebrateKey}
                onClickOverride={isTucHere ? undefined : onFocusNest}
              />
            </div>

            {/* Parceira Tuca lado a lado com o Tuc */}
            {travelersCount >= 2 && (
              <button
                type="button"
                onClick={onFocusNest}
                aria-label={
                  isTucHere
                    ? "Tuca juntinho com o Tuc"
                    : "Chamar o Tuc para pousar perto da Tuca"
                }
                style={getFlightWrapperStyle("tuca", false)}
                className="relative z-10 -ml-4 flex shrink-0 cursor-pointer items-end focus-visible:outline-2 focus-visible:outline-tt-toucan"
              >
                <div style={{ transform: "scaleX(-1)" }}>
                  <TucAnimatedRig
                    variant="tuca"
                    mode={tucaMode}
                    idleBehavior={tucaBehavior}
                    flightProgress={
                      arrival?.slot === "tuca" && arrival.phase === "flying"
                        ? arrival.progress
                        : 0
                    }
                    lookOffset={lookFor(true)}
                    expressiveGaze={true}
                    nestMode={true}
                    frontTurn={NEST_FRONT_TURN}
                    replayKey={celebrateKey}
                    sizePx={55}
                  />
                </div>
              </button>
            )}
          </div>

          {/* Filhotes na lateral direita */}
          {rightChickIndices.length > 0 && (
            <div className="ml-1.5 flex items-end -space-x-2">
              {rightChickIndices.map((idx) => renderChick(idx, true))}
            </div>
          )}

          {/* Selo extra para grupos de 7 ou 8 pessoas mantendo mobile confortável */}
          {extraCount > 0 && (
            <span
              data-extra-chicks={extraCount}
              title={`+${extraCount} integrante(s) no grupo`}
              className={`ml-1.5 mb-2 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full border tt-border-toucan tt-tint-toucan px-1.5 text-[11px] font-black text-tt-toucan-deep shadow-2xs transition-transform duration-300 ${
                arrival?.slot === "extra" ? "-translate-y-2 scale-110" : ""
              }`}
            >
              +{extraCount}
            </span>
          )}
        </div>
      </div>

      <p className="mt-1 text-center text-[10px] leading-tight font-bold text-tt-primary/80">
        {captionText}
      </p>
    </div>
  );
}
