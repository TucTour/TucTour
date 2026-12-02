"use client";

// Environment B: Tuc's grove, where the conversation happens.

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type SelectHTMLAttributes } from "react";
import { MONTHS } from "@/data/tuc/destinations";
import { worldById } from "@/data/immersive/worlds";
import { cost, destination, type Block, type Chip, type Talk } from "@/lib/immersive/conversation";
import { brl, distanceKm, type Prefs } from "@/lib/tuc/engine";
import { Perch } from "./perch";

const ring = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#ffb347]";
/** One look for everything the traveller fills in: the selects and the message box. */
const control = `rounded-full border border-white/25 bg-black/35 text-[#fdf6e9] transition hover:border-white/50 ${ring}`;
/** Shared side padding of the panel. */
const gutter = "px-4";

/** How long the first reveal waits before the place opens by itself. */
export const AUTO_OPEN_MS = 4500;

type Open = (id: string, scene?: string) => void;

/** Desktop chat width limits, mirrored by --chat in experience.css. */
const MIN_WIDTH = 420;
const MAX_WIDTH = 640;

/** The left edge of the chat: drag it, or use the arrow keys, to make the conversation wider. */
function ResizeHandle() {
  const [width, setWidth] = useState(MIN_WIDTH);
  const stage = (el: Element) => el.closest<HTMLElement>(".im-root")!;
  const resize = (el: Element, next: number) => {
    const max = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, window.innerWidth - MIN_WIDTH));
    const clamped = Math.round(Math.max(MIN_WIDTH, Math.min(max, next)));
    stage(el).style.setProperty("--chat-user", `${clamped}px`);
    setWidth(clamped);
  };
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Largura da conversa"
      aria-valuemin={MIN_WIDTH}
      aria-valuemax={MAX_WIDTH}
      aria-valuenow={width}
      tabIndex={0}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        stage(e.currentTarget).dataset.resizing = "";
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) resize(e.currentTarget, window.innerWidth - e.clientX);
      }}
      onLostPointerCapture={(e) => delete stage(e.currentTarget).dataset.resizing}
      onKeyDown={(e) => {
        const step = e.key === "ArrowLeft" ? 20 : e.key === "ArrowRight" ? -20 : 0;
        if (!step) return;
        e.preventDefault();
        resize(e.currentTarget, e.currentTarget.parentElement!.offsetWidth + step);
      }}
      className={`group absolute inset-y-0 -left-1.5 z-10 hidden w-3 cursor-col-resize touch-none items-center justify-center min-[900px]:flex ${ring}`}
    >
      <span aria-hidden="true" className="h-12 w-1 rounded-full bg-white/30 transition group-hover:bg-[#ffb347] group-active:bg-[#ffb347]" />
    </div>
  );
}

