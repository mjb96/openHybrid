# Progress & Analytics 2.0 — design directions, before/after gallery

Deterministic Chromium captures from the
[`synthetic-athlete`](../../../scripts/lib/synthetic-athlete.mjs) fixture (no
real athlete data) on the pinned clock. The design directions were static
prototypes rendered at 390px Light for evaluation; before and after captures are
real app renders. Representative captures across Light/Studio dark, 320/390/412
and 200% text were opened and visually inspected; the complete set and
per-mode measurements are in [`after/`](after/) and
[`after/geometry.json`](after/geometry.json).

## Design directions evaluated (390px Light)

| Direction | Capture | Verdict |
| --- | --- | --- |
| **A — Momentum** (selected) | ![Direction A](directions/direction-a-momentum-390-light.png) | Warm editorial hero, oversized volume figure, gradient momentum chart, metric chips, dark PR cards and anatomical map. Best hierarchy, brand fit and mobile scanability. |
| **B — Performance Console** | ![Direction B](directions/direction-b-console-390-light.png) | Dark telemetry tiles and ring gauge; energetic but generic dashboard-template density, duplicating the headline across tiles. |
| **C — Training Atlas** | ![Direction C](directions/direction-c-atlas-390-light.png) | Editorial narrative with annotated trajectory, asymmetric anatomy and rhythm dots; distinctive but longer to read and less immediate than A. |

The chosen implementation refines Direction A with equal-period buckets
(7D/custom daily, 30D 5×6d, 3M 6×15d, 1Y calendar months), one summary strip
inside the hero that never repeats the selected headline metric, an interactive
chart, original anatomical artwork, pinned exercises, the redesigned Record book
and exercise analytics, and the new visual language applied across every
Progress detail screen.

## Before → after: Progress landing

| Surface | Before | After |
| --- | --- | --- |
| Progress overview, 390px Light | ![Before hub light](before/hub-overview-390-light.png) | ![After hub light](after/hub-overview-390-light.png) |
| Progress overview, 390px Studio dark | ![Before hub dark](before/hub-overview-390-dark.png) | ![After hub dark](after/hub-overview-390-dark.png) |
| Progress overview, 320px Light 200% text | ![Before hub 320 200](before/hub-overview-320-light-200.png) | ![After hub 390 light 200](after/hub-overview-390-light-200.png) |
| Progress overview, 412px Light | — | ![After hub 412 light](after/hub-overview-412-light.png) |
| Progress overview, 412px Studio dark | — | ![After hub 412 dark](after/hub-overview-412-dark.png) |
| Progress overview, 320px Light | — | ![After hub 320 light](after/hub-overview-320-light.png) |
| Progress overview, 320px dark 200% text | — | ![After hub 320 dark 200](after/hub-overview-320-dark-200.png) |

**What changed visually (final iteration):** the header keeps its quiet
History/Units/method/Share/Customize actions and adds a five-chip range bar
(`7D 30D 3M 1Y All`, 30D default) plus a discreet calendar control; the focus
row gains a quiet **Compare periods** action. The Momentum hero is a rounded
warm-paper/charcoal card with a teal data glow, full-width metric chips
(Volume/Sets/Sessions), oversized tabular figure, honest comparison pill or
unavailable sentence (signed percentage without a redundant direction arrow),
an unobstructed interactive chart with a compact inspection readout below the
plot/expand/data table, and a four-cell summary strip inside the hero that
omits the active headline metric (Volume detail remains a 44px link/action). All
bands below now use matching elevated cards with divider-separated content, so
the hub reads as one system.

## 7D range, custom dates and pinned exercises

| Surface | Light | Studio dark |
| --- | --- | --- |
| 7D rolling range (seven weekday buckets, aligned previous week) | ![7D light](after/hub-7d-390-light.png) | ![7D dark](after/hub-7d-390-dark.png) |
| Custom date range panel (discreet calendar control) | ![Custom light](after/hub-custom-390-light.png) | ![Custom dark](after/hub-custom-390-dark.png) |
| Pinned exercises card (favourite lift trend/latest/change) | ![Pinned light](after/hub-pinned-390-light.png) | ![Pinned dark](after/hub-pinned-390-dark.png) |

