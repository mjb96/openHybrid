# C4 · Rate a set during rest

The real app was rendered in Chromium with the deterministic synthetic athlete.
The [existing W3 rest dock](../w3-rest-timer/after/after-rest-second-set-dark-390.png)
provides the Studio reference at 390 × 844.

## Reproduce

```sh
node scripts/c4-rest-rating-capture.mjs
node scripts/rest-rating-browser-check.mjs --required
```

## Inspected captures

| State | Capture |
| --- | --- |
| Unrated, Studio dark at 390 × 844 | [Rate set 2](rest-unrated-dark-390.png) |
| Open, Studio dark at 390 × 844 | [Reps left in set 2](rating-open-dark-390.png) |
| Open, Light at 390 × 844 | [Light rating scale](rating-open-light-390.png) |
| Saved, Studio dark at 390 × 844 | [2 reps left with Edit](rating-saved-dark-390.png) |
| Editing, Studio dark at 390 × 844 | [Current value selected](rating-edit-dark-390.png) |
| Open, Studio dark at 320 × 844, 200% text | [Narrow layout](rating-open-dark-320-200.png) |
| Open, Light at 390 × 844, 200% text | [Large-text Light](rating-open-light-390-200.png) |
| Open, Studio dark at 412 × 844 | [Wider mobile layout](rating-open-dark-412.png) |

The running clock, Pause, adjustments and Skip are visible above the scale.
The 390 × 844 dock measured 135 px collapsed and 347 px expanded. At 320 × 844
with 200% text, the open dock measured 493 px and covered most of the set
table while the rating and timer controls remained visible. No capture had
document-level horizontal overflow. The saved state shows the recorded effort
and returns focus to Edit. Browser interaction checks cover elapsed time, tap
counts, target geometry, Back, expiry, stale sources and offline reload.
