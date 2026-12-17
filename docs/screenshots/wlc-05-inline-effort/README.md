# WLC-05 inline RIR/RPE logging — rendered evidence

Synthetic-athlete Chromium captures from the WLC-05 review branch (`0.17.0`,
build `ba03d7f45f29b`) against base `main` `53f6d2c2`. No real athlete data or
credentials were used. Every image below was opened and visually inspected
during implementation, including Light and Studio dark, 320/390/412 px and
200% text.

## Base `main` → WLC-05

| Surface | Before (base `main`) | After (WLC-05) |
| --- | --- | --- |
| Set rows, 390 px Light | `Set / Prev / Weight / Value / Done` | `after-rows-390-light.png`: inline `RIR` column with unrated `—` cells between Value and Done |
| Set rows, 320 px Studio dark, 200% text | five-cell stacked table | `after-rows-320-dark-200.png`: six-cell stacked table (`SET PREV RIR DONE` / `WEIGHT VALUE`), no overlap or horizontal scroll |
| Set options, 390 px Light | full inline RIR grid inside the sheet | `after-setsheet-390-light.png`: secondary `Effort · Not rated` summary + `Edit effort`; `Failure` is a separate flag |
| Set options, 320 px Studio dark, 200% text | 200% sheet grid crowded long labels | `after-setsheet-320-dark-200.png`: responsive segment columns wrap cleanly; `Edit effort` stays a 44 px target |
| Settings → Training → Workout, 390 px Light | `Logging` opened the page | `after-settings-390-light.png`: `Workout logging` group at the top with `Effort tracking` Off/RIR/RPE, `Rate warm-up sets` and `Complete set when rating effort` |

| Before — rows 390 Light | After — rows 390 Light |
| --- | --- |
| ![Before rows 390 Light](before-base-rows-390-light.png) | ![After rows 390 Light](after-rows-390-light.png) |

| Before — rows 320 dark 200% | After — rows 320 dark 200% |
| --- | --- |
| ![Before rows 320 dark 200%](before-base-rows-320-dark-200.png) | ![After rows 320 dark 200%](after-rows-320-dark-200.png) |

| Before — set sheet 390 Light | After — set sheet 390 Light |
| --- | --- |
| ![Before set sheet 390 Light](before-base-setsheet-390-light.png) | ![After set sheet 390 Light](after-setsheet-390-light.png) |

| Before — Workout settings 390 Light | After — Workout settings 390 Light |
| --- | --- |
| ![Before Workout settings 390 Light](before-base-settings-390-light.png) | ![After Workout settings 390 Light](after-settings-390-light.png) |

## Rated states, picker and modes

| RIR tone states (neutral / danger / warning / neutral), 390 Light | 320 dark 200% |
| --- | --- |
| ![Rated rows 390 Light](after-rated-rows-390-light.png) | ![Rated rows 320 dark 200%](after-rated-rows-320-dark-200.png) |

| RIR picker, 390 Light | RIR picker, 320 dark 200% |
| --- | --- |
| ![RIR picker 390 Light](after-picker-rir-390-light.png) | ![RIR picker 320 dark 200%](after-picker-rir-320-dark-200.png) |

| RPE mode rows, 390 Light | RPE picker (`10 … 6`), 390 Light |
| --- | --- |
| ![RPE rows 390 Light](after-rpe-rows-390-light.png) | ![RPE picker 390 Light](after-picker-rpe-390-light.png) |

| Off mode rows, 390 Light | Off mode set options (stored RIR 2 remains readable) |
| --- | --- |
| ![Off rows 390 Light](after-off-rows-390-light.png) | ![Off set sheet 390 Light](after-off-setsheet-390-light.png) |

## Inspected behaviour notes

- Inline effort buttons are 44×44 px; unrated is distinct from RIR 0; the
  RIR/RPE picker marks the stored half-step, closes on save, and returns focus
  to the originating cell without opening a keyboard. Clear leaves the set
  unrated; Failure toggles the independent flag without inventing a rating.
- Switching Off preserves stored ratings and hides the table effort column and
  rest-dock rating action; Set options still shows the stored rating and can
  open the picker to edit/clear it. Switching RIR ↔ RPE only changes
  presentation (same canonical `rir`/`rpe` fields).
- Warm-up rows hide the effort cell (keeping the grid slot) unless
  `Rate warm-up sets` is On. `Complete set when rating effort` is Off by
  default; when On, a valid incomplete working set completes once through the
  existing tick/rest owner, and editing a completed rating never restarts rest.
- New `js/workout/effort-picker.js` and `effort-cell.js` are in the offline
  precache; `sw.js` and `js/build-info.js` were regenerated. Browser coverage is
  in `scripts/wlc05-effort-browser-check.mjs` and the updated
  `scripts/set-row-browser-check.mjs`.
