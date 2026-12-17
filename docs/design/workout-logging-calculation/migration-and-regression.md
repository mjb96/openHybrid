# Historical compatibility, migration, portability and regression matrix

*Companion to the [Workout Logging and Calculation Accuracy milestone](README.md).
Status: PROPOSED; migration/schema details require owner approval with the
implementation PR that introduces them.*

## 1. Non-negotiable historical contract

1. **Never silently reinterpret completed sets.** Existing sets without new
   semantic metadata (`loadModel`/`calc`) keep their current stored values and
   are read through a `legacy` calculation branch that reproduces today's
   arithmetic exactly: volume (`basis === 'each'` doubles, otherwise once),
   raw `w/r` e1RM, current shape detection/defaults for stored rows, current
   `perSideRepsLabel` display, current stored `isPR`/`prKind`, existing rest
   precedence for legacy per-set `restSec`.
2. **Preference and metadata changes affect new/uncompleted rows only.**
   Changing a global logging setting, exercise preference, catalogue metadata
   or template never changes completed sets, stored records/PR flags, stored
   effort, stored weights/reps/volume conventions or identity.
3. **New completed sets freeze meaning.** On completion, the validated
   convention inputs are copied into a versioned immutable snapshot
   (`calcVersion:2`, `calc:{...}`/side snapshot). Future metadata/pref/code
   updates choose the matching versioned calculator; they do not re-derive old
   meaning from current catalogue/preferences. This directly addresses the
   openGym historical-classification failure observed in PR #1715.
4. **No automatic history rewrite.** Migration does not backfill or recompute
   old weeks/sets. Old backups with schema v19 or earlier migrate to the current
   schema without losing data and without stamping v2 onto old records. Legacy
   rows remain readable everywhere.
5. **Explicit correction only where appropriate.** A deliberate correction flow
   can update a chosen legacy/completed record or exercise convention only with
   a clear preview of old vs new meaning/values, confirmation, validated
   persistence and Undo where the edited surface supports Undo; it must name
   the exact record, preserve an export/backup path, and never happen through
   an incidental toggle/preference.
6. **Record identity preserved.** `isPR`/`prKind` and legacy rescued stats stay
   intact; no false PRs when conventions differ or calculation versions change;
   explicit correction may clear/recompute flags only after confirming the
   exact records affected.
7. **Persistence truth.** Any destructive/edit change (delete, duplicate,
   insert, correction) attempts the validated local save; failure restores the
   original in-memory data/UI and reports failure honestly. No false success or
   lost original set/draft.

## 2. Schema migration plan

### Proposed schema v20 (additive; details confirmed in PR3 before merge)

Current `CURRENT_SCHEMA_VERSION = 19`. New storage is additive/optional:

- Set fields: optional `loadModel`, `calcVersion`, `calc`, `sides`, `tempo`.
- Exercise preferences: optional nested `settings.exercisePrefs[key].loadModel`.
- Global settings: optional keys `effortTrackingMode`, `rateWarmupEffort`,
  `completeSetOnEffort`, `compactPairedUnilateral` (registry defaults apply if
  absent; migration may seed validated defaults or leave absent with read
  defaults; one choice documented in PR).
- Presentation state: `settings.ui.workout.setRowHintDismissed` (crash-safe
  optional UI preference; default false).

Migration step v19→v20:

1. Clone/snapshot candidate; keep pre-migration backup snapshot via existing
   `snapshotBeforeMigration`/`migrateState` transaction.
2. Validate/preserve existing `weeks`/`lifts`/sets byte-for-byte semantics; no
   set objects are rewritten or stamped with new fields. No removed/empty
   fields; no bodyweight/effort/PR changes.
