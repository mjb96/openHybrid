# Personalised Training Intelligence — ASC-07a / ASC-08a and consistency review

**Status: PR [#540](https://github.com/mjb96/openHybrid/pull/540) — independent
acceptance review corrections integrated 18 December 2026; ready for
exact-head verification and owner-authorised squash-merge on branch
`opencode/personalised-training-intelligence`, based on released `main`
`4de32632` / `0.18.1`, target public version `0.19.0` MINOR.** The exact head
is recorded on the PR and exact-head CI is authoritative. Physical Android
acceptance remains **NOT RUN** (human/device gate).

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
  (soft archive retains historical labels and can be restored), up to 8 active
  setups (32 stored including archived); optional setup-specific canonical
  progression increment and per-display-unit weight ladder; minimal-friction
  progressive disclosure and no setup burden for ordinary users. Setup ids are
  collision-resistant; swapping an exercise clears the old setup identity.
- Setup-aware history and progression: newly completed sets carry `setupId`;
  existing stamps are never overwritten; switching setup retains each setup's
  history and never transfers a load recommendation; returning to or restoring
  a setup recovers its active context; legacy/unstamped sessions remain the
  `null` bucket; mixed-setup sessions fail closed; saved recap compares only the
  recorded setup while all-time PR baselines stay all-time.
- Consistency review: Progress stall list uses the engine/TI1 definition for
  every lift; Rep-first and goal rep bonuses never exceed an explicit rep
  range; graduated return (≤14 normal / 15–41 ease-back / 42+ restart);
  owned equipment ladders are authoritative for feasibility but pass a
  context-sensitive proportionality check rather than recommending a
  disproportionate jump; enough rated sets are required for effort decisions
  while a failure flag remains direct evidence; exposed decisions carry source
  labels.
- Recovery integration: the pure `recoverySignalForState` bridge maps only the
  existing `buildReadinessSnapshot` + `assessOvertrainingRisk` owners to
  `high` / `watch` / `null`, excluding effort-streak/composite feedback signals
  and stale sleep, and logger, Home and Progress supply it to the engine. A new
  `Recovery-aware progression` setting (default On) lets an athlete disable
  recovery-informed holds while retaining ordinary readiness/risk information.
  No new score, store, state mutation or automatic plan change.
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
- No new product milestone, trainer/location-level subsystem, release tag or
  signed build in this delivery. Physical Android device acceptance is not
  simulated; merge is limited to the owner-authorised PR #540 exact head after
  all required checks are green.

Active Codex WLC worktrees (`codex/wlc-02-fix`, `codex/wlc-03-followup`) were
inspected and left untouched; this branch is a separate worktree based on
`main`. Overlapping files are modified only here and are listed in the PR.

## 2. User-visible behaviour and ownership

| Surface | Change | Owner |
| --- | --- | --- |
| Exercise settings sheet (Logger card gear and Program Editor row) | New **Progression** group: `Inherit default / Double / Linear / Rep-first / Autoregulated`, effective value (`Effective · <source> · <style>`), explanatory source copy, `Reset to inherit`. Nested **Preferred effort range** disclosure with min/max RIR inputs, effective-plan/preference copy, validation and clear. Nested **Setups** disclosure with selectable chips, optional add/rename, step, ladder and remove; removed setups appear under a nested `Removed setups` disclosure with `Restore <name>` actions; only shown to weighted/assisted exercises; `None` selects the unstamped legacy bucket. | `js/workout/exercise-options.js`, `js/workout/exercise-progression.js`, `js/workout/exercise-setups.js`, `css/styles.css` |
| Program Editor → Progression | Explicit a style note now says the plan-wide style applies ahead of individual exercise preferences; an explicit plan style shows `Use app default instead`, which removes `program.progressionStyle` so exercise then app defaults resolve again. No plan style explains the exercise → app-default order. Target sheet hint states a plan effort range takes priority over an exercise preference. | `js/program_builder.js`, `css/programs.css`, `js/navigation/destinations.js` |
| Logger focus card and setup context | Progression card carries resolved `strategySource`; the exercise card shows `Setup · <name>` when a setup is active; a fresh setup without comparable history says `First time with this setup — today sets your baseline.` and does not borrow previous-load/history lines from another setup. Owned-ladder jumps above the context band or evidence gate hold with absolute and percentage copy instead of suggesting the jump. New completions stamp `setupId`; unticking (or an invalid correction/shape switch that uncompletes a row) withdraws the stamp; copied workout rows do not inherit source stamps; swapping an unstarted exercise clears the old setup stamp with its load context. | `js/workout.js`, `js/templates.js`, `js/engine.js`, `js/session-recap.js`, `js/workout-order.js`, `js/workout/edit-saved.js` (unchanged semantics, mixed sessions fail closed), `js/workout/one-off-session.js`, `js/workout/set-mutations.js` |
| Progress / Home / receipts | Progress `buildStallList` sends every lift through `computeDiagnosticForLift` with the active programme/target/recovery signal; Home return uses the same graduated stages and wording; saved recap projects the next slot with the recorded setup id and excludes cross-setup prior rows/next projections while keeping all-time PR baselines. | `js/analytics/stall-list.js`, `js/home/strength-insight.js`, `js/session-recap.js`, `js/engine.js` |
| Settings copy | Exercise options footnote mentions progression/setups; progression step note names barbell plates, equipment without a ladder and setup overrides; strategy footer names plan and exercise precedence. Settings → Training → Workout → Progression also exposes `Recovery-aware progression` (default On) with copy that ordinary Home readiness/risk warnings still appear when Off. | `js/settings/registry.js`, `js/settings/render.js`, `js/settings/categories.js`, `js/state.js`, `js/state/import-validate.js` |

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
      "id": "exs_mfs8x1a2_b71c4d9e",
      "name": "Home dumbbells",
      "incrementKg": 5,
      "ladder": { "kg": [10, 15, 20, 25], "lb": [] },
      "archived": false
    }
  ],
  "activeSetupId": "exs_mfs8x1a2_b71c4d9e"
}
```

- IDs are bounded (`1–48` chars, `[A-Za-z0-9_.:-]+`), unique per exercise, and
  generated as opaque collision-resistant `exs_<base36-time>_<random>` values
  via the existing secure-id helper. Sequential ids were replaced before
  release so dropping/recreating a setup or merging backups from two devices
  cannot make an old completed-set stamp point at different equipment. Names
  trim to 32 chars; increments are canonical kg in `0.25–20`; ladders normalize
  through `normalizeWeightList` and stay separate for kg/lb display units.
- Up to **8 active setups** per exercise and **32 stored definitions** including
  archived entries. Archived definitions do not consume active slots, so
  repeated removal cannot make future setup creation impossible inside any
  realistic lifetime; storage remains bounded for import validation.
- Adding a setup makes it active and seeds no hidden tuning. Removing a setup
  soft-archives it so historical labels resolve, hides it from new selection,
  and activates the next remaining setup when the removed one was active.
  Removed setups stay available under `Removed setups` in the same sheet;
  restoring one reuses the exact id, tuning and active context so previous
  performance becomes selectable again without rewriting any stamp. Selecting
  `None` stores `activeSetupId: null` (legacy/unstamped bucket).
- Newly completed sets receive top-level `setupId` from the active setup at
  completion. Existing valid stamps are never overwritten. Un-ticking,
  invalid-correction auto-untick, shape-switch un-completion and copied workout
  rows withdraw/omit stamps so a later completion records the then-active setup.
  Swapping an unstarted exercise clears the old setup identity along with load
  mode/basis/role stamps, so a replacement can never inherit another exercise's
  equipment association.
- Legacy or unconfigured sets stay unstamped and compare as the `null` bucket;
  no setup is invented for them. `uniformSetupIdForSets` requires every working
  set to share one valid stamp, otherwise the session is non-comparable
  (mixed-setup sessions fail closed). `exercisePerformanceHistory` filters by
  exact bucket (`setupId` string or `null`); unfiltered queries keep seeing all
  exact history.
- Setup tuning: the setup increment overrides global `progressionIncrement`;
  a setup ladder for the active display unit overrides the equipment profile
  ladder. Owned ladders are authoritative for feasibility, subject to the
  proportionality guidance in §3.4.1; no rung above the current load yields an
  honest hold rather than a jump. Strict TI1 plate snapping still bounds the
  feasible bar weight using the setup increment as the ceiling.
- Removing a setup definition from preference data on import/merge is repaired
  honestly: invalid/duplicate/over-limit setups or unresolved active ids are
  dropped with a report; valid setup definitions union by id when merging while
  the local athlete's existing choices win and imported choices fill gaps.
  Unique setup ids remain local — shared routines, plan JSON and
  training-context exports never contain setup definitions or stamps.

**Usability assessment — workout/location-level switching (not built).** A
gym/location selector that switches every exercise at once was considered and
deliberately not added. Setups are exercise-scoped comparable-history buckets
with their own ladder and increment (for example Home dumbbells versus a
commercial dumbbell rack, or two cable stacks); a single workout often mixes
equipment per exercise, and a location would need a second mapping owner across
every exercise, routine and imported plan, with a real risk of silently
attaching the wrong equipment when a plan contains an unmapped or custom
exercise. The existing per-exercise path is short: open the exercise card gear
(or the Program Editor row), open `Setups`, tap one of ≤8 active setups, Save;
the active setup persists for future sessions and is shown as
`Setup · <name>` on the logger card. Switching mid-workout affects only
subsequent completions, existing stamps never change, and a browser/unit test
exercises add → complete → switch → complete → return → rename/remove →
restore → untick/recomplete. A future slice could add an optional location
label that groups existing exercise setups if user feedback justifies it, but
it should not change stored setup identity or turn this optional control into a
mandatory setup burden.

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
- **Fixed 2.5 kg step vs equipment/loading models.** `nextEquipmentStep`
  resolves the next owned ladder rung and only falls back to the configured
  step without a ladder; setup ladders/increments layer above that. A ladder
  rung is authoritative for feasibility but is then reviewed for
  proportionality (§3.4.1), because a real 5 kg gap on a 20 kg dumbbell is
  +25%. Existing reductions still select an owned lower rung (or one step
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

### 3.4.1 Equipment-step proportionality

**Finding.** Making an owned ladder rung authoritative fixed the old "block a
real 5 kg rack step forever because the global default is 2.5 kg" bug, but a
real rung can still be disproportionate: our own alternating-dumbbell example
recommended 20 kg → 25 kg (**+5 kg, +25%**); a 10 kg lateral raise to 12.5 kg
is also +25%; a sparse machine stack 20 → 30 kg is +50%; a cable pushdown
20 → 25 kg is +25%. The product needs to distinguish a real but reasonable
equipment step from a jump the athlete has not earned.

**Research and rationale.** The ACSM position stand on progression models
(ACSM, *Med Sci Sports Exerc* 2009;41(3):687–708, PMID 19204579,
doi:10.1249/MSS.0b013e3181915670; strength-progression statement evidence
grade B) recommends a **2–10% load increase** when the athlete can perform the
current load for **1–2 repetitions over the desired number on two consecutive
training sessions**, while explicitly saying recommendations apply in context
depending on goals, physical capacity and training status. NASM's 2-for-2
guidance maps that idea to smaller relative jumps for upper-body/smaller lifts
(roughly 2–5%) and larger jumps for lower-body/large compounds (roughly 5–10%).
This is general guidance, not a law: fixed dumbbells and sparse stacks cannot
always offer a 2–10% step, and common coaching practice for that case is to
stay at the current load, build/consolidate repetitions, use micro-loading if
available, or expect a larger step to reset reps. Plotkin et al. (*PeerJ*
2022;10:e14142, PMID 36199287, doi:10.7717/peerj.14142; 43 trained adults
randomised, 38 completers over 8 weeks of lower-body training) found rep
progression and load progression produced similar hypertrophy most sites
(one quadriceps site modestly favoured reps) and similar strength with a wide
confidence interval slightly favouring load. That supports holding and adding
reps as a real progression alternative rather than treating it as a stall,
while acknowledging the study is short, lower-body only and trained lifters.

**Policy (`assessEquipmentLoadStep` / `EQUIPMENT_STEP_POLICY`,
`js/workout/adaptive-progression.js`).** The check runs only when a weighted
load-up would use an **owned ladder rung** (equipment profile or setup ladder);
an explicit configured step without a ladder remains the athlete-configured
step. No single universal percentage is applied:

| Context (catalog metadata, resolved via `resolveExercise`) | Normal reference band | Bounded single-session safety ceiling | Behaviour above reference |
| --- | --- | --- | --- |
| Compound lift (`compound === true`) | up to 10% relative jump | 20% | 10–20% allowed only with surplus evidence; above 20% always held |
| Isolation/small-muscle or unknown/custom exercise | up to 5% | 10% | 5–10% allowed only with surplus evidence; above 10% always held |

- **Relative and absolute together:** the assessment computes both display-unit
  delta and relative percentage from the current load to the next rung. Copy
  states both, e.g. `Next 25 kg is +5 kg (25%) above 20 kg — too large a
  single-session jump for this compound lift. Keep 20 kg and repeat 8 reps, or
  add a smaller step if you have one.` Evidence records
  `equipmentStep: { allowed, currentDisplay, nextDisplay, deltaDisplay,
  relativePct, exerciseClass, referencePct, maxPct, aboveReference, aboveMax,
  strongEvidence }`.
- **Surplus evidence for the evidence-gated band:** a step above the reference
  band but within the safety ceiling is auto-recommended only when the session
  itself shows capacity beyond merely meeting the target: recorded effort was
  easier than prescribed (for example 3 RIR against a 1–2 RIR target) or every
  set exceeded the target top (for example 9 reps on a fixed 8-rep target).
  Within the reference band the normal strategy/effort evidence already
  governs. Failure/hard effort still holds before any ladder step is
  considered. Prescribed rep range determines both the target copy (repeat
  `5 reps`/`8–12 reps`) and whether extra reps can count as surplus.
- **Alternatives when held:** action `hold`, outcome `equipment-step`, summary
  keeps the current load and rep target, and copy explains the absolute/relative
  jump plus keep/consolidate or add a smaller step. The app never invents an
  unowned intermediate weight and never silently upgrades to the larger rung;
  the athlete can still manually choose a heavier load or add a smaller owned
  step/ladder to the setup. The same assessment is applied by both the adaptive
  evaluator and the legacy ladder-snapping path so logger, recap, Home and
  Progress agree.
- **Not applied to:** assisted exercises (they progress by reducing assistance
  or band tier, not a weighted ladder ratio), bodyweight/banded work, timed or
  distance extensions, strict TI1 barbell plate snapping (already bounded by
  the setup increment and owned plates), or a configured step when no ladder
  exists. This is a coaching heuristic, not a claim that 10/20% is a
  physiological threshold; the bands are anchored to ACSM/NASM guidance and
  deliberately conservative because the app only sees owned load and completed
  reps, not technique or bar speed. The evidence-gated band is a single-session
  app product choice (the existing evaluator re-evaluates after each completed
  session rather than waiting for two); the app never calls a missed load
  increase a failure, always offers keep/consolidate or smaller-step copy, and
  leaves the manual load field and setup ladder editable.

### 3.5 Recovery integration assessment

`js/workout/recovery-context.js` adds one tiny read-only bridge from the
existing owners: `buildReadinessSnapshot(state, { todayISO })` supplies the
readiness snapshot and `assessOvertrainingRisk({ load, ready }, state, days,
options)` supplies the existing fatigue-risk level. The bridge returns only
`high`, `watch` or `null`; missing data, malformed input, low-confidence
readiness and exceptions stay `null` because the risk owner already refuses
low-confidence readiness. It computes the same ATL/CTL/TSB/ACWR shape Home
already uses and stores nothing.

**Independent-review corrections.** Adversarial testing found that the first
bridge mapped every `watch`/`high` risk assessment directly into progression,
including two signals that are not independent recovery evidence:

- `highRpeStreak` (three of the last six session RPEs ≥8) is an output of the
  hard training itself and can reflect an intentional near-failure
  prescription. The shared synthetic athlete — whose fixture legitimately
  contains RPE 8/8.5 sessions — was held for progression from a `watch` caused
  solely by this signal. That was a false positive, and using the progression
  advice to hold hard work would create circular feedback (hard training →
  caution → only hold advice). `highRpeStreak` is now excluded from the
  *progression* bridge while remaining part of Home's ordinary broad risk card.
- `scoreSlide` (Hybrid Score composite decline) is delayed/composite and partly
  driven by training load; it is excluded from progression caution for the
  same weak-evidence/circularity reason and stays on Home.
- Sleep debt freshness now matches the readiness owner: `recentSleepAvg` uses
  the optional `todayISO` and ignores readings whose latest night is older than
  two local days, so stale Health Connect data cannot keep suppressing
  progression. Missing/low-confidence readiness still cannot raise risk.
- `assessOvertrainingRisk` gained optional `ignoreSignals` and `todayISO`
  options; the reduced assessment runs through the same owner thresholds, with
  no duplicated weights or score.

The bridge now ignores `highRpeStreak`/`scoreSlide` (`RECOVERY_PROGRESSION_IGNORED_SIGNALS`)
and respects a new Settings → Training → Workout → Progression toggle,
`Recovery-aware progression` (default On). Turning it Off makes
`recoverySignalForState` return `null` while ordinary Home readiness and risk
cards stay unchanged; the footer states this explicitly, and import/validation
repairs non-boolean values. Repeated holds under genuine load/readiness caution
therefore remain transparent and user-controllable.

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
- Escalated exercise/preset wisdom still wins before recovery: planned deload
  weeks, ease-back (15–41 days) and restart (42+ days) branches return before
  recovery holds, so returning from a deload or extended absence never receives
  a stale recovery message instead of the return guidance.
- TI1 barbell holds under both levels and keeps the same coaching note; planned
  deloads still take precedence and are never converted by recovery.
- Historical saved-recap projections remain historical and are not recomputed
  with today's readiness/risk state. No automatic plan change, no new recovery
  score, no diagnosis and no override of Home's existing readiness and
  overtraining owners.

**Deferred/limits:** the bridge supplies a simple caution for advisory
progression only; it is not a recovery prescription or periodisation engine.
Risk/readiness thresholds remain owned by their existing owners, and Home
continues to show those owners' own cards and acknowledgements. The opt-out is
global rather than per-exercise; a future slice could consider per-exercise
scope only if users ask for it, staying behind these existing owners and a
separate product decision rather than adding a duplicate score.

### 3.6 Heuristics vs evidence

- **Evidence-supported:** RIR/RPE ratings estimate proximity to failure but are
  individual athlete estimates; progressive overload based on completed clean
  work; repeated misses as a review prompt; readiness/sleep/load are separate
  signals with practical fatigue caution and known ACWR limitations.
- **Product heuristics (bounded and visible):** the 14 / 15–41 / 42+ day return
  thresholds, the ≥2-rating and half-coverage effort rule, Rep-first's +2 (and
  focus +0/+1/+2) fixed-target buffer, linear's straight step, autoregulated
  loading at the floor when ratings are clearly easier, one configured step per
  progression, the ACSM/NASM-anchored equipment-step reference bands (5%
  isolation / 10% compound) and twice-reference safety bounds (10% / 20%),
  14–56-day three-session stall window and the 14–56 recurrence spans remain
  product choices, not measured physiological laws. Rationale copy states the
  observed sets/dates/ratings and both absolute/relative load jumps so the
  athlete can see the evidence behind each suggestion.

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
   `Dumbbell Bench Press` (compound) is prescribed 2 × 8; Home ladder
   `[10, 15, 20, 25]` kg with 5 kg increment, Commercial ladder
   `[10, 12.5, 15, 17.5, 20, 22.5]` kg with 2.5 kg increment. Two completed Home
   sessions (20 kg × 8 on 5 and 12 Jan, no surplus evidence) **hold 20 kg × 8**
   with the equipment-step rationale: the only Home rung above 20 kg is +5 kg
   (+25%), beyond the compound 20% safety bound. This is the independent-review
   correction — the earlier candidate recommended 25 kg. Switching to
   Commercial with no Commercial history yields **no suggestion** and no
   previous values. Completing Commercial 20 kg × 8 then makes the next
   Commercial session suggest **22.5 kg × 8** (the next Commercial rung,
   +12.5%, permitted once recorded effort is easier than prescribed or extra
   reps exceed the target; the fixture records RIR 3). Returning to Home still
   holds `20 kg × 8` with Home's own rationale and evidence `setupId`; Home
   history is never replaced by Commercial's.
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
   mutating state. With `Recovery-aware progression` Off the bridge returns
   `null`, so performance resumes the load-up while Home's ordinary readiness
   and risk cards remain unchanged; stale sleep, a hard-effort streak or a
   Hybrid Score slide alone cannot trigger the progression hold.
9. **Equipment-step alternatives.** A 20 kg → 25 kg Home dumbbell rung is held
   with `20 kg × 8` and `+5 kg (25%) … too large a single-session jump`;
   Commercial's 20 → 22.5 kg rung needs recorded surplus (extra reps or easier
   effort) and shows the usual 10% guide when held; a 20 → 22.5 kg isolation
   jump is held even with easy reps (above the 10% isolation ceiling); a heavy
   compound 100 → 105 kg proceeds normally; assisted work reduces assistance;
   a sparse ladder with no owned rung above the current load holds honestly.
   The athlete can always enter a heavier load manually or add a smaller owned
   rung to the setup.

## 6. Acceptance matrix

| AC | Area | Status | Evidence |
| --- | --- | --- | --- |
| AC1 | Per-exercise style preference: inherit/double/linear/rep-first/autoregulated, source copy, reset; engine/recap/Progress/Home agree; no stored prescription mutation | DONE | `tests/progression_preferences.test.js` (precedence, preference under plan style, cross-surface, TI1 slot/Home, import/merge/leak); `scripts/personalised-training-browser-check.mjs` (390 Light choose/reset Autoregulated + effective/source copy, persistence) |
| AC2 | Preferred effort range independent; plan wins; invalid ranges rejected; partial effort neutral; failure still hard | DONE | `tests/progression_preferences.test.js`; `tests/progression_consistency.test.js`; `tests/progression_evidence.test.js`; `tests/adaptive_progression.test.js`; browser check (`1–2 RIR`, effective copy, logger 22.5 kg × 8 rationale, validation) |
| AC3 | Setup profiles create/rename/select/remove/restore/archive, minimal friction, collision-resistant ids, no lost access, optional for ordinary users | DONE | `tests/exercise_setups.test.js` (CRUD, restore, archived definitions don't consume 8 active slots, 32 stored bound, unique generated ids, replacement); browser check (add Home/commercial, select, rename+remove archive, restore via `Removed setups`, Cancel/no leak) |
| AC4 | Setup history isolation, setup-specific increment/ladder, returning/restored context, no load transfer, legacy null bucket, mixed fail closed, copy/swap/correction safety | DONE | `tests/exercise_setups.test.js` (history buckets, alternating Home hold/Commercial unlock, TI1 5 kg vs 2.5 kg, recap isolation + mixed fail closed, swap stamp cleared, import/merge); `tests/one_off_session.test.js` (copied workout stamp cleared); `js/session-recap.js`; browser check (stamped rows, setup card label, fresh setup no history line, untick/re-complete re-stamps) |
| AC5 | Consistency: stall parity, rep-range cap, graduated return, owned ladder feasibility + proportionality, understandable conflicts/heuristic honesty | DONE | `tests/progression_consistency.test.js`; `tests/adaptive_progression.test.js` (compound/dumbbell/isolation/assisted/sparse/evidence/caps matrix); `tests/engine.test.js` (legacy ladder snap/hold); updated `tests/home_strength_insight.test.js`, `tests/stall_list.test.js`, `tests/progression_evidence.test.js`; docs §3.4/§3.6 |
| AC6 | Recovery integration from existing owners only; conservative, non-medical, proportionate, opt-out, no duplicate score/state/auto plan | DONE | `tests/progression_consistency.test.js` (bridge mapping/low-confidence; excluded feedback signals; stale sleep; near-failure plan; conflicts; returns/deloads; repeated holds; opt-out; no state mutation); `tests/risk.test.js` (freshness/options/truth table); `scripts/ux-active-workout-browser-check.mjs` with original synthetic athlete; `js/workout/recovery-context.js`; review findings in §3.5/§8 |
| AC7 | Data integrity: backup import validation/repair, merge, round-trip, legacy compatibility, shared artefacts free of personal data, kg/lb units | DONE | `tests/exercise_setups.test.js` (including archived/cap repair and import/merge); `tests/progression_preferences.test.js`; `tests/import_merge.test.js`, `tests/import_validate.test.js`, `tests/routines_model.test.js`, `tests/program_json.test.js`; `tests/one_off_session.test.js` stamp clearing |
| AC8 | Studio-native mobile UI, progressive disclosure, 44px targets, 320/390/412 and 200% text, Light/Studio dark, screenshots inspected | DONE | `scripts/personalised-training-browser-check.mjs` (390 Light, 412 Light, 390/320 dark 200%: no doc/overlay overflow, 27 controls ≥44px at every width/scale, Program Editor reset control ≥44px, equipment-limit focus height bounded); captured and inspected 10 renders in [gallery](../../screenshots/personalised-training-intelligence/README.md); existing `program-editor-browser-check` and other browser gates in full preflight |
| AC9 | Regression gates: targeted tests, `npm run verify`, full `npm run preflight`, Android verification, exact-head CI green; physical Android recorded NOT RUN | DONE (local + CI; physical Android NOT RUN) | See §7, §8 and `HANDOFF.md`; exact-head CI authoritative; Android build evidence in §7; physical Android remains **NOT RUN** |

## 7. Verification and residual limits

- **Targeted unit suites:** `tests/exercise_setups.test.js` (CRUD, restore,
  collision ids, active/stored bounds, swap stamp clearing, alternating history,
  TI1 increment, recap, import/merge), `tests/progression_preferences.test.js`,
  `tests/progression_consistency.test.js` (equipment/recovery adversarial
  matrix incl. repeated holds), `tests/risk.test.js` (stale sleep/todayISO/
  ignoreSignals), plus updated `tests/adaptive_progression.test.js`,
  `tests/engine.test.js`, `tests/home_strength_insight.test.js`,
  `tests/stall_list.test.js`, `tests/progression_evidence.test.js`,
  `tests/one_off_session.test.js`, `tests/session_recap.test.js`,
  `tests/import_merge.test.js`, `tests/import_validate.test.js`,
  `tests/exercise_history.test.js`, `tests/routine_note.test.js` and
  `tests/training_context.test.js`.
- **Browser check:** `scripts/personalised-training-browser-check.mjs` (in the
  **75**-check inventory) covers per-exercise style/effort inheritance and
  reset, Cancel losslessness, setup add/edit/select/remove/restore, stamping,
  untick/re-stamp, no-transfer switching, equipment-limit hold focus, the
  `Recovery-aware progression` setting toggle/persistence, Program Editor style
  scope/reset, and layout/44px measurements at 390 Light, 412 Light and
  390/320 Studio dark 200%. Inventory list is in `AGENTS.md`; the intent
  registry count was updated for the new `b-prog-style-reset` mutation action.
- **Local static gate (reviewed tree):** `npm run verify` passed typecheck,
  `0.19.0` version mirrors, build-id `b4bac58589dff`/precache checks,
  workflow/theme guards, **3,902 Node tests** and smoke.
- **Local browser gate (reviewed tree):** `npm run preflight` passed
  **75/75 required browser checks in 712.6 s** (`concurrency 3`;
  `personalised-training-browser-check` passed in 27.5 s; no timeout retries).
- **Android build verification:** local Gradle `testDebugUnitTest lintDebug
  assembleDebug` completed `BUILD SUCCESSFUL` with Temurin JDK 17, cached
  Gradle 9.1.0 and the local Android SDK 36. `testDebugUnitTest` was
  `UP-TO-DATE` (no Java changes since the earlier passing run), while lint and
  debug packaging executed and produced an 8.2 MB debug APK; the merged debug
  manifest has `versionName="0.19.0"` and the APK assets have
  `APP_VERSION = '0.19.0'` and build id `b4bac58589dff`. The first local
  attempt with the default JDK 26 failed at `compileDebugJavaWithJavac` (jlink
  could not process Android 36's `core-for-system-modules.jar`); rerunning
  with JDK 17 resolved it. Exact-head CI Android verification is authoritative;
  physical Android is **NOT RUN**.
- **Exact-head CI:** final review candidate on branch
  `opencode/personalised-training-intelligence`; exact head is recorded on PR
  #540. Required verification (static, three browser shards, Android aggregate)
  and other remote checks are authoritative and must be green on that exact
  head before owner-authorised merge.
- **Rendered captures inspected:** ten images in
  [docs/screenshots/personalised-training-intelligence](../../screenshots/personalised-training-intelligence/README.md)
  — exercise progression sheet 390 Light, setups editor 390 Light, removed
  setups/restore 390 Light, settings 412 Light, 390/320 Studio dark 200%,
  logger setup context 390 Light, equipment-limit rationale 390 Light,
  recovery-aware progression setting 390 Light, Program Editor reset 390
  Light. Every image was opened and visually inspected during implementation
  and review; no clipping, horizontal overflow or missing focus indication was
  found.
- **Development gate notes (failures encountered and resolved):** the new
  browser check first exposed a 320px/200% settings overflow (effort grid
  tracks) which was fixed with `min(100%, 120px)` tracks and bounded field
  inputs, then a 412px Light default 41px effort input height which was fixed
  by applying the shared input styling to `.exercise-config__field input`.
  The first candidate preflight failed three older browser fixtures; see §8 for
  the independent audit of their obsolete expectations and replacements.
  During that audit the candidate's clearing of the UX1 synthetic athlete's
  seeded `gymRpe` was identified as an improper accommodation and reverted;
  the production recovery fix (excluding the hard-effort streak from
  progression caution) makes the original fixture pass with the 28-day ease-back
  assertions, while `all-lifts` now seeds a genuine finished TI1 repeated-miss
  stall and `home-today` expects the graduated 35-day ease-back copy.
- **Physical Android acceptance remains NOT RUN.** Gesture/three-button Back,
  IME, real touch, device upgrade/restore and hardware sensor gates are
  owner/device checks and are not simulated by CI or local browser runs.
- **Residual limitations:** ASC-07b (role-specific effort targets) and ASC-08b
  (richer programme volume review/transfer verification) remain deferred;
  recovery guidance is advisory at evaluation time, does not recompute
  historical receipts, and does not replace existing Home readiness/risk
  owners; one-off/saved-workout edits that add an unstamped set into an
  already-stamped session intentionally fail closed as a mixed-setup session
  rather than inventing setup identity. Setup storage keeps up to 8 active
  setups and 32 definitions per exercise (removed setups remain restorable so
  history labels survive; there is no hard-delete control, so an extreme
  add/remove cycle reaches the stored bound and requires restoring an existing
  setup rather than creating a new one). There is no workout/location-wide
  setup selector (assessment in §3.3); setup count is per exercise.

## 8. Independent acceptance review — 18 December 2026

An independent final review of draft PR #540 at head `76f5c265` re-ran targeted
tests, the real-Chromium checks and captures, and adversarially probed the
equipment, recovery, setup and regression behaviour before release. It found
three material product/engineering defects and three verification/scope gaps;
all were addressed in the final branch commit rather than explained away.

| Review finding | Evidence | Correction |
| --- | --- | --- |
| **Equipment jumps were disproportionate.** Making an owned ladder rung authoritative still recommended Home dumbbells 20 → 25 kg (+5 kg, +25%) from a normal 2 × 8 history; a 12.5 kg lateral-raise rung (+25%) and sparse stack (+50%) behave similarly. | Existing alternating-setup regression fixture and browser scenario both showed the 25 kg jump. | Added `EQUIPMENT_STEP_POLICY` / `assessEquipmentLoadStep` / `equipmentStepHoldReason` with context bands (ACSM/NASM anchors), surplus-evidence gate, bounded safety ceiling, absolute+relative copy and evidence; applied in adaptive load-up and legacy ladder snapping (§3.4.1). Tests cover compound, isolation, dumbbells, assisted, sparse ladder, evidence and caps. |
| **Recovery false positive + test accommodation.** The production recovery bridge fed Home's `watch` from a hard-effort RPE streak (and Hybrid Score slide) into progression; the shared synthetic athlete then held progression, and the candidate had cleared its seeded `gymRpe` in the UX1 browser fixture to make the test pass. | `ux-active-workout-browser-check` diff clearing fixture RPEs; synthetic athlete legitimately had RPE 8/8.5 sessions. Holding hard work because the training was hard is also circular feedback. | Reverted the fixture clearing. Excluded `highRpeStreak`/`scoreSlide` from progression caution via `RECOVERY_PROGRESSION_IGNORED_SIGNALS` while keeping them on Home's broad risk card; matched sleep freshness to readiness (latest reading ≤2 local days); added `Recovery-aware progression` setting (default On) in the registry/renderer/state/import validation; added adversarial tests for stale data, near-failure plans, conflicts, returns/deloads, repeated holds and opt-out; UX1 passes with the original fixture. |
| **Setup identity/access hazards.** Sequential `exs_1, exs_2…` ids could collide across devices or be reused after removal, making an old stamp point at different equipment; archived setups consumed the 8-definition cap so repeated remove/add could permanently block new setups; removed setups had no restore path; swapping an unstarted exercise left `setupId` on the replacement row. | Code review of `newExerciseSetupId` replacement/remove, `applyExerciseSwap`, and `exercise-options` save path; browser/unit checks. | Opaque `exs_<base36-time>_<random>` ids from the secure-id helper with collision loops; separate 8 active / 32 stored caps (archived don't consume active slots) and explicit limit hints; `restoreExerciseSetup` plus `Removed setups` disclosure restoring exact identity/tuning/active context; swap now deletes `setupId`; tests/browser assert restore, cap, collision, stamp survival and re-stamping after untick. |
| **Regression fixtures needed independent justification.** Three older browser fixtures had been edited in the candidate. | Base→head diffs for `all-lifts-browser-check`, `home-today-browser-check`, `ux-active-workout-browser-check`. | Audited each: `all-lifts` now seeds a genuine finished TI1 repeated-miss stall (4×5 target, 4/4/4 then 4/4/4/3 misses on 4, 11, 18 Nov) instead of two successful sessions plus one miss the old Progress special case flagged; `home-today` expects the graduated 35-day `Ease back into this plan.` copy instead of the pre-fix restart copy; `ux-active-workout`'s 28-day TI1 case now expects the actual ease-back hold suggestion (`Easing back after 28 days… keep 80 kg and rebuild from 5 reps before adding weight`) and additionally asserts `82.5 kg` never appears, while the improper `gymRpe` clearing was reverted. None weakens production behaviour; the recovery fix makes the original UX1 fixture pass unmodified. |
| **Visual/interaction re-inspection.** New surfaces (equipment-limit focus, removed-setup restore, recovery setting) had no captures. | Browser check + screenshots opened at 390 Light; 412 Light and 390/320 dark 200% measurements. | Added three captures and assertions; inspected all 10 renders (no overflow/clipping, controls ≥44px, focus copy readable). |
| **Scope/usability of setup switching.** Owner asked whether workout/location-level switching is needed. | UX/data ownership analysis in §3.3. | Deliberately not built: per-exercise setups avoid a second mapping owner and wrong-equipment risk; per-exercise switch is one tap from the card gear or Program Editor and persists. Documented as future optional assessment only. |

**Final local verification on the reviewed tree (18 December 2026).**
`npm run verify` passed typecheck, `0.19.0` version mirrors, build-id
`b4bac58589dff`, precache checks, workflow/theme guards, **3,902 Node tests**
and smoke. Full local `npm run preflight` passed **75/75 required browser checks
in 712.6 s** (concurrency 3, no timeout retries;
`personalised-training-browser-check` 27.5 s). Local Android Gradle
`testDebugUnitTest lintDebug assembleDebug` completed `BUILD SUCCESSFUL` with
Temurin JDK 17, Gradle 9.1.0 and Android SDK 36, producing a debug APK with
merged manifest `versionName="0.19.0"`, bundled `APP_VERSION = '0.19.0'` and
build id `b4bac58589dff`. Exact-head GitHub CI on the final PR commit is
authoritative; physical Android acceptance remains **NOT RUN**. Merge and
production deployment occur only if that exact head is green and
owner-authorised.
