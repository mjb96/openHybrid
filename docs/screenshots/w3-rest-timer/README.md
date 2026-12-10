# W3 — Rest timer and workout polish

Synthetic athlete only. Before captures were rendered from W2 `dc331ad`; after
captures come from the W3 branch. The fixture ticks two bench sets, leaving S3
as the next row; the rest dock is captured running, paused and complete.

## Running rest

| | Before | After |
| --- | --- | --- |
| Dock content | “Rest”, clock and actions only | “Rest”, clock, actions and **Next: Barbell Bench Press · S3 · 82.5 kg × 5** |
| Target source | none | the existing `.is-next` row’s own value/prescribed attributes; no second calculation |
| Load meaning | none | reuses the row’s `data-load-mode` / `data-load-basis`: bodyweight and assisted omit effective body mass, banded names the band load, dumbbell each/per-side/total is explicit |
| Ambiguous load | — | omitted rather than guessed |
| Dock height at 390 | 69 px | 87 px |
| Dock clearance | measured | re-measured after the next line appears; 200% reserved 115 px |
| Overflow | 0 | 0 at 320/200% |

The next line updates after a tick, an un-tick, a field edit, a set append/remove
or a reload. A blank row omits the target instead of guessing; a timed row shows
its time, a carry/distance row its distance, a warm-up keeps its `W` label and
the final set says **Final set — finish when ready**.

## Completed rest

| | Before | After |
| --- | --- | --- |
| Control | **Pause** at 0:00, which did nothing | **✓ / Dismiss rest timer**, using the existing `dismiss-rest` action |
| Skip | still offered | hidden; one clear completion action |
| Progress fill | forced to 100% while the clock read 0:00 | **0%**, matching remaining-time semantics |
| Status | Rest complete | Rest complete |
| +15 after completion | controls changed, clock stayed at 0:00 | controls restored **and the clock actually counts down** |
| Reduce revived timer to zero | — | returns to 0:00 / Rest complete / Dismiss, clears the persisted end |

Adding +15 seconds after completion now restarts the real countdown (the interval
is null after expiry) and restores Pause. Reducing the revived timer to zero
enters the same completed state and cancels the persisted/native end time. Paused
adjustments change the held remaining without resuming the clock.

## Toast

`#sysToast` previously shipped with the hidden text **“Session Saved ✓”** inside
an `aria-live="assertive"` alert. It now starts empty and still keeps the same
role/live contract; only a real action writes text.

## Files

- `before/rest-second-set-light-390.png` / `after/…`
- `before/rest-second-set-dark-390.png` / `after/…`
- `before/rest-second-set-light-320-200.png` / `after/…`
- `before/rest-second-set-dark-320-200.png` / `after/…`
- `before/rest-paused-dark-390.png` / `after/…`
- `before/rest-complete-dark-390.png` / `after/…`

## Contracts

- `tests/rest_context.test.js` covers reps, load-only, blank targets, warm-ups,
  timed work, carries, bodyweight, assisted/banded, each/per-side/total bases,
  ambiguous omission and the final-set cue.
- `tests/rest_alert_bridge.test.js` covers a completed rest cancelling the
  native mirror, leaving no stale snapshot and +15 scheduling a fresh future
  end.
- `rest-timer-browser-check` covers active, paused, completed and skipped
  states; paused adjustment; actual elapsed time after completed → +15; manual
  reduction to zero; next-set edits and transitions; reload; group rest;
  320/390/412 and 200% text; the final set; 44 px controls; dock clearance;
  toast overlap and no horizontal overflow.
- `c2-observation-browser-check` asserts the toast starts empty with its live
  contract intact.
- No schema, storage, scoring, prescription, Android notification or timer
  persistence contract changed.
