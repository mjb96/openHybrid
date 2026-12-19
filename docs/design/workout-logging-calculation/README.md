# Workout Logging and Calculation Accuracy — consolidated milestone

*Design and requirement ledger. Established 2026-12-15 on `ec33bbcf`.
Status reconciled 20 December 2026: merged slices are on `main` through M2
`26e82a7b` (`0.21.1`); the remaining mandatory WLC scope is implemented on the
stacked M3 branch (`0.23.0`, based on reconciled M1 `0.22.0` head `9397df56`) with local gates green (`npm run verify` 4,095/4,095 and full 81-check preflight PASS in 1041.2 s). The owner approves each exact PR head before merge; M1 and M3 are not merged. Physical Android remains NOT RUN. See [v1 readiness findings](../v1-readiness/FINDINGS.md) and
[portability review](../v1-readiness/PORTABILITY.md).*

## Why this milestone exists

The owner actively uses the current workout logger and likes its Studio
identity, active-workout layout, responsiveness and interaction flow. **This
milestone refines and extends the existing logger; it does not replace or
substantially redesign it.** The work prioritises calculation accuracy, fewer
unnecessary entries, useful contextual settings and accurate historical records
while preserving the existing header, exercise rail, exercise card, flat set
table, typography, colour tokens, bottom sheets, bottom navigation and
one-handed flow.

