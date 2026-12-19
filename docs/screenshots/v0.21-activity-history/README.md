# v0.21 Activity History — screenshot gallery

Deterministic 2× Chromium captures from the fictional FIT fixtures in
`scripts/lib/fit-fixture.mjs` and the synthetic IM2 muscle fixture via
`scripts/activity-history-capture.mjs` and
`scripts/im2-muscle-volume-screenshots.mjs --out=…/heatmap`. No real athlete
data or real device files are used. All captures live beside
[`geometry.json`](geometry.json), which records 45 captures and **zero**
horizontal-overflow entries at their captured 320/360/390/412/768/1280 widths,
Light/dark and 200% text states.

Representative images were opened and visually inspected; the inspected set
included running and attached F45 details in Light/dark and 320 200%, the chart
view, import preview, share sheet Light/320 200%, and the restored body map
Light/dark. Follow-up corrections from that inspection were applied before the
final capture: token-driven light/dark switching, dynamic portrait share-card
height, pinned share-sheet footer with scrolling body, compact recording-note
strip, wrap-safe source chip, and left-aligned import form controls.

## History, naming and import

| Surface | Captures |
| --- | --- |
| Empty history (dark / light) | `history-empty-390-dark.png`, `history-empty-390-light.png` |
| Populated list dark/light/412 and 320 200% | `history-list-390-dark.png`, `history-list-390-light.png`, `history-list-412-light.png`, `history-list-320-dark-200.png` |
| Calendar with activity dots + 200% | `history-calendar-390-dark.png`, `history-calendar-390-light.png`, `history-calendar-320-light-200.png` |
| FIT import preview (match/attach, recorded name, custom name, privacy) | `import-preview-390-dark.png`, `import-preview-390-light.png`, `import-preview-320-dark-200.png` |
| Shared Rename workout dialog | `rename-dialog-390-dark.png`, `rename-dialog-390-light.png` |

## Premium adaptive activity detail

Each imported type has its own adaptive metrics/sections: attached F45 strength
(zones/TE/sets/linked workout), running (pace/HR/TE/elevation/temperature/
power/running form/laps), cycling (speed/power/NP/cadence/elevation), motocross
(motorised distance note, no pace claim), multisport (three legs), recorded
strength sets (no guessed names) and functional conditioning (interval laps/
steps). Selected captures across widths/themes/text sizes:

| Surface | Captures |
| --- | --- |
| Attached F45 detail dark/light, 320 200%, 360, 412, tablet 768, desktop 1280, chart view | `detail-f45-attached-390-dark.png`, `detail-f45-attached-390-light.png`, `detail-f45-attached-320-dark-200.png`, `detail-f45-attached-360-light.png`, `detail-f45-attached-412-dark.png`, `detail-f45-attached-768-tablet-light.png`, `detail-f45-attached-1280-desktop-dark.png`, `detail-f45-attached-chart-390-light.png` |
| Running detail dark/light, 320 200%, 360, 412, tablet, desktop, chart view, pace tab | `detail-running-390-dark.png`, `detail-running-390-light.png`, `detail-running-320-dark-200.png`, `detail-running-360-light.png`, `detail-running-412-dark.png`, `detail-running-768-tablet-light.png`, `detail-running-1280-desktop-dark.png`, `detail-running-chart-390-light.png`, `detail-running-pace-chart-390-dark.png` |
| Cycling, motocross, multisport, recorded strength sets, functional | `detail-cycling-390-{dark,light}.png`, `detail-motocross-390-{dark,light}.png`, `detail-multisport-390-{dark,light}.png`, `detail-strength-sets-390-{dark,light}.png`, `detail-functional-390-{dark,light}.png` |

## Activity share sheet (privacy defaults + real PNG)

Route shape and notes are **off** by default; the route-opt-in capture shows the
unlabelled shape option. The share sheet exports a real PNG verified by the
browser check (1080×dynamic portrait, PNG signature, caption free of notes/
serials/file names).

`share-sheet-390-dark.png`, `share-sheet-390-light.png`,
`share-sheet-320-dark-200.png`, `share-sheet-route-optin-390-light.png`.

## Restored Body Muscles heatmap — A/B/C comparison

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
  and contributor/workout drilldowns remain populated by the same model.
