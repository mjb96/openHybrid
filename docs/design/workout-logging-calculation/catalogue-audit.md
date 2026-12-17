# Catalogue audit — exercise logging fields and loading metadata

*Companion to the [Workout Logging and Calculation Accuracy milestone](README.md).
Base `ec33bbcf`, reviewed 2026-12-15. Status: PROPOSED metadata changes; no
catalogue source is modified by this design package.*

## Summary

| Fact | Current base |
| --- | --- |
| Catalogue entries | **157 reviewed core + 5,555 metadata-only = 5,712** |
| Core entries flagged `unilateral:true` | **22** |
| Metadata-only entries flagged `unilateral:true` | **0** of 5,555 |
| Core entries where current `supportsLoadBasis()` is true (equipment includes dumbbells, no barbell) | **36** |
| Core entries flagged `bodyweight:true` | **28** (23 also list `equipment:'bodyweight'`; Pull-Up bar exercises carry `bodyweight:true` separately) |
| Metadata-only entries with `equipment:['bodyweight']` or `bodyweight:true` | **2,371** (name pattern `reverse crunch` etc. are present but runtime bodyweight capability does not use this flag) |
| Metadata-only entries with `unilateral:true` | **0** (all are false, including obvious one-arm/single-leg/split-squat/lunge/step-up names) |
| Current load fields on a set | `basis: 'each' | 'total' | 'per-side'` only; no implements-per-rep, rep convention, laterality/side structure, bodyweight class, default shape flag, or frozen calculation version |
| Current default shapes derived by runtime regex | `movement:'carry'` → distance; hold-name regex (`plank|hold|hang|...`) → time; else reps (`js/workout/set-shape.js`) |

**Runtime rule for the implementation:** never infer loading semantics from
names, muscles or equipment at runtime. Store explicit reviewed/generated
metadata with provenance and read it through the canonical loader; user prefs
override metadata for new/uncompleted sets; completed sets keep their frozen
snapshot.

## Proposed loading model fields

