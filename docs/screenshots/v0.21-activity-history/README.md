# v0.21 Activity History — screenshot gallery

Deterministic 2× Chromium captures from the fictional FIT fixtures in
`scripts/lib/fit-fixture.mjs` and the synthetic IM2 muscle fixture via
`scripts/activity-history-capture.mjs` and
`scripts/im2-muscle-volume-screenshots.mjs --out=…/heatmap`. No real athlete
data or real device files are used. All captures live beside
[`geometry.json`](geometry.json), which records **50** captures, **2 actual
exported share-card PNGs** and **zero** horizontal-overflow entries at their
captured 320/360/390/412/768/1280 widths, Light/dark and 200% text states.

Representative images were opened and visually inspected; the inspected set
included running/attached F45/standalone F45/functional/strength/cycling/
motocross details in Light/dark, 320/200% and 412 states, chart scrub and
expanded states, the import preview, share sheet and actual exported PNGs, and
the restored body map Light/dark. Follow-up corrections from inspection were
applied before the final capture: token-driven light/dark switching, dynamic
portrait share-card height, pinned share-sheet footer with scrolling body,
compact recording-note strip, wrap-safe source chip, left-aligned import form
controls, realistic interval HR fixtures, headline-metric/HR-first hierarchy,
dense-series marker removal, metric-specific chart colours, and mobile metadata
separator wrapping.

## Owner-review refinement — before / after (identical realistic fixtures)

The owner-requested redesign and data-integrity pass compares the old detail UI
(`redesign/before/`, captured from detached commit `36da8393` with the updated
synthetic fixtures) against the final detail UI (`redesign/after/`) using the
same script (`scripts/activity-history-redesign-capture.mjs`), same synthetic
binary FIT fixtures and same synthetic seeded workout. Each side contains **38**
captures with **zero** overflow entries; `geometry.json` in each folder records
chart visibility in the 390×844 initial viewport:

| Surface | Before plot visible | After plot visible |
| --- | --- | --- |
| F45 attached 390 dark | 0 / 203 px (0%) | **239 / 239 px (100%)** |
| F45 standalone 390 dark | 27 / 203 px (13%) | **239 / 239 px (100%)** |
| Functional 390 dark | 162 / 203 px (80%) | **239 / 239 px (100%)** |
| Strength 390 dark | 0 / 203 px (0%) | **239 / 239 px (100%)** |
| Running 390 dark | 0 / 203 px (0%) | **239 / 239 px (100%)** |
| Cycling 390 dark | 0 / 203 px (0%) | **239 / 239 px (100%)** |
| Motocross 390 dark | 0 / 203 px (0%) | **239 / 239 px (100%)** |

The redesign moves Share + overflow (`•••`) into the compact content header
(with Repeat, Rename, Edit, Change activity type, Save as routine, Detach and
Delete inside the contextual overflow), shows title/date/classification/device
meta, replaces the bordered tile wall with a flat 2×2 primary metric grid
(Duration/Calories/Avg HR/Max HR for F45/HIIT/functional; Distance/Avg pace/
Avg HR for running; Distance/Avg speed/Avg power for cycling; Recorded sets for
strength; Recorded distance clearly marked non-human for motocross), puts the
large interactive HR chart immediately after the primary metrics, then HR
zones, visual aerobic/anaerobic TE 0–5 scales, intervals/laps, collapsible
additional statistics and Recording information. Single-option chart selectors
are hidden and redundant “REAL RECORDED TIMESTAMPS” / “timestamp-accurate”
labels are removed. Dense series render as clean lines/subtle areas with no
persistent per-point dots, one focused inspection marker, real gap breaks and
metric-specific line colours (HR coral/red, pace teal, speed blue, elevation
green, power amber, cadence purple, temperature rose).

Representative files:

- F45 attached: `redesign/{before,after}/detail-f45-attached-{390-dark,390-light,320-dark-200,412-dark}.png`,
  chart focus/scrub/fullscreen `…-chart-390-light.png`, `…-chart-scrub-390-light.png`,
  `…-chart-expanded-390-dark.png`.
- F45 standalone: `redesign/{before,after}/detail-f45-standalone-{390-dark,390-light,320-dark-200,412-dark}.png`
  plus chart focus/scrub/fullscreen captures.
- Functional, strength, cycling, motocross (dark/light, 390) and running
  (dark/light, 320 200%, 412, chart focus/scrub/fullscreen and pace chart):
  `redesign/{before,after}/detail-{functional,strength,cycling,motocross,running}-*.png`.
- Actual exported share-card PNGs from the share-sheet canvas (default privacy
  and explicit route-shape opt-in): `redesign/after/share-export-f45-attached.png`,
  `redesign/after/share-export-running.png` (both 1080×1200, PNG signature
  verified by the browser check; no notes, serials, file names or locations).

## History, naming and import (current main gallery — 50 captures)

