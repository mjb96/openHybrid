# UX4 — Keep the next set clear during rest

**Status** PROPOSED · **Base** main `a06a7c1` · **Date** 5 December 2026 (Sydney)

**Owner** OpenCode · **Reviewer** Codex and product owner · **Roadmap** §26.9

## Objective and scope

After ticking a set, I need to see the next row and how much rest is left at the same time. In the 390 px Light walkthrough, the second bench set produced a three-line PR toast and the translucent timer drew across the focused third row. The timer alone also drew across an upcoming row on barbell rows and across an action in the 320 px Studio one-off. The existing toast guard keeps the toast above the timer. The gap is clearance from workout content.

Scope covers the active strength cockpit, its live PR feedback and the existing preference label. Preserve the five set columns, checked-row record evidence, gear, Finish, previous values, RIR sheet and workout order. The rest state machine, Home timer, notification permissions and closed-app behaviour are outside this slice. The Train landing and empty workout also stay outside this slice. Data impact is presentation only.

## Before and after

| Moment | Today | Proposed |
| --- | --- | --- |
| Tick working set | Advances focus. A floating pill can obscure the next row. | Dock rest above navigation and bring the next row into the clear area. |
| Earn a comparable PR | Row badge plus large floating toast, including repeated banners across qualifying sets. | Record label in the completed row and a polite announcement when Live PR alerts is enabled. |
| Pause or skip | Current controls already work. | Same controls, opaque background and visible pause / expiry state. |