7D resolves to seven rolling calendar days including today and compares with the
preceding seven days; rest/missing days remain real zero/rest points with
weekday labels (`Tue–Mon` in the pinned-clock capture). Custom dates validate
inclusive local start/end order and future limits inline, persist additively
and compare against the preceding equal window. Pinned exercises read the
existing favourites setting and canonical exercise detail model, so no new
store is introduced. When equipment setup profiles are configured, pinned
cards and session actions carry the active setup label; the 7D chart remains
fully readable before interaction because the selected-day value, comparison
and history action live in a compact readout below the plot (no floating
overlay covers the line, and keyboard-only guidance is hidden on touch-only
interfaces).

## Before → after: Record book

| Surface | Before | After |
| --- | --- | --- |
| Record book, 390px Light | ![Before records light](before/records-sheet-390-light.png) | ![After records light](after/records-sheet-390-light.png) |
| Record book, 390px Studio dark | ![Before records dark](before/records-sheet-390-dark.png) | ![After records dark](after/records-sheet-390-dark.png) |
| Progress Record book section, 390px Light | ![Before records hub](before/hub-overview-390-light.png) | ![After hub records light](after/hub-records-390-light.png) |
| Progress Record book section, 390px Studio dark | — | ![After hub records dark](after/hub-records-390-dark.png) |

**What changed visually:** the hub Record book gives one featured latest
estimated-1RM achievement (trophy, lift plus setup label when configured,
value, `+kg/+%` gain pill, previous best and date, Open lift) followed by
supporting rows with distinct kind labels and improvement pills. The Records
sheet adds three summary stats (Estimated PRs, Lifts tracked, Latest record),
the featured latest achievement, a collapsed “How records are estimated” method
(setup/convention separation explained), estimated-1RM labels, converted
display units, wrapped lift names, one table row per lift + setup bucket +
calculation convention (convention labels appear only on collision), and a
setup-labelled PR feed sourced from the complete event index while preserving
search/table/feed hooks. Record links retain their exact setup/cohort/date
context; opening a historical record resolves archived setups read-only, shows
the `Record context · … (archived) · legacy convention` line with “Your active
setup was not changed”, and opens the full comparable bucket when the record is
outside the active range. The records browser check drives rendered navigation
between active Home dumbbells and archived Commercial gym records through the
table, a Progress record card and the PR feed, including 320px/200% overflow.

## Before → after: Exercise analytics

| Surface | Before | After |
| --- | --- | --- |
| Exercise analytics top, 390px Light | ![Before exercise light](before/exercise-analytics-390-light.png) | ![After exercise light](after/exercise-analytics-390-light.png) |
| Exercise chart + direct records, 390px Light | ![Before chart light](before/exercise-chart-390-light.png) | ![After chart light](after/exercise-chart-390-light.png) |
| Exercise analytics, 390px Studio dark | ![Before exercise dark](before/exercise-analytics-390-dark.png) | ![After exercise dark](after/exercise-analytics-390-dark.png) |
| Exercise chart, 390px Studio dark | — | ![After chart dark](after/exercise-chart-390-dark.png) |

**What changed visually (final quality pass):** exercise analytics is
chart-led: Pin to Progress and Share chart actions, range chips
(`7D 30D 3M 1Y All`), a hero latest-session card with estimated-PR badge, e1RM
change (no duplicate arrow), relative-strength estimate and setup-context line
when profiles exist; a responsive 2×2 summary strip keeps values such as
`102.5kg × 5` on one line at 390px dark, 320px and enlarged text; an
interactive metric-switch chart with previous-best line/PR markers/fullscreen/
data table and a compact static inspection readout below the plot (previous
session delta and an **Open this session** action, replacing the large floating
tooltip and redundant bottom latest-session jump). The coaching **Performance
read** (best, weekly trend, previous period, consistency, estimated PR context)
is followed by **Direct set records** and dated session evidence. Share chart
paints the model's already-display-unit volume once (7,850 kg on screen and in
the exported image) and labels the range + active setup.

