# IM2 — See where working sets went

**Status** MERGED — AUTOMATED VERIFIED · **Merged** main `4a9b187` · **Base** `d63c680` · **Date** 6 December 2026 (Sydney)

**Owner** OpenCode · **Reviewer** Codex and product owner · **Roadmap** §17.4, §26.9

## Objective and scope

When I review a training period, I want to see which muscles got work and understand how that relates to my plan. At both mobile widths inspected, Progress → Muscles opened a large map that used the 30D range. The first numeric list showed the current calendar week, and its first three numbers described recovery categories. On the fixture, “3 weighted sets” for chest followed a month-long map. The numbers answer different questions even when both are accurate.

Ship the **Sets** part of the queued Lifts proposal using the existing Muscle load route. Make the selected period’s ranked set totals the answer. Keep the body diagram as optional context. Give current-week priorities and planned volume a separate, clearly dated entry into the existing Volume Guide. Defer the Fatigue and Strength modes, custom target ranges, strength standards, planned overlays on past windows and a new week/month stepper. Readiness and per-exercise progress already own those adjacent questions. Keep the Main exercises band, Muscle band chart/filters, existing Volume Guide and existing exercise drilldowns.

## Before and after

| Today | Proposed |
| --- | --- |
| Inherited range appears above a roughly viewport-half anatomical diagram. | The same range labels the total and the first ranked rows. |
| Recovery count and weekly list follow a period map. | Current-week priorities have their own labelled disclosure and date. |
| The term “weighted sets” appears with minimal context. | A short method explains how multiple muscles share credit and why this can exceed logged sets. |

