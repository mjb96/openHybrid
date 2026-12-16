# Workout Logging and Calculation Accuracy — before evidence and proposed mockups

*Design-audit evidence, 2026-12-15. Production captures are actual
`https://openhybrid.app` (public version `0.10.0`) screens with the fictional
deterministic synthetic athlete only. No real athlete data, accounts or network
services are involved. **Proposed mockups are static design illustrations, not
shipped captures.***

## Reproduce

```sh
# Production before-state captures + measured geometry (fictional synthetic athlete)
node docs/tools/workout-logging-audit-capture.mjs
# AUDIT_URL=http://127.0.0.1:4173 node docs/tools/workout-logging-audit-capture.mjs

# Render proposed static mockup HTML to PNGs
node docs/tools/workout-logging-mockup-capture.mjs
```

The production script injects a synthetic athlete and adds a `Bulgarian Split
Squat` block (`20 kg each`, `basis:'per-side'`, rows with `10`, blank, blank
reps) to Monday because the core catalogue is available in production; no user
storage is read or modified. Measured geometry is saved in
[`measurements.json`](measurements.json).

## Production before captures — Bulgarian Split Squat alignment defect

| State | Capture |
| --- | --- |
| Studio dark, 390 | [bss-dark-390.png](bss-dark-390.png) |
| Light, 390 | [bss-light-390.png](bss-light-390.png) |
| Studio dark, 320 | [bss-dark-320.png](bss-dark-320.png) |
| Light, 320 | [bss-light-320.png](bss-light-320.png) |
| Studio dark, 412 | [bss-dark-412.png](bss-dark-412.png) |
| Light, 412 | [bss-light-412.png](bss-light-412.png) |
| Studio dark, desktop 900 | [bss-dark-900.png](bss-dark-900.png) |
| Light, desktop 900 | [bss-light-900.png](bss-light-900.png) |
| Studio dark, 390 / 200% text | [bss-dark-390-200.png](bss-dark-390-200.png) |
| Light, 390 / 200% text | [bss-light-390-200.png](bss-light-390-200.png) |
| Studio dark, 320 / 200% text | [bss-dark-320-200.png](bss-dark-320-200.png) |
| Light, 320 / 200% text | [bss-light-320-200.png](bss-light-320-200.png) |
| Bilateral comparison — Barbell Bench Press, Studio dark, 390 | [bilateral-dark-390.png](bilateral-dark-390.png) |
| Bilateral comparison — Barbell Bench Press, Light, 390 | [bilateral-light-390.png](bilateral-light-390.png) |

Measured at 390 (from `measurements.json`):

- BSS row top `347.4`, height `92`. Weight input top `370.9`, reps input top
  `353.4`, checkbox top `369.4`. **Reps input sits 17.5px higher than weight**;
  checkbox sits 16px higher than reps / 1.5px above weight. `.set-per-side` hint
  is `30px` tall (`402.4–432.4`) and sits below the reps input (`397.4`),
  making the value cell taller and causing the miscentering.
- Bilateral Bench Press row at 390: row top `549.2`, height `85.2`; weight and
  reps inputs both top `556.7` (aligned), checkbox `555.2`; no per-side hint.
- At 320/200% the BSS row is `184px` tall; weight input top `918.8`, reps top
  `886.3` (**32.5px difference**), checkbox `898.3` (20.5px above weight); hint
  is `60px` tall.