3. Validate/normalize only new optional shapes if present (e.g., imported
   future-ish state): reject/sanitize invalid `loadClass`, `laterality`,
   `weightEntry`, `repEntry`, `sideUnit`, finite bounded `implementsMovedPerRep`,
   `calcVersion` known, `sides` only left/right records with bounded fields,
   `tempo` bounded format; never throw away a valid set because one optional new
   field is malformed—strip/repair invalid optional field with documented
   sanitizer/drop report on import; migration itself preserves legacy records.
4. Seed/validate new global settings defaults if the implementation chooses
   persisted defaults; existing settings preserved exactly.
5. Validate step via `validateStep` (settings object shape, known settings
   values, no malformed state); failure leaves last-good v19 state recoverable.
6. Idempotence: migrating current state again is a no-op; older schemas chain
   through v19→v20 as usual; future schema >20 refused as today.

**Backward compatibility:** full JSON export at v20 includes new fields; older
app builds reading v20 backup may ignore optional fields (full-state object
reader) but cannot understand new convention semantics; release/backup docs
should note one-way upgrade for complete restore; merge/replace validation
continues to reject newer-than-supported schema when appropriate while preserving
legacy imports. CSV export/import gets an explicit version/column contract
(§4). Completed legacy sets remain legacy forever until explicit correction.

**Rollback:** no destructive rewrite means no data rollback needed for old
sets; schema snapshot/recovery gate existing path remains. If a new PR is
reverted, state containing optional fields still loads in prior app (ignored
extra fields; legacy rows readable), though new independent-side sets would not
be interpretable by an older build—document and validate at import/restore;
never silently flatten them into wrong numbers.

### Calculation core implementation

The schema v20 step advances the version through the existing pre-migration
backup and validated transaction. It leaves the stored workout keys, values
and PR flags intact. The JSON validator checks the optional calculation tags
on imported records and reports invalid fields in the existing import result.
A version 2 snapshot stores the effective load mode alongside its loading
conventions. The staged bodyweight and loading convention UI will capture
these choices when logging a new set. The current logger continues to store
legacy rows while its field labels express legacy meaning.

Independent-side histories require protection before the side editor ships:
merge, activation archiving and prescription reconciliation preserve a valid
performed side even if the parent set is incomplete, without counting it as
a full working set. Foreign performed weeks stay archived.

The calculation core and record cohort are covered in
`tests/set_calculator.test.js`, including arithmetic, legacy compatibility,
repeatable migration, malformed fields and JSON replace/merge. This slice
prepares the model and storage contract for the approved sequence. The
correction flow, side editor and CSV/training context round trips have their own
acceptance gates later in the sequence.

A synthetic migration through Chromium showed 2,600 kg in the cockpit,
with three 800 kg versioned sets and the original 200 kg legacy set. Reload
preserved the total, recorded convention, legacy PR flag and pre-migration
backup. The rendered
[Studio dark 390px](../../screenshots/workout-logging-calculation/after-pr3/mixed-volume-dark-390.png)
and [Light 320px at 200% text](../../screenshots/workout-logging-calculation/after-pr3/mixed-volume-light-320-200.png)
captures were inspected. The same checks passed at 412px in Studio dark.

## 3. Legacy → v2 example expectations

| Record | Stored legacy fields | Legacy result (unchanged) | New v2 row equivalent | v2 result |
| --- | --- | --- | --- | --- |
| Legacy BSS row | `w:'20', r:'10', basis:'per-side', c:true` | volume `200`; display `5 per side`; e1RM `26.67`; old PR identity preserved | `w:'20', r:'10', repEntry:'per-side', weightEntry:'per-implement', implements:2, laterality:'unilateral', calcVersion:2` | external load `40/rep`; total reps `20`; volume `800`; per-side reps `10`; e1RM `53.33` (new v2 cohort baseline, no false comparison with legacy row) |
| Legacy Goblet Squat | `w:'20', r:'10', basis:'each'` | volume `400` | metadata implements `1`, weightEntry combined/per-implement single | volume `200` |
| Legacy Dumbbell Bench each vs total | `20 each` vs `40 total` | volume 400 both; e1RM 26.67 vs 53.33; potential false PR | normalized external load 40 for both | volume 400 both; e1RM 53.33 both; same comparability key |
| Legacy bodyweight `bw:true, w:'82.3', r:'10'` | body mass stored in `w` | legacy volume includes 82.3×10; stored records/PR preserved | New bodyweight-only row no `w`, external volume 0, muscle set credit 1 | 0 external tonnage; bodyweight set counted separately; e1RM suppressed |
| Legacy per-set restSec 90 with plan 180 | explicit set rest wins | 90s | sheet shows legacy `This set only: 1:30`, action Use exercise rest | clearing returns to exercise override/plan precedence |

