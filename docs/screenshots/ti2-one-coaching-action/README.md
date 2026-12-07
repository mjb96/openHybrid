# TI2 — one coaching action (implementation evidence)

Rendered from the real app on 7 December 2026 at product base `1736c615` plus the
TI2 branch. Synthetic training only; no real health data. The approved design is
[`docs/design/ti2-one-coaching-action.md`](../../design/ti2-one-coaching-action.md).

## Home

The first frame is the existing Home surface with the coaching row scrolled into
view. The row keeps its established place after Today and the quick actions; it
shows one action, one evidence line and one quiet route. The long-name case uses
a 50-character custom lift to prove the evidence wraps instead of widening the
page.

| Case | Light | Studio dark |
| --- | --- | --- |
| Missed sessions, 320px | [320](home-missed-light-320.png) | [320](home-missed-dark-320.png) |
| Missed sessions, 390px | [390](home-missed-light-390.png) | [390](home-missed-dark-390.png) |
| Missed sessions, 412px | [412](home-missed-light-412.png) | [412](home-missed-dark-412.png) |
| Missed sessions, 200% text | [390px](home-missed-light-390-200.png) | [320px](home-missed-dark-320-200.png) |
| Long lift name, 320px | — | [effort row](home-effort-long-dark-320.png) |
| Exact plan week after tap, 390px | [Week 3](home-plan-week-3-light-390.png) | — |
| Exact saved workout after tap, 390px | [Return row](home-activity-return-light-390.png) | — |

## Week in Review

The live Week review uses the same action/evidence/route structure in place of
“Next week’s focus”. The current week is populated with a run so the review
stats remain visible; the missed strength sessions are still counted against the
plan. The historical frame proves the same surface stays observational.

| Case | Light | Studio dark |
| --- | --- | --- |
| Missed sessions, 320px | [320](week-missed-light-320.png) | [320](week-missed-dark-320.png) |
| Missed sessions, 390px | [390](week-missed-light-390.png) | [390](week-missed-dark-390.png) |
| Missed sessions, 412px | [412](week-missed-light-412.png) | [412](week-missed-dark-412.png) |
| Missed sessions, 200% text | [390px](week-missed-light-390-200.png) | [320px](week-missed-dark-320-200.png) |
| Exact plan week after tap, 390px | [Week 3](week-plan-week-3-light-390.png) | — |
| Historical week (no coaching row), 390px | [Previous week](week-historical-no-coaching-light-390.png) | — |

## What the real-browser checks add

- `scripts/home-today-browser-check.mjs` verifies exact copy at 320/390/412,
  both themes and 200%; the 44px route; no horizontal overflow; the unchanged
  Home primary CTA; passive refreshes do not write; the exact plan week and exact
  saved activity; keyboard Back restores the invoking row; Customize can hide
  the card; and deleting the source suppresses the stale action.
- `scripts/progress-hub-browser-check.mjs` verifies the live Week row and exact
  week route, Back/focus, the historical week with no row, and 320px/200% plus
  412px layout.
- `tests/home_strength_insight.test.js`, `tests/weekly_review.test.js`,
  `tests/intensity_mix.test.js`, `tests/progress_share_card.test.js` and
  `tests/weekly_review_view.test.js` cover each candidate, ties, boundaries,
  low coverage, stale evidence, contradictory ratings and mixed-domain inputs.

No schema, migration, dependency, network, permission or programme write is part
of TI2.