function Months({ id, prefs }: { id: string; prefs: Prefs }) {
  const d = destination(id);
  const max = Math.max(...d.temps);
  return (
    <div className="rounded-3xl bg-black/30 p-4">
      <ul className="flex h-32 items-end gap-1">
        {MONTHS.map((month, i) => (
          <li key={month} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span aria-hidden="true" className="text-[10px]">
              {d.temps[i]}°
            </span>
            <span
              aria-hidden="true"
              className={`w-full rounded-t-full ${d.bestMonths.includes(i) ? "bg-[#ffb347]" : "bg-white/25"}`}
              style={{ height: `${(d.temps[i] / max) * 70}%` }}
            />
            <span aria-hidden="true" className={`text-[10px] uppercase ${i === prefs.month ? "font-bold underline" : ""}`}>
              {month.slice(0, 1)}
            </span>
            <span className="sr-only">
              {month}: {d.temps[i]} graus, {d.rain[i]} mm de chuva{d.bestMonths.includes(i) ? ", época destacada" : ""}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-white/75">Médias ilustrativas. Em laranja, os meses que eu escolheria.</p>
    </div>
  );
}

function Attachment({ block, prefs, onOpen }: { block: Block; prefs: Prefs; onOpen: Open }) {
  if (block.kind === "reveal") {
    const d = destination(block.id);
    const media = worldById(block.id)!.arrival.media;
    return (
      <div className="overflow-hidden rounded-[2rem] bg-[#fdf6e9] text-[#12261f] shadow-2xl">
        <button type="button" onClick={() => onOpen(block.id, "chegada")} className={`group relative block aspect-[2/1] w-full cursor-pointer ${ring}`}>
          <Image src={media.src} alt={media.alt} fill sizes="(max-width: 899px) 90vw, 520px" className="object-cover transition duration-700 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
          <span className="font-titulo absolute right-24 bottom-3 left-4 text-left text-xl leading-tight text-white">{d.name}</span>
          <span className="absolute right-3 bottom-3 rounded-full bg-[#ffb347] px-3 py-1.5 text-[13px] font-bold text-[#12261f]">Entrar</span>
        </button>
        <ul className="space-y-1 p-3.5 text-[13px] leading-snug">
          {block.reasons.map((r) => (
            <li key={r} className="flex gap-2">
              <span aria-hidden="true">🌿</span>
              {r}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (block.kind === "choices") {
    return (
      <div className="grid grid-cols-2 gap-3">
        {block.items.map((item) => {
          const media = worldById(item.id)!.arrival.media;
          return (
            <button key={item.id} type="button" onClick={() => onOpen(item.id)} className={`group cursor-pointer text-left ${ring}`}>
              <span className="relative block aspect-[5/4] overflow-hidden rounded-t-full rounded-b-3xl">
                <Image src={media.src} alt={media.alt} fill sizes="260px" className="object-cover transition duration-700 group-hover:scale-110" />
              </span>
              <span className="font-titulo mt-2 block text-xl">{destination(item.id).name}</span>
              <span className="block text-xs leading-snug text-white/80">{item.note}</span>
            </button>
          );
        })}
      </div>
    );
  }
  if (block.kind === "photos") {
    const world = worldById(block.id)!;
    const scenes = block.scenes.map((s) => world.scenes.find((x) => x.id === s)!);
    return (
      <div className="flex gap-3 overflow-x-auto pb-2">
        {scenes.map((scene) => (
          <button
            key={scene.id}
            type="button"
            onClick={() => onOpen(block.id, scene.id)}
            className={`relative shrink-0 cursor-pointer overflow-hidden rounded-3xl text-left ${scenes.length > 1 ? "h-52 w-40" : "h-52 w-full"} ${ring}`}
          >
            <Image src={scene.media.src} alt="" fill sizes="(max-width: 899px) 80vw, 420px" className="object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <span className="absolute right-3 bottom-3 left-3 text-sm leading-tight font-semibold text-white">{scene.title}</span>
          </button>
        ))}
      </div>
    );
  }
  if (block.kind === "compare") {
    const max = Math.max(...block.ids.map((id) => cost(id, prefs)));
    return (
      <div className="grid grid-cols-2 gap-3">
        {block.ids.map((id) => {
          const d = destination(id);
          const media = worldById(id)!.arrival.media;
          return (
            <button key={id} type="button" onClick={() => onOpen(id)} className={`cursor-pointer rounded-3xl bg-black/30 p-3 text-left ${ring}`}>
              <span className="relative block aspect-video overflow-hidden rounded-2xl">
                <Image src={media.src} alt={media.alt} fill sizes="240px" className="object-cover" />
              </span>
              <span className="font-titulo mt-2 block text-lg">{d.name}</span>
              <span className="mt-1 block text-sm font-bold">{brl(cost(id, prefs))}</span>
              <span className="mt-1 block h-2 rounded-full bg-white/15">
                <span className="block h-full rounded-full bg-[#ffb347]" style={{ width: `${(cost(id, prefs) / max) * 100}%` }} />
              </span>
              <span className="mt-2 block text-xs text-white/80">
                {d.temps[prefs.month]} °C em {MONTHS[prefs.month]}
                <br />
                {distanceKm(d, prefs.origin).toLocaleString("pt-BR")} km em linha reta
              </span>
            </button>
          );
        })}
      </div>
    );
  }
  return <Months id={block.id} prefs={prefs} />;
}

/** Foliage framing the grove. Decorative. */
function Leaves() {
  const leaf = "M0 0C30-34 90-30 130 0C90 30 30 34 0 0Z";
  const set: [number, number, number, number, string][] = [
    [-20, 80, 25, 1.6, "#1f7a55"],
    [-10, 160, -10, 1.2, "#2f8f5f"],
    [30, 10, 60, 1.3, "#145c43"],
    [1010, 40, 150, 1.5, "#1a6b4c"],
    [1020, 130, 190, 1.1, "#2f8f5f"],
    [1015, 560, 210, 1.7, "#12503a"],
    [-30, 590, -35, 1.5, "#174f38"],
  ];
  return (
    <svg className="im-leaves" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {set.map(([x, y, rotate, scale, fill], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`} opacity="0.55">
          <path className="im-leaf" d={leaf} fill={fill} style={{ animationDelay: `${i * -1.3}s` }} />
        </g>
      ))}
      {[
        [120, 300],
        [330, 90],
        [470, 520],
        [60, 470],
        [900, 350],
        [250, 200],
      ].map(([cx, cy], i) => (
        <circle key={i} className="im-firefly" cx={cx} cy={cy} r="2.5" fill="#ffd27a" style={{ animationDelay: `${i * -0.7}s` }} />
      ))}
    </svg>
  );
}

const STARTERS: [string, string][] = [
  ["Quero um passeio na natureza", "bonito"],
  ["Praia e mar", "florianopolis"],
  ["Frio e aconchego", "gramado"],
  ["Viajar gastando pouco", "veadeiros"],
  ["Me surpreenda", "foz"],
];

/** First turn: the options are pictures, not a row of buttons under an empty screen. */
function Starters({ chips, onChip }: { chips: Chip[]; onChip: (chip: Chip) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Sugestões">
      {chips.map((chip, i) => {
        const id = STARTERS.find(([label]) => label === chip.label)?.[1] ?? "bonito";
        return (
          <button
            key={chip.label}
            type="button"
            onClick={() => onChip(chip)}
            className={`im-rise group relative h-24 cursor-pointer overflow-hidden rounded-2xl text-left ${i === 0 ? "col-span-2" : ""} ${ring}`}
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <Image src={worldById(id)!.arrival.media.src} alt="" fill sizes="(max-width: 899px) 90vw, 400px" className="object-cover transition duration-700 group-hover:scale-110" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            <span className="font-titulo absolute right-2 bottom-2 left-3 text-[15px] leading-tight text-white">{chip.label}</span>
          </button>
        );
      })}
    </div>
  );
}

const DAYS = [2, 3, 4, 5, 7, 10];
const BUDGETS = [1500, 2000, 3000, 4000, 6000, 10000];

function NoteSelect({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative inline-flex">
      <select
        {...props}
        className={`im-select ${control} h-8 cursor-pointer appearance-none pr-7 pl-3 text-[13px] font-semibold disabled:opacity-40 [&>option]:bg-[#fdf6e9] [&>option]:text-[#12261f] ${className}`}
      />
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-[#ffb347]" />
    </span>
  );
}

/** What Tuc is assuming. Changing it is said out loud, so the conversation stays the single record. */
function Notes({ prefs, busy, onSay }: { prefs: Prefs; busy: boolean; onSay: (text: string) => void }) {
  const withCurrent = (list: number[], value: number) => (list.includes(value) ? list : [...list, value].sort((a, b) => a - b));
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="O que o Tuc anotou">
      <NoteSelect aria-label="Mês da viagem" disabled={busy} value={prefs.month} onChange={(e) => onSay(`Vou em ${MONTHS[Number(e.target.value)]}`)} className="capitalize">
        {MONTHS.map((m, i) => (
          <option key={m} value={i}>
            {m}
          </option>
        ))}
      </NoteSelect>
      <NoteSelect aria-label="Duração da viagem" disabled={busy} value={prefs.days} onChange={(e) => onSay(`${e.target.value} dias`)}>
        {withCurrent(DAYS, prefs.days).map((d) => (
          <option key={d} value={d}>
            {d} dias
          </option>
        ))}
      </NoteSelect>
      <NoteSelect aria-label="Quanto quer gastar" disabled={busy} value={prefs.budget} onChange={(e) => onSay(`Tenho R$ ${e.target.value}`)}>
        {withCurrent(BUDGETS, prefs.budget).map((b) => (
          <option key={b} value={b}>
            até {brl(b)}
          </option>
        ))}
      </NoteSelect>
    </div>
  );
}

export function Grove({
  active,
  talk,
  pending,
  autoOpen,
  resume,
  onStay,
  onSend,
  onChip,
  onOpen,
}: {
  active: boolean;
  talk: Talk;
  pending: string | null;
  autoOpen: string | null;
  resume: string | null;
  onStay: () => void;
  onSend: (text: string) => void;
  onChip: (chip: Chip) => void;
  onOpen: Open;
}) {
  const [text, setText] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const turns = useRef(0);

  // Show the start of the newest answer, not its end: Tuc's words first, then the pictures.
  useEffect(() => {
    const box = log.current;
    if (!box) return;
    const mine = box.querySelectorAll<HTMLElement>("[data-from='you']");
    const lastMine = mine[mine.length - 1];
    const behavior = turns.current ? "smooth" : "instant";
    turns.current += 1;
    const top = pending || !lastMine ? box.scrollHeight : lastMine.offsetTop - 12;
    box.scrollTo({ top: talk.messages.length > 1 || pending ? top : 0, behavior });
  }, [talk.messages.length, pending]);

  useEffect(() => {
    if (active) root.current?.focus({ preventScroll: true });
  }, [active]);

  const fresh = talk.messages.length === 1 && !pending;
  const messages = pending ? [...talk.messages, { from: "you" as const, text: pending, block: undefined }] : talk.messages;

  return (
    <section ref={root} tabIndex={-1} className="im-grove" inert={!active} aria-label="Conversa com o Tuc">
      {talk.current && <Image key={talk.current} src={worldById(talk.current)!.arrival.media.src} alt="" fill sizes="100vw" className="im-mood" />}
      <Leaves />
      <Perch />
      <div className="relative flex h-full flex-col min-[900px]:ml-auto min-[900px]:w-(--chat) min-[900px]:border-l min-[900px]:border-white/12 min-[900px]:bg-[#0b1f18]/90 min-[900px]:backdrop-blur-md">
        <ResizeHandle />
        <header className={`flex min-h-[150px] shrink-0 flex-col justify-end border-b border-white/10 pb-3 max-[899px]:pt-3 max-[899px]:pr-3 max-[899px]:pl-[146px] min-[900px]:min-h-0 min-[900px]:pt-4 min-[900px]:pb-3 ${gutter}`}>
          <p className="font-titulo text-xl leading-tight">Conversa com o Tuc</p>
          <p className="text-xs text-white/70" aria-live="polite">
            {pending ? "pensando…" : talk.current ? `falando sobre ${destination(talk.current).name}` : "seu companheiro de viagem"}
          </p>
          <div className="mt-2">
            <Notes prefs={talk.prefs} busy={!!pending} onSay={onSend} />
          </div>
          {resume && (
            <button type="button" onClick={() => onOpen(resume)} className={`mt-2 max-w-full cursor-pointer self-start truncate rounded-full border border-white/40 px-3 py-1 text-xs font-semibold hover:bg-white/10 ${ring}`}>
              ← Voltar para {destination(resume).name}
            </button>
          )}
        </header>

        <div ref={log} className={`relative flex-1 space-y-3 overflow-y-auto py-3 ${gutter}`} role="log" aria-label="Histórico da conversa">
          {messages.map((m, i) => (
            <div key={i} data-from={m.from} className={`im-rise ${m.from === "you" ? "flex justify-end" : "space-y-2"}`}>
              <p
                className={
                  m.from === "you"
                    ? "max-w-[85%] rounded-2xl rounded-br-md bg-[#ffb347] px-3.5 py-2 text-sm leading-normal font-medium text-[#12261f]"
                    : "w-fit max-w-[90%] rounded-2xl rounded-tl-md bg-[#17392d] px-3.5 py-2 text-sm leading-normal text-[#fdf6e9] ring-1 ring-white/10"
                }
              >
                {m.text}
              </p>
              {m.block && (
                <div className="max-w-[360px]">
                  <Attachment block={m.block} prefs={talk.prefs} onOpen={onOpen} />
                </div>
              )}
            </div>
          ))}
          {fresh && <Starters chips={talk.chips} onChip={onChip} />}
          {pending && (
            <p className="im-dots flex w-fit gap-1.5 rounded-full bg-[#17392d] px-4 py-3 ring-1 ring-white/10">
              <span className="sr-only">Tuc está pensando</span>
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-2 rounded-full bg-white" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </p>
          )}
        </div>

        <div className={`shrink-0 border-t border-white/10 pt-2.5 pb-3 ${gutter}`}>
          {autoOpen && (
            <div className="mb-3 overflow-hidden rounded-2xl bg-black/40">
              <div className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
                <span>Abrindo {destination(autoOpen).name}…</span>
                <button type="button" onClick={onStay} className={`cursor-pointer rounded-full border border-white/40 px-3 py-1 font-semibold ${ring}`}>
                  Ficar na conversa
                </button>
              </div>
              <div className={`im-countdown h-1 bg-[#ffb347]`} style={{ animationDuration: `${AUTO_OPEN_MS}ms` }} />
            </div>
          )}
          <div className={`${fresh ? "hidden" : "flex"} gap-1.5 overflow-x-auto pb-2.5 max-[899px]:[scrollbar-width:none]! min-[900px]:flex-wrap`} role="group" aria-label="Sugestões">
            {talk.chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                disabled={!!pending}
                onClick={() => onChip(chip)}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-semibold transition disabled:opacity-40 ${
                  chip.open ? "bg-[#ffb347] text-[#12261f]" : "border border-white/35 bg-black/20 hover:bg-white/15"
                } ${ring}`}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSend(text);
              setText("");
            }}
            className="flex gap-2"
          >
            <label htmlFor="tuc-say" className="sr-only">
              Escreva para o Tuc
            </label>
            <input
              id="tuc-say"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={200}
              autoComplete="off"
              placeholder="Escreva para o Tuc…"
              className={`${control} h-10 min-w-0 flex-1 px-4 text-base min-[900px]:text-sm placeholder:text-[#fdf6e9]/65`}
            />
            <button type="submit" disabled={!text.trim() || !!pending} className={`h-10 cursor-pointer rounded-full bg-[#ffb347] px-4 text-sm font-bold text-[#12261f] disabled:cursor-default disabled:opacity-40 ${ring}`}>
              Enviar
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
