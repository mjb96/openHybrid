# V9a · Progress reflow — before/after evidence

This gallery is the visual and measured evidence for the Progress reflow slice.
It uses the deterministic
[`synthetic-athlete`](../../../scripts/lib/synthetic-athlete.mjs) fixture in a
real Chromium render. No real athlete data was used.

## How to reproduce

```sh
# baseline: run from a worktree at the parent commit
node scripts/v9a-progress-reflow-capture.mjs --out=docs/screenshots/v9a-progress-reflow/before

# delivered: run from the V9a tree
node scripts/v9a-progress-reflow-capture.mjs --out=docs/screenshots/v9a-progress-reflow/after
```

The capture renders ten modes: Light and Studio dark at 320, 390 and 412 px,
plus 320 and 390 px at 200% root text. It visits Progress (top, Main exercises,
Muscles) and Review → Month (top, consistency chart/table), and writes every
mode's viewport geometry to `geometry.json`.

## Measured at 320 px / 200% text

| Measurement | Before | After |
| --- | --- | --- |
| Whole-document overflow | **6 px** (`scrollWidth` 326) | **0 px** |
| Progress hub overflow | **22 px** | **0 px** |
| Exercise name width / content | 17–33 px visible vs 169–319 px content | 128–279 px visible, content fully within the row |
| PR badge | one at x 304–335, outside the 320 px viewport | every badge at x 16–277, inside the row |
| Chart stacks | scoped `overflow-x: auto` | unchanged |
| Review screen overflow | **15 px** | **0 px** |
| 12-week chart | labels overflow their columns | scoped `overflow-x: auto` rail with 83 px columns |
| Review stats | 2 columns, 136/156 px | 1 column, 288 px |
| Exact Review table | `tabindex="-1"` | `tabindex="0"`, `role="region"`, focus ring |
| Wide-font hub (Verdana stress) | 9–11 px from the 2 rem “Progress” title | 0 px; title 1.8 rem and Reviews stacked at 200% |
| Block Review | 0 px page overflow | 0 px page and block overflow (the 15 px Review overflow above was the Month surface, now 0) |

At 100% text the hub and Block Review already had equal viewport/scroll widths;
the capture confirms 320/390/412 still have no document overflow. On phone-width
one-line rows the decorative sparkline is hidden so the exercise name and PR
badge stay readable; at 200% the row reflows and the sparkline remains below the
name. The delta and metadata remain the text evidence.

## Committed images

- `hub-exercises-{light,dark}-320-200.png` — the clipped initials and off-screen
  PR badge before; full names and visible PR badges after.
- `hub-muscles-{light,dark}-320-200.png` — the band headline and scoped stack.
- `review-{light,dark}-320-200.png` — Block Review top and tab row.
- `review-chart-{light,dark}-320-200.png` — the scoped consistency rail and
  keyboard-scrollable exact table.
- `hub-exercises-{light,dark}-{320,390,412}.png` — default phone/tablet layout.
- `review-chart-{light,dark}-390.png` — default Review layout.

The full ten-mode matrix was rendered; the critical 320/200% and default
320/390 states were inspected, and `geometry.json` in each folder contains every
mode's measurements. These are the representative before/after pairs for review.
