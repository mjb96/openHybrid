# Personalised Training Intelligence — ASC-07a / ASC-08a and consistency review

**Status: review candidate (branch `opencode/personalised-training-intelligence`,
based on released `main` `4de32632` / `0.18.1`; target public version `0.19.0`,
MINOR).** Draft PR only — the exact head is recorded on the draft PR and
exact-head CI is authoritative. Merge and deployment require explicit owner
approval after that exact head is verified. Physical Android acceptance remains
**NOT RUN** (human/device gate).

This slice delivers the two next adaptive milestones recommended in the
[Adaptive Strength Coaching ledger](../adaptive-strength-coaching/README.md):
**ASC-07a** per-exercise progression style and preferred effort range, and
**ASC-08a** optional per-exercise setup profiles with setup-aware history. It
also closes the targeted progression-consistency review (Progress vs TI1 stall,
Rep-first rep-range cap, abrupt 21→22-day inactivity transition, fixed 2.5 kg
step vs equipment ladders, partial effort coverage), wires the existing
recovery/readiness owners into progression as conservative coaching, and adds
targeted data-integrity, browser and visual evidence. Schema v20 is unchanged.

## 1. Scope and non-goals

**In scope**

- Per-exercise progression preference in the existing Exercise settings sheet:
  `Inherit default` / Double / Linear / Rep-first / Autoregulated, effective
  value + source copy, reset to inherit, and an optional preferred RIR range
  (0–4, min ≤ max) that resolves independently from style.
- Program Editor: explicit plan-wide style copy names its precedence, a
  `Use app default instead` reset removes the explicit plan style, and the
  target sheet explains that a plan effort range outranks an exercise
  preference.
- Optional per-exercise setup profiles: create, rename, select, remove
  (soft archive retains historical labels), up to 8 setups; optional
  setup-specific canonical progression increment and per-display-unit weight
  ladder; minimal-friction progressive disclosure and no setup burden for
  ordinary users.
- Setup-aware history and progression: newly completed sets carry `setupId`;
  existing stamps are never overwritten; switching setup retains each setup's
  history and never transfers a load recommendation; returning to a setup
  recovers its active context; legacy/unstamped sessions remain the `null`
  bucket; mixed-setup sessions fail closed; saved recap compares only the
  recorded setup while all-time PR baselines stay all-time.
- Consistency review: Progress stall list uses the engine/TI1 definition for
  every lift; Rep-first and goal rep bonuses never exceed an explicit rep
  range; graduated return (≤14 normal / 15–41 ease-back / 42+ restart);
  owned equipment ladders are authoritative rather than blocked by the global
  step; enough rated sets are required for effort decisions while a failure
  flag remains direct evidence; exposed decisions carry source labels.
- Recovery integration: the pure `recoverySignalForState` bridge maps only the
  existing `buildReadinessSnapshot` + `assessOvertrainingRisk` owners to
  `high` / `watch` / `null`, and logger, Home and Progress supply it to the
  engine. No new score, store, state mutation or automatic plan change.
- Data integrity and verification: additive preference fields/setup stamps in
  backup import validation/repair/merge and round-trips; personal setup
  definitions/stamps never leak into routines, plan JSON or training context;
  new unit suites, a real-Chromium check, rendered captures, `verify`,
  full `preflight`, Android verification and exact-head CI.

**Explicit non-goals**

- ASC-07b set-role effort targets (top set vs back-off) remains deferred —
  authored J&T/Shed role sets keep their owners and generic role sets still
  fail closed for comparable progression.
- ASC-08b richer programme-volume review/transfer verification (preview/Undo
  across all volume edits, physical-device CSV/backup round trip) remains
  deferred until the WLC worktrees converge.
- No schema migration, no new storage owner, no cloud/account/network call, no
  new dependency, no change to loading/metric/set-entry owners, no automatic
  programme mutation, no retroactive rewrite of completed history.
- No merge, release tag, production deployment or signed build in this
  delivery. Physical Android device acceptance is not simulated.

Active Codex WLC worktrees (`codex/wlc-02-fix`, `codex/wlc-03-followup`) were
inspected and left untouched; this branch is a separate worktree based on
`main`. Overlapping files are modified only here and are listed in the PR.

## 2. User-visible behaviour and ownership