[Visual board](../mockups/studio-design-review.html#workout) · [Light and Studio dark captures](../screenshots/design-review-2026-12-05/README.md) · [Studio logger reference](../screenshots/studio-current-active-light.png)

```text
[‹]   825 kg Volume   2/9 Sets   1:37 Time   [Finish]  existing sticky header
[1 Bench Press 2/3] [2 Row 0/3] [3 …] [gear]            existing exercise rail
Barbell Bench Press                                    existing exercise card
SET   PREV   WEIGHT    VALUE   DONE
S2    80×5    82.5       5       ✓                     existing PR badge in row
S3    80×5   [82.5]     [5]     [ ]                    focus and all inputs clear
────────────────────────────────────                  scroll boundary 8px above dock
[Ⅱ]  Rest                                              opaque dock / split mode below
     1:00                [−15] [+15] [Skip]
────────────────────────────────────                  3px progress track
 Home        Train        Progress        Plans        existing fixed nav
```

## Layout, copy and behaviour

- Reuse the existing `#cockpitTimerBar`, `.rest-pill__pause`, `.rest-pill__clock`, `.rest-pill__actions` and progress track. In active strength only, align the dock with the 16 px content gutters and max 568 px. Place its lower edge 8 px above the rendered bottom nav top, with a single safe-area calculation. Use opaque `--surface-1`, `--border-strong`, `--radius-md`, padding 8 px and a 3 px `--surface-3` track with `--accent` fill. Use no blur. Keep four 44×44 px targets with 4 px gaps, `1.125rem/750` tabular clock and `.75rem/650` status text. The countdown stays beside its label and pause control. When the controls and text cannot fit at min-content width, put Pause and clock on row one, adjustment and Skip on row two. Use the workout scroller, never a dock scroller.
- Use status **Rest**, **Paused**, **Rest complete**. Render the existing time in m:ss including `0:00` at expiry, honour the current expiry lifecycle and announce completion once. Keep the accessible names **Pause rest timer**, **Resume rest timer**, **Subtract 15 seconds**, **Add 15 seconds** and **Skip**. Use the existing pressed state and `role="timer"`. Announce state changes only, with no per-second announcements. Render no dock when rest is off, skipped or otherwise inactive. Use the existing disabled states for controls where the state machine disallows an action.
- The active strength scroll area reserves the measured dock height plus its gap above nav while the dock is visible. On an eligible tick, retain the existing next editable weight focus. Once the rest dock is laid out, reveal the complete target row with the smallest scroll delta. If the row is taller than the available viewport, reveal the focused control and allow the rest of the row to be reached by scrolling. Calculate the visible area using sticky header, active dock, nav and keyboard bounds where available. Use immediate scroll for focus correction and at most one correction per tick or viewport/dock resize. Keep the final set focused when there is no next set. Restore base clearance when the dock hides.
- Keep the completed set’s kind-aware badge where it is anchored to the row. Suppress the large floating toast for successful live PRs in this cockpit. When the existing `livePR` setting is on, announce **New personal record for {exercise}** using a persistent polite live region, once per canonical exercise and PR kind per active session. Announce the first qualifying tick, never a baseline, edit, undo/re-render or a same-session repeat. Retain permitted success haptics on that same trigger. With the preference off, keep the factual badge and saved evidence. Rename visible **Live PR banners** to **Live PR alerts** in Settings and update its existing on/off confirmation to **Live PR alerts on/off**. Preserve the setting key and legacy search terms. Other messages, including errors, retain their existing owner and priority. Ensure the PR announcement cannot overwrite a save/error message.
- If focus is in the dock when Skip hides it, move focus to the next editable field, or to the last completed set’s tick if there is no next set. If the previously focused control is unavailable, focus Finish. Pause, resume and adjustment retain focus. Opening an existing managed sheet leaves the dock behind it and returns focus normally. Use existing reduced-motion and native Back behaviour.

## Component and token reuse

| Existing component | Studio tokens to reuse |
| --- | --- |
| `#view-workout`, `.cockpit-set-row`, `.gym-check` and `.pr-badge` | Keep existing row styles, record tints and focus treatment. Use `--focus-ring` for dock controls as well. |
| `#cockpitTimerBar` (`.global-timer-bar.rest-pill`), `#restPauseBtn`, `#cockpitTimerClock`, `.rest-pill__actions`, `.rest-adj-btn`, `.rest-skip-btn`, `#restProgressFill` | `--surface-1` dock, `--surface-3` track, `--accent` fill, `--text` clock, `--text-2` label, `--border-strong`, `--radius-md`, `--touch-target` (44 px). Retain the existing warning state. |
| `.bottom-nav` and existing viewport handling | `--safe-bottom` once, `--space-1` (4 px control gap), `--space-2` (8 px dock inset/clearance) and `--space-4` (16 px page gutter). Measure the actual nav edge so the safe inset is counted once. |

Use the shared [Studio system](../../DESIGN_SYSTEM.md) and [tokens](../../css/tokens.css). Dock-specific layout applies only to the existing active strength surface.

## Boundary with the planned background alert

[G5 — Background rest alerts](../IMPROVEMENT_ROADMAP.md#171-logging-gaps) follows UX4 as its own implementation slice. UX4 renders the
authoritative state from `js/timers.js`. The running rest keeps the existing
absolute `endsAt` timestamp in the saved snapshot. Pause holds `remaining`
with no active deadline. Resume and adjustment continue through the same timer
actions. The existing Skip and workout lifecycle paths own cancellation.
Reload restores live or paused rest and rejects expired state, as it does today.
The Home rest pill remains a readout of the same snapshot.

Attaching, moving, hiding or repainting the dock, switching the view, announcing
a PR or reflowing for the keyboard must never start, replace or cancel a rest.
**Rest complete** describes foreground countdown state. It is independent of
whether any system notification was delivered. Preserve the existing timer
actions, persistence, foreground sound, haptics and native call sites. G5 owns
OS scheduling, cancellation and deduplication, permission handling, delivery
while backgrounded or closed, and the Android device evidence. UX4 adds no
bridge call, permission prompt, second clock, deadline store, scheduler or
background-delivery copy.

## Source, data and acceptance

Use `js/workout.js` (`focusNextSetRow`, `detectSetPR`, `_startRestAfterTickedSet`), the existing toolbar in `index.html`, `css/styles.css`, scoped Studio overrides in `css/brand-consistency.css`, and the existing setting labels in `js/settings/registry.js` and `js/settings.js`. Read `js/timers.js`, `js/toast.js` and `js/workout/rest-duration.js` to preserve their contracts. Analyse existing PR return paths and the workout identity before registering a live announcement. Dedupe is in-memory on the bound workout identity and resets when the active identity ends or the document reloads. Use no new persisted fields. Keep the existing warm-up, drop, circuit and preset rules. Scope shared selectors to active strength.

| Criterion | Given / when / then | Evidence required |
| --- | --- | --- |
| AC1 | With a long three-lift programme, tick the second set at the bottom of the viewport. The whole next row fits in the clear area when its height fits, with at least 8 px clearance. Focus lands on the next weight and every row control can be tapped without Skip. Typed but unticked rows remain next. | Extend `scripts/ux-active-workout-browser-check.mjs`. Screenshot while the countdown is live and record bounds and hit targets. |
| AC2 | Run ordinary, grouped, off, pause/resume, ±15, expiry and Skip cases. Exactly one timer uses the already resolved duration. A rest duration and paused state reload as today. An off/drop-suppressed case reserves no space. | Extend `scripts/rest-timer-browser-check.mjs`. Use `tests/rest_timer*.test.js`. Retain toast collision assertions for non-PR messages. |
| AC3 | A new and a repeated equal bench set, a first-ever lift, a genuine hold/carry record and a corrected-down row show existing record truth. Only eligible new ticks announce once per kind/exercise with alerts on. No transient PR toast covers controls. Alerts off preserves badges and history. | Extend `scripts/set-row-browser-check.mjs` and `scripts/finish-review-browser-check.mjs`. Compare exact saved flags/receipt before and after. |
| AC4 | At 320/390/412 × 844, plus 320/390 at 200% text and the existing keyboard harness, stopwatch controls, next field and Finish remain reachable. Pause/Skip work with keyboard and restored focus. AA in Light, Studio dark, Slate, Forest and Ember. | `scripts/lg2-keyboard-browser-check.mjs`, `scripts/safe-area-browser-check.mjs`, `scripts/touch-target-browser-check.mjs`, `npm run contrast:audit`. Include final/only-set and suspended sheet cases. |
| AC5 | When a running or paused rest is already present, opening a sheet, returning from Home, changing layout and repainting the cockpit preserve the timer owner, deadline or held remaining time, and snapshot shape. When the same rest expires while the workout is visible, show one **Rest complete** state through the existing lifecycle. A browser reload with an expired snapshot shows no live dock. Presentation events produce no native notification calls. | Extend the existing rest timer browser and persistence assertions. Compare timer state before/after a view change and use the existing pause/reload/expiry fixtures. Android background delivery is verified under G5. |

Capture before/after at 390 in both themes, including a PR tick near the viewport bottom, and at 320 with wrap and enlarged text. Report next-set entry taps (unchanged), number of extra scroll gestures (target zero when full row fits) and screenshots from the active timer state. Apply the shared implementation gate in the [review index](studio-athlete-review.md#implementation-gate).
