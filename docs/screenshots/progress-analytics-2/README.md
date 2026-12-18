# Progress & Analytics 2.0 — design directions, before/after gallery

Deterministic Chromium captures from the
[`synthetic-athlete`](../../../scripts/lib/synthetic-athlete.mjs) fixture (no
real athlete data) on the pinned clock. The design directions were static
prototypes rendered at 390px Light for evaluation; before and after captures are
real app renders. Every image listed below was opened and visually inspected.

## Design directions evaluated (390px Light)

| Direction | Capture | Verdict |
| --- | --- | --- |
| **A — Momentum** (selected) | ![Direction A](directions/direction-a-momentum-390-light.png) | Warm editorial hero, oversized volume figure, gradient momentum chart, metric chips, dark PR cards and anatomical map. Best hierarchy, brand fit and mobile scanability. |
| **B — Performance Console** | ![Direction B](directions/direction-b-console-390-light.png) | Dark telemetry tiles and ring gauge; energetic but generic dashboard-template density, duplicating the headline across tiles. |
| **C — Training Atlas** | ![Direction C](directions/direction-c-atlas-390-light.png) | Editorial narrative with annotated trajectory, asymmetric anatomy and rhythm dots; distinctive but longer to read and less immediate than A. |

The chosen implementation refines Direction A with an equal-period chart axis,
one summary strip inside the hero, the existing anatomical map and dark-mode
parity.

## Before → after: Progress landing

| Surface | Before | After |
| --- | --- | --- |
| Progress overview, 390px Light | ![Before hub light](before/hub-overview-390-light.png) | ![After hub light](after/hub-overview-390-light.png) |
| Progress overview, 390px Studio dark | ![Before hub dark](before/hub-overview-390-dark.png) | ![After hub dark](after/hub-overview-390-dark.png) |
| Progress overview, 320px Light 200% text | ![Before hub 320 200](before/hub-overview-320-light-200.png) | ![After hub 320 200](after/hub-overview-320-light-200.png) |
| Progress overview, 412px Light | — | ![After hub 412 light](after/hub-overview-412-light.png) |
| Progress overview, 412px Studio dark | — | ![After hub 412 dark](after/hub-overview-412-dark.png) |
| Progress overview, 320px dark 200% text | — | ![After hub 320 dark 200](after/hub-overview-320-dark-200.png) |

**What changed visually:** the flat heading + plain summary row + stacked text
bands became a paper/charcoal hero with a teal data glow, oversized tabular
figure, gradient chart with labelled periods and interactive metric chips; the
period summary is a quiet four-cell strip inside the hero; a dark/tinted Record
book card grid and an anatomical Training map with ranked muscle bars follow
before the existing bands.

## Before → after: Record book

| Surface | Before | After |
| --- | --- | --- |
| Record book, 390px Light | ![Before records light](before/records-sheet-390-light.png) | ![After records light](after/records-sheet-390-light.png) |
| Record book, 390px Studio dark | ![Before records dark](before/records-sheet-390-dark.png) | ![After records dark](after/records-sheet-390-dark.png) |

**What changed visually:** summary stats (Estimated PRs, Lifts tracked, Latest
record), a method paragraph separating estimated 1RM from direct achievement
records, teal section framing, wrapped lift names and converted display units.

## Before → after: Exercise analytics

| Surface | Before | After |
| --- | --- | --- |
| Exercise analytics top, 390px Light | ![Before exercise light](before/exercise-analytics-390-light.png) | ![After exercise light](after/exercise-analytics-390-light.png) |
| Exercise chart + direct records, 390px Light | ![Before chart light](before/exercise-chart-390-light.png) | ![After chart light](after/exercise-chart-390-light.png) |
| Exercise analytics, 390px Studio dark | ![Before exercise dark](before/exercise-analytics-390-dark.png) | ![After exercise dark](after/exercise-analytics-390-dark.png) |

**What changed visually:** tinted hero and stat grid, teal gradient area chart
with latest-session caption and 44px **Open latest session** link, **Direct set
records** clearly separated from estimated e1RM, and friendly dates instead of
raw ISO strings.

## Additional after captures

### Records and Training map

| 390px Light | 390px Studio dark |
| --- | --- |
| ![After records 390 light](after/hub-records-390-light.png) | ![After records 390 dark](after/hub-records-390-dark.png) |
| **320px Light** | **390px Light 200% text** |
| ![After map 320 light](after/hub-map-320-light.png) | ![After map 390 light 200](after/hub-map-390-light-200.png) |
| **320px Studio dark 200% text** | **412px Light** |
| ![After map 320 dark 200](after/hub-map-320-dark-200.png) | ![After map 412 light](after/hub-map-412-light.png) |

The anatomical diagram reuses the existing synthetic-athlete-safe body path
owner and heat ramp; it starts inside the overview map and still respects the
existing `Body diagram` hide preference. At 320px/200% text the map card stacks
above the ranked rows without overflow.

## Measured geometry and performance

| Mode | Document overflow | Hub buttons <44px | Hero height | Map height | Record cards |
| --- | --- | --- | --- | --- | --- |
| 390 Light | 0 px | 0 | 442 px | 286 px | 6 |
| 390 Studio dark | 0 px | 0 | 442 px | 286 px | 6 |
| 320 Light | 0 px | 0 | 444 px | 438 px | 6 |
| 412 Light | 0 px | 0 | 453 px | 286 px | 6 |
| 412 Studio dark | 0 px | 0 | 453 px | 286 px | 6 |
| 390 Light 200% | 0 px | 0 | 676 px | 422 px | 6 |
| 320 dark 200% | 0 px | 0 | 835 px | 577 px | 6 |

Full per-mode numbers (including records sheet rows/feed/focus and browser
errors) are in [`after/geometry.json`](after/geometry.json). On the 3-year
synthetic history, dashboard composition measured 13.8–16.8 ms median across
30D/3M/1Y/All with bounded buckets; Chromium open settled within two frames
(27.7–62 ms) with ~21.5–24.3 MB JS heap.

## How to reproduce

```sh
# After captures, synthetic athlete only — writes after/*.png + geometry.json
node scripts/progress-v2-capture.mjs --out=docs/screenshots/progress-analytics-2/after
# Real-browser contracts (require Chromium)
node scripts/progress-hub-browser-check.mjs --required
node scripts/records-browser-check.mjs --required
```

The before captures were produced from `main` at `9cb721837b318449f12350708d6350eba43c4427`
with the same synthetic athlete and `v9a-progress-reflow-capture.mjs`; the
direction prototypes are evaluation artifacts (not shipped).

Design rationale, audit, evidence review, calculation matrix, acceptance
criteria and deferred opportunities:
[`docs/design/progress-analytics-2/README.md`](../../design/progress-analytics-2/README.md).
