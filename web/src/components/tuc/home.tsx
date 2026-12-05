"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { postInterpret } from "@/api/client";
import { byId, DESTINATIONS, MONTHS, ORIGINS, type Destination, type OriginId } from "@/data/tuc/destinations";
import { brl, intentFromPreferences, interpret, nextHoliday, rank, tripCost, type Intent, type Prefs } from "@/lib/tuc/engine";
import { Button, focusRing, go, Photo } from "./ui";

const INTENTS = [
  "Quero viajar, mas ainda não sei para onde",
  "Quero conhecer lugares próximos",
  "Quero viajar gastando pouco",
  "Quero uma viagem romântica",
  "Quero descansar durante alguns dias",
  "Quero conhecer destinos diferentes",
];

export function Home({
  prefs,
  update,
  start,
}: {
  prefs: Prefs;
  update: (patch: Partial<Prefs>) => void;
  start: (intent: Intent) => void;
}) {
  const [text, setText] = useState("");
  const [today] = useState(() => new Date());
  const [reading, setReading] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // The model reads the sentence; without it (down, slow, no quota) the predefined rules do.
  const read = async (sentence: string) => {
    setReading(true);
    const preferences = await postInterpret(sentence).then(
      (r) => r.preferences,
      () => null,
    );
    // Left the screen while waiting: do not pull the traveller back.
    if (!mounted.current) return;
    setReading(false);
    start(preferences ? intentFromPreferences(preferences) : interpret(sentence));
  };

  const holiday = nextHoliday(today);
  const month = (today.getMonth() + 1) % 12;
  const secret = byId("urubici")!;
  // The three suggestions must be three different places; the bargain is chosen first.
  const others = DESTINATIONS.filter((d) => d.id !== secret.id);
  const inSeason = others.filter((d) => d.bestMonths.includes(month));
  const cost = (d: Destination) => tripCost(d, { origin: prefs.origin, days: 4 }).total;
  const cheap = [...(inSeason.length ? inSeason : others)].sort((a, b) => cost(a) - cost(b))[0];
  const holidayPick = rank({ ...prefs, month: holiday.month, days: 4, vibes: [] }).find(
    (m) => m.destination.id !== secret.id && m.destination.id !== cheap.id,
  )!.destination;

  const open = (id: string, patch: Partial<Prefs>) => {
    update(patch);
    go(`destino/${id}`);
  };

  const offers = [
    {
      id: holidayPick.id,
      kicker: `Próximo feriado · ${holiday.name}`,
      title: `Nesse feriado, eu iria para ${holidayPick.name}`,
      text: `Cai em ${holiday.label}. ${holidayPick.tagline}.`,
      patch: { month: holiday.month, days: 4 },
    },
    {
      id: cheap.id,
      kicker: `Oportunidade em ${MONTHS[month]}`,
      title: `${cheap.name} por cerca de ${brl(cost(cheap))}`,
      text: `4 dias por pessoa, saindo de ${ORIGINS[prefs.origin].name}.`,
      patch: { month, days: 4 },
    },
    {
      id: secret.id,
      kicker: "Talvez você não conheça",
      title: `${secret.name}, ${secret.uf}`,
      text: secret.tagline,
      patch: {},
    },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Photo src="/tuc/urubici.jpg" alt="Serra Catarinense acima das nuvens" className="!absolute inset-0 -z-20" priority />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#011038]/95 via-[#011038]/75 to-[#011038]/30" />
        <div className="mx-auto max-w-6xl px-4 py-14 text-white sm:py-20">
          <div className="flex items-end gap-4">
            <Image src="/viajometro/tuc-emblem-official.png" alt="Tuc voando" width={120} height={108} className="h-auto w-20 sm:w-28" />
            <p className="font-titulo pb-2 text-lg sm:text-2xl">Olá! Eu sou o TUC.</p>
          </div>
          <h1 className="font-titulo mt-4 max-w-2xl text-4xl leading-tight font-semibold text-balance sm:text-6xl">
            Vamos encontrar sua próxima aventura?
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">
            Não precisa saber o destino. Me conta o que você quer sentir, eu cuido de achar o lugar.
          </p>

          <p id="tuc-privacy" className="mt-8 max-w-2xl text-sm text-white/85">
            Não escreva dados pessoais, como nome, telefone ou documento: a frase pode ser lida por um serviço de IA
            externo.
          </p>
          <form
            className="mt-2 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim() && !reading) void read(text.trim());
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label="Conte ao TUC o que você procura"
              placeholder="Ex.: 5 dias em julho, a dois, com 4 mil"
              aria-describedby="tuc-privacy"
              maxLength={300}
              className={`min-w-0 flex-1 rounded-xl px-4 py-3 text-[#011e69] placeholder:text-[#011e69]/50 ${focusRing}`}
            />
            <Button type="submit" variant="hot" disabled={!text.trim() || reading}>
              {reading ? "Lendo…" : "Descobrir"}
            </Button>
          </form>

          <ul className="mt-5 flex max-w-3xl flex-wrap gap-2">
            {INTENTS.map((phrase) => (
              <li key={phrase}>
                <button
                  type="button"
                  disabled={reading}
                  onClick={() => start(interpret(phrase))}
                  className={`cursor-pointer rounded-full border border-white/40 bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur hover:bg-white hover:text-[#011e69] ${focusRing}`}
                >
                  {phrase}
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => go("experiencias")}
            className={`mt-6 block cursor-pointer text-left font-semibold underline underline-offset-4 ${focusRing}`}
          >
            Já está na Paraíba? Procure passeios perto de você
          </button>

          <label className="mt-6 flex items-center gap-2 text-sm text-white/80">
            Saindo de
            <select
              value={prefs.origin}
              onChange={(e) => update({ origin: e.target.value as OriginId })}
              className={`rounded-lg bg-white px-2 py-1 font-semibold text-[#011e69] ${focusRing}`}
            >
              {Object.entries(ORIGINS).map(([id, o]) => (
                <option key={id} value={id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-titulo text-2xl font-semibold sm:text-3xl">Enquanto você pensa, já olhei o calendário</h2>
        <div className="mt-8 space-y-10">
          {offers.map((o, i) => {
            const d = byId(o.id)!;
            return (
              <article key={o.kicker} className={`flex flex-col gap-5 sm:items-center sm:gap-10 ${i % 2 ? "sm:flex-row-reverse" : "sm:flex-row"}`}>
                <Photo src={d.gallery[i === 2 ? 1 : 0]} alt={d.name} className="aspect-[16/10] rounded-3xl sm:w-3/5" sizes="(min-width: 640px) 60vw, 100vw" />
                <div className="sm:w-2/5">
                  <p className="text-sm font-semibold tracking-wide text-[#b84209] uppercase">{o.kicker}</p>
                  <h3 className="font-titulo mt-2 text-2xl leading-snug font-semibold">{o.title}</h3>
                  <p className="mt-2 text-[#011e69]/80">{o.text}</p>
                  <Button variant="ghost" className="mt-4" onClick={() => open(o.id, o.patch)}>
                    Conhecer {d.name}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
