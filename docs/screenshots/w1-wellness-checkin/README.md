# W1 · Wellness check-in completion — before/after

This gallery is the visual evidence for the W1 completion experience. It uses
the deterministic fixture in `scripts/w1-wellness-capture.mjs`; no real athlete
data was used.

## How to reproduce

```sh
# baseline: run from a worktree at the parent commit
node scripts/w1-wellness-capture.mjs --out=docs/screenshots/w1-wellness-checkin/before

# delivered: run from the W1 tree
node scripts/w1-wellness-capture.mjs --out=docs/screenshots/w1-wellness-checkin/after
```

The capture renders ten modes: Light and Studio dark at 320, 390 and 412 px,
plus 320 and 390 at 200% text. It opens today's completed check-in and records
the section height, the compact/edit state, the observation rows and any
horizontal overflow.

## What changed

| Measured at 390 px | Before | After |
| --- | --- | --- |
| Default check-in section | 420 px, full form still open | 204 px compact saved card |
| 320 px / 200% section | 737 px, full form | 523 px compact saved card |
| 390 px / 200% section | 649 px, full form | 497 px compact saved card |
| Saved observations | none visible when collapsed | Sleep, Mood and Soreness values in one row |
| Confirmation | small `✓ Check-in saved for today` under Save | check + **Check-in saved for today** + date/observation count |
| Edit | edit by using the always-open form | explicit **Edit check-in** action (44 px) |
| Saving / unsaved / failed | toast only | inline status beside the form, plus the existing toast |
| Duplicate save | not guarded | disabled saving state + one record |
| Failure | form stayed but no inline state | form and draft stay, inline error + retry |
| Home reflection | form/quick action could remain stale | Home shows “✓ Done today” and a rest-day **Review wellness check-in** action |

At 320/390/412 and at 200% text the saved card and edit form report zero
horizontal overflow. The compact card shows only observed fields: explicit
`0 h` sleep is a real row, while an unanswered field is omitted.

## Light-mode legacy cascade

The existing `html[data-theme="light"] #analytics-recovery p` rule paints every
paragraph inside Recovery with an important low-contrast grey. W1 overrides it
only for its own paragraphs, rather than changing the analytics cascade:

| W1 text | Rendered token | Measured contrast |
| --- | --- | --- |
| Saved confirmation | `--success-text` | **7.68:1** |
| Saved date | `--text-2` | **5.98:1** |
| Neutral form status / hint | `--text-2` | **5.98:1** |
| Invalid / failed-save status | `--danger-text` | **8.31:1** |

`c2-observation-browser-check` reads the computed colours and measures those
contrast values against the card background, so the legacy `!important` rule
cannot silently regress the W1 completion states.

## Committed images

- `wellness-saved-{light,dark}-390.png`, `wellness-saved-{light,dark}-412.png`,
  `wellness-saved-light-320.png` — before the always-open form; after the
  compact saved card.
- `wellness-saved-{light,dark}-320-200.png` — the 200% compact state.
- `wellness-edit-{light,dark}-390.png`, `wellness-edit-light-320.png`,
  `wellness-edit-{light,dark}-320-200.png` — the explicit edit mode with Save,
  Cancel and the editing status.

The full ten-mode matrix is in `geometry.json` in each folder.

## Behavioural gates

`scripts/c2-observation-browser-check.mjs` now asserts the compact completion,
the saved observation rows, Edit/Cancel, the unsaved/saving/failure states,
duplicate-save prevention, explicit zero versus missing, imported
numeric-string values, reload and offline reload, the 320/200% layout, and Home
reflecting the completed check-in. `scripts/home-today-browser-check.mjs`
covers the done state, the rest-day Review label and a sleep-only check-in.
