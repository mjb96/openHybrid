# W4 usability walkthrough — shortlist

Synthetic athlete, pinned clock (`2026-11-30`, Australia/Sydney). These are
reproduction captures, not proposed designs. W4a implements items 1–2; W4b
implements items 3–5 after W4a merges. See the
[W4a evidence](../w4a-workout-interaction/README.md).

## 1. Rest timer follows the athlete into another workout

**Steps.** Start Monday Upper Strength, tick S1 (Bench Press), return to Train,
choose another workout → Tuesday Lower Strength.

**Observed.** The cockpit switches to **Lower Strength / Tue (Lower)**, but the
3:00 rest dock remains active. Its next-set line changes to
**Back Squat · S1 · 105 kg × 5**, while the persisted rest lift is still
**Barbell Bench Press**. Monday remains logged/in progress. No warning or
cleanup. Screenshot: `01-rest-timer-cross-workout.png`.

**Correction.** When selecting a different workout/day while a rest is active,
dismiss that rest and clear the next-set line (and cancel its native/persisted
end), or keep the timer but name its original lift and suppress the new day’s
targets. The former is simpler and truthful. No schema change.

**Benefit.** Prevents a rest and target from being applied to the wrong
session. **Risk:** medium — session/day-switch path, but the timer API already
owns dismiss/native cleanup.

## 2. “Set removed” Undo covers the rest controls

**Steps.** Tick S1 to start a rest, open S2’s set sheet, tap **Remove set**.

**Observed.** `#setUndoSnack` is 744–812 px, the rest dock 739–826 px; the
snackbar sits above the dock (z-index 9998) and covers the clock, +15/Skip and
the next-set line. Its inline dark style is also outside the shared Undo/toast
system. Screenshot: `02-set-removal-covers-rest.png`.

**Correction.** Reuse the shared Undo/toast placement and rest-surface
clearance, or move this snackbar above the dock and apply Studio tokens.
Preserve the existing 44 px Undo and restore action.

**Benefit.** The athlete can still pause/skip/extend rest after correcting a
set. **Risk:** low–medium — snackbar code only; no data or timer contract.

## 3. Exercise picker at 320/200% clips labels and footer

**Steps.** 320 px, 200% text, open **Add Exercise**.

**Observed.** Closed filter labels read **All mus…**, **All mov…**,
**All equi…**; names read **Barbe…**, **Band Ches…**, **Cable Crun…**,
**Burpee Bro…**. The fixed footer note “Browse the whole library” is clipped
behind the custom-add row. List 369 px, footer 101 px, no page overflow.
Screenshots: `03-exercise-picker-320-200.png`,
`03b-exercise-picker-320-200-bottom.png`.

**Correction.** At narrow/large-text widths, stack the three filters, let
result names wrap, and put the custom-add/footer in normal flow (or reserve its
full height). No search/model change.

**Benefit.** Large-text users can identify filters and exercises and read the
footer. **Risk:** medium — picker layout only; no catalogue or navigation
change.

## 4. Threshold pace has no unit and ignores the distance unit

**Steps.** Set distance unit to **Mi**, open Settings → Units & language.

**Observed.** The field shows **4:30** with aria-label “Threshold pace” and no
`/mi` or `/km`. Stored `thresholdPaceSeconds` is canonical seconds per
kilometre (270), while the registry summary formatter converts to `/mi`. The
page input bypasses that conversion. Screenshot:
`04-threshold-pace-miles.png`.

**Correction.** Display the field in the selected distance unit with an
explicit `/km` or `/mi` suffix, and convert entered pace back to canonical
seconds per kilometre on save. Reuse the existing pace formatter/conversion
owner; keep stored data canonical.

**Benefit.** Runners cannot accidentally save a per-mile value as per-km (or
read the wrong zones). **Risk:** low–medium — unit conversion around an
existing setting; no schema change.

## 5. Rest presets never show which one is active

**Steps.** Settings → Timer alerts.

**Observed.** Warm-up 0:45, Compound 3:00, Accessory 2:00, Isolation 1:30
match **Standard**, but none of Efficient/Standard/Strength is highlighted or
exposed as pressed. `_setRestPresetActive` adds `.active`; the shared segmented
control styles `.is-selected` and this row has no `aria-pressed`. Screenshot:
`05-rest-preset-no-active.png`.

**Correction.** Use the shared `is-selected` state plus `aria-pressed=true` for
the exact matching preset; leave all unselected for custom values.

**Benefit.** The athlete can tell whether defaults are Standard or custom at a
glance. **Risk:** low — one state function and its UI contract.

## Suggested order

1. Rest-timer cross-workout cleanup (correctness).
2. Set-removal Undo vs rest controls (blocks controls).
3. Threshold pace unit (data-entry correctness).
4. Exercise picker 320/200% layout (accessibility).
5. Rest-preset active state (polish).

W4a implements items 1–2; W4b follows from the approved merged baseline for
items 3–5. Each item is independent of V2, V5a and V8; none requires a new
architecture, schema or native capability.
