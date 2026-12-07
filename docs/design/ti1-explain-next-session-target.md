# TI1 Explain the next session target

**DELIVERED 7 December 2026 · merged as `49f53f9` (PR #484), signed release 1.0.1541.** Reviewed 6 December against product baseline `4a9b187`; owner approval by the product owner, implementation by OpenCode, review by Codex. Roadmap lineage [H5 and UX3](../IMPROVEMENT_ROADMAP.md#181-strength-progression-coaching-h5).

## Objective and scope

An athlete should know what to put on the bar and why, particularly after a short or difficult session. Train already has a focused suggestion, a plan starting load and a dated previous-session disclosure. Keep that hierarchy and the five-column logger. Route the saved receipt and Train through the same progression evaluation, carrying the same evidence and units. Exact History, PRs, set tick, pause/resume/rest, exercise ordering, plan programmes and authored prescriptions stay under their owners. This slice handles uniform weighted barbell rep prescriptions. Existing authored J&T/Shed/role-specific targets retain their specialized renderers and behavior. Unsupported histories render their actual values and plan-owned targets, with no new generic recommendation.

## Hierarchy and exact copy

[Annotated prototype](../mockups/training-intelligence.html#ti1) · [Current active workout and receipt captures](../screenshots/training-intelligence-2026-12-06/README.md#comparisons)

1. Train’s existing exercise title and **Target: {sets} × {prescription}** stay above `.cockpit-focus`. In the existing load focus render **Suggested next set**, **{weight} {unit} × {reps}**, one reason and the existing **Use suggestion** control. Fold the old separate stall or high-effort banner into this one reason for eligible generic prescriptions. On the pre-start preview it is readable with no write control. On the active exercise the control fills only blank eligible working inputs, with existing focus/announcement. Existing quick-log confirms the visible values on tick. The decision may supply its ghost only to rows whose load basis, role and shape match and whose editable values are blank. A prior set value remains an explicit copy action when a current recommendation is withheld. Use existing previous details with **View workout** to open the evidence. Show **Why this target?** in that same disclosure’s body below the evidence heading and above set rows, with the source date and rep sequence. No new disclosure in the logging grid.
2. In the saved receipt’s existing per-lift line after completed work and **Last time**, show **Next time: {weight} {unit} × {reps}** and the same reason only if projecting the next matching slot under the same activation. Use the actual scheduled day, horizon and target of that next slot. Only the next occurrence of the same weekday is considered, within the plan’s defined duration. Omit the line if no verified matching next slot or actionable target. History’s saved facts never become predictions.
3. When reasons suppress a suggestion, use the previous-only/starting-weight focus. Put the explanatory sentence in its same support line, if a known state applies. For a first entry keep **First time logging this — today sets your baseline**. No additional prompt appears on subsequent sets, after every tick, or on Home.

| Result | Reason text |
| --- | --- |
| Load increase | **You reached {threshold} reps on all {N} sets at {prior} {unit} on {date}.** |
| Double or Rep-first rep increase | **Your lowest set was {actual} reps at this weight. Aim for {reps} next time.** |
| Linear hold after a miss | **Keep the weight and aim for {threshold} reps on each set.** |
| Hard effort hold | **Your last session included {reason}. Keep the weight and repeat the target.** Use **a set marked as failure** or **{N} sets with 1 or fewer reps left**. |
| Repeated miss | **You missed {threshold} reps in {N} comparable sessions. Review those sets before adding weight.** |
| No available increment | **Your equipment has no available increase within {step} {unit}. Keep the weight.** |
| Partial or unmatched | **The last workout has no complete matching prescription. Use the plan or choose your load.** |
| Returning | **Your last comparable workout was {D} days ago. Choose your starting load today.** |
| Changed target/known setup or unsupported evidence | **Previous results are available for reference.** |
| Unexpected error | **Suggestion unavailable. Your workout is ready to log.** |

Use existing cockpit focus, `.cockpit-focus__use`, Previous and `.studio-recap-lifts` with inherited sizes, spacing and neutral text. Dates use existing local date formatting. Reason text wraps at 320 and 200%, with the apply control below text when required. Keyboard reaches the existing disclosure, exact History and apply action in document order.

## Decision rules

Keep `engine.js` as owner. Share one pure scoped evaluation between `computeDiagnosticForLift` and `session-recap.js`, calling the existing `suggestProgression` decision for eligible rows. The contract carries canonical kg, proposed single-set rep count, action/reason, evidence activity/threshold/count and prior load. Keep the old display adapter for callers until changed in scope. Use the [shared evidence contract](training-intelligence-contract.md#evidence-and-language).

1. Resolve the real destination with `liftTarget`, `getWeekModifier`, exercise ID and schedule. Only positive uniform set counts and fixed integers or strictly increasing numeric rep ranges qualify. Let `low/high` be the prescribed bounds, equal for fixed targets. Skip per-side prose, AMRAP, holds/carries, mixed roles, planned deloads and known substitutions. Detect substitutions against current programme lift and stored occurrence provenance when available. An already started session can use the same pre-session decision while normal field precedence protects explicit and completed rows.
2. Read the latest exact occurrence for that activation, programme, planned weekday and exercise strictly before this destination local date. Examine that occurrence **before** filtering for target or shape so older evidence cannot leapfrog a recent miss, partial session or changed prescription. Age 0 or invalid is excluded. Age **>21 local days** suppresses advice as a return. A missing prior occurrence collapses to starting weight/previous values. For a complete decision require explicit finished lifecycle, every required row completed, planned count equal to destination count, one compatible exercise entry, uniform working load/basis, every working row carrying numeric `tr === high`. Use prior `liftMeta.plannedSets` when stamped. Otherwise require the stored working row array length to match the destination prescription and contain only the original matching complete count. A prior added/removed set, mixed top/back-off or unknown rows suppress progression. This intentionally treats legacy `tr` as proof of the rep ceiling only. If a range floor changed but its ceiling did not, earlier storage cannot prove that change. Never claim a historical range match from `tr` alone. A known changed floor or count suppresses when the owner has evidence. Explicit authored starting load wins in that fallback.
3. Let `m` be minimum achieved reps by all matching rows at common weight `W`. Double works to `high` for both ranges and fixed reps. On a miss use `min(high, max(low, m + 1))` for a range and `min(high, m + 1)` for fixed. After a miss Linear holds at `W` and aims for `high`. Hitting the target permits an increase. Rep-first advances with Double’s miss rule, then aims for `min(high + 2, m + 1)` until all reach `high + 2`. Reset to `low` after increasing Double/Rep-first load and `high` for Linear. Strict numeric eligibility also caps the configured recommendation at the existing input validation limit. If the computed rep count cannot be represented, offer prior values only.
4. Precedence after scope checks is repeated miss → hard effort → style decision → equipment. Repeated miss means the three latest comparable occurrences are all explicit complete, within 14–56 days from first to last, each of their minima is below the same `high`, and latest e1RM has not exceeded the best of the first two by more than 1%. Do not skip an incompatible occurrence inside that series. Return the same `W` and the existing plan’s numeric `high`. For hard effort use any valid failure flag or at least two valid explicit ratings and at least half the working rows rated, with at least two and at least half of rated sets at RIR ≤1. On a hard-effort target hit hold at `W × high`. On a hard-effort miss hold at `W × m`. Missing effort cannot block a clean prescription and adds no effort claim. Ignore gym RPE, running, inferred effort and automatic weight-goal holds. An athlete’s weight change is separate context.
5. A load increase must be strictly above `W`, ≤ `W + step` with canonical step from current valid settings or `CONFIG.weightIncrement`. When the existing plate setup gives a usable inventory, choose the heaviest feasible load within this interval using the plate helper’s real combinations and unit. With no verified inventory choose `W + step`. If there is no feasible rung, hold at `W × high`. Units only convert for the field, formatter and equipment UI. Keep typed values and real prior load unchanged. A rounded display that equals the old displayed weight is a hold. No upward snap beyond the ceiling and no invented label.

### Worked examples

| Case | Evidence | Result |
| --- | --- | --- |
| Beginner on Double 3 × 5–8 | 60 kg × [8,8,8], finished seven days ago, 2 RIR logged on two sets, configured 2.5 kg | 62.5 kg × 5, same on receipt and next workout. |
| Range miss and Linear | 80 kg × [8,7,6], prescribed 3 × 5–8 | Double 80 × 7. Linear 80 × 8. |
| Rep-first | 3 × 6, 80 kg × [8,8,7] then [8,8,8] | 80 × 8, then 82.5 × 6 if feasible. |
| Partial, break or swapped | One of 3 sets finished, 28-day gap, or dumbbell press instead of bench | Dated history and appropriate fallback. The latest evidence prevents an older suggestion from resurfacing. |
| Repeated misses | 80 kg × [5,4,4] three weeks in succession for 3×5 | 80 × 5 with comparison, with no automatic load reduction. |
| Hard work | 80 kg × [5,5,4], explicit RIR [0.5,1,missing] | 80 × 4. A lone 0.5 with two missing would not decide effort. |

## Files and acceptance

Owners `js/engine.js`, `js/programs/progression-style.js`, `js/workout/exercise-history.js`, `js/workout/exercise-focus.js`, `js/workout/set-plan.js`, `js/workout/load-basis.js`, `js/equipment-profiles.js`, `js/workout.js`, `js/session-recap.js`, same feature CSS and narrow navigation wiring as necessary. Keep existing program, state, equipment, PR and History schemas. The bounded stall result remains available to Home and Block Review through the same engine. Update sanctioned downstream tests that assert changed messages.

| Criterion | Mandatory evidence |
| --- | --- |
| AC1 Same projection for same unchanged destination | Extend `tests/engine.test.js`, `tests/exercise_history.test.js` and `scripts/finish-review-browser-check.mjs`: save then advance to that slot, exact target/reason equivalence and storage before/after. |
| AC2 Evidence prevents wrong recommendations | Unit cases in the table and threshold boundaries, last partial vs older complete, conflicting, half-rated, equipment/basis and lbs rounding, no-fit, same-date, moved/future, missing stamps, cross-activation, restart, alternating slots and specialized programmes. |
| AC3 Logging remains fast and exact | Extend `scripts/ux-active-workout-browser-check.mjs` and `scripts/weight-unit-browser-check.mjs`: apply fills blanks only, no set completes until tick, full Finish/Undo/Back path, zero extra mandatory actions, real 320/390/412 screenshots and 200% reflow. |
| AC4 History stays authoritative | `tests/pr_surfaces.test.js`, relevant plan isolation and canonical-unit tests. Existing first-baseline and PR rules untouched, no retrospective suggestion stored. |

Apply the [shared implementation gate](training-intelligence-contract.md#presentation-and-verification).
