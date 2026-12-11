# Data provenance (audit of 2026-12-04, issue #111)

Question for each field: is there a recorded reference (file, link, date) that proves where the value came
from? "No reference" does not mean the value is wrong. It means we cannot show it is right.

Categories: `official`, `estimate`, `community`, `unknown` (no reference).

| Data | Where | Category | Evidence | Engine / screen |
|---|---|---|---|---|
| Weather forecast | `api/app/services/weather.py` | community model | Open-Meteo, fetched at request time (ADR 0002) | Destination forecast |
| Immersive prices, durations, map positions | `api/app/data/worlds.json`, `web/src/data/immersive/worlds.ts` | estimate | The web file says they are illustrative, not offers | Immersive visit |
| Photos of the destinations | `web/src/data/tuc/credits.json` | community | Author, license and Commons link per file | Destination pages |
| Destinations (51; 43 reviewed) | `api/app/data/destinations.json` (`sources`) | text: community (Wikipedia, rewritten); climate: model (NASA POWER climatology at the town's coordinates; the 8 oldest destinations use `climate.json`, 2016–2025, since 2026-12-10); cost and scores: estimate | Article and NASA POWER links per destination; `reviewedBy` / `reviewedAt` record who checked the text | Unreviewed ones show a warning on the page |

The effect of a wrong value on the ranking, per input: `docs/sensibilidade-fontes.md` (#247).

## Rule

No screen credits a source for a value without a recorded reference. `web/src/lib/source-claims.test.ts`
fails when a climate or tide claim (INMET, DHN, Copel, "dados reais", "tábua oficial") comes back. When a real
source is integrated (#129 and later), record it here and allow that one claim.

## Still open

- Code comments that mention official sources were not rewritten.
- SEO keyword strings keep the words people search for.