| Surface | Change | Owner |
| --- | --- | --- |
| Exercise settings sheet (Logger card gear and Program Editor row) | New **Progression** group: `Inherit default / Double / Linear / Rep-first / Autoregulated`, effective value (`Effective · <source> · <style>`), explanatory source copy, `Reset to inherit`. Nested **Preferred effort range** disclosure with min/max RIR inputs, effective-plan/preference copy, validation and clear. Nested **Setups** disclosure with selectable chips, optional add/rename, step, ladder and remove; only shown to weighted/assisted exercises; `None` selects the unstamped legacy bucket. | `js/workout/exercise-options.js`, `js/workout/exercise-progression.js`, `js/workout/exercise-setups.js`, `css/styles.css` |
| Program Editor → Progression | Explicit a style note now says the plan-wide style applies ahead of individual exercise preferences; an explicit plan style shows `Use app default instead`, which removes `program.progressionStyle` so exercise then app defaults resolve again. No plan style explains the exercise → app-default order. Target sheet hint states a plan effort range takes priority over an exercise preference. | `js/program_builder.js`, `css/programs.css`, `js/navigation/destinations.js` |
| Logger focus card and setup context | Progression card carries resolved `strategySource`; the exercise card shows `Setup · <name>` when a setup is active; a fresh setup without comparable history says `First time with this setup — today sets your baseline.` and does not borrow previous-load/history lines from another setup. New completions stamp `setupId`; unticking (or an invalid correction/shape switch that uncompletes a row) withdraws the stamp; copied workout rows do not inherit source stamps. | `js/workout.js`, `js/templates.js`, `js/engine.js`, `js/session-recap.js`, `js/workout/edit-saved.js` (unchanged semantics, mixed sessions fail closed), `js/workout/one-off-session.js`, `js/workout/set-mutations.js` |
| Progress / Home / receipts | Progress `buildStallList` sends every lift through `computeDiagnosticForLift` with the active programme/target/recovery signal; Home return uses the same graduated stages and wording; saved recap projects the next slot with the recorded setup id and excludes cross-setup prior rows/next projections while keeping all-time PR baselines. | `js/analytics/stall-list.js`, `js/home/strength-insight.js`, `js/session-recap.js`, `js/engine.js` |
| Settings copy | Exercise options footnote mentions progression/setups; progression step note names barbell plates, equipment without a ladder and setup overrides; strategy footer names plan and exercise precedence. | `js/settings/registry.js`, `js/settings/render.js` |

## 3. Resolution rules and decisions

### 3.1 Precedence (highest first)

1. Specialised authored progression models (J&T and Shed PPLUL) — never enter
   the generic resolver; authored role/rep objectives remain their owners.
2. Explicit prescription/call override (`override`, e.g. an explicit slot
   override or a legacy caller style argument).
3. Explicit programme-wide style (`program.progressionStyle`).
4. Individual exercise preference (`exercisePrefs[key].progressionStyle`).
5. Global Settings default (`settings.progressionStrategy`).
6. Built-in conservative default (`double`).

`resolveProgressionStrategySource` in `js/programs/progression-style.js` is the
single pure source-aware owner; `js/workout/exercise-progression.js` reads the
exercise preference and resolves style/effort. `resolveProgressionStrategy`
remains a compatible value-only wrapper. Engine slots record `style`,
`styleSource`, `styleResolved: true` only when already resolved; the evaluator
still re-resolves direct callers. No inherited value is ever copied into
`program.prescriptions`, `program.progressionStyle` or stored targets.

### 3.2 Effort range is independent

Plan prescription range > exercise preferred range > no prescribed range.
`resolveExerciseEffortTarget` and `effectiveEffortTargetForEvaluation` build an
ephemeral evaluation target for the pure evaluator and never mutate stored
prescriptions. `evaluateAdaptiveProgression` receives `planEffortTarget` for
historical prescription comparability (`historyEffortTarget`) so adding or
clearing an exercise preference cannot make past sessions look like a different
prescription. Evidence records `effortSource` (`plan` / `exercise` / null) and
the effective target. An effort RIR range of 0–4 is canonical; imported RPE-only
values normalize to RIR bounds and invalid/reversed pairs are repaired with an
honest import report.

### 3.3 Setup profiles