- Same geometry defect exists at 320, 412 and desktop 900 because the hint is
  inside the reps grid cell; `.cockpit-set-row` centers unequal cell heights.
  `bss-dark-390.png` also visibly shows `5 per side` for 10 entered reps and the
  weight/reps/tick misalignment. The underlying fix (remove variable hints from
  input cells, uniform alignment) is defined in
  [WLC-04](../../design/workout-logging-calculation/README.md) and
  [alignment requirements](../../design/workout-logging-calculation/set-options-and-swipe.md#7-responsive-and-visual-alignment-requirements).

## Production before captures — current set options sheet

| State | Capture |
| --- | --- |
| Studio dark, 390, top | [set-options-dark-390-top.png](set-options-dark-390-top.png) |
| Studio dark, 390, bottom | [set-options-dark-390-bottom.png](set-options-dark-390-bottom.png) |
| Light, 390, top | [set-options-light-390-top.png](set-options-light-390-top.png) |
| Light, 390, bottom | [set-options-light-390-bottom.png](set-options-light-390-bottom.png) |
| Studio dark, 320 / 200% text, top | [set-options-dark-320-200-top.png](set-options-dark-320-200-top.png) |

These show the current flat sheet (set type, value, weight meaning, "Rest after
this set", 10-button effort scale + Failure, Note/Custom rest/Plate calculator,
Remove set). For a dumbbell BSS row, **Plate calculator** is still shown; there
is no duplicate/insert/tempo/independent-side or scope labelling, and the rest
label/wording does not match its remembered exercise-wide persistence. See
defects D9/D10 in the milestone README.

## PR1 after captures — BSS alignment fix

Captured from the PR1 candidate build with the same fictional synthetic state
and geometry script (`docs/screenshots/workout-logging-calculation/after-pr1/`):

| State | Capture | Measured control top |
| --- | --- | --- |
| Studio dark, 390 | [after-pr1/bss-dark-390.png](after-pr1/bss-dark-390.png) | weight / reps / checkbox all `353.4` (44px high); hint detail line `405.4` below |
| Light, 390 | [after-pr1/bss-light-390.png](after-pr1/bss-light-390.png) | weight / reps / checkbox all `353.4` |
| Studio dark, 320 / 200% text | [after-pr1/bss-dark-320-200.png](after-pr1/bss-dark-320-200.png) | weight / reps both `886.3` (58px high); hint detail line `948.3` below |

All three captures were inspected after rendering. The hint now sits on a
dedicated full-width detail line; the input cells stay uniform and aligned.

## PR2 swipe and first-use hint

Rendered from the synthetic workout and inspected at Studio dark 390/412 and
Light 320 with 200% text. After owner review the first implementation was
refined: the row shifts 28px with its left edge compensated so the set number
stays identifiable, while a 76px red Delete action overlays the trailing DONE
column. The touch target follows the Done cell so it leaves the value and
plate detail readable in the stacked 200% layout. Closing the action leaves
the row's measured width unchanged. The updated reveal screenshots were
captured using a Chromium touch gesture and inspected at 390/412 dark and
320 Light at 200% text.

| State | Capture |
| --- | --- |
| Studio dark, 390, normal rows and set-number chips | [after-pr2/normal-dark-390.png](after-pr2/normal-dark-390.png) |
| Studio dark, 390, first-use hint | [after-pr2/hint-dark-390.png](after-pr2/hint-dark-390.png) |
| Studio dark, 390, swipe reveal | [after-pr2/swipe-dark-390.png](after-pr2/swipe-dark-390.png) |
| Studio dark, 412, swipe reveal | [after-pr2/swipe-dark-412.png](after-pr2/swipe-dark-412.png) |
| Light, 320 / 200% text, first-use hint | [after-pr2/hint-light-320-200.png](after-pr2/hint-light-320-200.png) |
| Light, 320 / 200% text, swipe reveal | [after-pr2/swipe-light-320-200.png](after-pr2/swipe-light-320-200.png) |

The compact hint is one flat strip with a 44px dismiss icon; at 320/200% the
decorative icon yields its column and the copy wraps to two lines without
overflow. Touch reveal, only-one-open, exact Undo and the explicit Delete tap
are covered by `scripts/rest-timer-browser-check.mjs` at 320/390/412. The
action uses white text on `#b91c1c` with a contrast ratio of 6.47:1. Physical
Android testing remains outstanding.

## Proposed mockups

Static Studio proposal HTML: [`docs/mockups/workout-logging-calculation/index.html`](../../mockups/workout-logging-calculation/index.html)
(rendered by `docs/tools/workout-logging-mockup-capture.mjs`). The mockups preserve
the current logger's header/rail/card/table layout and Studio tokens and add the
proposed refinements only.

| Proposal | Studio dark | Light |
| --- | --- | --- |
| Active logger table with inline RIR column, dynamic labels and discoverability hint | [table-dark](mockups/table-dark.png) | [table-light](mockups/table-light.png) |
| Swipe-left reveal of red Delete | [swipe-dark](mockups/swipe-dark.png) | [swipe-light](mockups/swipe-light.png) |
| After explicit Delete with existing Undo bar | [after-delete-dark](mockups/after-delete-dark.png) | — |
| Compact effort picker | [effort-picker-dark](mockups/effort-picker-dark.png) | — |
| Refined set options sheet | [set-options-dark](mockups/set-options-dark.png) | [set-options-light](mockups/set-options-light.png) |
| Independent L/R sides (only that set expands) | [independent-dark](mockups/independent-dark.png) | — |
| Settings → Training → Workout logging group | [settings-dark](mockups/settings-dark.png) | [settings-light](mockups/settings-light.png) |
| Bodyweight exercise with reps-only / time fields, no weight required | [bodyweight-dark](mockups/bodyweight-dark.png) | [bodyweight-light](mockups/bodyweight-light.png) |

All mockups were opened and inspected after rendering. They are proposals for
owner review; implementation screenshots (real Chromium before/after, including
320/390/412/desktop and 200% text) must be captured and inspected per
implementation PR before claiming visual acceptance.
