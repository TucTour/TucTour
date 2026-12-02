"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import credits from "@/data/tuc/credits.json";
import { byId } from "@/data/tuc/destinations";
import { DEFAULT_PREFS, type Intent, type Prefs } from "@/lib/tuc/engine";
import { DestinationView } from "./destination-view";
import { Discover } from "./discover";
import { Explore } from "./explore";
import { Home } from "./home";
import { Compare, Viagometro } from "./viagometro";
import { focusRing, go } from "./ui";

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

/** Hash routing keeps all state in one mounted tree and makes the browser back button work. */
const useRoute = () =>
  useSyncExternalStore<string | null>(subscribe, () => window.location.hash.replace(/^#\/?/, ""), () => null);

export function TucApp() {
  const route = useRoute();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [plan, setPlan] = useState<Record<string, string[]>>({});

  // Braces matter: recent Chrome returns a promise from scrollTo, which React would treat as a cleanup.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [route]);

  // Server render has no hash and no clock: paint only on the client.
  if (route === null) return <main className="min-h-screen bg-[#fcf9f2]" />;

  const update = (patch: Partial<Prefs>) => setPrefs((p) => ({ ...p, ...patch }));
  const toggleCompare = (id: string) =>
    setCompare((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id].slice(-3)));

  const [view, arg] = route.split("/");
  const destination = view === "destino" ? byId(arg) : undefined;
  const traditional = view === "explorar";

  let screen;
  if (view === "descobrir") {
    screen = <Discover key={intent?.reply} intent={intent} prefs={prefs} update={update} />;
  } else if (view === "viagometro") {
    screen = <Viagometro prefs={prefs} update={update} compare={compare} toggleCompare={toggleCompare} />;
  } else if (view === "comparar") {
    screen = <Compare prefs={prefs} compare={compare} toggleCompare={toggleCompare} />;
  } else if (destination) {
    screen = (
      <DestinationView
        key={destination.id}
        destination={destination}
        prefs={prefs}
        update={update}
        saved={saved.includes(destination.id)}
        toggleSaved={() =>
          setSaved((l) => (l.includes(destination.id) ? l.filter((x) => x !== destination.id) : [...l, destination.id]))
        }
        chosen={plan[destination.id] ?? []}
        toggleExperience={(name) =>
          setPlan((all) => {
            const list = all[destination.id] ?? [];
            return { ...all, [destination.id]: list.includes(name) ? list.filter((x) => x !== name) : [...list, name] };
          })
        }
        compare={compare}
        toggleCompare={toggleCompare}
      />
    );
  } else if (traditional) {
    screen = <Explore />;
  } else {
    screen = (
      <Home
        prefs={prefs}
        update={update}
        start={(next) => {
          // A new discovery starts clean, keeping only where the traveller leaves from.
          setPrefs({ ...DEFAULT_PREFS, origin: prefs.origin, ...next.patch });
          setIntent(next);
          go("descobrir");
        }}
      />
    );
  }

  const tab = (active: boolean) =>
    `cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold sm:px-4 ${focusRing} ${active ? "bg-[#011e69] text-white" : "text-[#011e69]"}`;

  return (
    <div className="min-h-screen bg-[#fcf9f2] text-[#011e69]">
      <header className="sticky top-0 z-30 border-b border-[#011e69]/10 bg-[#fcf9f2]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <button type="button" onClick={() => go("")} className={`flex cursor-pointer items-center gap-2 ${focusRing}`}>
            <Image src="/viajometro/tuc-perched-official.png" alt="" width={34} height={32} />
            <span className="font-titulo text-xl font-semibold">TUC</span>
          </button>
          <nav aria-label="Modo de navegação" className="order-last flex w-full justify-center gap-1 rounded-full bg-white p-1 shadow-sm sm:order-none sm:mx-auto sm:w-auto">
            <button type="button" onClick={() => go("")} className={tab(!traditional)} aria-current={!traditional}>
              Com o TUC
            </button>
            <button type="button" onClick={() => go("explorar")} className={tab(traditional)} aria-current={traditional}>
              Explorar sozinho
            </button>
          </nav>
          <button type="button" onClick={() => go("viagometro")} className={`ml-auto cursor-pointer text-sm font-semibold underline-offset-4 hover:underline sm:ml-0 ${focusRing}`}>
            Viagômetro
            {saved.length > 0 && <span className="ml-3 text-[#b84209]">♥ {saved.length}</span>}
          </button>
        </div>
      </header>

      <main>{screen}</main>

      <footer className="mx-auto max-w-6xl px-4 py-8 text-sm text-[#011e69]/70">
        <p>Protótipo demonstrativo: preços, clima e recomendações são fictícios ou aproximados. Nada é reservado.</p>
        <details className="mt-2">
          <summary className="cursor-pointer">Créditos das fotos (Wikimedia Commons)</summary>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {credits.map((c) => (
              <li key={c.file}>
                <a href={c.source} target="_blank" rel="noreferrer" className="underline">
                  {c.artist}
                </a>{" "}
                · {c.license}
              </li>
            ))}
          </ul>
        </details>
      </footer>
    </div>
  );
}