Definitions live beside the existing durable exercise preferences in
`settings.exercisePrefs[key]`:

```json
{
  "setups": [
    {
      "id": "exs_home",
      "name": "Home dumbbells",
      "incrementKg": 5,
      "ladder": { "kg": [10, 15, 20, 25], "lb": [] },
      "archived": false
    }
  ],
  "activeSetupId": "exs_home"
}
```

- IDs are bounded (`1–48` chars, `[A-Za-z0-9_.:-]+`), unique per exercise, max
  8 setups; names trim to 32 chars; increments are canonical kg in
  `0.25–20`; ladders normalize through `normalizeWeightList` and stay separate
  for kg/lb display units.
- Adding a setup makes it active and seeds no hidden tuning. Removing a setup
  soft-archives it so historical labels resolve, hides it from new selection,
  and activates the next remaining setup when the removed one was active.
  Selecting `None` stores `activeSetupId: null` (legacy/unstamped bucket).
- Newly completed sets receive top-level `setupId` from the active setup at
  completion. Existing valid stamps are never overwritten. Un-ticking,
  invalid-correction auto-untick, shape-switch un-completion and copied workout
  rows withdraw/omit stamps so a later completion records the then-active setup.
- Legacy or unconfigured sets stay unstamped and compare as the `null` bucket;
  no setup is invented for them. `uniformSetupIdForSets` requires every working
  set to share one valid stamp, otherwise the session is non-comparable
  (mixed-setup sessions fail closed). `exercisePerformanceHistory` filters by
  exact bucket (`setupId` string or `null`); unfiltered queries keep seeing all
  exact history.
- Setup tuning: the setup increment overrides global `progressionIncrement`;
  a setup ladder for the active display unit overrides the equipment profile
  ladder. Owned ladders are authoritative — a real 5 kg dumbbell gap is used
  even when the global default step is 2.5 kg; no rung above the current load
  yields an honest hold rather than a jump. Strict TI1 plate snapping still
  bounds the feasible bar weight using the setup increment as the ceiling.
- Removing a setup definition from preference data on import/merge is repaired
  honestly: invalid/duplicate setups or unresolved active ids are dropped with
  a report; valid setup definitions union by id when merging while the local
  athlete's existing choices win and imported choices fill gaps. Unique setup
  ids remain local — shared routines, plan JSON and training-context exports
  never contain setup definitions or stamps.

### 3.4 Consistency-review resolutions

- **Progress vs TI1 stall mismatch.** `buildStallList` no longer special-cases
  barbell lifts on a legacy path; every prescribed lift goes through
  `computeDiagnosticForLift` with the resolved programme/target/date. A
  repeated-miss stall requires the same three-finish, comparable-load and
  14–56-day evidence as the logger; an isolated miss after two successful
  sessions and an unfinished latest session do not create a Progress check.
  Home's repeated-miss coaching and saved recap read the same decision.
- **Rep-first exceeding prescribed rep ranges.** Extra reps (Rep-first +2 and
  Double/Autoregulated focus bonuses) apply only to fixed rep targets. When
  `rangeLow < high` (for example 8–12), the threshold is the prescribed top:
  11 reps builds to 12, 12 reps adds load and resets to 8; 13–14 are never
  requested. Enforced in the adaptive evaluator, strict TI1 evaluator and
  `suggestProgression` when given `rangeLow`.
- **Abrupt 21→22-day inactivity transition.** `progressionReturnStage` is a
  graduated heuristic in both adaptive and TI1 paths: ≤14 days is normal
  (weekly alternating home/commercial setups remain normal), 15–41 days is
  ease-back (hold the load and rebuild from the range floor or fixed target,
  Home says `Ease back into this plan.`), ≥42 days asks the athlete to choose a
  starting load (`Choose your starting load when you warm up.` on Home). Day 21
  and day 22 produce the same stage and only the day count in copy differs.
- **Fixed 2.5 kg step vs equipment/loading models.** `nextEquipmentStep` now
  treats an owned ladder's next rung as authoritative and only falls back to
  the configured step without a ladder; setup ladders/increments layer above
  that. Existing reductions still select an owned lower rung (or one step
  when none exists) and requested equipment-step copy names the actual rung.
