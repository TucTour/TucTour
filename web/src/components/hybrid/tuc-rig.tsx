"use client";

import { useEffect, useRef } from "react";

import { LEG_JOINTS, skinnedPath, TucVectorBody, TucVectorLeg, TucVectorWing, type LegRefs } from "./tuc-vector-parts";

export type TucRigMode = "perched" | "takeoff" | "flying" | "landing";

export type TucCharacterVariant = "tuc" | "tuca" | "chick";

export type TucIdleBehavior =
  | "calm"
  | "look_at_user"
  | "scratch_beak"
  | "wing_warmup"
  | "chirp"
  | "proud_tail";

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
  /** Read every frame, so a flight does not re-render React. */
  progressRef: { current: number };
  sizePx?: number;
  replayKey?: number;
  variant?: TucCharacterVariant;
}

function Sprite({ part, base, query }: { part: string; base: string; query: string }) {
  return <image href={`${base}/${part}.png${query}`} x="0" y="0" width="1280" height="1280" />;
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
  progressRef,
  sizePx = 74,
  replayKey = 0,
  variant = "tuc",
}: TucAnimatedRigProps) {
  const stateRef = useRef({ mode, idleBehavior, progressRef, replayKey, variant });

  // The loop reads the latest props from the ref; it is refreshed after every render.
  useEffect(() => {
    stateRef.current = { mode, idleBehavior, progressRef, replayKey, variant };
  });

  const spriteBase = PUPPET_SPRITE_BASES[variant];
  const spriteQuery = PUPPET_SPRITE_QUERY[variant];
  // Tuc and Tuca are drawn as vectors with a skinned body; the chick still uses the PNG cut-outs.
  const vector = variant !== "chick";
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
  const bodyPathRefs = useRef<(SVGPathElement | null)[]>([]);
  const legBackRefs = useRef<LegRefs>({ hip: null, knee: null, heel: null, foot: null });
  const legFrontRefs = useRef<LegRefs>({ hip: null, knee: null, heel: null, foot: null });

  // Pré-carrega os 8 PNGs alinhados da variante ao montar/trocar
  useEffect(() => {
    if (typeof window === "undefined" || variant !== "chick") return;
    PUPPET_PART_FILES.forEach((file) => {
      const img = new window.Image();
      img.src = `${PUPPET_SPRITE_BASES[variant]}/${file}${PUPPET_SPRITE_QUERY[variant]}`;
    });
  }, [variant]);

  // Loop contínuo a 60fps com interpolação exponencial suave entre estados
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let behaviorStart = lastTime;
    let prevBehavior = stateRef.current.idleBehavior;
    let prevReplayKey = stateRef.current.replayKey;
    let prevMode = stateRef.current.mode;
    let modeStart = lastTime;

    const initMode = stateRef.current.mode;
    const initFlying = initMode === "flying";
    const initLanding = initMode === "landing";
    const initOpen = initFlying || initLanding;

    // Estado contínuo interpolado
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
    let curScratchAmt = 0;
    let curLegBackAngle = initFlying ? 40 : 0;
    let curLegFrontFlyAngle = initFlying ? 44 : 0;
    let curPupilX = 0;
    let curPupilY = 0;
    let skinHead = Number.NaN;
    let skinTail = Number.NaN;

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

      // Alvos cinemáticos baseados no modo e comportamento atual
      let targetBodyY = Math.sin(breathePhase * 1.75) * 3.5;
      let targetBodyTilt = 0;
      let targetBodyScaleY = 1 + Math.sin(breathePhase * 1.75) * 0.008;
      let targetHeadTilt = Math.sin(breathePhase * 1.75 - 0.5) * 0.9;
      let targetTailTilt = Math.sin(breathePhase * 1.75 - 0.8) * 1.8;
      let targetWingSpread = 0;
      let targetWingAngle = 0;
      let targetWingScaleY = 1;
      let targetBackWingAngle = -6;
      let targetBackWingScaleY = 0.95;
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
        const fp = clamp(st.progressRef.current, 0, 1);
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
        targetWingSpread = Math.max(0, 1 - smoothstep(0.0, 0.72, p));
        targetWingAngle = -12 * targetWingSpread;
        targetHeadTilt = impact * -6;
      } else {
        // MODO POUSADO: comportamentos orgânicos contínuos
        if (st.idleBehavior === "look_at_user") {
          const sway = Math.sin(bElapsed * 1.7);
          targetBodyY = Math.sin(breathePhase * 1.9) * 3.2;
          targetHeadTilt = sway * 2.2;
          targetBodyTilt = 0;
          targetTailTilt = Math.sin(bElapsed * 1.4) * 2.6;
        } else if (st.idleBehavior === "scratch_beak") {
          // Sobe suave (0..0.45s), esfrega 4 vezes contínuas (0.45..1.85s), desce suave (1.85..2.35s)
          const up = smoothstep(0.04, 0.48, bElapsed);
          const down = 1 - smoothstep(1.85, 2.35, bElapsed);
          targetScratchAmt = Math.min(up, down);
          const scrub = Math.sin((bElapsed - 0.45) * Math.PI * 5.2);
          targetHeadTilt = targetScratchAmt * (-14 + scrub * 2.2);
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
          targetHeadTilt = -5 * openEnv;
          targetTailTilt = 6 * openEnv;
        } else if (st.idleBehavior === "chirp") {
          const chirpEnv = Math.sin(clamp(bElapsed / 1.4, 0, 1) * Math.PI);
          const bounce = Math.abs(Math.sin(bElapsed * Math.PI * 2.8));
          targetHeadTilt = -9 * chirpEnv * (0.4 + 0.6 * bounce);
          targetBodyY = -5 * bounce * chirpEnv;
          targetTailTilt = 7 * bounce * chirpEnv;
        } else if (st.idleBehavior === "proud_tail") {
          // Dança tropical rítmica na cauda, corpo e asas (~2.5s)
          const danceEnv =
            smoothstep(0.05, 0.35, bElapsed) *
            (1 - smoothstep(2.05, 2.5, bElapsed));
          targetBodyTilt = Math.sin(bElapsed * 7.5) * 9 * danceEnv;
          targetBodyY = -Math.abs(Math.sin(bElapsed * 7.5)) * 14 * danceEnv;
          targetTailTilt = Math.sin(bElapsed * 15) * 16 * danceEnv;
          targetHeadTilt = Math.cos(bElapsed * 7.5) * 10 * danceEnv;
          targetWingSpread = 0.42 * danceEnv;
          targetWingAngle = (-10 + Math.sin(bElapsed * 15) * 12) * danceEnv;
          targetBackWingAngle = (-14 + Math.sin(bElapsed * 15) * 10) * danceEnv;
          happyEyeAmt =
            Math.abs(Math.sin(bElapsed * 7.5)) > 0.72 && danceEnv > 0.5 ? 1 : 0;
        }
      }

      // Interpolação suave em todos os canais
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
      curScratchAmt += (targetScratchAmt - curScratchAmt) * smooth;
      curLegBackAngle += (targetLegBackAngle - curLegBackAngle) * smooth;
      curLegFrontFlyAngle += (targetLegFrontFlyAngle - curLegFrontFlyAngle) * smooth;

      // Pupila olha para a frente no voo
      const pxTarget = st.mode === "flying" ? 5 : 0;
      const pyTarget = st.mode === "flying" ? -1.5 : 0;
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
        shadowRef.current.style.transform = `translateX(-50%) scale(${(1 - lift * 0.48).toFixed(3)})`;
        shadowRef.current.style.opacity = (0.78 - lift * 0.52).toFixed(3);
      }

      // Aplica transformações SVG diretamente nos refs (0 re-renders React!)
      if (bodyGroupRef.current) {
        bodyGroupRef.current.setAttribute(
          "transform",
          `translate(0 ${curBodyY.toFixed(2)}) rotate(${curBodyTilt.toFixed(2)} 610 780) translate(610 920) scale(1 ${curBodyScaleY.toFixed(3)}) translate(-610 -920)`
        );
      }

      const vec = st.variant !== "chick";
      if (vec) {
        // The body is one skinned shape: the neck and tail bones bend it, so no joint can open.
        if (
          Math.abs(curHeadTilt - skinHead) > 0.02 ||
          Math.abs(curTailTilt - skinTail) > 0.02
        ) {
          skinHead = curHeadTilt;
          skinTail = curTailTilt;
          bodyPathRefs.current.forEach((el, i) =>
            el?.setAttribute("d", skinnedPath(i, skinHead, skinTail))
          );
        }
      } else if (tailGroupRef.current) {
        tailGroupRef.current.setAttribute(
          "transform",
          `rotate(${curTailTilt.toFixed(2)} 448 882)`
        );
      }

      if (vec) {
        // Jointed legs: they fold up for flight (and one lifts for the scratch), like the Rive tuck pose.
        const s = curScratchAmt;
        const tuckBack = curLegBackAngle / 44;
        const tuckFront = curLegFrontFlyAngle / 48;
        const turn = (refs: LegRefs, v: number[]) =>
          LEG_JOINTS.forEach((j, i) => refs[j]?.setAttribute("transform", `rotate(${v[i].toFixed(2)})`));
        turn(legBackRefs.current, [44 * tuckBack, 49 * tuckBack, -31 * tuckBack, 29 * tuckBack]);
        turn(legFrontRefs.current, [
          48 * tuckFront * (1 - s) - 38 * s,
          46 * tuckFront * (1 - s) + 62 * s,
          -29 * tuckFront * (1 - s) - 20 * s,
          29 * tuckFront * (1 - s) + 25 * s,
        ]);
      }

      if (!vec && legBackGroupRef.current) {
        legBackGroupRef.current.setAttribute(
          "transform",
          `rotate(${curLegBackAngle.toFixed(2)} 576 905)`
        );
      }

      if (!vec && legFrontGroupRef.current) {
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
        const hpX = vec ? 632 : 635;
        headGroupRef.current.setAttribute(
          "transform",
          `rotate(${curHeadTilt.toFixed(2)} ${hpX} ${vec ? 688 : hpY})`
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

      // Cross-fade limpo no mesmo ombro (595, 625)
      const foldedOpacity = clamp(1 - curWingSpread * 1.65, 0, 1);
      const openOpacity = clamp((curWingSpread - 0.12) * 1.45, 0, 1);

      if (wingFoldedGroupRef.current) {
        wingFoldedGroupRef.current.style.opacity = foldedOpacity.toFixed(3);
        const foldLift = -14 * curWingSpread;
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
        <g transform={vector ? "translate(0 -26)" : undefined}>
          {/* ASA DE TRÁS ABERTA */}
          <g
            ref={wingOpenBackGroupRef}
            style={{ opacity: mode === "flying" || mode === "landing" ? 1 : 0 }}
          >
            {vector ? (
              <g transform="scale(4)">
                <TucVectorWing kind="back" variant={variant} />
              </g>
            ) : (
              <Sprite part="wing-open-back" base={spriteBase} query={spriteQuery} />
            )}
          </g>

          <g ref={bodyGroupRef}>
            {vector ? (
              <>
                {/* PATAS ARTICULADAS (atrás do corpo) */}
                <g transform="scale(4)">
                  <TucVectorLeg side="back" refs={legBackRefs} />
                  <TucVectorLeg side="front" refs={legFrontRefs} />
                  {/* CORPO ÚNICO: cabeça, tronco e cauda dobram juntos pelos ossos */}
                  <TucVectorBody variant={variant} pathRefs={bodyPathRefs} />
                </g>
              </>
            ) : (
              <>
                <g ref={tailGroupRef}>
                  <Sprite part="tail" base={spriteBase} query={spriteQuery} />
                </g>
                <g ref={legBackGroupRef}>
                  <Sprite part="leg-back" base={spriteBase} query={spriteQuery} />
                </g>
                <Sprite part="torso" base={spriteBase} query={spriteQuery} />
              </>
            )}

            {/* OLHO VIVO (acompanha a cabeça) */}
            <g ref={headGroupRef}>
              {!vector && <Sprite part="head" base={spriteBase} query={spriteQuery} />}

              <g ref={eyeOpenGroupRef}>
                <g ref={pupilGroupRef}>
                  <circle cx={eyeCx} cy={eyeCy} r={variant === "chick" ? 23 : 20} fill="#0D1141" />
                  <circle cx={eyeCx + 7} cy={eyeCy - 7} r={variant === "chick" ? 7.6 : 6.8} fill="#FFFFFF" />
                  <circle cx={eyeCx - 7} cy={eyeCy + 7} r="2.8" fill="#FFFFFF" fillOpacity="0.72" />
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

            {/* PATA DA FRENTE (só no filhote; nos vetores ela fica atrás do corpo) */}
            {!vector && (
              <g ref={legFrontGroupRef}>
                <Sprite part="leg-front" base={spriteBase} query={spriteQuery} />
              </g>
            )}

            {/* ASA DOBRADA DE REPOUSO */}
            <g
              ref={wingFoldedGroupRef}
              style={{ opacity: mode === "flying" || mode === "landing" ? 0 : 1 }}
            >
              {vector ? (
                <g transform="scale(4)">
                  <TucVectorWing kind="folded" variant={variant} />
                </g>
              ) : (
                <Sprite part="wing-folded" base={spriteBase} query={spriteQuery} />
              )}
            </g>

            {/* ASA ABERTA DA FRENTE */}
            <g
              ref={wingOpenFrontGroupRef}
              style={{ opacity: mode === "flying" || mode === "landing" ? 1 : 0 }}
            >
              {vector ? (
                <g transform="scale(4)">
                  <TucVectorWing kind="open" variant={variant} />
                </g>
              ) : (
                <Sprite part="wing-open-front" base={spriteBase} query={spriteQuery} />
              )}
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
