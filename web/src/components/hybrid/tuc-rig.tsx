"use client";

import { useEffect, useRef } from "react";

export type TucRigMode = "perched" | "takeoff" | "flying" | "landing";

export type TucCharacterVariant = "tuc" | "tuca" | "chick";

export type TucIdleBehavior =
  | "calm"
  | "look_at_user"
  | "scratch_beak"
  | "wing_warmup"
  | "chirp"
  | "hover_flight"
  | "happy_hop"
  | "playful_bow"
  | "proud_tail"
  | "affection"
  | "family_celebrate"
  | "chick_playful";

const PUPPET_SPRITE_BASES: Record<TucCharacterVariant, string> = {
  tuc: "/viajometro/puppet",
  tuca: "/viajometro/puppet/tuca",
  chick: "/viajometro/puppet/chick",
};

const PUPPET_SPRITE_QUERY: Record<TucCharacterVariant, string> = {
  tuc: "",
  tuca: "?v=pink2",
  chick: "",
};

const PUPPET_PART_FILES = [
  "tail.png",
  "leg-back.png",
  "leg-front.png",
  "torso.png",
  "head.png",
  "wing-folded.png",
  "wing-open-front.png",
  "wing-open-back.png",
] as const;

interface TucAnimatedRigProps {
  mode: TucRigMode;
  idleBehavior: TucIdleBehavior;
  lookOffset: { x: number; y: number };
  flightProgress?: number;
  /** Read every frame instead of `flightProgress`, so a flight does not re-render React. */
  progressRef?: { current: number };
  isHovered?: boolean;
  sizePx?: number;
  replayKey?: number;
  expressiveGaze?: boolean;
  variant?: TucCharacterVariant;
  phaseOffset?: number;
  nestMode?: boolean;
  frontTurn?: number;
}

