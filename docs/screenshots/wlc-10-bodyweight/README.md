# WLC-10 bodyweight entry — rendered evidence

Synthetic-athlete Chromium captures from the WLC-10 local review branch. No real
athlete data was used. All captures were opened and visually inspected before
publication; the 320px Studio dark 200% set-sheet captures show whole labels
(Failure no longer breaks mid-word) and the full sheet with no horizontal
overflow.

## Base `main` (`53f6d2c2`) → WLC-10 branch

| Surface | Before (base `main`) | After (WLC-10) |
| --- | --- | --- |
| Reverse Crunch, 390px Light, blank row | `Weight`, `Value`, and a weight input were rendered | [after-reverse-crunch-390-light.png](after-reverse-crunch-390-light.png): `Set / Prev / Reps / Done`; no Weight field |
| Plank, 320px Studio dark, 200% text, blank row | `Weight`, `Value`, and `Time` were rendered | [after-plank-320-dark-200.png](after-plank-320-dark-200.png): metadata `Time` default; no Weight field; 44px targets |

| Before (base `main`) |
| --- |
| ![Before — Reverse Crunch 390px Light](before-base-reverse-crunch-390-light.png) |
| ![Before — Plank 320px dark 200%](before-base-plank-320-dark-200.png) |

## Review correction — metadata-driven band role and supported modes

The first review candidate assumed every bodyweight exercise's band assists and
showed all four load controls plus the plate calculator regardless of metadata.
This correction derives band role, supported load modes and default/resolved
mode from the exercise load model (plus athlete preferences):

- **Band-resistant** bodyweight movements (Push-Up, Reverse Crunch, Plank, …)
  never expose `Assisted` or an assistance amount. A band is the load: the row
  keeps an editable `Band` field (20 kg / 44.1 lbs for Medium), the card header
  reads `Band`, the set sheet labels `Band resistance`, and the completed set
  freezes a banded v2 snapshot with zero external tonnage.
- **Band-assisted** exercises (Pull-Up, Dip, Band Assisted Dip, …) keep
  `Assistance` and `Band assistance`; assistance is measured separately, never
  enters external tonnage or e1RM, and displays in kg or lbs.
- **Supported loading modes** are filtered in set options and exercise defaults
  (Weighted / Bodyweight / Assisted / Band as applicable), and plate math is
  hidden unless the row is a weighted barbell set. Routines, previous-value
  fill and calculation snapshots consume the same metadata source.

| Surface | Previous review candidate | Corrected (this head) |
| --- | --- | --- |
| Assisted Pull-Up row, 390px Light | [before-review-assist-row-390-light.png](before-review-assist-row-390-light.png) | [after-assist-row-390-light.png](after-assist-row-390-light.png): read-only `Assist 15kg` cell aligned in the load column |
| Assisted Pull-Up set sheet, 390px Light | [before-review-assist-sheet-390-light.png](before-review-assist-sheet-390-light.png) | [after-assist-sheet-390-light.png](after-assist-sheet-390-light.png): measurable `Assistance`, concise copy, `Band assistance`, no plate calculator |
| Assisted Pull-Up set sheet, 320px Studio dark, 200% | [before-review-assist-sheet-320-dark-200.png](before-review-assist-sheet-320-dark-200.png) | [after-assist-sheet-320-dark-200.png](after-assist-sheet-320-dark-200.png): wrapped load segments and 3-column effort reflow keep `Failure` whole; full sheet fits with no overlap |
| Reverse Crunch set sheet, 390px Light | — | [after-reverse-crunch-sheet-390-light.png](after-reverse-crunch-sheet-390-light.png): `Weighted / Bodyweight / Band` only; no Assisted or irrelevant plate button |
| Band-resisted Push-Up row, 390px Light | — | [after-band-pushup-row-390-light.png](after-band-pushup-row-390-light.png): header `Band`, editable band load `20`, reps `10`; no Assist cell |
| Band-resisted Push-Up set sheet, 320px dark 200% | — | [after-band-pushup-sheet-320-dark-200.png](after-band-pushup-sheet-320-dark-200.png): `Weighted / Bodyweight / Band`, `Band resistance` tiers, no assistance control |
| Assisted Pull-Up sheet in lbs, 390px Light | — | [after-assist-lbs-sheet-390-light.png](after-assist-lbs-sheet-390-light.png): `Assistance` in lbs with the same stored canonical value |

Inspected paired renders:

| Before previous review | Corrected |
| --- | --- |
| ![Before — assisted row 390px Light](before-review-assist-row-390-light.png) | ![After — assisted row 390px Light](after-assist-row-390-light.png) |
| ![Before — assisted sheet 390px Light](before-review-assist-sheet-390-light.png) | ![After — assisted sheet 390px Light](after-assist-sheet-390-light.png) |
| ![Before — assisted sheet 320px dark 200%](before-review-assist-sheet-320-dark-200.png) | ![After — assisted sheet 320px dark 200%](after-assist-sheet-320-dark-200.png) |
| — | ![After — band-resisted Push-Up row](after-band-pushup-row-390-light.png) |
| — | ![After — reverse crunch sheet](after-reverse-crunch-sheet-390-light.png) |
| — | ![After — band-resisted Push-Up sheet 320 dark 200%](after-band-pushup-sheet-320-dark-200.png) |
| — | ![After — assisted sheet in lbs](after-assist-lbs-sheet-390-light.png) |

Additional geometry and visual checks in `scripts/set-row-browser-check.mjs`
cover Reverse Crunch, Plank, added-resistance Pull-Up, generic-assisted Dip,
Band Assisted Dip, band-resisted Push-Up, reload/draft recovery, kg/lbs
assistance conversion, History list/detail/breakdown and mixed card alignment.
