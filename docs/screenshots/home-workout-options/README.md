# Home Workout options — rendered evidence

Synthetic-athlete Chromium captures from the reconciled Home bug-fix branch
(`0.17.1`, build `be56092e6d16b`) over merged `main` `f373082b` (`0.17.0`,
including #535/#536). The before images were captured from the pre-fix base
`193c4711` (`0.15.0`), whose Home Workout options markup/positioning is
unchanged by #535/#536; every image below was opened and visually inspected
during implementation. No real athlete data or credentials were used.

## Defect reproduced on the pre-fix base

The previous **Workout options** control opened the shared floating
`.action-menu`, right-aligned to a left-edge trigger. Its 196px minimum width
extended past the left viewport edge (clipping “Choose another workout” and
“Move this workout…”), and the Home trigger could not collapse it because the
handler always reopened the menu. The 200% render also overlapped the week rail
and Today summary. The shared menu had no left/top clamp and no same-trigger
toggle.

## Base `main` → bug fix

| Surface | Before (`193c4711`) | After |
| --- | --- | --- |
| 412px Studio dark, menu expanded | `before-412-dark.png`: floating menu left-clipped at the viewport edge | `after-412-dark-expanded.png`: inline action group inside the Today card; both actions fully visible |
| 412px Studio dark, collapsed | — | `after-412-dark-collapsed.png`: quiet `Workout options` disclosure with downward chevron; actions hidden |
| 390px Light, menu expanded | `before-390-light.png`: left-clipped floating menu | `after-390-light-expanded.png`: flat inset action rows inside the card |
| 412px Studio dark, 200% text | `before-412-dark-200.png`: clipped menu overlaps the prescription/week content | `after-412-dark-200-expanded.png`: labels wrap fully; no overflow or overlap |
| 412px Light, 200% text | — | `after-412-light-200-expanded.png`: both actions complete and readable |
| 320px Studio dark, 200% text | — | `after-320-dark-200-expanded.png`: narrowest width keeps both actions inside the card without clipping |

| Before — 412 dark | After — 412 dark collapsed | After — 412 dark expanded |
| --- | --- | --- |
| ![Before 412 dark](before-412-dark.png) | ![After collapsed](after-412-dark-collapsed.png) | ![After expanded](after-412-dark-expanded.png) |

| Before — 390 Light | After — 390 Light expanded |
| --- | --- |
| ![Before 390 Light](before-390-light.png) | ![After 390 Light](after-390-light-expanded.png) |

| Before — 412 dark 200% | After — 412 dark 200% | After — 412 Light 200% |
| --- | --- | --- |
| ![Before 412 dark 200%](before-412-dark-200.png) | ![After 412 dark 200%](after-412-dark-200-expanded.png) | ![After 412 Light 200%](after-412-light-200-expanded.png) |

| After — 320 dark 200% |
| --- |
| ![After 320 dark 200%](after-320-dark-200-expanded.png) |

## Inspected behaviour notes

- **Inline disclosure, not a popup:** `Workout options` now toggles an action
  group rendered in normal flow inside the Today card. It is `aria-expanded`
  with `aria-controls="homeWorkoutOptions"`, and the chevron rotates 180° while
  expanded. No `.action-menu` popup is created.
- **All actions visible and accessible:** `Choose another workout` and
  `Move this workout…` (when the day is movable) are full-width 48px Studio
  action rows with 44px+ targets, wrapping labels, arrow chevrons and no clipping
  at 320/390/412, both themes and 200% text.
- **State and dismissal:** tapping the trigger again collapses the group;
  choosing an action collapses it before the sheet/picker opens; Android system
  Back collapses the expanded group in place, returns focus to the trigger and
  returns `handled` without leaving Home.
- **Stable layout:** expanding/collapsing only toggles the panel `hidden` state
  and aria/chevron state — `scrollY` is unchanged, no viewport overflow appears,
  and the action rows remain inside the card bounds with the prescription both
  collapsed and fully expanded.
- **Shared menu audit:** all other overflow triggers still use
  `js/ui/action-menu.js` (Plans create/plan/routine/folder/program/editor menus).
  The shared menu now clamps its measured width/height inside every viewport
  edge (including left-edge triggers, tall 200% lists and bottom nav), toggles
  closed when its own trigger is tapped again, and ties its deferred outside
  tap timer to the menu instance so rapid close/reopen cannot leak dismissal
  listeners. History's inline `Activity actions` already toggled, clamped to
  the right and closed on Back/Escape, so it needed no change.

## Coverage

- `tests/home_today_card.test.js` — inline group markup, hidden/aria state,
  action order, optional Move action and removal of `aria-haspopup="menu"`.
- `tests/action_menu.test.js` — shared left/bottom/top viewport clamping,
  same-trigger toggle, outside tap, Escape and item-selection dismissal.
- `scripts/home-today-browser-check.mjs` — 320/390/412 × both themes × 200%
  matrix over collapsed/expanded prescriptions: toggle, chevron, target size,
  hit-testing, clipping, overflow, scroll stability, inline card bounds,
  action selection and Android Back.
- `scripts/move-day-browser-check.mjs` — the Move action opens from the inline
  group and collapses it before the Move sheet opens.
- Captures are reproducible with `node scripts/home-workout-options-capture.mjs`.
