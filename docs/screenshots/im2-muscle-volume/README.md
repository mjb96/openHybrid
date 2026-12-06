# IM2 — muscle volume evidence

Rendered from the real Progress surface with a fixed fictional athlete and a
3M inherited range ending 19 November 2026: **18.6 weighted sets across 16
muscles**, six ranked rows shown, the remaining ten behind the disclosure.

The before captures are the previous Muscle load detail (period map above a
current-week recovery list). The proposed capture is the Codex board.

## Before / after

| Scenario | Before | After | Codex proposal |
| --- | --- | --- | --- |
| 390 Light detail | [Before](../design-review-2026-12-05/before-muscle-load-light-390.png) | [After](after-muscle-load-light-390.png) | [Proposal](../design-review-2026-12-05/proposal-muscles-light-390.png) |
| 320 Studio dark detail | [Before](../design-review-2026-12-05/before-muscle-load-dark-320.png) | [After](after-muscle-load-dark-320.png) | [Proposal](../design-review-2026-12-05/proposal-muscles-dark-320.png) |
| 412 Light detail | — | [After](after-muscle-load-light-412.png) | — |
| 412 Studio dark detail | — | [After](after-muscle-load-dark-412.png) | — |
| 320 Studio dark, 200% text | — | [After](after-muscle-load-dark-320-200.png) | — |
| 390 Light, 200% text | — | [After](after-muscle-load-light-390-200.png) | — |
| 390 Light, body diagram open | — | [After](after-muscle-load-body-light-390.png) | — |
| 390 Light, week guide open | — | [After](after-muscle-load-week-light-390.png) | — |

## What the detail says

- **18.6 weighted sets** is the selected 3M period; **Across 16 muscles**.
- **Muscles trained** lists the period rank with credited sets and **1 training
  day** / **2 training days**; six rows are visible and **Show 10 more muscles**
  reveals the rest without reordering or losing focus.
- The bar is the row value divided by the largest displayed muscle. The numbers
  and order carry the comparison; the bar is decorative.
- **Body diagram** is closed by default and mounts lazily on first open, using
  the same period model. Caption: **Shade shows each region’s share of weighted
  sets in this period.**
- **How sets are counted** explains that compound exercises credit more than
  one muscle and that the combined total can exceed logged sets.
- **This week’s volume guide** is a separate disclosure dated **16–22 Nov**. It
  keeps the existing focus/tracked sections, typical ranges, status and
  last-trained text, without recovery tiles or recovery row labels. **Open volume
  guide** focuses the existing Volume Guide heading; Back reopens this disclosure
  and restores focus.
- Mixed mapped/unmapped work adds **Some logged exercises don’t have a muscle
  breakdown.** while preserving the mapped totals.

## Comparison with the Codex proposal

The order and hierarchy match: h1, total, across line, Muscles trained, six
ranked rows with bar, Show more, body diagram, method, current-week guide. The
flat Studio canvas, dividers, 4px accent bars, tabular numbers and both themes
match. Differences are deliberate: the inherited range lives in the existing
breadcrumb range chip rather than a second date under the h1; the current Back pill is
retained; the fixture values (18.6 / 16 muscles) differ from the proposal's
illustrative 114 / 12. The proposal's current-week guide is closed, as is ours.

## Measured evidence

- Zero horizontal overflow at 320/390/412 and at 200% text.
- Ranked values and training-day lines remain readable at 200%; all controls are
  at least 44px.
- Empty, no-mapping, mixed-mapping, calculation-error/retry, Show more, lazy map
  and guide Back/focus round-trip are exercised in
  `scripts/muscle-load-browser-check.mjs`.

Reproduce with:

```sh
node scripts/im2-muscle-volume-screenshots.mjs
```
