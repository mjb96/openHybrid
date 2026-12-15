# V8 — Active workout cockpit and finish safety

*Implemented for owner review on `opencode/v8-active-workout-cockpit` targeting
public semantic version **`0.10.0`** (MINOR feature/refinement from `0.9.0`).
No tag, GitHub Release or signed build is created by this slice.*

## Scope and decisions

V8 keeps the existing logger, set-entry, timers, set-shape, performed identity,
rest, review and receipt owners. It refines the live cockpit and completes the
unresolved lifecycle boundaries needed before guarded PWA activation (V15b):

1. **Current exercise orientation.** The open exercise card shows
   `Exercise N of M` (and `Superset X of Y` where applicable) above the exercise
   name and target. The rail remains the direct one-tap index. The next
   incomplete set remains the only next-set cue and now exposes
   `aria-current="true"` for assistive technology, while the tick remains the
   only completion action.
2. **320 / 200% active header reflow.** The compact volume/sets/time stats use
   an auto-fitting grid on narrow viewports so values wrap by their real text
   width at enlarged text instead of overlapping. Labels are never dropped.
3. **Transactional Finish recovery.** `closeFinishSessionModal` snapshots every
   field it mutates before touching state, disables duplicate submission while
   saving, and awaits the local write. On storage failure it restores the exact
   live draft (sets, notes, duration, status, session key and PR stats), keeps
   the Finish dialog open, shows an inline recovery message with **Export
   backup**, and leaves the session unfinished with no receipt or navigation.
   **Keep Training** and the existing **Discard workout** confirmation remain
   unchanged. Retrying after storage recovers saves the same session once.
4. **Restart / flush guard for V15b.** `js/workout/lifecycle.js` is a pure read
   model over the existing draft, in-progress state, timer, rest and pending-save
   owners. The cockpit exposes `window._hybridGetWorkoutLifecycle()` and
   `window._hybridFlushWorkoutForRestart()`; the flush commits the visible draft
   through the existing save owner and returns the resulting guard. It does not
   perform a reload, worker activation or update check.

No schema migration, new store, second session model, new dependency or
network surface is introduced. Schema v19 and mandatory Sex enforcement remain
unchanged.

## States and edge cases

- No active session / finished session: restart-safe guard.
- Draft, in-progress status, active timer, rest timer or pending debounced save:
  blocked with explicit reason/message.
- One-off/routine sessions resolve through the same active-session identity as
  the cockpit.
- Finish at 0 logged sets keeps the existing no-data dialog (no Finish action).
- Finish save failure (quota/storage exception): draft preserved, modal open,
  inline recovery + backup action, safe actions re-enabled; retry succeeds after
  storage is available.
- Complete, partial, skipped, warm-up, hold, carry, superset, kg/lb and effort
  behavior are preserved and covered by the existing cards/checks.

## Acceptance matrix

| Requirement | Status | Evidence |
| --- | --- | --- |
| Current exercise and next set lead; `Exercise N of M`; next row ARIA | DONE | `js/templates.js`, `js/workout.js`, `css/styles.css`; `ux-active-workout-browser-check` visual/interaction passes; [gallery](../../screenshots/v8-cockpit/README.md). |
| Adaptive five-column/stacked rows, warm-up/hold/carry/kg/lb/superset/effort remain intact | DONE | Existing set-row, warmup-ramp, superset, set preferences and keyboard checks; `ux-active-workout` and `set-row` passes on final tree. |
| 320/200% header reflow without clipping/overlap | DONE | `@media (max-width:360px)` stats grid; 320/390 200% captures inspected; `ux-active-workout` layout assertions; no page overflow. |
| Keyboard/IME and rest dock remain clear of entry | DONE | `lg2-keyboard-browser-check` and `rest-timer-browser-check`; focused field/sheet bounds and dock clearance unchanged. |
| Finish storage failure shows recovery, preserves draft and never opens a false receipt | DONE | `js/workout.js` transactional snapshot/rollback + `#summarySaveStatus`/`#summarySaveRecovery` in `index.html`; `finish-review-browser-check` failure/retry section; failure capture inspected. |
| Unsafe-to-restart/flush guard exposed for V15b | DONE | `js/workout/lifecycle.js`, `getActiveWorkoutGuard`/`flushActiveWorkoutForRestart` in `js/workout.js`, window accessors in `js/app.js`; `tests/workout_lifecycle.test.js`; `ux-active-workout` guard pass. |
| No schema/data loss; mandatory Sex intact; versioning policy applied | DONE | Schema v19 unchanged; `npm run verify` 3,725 Node tests; version `0.10.0` synced across mirrors; PR bump gate requires MINOR bump from `0.9.0`; build id regenerated. |

## Evidence at the implementation tree

- `npm run verify`: typecheck, `version:check` (`0.10.0`), `build-id:check`,
  precache, workflow/theme guards, **3,725 Node tests** and smoke passed.
- Focused real-browser checks passed: `ux-active-workout-browser-check`
  (including the new lifecycle guard and position/ARIA assertions),
  `finish-review-browser-check` (including storage failure/retry),
  `set-row-browser-check`, `lg2-keyboard-browser-check` and
  `rest-timer-browser-check`.
- `docs/screenshots/v8-cockpit/` captures regenerated and inspected.
- Full local `npm run preflight` passed **71/71 browser checks in 640.8 s**
  (concurrency 3, one timeout retry which passed); Gradle
  `testDebugUnitTest assembleDebug` passed with merged debug manifest
  `versionName="0.10.0"` and staged assets carrying internal build id
  `b4bf322e521f9`. Exact-head Required verification is recorded on the PR.

## Residual risks and gates

- Physical Android device testing remains an outstanding owner/device gate
  (APK1, G5 and V8 keyboard/native Back/rest checks); emulator/CI evidence is not
  a hardware pass.
- V15b (guarded PWA activation) is not implemented here; it must consume the
  exposed guard and flush result before offering restart, alongside its
  multi-client/worker protocol.
- No tag, release or signed Android build was created.
