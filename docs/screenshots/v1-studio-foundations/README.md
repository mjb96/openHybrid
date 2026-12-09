# V1 · Studio primitives — before/after evidence

This gallery is the visual evidence for the shared Studio primitives slice. It
is generated from the real app with the deterministic
[`synthetic-athlete`](../../../scripts/lib/synthetic-athlete.mjs) fixture. No
real athlete data was used.

## How to reproduce

```sh
# baseline: run from a worktree at the parent commit
node scripts/v1-foundations-capture.mjs --out=docs/screenshots/v1-studio-foundations/before

# delivered: run from the V1 tree
node scripts/v1-foundations-capture.mjs --out=docs/screenshots/v1-studio-foundations/after
```

The capture renders ten modes: Light and Studio dark at 320, 390 and 412 px,
plus 320 and 390 px at 200% root text. It visits Home, History, Train, the
weight sheet, Settings, Reminders, Profile and Look & Home, and writes every
mode's computed primitives to `computed-styles.json`. Only representative
images are committed here; the JSON covers the full matrix.

All captured screens reported zero horizontal overflow (`scrollWidth -`
`clientWidth`) and zero page errors in both phases.

## Measured changes (390 px, default text)

| Primitive | Before | After |
| --- | --- | --- |
| Settings row rule | 4% text at 62/14 px inset | `--divider` (8% dark / 12% Light) at the same inset |
| Settings status explanation | base warning hue, dimmed with the whole disabled row | `--warning-text` at full opacity; only the unavailable control dims |
| Danger row / action | base danger hue | `--danger-text` |
| Focus ring (Light) | `accent-pressed` `#065D51` | `--focus-ring` `#087465` |
| Focus ring (dark) | accent `#9FE4CF` | `--focus-ring` `#9FE4CF` |
| Segmented option | 11.52 px, selected `accent-pressed` | 12 px, selected `--accent-text` |
| Filled action | uppercase 800, radius 13 px, 49 px | sentence case 650, radius 10 px, 48 px |
| Filled action (dark) | pale accent `#9FE4CF` with dark ink | `--action-fill` `#0C7E6D` with `--action-ink` white (4.98:1) |
| Success/danger action ink | white on bright fills (1.9–2.8:1 in dark) | `--text-inverse` (5.6–8.0:1 in dark) |
| Page title (History) | 1.8 rem | 2 rem, matching the other top-level pages |

Keyboard focus was measured after a real Tab keypress: the Settings row,
segmented chip, stepper, text input, back control, switch track and action all
resolve a 2 px solid `--focus-ring`. The same contract is checked in Slate,
Forest and Ember by `scripts/settings-components-browser-check.mjs`.

## Committed images

- `home-{light,dark}-{390,412}.png` — heading and primary action.
- `history-{light,dark}-390.png` — shared top-level page-title size.
- `settings-{light,dark}-390.png` and the 320/412, 200%-text variants — row
  geometry, dividers and controls.
- `settings-reminders-{light,dark}-390.png` — disabled explanation and
  status text.
- `settings-look-{light,dark}-390.png` plus 200%-text variants — four-choice
  selectors and switch.
- `settings-focus-{light,dark}-390.png` and
  `settings-look-focus-{light,dark}-390.png` — visible keyboard focus.
- `bw-sheet-{light,dark}-390.png` plus 200%-text variants — a real filled
  action and numeric input sheet.

The full set was rendered and inspected as contact sheets; these images are
the representative before/after pairs for review.
