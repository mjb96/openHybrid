# Adaptive Strength Coaching — Training Intelligence 2.0

**Status: review candidate (18 December 2026) · `0.18.0` MINOR above merged
`main` `2f5dc09a` (`0.17.1`, after #535/#536/#537) · draft PR, no merge or
deployment without explicit owner authorization.** This ledger records the
audit, the ten review corrections, rationale/limitations, ASC-01..08 milestones
and evidence. Earlier WLC and TI records remain the owners of their delivered
slices: [WLC ledger](../workout-logging-calculation/README.md),
[TI1–TI5 review](../training-intelligence-review.md) and the shared [training
intelligence contract](../training-intelligence-contract.md).

## 1. Audit of existing intelligence

| Area | Existing owner and strength | Gap corrected in this slice |
| --- | --- | --- |
| Progression evidence | `js/engine.js` TI1 (`evaluateProgressionDecision`, `resolveNextProgressionSlot`) is the strict owner for weighted **barbell** rep prescriptions: activation/program/day scope, complete finished sets, matching rep/planned-set stamps, plate-feasible increments, repeated-miss guard, 21-day return gate and hold on hard effort/failure. | Prescribed effort ranges were not part of the TI1 evidence decision; non-barbell/custom lifts still fell to the legacy diagnostic, which averaged raw RPE and could not express reps/duration/distance/assistance next targets. |
| RIR/RPE and failure | `effortForSet`/`isFailedSet` own stored ratings, RPE-only conversion and failure flags; WLC-05 owns recording/shared state; C4 owns rest-dock rating. | Recorded invalid values and contradictory pairs were not neutralised consistently, and an unrated failure’s internal `rir: 0` could look like a rated zero RIR. No plan field could prescribe an optional effort range. |
| Adaptive strategy and focus | Program-level Double / Linear / Rep-first choices and per-lift progression style. | No genuine Autoregulated policy; plan/global precedence combined with defaulting in a way that could mask the global setting; no configurable Strength/Hypertrophy/Endurance rep-buffer focus. |
| Prescriptions and routines | `liftTarget` resolves structured per-exercise targets first, then specialized J&T/Shed models, inline descriptions and weekly modifiers; program JSON/routine copies preserve targets. | Effort targets needed bounded additive storage, editor inputs, JSON import normalization (including RPE-only input), routine copy/source seeding and import validation without touching legacy records. |
| Equipment profiles | `getActiveDumbbells` / `getActiveMachineStack` expose owned ladders; TI1 plates are bounded by the active inventory. | Ladder snapping picked the *next* rung even when it was disproportionately larger than the configured step; reductions did not snap to an owned lower rung. |
| Recovery and fatigue | `training-load.js` owns dated sRPE/ATL/CTL; `readiness.js` owns readiness snapshots; `brain/risk.js` owns multi-signal fatigue warning escalation. | Adaptive guidance consumes an optional recovery/fatigue caution supplied by those owners and never invents a new score or medical claim. |
| Historical integrity | `exercisePerformanceHistory`, v2 calculation snapshots, canonical weight units and authored J&T/Shed models preserve conventions/history. | Legacy/adaptive stall checks now require comparable loads, prescriptions, loading conventions, identities and finished sessions, and treat rising reps within a range as progress. |

Deliberately **not** duplicated: no second 1RM/volume calculator, no program-fit
recommender, no replacement for TI1 barbell evidence or authored J&T/Shed
models, no new training-load/readiness metric, no network/AI call, no automatic
program mutation.

## 2. The ten review corrections

1. **Prescribed RIR/RPE integrated into TI1 barbell progression.** `liftTarget`
   returns normalized optional bounds; `computeTi1Diagnostic` and
   `resolveNextProgressionSlot` carry `effortTarget` and training focus into
   `evaluateProgressionDecision`. With a prescribed range, valid ratings are
   compared to that range (in-range 1–2 RIR can progress; harder/failure
   holds); missing/invalid/contradictory ratings stay neutral. Existing TI1
   evidence gates (finished session, exact sets, uniform load/basis/convention,
   `tr` ceiling, 21-day return, repeated-miss, plate feasibility) remain in
   force, and authored J&T/Shed models never enter the generic adaptive path.
2. **Every completed working set is validated individually.** Mixed loading
   modes, mixed rep/time/distance shapes, missing/negative/non-numeric weighted
   loads, invalid assistance/band loads, mixed load basis or frozen calculation
   conventions, role-specific sets, inconsistent `tr` stamps, independent
   left/right mismatches, extra/incomplete sets, conflicting loading modes and
   incompatible/duplicate exercise identities are rejected (`uncomparable` or
   `insufficient-evidence`) before any recommendation can be produced. The
   legacy/unprogrammed path applies the same set-level guard before its
   suggestion.
3. **Comparable historical stall detection.** Repeated-miss evidence only
   compares finished sessions with the same uniform load, basis/convention,
   prescription (`target` metadata and/or identical `tr` ceiling), exercise
   identity and valid set count. Three misses must span 14–56 days unless a
   direct caller lacks date metadata; rising minimum reps at the same load
   (for example 8 → 9 → 10 inside 8–12) are progress, never a plateau. Legacy
   analytics stall detection uses the same comparability/progress rules, and
   the Progress stall list reads the engine decision.
4. **Equipment-aware progression.** Weighted load-up chooses only the smallest
   owned rung inside the configured display-unit step; a disproportionately
   large next rung produces a hold with an honest reason instead of a jump.
   Reductions pick the nearest owned lower rung (or one configured step when no
   ladder exists); if none exists the recommendation is `review-volume`.
   Assisted band/numeric reductions respect the next lighter band/setting.
5. **Distinct strategies and precedence.** Double chases reps then loads and
   resets to the range floor; Linear holds on a miss and advances straight to
   the next load; Rep-first builds `target + 2` before loading; Autoregulated
   uses valid prescribed/recorded effort (clearly easier ratings can load once
   the range floor is reached, in-range loads at the target, harder holds; when
   ratings are neutral it falls back to completed-work rules). Precedence is:
   authored J&T/Shed model → explicit per-exercise prescription target →
   explicit programme style → global Settings default → Double. Settings →
   Training → Workout renders the two new controls (`progressionStrategy`
   with a compact `Auto` chip so all four options stay on one line at 320px, and
   `progressionGoal`); the Program Editor shows the effective style and marks
   when it is using the app default.
6. **Strict effort handling.** `normalizeEffortTarget` accepts canonical RIR or
   RPE-only targets, rejects reversed/out-of-range/contradictory pairs and
   preserves valid targets when an invalid edit is saved. `readSetEffort`
   accepts valid RIR 0–4 / RPE 6–10, rejects malformed values, neutralises
   contradictory RIR/RPE pairs and a failure flag contradicting explicit
   RIR > 1, and never turns an unrated set (including an unrated failure) into
   a rated 0 RIR. Target range status needs at least half the working sets
   rated; otherwise ratings remain neutral and the copy says so.
7. **Planned deloads, insufficient evidence, warm-ups and incomplete workouts.**
   Planned deload weeks suppress logger progression in both adaptive and TI1
   paths, suppress recap next-slot projection, and are skipped by the Progress
   stall list; conditional “Deload if…” labels are not treated as planned
   deloads. Warm-up rows never count as working evidence. Non-finished sessions,
   partial/invalid sets, missing numeric targets, malformed planned-set stamps
   and invalid planned-set counts cannot increase a target.
8. **Loading-model-appropriate advice.** Weighted dumbbell/cable/machine/
   added-resistance work adds load; bodyweight and band-resisted work adds reps
   and never exposes a fake editable kg load; timed holds add seconds; carries
   add metres; assisted work reduces numeric assistance or linked band tiers
   (and removes the band at the lightest tier); unilateral per-side work uses
   the stored per-side basis/reps and explains the unit; unequal or partial
   independent left/right sides are refused.
9. **Cross-surface consistency.** Logger (`computeDiagnosticForLift`), saved
   recap (`buildSessionRecap` → `evaluateAdaptiveLift` with rows frozen at the
   saved workout date), Progress (`buildStallList`) and Home
   (`repMissForLift`) share the engine decision and evidence/activity link.
   Recap next lines use the same target/effort/strategy resolution as the
   logger; later workouts cannot rewrite an earlier receipt. Program Editor
   target fields, plan JSON, routine copies and settings all use the same
   canonical helpers.
10. **Premium, restrained UI.** No new banners or duplicate calculators: the
    existing logger focus card, saved recap line, Progress progress-check card,
    Home coaching row, Program Editor target sheet and existing Settings
    controls carry the improvement. Rendered captures at 390 Light, 390/320
    Studio dark 200%, target sheet, progression styles, settings, recap and
    Progress were inspected; no horizontal overflow or clipping was found.

### Independent release review follow-up (18 December 2026)

A second adversarial pass reviewed the actual implementation rather than the
test summary. It found and corrected these additional defects, each covered by
new regression assertions in `tests/adaptive_progression.test.js`,
`tests/home_strength_insight.test.js`, `tests/exercise_focus.test.js` or
`tests/target_why.test.js`:

- **Archived adaptive receipts lost their `Next time` line.** The recap passed
  the next week key without the receipt's own programme/activation identity, so
  the evaluator fell back to the active ids and filtered the archived session
  out. The receipt now carries `programId`/`activationId`, and a later archived
  workout cannot rewrite its projection.
- **Autoregulated copy repeated itself.** An easier-than-prescribed load-up
  stated the effort evidence in its prefix and appended the same effort summary
  again. Load-up copy now states it once; band-assisted reductions name the
  next band tier and assistance amount (for example light band at 10 kg).
- **Non-weighted evidence sources invented `0 kg`/`0 reps`.** The expanded
  previous-session disclosure now uses one pure source formatter for weighted,
  bodyweight, banded, assisted, timed and distance work (for example
  `12, 12, 12 reps`, `45, 45 sec` or `20 kg × 40, 40 m`) instead of falling
  back to a 0 kg load or zero reps.
- **Non-weighted rep increases were not actionable.** Bodyweight, band-resisted
  and assisted rep-up recommendations now offer a reps-only
  `Use N reps` action that fills eligible blank rep rows and the suggested
  placeholder without changing load identity; timed holds, distance and
  band/assistance changes remain display-only and never expose a dead button.
- **Home could contradict a prescribed effort range.** The repeated
  near-failure prompt now defers when both latest performances were within or
  easier than an explicit prescribed RIR/RPE range; it still appears when both
  were harder than that range (or when no range is prescribed).
- **Home repeated-miss evidence mislabelled timed/distance work.** Evidence
  now uses the resolved decision shape (`45 sec`, `40 m`) rather than always
  saying `reps`, and non-rep numeric targets such as `40 m` or `1:00` are no
  longer blocked by the legacy rep-goal guard.
- **Malformed band tiers were treated as comparable.** A band tier outside
  `L`/`M`/`H` is now rejected as uncomparable rather than silently carried into
  a history signature.
- **Display weight formatting drifted for lb athletes.** Adaptive summaries and
  rationale now use the app's canonical display formatter (one decimal for
  pounds) so a suggested weight reads the same as the logger field.
