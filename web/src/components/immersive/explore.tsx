"use client";

// Environment A: the destination fills the screen, one experience at a time.

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MONTHS, ORIGINS } from "@/data/tuc/destinations";
import { worldById, type Media, type Scene } from "@/data/immersive/worlds";
import credits from "@/data/tuc/credits.json";
import { destination } from "@/lib/immersive/conversation";
import { brl, tripCost, type Prefs } from "@/lib/tuc/engine";

const ring = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#ffb347]";
const pill = "rounded-full bg-white/15 px-3 py-1.5 text-sm backdrop-blur";

function Backdrop({ media, playing, priority }: { media: Media; playing: boolean; priority?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (playing && !paused && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Autoplay can be refused (data saver); the poster stays, which is fine.
      el.play().catch(() => {});
    } else el.pause();
  }, [playing, paused]);

  return (
    <>
      <Image src={media.src} alt={media.alt} fill sizes="100vw" preload={priority} className="im-media" />
      {media.video && (
        <>
          <video ref={video} src={media.video} poster={media.src} muted loop playsInline preload="none" aria-hidden="true" className="absolute inset-0 size-full object-cover" />
          <button type="button" onClick={() => setPaused((p) => !p)} className={`absolute top-20 right-4 z-10 cursor-pointer rounded-full bg-black/55 px-4 py-2 text-sm font-semibold ${ring}`}>
            {paused ? "▶ Tocar vídeo" : "❚❚ Pausar vídeo"}
          </button>
        </>
      )}
      <div className="im-shade" />
    </>
  );
}

