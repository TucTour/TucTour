# Data provenance (audit of 2026-12-04, issue #111)

Question for each field: is there a recorded reference (file, link, date) that proves where the value came
from? "No reference" does not mean the value is wrong. It means we cannot show it is right.

Categories: `official`, `estimate`, `community`, `unknown` (no reference).

| Data | Where | Category | Evidence | Engine / screen |
|---|---|---|---|---|
| Monthly rain, sun hours, water probabilities | `web/src/data/cities/*.seed.ts` (`climatologicalNormals60YearsINMET`) | unknown | Hand-written values; no file, link or date. The field name says INMET, nothing proves it | Viajômetro, planner |
| Bonito climate | `web/src/data/viajometro/cities/bonito-ms.ts` | unknown | Hand-written | Viajômetro |
| Tide height and time | `calculatePreciseDailyTide` (`daily-score-engine.ts`), `DHN_PORT_CALIBRATION` | estimate | Approximation from moon phase and hand-written port parameters. Not the Navy tide table | Viajômetro |
| Demo tide | `web/src/lib/mares.ts` | estimate | The file says it is a demo calculation | Guide page, concierge |
| Planner tide and climate | `web/src/lib/planejador-inteligente-db.ts` | estimate / unknown | Same as above | Planner |
| River flow (Foz) | `foz-do-iguacu-pr.seed.ts` | unknown | No Copel integration exists | Viajômetro |
| Weather forecast | `api/app/core/weather.py` | community model | Open-Meteo, fetched at request time | Needs the API, not deployed |
| Destination climate, daily cost, attractions | `web/src/data/tuc/destinations.ts` | estimate | The file says prices and climate are illustrative | `/viajometro/descobrir` |
| Tour prices | `*.seed.ts` (`pricingCoupleBRL`), `data/immersive/worlds.ts` | estimate | Example values (see #43) | Viajômetro, immersive |
| Hotel and flight baselines | `web/src/data/viajometro/external-intelligence.ts` | estimate | Hand-written reference values | Budget simulator |
| Profile and accessibility scores | `*.seed.ts` | unknown | Editorial, no reviewer recorded | Viajômetro, planner |
| Local rules (quotas, ICMBio permits, closures) | `*.seed.ts` (`LOCK-*`) | unknown | No link to the rule. **Safety relevant: confirm before relying** | Viajômetro |
| Photos of the 8 Tuc destinations | `web/src/data/tuc/credits.json` | community | Author, license and Commons link per file | `/viajometro/descobrir` |
| City photos | `web/src/data/viajometro/city-photos.ts` | unknown | Unsplash hotlinks, no author recorded (#31) | Viajômetro |
| Destinations from batch 1 on (drafts until reviewed) | `api/app/data/destinations.json` (`sources`) | text: community (Wikipedia, rewritten); climate: model (NASA POWER climatology at the town's coordinates); cost and scores: estimate | Article and NASA POWER links per destination; review sheet in `docs/review/` | Not served until `reviewedBy` is set |
| Guides list (Cadastur) | `planejador-inteligente-db.ts` | unknown | Text claims the 2026 open base; no file or date in the repository (#12) | Planner |

## Rule

No screen credits a source for a value without a recorded reference. `web/src/lib/source-claims.test.ts`
fails when a climate or tide claim (INMET, DHN, Copel, "dados reais", "tábua oficial") comes back. When a real
source is integrated (#129 and later), record it here and allow that one claim.

## Still open

- Cadastur claims about guides were not changed: they belong to #12 and #43.
- Field and variable names such as `climatologicalNormals60YearsINMET` still carry the old claim. Renaming is
  left to the engine decision (#110).
- Code comments that mention official sources were not rewritten.
- SEO keyword strings keep the words people search for.
