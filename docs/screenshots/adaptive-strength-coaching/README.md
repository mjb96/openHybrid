# Adaptive Strength Coaching — rendered evidence

Synthetic-athlete Chromium captures from the Training Intelligence 2.0 review
branch (`0.18.0`), produced by `scripts/adaptive-coaching-capture.mjs`. No real
athlete data or credentials were used. Every image below was opened and
visually inspected during implementation.

## Captures

| Surface | Capture |
| --- | --- |
| Active workout logger, 390px Light — `Dumbbell Bench Press` receives the adaptive suggestion from a completed 3 × 8 @ 20 kg session recorded at 2 RIR against a prescribed 1–2 RIR target. The existing focus card shows `Suggested next set · 22.5 kg × 8`, a real one-tap apply action, and the concise evidence (`All 3 sets reached 8 reps at 20 kg… Recorded effort stayed within the prescribed 1–2 RIR · 8–9 RPE`). | ![Logger suggestion 390 Light](logger-suggestion-390-light.png) |
| Active workout logger, 390px Studio dark, 200% text — the suggestion, explanation, target and set rows wrap without overlap or horizontal overflow. | ![Logger suggestion 390 dark 200%](logger-suggestion-390-dark-200.png) |
| Active workout logger, 390px Light, `Reverse Crunch` switched to focus — bodyweight recommendation `13 reps` with a reps-only `Use 13 reps` action, suggested reps in the blank rows, no invented kg load, and expanded previous-session evidence sourcing `Mon, 23 Nov 2026 · 12, 12, 12 reps`. | ![Logger bodyweight suggestion](logger-bodyweight-390-light.png) |
| Home coaching line, 390px Light — the shared adaptive repeated-miss evidence drives `Review the sets that missed your target.` with `Dumbbell Bench Press missed 12 reps in 3 comparable workouts.` and a quiet link to the latest workout. | ![Home coaching line](home-coaching-390-light.png) |
| Program Editor → exercise target sheet, 390px Light — optional `Target RIR min` / `Target RIR max` fields show the stored `1`–`2` range beside sets/reps/rest/starting load; the hint explains `1–2 RIR = RPE 8–9` and blank = no effort target. | ![Program Editor target sheet](builder-target-sheet-390-light.png) |
| Program Editor → Progression, 390px Light — the four distinct coach styles with `Autoregulated (RIR/RPE)` active for this plan; copy names the effective choice and explains the app-default behaviour. | ![Program Editor progression styles](builder-progression-390-light.png) |
| Settings → Training → Workout → Progression, 390px Light and 320px Light — the new `Default progression strategy` (compact `Auto` chip keeps Double/Linear/Rep-first/Auto on one line at 320px) and `Resistance training focus` controls with concise footers, without adding a third calculator or duplicate logging setting. | ![Settings progression controls 390](settings-progression-390-light.png) ![Settings progression controls 320](settings-progression-320-light.png) |
| Saved session recap, 390px Light — the adaptive `Next time` line for both `Dumbbell Bench Press` (`22.5 kg × 8` with the same evidence sentence as the logger) and bodyweight `Reverse Crunch` (`13 reps`, no fake kg load). | ![Saved recap next line](recap-next-390-light.png) |
| Progress → Main exercises, 390px Light — a comparable three-session plateau produces the `Progress checks` card with `Dumbbell Bench Press · 2 × 8–12`, evidence and review guidance; rising reps inside a range do not create this card. | ![Progress progress check](progress-stall-390-light.png) |

## Inspected behaviour notes

- Adaptive decisions are produced by the one read-only engine policy in
  `js/workout/adaptive-progression.js`; the logger focus, saved recap, Progress
  list and Home repeated-miss action consume that decision and its evidence.
- Weighted suggestions keep the existing one-tap apply path. Plain rep
  increases for bodyweight, band-resisted and assisted work offer a reps-only
  `Use N reps` action that fills eligible blank rep rows and the suggested
  placeholder without touching load identity. Timed holds, distance, and
  band/assistance changes are display-only summaries and never offer a dead
  apply action.
- The capture script also probes the Program Editor target row at 320px Studio
  dark 200% text (`3 × 8 · 1–2 RIR · 8–9 RPE`, no overflow or clipping) and both
  Settings segmented controls at 320px (one line, no horizontal overflow).
- Optional prescribed effort ranges persist in plans, routines, plan JSON and
  training-context exports and are editable in the Program Editor without
  rewriting legacy prescriptions or records.
- Full audit, the ten corrected issues, strategy definitions/precedence,
  literature limitations and ASC-01..08 ledger are in
  [`docs/design/adaptive-strength-coaching/README.md`](../../design/adaptive-strength-coaching/README.md).
