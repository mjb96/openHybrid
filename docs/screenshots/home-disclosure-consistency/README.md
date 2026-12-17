# Home planned-workout disclosure consistency — rendered evidence

Synthetic-athlete Chromium captures on the Home planned-workout card. Both
disclosure rows (`Show all / Show fewer exercises` and `Workout options`) now
use the same full-width Studio row: identical 48px minimum height and
`10px 4px 10px 0` padding at default text, 16px right-aligned chevrons on the
same vertical axis, identical expanded/collapsed colour and 180° rotation, and
the whole row is a button. At 200% text both rows share the same padding,
minimum height and chevron axis; longer labels wrap naturally without overflow.
Every image below was opened and visually inspected.

## Before

| Surface | Capture |
| --- | --- |
| 390px Light, Workout options expanded — the exercise-list chevron sits at the right edge while the options chevron sits beside its label (`Show all` 44px row with `8px` padding; options 44px inline link with `0` padding and a 135px hit area). | ![Before 390 Light options expanded](before-options-expanded-390-light.png) |
| 412px Studio dark, both expanded — the two rows visibly disagree on chevron axis, row width and expanded styling. | ![Before 412 dark both expanded](before-both-expanded-412-dark.png) |

## After

| Surface | Capture |
| --- | --- |
| 390px Light, collapsed — both rows are full-width 48px disclosures with right chevrons aligned on the same axis. | ![After 390 Light collapsed](after-collapsed-390-light.png) |
| 390px Light, exercises expanded — `Show fewer exercises` swaps in place; the chevron rotates and the row keeps its height. | ![After 390 Light exercises expanded](after-exercises-expanded-390-light.png) |
| 390px Light, Workout options expanded — the same row pattern opens the inline action group without shifting its axis or the exercise row. | ![After 390 Light options expanded](after-options-expanded-390-light.png) |
| 412px Studio dark, both expanded — equal 48px rows, matching expanded state and right-aligned 16px chevrons. | ![After 412 dark both expanded](after-both-expanded-412-dark.png) |
| 320px Studio dark at 200% text, collapsed — both rows share padding, minimum height, icon axis and whole-row tap target; the exercise label wraps without clipping. | ![After 320 dark 200% collapsed](after-collapsed-320-dark-200.png) |
| 320px Studio dark at 200% text, both expanded — action labels wrap inside the card; no horizontal overflow or clipping. | ![After 320 dark 200% both expanded](after-both-expanded-320-dark-200.png) |

Measured in the capture run: at 390px Light both rows are `324 × 48px`, both
chevrons are `16 × 16px` with right edges aligned at `353px` (`0px` delta), and
both buttons share `padding: 10px 4px 10px 0`, `min-height: 48px` and
`font-size: 14px / line-height 1.3`. Captures are produced with
`node scripts/home-disclosure-capture.mjs --prefix=after`.

## Audit of similar disclosure controls

- **Home + Train Today card:** Train renders the same `todayCardHTML()`
  component, so its exercise-list disclosure inherits the same full-row
  alignment and reduced-motion handling automatically.
- **Plan detail day rows (`plan-day__toggle`):** already a full-width button
  with a right-aligned chevron that rotates on `aria-expanded`; its row layout
  is a different component with different content, so it was left unchanged.
- **Workout previous-session `<details>`:** full-width summary row with its
  current text/right control layout; not a paired disclosure on the Today card,
  left unchanged.
- **Analytics `<details>` disclosures (`ml-disclosure`, `pg-block__details`,
  `lw-more`, `an-method`, `metric-method`):** native summary rows with their
  own progress/analytics styling and text-only or native markers; not part of
  the planned-workout card pattern, left unchanged to avoid unrelated redesign.
- **In-card action rows (`today-card__option`):** these are navigation actions
  with right-pointing chevrons inside the expanded group, not disclosure
  toggles, so they keep their bordered 48px action-row treatment.