The milestone is a **mandatory `v1.0.0` requirement**. It closes reproduced
calculation and alignment defects, adds bodyweight-friendly logging fields,
inline effort, swipe-delete with Undo, discoverability and a reviewed set-options
sheet, and makes every new convention explicit, editable, portable and safe for
existing history. The deferred [Training Plan Portability and External AI
Interoperability](../../IMPROVEMENT_ROADMAP.md#187-training-plan-portability-and-external-ai-interoperability--deferred-high-priority-after-v7)
milestone consumes the same structured prescription/set convention fields.

## Owner guardrails (non-negotiable)

1. Preserve the current Studio logger's visual identity, layout, responsive
   behaviour and interaction experience. Extend the existing components;
   introduce no competing visual language, card stack, navigation or dashboard.
2. Preserve tapping the set number to open its options sheet. Make that control
   visibly interactive; do not remove it.
3. Keep the default paired unilateral row compact — one row per paired set.
   Independent L/R logging is optional and expands only where needed.
4. Keep primary effort entry in the workout table; secondary surfaces reuse the
   same stored effort state.
5. Make every setting's scope explicit: selected set, current
   exercise/session, remembered exercise preference, or global logging default.
6. Never silently reinterpret completed records, rewrite history through a
   preference change, invent effort/work for unperformed sets/sides, add body
   mass to external-load tonnage, or alter programme prescriptions through
   session edits.
7. Preserve offline/local-first boundaries, strict CSP, mandatory Sex gate,
   no new dependencies/servers/telemetry, and all existing verification gates.
8. Break delivery into the bounded PRs in the sequence below. Each production
   PR needs its own exact-head owner approval and required verification.

## Requirement ledger — status, dependencies and acceptance criteria

Requirement states are `OUTSTANDING/PROPOSED`, `PARTIAL`, `IN PROGRESS`, `DONE` or `BLOCKED`. The milestone requires evidence for every requirement or an explicit
owner waiver. The physical Android gate is outstanding.

| ID | Requirement | Key acceptance criteria | Dependencies | Status |
| --- | --- | --- | --- | --- |
| **WLC-01** | Correct unilateral and dumbbell load/repetition calculations | BSS `20 kg each`, `10 reps/leg`, 3 sets = `40 kg/rep`, `20 total reps/set`, `800 kg/set`, `2400 kg` exercise external volume, `3 working sets · 3/leg`, never `+bodyweight`. Canonical calculator owns all consumers; no double multiplication. | — | DONE — canonical calculator/core, schema v20 and legacy safety (`#529`, `0.12.0`); consumer core adopted. |
| **WLC-02** | Independent loading conventions and exercise preferences | `implementsMovedPerRep`, weight entry `per-implement` vs `combined`, laterality `bilateral`/`unilateral`/`alternating`, rep entry `standard`/`per-side`/`total`, side-unit label. Per-exercise prefs editable for every catalogue and custom exercise; no runtime inference from names/muscle groups. Contextual labels `kg each`, `kg total`, `Reps`, `Reps/leg`, `Reps/arm`; previous/target values use same convention. | WLC-01 metadata fields | DONE on stacked M3 (`0.23.0`, draft, unmerged) — full convention controls, plain-language examples, catalogue confirmation/reset, setup override, frozen snapshots; [M3 ledger](../m3-wlc-portability/README.md). |
| **WLC-03** | Compact paired unilateral logging with optional independent sides | Default one row per paired set. Independent L/R available per set/exercise for unequal load/reps/effort or partial/skipped side without permanently doubling rows. Per-side effort and completion. Partial side contributes only completed work; no unperformed tonnage, PR, progression or invented effort. | WLC-01, WLC-02, WLC-05 | DONE on stacked M3 (`0.23.0`, draft, unmerged) — compact paired default; deliberate Separate L/R per set/exercise; side effort/failure/completion; partial work only; History/Share/corrections/CSV/context/backup; incomplete sides excluded from progression/PR. |
| **WLC-04** | Bulgarian Split Squat input alignment fix | Reproduce and fix the underlying row layout, not exercise-specific CSS. Inputs/checkbox align at 320/390/412/desktop/200% Light and Studio dark; all unilateral rows and `.set-backoff-hint` class audited. Production before and reviewed after screenshots. | — | DONE ([#527](https://github.com/mjb96/openHybrid/pull/527), `3795fd83`, production `0.10.1`) |
| **WLC-05** | Inline RIR/RPE logging and associated settings | Effort cell in workout table opens compact picker; unrated ≠ RIR 0; half steps + `4+`; restrained semantic colour + accessible numeric labels; add/change/clear after completion; optional per-mode Off/RIR/RPE (default RIR); rate warm-ups Off/On (default Off); complete-on-rating Off/On (default Off). Shared stored effort with set options and rest-dock rating. On auto-completion uses existing validated completion owner + rest timer, never duplicates or restarts rest on edit/unperformed side. | WLC-01 (canonical effort snapshot), C4 coordination | DONE — merged #536 (`0.17.0`, `f373082b`); shares effort state with options/rest dock; C4 rest rating #530 (`0.13.0`). |
| **WLC-06** | Swipe-left-to-reveal Delete with Undo | Translate row left to reveal red Delete + trash on right; explicit Delete tap only (no full-swipe delete); swipe right/tap elsewhere/Back dismiss; one row open; vertical scroll and weight/reps/effort/tick interactions preserved; Undo restores exact original set. Prescribed/manual/completed/incomplete/warm-up/unilateral all supported. Same validated removal/persistence/Undo owner as set options Remove set; deleted rows never regenerated by scaffolding; volume/PR/completion/next-set/rest context recalc; persistence failure preserves original set. | — | DONE — merged #528 (`93943bcb`). |
| **WLC-07** | Set-number discoverability and first-use hint | Set number remains the tap target for set options and gains a compact Studio button/chevron affordance without outshouting completion. Dismissible first-use hint explains tap set number for settings and swipe left for Delete, then does not repeat. Compact table/alignment unchanged. | — | DONE — merged #528 (`93943bcb`). |
| **WLC-08** | Comprehensive set-options review and improvement | Retain Working/Warm-up/Drop/AMRAP, failure, contextual load modes, weight/repetition conventions, independent L/R, rest duration, notes, plate calculator only where applicable, duplicate, insert above/below, remove set, optional tempo. Hide irrelevant controls. Clear scope labels. Rest-duration label/precedence mismatch fixed. Duplicate/insert create uncompleted sets without RIR/PR/completion metadata. Do not alter program or history unintentionally. | WLC-02, WLC-05, WLC-10 | DONE on stacked M3 (`0.23.0`, draft, unmerged) — contextual controls, effective rest scope/source label, duplicate/insert transactional rollback, optional tempo, plate calculator limited to weighted barbell, existing failure/effort rest behavior preserved. |
| **WLC-09** | Exercise-specific settings and catalogue-wide logging metadata | Explicit load class/model metadata for all core 157 and generated/overridable metadata for all metadata-only entries; custom exercises editable. Existing exercise settings sheet refined with scope. Prefs persist, export/import/merge, never apply retroactively to completed sets. | WLC-01, WLC-10, catalogue audit | DONE on stacked M3 (`0.23.0`, draft, unmerged) — all catalogue/custom entries editable; generated external metadata requires explicit confirmation; setup-level override validated/sanitized/exported; no retroactive rewrite. |
| **WLC-10** | Bodyweight exercises without mandatory weight entry | Unweighted bodyweight default reps-only (timed bodyweight default duration); Weight column omitted from table for those rows; validation requires no 0 kg weight. Optional added resistance via existing set/exercise settings where appropriate. Distinguish bodyweight-only, weighted bodyweight, assisted bodyweight, external-load; never assume every bodyweight movement lifts full body mass; no automatic body-mass addition to external-load tonnage. Completion, progression, previous performance, muscle set credits, volume and history remain accurate; table alignment preserved. | WLC-01, WLC-09; catalogue classification | DONE — merged #535 (`0.15.0`, `193c4711`); band/assist/bodyweight metadata-driven across rows/routines/previous/snapshots. |
| **WLC-11** | Accurate progression, volume, PRs, records, e1RM, muscle sets and historical data | One canonical calculator across volume, header/review/recap, analytics, PRs, progression, previous values, export/context. Per-side reps for eligible unilateral estimates; e1RM convention normalized and suppressed where not comparable (unweighted/assisted/unequal sides/ambiguous metadata); no false PR across `each`/`total`, legacy/v2 or partial sides; muscle set counts distinct from external-load tonnage; incomplete sides contribute no unperformed work/progression. | WLC-01/02/03/10 | DONE on stacked M3 (`0.23.0`, draft, unmerged) — canonical calculator consumers updated for tabs/sides; partial sides only completed work in recap/share/CSV/context; expected-value matrix; existing progression/PR guards preserved. |
| **WLC-12** | Historical compatibility and explicit safe correction | Migrations never rewrite existing completed sets or stored PR flags/record identity; legacy resolver reproduces current arithmetic exactly; new completed sets freeze semantic calculation snapshot + version; preference/catalogue changes never alter history; legacy backups import; explicit per-record/per-exercise correction flow previews old/new values with confirmation/Undo where appropriate. | WLC-01 schema/version plan | DONE on stacked M3 (`0.23.0`, draft, unmerged) — historical edit supports all fields/sides/type/note/convention/setup/accidental sets; inline material-change preview; cancel byte-identical; transactional draft retention; unchanged rows keep provenance; legacy resolver/backup safety retained. |
| **WLC-13** | Portability, backup and future Training Plan Portability compatibility | JSON backup export/import/restore, merge and validation preserve new fields/sides/calc snapshots/prefs; CSV export preserves conventions/side/side data and import no longer drops side/basis/loadMode; training context includes normalized calculation fields; routines and prescriptions preserve conventions; coordinate with structured prescription/RIR target/complete round-trip requirements of the deferred portability milestone. | WLC-01/02/03; portability owner | DONE on stacked M3 (`0.23.0`, draft, unmerged) — additive CSV v2 columns + linked/compact side import, preview/duplicate/rollback, plan JSON v2 structured fields/report, routine JSON v1, training context v2 options/Markdown/prompt/schema/example, programme paste preview; full OHB remains authoritative backup. |
| **WLC-14** | Consolidated delivery, evidence and device gate | This tracker/design/mockups/roadmap/handoff stay updated; requirement statuses and outstanding items reported after every PR; focused unit + real-Chromium checks, `npm run verify`, affected browser checks, `npm run preflight` for high-risk schema/shared UI; physical Android acceptance requirements listed and recorded separately. | — | IN PROGRESS — M3 ledger/evidence complete on stacked branch (`0.23.0`); local `npm run verify` 4,095/4,095 and full preflight 81/81 PASS in 1041.2 s; draft PR [#547](https://github.com/mjb96/openHybrid/pull/547) implementation head `3538984f` passed exact-head Required verification `50497269356` and Workers preview; Security scanning/CodeQL await PR-to-`main` restack; owner merge approval pending; physical Android acceptance NOT RUN. |

### Delivery reconciliation (19 December 2026)

Merged on `main` through `0.21.1`: WLC-04 alignment (#527), WLC-06/07 swipe delete and discoverability (#528), WLC-01 canonical calculator/core/historical safety (#529, schema v20), WLC-10 bodyweight (#535, `0.15.0`), WLC-05 inline effort/settings (#536, `0.17.0`), C4 rest-dock rating (#530, `0.13.0`) and Share Studio (#531, `0.14.0`). The remaining mandatory scope — WLC-02, WLC-03, WLC-08/09, WLC-11, WLC-12, WLC-13 and consolidated WLC-14 — is implemented on stacked branch `opencode/m3-wlc-portability` (`0.23.0`, based on reconciled M1 `0.22.0` head `9397df56`), with local `npm run verify` 4,095/4,095 and full preflight 81/81 PASS in 1041.2 s, draft PR [#547](https://github.com/mjb96/openHybrid/pull/547) (implementation head `3538984f` passed exact-head Required verification `50497269356` and Workers preview; Security scanning/CodeQL await PR-to-`main` restack) and evidence in the [M3 ledger](../m3-wlc-portability/README.md); it is **not merged**. The owner must review/merge M1 and then M3 (or explicitly waive remaining requirements) before `v1.0.0`; see [FINDINGS.md](../v1-readiness/FINDINGS.md) `V1-WLC-SCOPE-INCOMPLETE`. Physical Android and genuine Garmin FIT remain NOT RUN.

### Deliverables map

| Requested deliverable | Location |
| --- | --- |
| Confirmed defects + reproducible examples | [Confirmed defects](#confirmed-defects-and-reproductions) below |
| Competitor comparison (Hevy, openGym) | [Competitor review](#competitor-review--behavioural-inspiration-only) |
| Current calculation/data-flow map | [Current ownership map](#current-calculation-and-data-flow-map) |
| Affected catalogue entries + proposed metadata | [catalogue-audit.md](catalogue-audit.md) |
| Canonical exercise/set architecture | [Canonical architecture](#canonical-exercise-and-set-architecture) |
| Workout logging, bodyweight, set options, swipe, discoverability, settings designs | [set-options-and-swipe.md](set-options-and-swipe.md) and [mockups](../../mockups/workout-logging-calculation/index.html) |
| Production before screenshots / geometry | [screenshots README](../../screenshots/workout-logging-calculation/README.md) |
| Migration + compatibility strategy | [migration-and-regression.md](migration-and-regression.md) |
| Comprehensive regression matrix | [migration-and-regression.md](migration-and-regression.md#regression-matrix) |
| Implementation sequence + version increments | [Implementation sequence](#implementation-sequence-and-version-increments) |

## Confirmed defects and reproductions

All reproductions below were run against the clean base `ec33bbcf` with
fictional data only (Node pure modules or production Chromium with synthetic
athlete). Production captures are from `https://openhybrid.app` on 2026-12-15.

| # | Confirmed defect | Reproduction and observed result | Source / owner |
| --- | --- | --- | --- |
| D1 | BSS/unilateral volume undercount and wrong per-side label | `{w:'20',r:'10',c:true,basis:'per-side'}` on Bulgarian Split Squat gives `setVolume = 200`, not `800`; row shows `5 per side` for 10 entered reps (interprets stored total and halves); 3 sets show 600 instead of 2400. Legacy `per-side` multiplies once because only `basis === 'each'` doubles. | `js/set-utils.js` `setVolume`; `js/workout/load-basis.js` `perSideRepsLabel`; `js/templates.js` |
| D2 | BSS input misalignment (production) | At 390px dark, row top `347.4px`, row height `92px`; weight input top `370.9px`, reps input top `353.4px` (**17.5px higher**), checkbox top `369.4px`. `.set-per-side` is `30px` tall and sits below the reps input (`402.4–432.4px`, reps input ends `397.4px`), making the value cell taller than the other cells; `align-items:center` then centers each cell differently. Bilateral Bench Press at 390 row: weight/reps top `556.7px`, checkbox `555.2px`, row height `85.2px`; all inputs aligned. At 320/200% BSS inputs differ by 32.5px (reps 886.3 vs weight 918.8) and checkbox 20.5px above weight. Actual captures: [`bss-dark-390.png`](../../screenshots/workout-logging-calculation/bss-dark-390.png), [`bss-light-390.png`](../../screenshots/workout-logging-calculation/bss-light-390.png), [`bss-dark-320-200.png`](../../screenshots/workout-logging-calculation/bss-dark-320-200.png). Root cause: `.cockpit-set-row { align-items: center }` centers grid cells whose heights differ because small hints live inside input cells (`.set-per-side`, `.set-backoff-hint`). Affects every unilateral rep row, not only BSS. | `js/templates.js` lines 146–156 / 246–249; `css/styles.css` `.cockpit-set-row`, `.set-per-side`, `.set-entry small`; `docs/tools/workout-logging-audit-capture.mjs` |
| D3 | Goblet Squat doubles a single dumbbell | Core `Goblet Squat` has `equipment:['dumbbells']` and no implement count; `supportsLoadBasis` returns true and default basis `each`. `{w:'20',r:'10',c:true,basis:'each'}` gives `400 kg` though one 20 kg dumbbell gives `200 kg`. | `js/exercises/catalog.js` `goblet_squat`; `js/workout/load-basis.js` |
| D4 | Weight convention changes inflate e1RM/PR | Dumbbell Bench Press `20×10 basis:'each'` and `40×10 basis:'total'` both give volume 400, but `estimatedE1rmForSet` returns `26.67` vs `53.33` and `recordKindForSet` treats both as e1RM records; switching convention can create a false PR. `setLoadBasis` has no completed-set guard, so toggling basis on a completed row silently changes historical volume. | `js/strength/e1rm.js`; `js/strength/records.js`; `js/workout/set-mutations.js` `setLoadBasis` |
| D5 | Asymmetric/unilateral sides cannot be represented | One stored `w/r` only; `perSideRepsLabel(9)` shows `4.5 per side` (a fractional rep no side performed). No left/right load, reps, effort or completion fields exist; partial/skipped side cannot be recorded honestly. | `js/workout/load-basis.js`; set shape; templates |
| D6 | Bodyweight exercises require weight / misclassify body weight | Core `Reverse Crunch` is metadata-only `bodyweight:true`, `equipment:['bodyweight']`, but bodyweight capability is a name regex (`isBodyweightExercise` catches pull-up/dip/push-up only). It resolves as weighted, `validateSetEntry` says **Enter the weight.**, and the logger asks for `0 kg`; timed bodyweight rows similarly show weight unless named hold; `applyLoadMode('bodyweight')` stores body mass in `w` and `setVolume` counts it. There are **2,371** metadata-only bodyweight entries (plus 28 core bodyweight-flagged entries) affected by the capability gap. | `js/workout/load-mode.js` `BODYWEIGHT_PATTERN`; `js/workout/set-entry.js`; `js/templates.js`; `js/exercises/opengym-catalogue.js` |
| D7 | Bodyweight volume mixes body mass with external-load tonnage | `applyLoadMode` sets `w=mass` for bodyweight mode; `setVolume` counts that `w × reps`, so non-external load silently enters the same headline metric as weighted lifts. No per-exercise assumption exists for whether a movement lifts full body mass. | `js/workout/load-mode.js`; `js/set-utils.js` |
| D8 | e1RM ignores convention/rep scope and suppresses too broadly/too narrowly | `estimatedE1rmForSet` uses raw `w/r` regardless of `basis`, rep scope, unilateral sides or implement count; `isE1rmExercise` excludes only bodyweight/bands/conditioning. BSS gives `26.67` from raw 20×10; unilateral total reps would overstate if multiplied; no comparability key prevents legacy/v2 or convention mismatches. | `js/strength/e1rm.js`; `js/strength/records.js`; `js/workout/exercise-history.js` |
| D9 | Rest-duration label/persistence/precedence mismatch | Set sheet says **Rest after this set**, while `setSetRest` writes exercise-wide `settings.restOverrides[lift]` and deletes `set.restSec`. `resolveRestDuration` checks plan rest before exercise override, so plan rest 180s + exercise override 90s resolves to **180s**, and choosing **Off** (0) still yields plan rest; row label shows the stored override rather than effective rest. Warm-up/AMRAP and legacy per-set `restSec` also outrank override. | `index.html` `#setSheetRest`; `js/workout/set-mutations.js` `setSetRest`; `js/workout/rest-duration.js`; `js/timers.js` |
| D10 | Set-options sheet is flat and shows irrelevant controls | Production set sheet for BSS (dumbbell) shows **Plate calculator**; `setSheetLoadWrap` is hidden for all non-bodyweight exercises, making Band mode unreachable for a loaded exercise; Failure sits inside the effort scale; no duplicate/insert/tempo/independent sides; no scope labels; effort grid is 10 buttons. Captures: [`set-options-dark-390-top.png`](../../screenshots/workout-logging-calculation/set-options-dark-390-top.png), [`set-options-light-390-top.png`](../../screenshots/workout-logging-calculation/set-options-light-390-top.png). | `index.html`; `js/workout/set-sheet.js`; `js/workout/exercise-options.js` |
| D11 | Set number is not visibly an interactive options button; no gesture hint | Row template renders a plain `S1` button with no chevron/boundary affordance; nothing explains that tapping opens settings or that Delete can be revealed. | `js/templates.js` `set-num-lbl`; CSS |
| D12 | Deletion exists/Undo exists, but swipe reveal and persistence-failure safety are missing | `removeCustomSetRow` uses `applySetRemoval`/`restoreSetRemoval` and shared Undo bar (good foundation), but mutates state then calls `_saveState(true)` without awaiting/rolling back on local write failure; no swipe interaction; set sheet has Remove set alternative. | `js/workout/set-mutations.js`; `js/workout/set-plan.js`; `js/ui/undo-bar.js` |
| D13 | Portability/context drop convention and side data | CSV export has `SetBasis` but no load mode/implements/rep convention/side columns; CSV import parses `side` column in `columnsFor` but ignores it and creates legacy sets; training context copies only `loadMode`/`basis` strings. `setBasis` alone cannot express per-side/implement/rep semantics; imported CSV convention ambiguity needs explicit handling. | `js/portability/csv-export.js`; `js/portability/import-workout-csv.js`; `js/portability/training-context.js` |
| D14 | Catalogue metadata is not enough for the loading model | All **5,555** metadata-only entries have `unilateral:false`; core `Dumbbell Triceps Kickback` is marked bilateral though single-arm; `Renegade Row` is alternating but marked unilateral; `Walking Lunge` core is bodyweight while metadata-only `Dumbbell Walking Lunge` has no unilateral flag; 36 core dumbbell entries default `each` including one-dumbbell goblet/pullover moves. No metadata field exists for implements per rep, default field shape, bodyweight class or weight/rep convention. | `js/exercises/catalog.js`; `js/exercises/opengym-catalogue.js`; `scripts/import-opengym-catalogue.mjs`; [catalogue audit](catalogue-audit.md) |

## Competitor review — behavioural inspiration only

Reviewed 2026-12-15 from public documentation/changelogs and prior audit
material. No proprietary code, screenshots, copy, layout or exercise media is
copied; OpenHybrid's Studio components and wording remain our own.

| Product | Observed behaviour | What to adapt (clean-room) | What not to copy / caution |
| --- | --- | --- | --- |
| **Hevy** | Public docs describe swipe left on a set to reveal red **Delete**, with **Remove Set** also in the menu opened by tapping the set number. Set number menu changes set type; RPE is an optional per-set column when enabled in settings; rest timer is per exercise; pinned/exercise notes; pre-filled previous values. Hevy Trainer documentation states equipment dumbbell weights are per individual dumbbell while two-dumbbell exercises display the combined total. | Swipe-left reveal + explicit Delete, retained set-number options menu, optional effort column, per-exercise rest/notes, contextual discoverability hint. | No documented independent L/R side logging or per-side volume convention; Trainer's per-dumbbell settings vs combined display shows why OpenHybrid must label convention at the field and freeze it on records. Public docs can change; no UI/copy reuse. |
| **openGym** | Changelog/source history: one-sided exercises log weight, reps, RIR/RPE and completion per side, including drop/rest-pause; L/R history reads separately while totals/volume/PRs/progression read combined. Per-dumbbell vs combined weight setting added in v1.4.0; existing entries not rewritten automatically; recent fixes cover partial-side completion/volume/unit conversion, per-side progression, set-arrow comparisons across weight meaning, and keeping planned per-side weights. Pull request #1715/review thread records the danger of recomputing a completed set's bell count from today's classification instead of freezing it. | Independent L/R data model, side-specific effort/completion, explicit per-dumbbell vs combined meaning, partial-side volume, per-side progression/previous values, history snapshot semantics. | Busier double-row interface permanently expands one-sided sets; our default stays one compact paired row with optional expansion. Their historical re-interpretation issue is a direct warning for our `calcVersion`/frozen-snapshot rule. AGPL code not copied; only public behaviour studied. |
| **StrengthLog** | Public help article explains one-sided exercise convention: log one working side's total weight/reps and app doubles volume for comparability; lower-body dumbbell one-sided lifts enter total of both dumbbells, upper-body one-sided lifts enter one dumbbell. | Confirms that different one-sided exercises need different implement-count/convention metadata; provide an explicit preview and editable conventions instead of one universal rule. | Single global convention is too crude for BSS vs one-arm row vs goblet; our model makes each dimension explicit. |
| **Existing OpenHybrid baseline** | Studio header, exercise rail/card, five-column set table, set number sheet, rest dock, undo bar, shape-aware records, effort owner, previous values, plate solver, catalogue. | Preserve and extend these owners/components. | Do not redesign the logger or add a second metric/effort/deletion owner. |

Sources: Hevy public help/feature docs (`how-to-write-sets-and-reps`,
`how-to-calculate-rpe`, `workout-settings`, `how-to-delete-comments-sets-workouts-routines`,
`How Hevy Trainer Settings Work`); openGym public `CHANGELOG.md`, GitLab MRs
`!107`/`!133`, GitHub issue `#474`, PR `#1715`; StrengthLog help
"One-sided Exercises"; local baseline files listed throughout this package.
Exact URLs are recorded in the implementation PR evidence when behaviour is
claimed.

## Current calculation and data-flow map

```mermaid
flowchart TD
  subgraph Entry["Set creation / editing"]
    A["Programme scaffolding<br/>prescribeSetsForLift / verifyWeekStorageSchema"] --> W
    B["buildSetRow display copy<br/>preferredLoadMode / preferredLoadBasis"] --> T
    C["Set mutations<br/>append/remove/type/mode/load/basis/rest/note/RIR"] --> W
    D["Workout tick / quick log / inputs<br/>workout.js"] --> W
    E["Set options + exercise options sheets"] --> C
    F["CSV import<br/>ignores side/basis/loadMode"] --> W
    G["History edit / routines / one-off"] --> W
  end
  W["State: weeks[wk].lifts[day][lift][]<br/>w, r, sec, dist, c, mode, type, loadMode, basis, bw, band, rir/rpe, restSec, isPR...<br/>liftMeta[day][lift].plannedSets"]
  T["Renderer: templates.js / workout.js<br/>row labels, ghosts, perSideRepsLabel, volume header"]
  W --> Calc
  subgraph Calc["Current calculation consumers (fragmented)"]
    S1["set-utils.js<br/>isValidWorkingSet / setVolume (only basis === each doubles)"]
    S2["strength/e1rm.js<br/>estimatedE1rmForSet raw w × r; isE1rmExercise"]
    S3["strength/records.js / set-records.js / pr-index.js<br/>recordKindForSet / bestRecord..."]
    S4["workout/exercise-history.js<br/>bestSet raw w/r"]
    S5["workout.js<br/>header/review/recap volume; previous labels"]
    S6["analytics/*<br/>weekly-aggregate, strength-detail, muscles, intensity-mix, block-review, training-load..."]
    S7["portability/*<br/>CSV export/import, training-context"]
  end
  W --> S1 & S2 & S3 & S4 & S5 & S6 & S7
  S1 --> UI["Cockpit header / review / recap / analytics"]
  S2 --> S3 & UI
  W --> T
  W --> SetPlan["set-plan.js + set-mutations.js<br/>applySetRemoval / restoreSetRemoval / showUndo"]
  SetPlan --> W
  SetPlan --> Undo["ui/undo-bar.js"]
  W --> Rest["rest-duration.js + timers.js<br/>per-set > warm-up > AMRAP > plan > override > tier+RPE"]
  W --> Export["Full JSON backup (whole appState)"]
  C --> Persist["state.js saveStateToLocalStorage<br/>localStorage + Android mirror"]
```

Key ownership observations:

- **Storage**: one `appState`; sets live in `weeks[wk].lifts[day][lift]` with
  legacy fields `w` (canonical kg entered number), `r`, `c`, `mode`, `type`,
  `loadMode`, `basis`, `bw`, `band`, effort `rir`/`rpe`, `failure`,
  `isPR`/`prKind`, `restSec` legacy, note. `liftMeta[day][lift].plannedSets`
  records purposeful session set-count edits and stops scaffolding re-adding a
  removed row; `settings.exercisePrefs` (canonical ID or normalised name key)
  and `settings.restOverrides` (name key) hold remembered exercise preferences;
  `settings.restOverrides` also feeds the timer engine.
- **No canonical calculation owner exists.** Volume, e1RM, record kind, previous
  performance, analytics and portability each interpret fields directly.
  `setVolume` handles only `basis:'each'`; `estimatedE1rmForSet` ignores all
  convention fields; multiple modules call `parseInt(set.r)` / `parseFloat(set.w)`
  directly. This fragmentation is why D1/D3/D4/D5/D6/D8 disagree.
- **Effort** already has one leaf owner (`js/workout/effort.js`, half-step RIR
  0–4+, derived RPE, semantic distinction of unrated failure). The C4 uncommitted
  WIP in the paused worktree reuses this owner and `setPerSetRir`; this milestone
  must converge on one shared effort mutation/picker rather than adding a second
  scale.
- **Bodyweight capability** is currently a name regex in `load-mode.js`, not
  catalogue metadata; `templates.js` and `set-sheet.js` consult that regex. The
  catalogue `bodyweight` flag is used only in e1RM/record suppression. This
  causes D6/D7 across the metadata-only catalogue.
- **Deletion/Undo** already lives in `set-plan.js` + `set-mutations.js` +
  `ui/undo-bar.js`; `applySetRemoval` snapshots exact prior sets/order/liftMeta
  and stamps `plannedSets`; `restoreSetRemoval` restores exactly. `remove-set`
  already exists in `DESTRUCTIVE_ACTIONS` and the click router; set-sheet
  `set-sheet-remove` also calls `removeCustomSetRow`. Swipe-delete must reuse
  this mutation and Undo path; only add gesture shell/lifecycle and transactional
  persistence rollback.
- **Rest**: per-set `restSec` is retained in resolution and preserved for
  legacy/imported sets, but the sheet writes only the exercise override; plan
  rest and set-type rules outrank that override.
- **Portability**: full JSON backup preserves any object fields automatically but
  import validators/sanitizers do not yet validate/merge nested new fields; CSV
  and training context lose convention/side detail (D13).

## Canonical exercise and set architecture

### A. Exercise metadata: explicit load model, no runtime name guessing

Add one canonical pure module, proposed `js/exercises/load-model.js` (or an
exported metadata section on each catalogue entry with this schema), with
validated metadata overrides for every core entry and generated metadata for the
metadata-only catalogue. Runtime calculation and rendering consume **stored
metadata and prefs only**; exercise names, muscle groups and regexes are never
consulted for loading semantics.

```ts
type Laterality = 'bilateral' | 'unilateral' | 'alternating';
type LoadClass = 'external-load' | 'bodyweight-only' | 'weighted-bodyweight' | 'assisted-bodyweight';
type WeightEntry = 'per-implement' | 'combined';
type RepEntry = 'standard' | 'per-side' | 'total';
type SetShape = 'reps' | 'time' | 'distance';

interface ExerciseLoadModel {
  loadClass: LoadClass;
  laterality: Laterality;
  sideStructure: 'paired' | 'single-side'; // paired = both sides in one set row; single-side = one side per set (Side Plank, Suitcase Carry)
  implementsMovedPerRep: number;      // external-load implements moved per full repetition; 1 or 2 for core; 0 for unweighted bodyweight
  weightEntryDefault: WeightEntry;    // meaningful when implementsMovedPerRep > 1; otherwise normalized
  repEntryDefault: RepEntry;          // standard for bilateral; per-side/total for unilateral/alternating
  sideUnit: 'leg' | 'arm' | 'side' | null;
  defaultShape: SetShape;             // explicit reps/time/distance default, e.g. Plank=time, Carry=distance
  optionalAddedResistance: boolean;   // weighted-bodyweight / bodyweight-only where optional "Added resistance" is appropriate
  supportsAssistance: boolean;        // assistance modes meaningful for this movement
  bodyMassAssistance: boolean;        // only where body mass minus assistance is an honest effective load (e.g. Pull-Up/Dip); never external tonnage or assumed for every bodyweight move
  e1rmPolicy: 'per-side-external' | 'external' | 'suppress';
  modelSource: 'core-reviewed' | 'generated-default' | 'reviewed-override' | 'user-pref';
}
```

Rules:

- `loadClass` is independent from `laterality`. BSS is external-load,
  unilateral, 2 implements. One-Arm Dumbbell Row is external-load, unilateral,
  1 implement. Renegade Row is external-load, alternating, 1 implement moved per
  rep. Goblet Squat is external-load, bilateral, 1 implement. Reverse Crunch is
  bodyweight-only, bilateral, 0 external implements. Pull-Up is
  weighted-bodyweight/assisted-bodyweight capable, 0 external implements moved
  per bodyweight rep, with optional added resistance.
- `implementsMovedPerRep` counts external implements actually moved through one
  repetition — not merely held. This distinction drives Renegade Row (1 moved
  while the other supports) versus Dumbbell Bench Press (2 moved together).
- `weightEntryDefault` and `repEntryDefault` are independent. All existing
  `basis` values remain readable for legacy rows; new sets store explicit
  semantics. Single-implement exercises normalize `per-implement` and `combined`
  to the same arithmetic and hide the choice.
- `defaultShape` comes from stored metadata, never an ad-hoc name regex in the
  logger. Core Plank/Side Plank/Hollow Body Hold/Dead Hang default to time;
  carries default to distance; otherwise reps.
- Core catalogue gets explicit reviewed metadata for all 157 entries (key
  affected entries in [catalogue-audit.md](catalogue-audit.md)). The metadata-only
  catalogue gets generated `loadClass`/`defaultShape`/`implementsMovedPerRep`
  defaults from structured catalogue fields and a reviewed override table, with
  provenance (`core-reviewed` / `generated` / `user-pref`). Any ambiguous entry
  defaults conservatively (no external tonnage/e1RM until confirmed) and exposes
  an Edit loading convention affordance; it is never silently assigned an
  arbitrary multiplier at runtime.
- User overrides for any catalogue or custom exercise live in the existing
  exercise preference owner:
  ```ts
  settings.exercisePrefs[exerciseConfigKey(name)].loadModel = {
    laterality?, implementsMovedPerRep?, weightEntry?, repEntry?,
    sideLogging?, sideUnit?, loadClass?, defaultShape?, optionalAddedResistance?
  }
  ```
  This extends the existing ID-keyed/name-keyed preference map and uses the
  existing alias-aware key; unsupported/invalid values are sanitized. Rest
  remains in the existing `settings.restOverrides` owner (with label/precedence
  repair in [set-options-and-swipe.md](set-options-and-swipe.md)); do not fork it.

### B. Set semantic fields and frozen calculation snapshot

Existing stored fields stay readable for legacy records. New/modified sets carry
explicit semantic inputs and, once completed, a frozen calculation snapshot:

```ts
interface Set {
  // existing values (w canonical kg entered value, r, c, mode, sec, dist, type,
  // loadMode, bw, band, failure, rir/rpe, isPR/prKind, note, tr, role...)
  loadModel?: {                         // effective inputs for this set; copied from prefs/metadata at creation
    laterality: Laterality;
    sideStructure: 'paired' | 'single-side';
    implementsMovedPerRep: number;
    weightEntry: WeightEntry;
    repEntry: RepEntry;
    sideLogging: 'paired' | 'independent';
    sideUnit?: 'leg' | 'arm' | 'side';
    loadClass: LoadClass;
    side?: 'left' | 'right';           // for single-side exercises such as Side Plank/Carry
  };
  sides?: {                             // present only when sideLogging === 'independent'
    left?: SideRecord;
    right?: SideRecord;
  };
  calcVersion?: 2;                      // stamped on completion together with a frozen snapshot
  calc?: {                              // immutable semantics snapshot of the completed set
    version: 2;
    ...loadModel;
    // per-side completion/effort live in sides; paired completion in c
  };
  tempo?: string;                       // optional 'ecc-pause-con' e.g. '3-1-1'; rep sets only
}
interface SideRecord {
  w?: string; r?: string; sec?: string; dist?: string;
  c?: boolean;
  rir?: number|null; rpe?: number|null; failure?: boolean; note?: string;
}
```

- **Paired sets** (`sideLogging:'paired'`, no `sides`) keep the existing compact
  fields (`w`, `r`, `c`) plus semantic inputs; `c:true` means both sides of the
  paired movement were completed. No schema duplication, no extra rows.
- **Independent sets** (`sides` present) store actual per-side inputs and
  completion/effort. The top-level paired fields are not treated as a second
  source of truth; the resolver derives summaries. Only one side may be complete
  or both may differ; a missing/incomplete side contributes no work.
- **Completion freeze**: on completion, the validated `loadModel` fields are
  copied into `calc` and `calcVersion:2`. Reading a completed set uses `calc`
  (or legacy resolver if absent), not current catalogue metadata or current
  exercise prefs. Therefore editing prefs/metadata later never changes history.
  Changing a completed set's convention is a deliberate correction flow with
  explicit before/after preview and Undo (not an incidental sheet toggle).
- **Legacy sets** have neither `calc` nor `sides`: the resolver runs the
  documented legacy formula exactly, preserving historical volume/e1RM/PR flags.
  No migration silently stamps v2 onto old rows.

### C. One canonical calculator

Create one pure module, proposed `js/workout/set-calculator.js`, as the single
calculation owner. Existing helpers become thin adapters/re-exports for
compatibility:

```ts
resolveExerciseLoadModel(exerciseName, state) // metadata + prefs, pure
calculateSet(set, exerciseName, context?) -> SetCalculation
```

`SetCalculation` returns plain data including:

- `shape`: reps/time/distance; `completed`: boolean; `partial`: boolean.
- `weightEnteredKg`, `weightEntry`, `implementsMovedPerRep`, `externalLoadKgPerRep`.
- `repsEntered`, `repEntry`, `totalReps`, `perSideReps` (when applicable),
  `sides`: per-side totals/load/volume/effort/completion.
- `externalVolumeKg` (completed external-load work only), separate
  `bodyweightVolumeKg` / `bandVolumeKg` / `assistanceLoadKg` fields; **never adds
  body mass to external-load tonnage**.
- `workingSets` (paired row credit once when complete), `completedSides`
  (0/1/2), `setsPerSide` metadata; muscle-set credit remains a set count,
  separate from tonnage.
- `effort`: canonical shared effort reading (paired shared or per-side),
  `rated` distinct from inferred failure.
- `e1rm`: `{ eligible, value, loadBasis, repsBasis, reason, comparabilityKey }`.
- `previousDisplay` / `targetDisplay` inputs: same weight/rep convention labels.

#### Required arithmetic examples

| Case | Inputs | External load per rep | Total reps | External volume | e1RM (v2) |
| --- | --- | --- | --- | --- | --- |
| BSS (target example) | 2 dumbbells × 20 kg each, 10 reps/leg paired, 3 sets | `20 × 2 = 40 kg` | `10 × 2 = 20`/set | `40 × 20 = 800 kg`/set; `2400 kg` total | `40 × (1 + 10/30) = 53.33 kg` using per-side reps 10 |
| Dumbbell Bench `each` | 20 kg each, 10 reps, 2 implements | 40 kg | 10 | 400 kg | 53.33 kg (same as `total`) |
| Dumbbell Bench `total` | 40 kg total, 10 reps, 2 implements | 40 kg | 10 | 400 kg | 53.33 kg — no false convention PR |
| Goblet Squat | 20 kg one dumbbell, 10 reps | 20 kg | 10 | 200 kg | 26.67 kg |
| One-Arm Row (paired) | 20 kg one dumbbell, 10 reps/arm | 20 kg | 20 | 400 kg | 26.67 kg using per-side reps 10 |
| Barbell BSS | 60 kg bar total, 10 reps/leg | 60 kg | 20 | 1200 kg | 80.00 kg using per-side reps 10 |
| Bodyweight Reverse Crunch | no weight, 12 reps | 0 external | 12 bodyweight reps | 0 external-load kg; 1 working set credit | suppressed |
| Timed Plank | 45 s, bodyweight | 0 | n/a (hold) | 0 | suppressed; hold record 45 s |

Rules for the calculator:

- **Reps**: `standard` and `total` count stored reps once; `per-side` for
  unilateral/alternating multiplies by the two sides for paired total reps;
  independent sides sum actual completed side reps. Odd `total` rep splits are
  never shown as fractional performed reps; independent sides should be used
  when sides differ.
- **External volume**: only completed weighted external-load sets contribute
  external load × total reps. Bodyweight-only, weighted-bodyweight (except
  entered added resistance), assisted, banded have separate/zero external-load
  tonnage; body mass is never auto-added. Bodyweight working sets still count
  for muscle set credits. Hold/carry remain 0 tonnage.
- **e1RM**: for weighted external-load rep sets, normalize to external load per
  rep and per-side reps for unilateral movements; use Epley bounds (1–12 reps)
  and existing epsilon. Suppress for unweighted/assisted bodyweight, banded,
  conditioning, timed/carry, incomplete/partial paired sides, unequal
  independent sides, unknown/ambiguous metadata until confirmed, and rep >12.
  Weighted bodyweight added-load sets may be evaluated only under an explicit
  added-resistance policy and never include body mass; default policy suppresses
  e1RM and uses reps/added-load records until separately specified.
- **Comparability/PRs**: record keys include canonical exercise ID, calculation
  version/cohort (`legacy` vs `v2`), load mode class, laterality/side config and
  implement setup. Weight entry/rep entry conventions normalize to the same key
  and value; legacy sets do not compare against v2 records as false PRs. Hold
  and carry records keep shape-aware units. Stored `isPR`/`prKind` remain record
  identity and are never silently cleared by migration or preference change.
- **Muscle sets vs tonnage**: summary and analytics expose working sets
  separately from external-load tonnage; BSS shows `3 sets · 3/leg` (or
  equivalent), not “6 sets” for muscle credit, while external volume is 2400 kg.
- **All consumers** (header/review/recap, exercise history, previous values,
  e1RM/PR/records, block review, weekly/monthly analytics, muscle load,
  intensity mix, training load, CSV/context/backups) must call the canonical
  calculator/resolver; direct `parseInt(r)`, raw `w/r` e1RM or ad-hoc `setVolume`
  formulas in feature modules are removed/redirected.

### D. Settings and preference ownership

- **Global** (`Settings → Training → Workout` page, new `Workout logging` group
  using existing settings components/registry): `effortTrackingMode`
  (`off`/`rir`/`rpe`, default `rir`), `rateWarmupEffort` (`false`),
  `completeSetOnEffort` (`false`), `compactPairedUnilateral` (`true`). Existing
  keys are preserved and unchanged. Local UI-only hint dismissal state lives
  under `settings.ui.workout.setRowHintDismissed` (presentation only).
- **Remembered exercise preferences** (`settings.exercisePrefs` keyed by
  canonical ID/custom name; existing rest override owner): defaults for new sets
  only — set shape, load mode/default, load model (laterality, implements,
  weight entry, rep entry, side unit, paired/independent default, optional added
  resistance, e1RM/suppression policy where editable), rest default, warm-up
  mode, note, reference link. Scope visibly labelled **Remembered for new sets**.
- **Selected set** (stored on the set only): type, failure, shape, load mode,
  weight/repetition convention override, value, effort, note, tempo, per-set
  actions duplicate/insert above/below/remove, plate calculator when applicable.
- **This session/workout** (never a new preference store): adding, duplicating
  or removing sets changes today's session list and `liftMeta.plannedSets` only;
  programme prescriptions, routines and future weeks are untouched. Seed fresh
  uncompleted rows with compatible entered target/planned values but clear
  completion, actual effort (`rir`/`rpe`), failure, PR status/kind, and side
  completion/effort metadata; do not copy achieved state.
- Any new persisted setting/preference is validated, exported, merged on import
  and covered by migration/round-trip tests. Details and acceptance criteria are
  in [set-options-and-swipe.md](set-options-and-swipe.md) and
  [migration-and-regression.md](migration-and-regression.md).

### E. Bodyweight exercise model (WLC-10)

| Logging class | Examples | Default row fields | Weight validation | Volume/records |
| --- | --- | --- | --- | --- |
| Bodyweight-only (reps) | Reverse Crunch, Bicycle Crunch, Bodyweight Squat, Push-Up, Pull-Up (bodyweight mode), Walking Lunge | `SET | PREV | REPS | [RIR] | DONE` — weight field hidden | Reps/value required; **no weight error** | External tonnage 0; working set + muscle credit; e1RM suppressed; bodyweight/rep baseline records only where existing policy allows (no body mass load) |
| Bodyweight timed | Plank, Side Plank, Hollow Body Hold, Dead Hang (and timed metadata entries) | `SET | PREV | TIME | [RIR] | DONE`; default shape `time` | Time required; no weight | Hold PR seconds; zero external tonnage; set credit |
| Weighted bodyweight / optional added resistance | Pull-Up, Dip, Push-Up, etc. when athlete switches set/exercise to **Added resistance** (Weighted) mode or enables default | Weight column becomes `Added kg` (optional default blank/0 in bodyweight mode); header/summary states `Added resistance` | Blank added load allowed in bodyweight mode; if explicitly in weighted mode, require entered added load; never prefill 0 kg as mandatory | External-load volume = added load × reps only (never body mass); records/progression use added load only if eligible, otherwise reps; e1RM suppressed by default |
| Assisted bodyweight | Assisted Pull-Up/Dip with band/machine; assisted metadata where appropriate | Weight cell replaced by compact read-only assistance mode/band summary; value + optional RIR/tick remain | No weight entry; assistance selection in set options | Body mass only used for effective-load display/assisted calculation when `bodyMassAssistance:true`; never external-load tonnage; e1RM suppressed; `bw`/band metadata preserved |
| External-load | Barbell, dumbbells, kettlebell, cable/machine, plate-loaded, bands-as-resistance, sled/sandbag | Existing `SET | PREV | WEIGHT | VALUE | [RIR] | DONE` | Weight required for weighted class (existing validation) | Canonical external-load calculator; per implement/combined conventions |

Additional rules:

- **Never assume full body mass is lifted.** Only exercises whose metadata
  explicitly sets `bodyMassAssistance` may use body mass for assisted effective
  load, and never for external-load tonnage. Push-Up/Reverse Crunch/Plank never
  get automatic bodyweight tonnage or an e1RM from body mass.
- **Table adaptation**: keep the same row wrapper/grid and alignment; remove
  only the irrelevant Weight cell for bodyweight-only/assisted rows, letting the
  value column take the space. Timed bodyweight rows default to Time; mixed
  exercise cards keep a contextual `VALUE` header. Active header metrics use
  `Working sets` / external load appropriately rather than showing a misleading
  `0 kg Volume` for a bodyweight workout.
- **Previous/targets/ghost**: formatting uses the same field set and convention;
  copy only relevant values; never show `0 kg × 12` for unweighted bodyweight;
  previous fill and progression never require weight for bodyweight-only rows
  and never infer bodyweight tonnage. Progression continues reps-first for
  bodyweight movements and does not consume body mass as a load.
- **Exercise settings**: allow adding resistance via the existing load-mode
  control (`Bodyweight` default, `Added resistance`/Weighted where metadata
  permits, `Assisted`, `Band` where applicable); no new bespoke bodyweight store.
  Custom exercises can choose class directly.
- **History**: existing legacy bodyweight sets retain exact stored values and
  legacy calculation/labels; they are never rewritten or removed. New rows omit
  weight and render only relevant fields; explicit correction flow can review
  legacy rows if the athlete chooses.

## Implementation sequence and version increments

Each slice is a separate PR from current `main`, with its own design/acceptance
evidence, `npm run verify`, affected real-browser checks, and `npm run preflight`
for schema/shared-UI/offline/high-risk slices. Owner approves each exact HEAD
before merge; no tags/releases/signed builds without separate approval. Versions
below are proposed public semver increments (production PWA/Android changes
require bump; docs/tooling-only PR does not).

| PR | Slice | Requirements | Version | Depends on | Main evidence |
| --- | --- | --- | --- | --- | --- |
| 0 | **Consolidated design & tracker** (this package): audits, catalogue audit, mockups, production before screenshots, migration/regression matrix, roadmap/handoff updates | WLC-14 | Docs-only, no public bump | — | This package + production `measurements.json`; no runtime change |
| 1 | **BSS alignment root fix**: remove variable hints from input cells / uniform grid alignment; dynamic header/support line architecture; audit all `.set-per-side` and `.set-backoff-hint` rows; add regression geometry checks | WLC-04 | `0.10.1` PATCH | PR0 | Production before captures; after captures 320/390/412/desktop/200% Light/dark; set-row/active-workout/touch checks |
| 2 | **Swipe Delete + discoverability + first-use hint + removal/Undo hardening**: gesture controller, row shell/red Delete action, set-number button/chevron, dismissible hint, transactional persistence/rollback, exact Undo, next-set/rest/PR recalc, same remove-set owner | WLC-06, WLC-07 | `0.11.0` MINOR | PR1 (row shell/alignment stable), existing set-plan | Unit gesture/mutation/rollback tests; real Chromium synthetic tests; Light/dark, 320/390/412/200%, reduced motion/keyboard/Back; physical Android matrix |
| 3 | **Canonical calculation core + catalogue metadata + historical safety**: `set-calculator`, load model metadata for core 157 + generated metadata-only/override provenance, `calcVersion` snapshots, legacy resolver, e1RM/records/analytics/previous/progression adapter migration, sanitizer/schema plan | WLC-01, WLC-02(model), WLC-11(core), WLC-12 | `0.12.0` MINOR | PR0 design; schema approval; existing C4 WIP untouched | Unit arithmetic/examples, legacy equivalence tests, migration/round-trip tests, consumer regression tests; no historical rewrite |
| 4 | **Bodyweight field model & table adaptation**: load classes, default shapes, weight-hidden rows/validation, optional added resistance via existing settings, assisted/bodyweight distinctions, previous/progression/recap/analytics accurate; catalogue-wide verification | WLC-10, WLC-09(part) | `0.15.0` MINOR | PR3 | Node matrix for bodyweight-only/weighted/assisted/external/timed; real Chromium 320/390/412/200% light/dark; production legacy preservation |
| 5 | **Loading conventions + exercise preferences + paired unilateral logging**: UI labels/headers `kg each`/`kg total`/`Reps/leg`/`Reps/arm`, convention controls, exercise settings refinement, per-exercise/custom prefs, BSS 800/2400 live/recap/history, previous/targets same conventions, convention-change guards | WLC-02(UI), WLC-09 | `0.16.0` MINOR | PR3, PR4 | Unit + browser example matrix; exercise-options browser check; prior/history/PR tests; no history rewrite |
| 6 | **Inline RIR/RPE + Workout logging settings + rest-dock coordination**: table effort column, compact picker, Off/RIR/RPE, warm-up rating, complete-on-rating, shared canonical effort mutation, C4 rest-dock integration/revalidation, settings group/test | WLC-05 | `0.17.0` MINOR | PR3, PR4, current C4 WIP reconcile | Effort unit/browser tests across 320/200%, RIR/RPE switching, auto-completion/rest non-duplication, clear/edit after completion, rest dock |
| 7 | **Independent L/R side logging**: optional per-set/exercise independent sides, expandable side UI without permanent doubling, per-side load/reps/effort/completion, partial/skipped side semantics, per-side previous/targets, progression/PR/e1RM rules, templates/recap/history | WLC-03, WLC-11(sides) | `0.18.0` MINOR | PR5, PR6 | Unit calculator/partial cases; browser L/R expand/edit/complete/reload; import/export round-trip; alignment at 320/390/412/200% |
| 8 | **Set options review + rest clarity + row actions**: regroup sheet with scope labels, hide irrelevant controls, applicable plate calculator, Failure separate, rest remembered/exercise scope + precedence/label fix, duplicate/insert above/below with cleared achieved metadata, tempo, Remove set a11y; updated exercise settings sheet | WLC-08 | `0.19.0` MINOR | PR4, PR5, PR6, PR7 | Component/unit tests; browser set-sheet across capabilities/empty states; keyboard/Back/focus/44px; rest timer precedence tests; duplicate/insert exact sanitation; visual captures |
| 9 | **Portability, backups and external-AI compatibility**: JSON round-trip/sanitize/merge, CSV new columns/side rows/legacy handling, training-context normalized fields, routine/program prescription conventions, schema v20 complete validation, documentation for future Training Plan Portability milestone (structured prescriptions/RIR targets) | WLC-13, WLC-12(complete) | `0.20.0` MINOR | PR3–PR8 | Backup import/merge/replace, CSV export/import round-trip incl legacy files/side rows, training-context tests, schema migration/idempotence/future-schema, version/build/precache gates |

**Dependencies/outstanding risks to resolve before approvals:** C4
(`opencode/c4-rate-set-during-rest`) remains paused uncommitted WIP in the
original worktree; PR6 should reconcile its rest-dock UI/mutation with the shared
effort picker rather than ship two scales. Schema v20 semantics and migration
must be approved with PR3. Physical Android hardware testing (swipe conflicts,
keyboard, Back, rest alerts, safe areas) is a human/device gate tracked in
[set-options-and-swipe.md](set-options-and-swipe.md#physical-android-acceptance).

### Principal-engineer baseline review (2026-12-16)

WLC-06/07 remains **in review**, not delivered: #528 original exact head
`5672a19e` passed Required verification on owner rerun after shard timeouts;
reviewed screen evidence found a plate-hint occlusion at enlarged text. A
local candidate correction and browser regression are retained, but its
render is unverified in the restricted environment. WLC-01/02/11/12 remains
**partial/in review**: #529 original head `d8ce6959` passed CI, but a reproduced
independent-side retention regression requires correction before approval.
WLC-05 remains **outstanding**; existing C4 WIP and its eight passing unit tests
were preserved at the time of this review. The [canonical delivery view](../../IMPROVEMENT_ROADMAP.md#27-workout-logging-and-calculation-accuracy--mandatory-v100-milestone) records the current dependency order.
No WLC completion status or production release is asserted by this review.

### Follow-up verification (16 December 2026)

The #528 candidate was touch-rendered at 320/390/412 in both Studio palettes,
including 200% text. The focused set-row check caught and then verified the
correction for a hidden Delete control widening closed rows. The #529 candidate
now preserves completed side data even when import strips corrupt calculation
metadata, with an explicit validated round-trip and merge regression. Both
were in review at that point. See the [canonical delivery view](../../IMPROVEMENT_ROADMAP.md#27-workout-logging-and-calculation-accuracy--mandatory-v100-milestone) for current status.

### WLC-05 inline effort and Workout logging settings — MERGED (#536, `0.17.0`; historical candidate record, 17 December 2026)

Branch `opencode/wlc-05-inline-effort-clean` targets `0.17.0` (internal build
`bc4dea94568b0`) and stacks on the revised WLC-10 bodyweight candidate
(`a212ca32`, `0.15.0`) so both review corrections are integrated and verified
together. Draft [PR #536](https://github.com/mjb96/openHybrid/pull/536) is
updated from the verified head; exact-head CI is authoritative and
merge/deployment require explicit owner authorization.

- The workout table renders an inline 44×44 RIR/RPE cell between the value
  column and Done while effort tracking is On: unrated `—`, half-step labels
  (`0 … 4+`), RPE labels (`10 … 6`, with `6` = RIR 4+), restrained semantic
  tones and concrete accessible labels. Combined with WLC-10, the cell appears
  consistently on weighted, bodyweight, timed, added-resistance, assisted and
  band-resisted rows and stays aligned in mixed-mode cards (including by
  `Assist 20kg`/`44.1lbs` read-only load cells). `390/412` stay single-line;
  `320` and 200% text use the existing container query to stack without overlap
  or horizontal scroll. Effort Off removes the column.
- Tapping the cell opens one compact managed picker generated from
  `EFFORT_OPTIONS` (`js/workout/effort.js`). Choosing a value saves through the
  canonical idempotent `setSetEffort()` writer (`js/workout/set-mutations.js`;
  `setPerSetRir` remains the legacy toggle adapter), updates the row in place,
  closes and returns focus to the originating cell without focusing an input.
  Clear leaves unrated distinct from RIR 0; Failure stays a separate set flag
  and never invents a rating. Stored imported precision is preserved and
  displayed honestly. The picker removed the redundant instructional note and
  uses compact side-by-side `Failure` / `Clear rating` actions that reflow to a
  3-column scale at large text.
- Persistence hardening: the picker and rest-dock paths revalidate the exact
  workout and source-set identity, lock while saving, and treat save/clear/
  failure as transactional writes through `setSetEffort`, `setPerSetRir` and
  `toggleSetFailure` (awaiting confirmed local persistence, rolling back and
  showing an inline error on failure). A failed save never triggers
  auto-completion or detection of another set; edit/clear/toggle after
  completion is idempotent and never restarts rest. **Final review correction
  (18 December 2026):** after the awaited local write, the picker revalidates
  the captured workout/session and exact row before syncing or firing the saved
  callback, and automatic completion rechecks that captured session/row
  immediately before ticking, so a session change, row replacement or reorder
  during a pending save suppresses completion and leaves the new/other row
  untouched. `setSetEffort`/`_setAt` and the picker share the same active-workout
  day resolution (an active one-off `sessionDay` wins over the selected
  programme day), with regression coverage in
  [`tests/wlc05_effort_target_identity.test.js`](../../../tests/wlc05_effort_target_identity.test.js).
- Set options combines the WLC-10 metadata-filtered load modes, assisted/band
  fields and plate hiding with a secondary `Effort` summary (`Not rated`,
  `RIR 2`, `RPE 8`) and `Edit effort` button over the same picker, plus a
  separate `Failure` flag. It shows stored ratings and can clear them even when
  the global column is Off. Rest-dock rating reuses the same stored `rir`/`rpe`
  fields, shows `Reps left in set N`/RIR in RIR mode and `Effort for set N`/RPE
  in RPE mode, reports `RPE 8` in RPE mode, and hides its action when effort
  tracking is Off.
- Settings → Training → Workout gains a `Workout logging` group at the top of
  the page with `effortTrackingMode` (Off/RIR/RPE, default RIR),
  `rateWarmupEffort` (default Off) and `completeSetOnEffort` (default Off).
  Settings persist through the existing registry/store, reset/Undo and backup
  import/sanitize/merge; legacy backups with missing keys use registry defaults
  and invalid imported values are repaired with a report. Schema v20 is
  unchanged and no migration, new dependency or server was added.
- Warm-up rows hide the effort cell (keeping the grid slot) while
  `Rate warm-up sets` is Off; stored historical warm-up ratings remain in state
  and History. `Complete set when rating effort` is Off by default; when On,
  choosing a rating on a valid incomplete working set (excluding warm-ups and
  already completed sets) runs the existing validated tick/rest owner once.
  Invalid/blank rows save the rating, show the inline entry error and do not
  complete. Editing a completed rating, clearing or toggling Failure never
  re-completes or restarts rest.
- Scope boundaries: independent L/R side effort (WLC-03) has no side UI on this
  branch; paired rows use one shared effort cell and existing `sides` data is
  untouched. Full set-options reorganisation (WLC-08) and catalogue/exercise
  preference UI (WLC-09) remain separate slices. The shared set-row/set-sheet
  CSS is now integrated with WLC-10's metadata/load-cell model.
- Focused coverage lives in
  [`tests/wlc05_inline_effort.test.js`](../../../tests/wlc05_inline_effort.test.js),
  [`tests/wlc05_effort_target_identity.test.js`](../../../tests/wlc05_effort_target_identity.test.js),
  [`scripts/wlc05-effort-browser-check.mjs`](../../../scripts/wlc05-effort-browser-check.mjs)
  and updated sections of `scripts/set-row-browser-check.mjs` /
  `scripts/rest-rating-browser-check.mjs`. The browser check covers combined
  RIR and RPE on bodyweight, timed, assisted, band-resisted and mixed-mode rows
  in kg/lbs plus the combined set-options sheet; inspected captures are in the
  [WLC-05 gallery](../../screenshots/wlc-05-inline-effort/README.md).
- Evidence: `npm run verify` passed typecheck, `0.17.0` version mirrors,
  build-id/precache checks, workflow/theme guards, **3,837 Node tests** and
  smoke. The combined `wlc05-effort-browser-check` and `set-row-browser-check`
  passed, covering the WLC-10/WLC-05 matrices together; focused `rest-rating`,
  `rest-timer`, `core-ergonomics`, `lg2-keyboard`, `touch-target`,
  `ux-active-workout`, `settings-interaction`, `settings-components`,
  `tap-audit`, `c1-performed-identity` and `contrast-audit` checks passed.
  Full local `npm run preflight` passed **74/74 required browser checks in 686.9 s (concurrency 3, no retries; `set-row` 166.7 s, `wlc05-effort` 66.0 s)**.
  Exact-head CI is authoritative.
- Not run: physical Android keyboard, system Back, rating/rest notification and
  device acceptance remain **NOT RUN** (human/device gate).

### WLC-10 bodyweight entry — MERGED (#535, `0.15.0`; historical candidate record, 17 December 2026)

Branch `opencode/wlc-10-bodyweight-clean` from `main` `53f6d2c2` targets
`0.15.0` (internal build `bfbde9b2d0861`). Draft
[PR #535](https://github.com/mjb96/openHybrid/pull/535) is published from the
verified head; exact-head CI is authoritative for the PR head, and merge and
deployment require explicit owner authorization.

- Metadata load classification drives the field plan. Reverse Crunch accepts
  reps alone and Plank accepts duration alone; both omit the Weight field and
  validate/complete without a weight. Timed bodyweight defaults come from
  metadata. Added-resistance (Weighted) and external-load rows keep an editable
  Weight / Added load field; mixed cards keep the load column aligned with a
  read-only Bodyweight/Assist cell.
- **Review correction:** band role is metadata-driven (`bandRoleForModel`:
  `supportsAssistance` is required to assist), never assumed because a movement
  is bodyweight. Push-Up, Reverse Crunch, Plank and similar non-assist
  movements treat a band as **resistance** (`loadMode:'banded'`, editable band
  load, `Band` column/sheet label, zero external tonnage, band volume separate);
  only Pull-Up/Chin-Up/Dip/curated assisted entries treat a band as assistance.
  Supported load modes come from `supportedLoadModesForModel` plus the effective
  athlete load model and filter set options, exercise defaults, row creation,
  routines, previous values and calculation snapshots consistently. The plate
  calculator is hidden unless the set is a weighted barbell set.
- Machine- and band-assisted catalogue entries use curated
  `assisted-bodyweight` metadata. An assisted row shows a read-only `Assist`
  cell (measured assistance or band tier); assistance is recorded separately as
  canonical `assistKg` plus the optional `band` tier, validated on backup
  import, preserved in routines, and never counted as added resistance,
  external tonnage or e1RM. Generic Assisted mode never invents a band, Band
  mode exposes Light/Medium/Heavy (or configured weight) tiers, and weighted
  pull-ups/dips/reverse crunches retain optional added load. Assistance,
  band-resistance and effort displays are verified in both kg and lbs.
- Newly completed bodyweight/assisted/banded sets clear hidden body-mass `w`
  values, stamp canonical v2 calculation snapshots, and contribute only actual
  external load to volume (added resistance counts only its entered added load;
  bands contribute separate band volume only). Previous values copy compatible
  band tiers/loads and assistance without inventing body mass; routines and
  snapshots use the same metadata rules. History list/detail/breakdown, recap
  summary and Share use load-aware formatting without body mass, `0 kg` or
  `0 total reps`; the previous-workout summary shows duration/distance/assist
  where applicable. Legacy completed rows and routine prescriptions are not
  rewritten; legacy calculation compatibility remains intact. Schema v20 is
  unchanged.
- Focused regression coverage lives in
  [`tests/wlc10_bodyweight_entry.test.js`](../../../tests/wlc10_bodyweight_entry.test.js)
  and the WLC-10 section of
  [`scripts/set-row-browser-check.mjs`](../../../scripts/set-row-browser-check.mjs).
  The browser check exercises Reverse Crunch, Plank, added-resistance Pull-Up,
  generic-assisted Dip, band-resisted Push-Up and Band Assisted Dip in real
  Chromium, verifies metadata-filtered set options, plate hiding, draft
  reload/recovery, kg/lbs assistance conversion, History
  list/detail/breakdown, mixed-mode card geometry and 200% text reflow in Light
  and Studio dark.
- Evidence: `npm run verify` passed typecheck, `0.15.0` version mirrors,
  build-id/precache checks, workflow/theme guards, **3,820 Node tests** and
  smoke. Full local `npm run preflight` passed **73/73 required browser checks
  in 762.9 s** (concurrency 3, one unrelated `recovery-performance` timeout
  retry passed); the expanded `set-row` check passed in 167.3 s. Refreshed
  captures at 320/390, 200% text, Light and Studio dark were inspected and
  recorded in the
  [WLC-10 screenshot gallery](../../screenshots/wlc-10-bodyweight/README.md).
  `git diff --check` passed. No schema migration, new dependency or server was
  added.
- Not run: physical Android keyboard/device checks remain **NOT RUN**
  (human/device gate); see the
  [physical acceptance checklist](set-options-and-swipe.md#9-physical-android-acceptance-requirements).
