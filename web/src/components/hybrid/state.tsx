"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { askAbout, initialTalk, say, type Talk } from "@/lib/immersive/conversation";
import { DEFAULT_PREFS, type Prefs } from "@/lib/tuc/engine";
import { track } from "@/lib/tuc/track";
import type { Scene } from "@/data/immersive/worlds";

export const MAX_COMPARE = 3;

interface Trip {
  prefs: Prefs;
  update: (patch: Partial<Prefs>) => void;
  compare: string[];
  toggleCompare: (id: string) => void;
  saved: string[];
  toggleSaved: (id: string) => void;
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
  const [compare, setCompare] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [talk, setTalk] = useState<Talk>(initialTalk);
  const [tucOpen, setTucOpen] = useState(false);

  const update = useCallback((patch: Partial<Prefs>) => setPrefs((p) => ({ ...p, ...patch })), []);
  const toggleCompare = (id: string) =>
    setCompare((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id].slice(-MAX_COMPARE)));
  const toggleSaved = (id: string) => {
    if (!saved.includes(id)) track("quero_ir", { destino: id });
    setSaved((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  };
  // The panel knows the filters on screen: the conversation starts from them.
  const ask = (text: string) => setTalk((t) => say({ ...t, prefs: { ...t.prefs, ...prefs } }, text));
  const askScene = (id: string, scene: Scene) => {
    setTalk((t) => askAbout(t, id, scene));
    setTucOpen(true);
  };

  return (
    <Context value={{ prefs, update, compare, toggleCompare, saved, toggleSaved, talk, tucOpen, setTucOpen, ask, askScene }}>
      {children}
    </Context>
  );
}

export function useTrip() {
  const trip = useContext(Context);
  if (!trip) throw new Error("useTrip outside TripProvider");
  return trip;
}
