# WLC-10 bodyweight entry — rendered evidence

Synthetic-athlete Chromium captures from the WLC-10 local review branch. No real
athlete data was used. All captures were opened and visually inspected before
publication; the set-sheet captures also drove the 200% text reflow fix
(`repeat(auto-fit, ...)` segments and wrapped labels).

## Base `main` (`53f6d2c2`) → WLC-10 branch

| Surface | Before (base `main`) | After (WLC-10) |
| --- | --- | --- |
| Reverse Crunch, 390px Light, blank row | `Weight`, `Value`, and a weight input were rendered | [after-reverse-crunch-390-light.png](after-reverse-crunch-390-light.png): `Set / Prev / Reps / Done`; no Weight field |
| Plank, 320px Studio dark, 200% text, blank row | `Weight`, `Value`, and `Time` were rendered | [after-plank-320-dark-200.png](after-plank-320-dark-200.png): metadata `Time` default; no Weight field; 44px targets |

| Before (base `main`) |
| --- |
| ![Before — Reverse Crunch 390px Light](before-base-reverse-crunch-390-light.png) |
| ![Before — Plank 320px dark 200%](before-base-plank-320-dark-200.png) |

## Final review refinement — measurable assistance and 200% set sheet

The first WLC-10 candidate hid assistance completely. This refinement keeps the
Weight field absent but adds a read-only `Assist` cell, a measured assistance
input (machine counterweight or band), band-tier selection, and machine/band
assisted catalogue classification. Assistance is stored separately and never
adds external tonnage.

| Surface | Before final review | After final review |
| --- | --- | --- |
| Assisted Pull-Up row, 390px Light | [before-review-assist-row-390-light.png](before-review-assist-row-390-light.png): no Assist column or amount | [after-assist-row-390-light.png](after-assist-row-390-light.png): read-only `Assist 15kg` cell aligned in the load column |
| Assisted Pull-Up set sheet, 390px Light | [before-review-assist-sheet-390-light.png](before-review-assist-sheet-390-light.png): no measurable assistance control | [after-assist-sheet-390-light.png](after-assist-sheet-390-light.png): measurable `Assistance` input and band tiers |
| Assisted Pull-Up set sheet, 320px Studio dark, 200% text | [before-review-assist-sheet-320-dark-200.png](before-review-assist-sheet-320-dark-200.png): fixed 4-column segments overlapped/clipped | [after-assist-sheet-320-dark-200.png](after-assist-sheet-320-dark-200.png): wrapped segments, readable labels, no horizontal overlap |

Inspected paired renders:

| Before | After |
| --- | --- |
| ![Before — assisted row 390px Light](before-review-assist-row-390-light.png) | ![After — assisted row 390px Light](after-assist-row-390-light.png) |
| ![Before — assisted sheet 390px Light](before-review-assist-sheet-390-light.png) | ![After — assisted sheet 390px Light](after-assist-sheet-390-light.png) |
| ![Before — assisted sheet 320px dark 200%](before-review-assist-sheet-320-dark-200.png) | ![After — assisted sheet 320px dark 200%](after-assist-sheet-320-dark-200.png) |

Additional geometry and visual checks in `scripts/set-row-browser-check.mjs`
cover Reverse Crunch, Plank, Pull-Up added resistance, Dip generic assistance,
Band Assisted Dip, reload/draft recovery, History list/detail/breakdown and a
mixed bodyweight + weighted Pull-Up card with the read-only `Bodyweight` cell.