| Surface | Captures |
| --- | --- |
| Empty history (dark / light) | `history-empty-390-dark.png`, `history-empty-390-light.png` |
| Populated list dark/light/412 and 320 200% | `history-list-390-dark.png`, `history-list-390-light.png`, `history-list-412-light.png`, `history-list-320-dark-200.png` |
| Calendar with activity dots + 200% | `history-calendar-390-dark.png`, `history-calendar-390-light.png`, `history-calendar-320-light-200.png` |
| FIT import preview (match/attach, recorded name, custom name, privacy) | `import-preview-390-dark.png`, `import-preview-390-light.png`, `import-preview-320-dark-200.png` |
| Shared Rename workout dialog | `rename-dialog-390-dark.png`, `rename-dialog-390-light.png` |

## Premium editorial activity detail

Each imported type has its own adaptive metrics/sections and intelligent
primary-metric prioritisation: attached/standalone F45 and functional use the
conditioning hierarchy (2×2 headline metrics → chart → zones → TE scales →
intervals/laps → additional statistics → recording info) while keeping the
attached logged strength workout visible; running prioritises
Duration/Distance/Avg pace/Avg HR with pace/HR/elevation/power/cadence/
temperature charts, laps/splits, running form, route outline; cycling
prioritises distance/speed/power with speed/power/cadence/elevation/temp
charts and NP/laps; motocross labels distance non-human and hides zero-only
power/cadence charts; strength puts recorded sets before its HR chart;
multisport keeps its three leg rows. Selected captures across widths/themes/
text sizes in the main gallery:

| Surface | Captures |
| --- | --- |
| Attached F45 detail dark/light, 320 200%, 360, 412, tablet 768, desktop 1280, chart view | `detail-f45-attached-390-dark.png`, `detail-f45-attached-390-light.png`, `detail-f45-attached-320-dark-200.png`, `detail-f45-attached-360-light.png`, `detail-f45-attached-412-dark.png`, `detail-f45-attached-768-tablet-light.png`, `detail-f45-attached-1280-desktop-dark.png`, `detail-f45-attached-chart-390-light.png` |
| Standalone F45 dark/light, 320 200%, 412, chart view | `detail-f45-standalone-390-dark.png`, `detail-f45-standalone-390-light.png`, `detail-f45-standalone-320-dark-200.png`, `detail-f45-standalone-412-dark.png`, `detail-f45-standalone-chart-390-light.png` |
| Running detail dark/light, 320 200%, 360, 412, tablet, desktop, chart view, pace tab | `detail-running-390-dark.png`, `detail-running-390-light.png`, `detail-running-320-dark-200.png`, `detail-running-360-light.png`, `detail-running-412-dark.png`, `detail-running-768-tablet-light.png`, `detail-running-1280-desktop-dark.png`, `detail-running-chart-390-light.png`, `detail-running-pace-chart-390-dark.png` |
| Cycling, motocross, multisport, recorded strength sets, functional | `detail-cycling-390-{dark,light}.png`, `detail-motocross-390-{dark,light}.png`, `detail-multisport-390-{dark,light}.png`, `detail-strength-sets-390-{dark,light}.png`, `detail-functional-390-{dark,light}.png` |

## Activity share sheet (privacy defaults + real PNG)

Route shape and notes are **off** by default; the route-opt-in capture and
exported PNG show the unlabelled normalized route shape option. The share sheet
exports a real PNG verified by the browser check (1080×dynamic portrait height,
PNG signature, caption free of notes/serials/file names). Actual exported PNGs:
`share-export-running-default-390-dark.png`,
`share-export-running-route-optin-390-light.png`.

`share-sheet-390-dark.png`, `share-sheet-390-light.png`,
`share-sheet-320-dark-200.png`, `share-sheet-route-optin-390-light.png`.

## Restored Body Muscles heatmap — A/B/C comparison (untouched by refinement pass)

- **A — pre-#541 source (reference milestone capture):**
  [`../im2-muscle-volume/after-muscle-load-body-light-390.png`](../im2-muscle-volume/after-muscle-load-body-light-390.png)
  (original Body Muscles geometry by Ivan Vulović, Apache-2.0).
- **B — v0.20.0 replacement illustration (superseded):**
  [`../progress-analytics-2/after/hub-map-320-light.png`](../progress-analytics-2/after/hub-map-320-light.png)
  (original replacement art shipped in PR #541, now removed from runtime and
  explicitly rejected by owner review).
- **C — restored v0.21 implementation:** [`heatmap/`](heatmap/) captures from the
  current real app (`after-muscle-load-light-390.png`, `…-dark-390.png`,
  `…-light-412.png`, `…-dark-320-200.png`, `…-light-390-200.png`,
  `…-week-light-390.png`, etc.). The exact pre-#541 path/rendering blobs were
  restored and the existing filters, 19-muscle selector, credits, 8-week trends
  and contributor/workout drilldowns remain populated by the same model. The
  owner-review refinement pass did not modify any heatmap artwork, geometry,
  colour or layout file.