- **Backup import accepted invalid progression preferences.** Import
  sanitisation now drops unknown `progressionStrategy` / `progressionGoal`
  values with an honest repair record while preserving valid values.
- **Authored J&T/Shed receipts could project from unfinished sessions.** The
  legacy next-time copy for those models now requires the session to be marked
  finished, matching the strict and adaptive paths.

## 3. Strategy definitions and precedence

| Strategy | Target met (all sets ≥ range top) | Miss | Hard effort / failure |
| --- | --- | --- | --- |
| **Double** (default) | Add one equipment-feasible step, reset to range floor; goal focus builds +0/+1/+2 extra reps first | Chase one rep toward the top | Hold |
| **Linear** | Add one equipment-feasible step at target reps | Hold at target reps | Hold |
| **Rep-first** | Build to range top + 2 at same load, then add load and reset to range floor | Chase one rep toward the top | Hold |
| **Autoregulated** | With valid ratings: easier loads once range floor met; in-range loads at top. Neutral/unrated uses Double’s completed-work threshold | Easier-than-range ratings may load once range floor met; otherwise chase reps | Hold |

`resolveProgressionStrategy` in `js/programs/progression-style.js` is the one
precedence owner. Exercise prescriptions override week-wide targets through
`liftTarget`; authored specialized models retain their own routes. Loading-model
rules (assisted reduction, timed/distance extension, bodyweight reps) shape the
physical step after strategy direction is chosen.