See [README — canonical architecture](README.md#canonical-exercise-and-set-architecture).
Fields proposed for every entry:

- `loadClass`: `external-load` | `bodyweight-only` | `weighted-bodyweight` |
  `assisted-bodyweight`
- `laterality`: `bilateral` | `unilateral` | `alternating`
- `sideStructure`: `paired` | `single-side` (determines default row shape:
  paired both sides in one row vs one side per set, e.g. Side Plank/Suitcase
  Carry)
- `implementsMovedPerRep`: integer (`0` for unweighted bodyweight; `1` for
  single dumbbell/barbell/stack/band; `2` for a pair moved together)
- `weightEntryDefault`: `per-implement` | `combined` (meaningful only when
  implements > 1)
- `repEntryDefault`: `standard` | `per-side` | `total`
- `sideUnit`: `leg` | `arm` | `side` | `null`
- `defaultShape`: `reps` | `time` | `distance`
- `optionalAddedResistance`: boolean (bodyweight movements where added load is
  appropriate; exposes optional weight only via settings, never required by
  default)
- `supportsAssistance`: boolean; `bodyMassAssistance`: boolean (true only where
  body mass genuinely is the movement load, e.g. pull-up/dip; never true merely
  because an entry is labelled bodyweight; never used for external-load tonnage)
- `e1rmPolicy`: `per-side-external` | `external` | `suppress` (assessment by
  movement class; suppressed for bodyweight-only, assisted, banded,
  conditioning, holds/carries and ambiguous/unequal-side records)

## Core unilateral entries (22) — proposed metadata

All 22 are listed; current `unilateral:true` is not enough to determine side
structure, implement count or rep convention.

| Core entry | Equipment | Proposed laterality / sideStructure | Implements moved/rep | Weight entry default | Reps default / sideUnit | Shape default | Class / notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kettlebell Press | kettlebells | unilateral / paired | 1 | combined (single unit) | per-side / arm | reps | external-load; 1 KB = entered weight per rep; 10/arm → 20 total reps |
| One-Arm Dumbbell Row | dumbbells | unilateral / paired | 1 | per-implement (one dumbbell) | per-side / arm | reps | external-load; paired row logs 10/arm; external load 20/rep, volume 20×20=400 |
| Renegade Row | dumbbells | **alternating** / paired | **1 moved/rep** (other supports) | per-implement | per-side / arm | reps | external-load; two dumbbells held but one rowed per rep; editable for simultaneous variant |
| Kettlebell Row | kettlebells | unilateral / paired | 1 | combined | per-side / arm | reps | external-load; sideUnit arm |
| Landmine Row | barbell | unilateral / paired | 1 (loaded end/bar) | combined | per-side / side (arm) | reps | external-load; one-sided landmine load; weight entry is load on bar end; editable |
| Concentration Curl | dumbbells | unilateral / paired | 1 | per-implement | per-side / arm | reps | external-load; single dumbbell |
| Bulgarian Split Squat | dumbbells+bench | unilateral / paired | **2** | **per-implement (`kg each`)** | **per-side / leg (`Reps/leg`)** | reps | external-load; required 20×2=40/rep, 10/leg=20 reps, 800/set, 2400 for 3; never + body mass |
| Barbell Bulgarian Split Squat | barbell+bench | unilateral / paired | 1 (barbell total) | combined | per-side / leg | reps | external-load; bar load × 10/leg ×2 reps; e.g. 60×10/leg = 1200/set |
| Reverse Lunge | dumbbells | unilateral / paired | 2 | per-implement (`kg each`) | per-side / leg | reps | external-load; two dumbbells; editable to 1 if one held |
| Barbell Reverse Lunge | barbell | unilateral / paired | 1 | combined | per-side / leg | reps | external-load; barbell total |
| Walking Lunge | bodyweight | **alternating** / paired | 0 | normalized | per-side / leg | reps | bodyweight-only; no weight field; optional added resistance (vest) via settings; editable to 1/2 dumbbells for loaded variant |
| Step-Up | dumbbells+bench | unilateral / paired | 2 | per-implement | per-side / leg | reps | external-load; editable implement count |
| Barbell Step-Up | barbell+bench | unilateral / paired | 1 | combined | per-side / leg | reps | external-load |
| Single-Leg Romanian Deadlift | dumbbells | unilateral / paired | **1** default (athlete can set 2) | per-implement | per-side / leg | reps | external-load; default one dumbbell in opposite hand; explicit override for two |
| Single-Leg Calf Raise | bodyweight | unilateral / paired | 0 | normalized | per-side / leg | reps | bodyweight-only; no weight field; optional added resistance where appropriate |
| Single-Leg Dumbbell Calf Raise | dumbbells | unilateral / paired | 1 | per-implement | per-side / leg | reps | external-load; one dumbbell |
| Side Plank | bodyweight | unilateral / **single-side** | 0 | normalized | standard / side | **time** | bodyweight-only timed hold; default 30–60s; side selection; no body mass tonnage; hold record |
| Bird Dog | bodyweight | alternating / paired | 0 | normalized | per-side / side | reps | bodyweight-only; no weight; optional added resistance |
| Pallof Press | bands | unilateral / single-side | 1 band/stack | combined | per-side / side | reps | banded load (resistance band), no body-mass assumption; e1RM suppressed; editable independent per side |
| Suitcase Carry | dumbbells | unilateral / **single-side** | 1 | per-implement | per-side / side | **distance** | external-load carry; volume 0 under existing hold/carry rule? See note; carry record metres; no e1RM; optional independent sides supported if user pairs |
| Turkish Get-Up | kettlebells | unilateral / single-side | 1 | combined | per-side / side | reps | external-load; one kettlebell; optional same-side/independent; e1RM per-side-external only if metadata/body accepted (review) |
| Sandbag Lunge | sandbag | alternating / paired | 1 | combined | per-side / leg | reps | `volumeEligible:false` conditioning entry; no e1RM; external load recorded but conditioning excluded from strength e1RM; editable |

### Current basis-capable dumbbell core entries (36) — proposed metadata

All entries where current `supportsLoadBasis` returns true. Entries already in
the unilateral table repeat the proposed model so this table is a complete
list of the 36 current dumbbell/basis-eligible core entries.

| Core entry | Current default | Proposed laterality | Implements moved/rep | Weight entry default | Reps default / sideUnit | Proposed change / note |
| --- | --- | --- | --- | --- | --- | --- |
| Dumbbell Bench Press | each | bilateral | 2 | per-implement (`kg each`) | standard | Correct: 20 each×2 = 40/rep; total 40 same. |
| Incline Dumbbell Press | each | bilateral | 2 | per-implement | standard | Correct pairwise 2. |
| Dumbbell Floor Press | each | bilateral | 2 | per-implement | standard | Correct. |
| Dumbbell Fly | each | bilateral | 2 | per-implement | standard | Correct. |
| Dumbbell Shoulder Press | each | bilateral | 2 | per-implement | standard | Correct. |
| Arnold Press | each | bilateral | 2 | per-implement | standard | Correct. |
| Dumbbell Lateral Raise | each | bilateral | 2 | per-implement | standard | Correct. |
| Front Raise | each | bilateral | 2 | per-implement | standard | Correct if two dumbbells; allowed 1 via prefs. |
| Skull Crusher | each | bilateral | 2 | per-implement | standard | Dumbbell variant two dumbbells; EZ-bar skull crusher is separate 1 implement. |
| Overhead Triceps Extension | each | bilateral | **1** | combined (single) | standard | **Fix:** dumbbell held with both hands; 20×10 = 200 not 400. |
| Dumbbell Triceps Kickback | each | **alternating/unilateral** | **1** | per-implement | **per-side / arm** | **Fix metadata:** single-arm kickback default; support bilateral variant override. |
| One-Arm Dumbbell Row | per-side | unilateral | 1 | per-implement | per-side / arm | Pair holder; default paired compact row. |
| Chest-Supported Dumbbell Row | each | bilateral | 2 | per-implement | standard | Correct. |
| Renegade Row | per-side | alternating | **1** | per-implement | per-side / arm | **Fix moved implements** (one rowed at a time). |
| Dumbbell Pullover | each | bilateral | **1** | combined (single) | standard | **Fix:** one dumbbell held with both hands. |
| Rear-Delt Fly | each | bilateral | 2 | per-implement | standard | Correct. |
| Dumbbell Shrug | each | bilateral | 2 | per-implement | standard | Correct. |
| Dumbbell Curl | each | bilateral | 2 | per-implement | standard | Correct. |
| Hammer Curl | each | bilateral | 2 | per-implement | standard | Correct. |
| Incline Dumbbell Curl | each | bilateral | 2 | per-implement | standard | Correct. |
| Concentration Curl | per-side | unilateral | 1 | per-implement | per-side / arm | Correct single implement; paired row 10/arm volume 400 at 20kg. |
| Dumbbell Front Squat | each | bilateral | 2 | per-implement | standard | Two dumbbells at shoulders. |
| Goblet Squat | each | bilateral | **1** | combined (single) | standard | **Fix D3:** one dumbbell/goblet; 20×10 = 200. |
| Dumbbell Sumo Squat | each | bilateral | **1** | combined (single) | standard | **Fix:** one dumbbell held vertically; 20×10 = 200. |
| Bulgarian Split Squat | per-side | unilateral | 2 | per-implement | per-side / leg | **Fix D1/D2:** required 800/set, 2400/3 sets. |
| Reverse Lunge | per-side | unilateral | 2 | per-implement | per-side / leg | Fix per-side math. |
| Step-Up | per-side | unilateral | 2 | per-implement | per-side / leg | Fix per-side math. |
| Dumbbell Romanian Deadlift | each | bilateral | 2 | per-implement | standard | Correct. |
| Single-Leg Romanian Deadlift | per-side | unilateral | 1 (editable 2) | per-implement | per-side / leg | Fix per-side math; prefer explicit 1 default. |
| Dumbbell Hip Thrust | each | bilateral | **1** | combined (single) | standard | **Fix:** one dumbbell across hips; 20×10 = 200. |
| Dumbbell Lying Leg Curl | each | bilateral | **1** | combined (single) | standard | **Fix:** one dumbbell held between feet. |
| Standing Calf Raise | each | bilateral | 2 | per-implement | standard | If one dumbbell used, athlete edits implement count. |
| Single-Leg Dumbbell Calf Raise | per-side | unilateral | 1 | per-implement | per-side / leg | Fix per-side math. |
| Seated Calf Raise | each | bilateral | **1** default | combined (single) | standard | **Review:** dumbbell placed on knee; editable to 2 if two placed. |
| Farmer Carry | each | bilateral | 2 | per-implement | standard / side | Two dumbbells one each hand; shape distance; no e1RM; carry record metres. |
| Suitcase Carry | per-side | unilateral / single-side | 1 | per-implement | per-side / side | One dumbbell; shape distance; carry record; no e1RM. |

### Other current core entries with non-dumbbell multi-implement / special cases

These are outside the 36 basis-capable dumbbell check because equipment is
kettlebell/band/bodyweight/barbell/etc., but need explicit metadata too:

| Entry group | Examples | Proposed metadata / field rule |
| --- | --- | --- |
| Kettlebell moves | Kettlebell Press/Row/Turkish Get-Up/Swing/Clean/Snatch/Windmill | One implement (1 KB) moved; `weightEntry:'combined'`; Press/Row/Get-Up unilateral per-side; Swing/Clean/Snatch/Windmill review laterality (often bilateral or alternating; explicit editable metadata); external-load reps; no pair doubling. |
| Cable / machine | Cable Row, Lat Pulldown, Leg Press, Leg Extension, Leg Curl, Machine Chest Fly, Cable Fly, Cable Curl, Triceps Pushdown, Cable Crunch, Face Pull | External-load, 1 implement/stack, bilateral/standard; no weight-entry convention control; existing weight required. |
| Band exercises | Band Triceps Pushdown, Band Row, Band Curl, Band Lateral Raise, Band Face Pull, Band Pull-Apart, Band Leg Curl, Band Kneeling Crunch, Pallof Press | `loadClass` external/banded effective load from band weight; no body mass subtraction unless `bodyMassAssistance:true`; e1RM suppressed; side semantics for Pallof. |
| Barbell / EZ bar | All barbell/EZ lifts; Barbell BSS/Reverse Lunge/Step-Up, Landmine Row | External-load, 1 implement total bar (or listed one-end landmine), combined/standard; unilateral leg/arm use per-side reps; no dumbbell pair UI. |
| Bodyweight & pull-up bar | 28 core flagged entries below | Explicit load class/default shape; see bodyweight table. |

## Core bodyweight entries — proposed classes and defaults (28)

| Core entry | Equipment | Proposed loadClass | Default shape | Optional added resistance / assistance | Body-mass assumption | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Push-Up, Feet-Elevated Push-Up, Diamond Push-Up, Pike Push-Up | bodyweight (+bench) | bodyweight-only (optional added) | reps | optional added resistance; a band resists (no assistance metadata) | **No full-body-mass load** | No required weight; never add body mass to tonnage or e1RM; reps-only default. |
| Pull-Up, Chin-Up, Dip | pullupBar/bodyweight | weighted-bodyweight (weighted/assisted capable) | reps | optional added resistance; assistance supported | **Full body mass only when explicitly in assisted mode with bodyMassAssistance true** | Default bodyweight mode hides weight and requires reps only; Weighted mode becomes added-load; assisted mode uses band/machine assistance; body mass never external-load tonnage; e1RM suppressed by default. |
| Bench Dip | bodyweight+bench | bodyweight-only (optional added) | reps | optional added resistance; a band resists (no assistance metadata) | No | Triceps dip variant; no full-body-mass tonnage. |
| Inverted Row | bodyweight | bodyweight-only (optional added) | reps | optional added resistance | No | Partial/angle-dependent body mass; never infer. |
| Dead Hang | pullupBar | bodyweight-only | **time** | optional added resistance unlikely/flag false | No | Timed hold by metadata, not name regex; hold record seconds; no body mass tonnage. |
| Bodyweight Squat, Walking Lunge | bodyweight | bodyweight-only | reps | optional added resistance (weight vest) | No | Walking Lunge alternating/per-side leg; no weight field; muscle set credit. |
| Hip Hinge, Glute Bridge, Back Extension | bodyweight | bodyweight-only | reps | optional added resistance | No | Reps default; no full-body-mass calculation. |
| Nordic Curl | bodyweight | bodyweight-only | reps | optional assistance/resistance? flag review; no body mass tonnage | No | Minimal weight field default; setup assistance via notes/settings if needed. |
| Single-Leg Calf Raise | bodyweight | bodyweight-only | reps | optional added resistance | No | Per-side leg; paired row default. |
| Plank, Hollow Body Hold | bodyweight | bodyweight-only | **time** | optional added resistance where appropriate (e.g. weighted plank) | No | Timed default metadata; hold record seconds; no weight field default. |
| Side Plank | bodyweight | bodyweight-only | **time** | optional added resistance where appropriate | No | Unilateral single-side timed; side selector. |
| Dead Bug, Bicycle Crunch, Ab Wheel Rollout | bodyweight | bodyweight-only | reps | optional added resistance | No | Reps only; no weight error/0 kg. |
| Bird Dog | bodyweight | bodyweight-only | reps | optional added resistance | No | Unilateral/alternating; side-aware; no weight default. |
| Hanging Leg Raise, Hanging Knee Raise, Lying Leg Raise | pullupBar/bodyweight | bodyweight-only | reps | optional added resistance | No | Reps only; no hanging body-mass load. |
| Burpee Broad Jump | bodyweight | bodyweight-only | reps | no weight | No | Conditioning; volumeEligible false already; suppress e1RM. |

### Metadata-only catalogue — generated defaults + overrides

- **5,555** metadata-only entries all currently have `unilateral:false`; **2,371**
  are bodyweight-equipment/bodyweight-flagged; many obvious unilateral moves
  (e.g. `Dumbbell Bulgarian Split Squat` absent, `Dumbbell Walking Lunge`,
  `Dumbbell Split Squat`, `Dumbbell Rear Lunge`, `Dumbbell Goblet Squat`,
  `Dumbbell Goblet Split Squat`, `Cable One Arm Lat Pulldown`, `Cable One Arm
  Inner Biceps Curl`, `Single Leg Step Up`) have no correct metadata. A name
  heuristic matched **1,147** metadata-only entries across bodyweight (444),
  dumbbells (218), cables (105), bands (86), kettlebells (76), etc. — names are
  not a safe runtime source of truth.
- **Plan:** extend the catalogue import/generation pipeline with a reviewed
  structured metadata source and explicit override table (checked into the repo)
  for:
  1. load class (bodyweight knockouts vs weighted/assisted capable vs external);
  2. default shape (`reps`/`time`/`distance`) using explicit structured tags and
     curated hold/carry lists; move hold-name regex out of runtime;
  3. laterality / sideStructure / implementsMovedPerRep / weightEntry /
     repEntry / sideUnit;
  4. e1RM policy / optional added resistance / bodyMassAssistance.
  Each generated entry carries `modelSource: 'generated-default'` or
  `'reviewed-override'`; core carries `'core-reviewed'`. Ambiguous entries
  default to conservative `implementsMovedPerRep`/bodyweight handling with no
  automatic external tonnage/e1RM until the athlete confirms or edits the
  exercise's loading model in its settings sheet.
- **Custom exercises:** saved with explicit load model defaults chosen in the
  custom exercise creation/settings UI (defaults: reps, external-load,
  bilateral, 1 implement, standard reps; athlete can mark bodyweight-only/timed,
  unilateral/alternating, paired/single-side, added resistance, etc.).
  Custom prefs are keyed by existing normalised-name preference key and are
  merged/exported/imported with validation.
- **Runtime:** never parse exercise names/muscle groups for loading semantics;
  all UI/calculation reads explicit metadata/prefs and completed snapshots.
  Static tests pin provenance completeness and prevent new catalogue entries
  without a model or explicit fallback classification.

## Existing legacy compatibility map

| Existing field/value | Legacy interpretation (never silently rewritten) | New-set interpretation |
| --- | --- | --- |
| `basis:'each'` | current volume ×2; e1RM raw w | maps to `weightEntry:'per-implement'`, `implementsMovedPerRep` from frozen snapshot/model |
| `basis:'total'` | current volume ×1; e1RM raw w | maps to `weightEntry:'combined'`; external load normalized |
| `basis:'per-side'` | current volume ×1; `perSideRepsLabel` halves total; e1RM raw w | legacy row remains legacy semantics; new unilateral uses explicit `repEntry:'per-side'` + multiplies total reps ×2 and per-side reps for estimate; explicit correction flow only |
| missing `basis` | legacy total/one count | legacy resolver; new sets stamp explicit loadModel snapshot |
| bodyweight `bw:true` / `w=mass` | current `setVolume` counts `w×r`; `resolvedLoadMode` bodyweight | legacy history preserved as legacy; new bodyweight-only omits w and external tonnage = 0 (bodyweight mode not stored as fake weight) |
| `restSec` on set | per-set explicit rest wins currently | preserve legacy per-set rest; sheet shows legacy row and Use exercise rest; new rest remembered at exercise owner only |
| `isPR`, `prKind`, `exerciseStats` | preserved record identity | never altered by migrations/prefs; v2 PRs use v2 comparability cohort; no false cross-convention PRs |

## Catalogue acceptance checklist (for PR2/PR3/PR4 evidence)

1. All 157 core entries have non-null complete `loadClass`, `laterality`,
   `sideStructure`, `implementsMovedPerRep`, `weightEntryDefault`,
   `repEntryDefault`, `sideUnit` (where applicable), `defaultShape`,
   `optionalAddedResistance`, `supportsAssistance`, `bodyMassAssistance`,
   `e1rmPolicy`, and `modelSource:'core-reviewed'`; no runtime name regex is
   used for these decisions.
2. BSS produces 800/2400 example; Goblet 20×10 = 200; Dumbbell Bench each/total
   equal volume and e1RM; Reverse Crunch default reps-only with no weight
   required; Plank default time; Pull-Up/Dip default bodyweight reps-only with
   optional added/assisted modes; body mass never in external tonnage.
3. All 5,555 metadata-only entries have complete generated metadata or an
   explicit conservative fallback with editable prefs; no entry returns
   null/unknown arithmetic silently; generation tests/ratchets pin counts
   (including 2,371 bodyweight entries and 5,555 total; do not change catalogue
   total without owner decision).
4. Custom exercise creation + edit + reload + export/import/merge preserve
   chosen loading model and shape; alias/canonical keys share prefs where the
   existing `exerciseConfigKey` resolves them.
5. Every affected catalogue entry has a calculation expectation in unit tests
   (volume, external load, reps, e1RM/eligibility, working sets, default shape,
   table field plan).
