# M2 UX fixes — rendered evidence

Synthetic-fixture Chromium captures produced by `node scripts/m2-ux-capture.mjs`
(390×844 default; 320×900 / 200% text where noted). `geometry.json` records the
measured layout facts alongside each capture. Visual baseline references are in
the v1.0 readiness gallery: `docs/screenshots/v1-readiness/visual/` and
`journeys/` (target sheet 320-dark-200, active workout logged/rest 390-dark,
saved receipt 390-dark).

| Capture | Surface / mode | Inspected result |
| --- | --- | --- |
| `target-sheet-320-dark-200.png` | Programme target sheet · 320 dark · 200% text | Title, 44px close and both actions stay visible; fields stack single-column; `Week default`/`Optional` placeholders fit horizontally; body scrolls inside the sheet (no horizontal overflow). |
| `target-sheet-390-light.png` | Programme target sheet · 390 Light · default | Two-column auto-fit grid (`144px 144px`), 44px close, unclipped placeholders and hint, actions in view. |
| `active-header-scroll-390-dark.png` | Active workout after first tick + rest dock · 390 Studio dark | Opaque bordered sticky band; dynamic offset equals measured 166px height; card header fully clear of band (`cardHeaderPartial:false`); next row clear above rest dock. |
| `active-header-scroll-390-light.png` | Same state · 390 Light | Light-theme sticky background is opaque `rgb(248, 247, 243)` with border (previously undefined token); no clipped heading. |
| `active-header-scroll-320-dark-200.png` | Same state · 320 dark · 200% text | Dynamic offset 308px, opaque band, no partial heading, next row above dock, 0 overflow. |
| `receipt-partial-390-dark.png` | Saved receipt · 390 Studio dark | `Compared with Wednesday, 1 Jul · Partial session · 1 of 10 sets logged` + `-4600 kg volume · -9 sets`; no misleading percentage. |
| `receipt-partial-390-light.png` | Saved receipt · 390 Light | Same honest partial-session copy and exact deltas. |
| `receipt-partial-320-dark-200.png` | Saved receipt · 320 dark · 200% text | Partial basis and deltas fit without horizontal overflow (`boxRight:300`). |

All eight captures have `overflow: 0` and no page errors. The History
pagination evidence is in `docs/design/m2-ux-fixes/evidence/history-scale.json`
(2,576 activities → 60 rows / 2,404 DOM nodes; 158 ms open; `Show more` 120 rows
in 268 ms).
