// Types and labels of the Viajômetro destinations. The destinations themselves come from the API (GET /destinations).

export type Vibe = "praia" | "natureza" | "serra" | "romance" | "descanso" | "aventura" | "cultura" | "gastronomia";
export type Profile = "casal" | "familia" | "amigos" | "solo";

export const VIBES: Record<Vibe, string> = {
  praia: "Praia",
  natureza: "Natureza",
  serra: "Serra e friozinho",
  romance: "Romance",
  descanso: "Descanso",
  aventura: "Aventura",
  cultura: "História e cultura",
  gastronomia: "Boa mesa",
};

export const PROFILES: Record<Profile, string> = {
  casal: "Casal",
  familia: "Família com crianças",
  amigos: "Amigos",
  solo: "Só eu",
};

export const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

/** Departure city. The list comes from the API (GET /origins). */
export interface Origin {
  id: string;
  name: string;
  lat: number;
  lng: number;
}
export type OriginId = string;

/** Item that may be especially good for some profiles. */
export interface Pick {
  name: string;
  text: string;
  for?: Profile[];
}

export interface Destination {
  id: string;
  /** Where the content came from; empty until someone has recorded it. */
  sources?: { label: string; url: string }[];
  /** Named person who reviewed the content, with the date (YYYY-MM-DD). */
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  name: string;
  uf: string;
  region: "Sul" | "Sudeste" | "Centro-Oeste" | "Nordeste";
  lat: number;
  lng: number;
  tagline: string;
  /** Less obvious destination, surfaced when the traveller wants something new. */
  hidden?: boolean;
  /** Illustrative daily cost per person (lodging, food, local transport). */
  daily: number;
  minDays: number;
  vibes: Partial<Record<Vibe, 1 | 2 | 3>>;
  fit: Record<Profile, 1 | 2 | 3>;
  /** Mean temperature (°C) and rain (mm), January first. */
  temps: number[];
  rain: number[];
  /** 0 = January. */
  bestMonths: number[];
  gallery: string[];
  story: string;
  culture: string;
  attractions: Pick[];
  food: Pick[];
  intro: Record<Profile, string>;
}