- **Partially rated effort decisions.** Effort coverage requires
  `ratedCount >= min(2, workingSetCount)` and at least half of working sets
  rated; one set needs one rating. Missing/contradictory/insufficient ratings
  remain neutral and the rationale says how many sets were rated, while an
  explicit failure flag remains directional evidence on its own. TI1 and the
  legacy pure suggestion apply the same coverage rule.
- **Understandable conflict outcomes and heuristic vs evidence.** Every
  actionable decision carries `strategySource`, evidence `effortSource` and
  `targetEffort`; neutral/partial copy names the missing evidence; a plan
  style that outranks an exercise preference is explained in the sheet and
  Program Editor; stored prescriptions and completed history are never
  rewritten to resolve a conflict.

### 3.5 Recovery integration assessment

`js/workout/recovery-context.js` adds one tiny read-only bridge from the
existing owners: `buildReadinessSnapshot(state, { todayISO })` supplies the
readiness snapshot and `assessOvertrainingRisk({ load, ready }, state, days)`
supplies the existing fatigue-risk level. The bridge returns only `high`,
`watch` or `null`; missing data, malformed input, low-confidence readiness and
exceptions stay `null` because the risk owner already refuses low-confidence
readiness. It computes the same ATL/CTL/TSB/ACWR shape Home already uses and
stores nothing.

Production logger (`renderWorkout` once per render), Home
(`selectCoachingAction` with `today`) and Progress (`buildStallList`) pass the
signal into the engine. Behaviour is deliberately conservative:

- On a met target, both `high` and `watch` suppress a load-up and return a hold
  with `Recovery signals are elevated` / `Fatigue is building` copy plus the
  existing coaching note (`Readiness, sleep and training load are separate
  signals. This coaching guidance is not a medical diagnosis.`).
- Under `high`, a missed target offers `consider-recovery` (consider a lighter
  or recovery-focused session; review sleep and training load) rather than
  increasing volume. Under `watch`, an ordinary single miss does not become a
  recovery warning or deload; earlier conservative repeated-miss rules remain.
- TI1 barbell holds under both levels and keeps the same coaching note; planned
  deloads still take precedence and are never converted by recovery.
- Historical saved-recap projections remain historical and are not recomputed
  with today's readiness/risk state. No automatic plan change, no new recovery
  score, no diagnosis and no override of Home's existing readiness and
  overtraining owners.

**Deferred/limits:** the bridge supplies a simple caution for advisory
progression only; it is not a recovery prescription or periodisation engine.
Risk/readiness thresholds remain owned by their existing owners, and Home
continues to show those owners' own cards and acknowledgements. If a future
slice needs richer recovery programming, it should stay behind these existing
owners and a separate product decision rather than add a duplicate score.

### 3.6 Heuristics vs evidence

- **Evidence-supported:** RIR/RPE ratings estimate proximity to failure but are
  individual athlete estimates; progressive overload based on completed clean
  work; repeated misses as a review prompt; readiness/sleep/load are separate
  signals with practical fatigue caution and known ACWR limitations.
- **Product heuristics (bounded and visible):** the 14 / 15–41 / 42+ day return
  thresholds, the ≥2-rating and half-coverage effort rule, Rep-first's +2 (and
  focus +0/+1/+2) fixed-target buffer, linear's straight step, autoregulated
  loading at the floor when ratings are clearly easier, one configured step per
  progression, 14–56-day three-session stall window and the 14–56 recurrence
  spans remain product choices, not measured physiological laws. Rationale
  copy states the observed sets/dates/ratings so the athlete can see the
  evidence behind each suggestion.

## 4. Persistence, compatibility and data integrity

- Schema v20 unchanged; no migration. Optional fields are additive on existing
  preference/prescription owners and absent legacy values resolve through the
  same conservative defaults.
- Import validation sanitizes `exercisePrefs` progression/setup fields and set
  `setupId` values, preserving notes/links/other fields and reporting repairs
  for invalid styles, effort ranges, setup definitions or set identities.
  `mergeStates` merges exercise preferences field-by-field: existing local
  choices win; missing progression/effort/setup fields fill from the import;
  setup definitions union by id and an imported active id only fills an unset
  local selection when its non-archived definition exists.
- Routine copies, routine source weeks, plan JSON and training-context exports
  contain training intent only — no personal setup definitions, active setup
  ids or set stamps. Existing plan/routine round-trips were re-run alongside the
  new tests.
