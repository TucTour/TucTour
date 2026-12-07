"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { askAbout, initialTalk, say, type Talk } from "@/lib/immersive/conversation";
import { DEFAULT_PREFS, type Prefs } from "@/lib/tuc/engine";
import { track } from "@/lib/tuc/track";
import type { Mode } from "@/lib/tuc/trip";
import type { Scene } from "@/data/immersive/worlds";

export const MAX_COMPARE = 3;

interface Trip {
  prefs: Prefs;
  update: (patch: Partial<Prefs>) => void;
  /** Filters of the catalogue that are not part of the ranking itself. */
  region: string;
  setRegion: (region: string) => void;
  onlyFits: boolean;
  setOnlyFits: (onlyFits: boolean) => void;
  /** True once the discovery questions were answered (or skipped): the catalogue then opens filtered. */
  discovered: boolean;
  setDiscovered: (discovered: boolean) => void;
  compare: string[];
  toggleCompare: (id: string) => void;
  saved: string[];
  toggleSaved: (id: string) => void;
  /** The destination the trip is being built for. Attractions, transport and products follow it. */
  chosen: string | null;
  choose: (id: string | null) => void;
  picks: Record<string, string[]>;
  togglePick: (destinationId: string, name: string) => void;
  mode: Mode;
  setMode: (mode: Mode) => void;
  people: number;
  setPeople: (people: number) => void;
  talk: Talk;
  tucOpen: boolean;
  setTucOpen: (open: boolean) => void;
  ask: (text: string) => void;
  askScene: (id: string, scene: Scene) => void;
}

const Context = createContext<Trip | null>(null);

/** Lives in the layout, so filters, lists and the conversation survive moving between screens. */
export function TripProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [region, setRegion] = useState("");
  const [onlyFits, setOnlyFits] = useState(false);
  const [discovered, setDiscovered] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [picks, setPicks] = useState<Record<string, string[]>>({});
  const [mode, setMode] = useState<Mode>("aviao");
  const [people, setPeople] = useState(2);
  const [talk, setTalk] = useState<Talk>(initialTalk);
  const [tucOpen, setTucOpen] = useState(false);

  const update = useCallback((patch: Partial<Prefs>) => setPrefs((p) => ({ ...p, ...patch })), []);
  const toggleCompare = (id: string) =>
    setCompare((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id].slice(-MAX_COMPARE)));
  const toggleSaved = (id: string) => {
    if (!saved.includes(id)) track("quero_ir", { destino: id });
    setSaved((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  };
  const choose = (id: string | null) => setChosen(id);
  // Marking an attraction is choosing its destination: the summary never shows picks of another one.
  const togglePick = (destinationId: string, name: string) => {
    choose(destinationId);
    setPicks((all) => {
      const list = all[destinationId] ?? [];
      return { ...all, [destinationId]: list.includes(name) ? list.filter((n) => n !== name) : [...list, name] };
    });
  };
  // The panel knows the filters on screen: the conversation starts from them.
  const ask = (text: string) => setTalk((t) => say({ ...t, prefs: { ...t.prefs, ...prefs } }, text));
  const askScene = (id: string, scene: Scene) => {
    setTalk((t) => askAbout(t, id, scene));
    setTucOpen(true);
  };

  return (
    <Context value={{ prefs, update, region, setRegion, onlyFits, setOnlyFits, discovered, setDiscovered, compare, toggleCompare, saved, toggleSaved, chosen, choose, picks, togglePick, mode, setMode, people, setPeople, talk, tucOpen, setTucOpen, ask, askScene }}>
      {children}
    </Context>
  );
}

export function useTrip() {
  const trip = useContext(Context);
  if (!trip) throw new Error("useTrip outside TripProvider");
  return trip;
}