## 4. Persistence and compatibility

- Optional canonical fields `targetRirMin` / `targetRirMax` (0–4, min ≤ max) are
  stored only on `program.prescriptions[day][lift]`; blank clears them, invalid
  edits preserve an existing valid target.
- Program JSON normalizes RIR or RPE input to canonical RIR bounds; absent
  progression style stays absent so the global default can apply after import.
- Routine plan copies, routine source-week seeding, routine import validation
  (RIR 0–4 / RPE 6–10 bounded) and training-context exports carry the optional
  fields.
- Settings registry entries `progressionStrategy` and `progressionGoal` have
  defaults (`double`, `strength`), bounded choices, summaries, backup/import
  handling via the registry/store owner and a rendered Settings →
  Workout → Progression group. Backup import sanitisation drops unknown values
  for these preferences while preserving valid values; legacy backups that omit
  them resolve through the same conservative defaults.
- Adaptive receipts, source-evidence disclosures, reps-only logger apply and
  Home coaching all read from the same decisions/helpers; their follow-up
  corrections are recorded above without adding a second state store.
- No schema migration (schema v20 unchanged); legacy records, authored J&T/Shed
  models, historical calculations, backups and local-first/Garmin boundaries
  are unchanged. Results are advisory and never mutate the programme or state.

