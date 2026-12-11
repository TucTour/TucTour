/** A destination as flat form values and back. The API validates; this only splits text. */
import type { components } from "@/api/schema";

export type Destination = components["schemas"]["DestinationIn"];
export type Values = Record<string, string>;

export const PROFILES = ["casal", "familia", "amigos", "solo"] as const;
export const VIBES = ["praia", "natureza", "serra", "romance", "descanso", "aventura", "cultura", "gastronomia"] as const;
export const REGIONS = ["Sul", "Sudeste", "Centro-Oeste", "Nordeste"] as const;

type Pick = Destination["attractions"][number];

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);
const parts = (line: string) => line.split("|").map((p) => p.trim());
const numbers = (text: string) => text.split(/[,;\s]+/).filter(Boolean).map(Number);
// An empty field must be refused by the API, not read as zero.
const number = (text: string) => (text.trim() === "" ? NaN : Number(text));

const writePicks = (picks: Pick[]) => picks.map((p) => `${p.name} | ${(p.for ?? []).join(", ")} | ${p.text}`).join("\n");

function readPicks(text: string): Pick[] {
  return lines(text).map((line) => {
    const [name, profiles = "", ...rest] = parts(line);
    const chosen = profiles.split(",").map((p) => p.trim()).filter(Boolean) as NonNullable<Pick["for"]>;
    return { name, text: rest.join(" | "), ...(chosen.length ? { for: chosen } : {}) };
  });
}

export function toValues(d: Destination): Values {
  const v: Values = {
    id: d.id, name: d.name, uf: d.uf, region: d.region, lat: String(d.lat), lng: String(d.lng),
    tagline: d.tagline, hidden: d.hidden ? "on" : "", daily: String(d.daily), minDays: String(d.minDays),
    story: d.story, culture: d.culture, temps: d.temps.join(", "), rain: d.rain.join(", "),
    gallery: d.gallery.join("\n"), attractions: writePicks(d.attractions), food: writePicks(d.food),
    sources: (d.sources ?? []).map((s) => `${s.label} | ${s.url}`).join("\n"),
  };
  for (const vibe of VIBES) v[`vibes.${vibe}`] = String(d.vibes[vibe] ?? "");
  for (const p of PROFILES) {
    v[`fit.${p}`] = String(d.fit[p] ?? "");
    v[`intro.${p}`] = d.intro[p] ?? "";
  }
  // The order is the season's ("nov, dez, jan"), which checkboxes cannot show.
  v.monthOrder = d.bestMonths.join(",");
  for (let m = 0; m < 12; m++) v[`bestMonths.${m}`] = d.bestMonths.includes(m) ? "on" : "";
  return v;
}

function months(v: Values): number[] {
  const checked = Array.from({ length: 12 }, (_, m) => m).filter((m) => v[`bestMonths.${m}`] === "on");
  const known = numbers(v.monthOrder ?? "").filter((m) => checked.includes(m));
  return [...known, ...checked.filter((m) => !known.includes(m))];
}

export function fromValues(v: Values): Destination {
  const text = (key: string) => (v[key] ?? "").trim();
  return {
    id: text("id"),
    name: text("name"),
    uf: text("uf").toUpperCase(),
    region: text("region") as Destination["region"],
    lat: number(text("lat")),
    lng: number(text("lng")),
    tagline: text("tagline"),
    hidden: v.hidden === "on",
    daily: number(text("daily")),
    minDays: number(text("minDays")),
    vibes: Object.fromEntries(VIBES.filter((k) => text(`vibes.${k}`)).map((k) => [k, Number(text(`vibes.${k}`))])) as Destination["vibes"],
    fit: Object.fromEntries(PROFILES.map((p) => [p, number(text(`fit.${p}`))])) as Destination["fit"],
    temps: numbers(text("temps")),
    rain: numbers(text("rain")),
    bestMonths: months(v),
    gallery: lines(text("gallery")),
    story: text("story"),
    culture: text("culture"),
    attractions: readPicks(text("attractions")),
    food: readPicks(text("food")),
    intro: Object.fromEntries(PROFILES.map((p) => [p, text(`intro.${p}`)])) as Destination["intro"],
    sources: lines(text("sources")).map((line) => {
      const all = parts(line);
      return { label: all.slice(0, -1).join(" | "), url: all[all.length - 1] };
    }),
  };
}

export const emptyValues = (): Values => ({ region: "Sul" });