- Removing/changing preferences never rewrites `weeks` history; preference and
  setup `Date`/unit behaviour uses the canonical weight-unit owner (`kg` stored,
  display unit conversion for setup increment input and ladders). A `tag`/
  offline run only needs local storage and the generated precache; no network
  boundary changed.

## 5. Worked progression examples

1. **Alternating Home and Commercial dumbbells.** In the regression fixture
   `Dumbbell Bench Press` is prescribed 2 × 8; Home ladder
   `[10, 15, 20, 25]` kg with 5 kg increment, Commercial ladder
   `[10, 12.5, 15, 17.5, 20, 22.5]` kg with 2.5 kg increment. Two completed Home
   sessions (20 kg × 8 on 5 and 12 Jan) produce `load-up` to **25 kg × 8**
   (Home's 5 kg rung, not the global 2.5 kg step). Switching to Commercial with
   no Commercial history yields **no suggestion** and no previous values.
   Completing Commercial 20 kg × 8 then makes the next Commercial session suggest
   **22.5 kg × 8**. Returning to Home still suggests **25 kg × 8** from Home's
   own history.
2. **Barbell TI1 setup increment.** Bench Press 3 × 5 at 60 kg; `Light plates`
   setup (5 kg increment) has 5 Jan history, `Standard` setup (2.5 kg) has
   12 Jan history. On 19 Jan with Light plates active, plate snapping within
   the 5 kg ceiling suggests **65 kg × 5**; switching to Standard suggests
   **62.5 kg × 5**; a new setup with no comparable history shows no suggestion.
3. **Precedence and reset.** Plan has no style, global is Double, exercise is
   Linear: a 7-rep miss on a 2 × 8 target **holds** (Linear, source
   `exercise`) instead of chasing 8. If the plan explicitly sets Rep-first,
   the exercise's Linear preference is outranked: a 2 × 8 hit at 8 suggests
   **rep-up to 9** (source `program`). Clearing the exercise preference restores
   the app default Double (source `global`). Plan Editor's reset removes the
   explicit `program.progressionStyle` without touching prescriptions.
4. **Effort independence.** Plan prescribes 1–2 RIR with Autoregulated and the
   exercise preference is 2–3 RIR: recorded 2 RIR is in the plan range, so a
   2 × 8 at 20 kg hit suggests **22.5 kg × 8** with `effortSource: plan` and
   stored prescriptions byte-identical. In a plan with no effort range, an
   exercise preference of 2–3 RIR plus Autoregulated treats recorded 4 RIR on
   20 kg × 8 as easier than prescribed and suggests **22.5 kg × 8** with
   `easier than the prescribed 2–3 RIR` and source `exercise`.
5. **Rep-first range cap.** On a prescribed 8–12 range at 20 kg, Rep-first at
   11 reps suggests **rep-up to 12**; at 12 reps it suggests **load-up to
   22.5 kg × 8**. Fixed-target Rep-first still builds +2 after the fixed target
   (8 → 9 under a Hypertrophy focus).
6. **Graduated return.** A 14-day gap is normal. A 21-day or 22-day gap is
   ease-back in both TI1 and adaptive evaluation: a 60 kg 3 × 5–8 history holds
   **60 kg and rebuilds from 5 reps**, with copy naming 21 vs 22 days; 42+ days
   returns `returning` / `Choose your starting load today.` and Home mirrors the
   ease-back/restart wording.
7. **Partial effort coverage.** On 2 × 8–12 at 20 kg with prescribed 1–2 RIR,
   recording one 3 RIR rating and leaving the other set unrated is neutral
   (`partial: true`, `ratedEnough: false`): the decision falls back to completed
   work (10 reps → **rep-up 11**) and the rationale states `Only 1 of 2 sets
   were rated`. A failure flag on one set still holds the completed target.
8. **Recovery caution.** A met 2 × 8 at 20 kg with 1–2 RIR and evidence
   `recoverySignal: high` holds **20 kg × 8** with `Recovery signals are
   elevated…` plus the coaching note; `watch` holds with `Fatigue is
   building…`. A missed target under `high` returns `consider-recovery`
   (`lighter or recovery-focused session`), while under `watch` a single ordinary
   miss still offers **rep-up to 8**. TI1 holds under either level without
   mutating state.

## 6. Acceptance matrix

| AC | Area | Status | Evidence |
| --- | --- | --- | --- |
| AC1 | Per-exercise style preference: inherit/double/linear/rep-first/autoregulated, source copy, reset; engine/recap/Progress/Home agree; no stored prescription mutation | DONE | `tests/progression_preferences.test.js` (precedence, preference under plan style, cross-surface, TI1 slot/Home, import/merge/leak); `scripts/personalised-training-browser-check.mjs` (390 Light choose/reset Autoregulated + effective/source copy, persistence) |
| AC2 | Preferred effort range independent; plan wins; invalid ranges rejected; partial effort neutral; failure still hard | DONE | `tests/progression_preferences.test.js`; `tests/progression_consistency.test.js`; `tests/progression_evidence.test.js`; `tests/adaptive_progression.test.js`; browser check (`1–2 RIR`, effective copy, logger 22.5 kg × 8 rationale, validation) |
| AC3 | Setup profiles create/rename/select/remove/archive, minimal friction, bounds, optional for ordinary users | DONE | `tests/exercise_setups.test.js` (CRUD, recover, bounds, replacement); browser check (add Home/commercial, select, rename+remove archive, cancel/no leak) |
| AC4 | Setup history isolation, setup-specific increment/ladder, returning context, no load transfer, legacy null bucket, mixed fail closed | DONE | `tests/exercise_setups.test.js` (history buckets, alternating home/commercial, TI1 5 kg vs 2.5 kg, recap isolation + mixed fail closed); `js/session-recap.js`; browser check (stamped rows, setup card label, fresh setup no history line) |
| AC5 | Consistency: stall parity, rep-range cap, graduated return, owned ladder authority, understandable conflicts/heuristic honesty | DONE | `tests/progression_consistency.test.js`; updated `tests/adaptive_progression.test.js`, `tests/engine.test.js`, `tests/home_strength_insight.test.js`, `tests/stall_list.test.js`, `tests/progression_evidence.test.js`; docs §3.4/§3.6 |
| AC6 | Recovery integration from existing owners only; conservative, non-medical, no duplicate score/state/auto plan | DONE | `tests/progression_consistency.test.js` (bridge mapping incl. low-confidence null; high/watch/high-miss/watch-miss TI1 and adaptive; no state mutation); `js/workout/recovery-context.js`; first failure documented in §7 |
| AC7 | Data integrity: backup import validation/repair, merge, round-trip, legacy compatibility, shared artefacts free of personal data, kg/lb units | DONE | `tests/exercise_setups.test.js`; `tests/progression_preferences.test.js`; `tests/import_merge.test.js`, `tests/import_validate.test.js`, `tests/routines_model.test.js`, `tests/program_json.test.js`; `tests/one_off_session.test.js` stamp clearing |
| AC8 | Studio-native mobile UI, progressive disclosure, 44px targets, 320/390/412 and 200% text, Light/Studio dark, screenshots inspected | DONE | `scripts/personalised-training-browser-check.mjs` (390 Light, 412 Light, 390/320 dark 200%: no doc/overlay overflow, 27 controls ≥44px at every width/scale, Program Editor reset control ≥44px); captured and inspected 7 renders in [gallery](../../screenshots/personalised-training-intelligence/README.md); existing `program-editor-browser-check` and other browser gates in full preflight |
| AC9 | Regression gates: targeted tests, `npm run verify`, full `npm run preflight`, Android verification, exact-head CI green; physical Android recorded NOT RUN | DONE (local + CI; physical Android NOT RUN) | See §7 and `HANDOFF.md`; exact-head CI authoritative; Android build evidence in §7; physical Android remains **NOT RUN** |

## 7. Verification and residual limits

- **Targeted unit suites:** `tests/exercise_setups.test.js` (10 tests),
  `tests/progression_preferences.test.js` (7 tests),
  `tests/progression_consistency.test.js` (7 tests), plus updated
  `tests/adaptive_progression.test.js`, `tests/engine.test.js`,
  `tests/home_strength_insight.test.js`, `tests/stall_list.test.js`,
  `tests/progression_evidence.test.js`, `tests/one_off_session.test.js`,
  `tests/session_recap.test.js`, `tests/import_merge.test.js`,
  `tests/import_validate.test.js`, `tests/exercise_history.test.js`,
  `tests/routine_note.test.js` and `tests/training_context.test.js`.
- **Browser check:** `scripts/personalised-training-browser-check.mjs` added to
  the inventory (now **75** checks) covers per-exercise style/effort inheritance
  and reset, Cancel losslessness, setup add/edit/select/remove, stamping and
  no-transfer switching, Program Editor style scope/reset, and layout/44px
  measurements at 390 Light, 412 Light and 390/320 Studio dark 200%. Inventory
  list updated in
  `AGENTS.md`; intent registry count updated for the new
  `b-prog-style-reset` mutation action.
- **Local static gate (final tree):** `npm run verify` passed typecheck,
  `0.19.0` version mirrors, build-id `ba9d0b75254eb`/precache checks,
  workflow/theme guards, **3,894 Node tests** and smoke.
- **Local browser gate (final tree):** `npm run preflight` passed
  **75/75 required browser checks in 778.1 s** (`concurrency 3;
  measures-browser-check timed out once and passed on its allowed retry;
  personalised-training-browser-check passed in 20.6 s with the 412 Light
  probe included`).
- **Android build verification:** local Gradle `testDebugUnitTest lintDebug
  assembleDebug` passed with Temurin JDK 17, cached Gradle 9.1.0 and the local
  Android SDK 36; merged debug manifest `versionName="0.19.0"`, bundled
  `APP_VERSION` `0.19.0` and build id `ba9d0b75254eb`, debug APK built. The
  first local attempt with the default JDK 26 failed at
  `compileDebugJavaWithJavac` (jlink could not process Android 36's
  `core-for-system-modules.jar`); rerunning with JDK 17 resolved it. Exact-head
  CI Android verification is authoritative; physical Android is **NOT RUN**.
- **Exact-head CI:** draft PR on branch
  `opencode/personalised-training-intelligence`; exact head is recorded on the
  PR. Required verification (static, three browser shards, Android aggregate)
  and other remote checks must be green on that exact head before review.
- **Rendered captures inspected:** seven images in
  [docs/screenshots/personalised-training-intelligence](../../screenshots/personalised-training-intelligence/README.md)
  — exercise progression sheet 390 Light, setups editor 390 Light, settings
  412 Light, 390/320 Studio dark 200%, logger setup context 390 Light, Program
  Editor reset 390 Light. Every image was opened and visually inspected; no
  clipping, horizontal overflow or missing focus indication was found.
- **Development gate notes (failures encountered and resolved):** the new
  browser check first exposed a 320px/200% settings overflow (effort grid
  tracks) which was fixed with `min(100%, 120px)` tracks and bounded field
  inputs, then a 412px Light default 41px effort input height which was fixed
  by applying the shared input styling to `.exercise-config__field input`.
  The first full local preflight (951.4 s) failed three older browser fixtures
  that encoded legacy expectations: `all-lifts-browser-check` seeded a
  three-miss stall without finished/TI1-compatible stored shape (updated to
  finished TI1 sessions with 4×5, 4, 4, 3-rep misses), `home-today-browser-check`
  expected the pre-graduation 35-day restart copy (now `Ease back into this
  plan.`), and `ux-active-workout-browser-check`'s synthetic athlete carried a
  seeded gym-RPE hard-effort streak that the new recovery bridge correctly
  treated as `watch` and held (fixture RPEs cleared for the normal-progression
  contract; the 28-day TI1 case now asserts the ease-back hold copy). The
  focused checks passed individually and the final full preflight passed
  75/75.
- **Physical Android acceptance remains NOT RUN.** Gesture/three-button Back,
  IME, real touch, device upgrade/restore and hardware sensor gates are
  owner/device checks and are not simulated by CI or local browser runs.
- **Residual limitations:** ASC-07b (role-specific effort targets) and ASC-08b
  (richer programme volume review/transfer verification) remain deferred;
  recovery guidance is advisory at evaluation time, does not recompute
  historical receipts, and does not replace existing Home readiness/risk
  owners; one-off/saved-workout edits that add an unstamped set into an
  already-stamped session intentionally fail closed as a mixed-setup session
  rather than inventing setup identity.
