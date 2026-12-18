# Adaptive Strength Coaching — Training Intelligence 2.0

**Status: delivered in `0.18.0` (merged via PR #538 as
`2662ec82d73f90514d21b820c2e78b518763b807` from verified final head
`f2c4c3e0e8fefe2815a50689ed67d76d969274a6`, 18 December 2026; production
verified — 439/439 staged files, cache `openhybrid-v122-hd37d0d7d5048`,
version `0.18.0`, build `bd882a977698a`).** This ledger records the
audit, the ten review corrections, rationale/limitations, ASC-01..08 milestones
and evidence. Earlier WLC and TI records remain the owners of their delivered
slices: [WLC ledger](../workout-logging-calculation/README.md),
[TI1–TI5 review](../training-intelligence-review.md) and the shared [training
intelligence contract](../training-intelligence-contract.md).

**Follow-on review candidate (0.19.0; independent review corrections
integrated 18 December 2026).** ASC-07a per-exercise progression/effort
preferences, ASC-08a setup profiles, the targeted consistency review and the
production wiring of the recovery caution are implemented on branch
`opencode/personalised-training-intelligence` (based on released `0.18.1`) and
documented in the [Personalised Training Intelligence
ledger](../personalised-training-intelligence/README.md). The independent
acceptance review added owned-ladder proportionality (ACSM/NASM anchors,
surplus-evidence band, bounded safety ceiling and absolute/relative rationale),
corrected the recovery bridge so hard-effort streaks and Hybrid Score slides no
longer hold progression (stale sleep freshness matched to readiness; new
`Recovery-aware progression` opt-out), made setup ids collision-resistant with
restore and separate active/stored bounds, cleared stale setup stamps on
exercise swap, and reverted an improper UX1 fixture RPE clearing. Exact final
verification evidence and review findings are in PTI ledger §8 and `HANDOFF.md`.
Merge/deployment remain pending exact-head verification and owner-authorised
merge; physical Android remains **NOT RUN**.

## 1. Audit of existing intelligence