The explicit correction flow may offer converting legacy rows to v2 meaning
with preview: e.g., “This legacy Bulgarian Split Squat row is stored as total
reps and counted once. Convert to per-leg convention (10 reps/leg → 20 total
reps, 800 kg)? This changes this record's volume/e1RM and may affect records.”
Confirmation updates only selected record, records calcVersion 2 snapshot,
recalculates derived stats/PR badges and offers Undo where surface permits. The
flow is not automatic and never runs on import/migration.

## 4. Portability and eventual Training Plan Portability compatibility

The deferred
[18.7 Training Plan Portability and External AI Interoperability](../../IMPROVEMENT_ROADMAP.md#187-training-plan-portability-and-external-ai-interoperability--deferred-high-priority-after-v7)
and this milestone must share structural vocabulary; this milestone does not
implement that deferred milestone's full UI/file formats, but must not block it.

| Store/format | Current gap | Required change/acceptance |
| --- | --- | --- |
| Full JSON backup/export/import/restore | Whole state preserved, but validators/merge/sanitize new nested fields need tests; optional fields semantics need validation | New fields/sides/calc/prefs survive Replace, Merge, restore, roundtrip; invalid/unsupported nested fields bounded/sanitized with visible report; no silent data loss; legacy schema v19 imports preserve old records; merge prefs entries by key with current rules and no historical rewrite; Android mirror/full restore unchanged. |
| CSV training export | Columns lack `LoadMode`, convention fields, side/side data, tempo, calc version; `SetBasis` alone ambiguous | Add additive columns (names/version documented and tested; existing columns retained/order compatible). Include `LoadMode`, `LoadClass`/`LoadModel` or explicit fields (`ImplementsMoved`, `WeightEntry`, `RepEntry`, `Laterality`, `SideStructure`, `Side`, `SideReps`, `Tempo`, `CalcVersion`); canonical weight kg; exact side rows or per-side columns grouped unambiguously; avoid derived duplicates or document them read-only; output legacy/explicit markers. |
| CSV import (own + OpenGym/Strong/Hevy shape) | Parses `side` but ignores it; drops `SetBasis`/loadMode; creates legacy sets; no convention UI/prompt | Parse side column and merge into independent sides/paired rows without double counting; when external file convention is ambiguous, show explicit import convention choice/preview/assumption rather than guessing body mass/pair meaning; preserve legacy/import provenance (`calcVersion` / source) so imported history doesn't mint false PRs against v2 or vice versa; idempotent re-import; tests for own roundtrip + external sample CSVs. |
| Training context (`openhybrid-training-context` v1) | Copies raw `basis`/`loadMode` strings; lacks normalized calc facts and bodyweight class; external coach could misread `20 kg each` vs `40 total` | Add normalized fields per completed set: `calculationVersion`, load class/conventions snapshot, `externalLoadPerKg`/`externalLoadPerRep`, `totalReps`/`perSideReps`, `externalVolumeKg`, bodyweight/assisted classification without body mass leakage, effort/rir; keep privacy filtering (no notes/names/routes); schema/version bump of context format if needed documented/tests; align with future plan export reader expectations. |
| Routines/templates (`js/routines/model.js`) | Preserve only old basis/loadMode etc; no loadModel/side/tempo conventions | Reusable routines preserve load-model fields/side logging preference/rest; copying completed sets still clears achieved effort/PR/completion as existing rule; imported routines validate new fields; one-off/routine start seeds new rows with correct conventions. |
| Program/plan prescriptions (future portability) | Prescriptions in app support sets/reps/weight/rest/mode/basis/loadMode/band/bw; not full conventions/RIR targets; plan JSON v1 drops unknown fields | Extend existing pure prescription model additively (load model fields, side structure, optional prescribed RIR/RPE targets distinct from actual effort). Program editor, routine save, one-off seeding, JSON export/import, validation report/preview, examples/schema docs in deferred milestone consume same enum/validation; no parallel schema. Prescribed target RIR must never be stored as actual `rir`/`rpe` or auto-fill effort/PR; actual effort remains only on logged sets. |
| Portability tests | Existing import/csv/context tests cover old fields only | Add roundtrip/fixture tests: each new field/side/calc snapshot through JSON merge/replace/previous backup, CSV export→import, training context, routine/program save/load; schema enums match owning code; legacy fixture files import unchanged; privacy scan on context. |

## 5. Regression matrix

This matrix is mandatory across the program of PRs; each row is automated where
possible plus screenshots/device where named. `L/D` = Light and Studio dark;
`Android*` = physical device gate unless noted.

### 5.1 Loading and calculation

| Case | Expected | Coverage |
| --- | --- | --- |
| Bilateral barbell | 60×5 = 300 external; e1RM 70; standard reps; weight required | Unit calculator, PR/volume tests, browser row/header |
| Bilateral dumbbells per-implement (`20 each × 10`, 2 implements) | external 40/rep, total reps 10, volume 400; e1RM 53.33 | Unit, convention switch, browser display |
| Bilateral dumbbells combined (`40 total × 10`, 2) | identical external/volume/e1RM/comparability to each | Unit, false-PR test |
| Goblet/single dumbbell (`20 × 10`, 1 implement) | volume 200; weight-entry control hidden | Unit, browser options |
| Unilateral BSS paired (`20 each × 10/leg`, 3 sets) | 40/rep, 20 reps/set, 800/set, 2400 total, 3 sets · 3/leg; e1RM 53.33 per-side reps | Unit example, header/review/recap/history/analytics/export consistency |
| Barbell BSS (`60 total × 10/leg`) | 60/rep, 20 reps, 1200/set; e1RM 80 | Unit, browser |
| One-arm row paired (`20 × 10/arm`) | 20/rep, 20 reps, 400/set; per-side e1RM 26.67 | Unit, browser |
| Alternating exercise (`Renegade Row`, walking lunge) | implements moved 1/0; laterality alternating; per-side/total override clear; no double count | Unit, prefs |
| Unilateral total-reps entry (`10 total` odd) | no fractional performed reps; e1RM suppressed/flag; volume exact | Unit, picker/browser |
| Weight convention switching | each/total same volume/e1RM/record key; no false PR; completed set convention edit requires confirmation; prefs never rewrite | Unit, browser, historical fixture |
| `kg`/`lbs` display units | canonical kg stored; converted display only; labels each/total localize; volume/e1RM match after roundtrip | Unit weight-unit + browser |
| e1RM eligibility/suppression | eligible (reps 1–12 weighted external; per-side unilateral); suppressed bodyweight/assisted/bands/conditioning/holds/carries/partial sides/ambiguous metadata | Unit matrix per exercise class |
| Muscle set counts vs external tonnage | working sets/paired side sets/muscle credits separate from external kg; bodyweight sets count sets not kg; holds/carries sets not tonnage | Unit analytics + recap/browser |
| Incomplete/partial independent side | only completed side load/reps/effort/volume counts; no unperformed progression/PR; muscle credit rule defined/consistent | Unit + browser + history |
| Warm-up/drop/AMRAP/failure | warm-up excluded working volume/e1RM; special types not PR unless rules; failure unrated inference distinct; drops counted as working per existing policy | Unit + browser |
| PR/record comparability | same normalized setup/conventions/version compare; legacy vs v2 no false PR; first-ever baseline; epsilon/ties preserved; holds/carries shape-aware | Unit `records/e1rm/pr-index/exercise-history` + browser |
| Progression/previous targets | same convention labels/calculations; bodyweight reps-only progression no weight required; added resistance only when present; partial sides not progressed | Unit regression + browser |

### 5.2 Bodyweight and catalogue fields

| Case | Expected | Coverage |
| --- | --- | --- |
| Reverse Crunch (metadata bodyweight-only, reps) | reps-only row; weight column absent; blank weight completes with reps; no `0 kg`/error; external volume 0; set credit | Unit validation/templates; Chromium L/D 320/390/412/200%; Android keyboard |
| Timed bodyweight Plank/Side Plank/Hollow Hold/Dead Hang | default duration field from metadata; no weight required; hold record seconds; no external tonnage/e1RM | Unit + browser |
| Push-Up/Diamond/Feet-Elevated/Pike | reps-only default; body mass never used/added; optional added resistance via set/exercise settings if enabled; no full-body-mass assumption | Unit + browser settings flow |
| Pull-Up/Chin-Up/Dip bodyweight mode | reps-only, no mandatory weight/body mass prompt; band assistance records assistance safely without external tonnage/e1RM; weighted mode optional added load via settings | Unit load-mode/validation/browser; Android |
| Band-resisted bodyweight movement (e.g. Push-Up) | resolves `banded` from metadata, records the band load separately from body mass, exposes no Assisted/assistance control, freezes banded v2 snapshot with zero external tonnage | Unit load-mode/calculator/browser |
| Optional added resistance | enabling per set/exercise reveals optional `Added kg`; blank allowed; value enters external added-load volume only (never body mass); disabling restores reps-only | Unit + browser + reload/export |
| Timed/added resistance mix | shape and field plan per set; mixed card header `Value`; looking up previous/target omits irrelevant fields; Enter/tab skips hidden fields | Browser keyboard/accessibility |
| Core/metadata-only metadata completeness | all 157 core explicit reviewed; 5,555 metadata-only generated/overridden; 2,371 bodyweight classified; custom editable; no runtime name regex for these decisions | Catalogue/static unit tests + ratchets |
| Legacy bodyweight history | old `w` mass/0 records render/read with legacy calculation preserved; no rewrite; explicit correction only | Migration/roundtrip + browser history |

### 5.3 Unilateral independent sides

| Case | Expected | Coverage |
| --- | --- | --- |
| Default paired unilateral | one row; summary/labels correct; per-set expand control optional; no permanent double rows | Unit + browser 320/390/412/200% |
| Asymmetric reps/loads | L/R explicit values/volumes; total reps/volume sum completed sides; previous/target labels side-aware | Unit + browser independent screen |
| Per-side effort | L/R ratings stored separately; unrated per side distinct; clear/edit; paired shared rating unaffected | Unit + browser/rest dock |
| Incomplete/skipped side | partial row indicator; only completed side counts; no PR/progression from missing side; finish review honest | Unit + browser + history/recap |
| Independent side conversion | paired→independent explicit; completed paired set not silently reinterpreted; cancellation/no writes | Unit + browser confirm/cancel |
| Reload/export/import independent data | exact sides/effort/completion survive reload, JSON backup/merge/replace, CSV roundtrip, training context; no double count | Migration/portability tests + Chromium |
| Delete independent set + Undo | removes whole paired set; Undo restores exact sides/order; rest/next context update | Unit + browser swipe/options |
| Swipe/gestures on independent expanded row | Delete action targets whole set; side inputs still editable; no layout overflow | Browser + Android* |

### 5.4 Effort / RIR / RPE / logging settings

| Case | Expected | Coverage |
| --- | --- | --- |
| Unrated vs RIR 0 | unrated shows `—`/null, RIR 0 shows `0` danger subtle with numeric aria; clearing returns unrated; failure-only remains unrated inferred | Unit `effort_scale` extension + browser |
| Half steps + 4+ | 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4+ all selectable/stored/displayed/accessible; 4+ means ≥4 | Unit + browser picker at 320/200% |
| RIR/RPE switch | display/entry mode changes; canonical state preserved; stored ratings never lost; RPE 10…6 maps accurately; imported precision handled | Unit + browser settings + reload |
| Off | column/rest rating hidden; stored ratings preserved in history/options; switching back restores display | Unit + browser |
| Warm-up rating Off/On | default off hides warmup cell; On allows; stored warmup ratings remain in history | Unit + browser |
| Complete-on-rating Off default | rating never changes completion; tick only completes; rest unchanged | Unit + browser |
| Complete-on-rating On | valid incomplete set rating completes once via existing validation and starts rest once; invalid/blank reps or weight shows error/no completion; editing completed rating never restarts rest; independent side only completes performed valid side; no duplicate completion | Unit mutation + browser with timers/clock |
| Effort after completion | add/change/clear on completed sets; persists reload; PR/volume unaffected; rest/dock shared state updates | Unit + browser |
| Rest-dock rating (C4 coordination) | same stored `rir`/`rpe`; exact set identity/revalidation; editing/deleting source safe; picker shared; no duplicate scale owner | Unit + browser rest-timer; reconcile paused WIP |
| Per-side effort independent | separate L/R ratings, picker title names side, clear one side only | Unit + browser |

**WLC-05 review note (17 December 2026):** the paired-row inline cell/picker,
Off/RIR/RPE modes, warm-up and complete-on-rating settings, Set-options summary
and shared rest-dock state are implemented in the `0.17.0` review candidate
(see the [WLC ledger](README.md#wlc-05-inline-effort-and-workout-logging-settings--review-candidate-17-december-2026)).
Per-side effort waits for WLC-03 independent sides; `compactPairedUnilateral`
is not added by this slice because independent-side UI does not exist yet.
Schema v20 receives no new columns: the three settings are additive keys with
registry defaults and backup sanitize/merge coverage.

### 5.5 Swipe delete, discoverability, row options, alignments

| Case | Expected | Coverage |
| --- | --- | --- |
| Swipe left reveal | smooth translate to 86px; Delete icon/text visible; no auto-delete at any distance | Unit gesture controller + Chromium mouse/touch; Android* |
| Explicit Delete + Undo | Delete tap removes via same mutation; Undo bar appears; Undo restores exact original set/order/meta/PR/RIR/sides after reload; no regeneration | Browser + unit persistence/rollback; Android* |
| Persistence failure on delete | local save failure leaves original set/row present in memory/UI, shows inline failure, no false success/Undo; retry works when storage recovers | Unit fault injection + Chromium storage failure flow |
| Swipe conflicts | vertical scroll/diagonal/tap inputs/checkbox/number field/RIR/tick all preserved; swipe right/tap elsewhere/sheet/Back dismiss; one row open; reduced motion | Browser geometry/scroll/touch + Android*; [gesture matrix](set-options-and-swipe.md#42-gesture-conflict-matrix-to-be-implemented-as-real-browser--device-checks) |
| Scope all set kinds | prescribed, manually added, completed, incomplete, warm-up, drop, AMRAP, independent sides all removable/restorable | Unit + browser |
| Set number affordance/discoverability | compact button/chevron; still opens options; tick remains stronger; 44px target; first-use hint copy/dismiss persists; no overflow 320/200% | Browser 320/390/412/200% L/D + keyboard |
| BSS alignment fix | all inputs/checkbox/set/effort/tick align at 320/390/412/desktop/200% L/D; `.set-per-side` and `.set-backoff-hint` removed from input cells; no exercise-specific CSS; actual before/after screenshots inspected | Screenshot capture + geometry browser checks; existing set-row/active-workout tests |
| Set options contextual controls | irrelevant controls hidden (plate calc on dumbbell/bodyweight; shape/load/weight-entry/rep/sides as applicable); Failure separate; note/tempo/duplicate/insert/remove work; changes scoped correctly; program untouched | Component/browser tests across capabilities |
| Duplicate/insert metadata sanitation | new set uncompleted; copies compatible draft inputs/conventions only; clears `c`, `rir`, `rpe`, `failure`, `isPR`, `prKind`, side completion/effort; session plan count updated; program/routine untouched | Unit mutation + browser + reload/export |
| Rest audit | label/sheet say exercise remembered; effective rest matches timer; Off=0 works despite plan rest; warm-up/AMRAP/legacy per-set precedence pinned; ± remembered; Undo/removal rest behavior preserved | Unit `rest-duration`/mutations + rest-timer browser |
| Templates/admin reset focus | modal focus trap/Escape/Back/return; no hidden Delete tabbable; toast/undo live regions; 44px; light/dark; reduced motion | modal-accessibility/touch-target/ergonomics/contrast |
| Offline/interrupted workout | swipe delete/undo/settings/pref changes persist through offline reload; draft/focus/scroll survive; failed saves recover | Chromium offline/reload + storage failure |

### 5.6 Historical, migration, portability and shell gates

| Case | Expected | Coverage |
| --- | --- | --- |
| Schema migration v19→v20 | snapshot/validation/idempotence/future-schema refusal; no week/set rewrite; backup recovery; legacy rows byte-equivalent semantics | Migration tests, recovery gate |
| Legacy backup import/merge/replace | v19 sample backups import with data intact; new optional fields sanitized/merged; no false schema stamping; invalid nested fields bounded/reported | `import_validate/merge/roundtrip` tests + browser backup flow |
| JSON export/import/restore roundtrip | new set model/sides/calc/tempo/prefs/settings/UI hint survive replace/merge/previous backup; legacy records unchanged | Unit roundtrip + Chromium |
| CSV export/import | old CSV columns/compat preserved; new convention/side/tempo/calc columns roundtrip; external CSV `side` handled explicitly; ambiguous convention previewed; no fake PR/double count | Unit CSV + browser if UI changes |
| Training context | normalized calc/load class/effort included; privacy exclusions intact; version bump validated; tests | Unit + static privacy test |
| Routines/planned portability | routine/save/repeat/plan editor/JSON preserve conventions; prescribed RIR target distinct from actual; tests in deferred portability alignment | Unit routines/program tests |
| Existing gates | `npm run verify` (typecheck, version/build-id/precache/guards, all Node tests, smoke), affected `browser:verify` checks, `npm run preflight` on schema/shared UI/offline/Android-risk slices; contrast/theme/touch/ergonomics/modal/settings checks as affected; version bump/precache/build-id regenerated for production changes | Per PR evidence; exact-head CI authoritative |

## 6. Outstanding verification and device gates

Even when all automated PRs pass:

- Physical Android acceptance items in
  [set-options-and-swipe.md §9](set-options-and-swipe.md#9-physical-android-acceptance-requirements)
  remain **NOT RUN** until executed on hardware and recorded with device/OS/build.
- Existing G5 rest alert/reminder, APK1 navigation/safe area, Health Connect,
  GPS, mirror/force-stop and package update gates remain outstanding where not
  freshly tested; no PR claims device success from CI.
- The deferred Training Plan Portability milestone remains authorised only after
  this milestone's structured fields/schema are stable; this milestone records
  compatibility and roundtrip requirements but does not implement that
  milestone's full external AI/file UX.
- The paused C4 WIP in the original worktree (`opencode/c4-rate-set-during-rest`)
  must be reconciled by the effort/settings PR (or kept preserved if owner
  prefers its approach) rather than merged/duplicated blindly.
