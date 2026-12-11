---
slug: mvp-lancamento
status: ready
revision_count: 1
created: 2026-12-11
issue: milestone "MVP 26/12"
---

# MVP launch on 2026-12-26

## Objetivo

Release TucTour to 20 to 30 travellers (#97) on 2026-12-26. Each requirement is detailed in its issue; the issue's "Critério de pronto" is the acceptance test.

## Requisitos

- [ ] REQ-1: API lives in its own repository and deploys from it (#277). Do this first.
- [ ] REQ-2: database backup with tested restore, rotated keys, web and API auto-deploy, reviewed legal texts (#81, #77, #44, #43).
- [ ] REQ-3: all of phase 2: score (#271 to #274), group composition (#229), season (#243, #130), travel effort (#245, #127).
- [ ] REQ-4: new discovery form, list filters follow it (#278).
- [ ] REQ-5: "Passeios perto de você" hidden (#279).
- [ ] REQ-6: reworked comparison (#280).
- [ ] REQ-7: city page redesign (#34).
- [ ] REQ-8: suggested, shareable itinerary (#281) with times and distances (#282).
- [ ] REQ-9: mosaic map (#283).
- [ ] REQ-10: goal-based Tuc movement (#284).
- [ ] REQ-11: admin login and destination screens (#203, #204, #205).
- [ ] REQ-12: optional Google login to save destinations, itinerary and answers, with account deletion (#95).
- [ ] REQ-13: affiliate links with click count (#96).

## Critérios de concluído

- Gates in each repository's `CLAUDE.md` green.
- Affected flows walked in the browser, phone and desktop.
- Code frozen on 12-23; 12-24 and 12-25 for testing and fixes.

## Decisões

- Phase 2 goes in whole.
- Repositories are split before launch (chosen against the recommendation to wait).
- Tuc changes place only when its goal changes; in place it keeps animating.
- Map: real Brazil outline filled with azulejo tiles.
- Assumido: this repository keeps the web app and the issues; the API moves out with its history.
- Assumido: comparison shows per-criterion grades, highlights differences, no horizontal scroll on phones.
- Assumido: affiliate code ships without ids until accounts exist.

## Fora de escopo

- Guides, bookings, commission, payments.
- Place curation and photo upload in admin (#206, #207).
- "Passeios perto de você" content (#116).

## Riscos

- Estimate is about 168 h against about 96 h of development from 12-12 to 12-23 at 8 h a day. Checkpoint on 12-17; cut order: #245, #282, #274, #243.
- #204 writes to the production database: run only after #81, with authorization.
- The split can break the production deploy: delete nothing until the new repository is published and checked.
- Vercel's free plan may not allow affiliate links: check before adding ids.

## Em aberto

- Which form items go in (#278), by 12-14 → recommended: all five.
- Source of times and distances (#282), by 12-17 → recommended: only the 5 destinations with immersive visit.

## Log da entrevista

- grill-me (2026-12-11): 22 questions in two rounds. 8 h a day minimum, one developer. Launch is a closed test. Admin limited to #204 and #205. Traveller and admin login. #278 and #282 left open with dates.