interface RigRuntimeState {
  mode: TucRigMode;
  idleBehavior: TucIdleBehavior;
  lookOffset: { x: number; y: number };
  flightProgress: number;
  progressRef?: { current: number };
  isHovered: boolean;
  replayKey: number;
  expressiveGaze: boolean;
  variant: TucCharacterVariant;
  phaseOffset: number;
  nestMode: boolean;
  frontTurn: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Boneco articulado 2D a 60fps recortado diretamente da ilustração oficial da TucTour.
 * Suporta Tuc, Tuca e Filhote mantendo 100% de fidelidade visual e animando sem travar.
 */
export function TucAnimatedRig({
  mode,
  idleBehavior,
  lookOffset,
  flightProgress = 0,
  progressRef,
  isHovered = false,
  sizePx = 74,
  replayKey = 0,
  expressiveGaze = false,
  variant = "tuc",
  phaseOffset = 0,
  nestMode = false,
  frontTurn = 0,
}: TucAnimatedRigProps) {
  const stateRef = useRef<RigRuntimeState>({
    mode,
    idleBehavior,
    lookOffset,
    flightProgress,
    progressRef,
    isHovered,
    replayKey,
    expressiveGaze,
    variant,
    phaseOffset,
    nestMode,
    frontTurn,
  });

  // The loop reads the latest props from the ref; it is refreshed after every render.
  useEffect(() => {
    stateRef.current = {
      mode,
      idleBehavior,
      lookOffset,
      flightProgress,
      progressRef,
      isHovered,
      replayKey,
      expressiveGaze,
      variant,
      phaseOffset,
      nestMode,
      frontTurn,
    };
  });

  const spriteBase = PUPPET_SPRITE_BASES[variant];
  const spriteQuery = PUPPET_SPRITE_QUERY[variant];
  const eyeCx = variant === "chick" ? 692 : 686;
  const eyeCy = variant === "chick" ? 455 : 421;
  const eyelidColor = variant === "chick" ? "#FB923C" : "#FC7817";

  // Refs diretos para grupos SVG animados a 60fps sem re-renderizações React por quadro
  const bodyGroupRef = useRef<SVGGElement | null>(null);
  const headGroupRef = useRef<SVGGElement | null>(null);
  const tailGroupRef = useRef<SVGGElement | null>(null);
  const legBackGroupRef = useRef<SVGGElement | null>(null);
  const legFrontGroupRef = useRef<SVGGElement | null>(null);
  const wingFoldedGroupRef = useRef<SVGGElement | null>(null);
  const wingOpenFrontGroupRef = useRef<SVGGElement | null>(null);
  const wingOpenBackGroupRef = useRef<SVGGElement | null>(null);
  const pupilGroupRef = useRef<SVGGElement | null>(null);
  const eyeOpenGroupRef = useRef<SVGGElement | null>(null);
  const eyeHappyRef = useRef<SVGPathElement | null>(null);
  const eyelidRef = useRef<SVGEllipseElement | null>(null);
  const shadowRef = useRef<HTMLSpanElement | null>(null);

  // Pré-carrega os 8 PNGs alinhados da variante ao montar/trocar
  useEffect(() => {
    if (typeof window === "undefined") return;
    PUPPET_PART_FILES.forEach((file) => {
      const img = new window.Image();
      img.src = `${PUPPET_SPRITE_BASES[variant]}/${file}${PUPPET_SPRITE_QUERY[variant]}`;
    });
  }, [variant]);

  // Loop contínuo a 60fps com interpolação exponencial suave entre estados
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();
    let behaviorStart = lastTime;
    let prevBehavior = stateRef.current.idleBehavior;
    let prevReplayKey = stateRef.current.replayKey;
    let prevMode = stateRef.current.mode;
    let modeStart = lastTime;

    const initMode = stateRef.current.mode;
    const initFlying = initMode === "flying";
    const initLanding = initMode === "landing" && !stateRef.current.nestMode;
    const initOpen = initFlying || initLanding;

    // Estado contínuo interpolado
    let curBodyX = 0;
    let curBodyY = 0;
    let curBodyTilt = 0;
    let curBodyScaleY = 1;
    let curHeadTilt = 0;
    let curTailTilt = 0;
    let curWingSpread = initFlying ? 1 : initLanding ? 0.85 : 0;
    let curWingAngle = initOpen ? -12 : 0;
    let curWingScaleY = 1;
    let curBackWingAngle = initOpen ? -10 : 0;
    let curBackWingScaleY = 1;
    let curFoldFlutter = 0;
    let curScratchAmt = 0;
    let curLegBackAngle = initFlying ? 40 : 0;
    let curLegFrontFlyAngle = initFlying ? 44 : 0;
    let curPupilX = 0;
    let curPupilY = 0;

    // Controle orgânico irregular de piscadas
    let nextBlinkAt = lastTime + 2200;
    let blinkStageEnd = 0;

    const tick = (now: number) => {
      const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
      lastTime = now;
      const smooth = 1 - Math.exp(-11 * dt);
      const fastSmooth = 1 - Math.exp(-16 * dt);

      const st = stateRef.current;
      if (st.idleBehavior !== prevBehavior || st.replayKey !== prevReplayKey) {
        prevBehavior = st.idleBehavior;
        prevReplayKey = st.replayKey;
        behaviorStart = now;
      }
      if (st.mode !== prevMode) {
        prevMode = st.mode;
        modeStart = now;
      }

      const bElapsed = (now - behaviorStart) / 1000;
      const mElapsed = (now - modeStart) / 1000;
      const breathePhase = now / 1000;

      const gazeHeadTilt = st.expressiveGaze
        ? st.lookOffset.y * 10.5 - st.lookOffset.x * 2.2
        : st.lookOffset.y * 2.5;
      const gazeBodyTilt = st.expressiveGaze ? st.lookOffset.x * 3.2 : 0;
      const gazeTailTilt = st.expressiveGaze ? -st.lookOffset.x * 2.5 : 0;

      // Alvos cinemáticos baseados no modo e comportamento atual
      let targetBodyX = 0;
      let targetBodyY = Math.sin(breathePhase * 1.75) * 3.5;
      let targetBodyTilt = gazeBodyTilt;
      let targetBodyScaleY = 1 + Math.sin(breathePhase * 1.75) * 0.008;
      let targetHeadTilt =
        gazeHeadTilt + (st.isHovered ? -2.2 : 0) + Math.sin(breathePhase * 1.75 - 0.5) * 0.9;
      let targetTailTilt = gazeTailTilt + Math.sin(breathePhase * 1.75 - 0.8) * 1.8;
      let targetWingSpread = 0;
      let targetWingAngle = 0;
      let targetWingScaleY = 1;
      let targetBackWingAngle = -6;
      let targetBackWingScaleY = 0.95;
      let targetFoldFlutter = 0;
      let targetScratchAmt = 0;
      let targetLegBackAngle = 0;
      let targetLegFrontFlyAngle = 0;
      let happyEyeAmt = 0;

      if (st.mode === "takeoff") {
        const p = clamp(mElapsed / 0.22, 0, 1);
        const crouch = smoothstep(0, 0.75, p);
        targetBodyY = crouch * 18;
        targetBodyScaleY = 1 - crouch * 0.07;
        targetBodyTilt = crouch * -6;
        targetHeadTilt = crouch * -8;
        targetWingSpread = smoothstep(0.25, 1, p) * 0.85;
        targetWingAngle = -14 * crouch;
        targetTailTilt = crouch * 10;
      } else if (st.mode === "flying") {
        const fp = clamp(st.progressRef ? st.progressRef.current : st.flightProgress, 0, 1);
        targetBodyY = Math.sin(fp * Math.PI * 4) * 5;
        targetBodyTilt = 8 - smoothstep(0.75, 1, fp) * 8;
        targetWingSpread = 1;

        // Recolhe as duas patas suavemente sob o ventre e volta a estender no final para pousar
        const tuck = 1 - smoothstep(0.82, 1.0, fp);
        targetLegBackAngle = 44 * tuck;
        targetLegFrontFlyAngle = 48 * tuck;

        if (fp < 0.48) {
          // Subida: 3 batidas amplas e serenas
          const flapT = (fp / 0.48) * Math.PI * 6;
          targetWingAngle = Math.sin(flapT) * 28 - 4;
          targetWingScaleY = 0.68 + 0.34 * Math.cos(flapT);
          targetBackWingAngle = Math.sin(flapT + 0.35) * 22 - 12;
          targetBackWingScaleY = 0.74 + 0.28 * Math.cos(flapT + 0.35);
          targetTailTilt = -10 + Math.sin(flapT) * 4;
        } else if (fp < 0.78) {
          // Ápice do arco: planar sereno de asas abertas
          const glideWave = Math.sin((fp - 0.48) * 8) * 2.5;
          targetWingAngle = -10 + glideWave;
          targetWingScaleY = 0.96;
          targetBackWingAngle = -16 + glideWave * 0.7;
          targetBackWingScaleY = 0.94;
          targetTailTilt = -12;
        } else {
          // Descida: 1.5 batidas leves de frenagem abrindo as asas
          const brakeT = ((fp - 0.78) / 0.22) * Math.PI * 3;
          targetWingAngle = -14 + Math.sin(brakeT) * 18;
          targetWingScaleY = 0.8 + 0.22 * Math.cos(brakeT);
          targetBackWingAngle = -18 + Math.sin(brakeT) * 14;
          targetBackWingScaleY = 0.84 + 0.18 * Math.cos(brakeT);
          targetTailTilt = -4;
        }
        targetHeadTilt = -5;
      } else if (st.mode === "landing") {
        const p = clamp(mElapsed / 0.42, 0, 1);
        // Mola amortecida no pouso
        const impact = Math.sin(p * Math.PI * 2.2) * Math.exp(-p * 3.8);
        targetBodyY = Math.sin(p * Math.PI) * 12;
        targetBodyScaleY = 1 - Math.sin(p * Math.PI) * 0.06;
        targetTailTilt = impact * 16;
        if (st.nestMode) {
          targetWingSpread = 0;
          targetFoldFlutter = -8 * (1 - smoothstep(0.0, 0.7, p));
        } else {
          targetWingSpread = Math.max(0, 1 - smoothstep(0.0, 0.72, p));
          targetWingAngle = -12 * targetWingSpread;
        }
        targetHeadTilt = impact * -6;
      } else {
        // MODO POUSADO: comportamentos orgânicos contínuos (4 originais + 4 interativos)
        if (st.idleBehavior === "look_at_user") {
          const sway = Math.sin(bElapsed * 1.7);
          targetBodyY = Math.sin(breathePhase * 1.9) * 3.2;
          targetHeadTilt = gazeHeadTilt * 1.12 + sway * 2.2;
          targetBodyTilt = gazeBodyTilt * 1.1;
          targetTailTilt = gazeTailTilt + Math.sin(bElapsed * 1.4) * 2.6;
        } else if (st.idleBehavior === "scratch_beak") {
          // Sobe suave (0..0.45s), esfrega 4 vezes contínuas (0.45..1.85s), desce suave (1.85..2.35s)
          const up = smoothstep(0.04, 0.48, bElapsed);
          const down = 1 - smoothstep(1.85, 2.35, bElapsed);
          targetScratchAmt = Math.min(up, down);
          const scrub = Math.sin((bElapsed - 0.45) * Math.PI * 5.2);
          targetHeadTilt =
            targetScratchAmt * (-14 + scrub * 2.2) +
            (1 - targetScratchAmt) * gazeHeadTilt;
          targetBodyY = targetScratchAmt * 3;
          happyEyeAmt = targetScratchAmt > 0.65 ? 1 : 0;
        } else if (st.idleBehavior === "wing_warmup") {
          // Desdobra as asas suavemente (0..0.4s), 2 alongamentos elásticos amplos (0.4..2.0s), recolhe (2.0..2.5s)
          const openEnv = Math.min(
            smoothstep(0.05, 0.42, bElapsed),
            1 - smoothstep(1.95, 2.45, bElapsed)
          );
          targetWingSpread = openEnv;
          const stretch = Math.sin((bElapsed - 0.35) * Math.PI * 1.9);
          targetWingAngle = -10 + stretch * 20;
          targetWingScaleY = 0.86 + Math.cos((bElapsed - 0.35) * Math.PI * 1.9) * 0.14;
          targetBackWingAngle = -16 + stretch * 15;
          targetBackWingScaleY = 0.88 + Math.cos((bElapsed - 0.35) * Math.PI * 1.9) * 0.12;
          targetBodyY = -8 * openEnv + stretch * -4 * openEnv;
          targetHeadTilt = -5 * openEnv + gazeHeadTilt * (1 - openEnv * 0.5);
          targetTailTilt = 6 * openEnv + gazeTailTilt;
        } else if (st.idleBehavior === "chirp") {
          const chirpEnv = Math.sin(clamp(bElapsed / 1.4, 0, 1) * Math.PI);
          const bounce = Math.abs(Math.sin(bElapsed * Math.PI * 2.8));
          targetHeadTilt = -9 * chirpEnv * (0.4 + 0.6 * bounce) + gazeHeadTilt * 0.6;
          targetBodyY = -5 * bounce * chirpEnv;
          targetTailTilt = 7 * bounce * chirpEnv + gazeTailTilt;
        } else if (st.idleBehavior === "hover_flight") {
          // Voo no lugar (~2.9s): impulso (0..0.24s) -> paira batendo asas (0.24..2.35s) -> pouso macio (2.35..2.9s)
          if (bElapsed < 0.24) {
            const crouch = smoothstep(0, 0.24, bElapsed);
            targetBodyY = crouch * 16;
            targetBodyScaleY = 1 - crouch * 0.08;
            targetBodyTilt = crouch * -5;
            targetHeadTilt = crouch * -7;
            targetWingSpread = smoothstep(0.08, 0.24, bElapsed) * 0.8;
            targetWingAngle = -12 * crouch;
            targetTailTilt = crouch * 8;
          } else if (bElapsed < 2.35) {
            const liftEnv =
              smoothstep(0.24, 0.55, bElapsed) *
              (1 - smoothstep(2.0, 2.35, bElapsed));
            const flap = (bElapsed - 0.24) * 11.5;
            targetBodyY = -84 * liftEnv + Math.sin(bElapsed * 9.5) * 10 * liftEnv;
            targetWingSpread = 1;
            targetWingAngle = Math.sin(flap) * 30 - 6;
            targetWingScaleY = 0.68 + 0.34 * Math.cos(flap);
            targetBackWingAngle = Math.sin(flap + 0.35) * 24 - 12;
            targetBackWingScaleY = 0.74 + 0.28 * Math.cos(flap + 0.35);
            targetLegBackAngle = 42 * liftEnv;
            targetLegFrontFlyAngle = 46 * liftEnv;
            targetBodyTilt = 7 * liftEnv + gazeBodyTilt * 0.6;
            targetTailTilt = (-10 + Math.sin(flap) * 5) * liftEnv;
            targetHeadTilt = -4 * liftEnv + gazeHeadTilt * 0.55;
          } else if (bElapsed < 2.95) {
            const lp = clamp((bElapsed - 2.35) / 0.6, 0, 1);
            const impact = Math.sin(lp * Math.PI * 2.2) * Math.exp(-lp * 3.8);
            targetBodyY = Math.sin(lp * Math.PI) * 12;
            targetBodyScaleY = 1 - Math.sin(lp * Math.PI) * 0.06;
            targetWingSpread = Math.max(0, 1 - smoothstep(0, 0.68, lp));
            targetWingAngle = -12 * targetWingSpread;
            targetTailTilt = impact * 14 + gazeTailTilt;
            targetHeadTilt = impact * -5 + gazeHeadTilt;
          }
        } else if (st.idleBehavior === "happy_hop") {
          // 3 pulinhos rítmicos alegres (~2.1s)
          if (bElapsed < 1.95) {
            const hopPhase = (bElapsed % 0.65) / 0.65;
            if (hopPhase < 0.22) {
              const sq = Math.sin((hopPhase / 0.22) * Math.PI);
              targetBodyY = sq * 10;
              targetBodyScaleY = 1 - 0.08 * sq;
            } else if (hopPhase < 0.82) {
              const arc = Math.sin(((hopPhase - 0.22) / 0.6) * Math.PI);
              targetBodyY = -46 * arc;
              targetBodyScaleY = 1 + 0.05 * arc;
              targetWingSpread = 0.62 * arc;
              targetWingAngle = -18 * arc;
              targetBackWingAngle = -20 * arc;
              targetTailTilt = -10 * arc + gazeTailTilt;
              targetHeadTilt = -8 * arc + gazeHeadTilt * 0.5;
              happyEyeAmt = arc > 0.35 ? 1 : 0;
            } else {
              const landSq = Math.sin(((hopPhase - 0.82) / 0.18) * Math.PI);
              targetBodyY = landSq * 6;
              targetBodyScaleY = 1 - 0.04 * landSq;
            }
          }
        } else if (st.idleBehavior === "playful_bow") {
          // Reverência amigável abrindo levemente as asas (~2.3s)
          const bowEnv =
            smoothstep(0.05, 0.55, bElapsed) *
            (1 - smoothstep(1.65, 2.25, bElapsed));
          targetBodyTilt = 16 * bowEnv + gazeBodyTilt * 0.4;
          targetHeadTilt = 12 * bowEnv + gazeHeadTilt * 0.4;
          targetWingSpread = 0.55 * bowEnv;
          targetWingAngle = -14 * bowEnv;
          targetBackWingAngle = -18 * bowEnv;
          targetTailTilt = -18 * bowEnv;
          targetBodyY = 8 * bowEnv;
          happyEyeAmt = bowEnv > 0.55 ? 1 : 0;
        } else if (st.idleBehavior === "proud_tail") {
          // Dança tropical rítmica na cauda, corpo e asas (~2.5s)
          const danceEnv =
            smoothstep(0.05, 0.35, bElapsed) *
            (1 - smoothstep(2.05, 2.5, bElapsed));
          targetBodyTilt = Math.sin(bElapsed * 7.5) * 9 * danceEnv + gazeBodyTilt * 0.4;
          targetBodyY = -Math.abs(Math.sin(bElapsed * 7.5)) * 14 * danceEnv;
          targetTailTilt = Math.sin(bElapsed * 15) * 16 * danceEnv;
          targetHeadTilt = Math.cos(bElapsed * 7.5) * 10 * danceEnv + gazeHeadTilt * 0.5;
          targetWingSpread = 0.42 * danceEnv;
          targetWingAngle = (-10 + Math.sin(bElapsed * 15) * 12) * danceEnv;
          targetBackWingAngle = (-14 + Math.sin(bElapsed * 15) * 10) * danceEnv;
          happyEyeAmt =
            Math.abs(Math.sin(bElapsed * 7.5)) > 0.72 && danceEnv > 0.5 ? 1 : 0;
        } else if (st.idleBehavior === "affection") {
          // Carinho sincronizado Tuc + Tuca: desliza suavemente ao encontro do par e encosta o bico
          const t = now / 1000;
          const rawSin = Math.sin((t / 4.4) * Math.PI * 2);
          const cuddle = rawSin > 0 ? Math.pow(rawSin, 1.45) : 0;

          targetBodyX = (st.nestMode ? 16 : 58) * cuddle;
          targetBodyY =
            Math.sin(breathePhase * 2.1) * 3 - Math.sin(cuddle * Math.PI) * 6;
          targetBodyTilt = 9.5 * cuddle + gazeBodyTilt * (1 - cuddle);
          targetHeadTilt =
            11.5 * cuddle +
            Math.sin(t * 5.2) * 2.2 * cuddle +
            gazeHeadTilt * (1 - cuddle);
          targetTailTilt =
            -9 * cuddle +
            Math.sin(t * 6.4) * 4.5 * cuddle +
            gazeTailTilt * (1 - cuddle);
          targetWingSpread = 0.28 * cuddle;
          targetWingAngle = -11 * cuddle + Math.sin(t * 6.4) * 3 * cuddle;
          targetFoldFlutter = -4 * cuddle + Math.sin(t * 6.4) * 1.5 * cuddle;
          happyEyeAmt = cuddle > 0.44 ? 1 : 0;
        } else if (st.idleBehavior === "family_celebrate") {
          // Comemoração C1-contínua (sem cortes rígidos) na chegada de um integrante (~1.85s)
          const t = bElapsed + st.phaseOffset * 0.16;
          const env =
            smoothstep(0.0, 0.22, bElapsed) *
            (1 - smoothstep(1.3, 1.85, bElapsed));
          const wave = Math.sin(t * Math.PI * 2.5);
          const lift = Math.max(0, wave);
          const cushion = Math.max(0, -wave);

          targetBodyY =
            (-30 * lift + 7 * cushion) * env +
            Math.sin(breathePhase * 1.9) * 2.5 * (1 - env);
          targetBodyScaleY = 1 + (0.045 * lift - 0.055 * cushion) * env;
          targetWingSpread = (0.18 + 0.58 * lift) * env;
          targetWingAngle = (-8 - 18 * lift) * env;
          targetBackWingAngle = (-12 - 16 * lift) * env;
          targetFoldFlutter = (-3 - 7 * lift) * env;
          targetTailTilt =
            (-8 * lift + Math.sin(t * 10) * 6) * env + gazeTailTilt * (1 - env);
          targetHeadTilt = -6 * lift * env + gazeHeadTilt * (1 - env * 0.6);
          happyEyeAmt = env > 0.3 && lift > 0.2 ? 1 : 0;
        } else if (st.idleBehavior === "chick_playful") {
          // Movimento orgânico, leve e independente dos filhotes pousados
          const ct = breathePhase + st.phaseOffset;
          const hopGate = Math.pow(Math.max(0, Math.sin(ct * 1.48)), 6);
          const hopBounce = Math.abs(Math.sin(ct * 5.9)) * hopGate;

          targetBodyY = Math.sin(ct * 2.3) * 3.4 - hopBounce * 18;
          targetBodyScaleY =
            1 + Math.sin(ct * 2.3) * 0.012 + hopBounce * 0.04;
          targetBodyTilt = gazeBodyTilt * 0.9 + Math.sin(ct * 1.35) * 2.4;
          targetHeadTilt =
            gazeHeadTilt * 1.05 +
            Math.sin(ct * 2.1 + 0.6) * 4.2 -
            hopBounce * 5;
          targetTailTilt =
            gazeTailTilt + Math.sin(ct * 3.8) * 5.5 - hopBounce * 8;
          targetWingSpread = hopBounce * 0.42;
          targetWingAngle = -14 * hopBounce;
          targetBackWingAngle = -16 * hopBounce;
          targetFoldFlutter = -6 * hopBounce + Math.sin(ct * 3.1) * 1.2;
          happyEyeAmt = hopBounce > 0.52 ? 1 : 0;
        }
      }

      if (st.nestMode && st.mode === "perched") {
        targetWingSpread = 0;
        targetWingAngle = 0;
        targetBackWingAngle = -6;
        targetWingScaleY = 1;
        targetBackWingScaleY = 0.95;
      }

      // Interpolação suave em todos os canais
      curBodyX += (targetBodyX - curBodyX) * smooth;
      curBodyY += (targetBodyY - curBodyY) * smooth;
      curBodyTilt += (targetBodyTilt - curBodyTilt) * smooth;
      curBodyScaleY += (targetBodyScaleY - curBodyScaleY) * smooth;
      curHeadTilt += (targetHeadTilt - curHeadTilt) * smooth;
      curTailTilt += (targetTailTilt - curTailTilt) * smooth;
      curWingSpread += (targetWingSpread - curWingSpread) * smooth;
      curWingAngle += (targetWingAngle - curWingAngle) * fastSmooth;
      curWingScaleY += (targetWingScaleY - curWingScaleY) * fastSmooth;
      curBackWingAngle += (targetBackWingAngle - curBackWingAngle) * fastSmooth;
      curBackWingScaleY += (targetBackWingScaleY - curBackWingScaleY) * fastSmooth;
      curFoldFlutter += (targetFoldFlutter - curFoldFlutter) * smooth;
      curScratchAmt += (targetScratchAmt - curScratchAmt) * smooth;
      curLegBackAngle += (targetLegBackAngle - curLegBackAngle) * smooth;
      curLegFrontFlyAngle += (targetLegFrontFlyAngle - curLegFrontFlyAngle) * smooth;

      // Pupila acompanha suavemente o cliente (cursor no desktop / toque no mobile)
      const gazeMultX = st.expressiveGaze ? 13.5 : 11;
      const gazeMultY = st.expressiveGaze ? 10.5 : 9;
      const rawPxTarget =
        st.mode === "flying"
          ? 5
          : clamp(st.lookOffset.x * gazeMultX, -13.5, 13.5);
      const pxTarget =
        st.nestMode && st.mode === "perched" ? rawPxTarget * 0.7 : rawPxTarget;
      const pyTarget =
        st.mode === "flying"
          ? -1.5
          : clamp(st.lookOffset.y * gazeMultY, -10.5, 10.5);
      curPupilX += (pxTarget - curPupilX) * smooth;
      curPupilY += (pyTarget - curPupilY) * smooth;

      // Piscada orgânica irregular
      let blinkScaleY = 0;
      if (now >= nextBlinkAt) {
        blinkStageEnd = now + 150;
        // Ocasionalmente faz piscada dupla natural
        nextBlinkAt = now + (Math.random() < 0.22 ? 320 : 2800 + Math.random() * 2600);
      }
      if (now < blinkStageEnd) {
        const bp = 1 - (blinkStageEnd - now) / 150;
        blinkScaleY = Math.sin(bp * Math.PI);
      }

      // Sombra de solo responde à altura real do salto/voo e aproximação horizontal
      if (shadowRef.current) {
        const lift = st.mode === "flying" ? 0.85 : clamp(-curBodyY / 72, 0, 1);
        shadowRef.current.style.transform = `translateX(calc(-50% + ${(curBodyX * 0.05).toFixed(1)}px)) scale(${(1 - lift * 0.48).toFixed(3)})`;
        shadowRef.current.style.opacity = (0.78 - lift * 0.52).toFixed(3);
      }

      // Aplica transformações SVG diretamente nos refs (0 re-renders React!)
      if (bodyGroupRef.current) {
        bodyGroupRef.current.setAttribute(
          "transform",
          `translate(${curBodyX.toFixed(2)} ${curBodyY.toFixed(2)}) rotate(${curBodyTilt.toFixed(2)} 610 780) translate(610 920) scale(1 ${curBodyScaleY.toFixed(3)}) translate(-610 -920)`
        );
      }

      if (tailGroupRef.current) {
        tailGroupRef.current.setAttribute(
          "transform",
          `rotate(${curTailTilt.toFixed(2)} 448 882)`
        );
      }

      if (legBackGroupRef.current) {
        legBackGroupRef.current.setAttribute(
          "transform",
          `rotate(${curLegBackAngle.toFixed(2)} 576 905)`
        );
      }

      if (legFrontGroupRef.current) {
        const s = curScratchAmt;
        const scrubOsc =
          s > 0.65 ? Math.sin(bElapsed * Math.PI * 5.2) * 8 * s : 0;
        const dx = 158 * s + scrubOsc;
        const dy = -320 * s - Math.abs(scrubOsc) * 0.4;
        const rot = s > 0.02 ? -84 * s + curLegFrontFlyAngle * (1 - s) : curLegFrontFlyAngle;
        legFrontGroupRef.current.setAttribute(
          "transform",
          `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${rot.toFixed(2)} 636 898)`
        );
      }

      if (headGroupRef.current) {
        const hpY = st.variant === "chick" ? 676 : 640;
        const headTotalTilt = curHeadTilt - 3 * st.frontTurn;
        headGroupRef.current.setAttribute(
          "transform",
          `rotate(${headTotalTilt.toFixed(2)} 635 ${hpY})`
        );
      }

      if (pupilGroupRef.current) {
        pupilGroupRef.current.setAttribute(
          "transform",
          `translate(${curPupilX.toFixed(2)} ${curPupilY.toFixed(2)})`
        );
      }

      if (eyeOpenGroupRef.current && eyeHappyRef.current) {
        eyeOpenGroupRef.current.style.opacity = happyEyeAmt > 0.5 ? "0" : "1";
        eyeHappyRef.current.style.opacity = happyEyeAmt > 0.5 ? "1" : "0";
      }

      if (eyelidRef.current) {
        if (happyEyeAmt > 0.5 || blinkScaleY < 0.02) {
          eyelidRef.current.style.opacity = "0";
        } else {
          const ex = st.variant === "chick" ? 692 : 686;
          const ey = st.variant === "chick" ? 455 : 421;
          eyelidRef.current.style.opacity = "1";
          eyelidRef.current.setAttribute(
            "transform",
            `translate(${ex} ${ey}) scale(1 ${blinkScaleY.toFixed(3)}) translate(${-ex} ${-ey})`
          );
        }
      }

      // Cross-fade limpo no mesmo ombro (595, 625): no ninho troca limpa sem asas fantasmas
      const showOpenInNest = curWingSpread >= 0.55;
      const foldedOpacity = st.nestMode
        ? showOpenInNest
          ? 0
          : 1
        : clamp(1 - curWingSpread * 1.65, 0, 1);
      const openOpacity = st.nestMode
        ? showOpenInNest
          ? 1
          : 0
        : clamp((curWingSpread - 0.12) * 1.45, 0, 1);

      if (wingFoldedGroupRef.current) {
        wingFoldedGroupRef.current.style.opacity = foldedOpacity.toFixed(3);
        const foldLift = -14 * curWingSpread + curFoldFlutter;
        wingFoldedGroupRef.current.setAttribute(
          "transform",
          `rotate(${foldLift.toFixed(2)} 595 625)`
        );
      }

      if (wingOpenFrontGroupRef.current) {
        wingOpenFrontGroupRef.current.style.opacity = openOpacity.toFixed(3);
        wingOpenFrontGroupRef.current.setAttribute(
          "transform",
          `rotate(${curWingAngle.toFixed(2)} 595 625) translate(595 625) scale(1 ${curWingScaleY.toFixed(3)}) translate(-595 -625)`
        );
      }

      if (wingOpenBackGroupRef.current) {
        wingOpenBackGroupRef.current.style.opacity = openOpacity.toFixed(3);
        wingOpenBackGroupRef.current.setAttribute(
          "transform",
          `rotate(${curBackWingAngle.toFixed(2)} 638 608) translate(638 608) scale(1 ${curBackWingScaleY.toFixed(3)}) translate(-638 -608)`
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      data-tuc-rig="true"
      data-tuc-variant={variant}
      data-tuc-mode={mode}
      data-tuc-behavior={idleBehavior}
      data-tuc-replay={replayKey}
      style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
      className="relative flex items-end justify-center select-none"
    >
      {/* Sombra sutil apoiada na borda */}
      <span
        ref={shadowRef}
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-mata/18 blur-[1.5px] transition-all duration-300 ${
          mode === "flying" ? "h-1 w-5 opacity-25" : "h-1.5 w-10 opacity-75"
        }`}
      />

      <svg
        width={sizePx}
        height={sizePx}
        viewBox="150 200 980 910"
        preserveAspectRatio="xMidYMax meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-full w-full overflow-visible select-none"
        aria-hidden="true"
      >
        <g
          transform={
            frontTurn > 0
              ? `translate(610 960) scale(${(1 - 0.12 * frontTurn).toFixed(3)} 1) translate(-610 -960)`
              : undefined
          }
        >
        {/* ASA DE TRÁS ABERTA */}
        <g
          ref={wingOpenBackGroupRef}
          style={{
            opacity:
              mode === "flying" || (mode === "landing" && !nestMode) ? 1 : 0,
          }}
        >
          <image
            href={`${spriteBase}/wing-open-back.png${spriteQuery}`}
            x="0"
            y="0"
            width="1280"
            height="1280"
          />
        </g>

        {/* PERNAS PLANTADAS / RECOLHIDAS NO CORPO */}
        <g ref={bodyGroupRef}>
          <g ref={tailGroupRef}>
            <image
              href={`${spriteBase}/tail.png${spriteQuery}`}
              x="0"
              y="0"
              width="1280"
              height="1280"
            />
          </g>

          <g ref={legBackGroupRef}>
            <image
              href={`${spriteBase}/leg-back.png${spriteQuery}`}
              x="0"
              y="0"
              width="1280"
              height="1280"
            />
          </g>

          {/* TRONCO LIMPO (SEM ASA) */}
          <image
            href={`${spriteBase}/torso.png${spriteQuery}`}
            x="0"
            y="0"
            width="1280"
            height="1280"
          />

          {/* CABEÇA + BICO + PAPO BRANCO + OLHO VIVO */}
          <g ref={headGroupRef}>
            <image
              href={`${spriteBase}/head.png${spriteQuery}`}
              x="0"
              y="0"
              width="1280"
              height="1280"
            />

            {/* Olho vivo acompanhando o cliente */}
            <g ref={eyeOpenGroupRef}>
              <g ref={pupilGroupRef}>
                <circle
                  cx={eyeCx}
                  cy={eyeCy}
                  r={variant === "chick" ? 23 : 20}
                  fill="#0D1141"
                />
                <circle
                  cx={eyeCx + 7}
                  cy={eyeCy - 7}
                  r={variant === "chick" ? 7.6 : 6.8}
                  fill="#FFFFFF"
                />
                <circle
                  cx={eyeCx - 7}
                  cy={eyeCy + 7}
                  r="2.8"
                  fill="#FFFFFF"
                  fillOpacity="0.72"
                />
              </g>
            </g>

            {/* Olho feliz apertadinho (carinho / alegria / coçar bico) */}
            <path
              ref={eyeHappyRef}
              d={`M${eyeCx - 18} ${eyeCy + 3}C${eyeCx - 10} ${eyeCy - 11} ${eyeCx + 10} ${eyeCy - 11} ${eyeCx + 18} ${eyeCy + 3}`}
              stroke="#0D1141"
              strokeWidth="9.5"
              strokeLinecap="round"
              style={{ opacity: 0 }}
            />

            {/* Pálpebra colorida conforme a variante para piscada natural */}
            <ellipse
              ref={eyelidRef}
              cx={eyeCx}
              cy={eyeCy}
              rx="26"
              ry="26"
              fill={eyelidColor}
              style={{ opacity: 0 }}
            />
          </g>

          {/* PATA DA FRENTE */}
          <g ref={legFrontGroupRef}>
            <image
              href={`${spriteBase}/leg-front.png${spriteQuery}`}
              x="0"
              y="0"
              width="1280"
              height="1280"
            />
          </g>

          {/* ASA DOBRADA DE REPOUSO */}
          <g
            ref={wingFoldedGroupRef}
            style={{
              opacity:
                mode === "flying" || (mode === "landing" && !nestMode) ? 0 : 1,
            }}
          >
            <image
              href={`${spriteBase}/wing-folded.png${spriteQuery}`}
              x="0"
              y="0"
              width="1280"
              height="1280"
            />
          </g>

          {/* ASA ABERTA DA FRENTE */}
          <g
            ref={wingOpenFrontGroupRef}
            style={{
              opacity:
                mode === "flying" || (mode === "landing" && !nestMode) ? 1 : 0,
            }}
          >
            <image
              href={`${spriteBase}/wing-open-front.png${spriteQuery}`}
              x="0"
              y="0"
              width="1280"
              height="1280"
            />
          </g>
        </g>
        </g>
      </svg>
    </div>
  );
}
