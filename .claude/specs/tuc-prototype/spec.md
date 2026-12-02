# TUC concierge prototype (`/tuc`)

Status: superseded by `viajometro-concierge` (module now at `/viajometro/descobrir`)

## Goal
Clickable, front-end only prototype to test three hypotheses: (1) an AI-led experience beats a catalogue,
(2) personalised tourism content does not need to be a chat, (3) travellers discover places they did not know.

## Scope
One route `/tuc` (hash views, browser back works): home, guided discovery, Viagômetro + comparison,
destination page, traditional catalogue. Mock data for 8 destinations; Gramado, Florianópolis and Foz are the showcase.

Out of scope: backend, real AI, booking, persistence across reloads, changes to existing routes.

## Assumed
- Lives inside `web/` but isolated (`components/tuc`, `lib/tuc`, `data/tuc`, `public/tuc`); `noindex`.
- Name "Viagômetro" as written in the request (the product brand is "Viajômetro").
- Prices and climate numbers are illustrative and labelled as such on screen.
- Photos are real, from Wikimedia Commons, credited on screen.

## Acceptance
- Journey works end to end: home → intent → questions → recommendations → compare → destination → catalogue.
- Content order and picks change with the traveller profile.
- TUC volunteers suggestions and offers alternatives when budget or month do not fit.
- `npm run check` and `npm run build` pass; journey exercised in a real browser, desktop and mobile.