function Plan({ id, prefs }: { id: string; prefs: Prefs }) {
  const d = destination(id);
  const total = tripCost(d, prefs);
  const max = Math.max(...d.temps);
  return (
    <div className="grid gap-5 min-[900px]:grid-cols-[1.4fr_1fr] min-[900px]:gap-10">
      <div>
        <h3 className="text-sm font-semibold tracking-widest text-[#ffd27a] uppercase">Quando ir</h3>
        <ul className="mt-2 flex h-24 items-end gap-1 min-[900px]:h-44">
          {MONTHS.map((month, i) => (
            <li key={month} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span aria-hidden="true" className="text-[11px]">{d.temps[i]}°</span>
              <span aria-hidden="true" className={`w-full rounded-t-full ${d.bestMonths.includes(i) ? "bg-[#ffb347]" : "bg-white/30"}`} style={{ height: `${(d.temps[i] / max) * 68}%` }} />
              <span aria-hidden="true" className={`text-[11px] uppercase ${i === prefs.month ? "font-bold underline" : ""}`}>{month.slice(0, 1)}</span>
              <span className="sr-only">{month}: {d.temps[i]} graus, {d.rain[i]} mm de chuva{d.bestMonths.includes(i) ? ", época destacada" : ""}</span>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-xs text-white/75">Médias ilustrativas, não é previsão. Laranja: época que o Tuc escolheria.</p>
      </div>
      <div>
        <h3 className="text-sm font-semibold tracking-widest text-[#ffd27a] uppercase">Quanto custa</h3>
        <p className="font-titulo mt-1 text-5xl">{brl(total.total)}</p>
        <p className="text-sm text-white/85">por pessoa, {prefs.days} dias, saindo de {ORIGINS[prefs.origin].name}</p>
        <div className="mt-3 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
          <span className="bg-[#ffb347]" style={{ width: `${(total.transport / total.total) * 100}%` }} />
          <span className="flex-1 bg-[#4fbf8b]" />
        </div>
        <p className="mt-2 text-sm">
          <span className="text-[#ffd27a]">● </span>transporte {brl(total.transport)} <span className="ml-2 text-[#7fe0b0]">● </span>estadia {brl(total.stay)}
        </p>
        <p className="mt-1 text-xs text-white/75">Estimativa do protótipo. Sem cotação nem disponibilidade em tempo real.</p>
      </div>
    </div>
  );
}

export function Explore({
  id,
  active,
  prefs,
  start,
  onScene,
  onAsk,
  onLeave,
  onAnother,
}: {
  id: string;
  active: boolean;
  prefs: Prefs;
  start?: string;
  onScene: (scene: string) => void;
  onAsk: (scene: Scene | null) => void;
  onLeave: () => void;
  onAnother: () => void;
}) {
  const world = worldById(id)!;
  const d = destination(id);
  const order = ["chegada", ...world.scenes.map((s) => s.id), "mapa", "historia", "planejar"];
  const [current, setCurrent] = useState(order.includes(start ?? "") ? start! : "chegada");
  /** Tuc stays silent over the visit until the traveller opens his remark. */
  const [quiet, setQuiet] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const report = useRef(onScene);
  useEffect(() => {
    report.current = onScene;
  });

  const jump = (scene: string, behavior: ScrollBehavior = "smooth") => {
    const box = scroller.current;
    const el = box?.querySelector<HTMLElement>(`[data-scene="${scene}"]`);
    if (box && el) box.scrollTo({ top: el.offsetTop, behavior });
  };

  // Arriving (or returning to a specific scene) lands straight on it.
  useEffect(() => {
    if (start) jump(start, "instant");
  }, [start]);

  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((e) => e.isIntersecting);
        const scene = (seen?.target as HTMLElement | undefined)?.dataset.scene;
        if (!scene) return;
        setCurrent(scene);
        report.current(scene);
      },
      { root: box, threshold: 0.6 },
    );
    box.querySelectorAll("[data-scene]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (active) root.current?.focus({ preventScroll: true });
  }, [active]);

  const index = order.indexOf(current);
  const scene = world.scenes.find((s) => s.id === current) ?? null;
  const comment =
    scene?.tuc ??
    {
      chegada: world.arrival.tuc,
      mapa: "Toque num ponto que eu te levo até lá.",
      historia: "Três pedacinhos de história. Prometo não dar aula.",
      planejar: "Agora a parte chata, mas honesta: tempo e dinheiro.",
    }[current as "chegada" | "mapa" | "historia" | "planejar"];

  const section = (key: string, label: string) => ({
    "data-scene": key,
    "data-active": current === key,
    className: "im-scene",
    "aria-label": label,
  });
  const body = "absolute inset-x-0 bottom-0 px-5 pb-44 min-[900px]:px-14 min-[900px]:pb-14 min-[900px]:pr-[420px]";

  return (
    <section ref={root} tabIndex={-1} className="im-world" inert={!active} aria-label={`Explorando ${d.name}`}>
      <div ref={scroller} className="im-scroller">
        <section {...section("chegada", `Chegada em ${d.name}`)}>
          <Backdrop media={world.arrival.media} playing={active && current === "chegada"} priority />
          <div className={`${body} im-copy`}>
            <p className="text-sm font-semibold tracking-[0.3em] text-[#ffd27a] uppercase">{d.uf} · você chegou</p>
            <h2 className="font-titulo text-6xl leading-none min-[900px]:text-[8rem]">{d.name}</h2>
            <p className="mt-3 max-w-xl text-xl">{world.arrival.line}</p>
            <p className="mt-3 flex flex-wrap gap-2">
              <span className={pill}>{d.temps[prefs.month]} °C em {MONTHS[prefs.month]}</span>
              <span className={pill}>cerca de {brl(tripCost(d, prefs).total)} por pessoa</span>
            </p>
            <button type="button" onClick={() => jump(order[1])} className={`mt-5 cursor-pointer rounded-full bg-[#ffb347] px-6 py-3 font-bold text-[#12261f] ${ring}`}>
              Começar a explorar ↓
            </button>
          </div>
        </section>

        {world.scenes.map((s) => (
          <section key={s.id} {...section(s.id, s.title)}>
            <Backdrop media={s.media} playing={active && current === s.id} />
            <div className={`${body} im-copy`}>
              <h2 className="font-titulo max-w-3xl text-4xl leading-tight min-[900px]:text-7xl">{s.title}</h2>
              <p className="mt-3 max-w-xl text-lg min-[900px]:text-xl">{s.line}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {s.price && <li className={pill}><span aria-hidden="true">💰 </span><span className="sr-only">Preço estimado: </span>{s.price}</li>}
                {s.duration && <li className={pill}><span aria-hidden="true">⏱ </span><span className="sr-only">Duração: </span>{s.duration}</li>}
                {s.when && <li className={pill}><span aria-hidden="true">📅 </span><span className="sr-only">Quando: </span>{s.when}</li>}
              </ul>
              {s.price && <p className="mt-2 text-xs text-white/70">Valores estimados; confirme vagas e preços antes de ir.</p>}
            </div>
          </section>
        ))}

        <section {...section("mapa", `Mapa das experiências em ${d.name}`)}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#1d5b44,#0b241b_70%)]" />
          <div className="relative flex h-full flex-col px-5 pt-20 pb-44 min-[900px]:px-14 min-[900px]:pb-10 min-[900px]:pr-[420px]">
            <h2 className="font-titulo text-3xl min-[900px]:text-5xl">Onde fica cada coisa</h2>
            <p className="text-xs text-white/75">Mapa ilustrativo, sem escala.</p>
            <div className="relative mt-3 min-h-0 flex-1 rounded-[2.5rem] bg-[#12352a] ring-1 ring-white/15">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
                <path d="M-5 70C20 60 30 80 50 66S80 30 105 36" fill="none" stroke="#3f9fb5" strokeWidth="3" opacity="0.6" vectorEffect="non-scaling-stroke" />
                {world.scenes.map((s) => (
                  <line key={s.id} x1="50" y1="48" x2={s.pin[0]} y2={s.pin[1]} stroke="#fdf6e9" strokeDasharray="3 5" opacity="0.4" vectorEffect="non-scaling-stroke" />
                ))}
              </svg>
              <span className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fdf6e9] px-3 py-1 text-xs font-bold text-[#12261f]" style={{ left: "50%", top: "48%" }}>
                {world.town}
              </span>
              {world.scenes.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jump(s.id)}
                  aria-label={`Ir até: ${s.title}`}
                  title={s.title}
                  className={`absolute size-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer overflow-hidden rounded-full border-2 border-[#ffb347] transition hover:scale-125 min-[900px]:size-20 ${ring}`}
                  style={{ left: `${s.pin[0]}%`, top: `${s.pin[1]}%` }}
                >
                  <Image src={s.media.src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section {...section("historia", `História de ${d.name}`)}>
          <Backdrop media={world.story.media} playing={false} />
          <div className={`${body} im-copy`}>
            <h2 className="font-titulo text-4xl min-[900px]:text-6xl">De onde vem</h2>
            <ol className="mt-4 grid gap-4 min-[900px]:grid-cols-3">
              {world.story.beats.map(([when, what]) => (
                <li key={when} className="border-l-2 border-[#ffb347] pl-4">
                  <p className="font-titulo text-2xl text-[#ffd27a]">{when}</p>
                  <p className="text-base leading-snug">{what}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section {...section("planejar", `Quando ir e quanto custa ir a ${d.name}`)}>
          <Backdrop media={{ ...world.arrival.media, video: undefined }} playing={false} />
          <div className="absolute inset-0 bg-[#03100c]/70" />
          <div className="relative flex h-full flex-col [justify-content:safe_center] overflow-y-auto [scrollbar-width:none] px-5 pt-20 pb-44 min-[900px]:px-14 min-[900px]:pb-14 min-[900px]:pr-[420px]">
            <Plan id={id} prefs={prefs} />
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={onAnother} className={`cursor-pointer rounded-full bg-[#ffb347] px-6 py-3 font-bold text-[#12261f] ${ring}`}>
                Tuc, me leva a outro lugar
              </button>
              <button type="button" onClick={() => jump("chegada")} className={`cursor-pointer rounded-full border border-white/50 px-5 py-3 font-semibold ${ring}`}>
                Ver de novo
              </button>
            </div>
            <details className="mt-4 text-xs text-white/70">
              <summary className="cursor-pointer">Créditos das fotos e vídeos</summary>
              <ul className="mt-2 max-h-24 overflow-y-auto">
                {credits.map((c) => (
                  <li key={c.file}>
                    <a href={c.source} target="_blank" rel="noreferrer" className="underline">{c.artist}</a> · {c.license}
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </section>
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4">
        <button type="button" onClick={onLeave} className={`pointer-events-auto cursor-pointer rounded-full bg-black/55 px-4 py-2 text-sm font-semibold backdrop-blur ${ring}`}>
          ← Conversa
        </button>
        <p className="font-titulo truncate text-xl drop-shadow">{d.name}</p>
        <button type="button" aria-label="Mapa das experiências" onClick={() => jump("mapa")} className={`pointer-events-auto cursor-pointer rounded-full bg-black/55 px-4 py-2 text-sm font-semibold backdrop-blur ${ring}`}>
          Mapa
        </button>
      </header>

      <nav aria-label="Momentos da visita" className="absolute top-1/2 right-2 flex -translate-y-1/2 flex-col">
        {order.map((key, i) => (
          <button
            key={key}
            type="button"
            onClick={() => jump(key)}
            aria-label={world.scenes.find((s) => s.id === key)?.title ?? { chegada: "Chegada", mapa: "Mapa", historia: "História", planejar: "Quando ir e quanto custa" }[key]}
            aria-current={key === current ? "step" : undefined}
            className={`grid size-6 cursor-pointer place-items-center rounded-full ${ring}`}
          >
            <span className={`block w-1.5 rounded-full transition-all ${i === index ? "h-5 bg-[#ffb347]" : "h-1.5 bg-white/70"}`} />
          </button>
        ))}
      </nav>

      {/* Tuc's remark. The mascot itself sits to the right of this bubble. */}
      <div className="pointer-events-none absolute right-24 bottom-3 left-3 min-[900px]:right-[180px] min-[900px]:bottom-28 min-[900px]:left-auto min-[900px]:w-80">
        {!quiet && (
          <div key={current} className={`im-rise pointer-events-auto rounded-3xl rounded-br-md bg-[#fdf6e9] p-3.5 text-[#12261f] shadow-2xl`}>
            <p className="font-titulo text-[15px] leading-snug min-[900px]:text-lg" aria-live="polite">{comment}</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => onAsk(scene)} className={`cursor-pointer rounded-full bg-[#12261f] px-4 py-2 text-sm font-semibold text-white ${ring}`}>
                Perguntar ao Tuc
              </button>
              <button type="button" onClick={() => setQuiet(true)} className={`cursor-pointer rounded-full px-3 py-2 text-sm font-semibold underline ${ring}`}>
                Só olhar
              </button>
            </div>
          </div>
        )}
        {quiet && (
          <button type="button" onClick={() => setQuiet(false)} className={`pointer-events-auto ml-auto block cursor-pointer rounded-full bg-[#fdf6e9] px-4 py-2 text-sm font-semibold text-[#12261f] ${ring}`}>
            Ouvir o Tuc
          </button>
        )}
      </div>
    </section>
  );
}
