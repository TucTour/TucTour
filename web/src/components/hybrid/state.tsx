"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { contextOf, initialTalk, replied, said, unanswered, type Talk } from "@/lib/immersive/conversation";
import { currentMonth, DEFAULT_PREFS, groupSize, patchPrefs, type Prefs } from "@/lib/tuc/engine";
import { getNearestOrigin, postReply } from "@/api/client";
import { tucReact } from "@/lib/tuc/reactions";
import { track } from "@/lib/tuc/track";
import { byId } from "@/lib/tuc/catalog";
import type { Comfort } from "@/lib/tuc/facts";
import type { Mode } from "@/lib/tuc/trip";
import { isDays, isMaybeString, isPicks, isStringList } from "@/lib/tuc/stored";
import { useStored } from "./use-stored";
import { worldById, type Scene } from "@/data/immersive/worlds";

export const MAX_COMPARE = 3;

interface Trip {
  prefs: Prefs;
  update: (patch: Partial<Prefs>) => void;
  /** Back to the default preferences, keeping the departure city and going back to the current month. */
  resetPrefs: (origin: Prefs["origin"]) => void;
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
  /** Day (1-based) the traveller chose for a marked place; places not listed here are spread automatically. */
  assigned: Record<string, Record<string, number>>;
  setDay: (destinationId: string, name: string, day: number | null) => void;
  resetDays: (destinationId: string) => void;
  /** Where each city is in the four-step journey (0 know, 1 explore, 2 arrive, 3 summary). */
  steps: Record<string, number>;
  setStep: (destinationId: string, step: number) => void;
  comfort: Comfort;
  setComfort: (comfort: Comfort) => void;
  mode: Mode;
  setMode: (mode: Mode) => void;
  /** How many travel: the size of the group in the preferences. */
  people: number;
  talk: Talk;
  /** Tuc is answering: one message at a time, so each reply sees the one before. */
  thinking: boolean;
  tucOpen: boolean;
  setTucOpen: (open: boolean) => void;
  ask: (text: string) => void;
  askScene: (id: string, scene: Scene | null) => void;
}

const Context = createContext<Trip | null>(null);

const NONE: string[] = [];
const known = (ids: string[]) => ids.filter((id) => byId(id));
const NO_PICKS: Record<string, string[]> = {};
const NO_DAYS: Record<string, Record<string, number>> = {};

