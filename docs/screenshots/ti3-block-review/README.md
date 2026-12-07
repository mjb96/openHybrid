# TI3 — programme block review (implementation evidence)

Rendered from the real app on 7 December 2026 at product base `6e648d6` plus the
TI3 branch. The branch is now rebased onto `e6a8d49` (INF1–INF3) without Block
Review UI changes. Synthetic training only; no real health data. The approved design is
[`docs/design/ti3-programme-block-review.md`](../../design/ti3-programme-block-review.md);
the proposed comparison is
[`ti3-proposal-light-390-100.png`](../training-intelligence-2026-12-06/ti3-proposal-light-390-100.png).

The fixture is a four-week block with 12 planned strength opportunities, seven
logged and explicitly finished, five without strength work, one run on a missed
strength day and one unrelated one-off. Every saved session completed its saved
scope. That is why attendance is **7 of 12**, not 12 of 12, while set targets are
**19 of 19 in 7 saved workouts**.

## Rendered states

| Case | Light | Studio dark |
| --- | --- | --- |
| Block Review, 320px | [320](block-review-light-320.png) | [320](block-review-dark-320.png) |
| Block Review, 390px | [390](block-review-light-390.png) | [390](block-review-dark-390.png) |
| Block Review, 412px | [412](block-review-light-412.png) | [412](block-review-dark-412.png) |
| 200% text, 390px | [390px](block-review-light-390-200.png) | — |
| Long plan/day names and lb, 320px @200% | — | [320px](block-review-long-name-dark-320-200.png) |
| Scheduled-session and comparison expansion | [390px](block-review-expanded-light-390.png) | — |
| Observation and plan link | [390px](block-review-what-to-review-light-390.png) | — |
| Exact plan week after tap | [390px](block-review-plan-week-light-390.png) | — |
| Exact History after tap | [390px](block-review-history-light-390.png) | — |
| Incomplete schedule with known rows | [390px](block-review-incomplete-light-390.png) | — |
| No sessions logged in the block | [390px](block-review-empty-light-390.png) | — |

The main state shows the three separate stories: planned strength attendance,
saved set targets plus all recorded strength work, and comparable lifts with
half-period medians. The expanded state shows the dated scheduled rows
(**Finished**, **Logged only**, **No strength logged**, **Schedule unavailable**),
exact History links, and the per-date evidence table. The incomplete state
withholds the aggregate fraction while keeping known dated evidence. The
calendar report below no longer shows an average plan adherence row.

## What the real-browser checks add

- `scripts/progress-hub-browser-check.mjs` verifies the Month entry from the hub,
  exact attendance and set-target copy, the 19/19 vs 7/12 separation, all-strength
  scope disclosure, comparison expansion, exact History and plan links, Back to
  the original Month scroll and focus, no writes from passive expansion, both
  the Week and Month tabs, 320px/200% layout, imperial units, and the removed
  average-adherence claim.
- `scripts/all-lifts-browser-check.mjs` verifies the existing deload action and
  Undo through the new Block Review, and that the calendar report has no average
  adherence row.
- `tests/block_review.test.js`, `tests/block_review_view.test.js`,
  `tests/cross_surface_weekly_progress.test.js`, `tests/weekly_review.test.js`,
  `tests/e1rm_correctness.test.js`, `tests/monthly_report.test.js` and
  `tests/progress_share_card.test.js` cover exact counts, moved days, week start,
  sparse activation, unknown/conflicting anchors, cross-window evidence,
  same-day/duplicate handling, edited saves, unset planned sets, running-off,
  per-date medians, comparison thresholds, malformed loads, alias collisions,
  observation precedence and the shared comparison reducer for TI5.

No schema, migration, history mutation, dependency, network, permission or
automatic programme change is part of TI3. The existing deload action remains
until TI4 replaces its gate.
