# W4a — Workout interaction corrections

Synthetic athlete, pinned clock (`2026-11-30`, Australia/Sydney). Before
captures come from W3 `85525d5`; after captures come from the W4a branch.

## Cross-workout rest timer

**Before:** after ticking Monday Bench S1 and choosing Tuesday Lower Strength,
the cockpit switches to Tuesday but the 3:00 rest remains. Its next line says
**Back Squat · S1 · 105 kg × 5**, while the persisted rest lift is still
**Barbell Bench Press**. The rest snapshot is present.

**After:** the same switch leaves no active dock, no next-set line and no
persisted rest. Monday’s completed S1 remains stored; returning to Monday,
navigating Home/Progress/Train or cancelling the picker keeps the rest. A
confirmed week advance (same weekday, new `workoutSessionKey`), a direct
selected-day change, Quick Activity for another day and Today Summary for
another day also clear it.

Restored ownership is covered too: a keyed rest restores with no next-set line
until a matching session is selected; a legacy snapshot with no key suppresses
ambiguous context, survives a same-session reload/selection and is dismissed by
a genuinely different explicit selection.

## Set-removal Undo placement

| State | Before | After |
| --- | --- | --- |
| Active rest | bespoke dark snackbar at 744–812 px over the 739–826 px dock | shared Undo bar at 669–729 px, 10 px above the 739–826 px dock |
| Paused rest | same overlap | same shared bar above the paused dock |
| Completed rest | same overlap | same shared bar above the completed dock |
| 320/200% | bespoke inline styling | Undo 557–617 px, dock 627–826 px, gap 10 px, no overflow |
| Dock grows / viewport shrinks | one-time offset | re-measured: at a 100 px dock on 320×700, Undo 456–516 px, dock 526–626 px, gap 10 px |

The shared bar shows **Set removed** with a 44 px **Undo** button, keeps the
exact set-restore action, and preserves active/paused/completed rest state.
The custom inline `#setUndoSnack` implementation is removed; the shared
`activityUndoBar` now uses the measured rest clearance, follows
`rest-dock:change`, window resize and `visualViewport` resize without polling,
and its 6 s set-removal window is preserved.

## Files

- `before/cross-workout-switch-390.png`, `after/cross-workout-switch-390.png`
- `before/set-removed-active-390.png`, `after/set-removed-active-390.png`
- `before/set-removed-paused-390.png`, `after/set-removed-paused-390.png`
- `before/set-removed-completed-390.png`, `after/set-removed-completed-390.png`
- `before/set-removed-active-320-200.png`, `after/set-removed-active-320-200.png`
- `geometry.json` in each side

## Contracts

`rest-timer-browser-check` now covers:

- rest preserved across Home/Progress/Train, picker cancel and reopening the
  same workout;
- rest cleared on switching to a different workout, a direct selected-day
  change, Quick Activity, Today Summary and a confirmed same-weekday/new-week
  advance, with persisted rest and next-set line cleared and the original
  completed sets retained;
- restored keyed rest has no premature next context; legacy ownership is
  unknown, suppresses context, survives same-session selection and dismisses
  on a different explicit selection;
- shared Undo placement above the dock in active, paused and completed rest;
- live re-measurement after the dock grows and after a viewport resize;
- exact set restore, 44 px Undo, 6 s window and no horizontal overflow.

No schema, storage contract, timer persistence identity or Android notification
capability changed.
