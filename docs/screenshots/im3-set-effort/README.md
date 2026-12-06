# IM3 — recorded set effort evidence

Rendered from the real Progress surface with a fixed fictional athlete: seven
rated working sets, one failure-only set and one unrated set across three
calendar weeks. The inherited range is 30D ending 6 December 2026.

The “before” captures are the existing Training mix effort chart in Strength
Statistics. The new detail is one tap from Main exercises and from the renamed
**Rep ranges** section.

## Before / after

| Scenario | Before | After | Codex proposal |
| --- | --- | --- | --- |
| 390 Light detail | [Before: Stats effort chart](../design-review-2026-12-05/before-training-mix-light-390.png) | [After](after-set-effort-light-390.png) | [Proposal](../design-review-2026-12-05/proposal-effort-light-390.png) |
| 320 Studio dark detail | [Before: Stats effort chart](../design-review-2026-12-05/before-training-mix-dark-320.png) | [After](after-set-effort-dark-320.png) | [Proposal](../design-review-2026-12-05/proposal-effort-dark-320.png) |
| 412 Light detail | — | [After](after-set-effort-light-412.png) | — |
| 412 Studio dark detail | — | [After](after-set-effort-dark-412.png) | — |
| 320 Studio dark, 200% text | — | [After](after-set-effort-dark-320-200.png) | — |
| 390 Light, 200% text | — | [After](after-set-effort-light-390-200.png) | — |
| 390 Light, no ratings | — | [After](after-set-effort-empty-light-390.png) | — |
| Main exercises row, 390 Light | — | [After](after-main-exercises-row-light-390.png) | — |
| Rep ranges section, 390 Light | — | [After](after-strength-rep-ranges-light-390.png) | — |

## What the detail says

- **7 of 9 working sets rated** leads. Five of the seven rated sets are at
  **3 or fewer reps left** (71%). Two sets have no rating.
- The inclusive split is **0 to 1: 2 (28.6%)**, **Over 1 to 3: 3 (42.8%)**,
  **Over 3: 2 (28.6%)**. Counts sum to the seven ratings; the display shares sum
  to 100 by largest remainder.
- The method records **7 recorded as RIR · 0 estimated from set RPE**, one
  failure-only set counted as unrated, and an **at least 2.2** average because a
  stored 4 is a possible 4+ cap.
- Two calendar weeks qualify for the trend (weeks of 23 and 30 November), so the
  line is drawn with a gap at the one-rating week rather than inventing a point.
  The text table includes the drawn buckets and marks any clipped bucket as
  **Partial period**.
- With no ratings the page says **No set effort recorded** and explains where
  the rating is entered. The split, percentage and trend are absent.
- Strength Statistics now says **Rep ranges** and carries the same **Set effort**
  row; the old second effort chart is gone. Main exercises carries the row even
  when it has no e1RM lift rows, because holds/carries can still have effort.

## Comparison with the Codex proposal

The order — Back/range, Set effort, coverage, share, missing sets, split, trend,
data disclosure, method — matches. The flat Studio canvas, 4px accent bars,
neutral track, divider rules, tabular numbers and both themes match. The
existing Back pill and Strength kicker are retained as the app’s established
detail chrome. The proposal’s 88/96 and 93% are illustrative; this fixture is
7/9 and 71%.

## Measured evidence

- Zero horizontal overflow at 320/390/412 and at 200% text.
- All split values remain visible at 200%; every disclosure/control is at least
  44px.
- Trend chart is SVG with a text table alternative; no chart mark is focusable.
- Empty, no-rating and forced-error/retry states are exercised in
  `scripts/progress-hub-browser-check.mjs`.

Reproduce with:

```sh
node scripts/im3-set-effort-screenshots.mjs
```