## 5. Evidence, rationale and literature limitations

- **RIR/RPE are athlete estimates.** The resistance-training RPE scale maps
  RPE to repetitions in reserve (Zourdos et al., *J Strength Cond Res* 2016),
  and bench RIR ratings can track proximity to failure with meaningful
  individual error (PMID 37967832). Prescribed ranges are coaching targets,
  never measured facts; missing ratings stay neutral and conflicting ratings
  are ignored conservatively.
- **Conservative progression before intensity.** TI1’s completed-work principle
  is extended: incomplete or mixed evidence never earns an increase; repeated
  misses first suggest reviewing volume, and a one-step load reduction only
  after three comparable misses with hard effort or an explicit recovery
  caution. There is no automatic percentage deload.
- **Evidence-supported vs product heuristics.** The RIR/RPE scale-to-reps-in-
  reserve mapping and the observation that near-failure ratings are useful but
  individually noisy are evidence-supported. Progressive load/rep overload and
  conservative holds after repeated misses are standard training principles.
  The specific numeric rules here — Double/Double-plus-goal buffers, Rep-first
  `+2` rear reps, Autoregulated load-at-floor when effort is clearly easier,
  Linear's straight add, 14–56-day/3-session stall window, +5% duration/distance
  steps, one configured equipment increment and the 21-day return gate — are
  product heuristics, not individually proven prescriptions. They are kept
  visible in rationale copy and bounded so an athlete's logged work, not a
  hidden model, drives the next step.
- **Fatigue/recovery signals are not diagnoses.** The pure evaluator accepts an
  optional `recoverySignal` (`high`/`watch`) from existing owners and tests its
  guardrails, but no production surface currently supplies that signal; the
  existing Home risk/readiness warnings remain the live owners and are not
  duplicated here. The evaluator does not invent a fatigue score or claim
  physiological precision. ACWR has known conceptual/statistical criticisms
  (Impellizzeri et al., *Int J Sports Physiol Perform* 2020) alongside practical
  use (Gabbett, *Br J Sports Med* 2016); the deload consensus Delphi study
  (doi:10.1186/s40798-023-00633-0) reflects expert consensus amid limited
  intervention evidence. Where recovery wording appears it carries:
  “Readiness, sleep and training load are separate signals. This coaching
  guidance is not a medical diagnosis.”
- **Comparable history:** the evaluator does not diagnose undocumented
  technique/equipment changes beyond stored conventions/identity; future work
  (ASC-08) can add an explicit fingerprint. Program edits made after historical
  sessions remain bounded by stored `tr` stamps and available plan metadata.
  Placeholder or malformed identities, unfinished sessions and mixed set
  conventions fail closed rather than guessing.

## 6. Prioritized milestone ledger

