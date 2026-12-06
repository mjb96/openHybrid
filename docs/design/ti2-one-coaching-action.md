# TI2 One coaching action from recent training

**PROPOSED pending owner approval · 6 December 2026 · Product baseline `4a9b187`.** Product owner approval, OpenCode implementation, Codex review. Lineage [Home coaching and H5](../IMPROVEMENT_ROADMAP.md#coaching-is-brief-specific-and-inspectable).

## Objective and scope

Home already has a single insight and Week in Review has a focus slot. An athlete who misses sessions or trains close to failure needs one practical next action with its evidence. The current weekly selector can suggest a run, use an acute load ratio to recommend easing volume, or interpret a tonnage dip as lost work. Replace the strength-coaching portion of these two existing slots with a single selection policy. Preserve observational sections, readiness display and current safety handling. Keep coaching at a different depth from TI1’s set suggestion and TI4’s deliberate plan review. One-offs, routines and legacy sets retain their records. No conversational interface, physiological verdict, new prompt during logging, notification, coach settings or new card.

## Experience and copy

[Annotated prototype](../mockups/training-intelligence.html#ti2) · [Current Home and Set effort](../screenshots/training-intelligence-2026-12-06/README.md#comparisons)

Use `#homeInsightCard` in its existing location below the Today/rail context and before Quick actions. Display one line of action text and one line of evidence below, then one existing ghost link, all inside the divider block. Keep the Home primary CTA and Customize Home ownership. On Week in Review, replace “Next week’s focus” content in place with **One thing to review** and the same row structure for the current selected week. Historical Week remains observational. If an existing visible action already opens the same target week or exact activity, suppress this row on that surface. Use the same selected action in Week share text and rows when it is displayed. Receipt may continue to show observations. Suppress ranked strength text that independently instructs an increase, cut or recovery change when it conflicts with this rule. No new readiness logic.

| Candidate, in order | Action text | Evidence text | Quiet action |
| --- | --- | --- | --- |
| Planned deload when due | **Follow your planned deload.** | **Week {N} already has lighter work scheduled.** | **View week {N}** |
| Returning to planned lifting | **Choose a starting load when you warm up.** | **Last strength workout in this plan was {D} days ago.** | **View last workout** |
| Missed strength sessions | **Start with your next planned workout.** | **In the past 14 days, {M} of {P} scheduled strength sessions had no workout logged.** | **View this week’s plan** |
| Repeated effort near failure | **Review your effort before adding weight.** | **{H} of {R} rated sets for {exercise} were within 1 rep of failure across {S} workouts.** | **View latest workout** |
| Repeated rep misses, with the engine evidence | **Review the sets that missed your target.** | **{exercise} missed {T} reps in {N} comparable workouts.** | **View latest workout** |

Pluralise and format evidence via existing helpers. Route from evidence to exact History or the existing active plan detail week. Back returns to the invoking row and keeps the Home date or Review week. At 200% stack the ghost action below evidence, preserving a 44 px target. No banner or success colour. If a source becomes unavailable, suppress the candidate rather than send the athlete to a generic page. If calculation fails keep the surrounding view and omit the row.

## Eligibility and repetition

Use `js/home/strength-insight.js` as the pure selection owner and the existing `js/brain/weekly-review.js` focus slot as a caller. `js/home.js` supplies context and renders. Use `js/analytics/intensity-mix.js` and the [effort contract](training-intelligence-contract.md#evidence-and-language) for the denominator and provenance. Diagnostic evidence comes from `engine.js`. No new decision in a renderer or generic ranked-insight engine.

- Scope to current activation, real scheduled day and current date. Home displays this only when Today is an unstarted planned strength/hybrid day, with a resolvable plan and valid evidence. Week in Review can show the same candidate for the next planned gym slot within seven days if the selected week is current and today's gym slot is complete or absent. Show existing safety or recovery warnings with their existing action in their existing owner. When an active warning is present suppress these strength candidates. Ignore the readiness number, score, weight goal, plans that ended and future-only evidence. Recovery and Running module toggles retain their current entry points. Strength-only plans and Running off must never get a new instruction to run.
- Planned deload comes from the programme’s authored phase/sets resolution. A conditional “Deload if …” string is insufficient evidence. The due slot must demonstrably be in a deload week. This is a plan fact and supersedes encouragement to increase load. Treat a valid deload as a single stable item during its week.
- Return uses the most recent dated completed working strength set of the current activation, excluding today’s destination and one-off/imported work. Require a known previous strength occurrence **>21 local days** before the destination. With no comparable record, allow the plan and logger to lead without a return claim.
- Missed uses the prior **14 calendar days ending yesterday**, intersected with the current activation’s positively anchored weeks. Resolve moved days through `js/schedule/week.js` and planned strength only. Require at least three unambiguous past opportunities, at least two with no matching logged working strength and at least half missed (`2 × M >= P`). No duplicate slot count. A run-only, unrelated one-off or walk on a strength day does not satisfy it. An ambiguous schedule, conflicting program identity or untrustworthy week anchor suppresses this candidate. Show only on the next planned strength occurrence following the missed sequence. If an intervening planned opportunity was logged, suppress until another miss changes the evidence.
- Effort uses the two latest finished strength performances for the same planned exercise and weekday, on distinct days in the past 21 days. Each needs ≥2 valid explicit ratings and ≥50% coverage of that exercise’s logged working sets. Pooled coverage remains visible. Require at least half the **rated** sets at ≤1 RIR **in each occurrence**. Flag an exercise only if it appears in the next workout. Break ties by greater pooled count near failure, then programme order. When TI1 exists use its shared explicit effort evidence. Independently, use IM3 rules with the shared conflict guard. If the two immediate prior eligible performances do not qualify, stale earlier effort cannot reappear. After an intervening planned occurrence, an unchanged evidence pair does not coach again on a different exercise slot. The weekly view may present the same evidence while its destination is still upcoming.
- Rep misses take the engine’s structured diagnostic as available. Against the unmodified app, reuse its three-session check and verify the three referenced scoped occurrences independently meet minimum evidence: distinct dates within 14–56 days, explicit finish, same simple barbell prescription and basis, and a rep miss on every occurrence. Only the latest evidence for that exercise is eligible. After any newer qualifying set supersedes those inputs, recompute the candidate. Tie by programme order. Never show both the miss and effort messages for the same exercise.
- Return, missed and effort may reuse the one Home place as facts change. Reading, opening evidence or refreshing writes nothing. Same date + same sources deterministically yields the same passive row. There is no resurfacing toast or permanent dismissal state. A newer applicable destination or actual evidence governs repetition. If sparse, conflicting, unavailable, habitually unrated or the review is retrospective, omit the coaching row and keep recorded facts accessible. Historical trends, volume guides and actual exports remain under the existing owners.

## Worked examples

- Nominally six sessions, three without strength records in 14 days. One of those dates has a run and two have no activity. Next scheduled strength opens “Start with your next planned workout” and the existing week. If the athlete already logged a later strength opportunity before today's workout, suppress the stale action.
- A bench workout rated 3/4 with 2 within 1 RIR and a second rated 2/4 with 2 within 1 RIR yields **4 of 5 rated sets … across 2 workouts**. A lone near-failure rating in one of those sessions yields no effort coaching. If an active warning is present the warning owns the surface.
- A first workout is a baseline. Two recorded lifts with missing ratings, planned count or trustworthy dates are available in Progress/History without a coaching judgment. A 28-day gap plus a current planned lift yields the return message, with the saved workout as evidence.
- A hybrid athlete with four long runs and unchanged bench evidence gets the same strength action as the strength-only equivalent. The existing hybrid/readiness owners can still show their domain facts.

## Files and mandatory tests

Use `js/home/strength-insight.js`, `js/home.js`, `js/brain/weekly-review.js`, `js/analytics/views/view-weekly-review.js`, existing date/schedule ownership, `js/analytics/share-card.js` for Week share rows, existing insight selection where conflicting copy is removed, and `js/navigation/destinations.js` only for missing intents. No state or data format edits.

| Criterion | Mandatory evidence |
| --- | --- |
| AC1 One grounded action | Extend `tests/home_strength_insight.test.js`, `tests/weekly_review.test.js`, `tests/intensity_mix.test.js`: each candidate, ties, boundaries, low coverage, stale and contradictory/mixed-domain cases. Exact copy agrees across eligible views. |
| AC2 Real route, skip stale advice | Extend `scripts/home-today-browser-check.mjs` and `scripts/progress-hub-browser-check.mjs`: open exact source/week, keyboard Back restores focus, hide card via existing Customize, no writes from passive coaching, no action after source deletion or after returning from a historical Review. |
| AC3 Scope and layout | 320/390/412 and 200%, long lift and day names, labels, quiet action, sole primary CTA and existing safety suppression. Compare Home renders/taps and prove the workout is unchanged on opening coaching evidence. |

Apply the [shared implementation gate](training-intelligence-contract.md#presentation-and-verification).
