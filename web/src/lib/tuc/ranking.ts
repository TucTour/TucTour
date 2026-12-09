// What the ranking API returns (POST /rankings), joined with the catalogue so screens read a destination, not an id.
import type { components } from "@/api/schema";
import type { Destination } from "@/data/tuc/destinations";
import { byId } from "./catalog";
import { brl, type Prefs } from "./engine";

export type Sort = "nota" | "custo" | "nome";
export type Criterion = components["schemas"]["CriterionOut"];

export interface Match {
  destination: Destination;
  score: number;
  /** Transport plus stay, per person. */
  cost: number;
  headline: string;
  criteria: Criterion[];
  /** The score of each month (January first), only when asked for. */
  scoreByMonth?: number[];
  /** The month asked for is high season (only when months were asked for): why, and a calmer month that scores higher. */
  peak?: { reason: string; betterMonth?: number | null; betterScore?: number | null };
}

/** What to rank: the preferences plus how to narrow and order the answer. */
export interface Ask {
  prefs: Prefs;
  region?: string;
  onlyFits?: boolean;
  /** Keep only destinations strong in one of the asked styles. */
  matchVibes?: boolean;
  sort?: Sort;
  /** Rank only these destinations. */
  ids?: string[];
  exclude?: string[];
  /** Destinations that share a strong style with this one. */
  similarTo?: string;
  limit?: number;
  withMonths?: boolean;
}

export const bodyOf = (a: Ask): components["schemas"]["RankingIn"] => ({
  prefs: a.prefs,
  region: (a.region || null) as Destination["region"] | null,
  only_fits: a.onlyFits ?? false,
  match_vibes: a.matchVibes ?? false,
  sort: a.sort ?? "nota",
  ids: a.ids ?? null,
  exclude: a.exclude ?? [],
  similar_to: a.similarTo ?? null,
  limit: a.limit ?? null,
  with_months: a.withMonths ?? false,
});

/** Scores this close to the leader (0-100) are a technical tie: one day or R$ 200 can swap them (#254). */
export const TIE_MARGIN = 1;

/** The others tied with the leader of a list ordered by grade. */
export const tiedWithLeader = (matches: Match[]): Match[] =>
  matches.slice(1).filter((m) => matches[0].score - m.score <= TIE_MARGIN);

/** What tells a tied destination apart from the leader: money. */
export function costGap(leader: Match, other: Match): string {
  const gap = other.cost - leader.cost;
  if (!gap) return "mesmo custo";
  return `${brl(Math.abs(gap))} mais ${gap > 0 ? "caro" : "barato"}`;
}

export const toMatches = (out: components["schemas"]["RankingOut"]): Match[] =>
  out.matches.flatMap((m) => {
    const destination = byId(m.destinationId);
    if (!destination) return []; // the catalogue the screen holds is older than the answer
    return [{ destination, score: m.score, cost: m.cost, headline: m.headline, criteria: m.criteria, scoreByMonth: m.scoreByMonth ?? undefined, peak: m.peak ?? undefined }];
  });
