# Tuc behaviours removed from the rig (for a future review)

The rig (`web/src/components/hybrid/tuc-rig.tsx`) still carried animations from the screens deleted in #158.
Nothing in the current app triggered them, so they were removed on 2026-12-08. This file records what was lost,
to decide later whether any of it should come back.

## Nothing similar exists today

| Removed | What it did | Used by (before #158) |
|---|---|---|
| `hover_flight` | Took off, hovered flapping for about 2 s, landed softly on the same spot | "Meet Tuc" page |
| `happy_hop` | Three rhythmic hops with open wings and happy eyes | "Meet Tuc" page |
| `playful_bow` | A bow with the wings slightly open | "Meet Tuc" page |
| `expressiveGaze`, `lookOffset` | Head, body, tail and pupils followed the cursor or touch | "Meet Tuc" page, family nest |
| `isHovered` | Head tilted when the pointer was over him | old mascot guide |
| `nestMode`, `frontTurn` | Seated pose in a nest: wings kept folded, body turned to the front | family nest |
| `phaseOffset` | Desynchronised the chicks so they did not move in unison | family nest |

## Partly covered today

| Removed | What it did | What the app does now |
|---|---|---|
| `affection` | Tuc and Tuca leaned in and touched beaks | Hearts rise between them (`tuc-companion.tsx`) |
| `family_celebrate` | The family jumped together when someone arrived | Tuca and the chicks fly and perch with Tuc, without celebrating |
| `chick_playful` | Independent little hops and wing flutters for the chicks | Chicks use the same idle list as the adults |

## How to get the code back

- The rig with every behaviour: `git show b4c9c03:web/src/components/hybrid/tuc-rig.tsx`
- The screens that drove them:
  - `git show 4d58f92^:web/src/components/viajometro/ConhecaOTucPage.tsx`
  - `git show 4d58f92^:web/src/components/viajometro/TucFamilyNest.tsx`
  - `git show 4d58f92^:web/src/components/viajometro/TucMascotGuide.tsx`

The `.claude/specs/hybrid-frontend/spec.md` lists Tuc "antics" among what was left out of the hybrid model.
