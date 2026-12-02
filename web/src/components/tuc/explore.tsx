"use client";

import { useState } from "react";
import { DESTINATIONS, VIBES, type Destination, type Vibe } from "@/data/tuc/destinations";
import { brl } from "@/lib/tuc/engine";
import { Button, focusRing, go, Photo } from "./ui";

const field = `mt-1 block w-full rounded-lg border border-[#011e69]/20 bg-white px-3 py-2 ${focusRing}`;
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

const SORTS = {
  nome: (a: Destination, b: Destination) => a.name.localeCompare(b.name, "pt-BR"),
  menor: (a: Destination, b: Destination) => a.daily - b.daily,
  maior: (a: Destination, b: Destination) => b.daily - a.daily,
};

/** Traditional catalogue, on purpose without scores or TUC opinions: the control side of the test. */
export function Explore() {
  const [query, setQuery] = useState("");
  const [vibe, setVibe] = useState<Vibe | null>(null);
  const [region, setRegion] = useState("");
  const [max, setMax] = useState(600);
  const [sort, setSort] = useState<keyof typeof SORTS>("nome");

  const results = DESTINATIONS.filter(
    (d) =>
      plain(`${d.name} ${d.uf} ${d.tagline} ${d.attractions.map((a) => a.name).join(" ")}`).includes(plain(query.trim())) &&
      (!vibe || (d.vibes[vibe] ?? 0) >= 2) &&
      (!region || d.region === region) &&
      d.daily <= max,
  ).sort(SORTS[sort]);

  const clear = () => {
    setQuery("");
    setVibe(null);
    setRegion("");
    setMax(600);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-titulo text-3xl font-semibold">Explorar destinos</h1>

      <div className="mt-5 grid gap-4 sm:grid-cols-4">
        <label className="text-sm sm:col-span-2">
          Pesquisar
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cidade, estado ou atração" className={field} />
        </label>
        <label className="text-sm">
          Região
          <select value={region} onChange={(e) => setRegion(e.target.value)} className={field}>
            <option value="">Todas</option>
            {[...new Set(DESTINATIONS.map((d) => d.region))].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Ordenar
          <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className={field}>
            <option value="nome">Nome (A–Z)</option>
            <option value="menor">Menor diária</option>
            <option value="maior">Maior diária</option>
          </select>
        </label>
        <label className="text-sm sm:col-span-2">
          Diária até <strong>{brl(max)}</strong>
          <input type="range" min={250} max={600} step={10} value={max} onChange={(e) => setMax(Number(e.target.value))} className="mt-2 w-full accent-[#b84209]" />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Categorias">
        <Button variant="chip" pressed={!vibe} onClick={() => setVibe(null)}>
          Todos
        </Button>
        {(Object.keys(VIBES) as Vibe[]).map((v) => (
          <Button key={v} variant="chip" pressed={vibe === v} onClick={() => setVibe(v)}>
            {VIBES[v]}
          </Button>
        ))}
      </div>

      <p className="mt-6 text-sm" aria-live="polite">
        {results.length} {results.length === 1 ? "destino" : "destinos"}
      </p>

      {results.length ? (
        <ul className="mt-3 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((d) => (
            <li key={d.id}>
              <button type="button" onClick={() => go(`destino/${d.id}`)} className={`w-full cursor-pointer rounded-2xl text-left ${focusRing}`}>
                <Photo src={d.gallery[0]} alt="" className="aspect-[4/3] rounded-2xl" sizes="(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw" />
                <span className="font-titulo mt-2 block text-lg font-semibold">
                  {d.name}, {d.uf}
                </span>
                <span className="block text-sm text-[#011e69]/70">{d.tagline}</span>
                <span className="mt-1 block text-sm font-semibold">Diária média {brl(d.daily)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl bg-white p-8 text-center">
          <p>Nenhum destino com esses filtros.</p>
          <Button variant="ghost" className="mt-4" onClick={clear}>
            Limpar filtros
          </Button>
        </div>
      )}

      <p className="mt-10 text-center">
        Muitas opções?{" "}
        <button type="button" onClick={() => go("")} className={`cursor-pointer font-semibold underline ${focusRing}`}>
          Peça ajuda ao TUC
        </button>
      </p>
    </section>
  );
}