## Exported share cards (actual PNG bytes)

| Progress summary card, 390px Studio dark | Exercise progress card, 390px Studio dark |
| --- | --- |
| ![Exported progress card](after/export-progress-card-390-dark.png) | ![Exported exercise card](after/export-exercise-card-390-dark.png) |

Both PNGs were exported through the app's real Share controls (download path,
1080×1350) from the same synthetic athlete and opened for visual inspection.
They agree with the on-screen models on every value and unit; the Progress card
includes the Main exercises row with setup context when present, and the
exercise card shows the hero `102.5kg × 5`, performance trend, `7,850 kg` total
volume (no double conversion), sessions, best set and estimated PR count.

## Training map (original anatomy)

| 390px Light | 390px Studio dark | 320px dark 200% text |
| --- | --- | --- |
| ![Map light](after/hub-map-390-light.png) | ![Map dark](after/hub-map-390-dark.png) | ![Map 320 dark 200](after/hub-map-320-dark-200.png) |
| **320px Light** | **390px Light 200% text** | **412px Studio dark** |
| ![Map 320 light](after/hub-map-320-light.png) | ![Map 390 light 200](after/hub-map-390-light-200.png) | ![Map 412 dark](after/hub-map-412-dark.png) |

The anatomical figures are refined original inline SVG front/back artwork
(200×420 coordinate space, natural silhouette/proportions with
shoulder/torso/limb transitions and muscle contours, 19 canonical muscle keys
across front and back, mirrored left-side paths, pointer-addressable regions
with hover titles and selected state, readable inactive muscles on the dark
surface, accent-stroke/soft-glow selected highlighting, and decorative mode
elsewhere). The map SVG is labelled as an image; the 44px native 19-option
muscle select and filter chips are the accessible keyboard/screen-reader
equivalent. The overview map is large and interactive: All / Direct /
Assisting filter, 19-option muscle select, heat legend, selected-muscle detail
with direct vs assisting split, previous-period sentence, 8-week trend,
contributing exercises and exact contributing workouts with links. Ranked
top-five muscle bars remain below the detail, and the existing `musclesBody`
hide preference suppresses the figure while keeping ranked muscles. The earlier
vendored `body-paths.js` file is no longer shipped; `NOTICE.md` retains the
historical Apache-2.0 attribution.

## Compare periods sheet

| Top / selectors, 390px Light | Top / selectors, 390px Studio dark |
| --- | --- |
| ![Compare light](after/compare-sheet-390-light.png) | ![Compare dark](after/compare-sheet-390-dark.png) |
| **Metrics table, 390px Light** | **Metrics table, 390px Studio dark** |
| ![Compare details light](after/compare-sheet-details-390-light.png) | ![Compare details dark](after/compare-sheet-details-390-dark.png) |

The managed sheet compares Period A/B from a native select (`Selected range`,
`Previous period`, presets, programme activation entries, `Custom dates…`).
Results include period summary cards, a normalisation sentence (equal window or
per-week rates), a fixed-layout Training load table with both A and B visible at
mobile widths, Comparable strength only for the same canonical exercise +
exact equipment setup bucket + calculation convention with ≥2 dated sessions in
both periods (mixed/malformed setup lift entries excluded and noted, archived
and unrecognised setup labels retained, legacy unstamped sets never merged with
stamped setups), signed percentage/direction without a duplicate arrow, Muscle
distribution shares, Personal records from the complete event index, programme
adherence labelled as the current schedule projected over activation dates, and
a collapsed calculation-method list. Custom dates are validated inline with a
visible alert.

## Year heatmap and Progress detail cohesion

| Year at a glance, 390px Light | Year at a glance, 390px Studio dark |
| --- | --- |
| ![Year heatmap light](after/year-heatmap-390-light.png) | ![Year heatmap dark](after/year-heatmap-390-dark.png) |

**What changed visually:** the Year tab opens with a compact annual strip (53
week columns) plus active-weeks and longest-streak facts, then four quarter
tabs; the active quarter's three monthly grids are visible while all 12 monthly
grids and every day button remain in the DOM for accessibility/contracts.
Shading reflects measured training time only — rest days stay neutral and no
adherence is inferred from missing days.