| Area | Existing owner and strength | Gap corrected in this slice |
| --- | --- | --- |
| Progression evidence | `js/engine.js` TI1 (`evaluateProgressionDecision`, `resolveNextProgressionSlot`) is the strict owner for weighted **barbell** rep prescriptions: activation/program/day scope, complete finished sets, matching rep/planned-set stamps, plate-feasible increments, repeated-miss guard, 21-day return gate and hold on hard effort/failure. | Prescribed effort ranges were not part of the TI1 evidence decision; non-barbell/custom lifts still fell to the legacy diagnostic, which averaged raw RPE and could not express reps/duration/distance/assistance next targets. |
| RIR/RPE and failure | `effortForSet`/`isFailedSet` own stored ratings, RPE-only conversion and failure flags; WLC-05 owns recording/shared state; C4 owns rest-dock rating. | Recorded invalid values and contradictory pairs were not neutralised consistently, and an unrated failure’s internal `rir: 0` could look like a rated zero RIR. No plan field could prescribe an optional effort range. |
| Adaptive strategy and focus | Program-level Double / Linear / Rep-first choices and per-lift progression style. | No genuine Autoregulated policy; plan/global precedence combined with defaulting in a way that could mask the global setting; no configurable Strength/Hypertrophy/Endurance rep-buffer focus. |
| Prescriptions and routines | `liftTarget` resolves structured per-exercise targets first, then specialized J&T/Shed models, inline descriptions and weekly modifiers; program JSON/routine copies preserve targets. | Effort targets needed bounded additive storage, editor inputs, JSON import normalization (including RPE-only input), routine copy/source seeding and import validation without touching legacy records. |
| Equipment profiles | `getActiveDumbbells` / `getActiveMachineStack` expose owned ladders; TI1 plates are bounded by the active inventory. | Ladder snapping picked the *next* rung even when it was disproportionately larger than the configured step; reductions did not snap to an owned lower rung. The `0.19.0` review also bounds upward owned-ladder jumps by exercise class and surplus evidence (ACSM/NASM-anchored reference bands, twice-reference safety ceiling, keep/consolidate or smaller-step copy). |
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
- **Fatigue/recovery signals are not diagnoses.** In `0.18.0` the pure evaluator
  accepted an optional `recoverySignal` (`high`/`watch`) from existing owners
  and tested its guardrails without a production caller. The `0.19.0` review
  candidate now wires `js/workout/recovery-context.js` — a read-only bridge
  over `buildReadinessSnapshot` and `assessOvertrainingRisk` — into the logger,
  Home and Progress; it adds no score/state mutation, leaves Home's existing
  readiness/risk warnings as the live owners, and never auto-mutates the plan.
  After independent adversarial review the bridge excludes `highRpeStreak` and
  `scoreSlide` from *progression* caution (they remain on Home's broad risk
  card), matches sleep freshness to the readiness owner (latest reading ≤2
  local days), and honours the `Recovery-aware progression` setting
  (default On; Off leaves ordinary readiness/risk information untouched).
  See the [Personalised Training Intelligence ledger](../personalised-training-intelligence/README.md#35-recovery-integration-assessment).
  The evaluator does not invent a fatigue score or claim physiological
  precision. ACWR has known conceptual/statistical criticisms (Impellizzeri et
  al., *Int J Sports Physiol Perform* 2020) alongside practical use (Gabbett,
  *Br J Sports Med* 2016); the deload consensus Delphi study
  (doi:10.1186/s40798-023-00633-0) reflects expert consensus amid limited
  intervention evidence. Where recovery wording appears it carries:
  “Readiness, sleep and training load are separate signals. This coaching
  guidance is not a medical diagnosis.”
- **Comparable history:** the evaluator does not diagnose undocumented
  technique/equipment changes beyond stored conventions/identity. The `0.19.0`
  review candidate adds explicit optional setup profiles/stamps (ASC-08a):
  legacy/unstamped sets remain the `null` bucket, mixed-setup sessions fail
  closed, and switching setup never transfers load recommendations. Setup ids
  are collision-resistant (`exs_<base36-time>_<random>`), removed setups remain
  restorable with their exact history context, 8 active setups are kept
  separately from 32 stored definitions, and swapping an exercise clears the
  old `setupId`. Program edits made after historical sessions remain bounded by
  stored `tr` stamps and available plan metadata. Placeholder or malformed
  identities, unfinished sessions and mixed set conventions fail closed rather
  than guessing.

## 6. Prioritized milestone ledger

| ID | Slice | Acceptance criteria | Dependencies | Status |
| --- | --- | --- | --- | --- |
| **ASC-01** | Unified adaptive evaluator | One pure, read-only owner handles weighted non-barbell, bodyweight, added-resistance, assisted, banded, fixed/range reps, timed holds and distance; per-set validation; equipment ladders; comparable history; evidence/confidence; no state mutation. | Existing effort/shape/load/unit/equipment owners, TI1 contract | **DELIVERED (0.18.0)** — `js/workout/adaptive-progression.js`, `tests/adaptive_progression.test.js` |
| **ASC-02** | Optional RIR/RPE prescription targets | Plan prescriptions, Program Editor target sheet, routine copies/source seeding, plan JSON and training context preserve bounded optional ranges; RPE-only input normalizes; invalid edits do not overwrite valid targets; clearing removes fields; legacy files unchanged. | ASC-01, plan/routine owners | **DELIVERED candidate** |
| **ASC-03** | Distinct strategies, focus and precedence | Double/Linear/Rep-first/Autoregulated and Strength/Hypertrophy/Endurance have documented behaviour, Settings controls, Program Editor effective-style display, shared precedence helper and tests. | ASC-01, progression-style, settings registry | **DELIVERED (0.18.0)** |
| **ASC-04** | Surface integration and explanations | Logger focus, saved recap, Progress stall list and Home repeated-miss action use the same engine decision; concise target + reason; no dead apply action for non-load summaries; no duplicate metrics/banners. | ASC-01, existing focus/recap/Home/Progress owners | **DELIVERED (0.18.0)** — follow-up fixes cover archived receipts, reps-only apply, source evidence and Home prescribed-effort conflict |
| **ASC-05** | Recovery/fatigue guardrails and literature | Optional recovery caution uses existing signals only; missing/invalid/contradictory ratings neutral; no precision/medical claims; rationale/limitations documented and tested. | TI contract, recovery owners | **DELIVERED (0.18.0)** — pure optional hook tested; **production wiring delivered in 0.19.0 review candidate (acceptance review corrections integrated)** (`js/workout/recovery-context.js`, feedback-signal exclusions, stale-sleep freshness, `Recovery-aware progression` opt-out, logger/Home/Progress) |
| **ASC-06** | Regression evidence and rendered UX | Targeted regression tests for all ten review points, updated rendered captures, full local `verify` + preflight browser suite and green exact-head CI; physical Android recorded NOT RUN. | ASC-01–05 | **DELIVERED (0.18.0)** — local `verify` (3,869 tests), full preflight (74/74, 906.1 s) and exact-head CI green; merged `2662ec82`, production verified; physical Android NOT RUN |
| **ASC-07** | Set-specific/role effort targets and per-exercise preferences | UI for per-set effort targets (top set vs back-off), per-exercise preferred progression style/effort target and scope labels; no retroactive rewrite. | ASC-02, WLC-02/WLC-09 worktrees | **SPLIT — ASC-07a delivered in 0.19.0 review candidate (acceptance review corrections integrated)** (per-exercise style + preferred effort range, source copy/reset, tests/browser/renders in [PTI ledger](../personalised-training-intelligence/README.md)); **ASC-07b role targets remain deferred** |
| **ASC-08** | Technique/equipment fingerprint and richer volume guidance | Explicit comparable-setup fingerprint separating technique/equipment changes from strength trends; richer program volume review with preview/Undo; CSV/backup full round-trip and physical Android verification. | ASC-01/07, WLC-02/03/11/13 | **SPLIT — ASC-08a delivered in 0.19.0 review candidate (acceptance review corrections integrated)** (optional setup profiles, collision-resistant ids, restore, stamps, isolated history, setup increments/ladders, import/merge round-trip; see [PTI ledger](../personalised-training-intelligence/README.md)); **ASC-08b volume/transfer remains deferred** |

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
- **Release evidence (18 December 2026).** Exact-head CI on
  `f2c4c3e0e8fefe2815a50689ed67d76d969274a6` passed Required verification, all
  three browser shards, Web static verification, Android verification, Analyze
  JavaScript, CodeQL and Workers preview. PR #538 was squash-merged as
  `2662ec82d73f90514d21b820c2e78b518763b807`; the merged tree matches the
  approved tree. Production `https://openhybrid.app` serves all **439** staged
  files byte-for-byte with cache `openhybrid-v122-hd37d0d7d5048`, version
  `0.18.0` and build `bd882a977698a`; a Chromium production smoke verified the
  active worker, cached adaptive module and offline canonical/legacy reloads.
  No signed Android build or release tag was created.
- Physical Android acceptance remains **NOT RUN** (human/device gate).
  The 0.18.0 evidence above recorded that the optional `recoverySignal` hook
  was not yet wired into a production surface; the 0.19.0 review candidate now
  wires it through `js/workout/recovery-context.js` and delivers ASC-07a/ASC-08a
  as described in the [Personalised Training Intelligence
  ledger](../personalised-training-intelligence/README.md). The follow-on Home
  disclosure consistency release (`0.18.1`) is documented in the
  [Home disclosure gallery](../../screenshots/home-disclosure-consistency/README.md)
  and Handoff.

## 8. Post-release assessment of ASC-07 and ASC-08

Reviewed against the delivered `0.18.0` implementation and the active
WLC-02/WLC-03 worktrees. The goal is to keep the next slice narrow, avoid
duplicating active logging work, and only add controls where they change a
real decision.

| Candidate | Already satisfied / partial | Incremental user benefit | Complexity, risk and dependencies | Recommendation |
| --- | --- | --- | --- | --- |
| **ASC-07a — Per-exercise preferred progression style and effort fallback** | Global Settings strategy/focus and per-plan style exist; per-exercise prescriptions already store sets/reps/rest/starting load and optional RIR/RPE bounds; exercise preferences already store shape, load mode, basis, notes and load model. | Athletes with mixed main/accessory needs (e.g. linear compounds, double/slower accessories) can set a preference once instead of relying on plan-wide defaults; the choice is visible with its scope and applies consistently to logger, recap, Progress and Home. | Medium. Reuse `exercisePrefs` validation/store/import/export + routine carry-through, `resolveProgressionStrategy`, adaptive/TI1/legacy routing, and scope labels in Exercise options/Program Editor. Precedence must never override authored J&T/Shed models or an explicit plan style; define preference as athlete default beneath explicit plan style (with a clear label) or as an explicit per-exercise plan override in a design decision first. No retroactive rewrite of history; snapshot/legacy tests and 320px/200% controls. Coordinate with WLC-09 exercise-options worktree. | **First next adaptive slice after active WLC work converges.** High benefit, bounded storage/UI, uses existing owners. |
| **ASC-07b — Set-role effort targets (top set vs back-off)** | J&T/Shed authored role/set-plan metadata is already owned by those models; generic role sets are explicitly refused for comparable progression; optional per-exercise effort range is delivered. | Narrow: advanced top-set/back-off or AMRAP templates could prescribe different RIR per role; most athletes already get the appropriate model from authored programs. | High: prescription schema/editor per set/role, history evidence grouping, role-specific progression policy, J&T/Shed boundary, routine/plan-json/import validation and UI density. Overlaps WLC-02/WLC-09 and risks making the logger/prescription editor heavy for a small audience. | **Defer; only if owner requests role-specific effort programming.** Do not expand generic schema without a concrete content need. |
| **ASC-08a — Explicit comparable setup / equipment fingerprint** | Per-set frozen calc conventions, load modes, basis, exercise identity, role/origin suppression, uniform-load checks and equipment-aware step ladders already make mixed or changed records fail closed. | Honest stalls/PRs when an athlete changes gym, machine brand, bench angle or equipment setup at the same logged weight; an explicit comparable-setup label/reset can prevent comparing unlike setups and can explain why history is not comparable without deleting it. | Medium: additive optional exercise/setup metadata on the existing exercise preference/prescription owners, export/import/routine validation and backup round-trip, applying to adaptive/TI1/legacy comparable-history checks, a small Exercise options control, and preserving legacy records. Depends on ASC-01 and WLC-02/WLC-03 identity/equipment work; no retroactive rewriting. | **Second adaptive slice.** Meaningful trust improvement once ASC-07a lands. |
| **ASC-08b — Richer program volume review and transfer verification** | Volume guide, block review (TI3/TI4), progression-shape preview + single-level Undo, JSON backup/restore, CSV import/export and schema round-trip tests already exist; physical Android remains a human gate. | An integrated preview/Undo for all programme volume edits and verified full CSV/backup round-trip on a physical device would close remaining confidence gaps. | High/cross-cutting: overlaps active WLC-02/WLC-03/WLC-11/WLC-13 worktrees and Android hardware gate; broad UI and data-surface changes risk duplicating existing owners. | **Third / defer until active WLC worktrees land**; keep physical Android acceptance separate rather than treating simulated checks as complete. |

**Delivery note (0.19.0 review candidate, review corrections integrated).**
Steps 1, 2 and 4 below are implemented together on
`opencode/personalised-training-intelligence` on top of released `0.18.1`:
ASC-07a per-exercise style/effort preference with source labels/reset, ASC-08a
optional setup profiles/stamps with setup-aware history and tuning,
collision-resistant setup identity/restore, proportional owned-ladder steps,
and the `recoverySignal` bridge with its feedback-signal exclusions and
opt-out; see the [Personalised Training Intelligence
ledger](../personalised-training-intelligence/README.md) for decisions, worked
examples, independent acceptance review, acceptance matrix and verification.
ASC-07b and ASC-08b remain deferred as recommended.

**Recommended sequencing and acceptance bar.**

1. **ASC-07a next, after active WLC exercise-options work converges.** Resolve
   precedence in a short design note before coding (specialized model → explicit
   plan/role target → per-exercise preference or explicit plan style → global
   default), add preference validation/import/export/routine persistence, show
   scope labels in Exercise options/Program Editor, and assert logger, recap,
   Progress and Home agree across strategies/effort ranges. Acceptance requires
   no history rewrite, legacy preferences unchanged, explicit plan styles still
   honoured, keyboard/44px/320px/200% coverage, local `verify` + focused browser
   checks + full preflight/CI before its own owner release approval.
2. **ASC-08a second.** Add one optional setup/comparability marker through
   existing exercise-preference/prescription owners, refuse cross-setup
   comparisons with honest copy, preserve all history, and round-trip
   backup/routine/plan JSON with targeted legacy fixtures and rendered states.
3. **ASC-08b only with the WLC owners' agreed scope**, including real-device
   round-trip evidence rather than duplicating their work.
4. **Recovery-signal wiring** stays a small optional follow-up under ASC-05
   once the owner chooses which existing risk/readiness authority supplies it;
   it is not a reason to add a second recovery score.
