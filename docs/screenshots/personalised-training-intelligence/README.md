# Personalised Training Intelligence — rendered evidence

Synthetic-athlete Chromium captures from the Personalised Training
Intelligence review-candidate branch (`0.19.0`), produced by
`scripts/personalised-training-browser-check.mjs` with
`PERSONALISED_SCREENSHOTS=docs/screenshots/personalised-training-intelligence`.
No real athlete data, credentials or network access were used. Every image
below was opened and visually inspected during implementation.

## Captures

| Surface | Capture |
| --- | --- |
| Exercise settings sheet → Progression, 390px Light — `Autoregulated` selected for this exercise with `Effective · This exercise · Autoregulated`, explanation that the choice is ahead of the app default, a 44px `Reset to inherit` control and the nested `Preferred effort range` summary showing `1–2 RIR · 8–9 RPE`. The sheet scrolls within the viewport without horizontal overflow. | ![Exercise progression settings 390 Light](exercise-progression-390-light.png) |
| Exercise settings sheet → Setups, 390px Light — one optional `Home dumbbells` setup selected with `None` / selected chips / `+ Add setup`, left-aligned setup name, setup-specific progression step `5`, setup weight ladder `15, 20, 25` and a quiet `Remove setup` action. The `Home dumbbells` summary stays visible and the nested disclosure keeps the rest of the sheet readable. | ![Exercise setups 390 Light](exercise-setups-390-light.png) |
| Exercise settings sheet, 412px Light — preferred effort (`1–2 RIR · 8–9 RPE`) and optional `Setups` disclosure open with explanatory copy and 44px controls; the overlay stays inside the viewport with no horizontal overflow. | ![Exercise settings 412 Light](exercise-settings-412-light.png) |
| Exercise settings sheet, 390px Studio dark, 200% text — `Setups` disclosure with explanatory copy, 44px `+ Add setup`, rest controls and warm-up controls wrapping with no horizontal scrolling or clipping. | ![Exercise settings 390 dark 200%](exercise-settings-390-dark-200.png) |
| Exercise settings sheet, 320px Studio dark, 200% text — the same controls at the narrowest supported width; long copy wraps, inputs stay inside the overlay bounds, and all 27 measured controls are at least 44px tall. | ![Exercise settings 320 dark 200%](exercise-settings-320-dark-200.png) |
| Active workout logger, 390px Light — after completing a set under `Commercial gym` the card shows `Setup · Commercial gym` beside the exercise heading, `✓ 2 × 8 @ 20kg` and `First time with this setup — today sets your baseline.` while the earlier row remains stamped to the other setup. | ![Logger setup context 390 Light](logger-setup-context-390-light.png) |
| Program Editor → Progression, 390px Light — `Linear` selected as the plan-wide style with the scope copy explaining it applies ahead of individual exercise preferences, plus a 44px+ `Use app default instead` reset control (which removes the explicit style so exercise then app defaults resolve again). | ![Program Editor progression reset 390 Light](program-progression-reset-390-light.png) |

## Inspected behaviour notes

- The browser contract drives the real app against an isolated synthetic
  athlete on a pinned clock (`2026-11-30`): it chooses and resets progression
  styles, sets a preferred RIR range, verifies the logger suggestion changes to
  `22.5 kg × 8` with effort rationale, creates Home and Commercial setups,
  completes rows to verify per-set `setupId` stamps, switches setups to verify
  no recommendation transfer and restored context, renames and removes a setup
  to verify soft archive plus restored active selection, and resets/clears
  preferences. `Cancel` is asserted to persist nothing.
- The same check exercises the Program Editor `Use app default instead` control
  and confirms `program.progressionStyle` is removed from stored state while
  inherited effective style resolves back to the app default.
- At 390px Light, 412px Light and 320/390px Studio dark 200%, it measures
  document and overlay `scrollWidth`/`clientWidth`, control bounds and the 44px
  minimum for every visible exercise-settings choice/reset/input/summary; the
  Program Editor reset control is also checked at ≥44px. Screenshots are
  captured only when `PERSONALISED_SCREENSHOTS` is set.
- Full design decisions, acceptance matrix, examples and residual limits are in
  [`docs/design/personalised-training-intelligence/README.md`](../../design/personalised-training-intelligence/README.md).