| ID | Slice | Acceptance criteria | Dependencies | Status |
| --- | --- | --- | --- | --- |
| **ASC-01** | Unified adaptive evaluator | One pure, read-only owner handles weighted non-barbell, bodyweight, added-resistance, assisted, banded, fixed/range reps, timed holds and distance; per-set validation; equipment ladders; comparable history; evidence/confidence; no state mutation. | Existing effort/shape/load/unit/equipment owners, TI1 contract | **DELIVERED candidate** — `js/workout/adaptive-progression.js`, `tests/adaptive_progression.test.js` |
| **ASC-02** | Optional RIR/RPE prescription targets | Plan prescriptions, Program Editor target sheet, routine copies/source seeding, plan JSON and training context preserve bounded optional ranges; RPE-only input normalizes; invalid edits do not overwrite valid targets; clearing removes fields; legacy files unchanged. | ASC-01, plan/routine owners | **DELIVERED candidate** |
| **ASC-03** | Distinct strategies, focus and precedence | Double/Linear/Rep-first/Autoregulated and Strength/Hypertrophy/Endurance have documented behaviour, Settings controls, Program Editor effective-style display, shared precedence helper and tests. | ASC-01, progression-style, settings registry | **DELIVERED candidate** |
| **ASC-04** | Surface integration and explanations | Logger focus, saved recap, Progress stall list and Home repeated-miss action use the same engine decision; concise target + reason; no dead apply action for non-load summaries; no duplicate metrics/banners. | ASC-01, existing focus/recap/Home/Progress owners | **DELIVERED candidate** — follow-up fixes cover archived receipts, reps-only apply, source evidence and Home prescribed-effort conflict |
| **ASC-05** | Recovery/fatigue guardrails and literature | Optional recovery caution uses existing signals only; missing/invalid/contradictory ratings neutral; no precision/medical claims; rationale/limitations documented and tested. | TI contract, recovery owners | **DELIVERED candidate** — pure optional hook tested; not yet wired as a production input, documented as a limit |
| **ASC-06** | Regression evidence and rendered UX | Targeted regression tests for all ten review points, updated rendered captures, full local `verify` + preflight browser suite and green exact-head CI; physical Android recorded NOT RUN. | ASC-01–05 | **DELIVERED candidate** — local `verify` (3,869 tests) and full preflight (74/74, 906.1 s) green; exact-head CI authoritative |
| **ASC-07** | Set-specific/role effort targets and per-exercise preferences | UI for per-set effort targets (top set vs back-off), per-exercise preferred progression style/effort target and scope labels; no retroactive rewrite. | ASC-02, WLC-02/WLC-09 worktrees | **PROPOSED** — deferred for incremental review |
| **ASC-08** | Technique/equipment fingerprint and richer volume guidance | Explicit comparable-setup fingerprint separating technique/equipment changes from strength trends; richer program volume review with preview/Undo; CSV/backup full round-trip and physical Android verification. | ASC-01/07, WLC-02/03/11/13 | **PROPOSED** |

## 7. Verification and residual limits

- Local verification on this branch: `npm run verify` passed typecheck,
  `0.18.0` version mirrors, build-id `bd882a977698a` / precache checks,
  workflow/theme guards, **3,869 Node tests** and smoke; full local
  `npm run preflight` passed **74/74 required browser checks in 906.1 s**
  (concurrency 3; `contrast-audit` and `performance-baseline` timed out once
  and passed on their allowed retries). Rendered captures were produced by
  `node scripts/adaptive-coaching-capture.mjs` and inspected; the capture
  script also asserts the bodyweight reps-only apply result and the 320px
  Settings/program-editor probes.
- `tests/adaptive_progression.test.js` (27 test groups with nested matrices)
  covers TI1 effort integration/safeguards, RPE-only and invalid/contradictory
  targets, per-set validation/identity (including malformed band tiers),
  comparable stall history and progress within range, legacy stall/auto guards,
  equipment increase/reduction bounds, all four strategies and precedence,
  loading-model-specific advice, persistence/import sanitisation/settings,
  logger/recap/Progress/Home consistency, archived adaptive receipts, timed/
  distance Home evidence and deload/warm-up/incomplete guards. Additional
  assertions live in `tests/target_why.test.js` (source formatting) and
  `tests/exercise_focus.test.js` (reps-only action), plus
  `tests/home_strength_insight.test.js` (prescribed-effort conflict).
- Rendered captures inspected: logger suggestion 390 Light and 390 Studio dark
  200%, bodyweight logger with reps-only apply and expanded evidence source,
  Home coaching line, Program Editor target sheet and progression styles,
  Settings progression controls at 390 and 320 Light, saved recap next line
  and Progress progress check (see
  [gallery](../../screenshots/adaptive-strength-coaching/README.md)). The
  Program Editor target row was also probed at 320 Studio dark 200% with no
  overflow or clipping.
- No production merge, deploy, tag or signed build yet. Exact PR head and CI
  are authoritative. Physical Android acceptance remains **NOT RUN**;
  remaining ASC-07/08 work is intentionally deferred, and the optional
  `recoverySignal` hook is not yet wired into a production surface.