[Visual board](../mockups/studio-design-review.html#muscles) · [Light and Studio dark captures](../screenshots/design-review-2026-12-05/README.md)

```text
[‹ Progress]                                  existing Back / range
Muscle load                                    h1
6 Nov – 5 Dec                                  inherited period
114 weighted sets                              tabular hero
Across 12 muscles
────────────────────────────────────────────
Muscles trained                                h2
Quads                           16.5          left label, right value
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━             4px comparison bar
6 training days
Triceps                         14.5
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━
7 training days
[… four more rows]
[Show 6 more muscles]                         only if count > 6
[Body diagram]                                same range, closed
[How sets are counted]                        methodology, closed
────────────────────────────────────────────
[This week’s volume guide ▸]                  closed; 30 Nov – 6 Dec
                                               opens same-week detail below
```

## Layout, exact copy and actions

- Reuse **Muscles** on the hub and **Muscle load** on its existing pushed destination. Root uses `.view-container`, the origin-aware Back row, and its existing range breadcrumb. The content title is a semantic h1 `2rem/1.1/800` with `-.04em` tracking. Place range text `.8125rem/1.4` below, or use the existing breadcrumb as the only range label where it already communicates the full dates immediately above the h1. Never render identical date text twice. Use existing page gutters (16 px) and 20 px between regions. Keep `--bg`, `--text`, `--text-2`, dividers and a single `--accent` hue.
- Render a `2rem/1.08/800` tabular total with `.875rem/650` unit **weighted set(s)** and line **Across {N} muscle(s)**. When displayed total is exactly one, singular; fractional values use plural. Use one decimal maximum, grouped digits and split value and unit on reflow. Use **Muscles trained** as a `1.05rem/1.3/750` heading before ranked rows. Each row has 8 px block padding, quiet bottom divider, name `1rem/750`, tabular numeric value `1rem/750` aligned to the same right edge, line **{N} training day(s)** in `.8125rem`, and 4 px bar on `--surface-3`. Row width = value divided by largest displayed muscle; zero has no fill. Decorative bar is hidden from assistive technology because numbers and order communicate the comparison. Rows are static, with no chevrons or fake target.
- Show up to six rows. When more exist, use a 44 px `aria-expanded` disclosure **Show {N} more muscles** toggling to **Show fewer muscles**. Keep focus and the same row order. Wrap names and align metrics at default text sizes. When label + unit + number do not fit, place value, training days and then bar under the name. At 200% text the name and all quantities must remain readable, even the longest localized string.
- After the list, **Body diagram** uses an existing `details` disclosure. Only render it when mapped data is available and the existing diagram toggle allows it. Mount the shared map lazily. Caption **Shade shows each region’s share of weighted sets in this period.** Leave count and list available with the diagram off. Below it **How sets are counted** reads **Exercises can count toward more than one muscle. Each muscle gets part or all of a set based on the exercise. The combined total can be higher than your number of logged sets.** Preserve the existing heat tokens and accessible legend/description.
- Add a separated disclosure **This week’s volume guide** with the actual current calendar week date as a subline and visible only when the existing week model has guidance or rows to show. Inside, show **{A} of {B} focus muscles in the typical range** only if B>0. Keep existing Focus muscles / Tracked only sections, same scoped totals and reference labels, and last-trained text as **Trained today**, **Trained yesterday**, **{D} days ago**, **No recent work**. Remove the header tiles for “recovering / ready or fresh / not trained yet” and suppress those row labels on this surface. Keep the underlying timing owner. Where the model exposes a reference, retain it as **Typical range {L}–{H} weighted sets this week** with the existing status in text. Keep weekly facts separate from period ranks. Footer action **Open volume guide** opens existing Strength Stats and reveals/focuses its **Volume Guide** heading after render, via the registered push intent. Back restores the open disclosure and focus. If no active plan, guidance has no projected label or action to edit a plan. Link to the guide by default when weekly rows exist, including inactive-plan history.
- For a period with no working sets use **No working sets logged in this period.** For logged working sets with no muscle mapping use **No muscle breakdown for the exercises logged in this period.** For mixed mapped/unmapped use **Some logged exercises don’t have a muscle breakdown.** The current-week disclosure follows its own state even if the selected period is empty. If the period model errors, **Couldn’t calculate muscle volume.** and **Try again** through the existing local model/status UI. Render a skeleton only for real loading. Failed mapping or load must not produce guessed numbers or recovery advice.

## Component and token reuse

| Existing component | Studio tokens to reuse |
| --- | --- |
| `.an-topline`, `.subview-back-btn`, `#analyticsRangeChip`, `#analytics-muscle-load` and `.pg-band__value` | Reuse the existing Progress shell and display type, `--bg`, `--text`, `--text-2`, `--accent-text` and `--focus-ring`. |
| `rankedRows()` and `stateBlock()` from `band-kit.js` | Use static rows with the existing `.pg-row__name`, `.pg-row__value`, `.pg-row__status` and track/bar elements. Use scoped rules for the prescribed ordering. Apply `--surface-3`, `--accent`, `--divider`, `--space-1`, `--space-2`, `--space-4` and `--space-5`. |
| `muscleHeatmapHTML()` in `body-heatmap.js`, current-week `.muscle-load-row` and `.pg-band__action` for the guide link | Keep the shipped diagram’s `--heat-0` through `--heat-4`, and use `--text-2`, `--accent-text`, `--focus-ring` and `--touch-target` for the disclosures and guide navigation. |

Use the shared [Studio system](../../DESIGN_SYSTEM.md) and [tokens](../../css/tokens.css).

## Data, source and acceptance

- `js/analytics/muscles.js` (`buildMuscleModel`) owns period totals, descending rank with name tie-breaker, canonical muscle labels and training dates. Use `resolveRange` from `js/analytics/ranges.js` with the originating Progress range, `indexSlotsByDate` and the already defined contribution rules; a muscle trained twice on one date counts as one training day. Weighted values and bar widths use the same precision as model rows. Verify period headline sums the same rows the detail renders, including collapsed rows. Use the same model’s display precision for the Muscles band headline so it agrees exactly. Preserve e1RM and workout set counts. Extend the existing set traversal with mapped/unmapped counters only if needed to differentiate empty states, with the same eligibility definition and no duplicate traversal.
- `js/analytics/muscle-load.js` and `js/analytics/volume-guide.js` own the **current calendar week** rows, recency and ranges. Use `model.weekStart/weekEnd` for the week shown. Planned context stays in the existing guide through `liftTarget` and current activation/week logic. Never compare a historical range to a current plan as if the timelines correspond. Exclude future dates, unfinished invalid rows and warm-ups per owner. Respect archived/imported/one-off sessions, Sunday/Monday week start, no synthetic targets for unmapped work. Weights and units do not enter set credit.
- Edit `js/analytics/views/view-muscle-load.js`, `js/analytics/views/view-muscles.js` (matching headline precision only), `js/analytics.js`, `js/analytics/navigation.js`, `js/navigation/destinations.js`, `index.html` for host order, and `css/progress.css` / owning analytics styles. The guide’s existing heading is rendered by `js/analytics/views/view-strength.js`; give it a stable id and non-tabstop focus target for the push. Preserve its existing entry points. Reuse `js/home/body-heatmap.js` and `musclesBody`. Keep no new settings, IDs persisted in state, schema, dependency or network.

| Criterion | Given / when / then | Evidence required |
| --- | --- | --- |
| AC1 | Select 30D then 3M in Progress. Muscle Load carries each exact range and sorts by weighted sets. Period total/rows agree with hub to one decimal. Week disclosure dates stay the current week independently. | Extend `scripts/progress-hub-browser-check.mjs` and `scripts/muscle-load-browser-check.mjs`. Screenshot before/after in both Studio themes. |
| AC2 | In dated archived, one-off and active fixtures with compound fractional credits, long names, 0/1/6/7+ muscles, same-date sessions, warm-ups and unmapped lifts, all values match model evidence. Missing vs zero and 1/≥2 pluralisation are correct. | Extend `tests/muscles_model.test.js`, `tests/muscles_view.test.js`, `tests/muscle_load.test.js`. Compare week start Mon/Sun and check an end-of-month range. |
| AC3 | Disclose more, diagram and week with keyboard or touch. Diagram’s hidden preference leaves the exact list. Guide opens at its heading, and Back returns to focus and disclosure state. Plan off yields no planned claim. | `scripts/muscle-load-browser-check.mjs`, `scripts/volume-guide-browser-check.mjs`, destination and Customize browser gates. |
| AC4 | Check 320/390/412, 320/390 at 200% text, Light and Studio dark and alternate palette chart colours. Essential text and values wrap without overlap. Skeleton/error and offline render as designed. | Real geometry, contrast and screen captures. Confirm rows and dates ahead of map in reading order, with no loss of existing Volume Guide features. |

Apply the shared implementation gate in the [review index](studio-athlete-review.md#implementation-gate).

## Implementation evidence

Before/after captures at 320/390/412 in Light and Studio dark, with 200% text,
the lazy body diagram and the current-week guide, are in
[docs/screenshots/im2-muscle-volume](../screenshots/im2-muscle-volume/README.md).
The real-browser contract is `scripts/muscle-load-browser-check.mjs`.