/** Lives in the layout, so filters, lists and the conversation survive moving between screens. */
export function TripProvider({ children }: { children: ReactNode }) {
  const [chosenPrefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  // Until the traveller picks a month, it is the real one (the server snapshot only covers the first paint).
  const now = useSyncExternalStore(() => () => {}, currentMonth, () => DEFAULT_PREFS.month);
  const [pickedMonth, setPickedMonth] = useState<number | null>(null);
  const pickedOrigin = useRef(false);
  const prefs = useMemo<Prefs>(() => ({ ...chosenPrefs, month: pickedMonth ?? now }), [chosenPrefs, pickedMonth, now]);
  const [region, setRegion] = useState("");
  const [onlyFits, setOnlyFits] = useState(false);
  const [discovered, setDiscovered] = useState(false);
  // Lists and itinerary survive closing the tab; the filters and the conversation do not.
  // A destination stored by an earlier visit may have left the catalogue since: screens never see it.
  const [storedCompare, setCompare] = useStored("compare", NONE, isStringList);
  const [storedSaved, setSaved] = useStored("saved", NONE, isStringList);
  const [storedChosen, setChosen] = useStored<string | null>("chosen", null, isMaybeString);
  const compare = known(storedCompare);
  const saved = known(storedSaved);
  const chosen = storedChosen && byId(storedChosen) ? storedChosen : null;
  const [picks, setPicks] = useStored("picks", NO_PICKS, isPicks);
  const [assigned, setAssigned] = useStored("days", NO_DAYS, isDays);
  const [steps, setSteps] = useState<Record<string, number>>({});
  const [comfort, setComfort] = useState<Comfort>("medio");
  const [mode, setMode] = useState<Mode>("aviao");
  const people = groupSize(chosenPrefs.group);
  const [talk, setTalk] = useState<Talk>(initialTalk);
  const [thinking, setThinking] = useState(false);
  const busy = useRef(false);
  const [tucOpen, setTucOpen] = useState(false);

  const update = useCallback((patch: Partial<Prefs>) => {
    if (patch.month !== undefined) setPickedMonth(patch.month);
    if (patch.origin !== undefined) pickedOrigin.current = true;
    setPrefs((p) => patchPrefs(p, patch));
  }, []);

  const resetPrefs = useCallback((origin: Prefs["origin"]) => {
    pickedOrigin.current = true;
    setPickedMonth(null);
    setPrefs({ ...DEFAULT_PREFS, origin });
  }, []);

  // Where the traveller is leaving from comes from the server's view of the request; a choice made meanwhile wins.
  useEffect(() => {
    let live = true;
    fetch("/api/geo")
      .then((res) => (res.ok ? (res.json() as Promise<{ lat: number | null; lng: number | null }>) : null))
      .then((geo) => (geo && geo.lat !== null && geo.lng !== null ? getNearestOrigin(geo.lat, geo.lng) : null))
      .then((origin) => {
        if (live && origin && !pickedOrigin.current) setPrefs((p) => ({ ...p, origin: origin.id }));
      })
      .catch(() => {}); // no answer: the default stays
    return () => { live = false; };
  }, []);
  const toggleCompare = (id: string) =>
    setCompare((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...known(list), id].slice(-MAX_COMPARE)));
  const toggleSaved = (id: string) => {
    if (!saved.includes(id)) {
      track("quero_ir", { destino: id });
      tucReact({ kind: "saved", name: byId(id)?.name ?? id });
    }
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
  const setDay = (destinationId: string, name: string, day: number | null) =>
    setAssigned((all) => {
      const next = { ...all[destinationId] };
      if (day === null) delete next[name];
      else next[name] = day;
      return { ...all, [destinationId]: next };
    });
  const resetDays = (destinationId: string) => setAssigned((all) => ({ ...all, [destinationId]: {} }));
  const setStep = (destinationId: string, step: number) => setSteps((all) => ({ ...all, [destinationId]: step }));
  const send = (next: Talk, request: { text: string } | { about: { destination: string; scene: string | null } }) => {
    busy.current = true;
    setThinking(true);
    setTalk(next);
    postReply({ context: contextOf(next), ...request })
      .then((reply) => setTalk((t) => replied(t, reply)))
      .catch(() => setTalk(unanswered))
      .finally(() => {
        busy.current = false;
        setThinking(false);
      });
  };
  // The panel knows the filters on screen: the conversation starts from them.
  const onScreen = () => ({ ...talk, prefs: { ...talk.prefs, ...prefs } });
  const ask = (text: string) => {
    if (!busy.current) send(said(onScreen(), text), { text });
  };
  const askScene = (id: string, scene: Scene | null) => {
    // Only some cities have a conversation world; for the others the panel opens on the general talk.
    if (worldById(id) && !busy.current) send(onScreen(), { about: { destination: id, scene: scene?.id ?? null } });
    setTucOpen(true);
  };

  return (
    <Context value={{ prefs, update, resetPrefs, region, setRegion, onlyFits, setOnlyFits, discovered, setDiscovered, compare, toggleCompare, saved, toggleSaved, chosen, choose, picks, togglePick, assigned, setDay, resetDays, steps, setStep, comfort, setComfort, mode, setMode, people, talk, thinking, tucOpen, setTucOpen, ask, askScene }}>
      {children}
    </Context>
  );
}

export function useTrip() {
  const trip = useContext(Context);
  if (!trip) throw new Error("useTrip outside TripProvider");
  return trip;
}
