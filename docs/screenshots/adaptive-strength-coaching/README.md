# Adaptive Strength Coaching — rendered evidence

Synthetic-athlete Chromium captures from the Training Intelligence 2.0 review branch (`0.18.0`, build `b88849e2a439e`), captured with `scripts/adaptive-coaching-capture.mjs`. No real athlete data or credentials were used. Every image below was opened and visually inspected during implementation.

## Captures

| Surface | Capture |
| --- | --- |
| Active workout logger, 390px Light — `Dumbbell Bench Press` receives the adaptive suggestion from a completed 3 × 8 @ 20 kg session recorded at 2 RIR against a prescribed 1–2 RIR target. The focus card shows `Suggested next set · 22.5 kg × 8`, the one-tap apply only for a real load, and the concise reason (`All 3 sets reached 8 reps… Recorded effort stayed within the prescribed 1–2 RIR · 8–9 RPE`). | ![Logger suggestion 390 Light](logger-suggestion-390-light.png) |
| Active workout logger, 390px Studio dark, 200% text — the suggestion, explanation, target and set rows wrap without overlap or horizontal overflow. | ![Logger suggestion 390 dark 200%](logger-suggestion-390-dark-200.png) |
| Program Editor → exercise target sheet, 390px Light — optional `Target RIR min` / `Target RIR max` fields show the stored `1–2` range alongside the existing sets/reps/rest/starting-load controls; hint explains `1–2 RIR = RPE 8–9` and blank = no effort target. | ![Program Editor target sheet](builder-target-sheet-390-light.png) |

## Inspected behaviour notes

- The adaptive recommendation is derived by `js/workout/adaptive-progression.js` and surfaced through the existing engine/focus owner. The logger shows the concise target and evidence sentence only; it does not add banners, extra metrics or unrelated controls.
- The same policy understands weighted (dumbbell/cable/machine/barbell handled by TI1), bodyweight, weighted bodyweight, assisted, banded, fixed/range reps, timed holds and distance carries; missing ratings are neutral and never treated as failure.
- Optional prescribed effort ranges persist in plans, routine copies, plan JSON and training-context exports, and are editable in the Program Editor without altering legacy prescriptions or records.
- Full details, literature rationale/limitations, milestone ledger and residual work (ASC-07/08) are in [docs/design/adaptive-strength-coaching/README.md](../../design/adaptive-strength-coaching/README.md).