All other Progress detail screens share the new studio cohesion layer in
`css/brand-consistency.css` and appended token-only rules in `css/progress.css`
(editorial headers, tinted segmented tabs, rounded section panels, consistent
stat strips and card dividers). This was verified by the existing detail
contracts and browser checks rather than duplicated screenshots.

## Photo comparison

| Side-by-side / Split view, 390px Light | Split reveal, 390px Studio dark | 320px dark 200% text |
| --- | --- | --- |
| ![Photo split light](after/photo-split-390-light.png) | ![Photo split dark](after/photo-split-390-dark.png) | ![Photo split 320 dark 200](after/photo-split-320-dark-200.png) |

The photo viewer adds a Side by side / Split view toggle; Split view clips the
newer image over the selected comparison image with a 44px reveal range and
dated badges while keeping Close, Edit entry, Replace photo and Delete photo.
The captures add two real PNGs through the dated entry on the local device
fixture; blobs remain in IndexedDB and no image leaves the device.

## Measured geometry

Full per-mode numbers (range rows, compare table fit, custom-panel bounds,
records sheet, exercise detail, year view, photo split, browser errors) are in
[`after/geometry.json`](after/geometry.json).

| Mode | Document overflow | Hub buttons <44px | Hero height | Map card height | Record cards | Compare table fits | Custom panel overflow | Errors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 390 Light | 0 px | 0 | 621 px | 1129 px | 5 | yes | 0 px | 0 |
| 390 Studio dark | 0 px | 0 | 621 px | 1129 px | 5 | yes | 0 px | 0 |
| 320 Light | 0 px | 0 | 633 px | 1131 px | 5 | yes | 0 px | 0 |
| 412 Light | 0 px | 0 | 636 px | 1129 px | 5 | yes | 0 px | 0 |
| 412 Studio dark | 0 px | 0 | 636 px | 1129 px | 5 | yes | 0 px | 0 |
| 390 Light 200% | 0 px | 0 | 982 px | 1618 px | 5 | yes | 0 px | 0 |
| 320 dark 200% | 0 px | 0 | 1215 px | 1627 px | 5 | yes | 0 px | 0 |

Additional measured facts across the seven modes: five range chips with 30D
selected by default; four summary cells inside the hero; seven 7D chart rows
with weekday labels `Tue Wed Thu Fri Sat Sun Mon` and eyebrow
`Last 7 days · Momentum`; 19 unique addressable anatomy keys; 12 compare metric
rows with `tableFits: true` and two periods; records sheet with 3 hero stats,
featured achievement, collapsed method, 8 visible table rows and 18 feed rows;
exercise detail with 5 range chips, interactive chart points, compact readout
session action, no redundant latest-session jump, unclipped summary strip, Pin
and Share controls and zero overflow; year view with 53 strip weeks, 4 quarter
tabs and 3 visible of 12 months; photo split capture at 390 Light, 390 dark and
320 dark 200% reports two images, two modes, Split view active at `72%`, 44px
range and zero overflow. The two exported share-card PNGs at 390 dark were
opened and matched the on-screen models/units.

## How to reproduce

```sh
# After captures, synthetic athlete only — writes after/*.png + geometry.json
node scripts/progress-v2-capture.mjs --out=docs/screenshots/progress-analytics-2/after
# Real-browser contracts (require Chromium)
node scripts/progress-hub-browser-check.mjs --required
node scripts/records-browser-check.mjs --required
node scripts/measures-browser-check.mjs --required
node scripts/all-lifts-browser-check.mjs --required
```

The before captures were produced from `main` at `9cb721837b318449f12350708d6350eba43c4427`
with the same synthetic athlete and `v9a-progress-reflow-capture.mjs`; the
direction prototypes are evaluation artifacts (not shipped).

Design rationale, audit, requirements ledger, calculation matrix, acceptance
criteria and deferred opportunities:
[`docs/design/progress-analytics-2/README.md`](../../design/progress-analytics-2/README.md).
