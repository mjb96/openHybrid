# Personalised Training Intelligence — rendered evidence

Synthetic-athlete Chromium captures from the Personalised Training
Intelligence branch (`0.19.0`, including the 18 December independent acceptance
review corrections), produced by
`scripts/personalised-training-browser-check.mjs` with
`PERSONALISED_SCREENSHOTS=docs/screenshots/personalised-training-intelligence`.
No real athlete data, credentials or network access were used. Every image
below was opened and visually inspected during implementation and review.

## Captures

| Surface | Capture |
| --- | --- |
| Exercise settings sheet → Progression, 390px Light — `Autoregulated` selected for this exercise with `Effective · This exercise · Autoregulated`, explanation that the choice is ahead of the app default, a 44px `Reset to inherit` control and the nested `Preferred effort range` summary showing `1–2 RIR · 8–9 RPE`. The sheet scrolls within the viewport without horizontal overflow. | ![Exercise progression settings 390 Light](exercise-progression-390-light.png) |
| Exercise settings sheet → Setups, 390px Light — one optional `Home dumbbells` setup selected with `None` / selected chips / `+ Add setup`, left-aligned setup name, setup-specific progression step `5`, setup weight ladder `15, 20, 25` and a quiet `Remove setup` action. The `Home dumbbells` summary stays visible and the nested disclosure keeps the rest of the sheet readable. | ![Exercise setups 390 Light](exercise-setups-390-light.png) |
| Exercise settings sheet → Removed setups, 390px Light — after renaming and removing `Commercial rack`, the `Removed setups 1` disclosure lists `Restore Commercial rack`; restoring revives the archived definition with its exact id and makes it active again without changing the two already-stamped completed rows. | ![Exercise setup restore 390 Light](exercise-setup-restore-390-light.png) |
| Exercise settings sheet, 412px Light — preferred effort (`1–2 RIR · 8–9 RPE`) and optional `Setups` disclosure open with explanatory copy and 44px controls; the overlay stays inside the viewport with no horizontal overflow. | ![Exercise settings 412 Light](exercise-settings-412-light.png) |
| Exercise settings sheet, 390px Studio dark, 200% text — `Setups` disclosure with explanatory copy, 44px `+ Add setup`, rest controls and warm-up controls wrapping with no horizontal scrolling or clipping. | ![Exercise settings 390 dark 200%](exercise-settings-390-dark-200.png) |
| Exercise settings sheet, 320px Studio dark, 200% text — the same controls at the narrowest supported width; long copy wraps, inputs stay inside the overlay bounds, and all 27 measured controls are at least 44px tall. | ![Exercise settings 320 dark 200%](exercise-settings-320-dark-200.png) |
| Active workout logger, 390px Light — after completing a set under `Commercial gym` the card shows `Setup · Commercial gym` beside the exercise heading, `✓ 2 × 8 @ 20kg` and `First time with this setup — today sets your baseline.` while the earlier row remains stamped to the other setup. | ![Logger setup context 390 Light](logger-setup-context-390-light.png) |
| Equipment-limit rationale, logger 390px Light — `Home dumbbells` active with a completed 20 kg × 12 set against a 2 × 8–12 target: the focus card holds `Suggested next set 20 kg × 12` with `Use 20 kg` and explains `Next 25 kg is +5 kg (25%) above 20 kg — too large a single-session jump for this compound lift. Keep 20 kg and repeat 8–12 reps, or add a smaller step if you have one.` instead of recommending the 25 kg rung. | ![Logger equipment limit 390 Light](logger-equipment-limit-390-light.png) |
| Settings → Training → Workout → Progression, 390px Light — `Recovery-aware progression` toggle on by default in the existing Progression group, with copy explaining that On holds load increases when existing readiness or load signals suggest caution and that Home readiness and risk warnings still appear when Off. | ![Settings recovery progression 390 Light](settings-recovery-progression-390-light.png) |
| Program Editor → Progression, 390px Light — `Linear` selected as the plan-wide style with the scope copy explaining it applies ahead of individual exercise preferences, plus a 44px+ `Use app default instead` reset control (which removes the explicit style so exercise then app defaults resolve again). | ![Program Editor progression reset 390 Light](program-progression-reset-390-light.png) |

## Inspected behaviour notes

- The browser contract drives the real app against an isolated synthetic
  athlete on a pinned clock (`2026-11-30`): it chooses and resets progression
  styles, sets a preferred RIR range, verifies the logger suggestion changes to
  `22.5 kg × 8` with effort rationale, creates Home and Commercial setups with
  generated collision-resistant ids, completes rows to verify per-set `setupId`
  stamps, switches setups to verify no recommendation transfer and restored
  context, renames and removes a setup to verify soft archive plus restored
  active selection, restores it from `Removed setups` with the exact id, then
  untick/re-completes a row under the other active setup to prove the stamp is
  withdrawn and re-stamped rather than frozen, and resets/clears preferences.
  `Cancel` is asserted to persist nothing.
- A second seeded logger scenario covers the owned-ladder proportionality hold
  (20 → 25 kg Home dumbbells at +25%) and confirms the focus block stays under
  260 px and does not overflow at 390 Light.
- Settings → Training → Workout is driven through the real overlay: the
  `Recovery-aware progression` row is present in Progression, On by default,
  explains that Home readiness/risk warnings remain when Off, and toggling
  Off/On persists `settings.recoveryAwareProgression` with no page errors or
  overflow.
- The same check exercises the Program Editor `Use app default instead` control
  and confirms `program.progressionStyle` is removed from stored state while
  inherited effective style resolves back to the app default.
- At 390px Light, 412px Light and 320/390px Studio dark 200%, it measures
  document and overlay `scrollWidth`/`clientWidth`, control bounds and the 44px
  minimum for every visible exercise-settings choice/reset/input/summary; the
  Program Editor reset control is also checked at ≥44px. Screenshots are
  captured only when `PERSONALISED_SCREENSHOTS` is set.
- Full design decisions, acceptance matrix, examples, independent review
  findings and residual limits are in
  [`docs/design/personalised-training-intelligence/README.md`](../../design/personalised-training-intelligence/README.md).
