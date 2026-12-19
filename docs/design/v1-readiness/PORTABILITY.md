# Portability and external interoperability review

*Baseline `d58d3463` (`0.21.0`). Scope: deferred WLC-13 and roadmap §18.7
([Training Plan Portability and External AI Interoperability](../../IMPROVEMENT_ROADMAP.md#187-training-plan-portability-and-external-ai-interoperability--deferred-high-priority-after-v7)),
reviewed from current source and tests only. No runtime changes. This is a
review of existing capability and gaps, not authorisation to implement §18.7.*

## Executive summary

OpenHybrid already has **robust full-data JSON backup/merge** (with streams,
validation, recovery and custom titles) plus **three lightweight portability
surfaces**: deterministic training CSV export with clean-room CSV import for
OpenGym/Strong/Hevy-shaped files, privacy-filtered training-context JSON, and
programme JSON v1 + openGym plan import + GPT-friendly Markdown review export.
Full backups preserve the WLC schema fields, sides and calculation snapshots
(verified in data-integrity round-trip and tests). However, **the portable
surfaces lag the richer workout model** (conventions, independent sides,
configured load modes, some notes/drafts), programme/routine JSON exchange is
not yet a complete safe round-trip with previews/duplicates/schemas, and
**backup self-restore breaks at 500 FIT streams** (`119.46 MB` exported vs
`60 MB` import limit) — a `v1.0.0` P0 blocker covered in
[FINDINGS.md](FINDINGS.md).

## Capability status

| Surface | Existing implementation | Preserved | Gaps / risk | Status |
| --- | --- | --- | --- | --- |
| Full JSON backup / restore / merge (envelope v4, schema v21) | `js/portability/auto-backup.js`, `export-service.js`, `js/state/import-export.js`, `import-validate.js`, `import-merge.js`, `activity-stream-portability.js`, `route-portability.js` | State, weeks/activations, history, custom titles, activity recordings, IndexedDB activity streams (with affirmative coverage), routes, photos metadata, settings, profile/Sex, routines/programs, calculation snapshots and WLC fields (config, sides, load modes/basis/assist/band), custom exercises; pre-import snapshot, corrupt protection, future-envelope refusal, cancel no-write, Merge preserving recipient identity/weeks. Synthetic round-trip carried a 356-sample stream + title. | **P0:** export has no size-aware streaming/splitting/exclusion; 10y+500FIT backup 125,258,142 B (119.46 MB) is refused by own 60 MB restore limit. 10y+500FIT state 4.77M chars near localStorage quota. Unencrypted by design (documented; photos separate ZIP). No public streaming restore / partial stream selection UI. Does not change normal daily portability of templates. | **Core DONE, large-data P0 open** |
| Workout-history CSV export | `js/portability/csv-export.js` | Deterministic RFC 4180 CSV with CRLF and formula-injection guard; columns: `WeekKey, ActivationId, ProgramId, Day, Date, Exercise, Set, WeightKg, Reps, Completed, SetMode, HoldSec, CarryDist, SetType, RIR, SetNote, SetBasis, Failed, RunSessionId, RunDist, RunTime, RunRPE, AvgHR, MaxHR, ElevGain, Calories, BodyWeightKg, GymRPE, Notes`. Includes archived activations, holds/carries, set types, RIR, note, basis, failure, runs, workout notes; canonical kg header; separate bodyweight & measurements CSV exports. | Missing `loadMode` (each/per-implement vs combined), laterality/rep-entry convention (`reps/leg`, `per-side`), independent `sides.left/right` data, `tempo`, `setupId`, `calc` snapshot/version, `assistKg`/band tier, `targetRir` fields; SetBasis alone cannot reconstruct each/total/per-side semantics. Export is flat display-ish canonical weight; explicit CSV side handling is not implemented. | **PARTIAL (WLC-13)** |
| Workout CSV import (external/clean-room) | `js/portability/import-workout-csv.js` (+ `import-body-csv.js`, `import-measurements-csv.js`) | Clean-room reader for OpenGym/Strong/Hevy-shaped one-row-per-set CSV; UTF-8/UTF-16 BOM, comma/semicolon/tab; limits 20 MB/50,000 rows; date/time/exercise/workout/notes; kg/lb conversion; warm-up/drop/failure set types; holds/carries; RIR/RPE; cardio rows archived as runs; external alias map; idempotent archive keys (skipped existing). | `side` column is parsed in `columnsFor` but **never applied** (no L/R sides); `SetBasis` not mapped; `SetNote` header (`setnote`) does not match aliases (`note`/`set_note`/`exercise_notes`); `loadMode`/rep convention/`tempo` dropped; imported weights/rir become legacy sets with no convention snapshot; flat rows lose supersets/session notes beyond first row; CSR cannot restore full state (documented as not a backup). Export→import round-trip is therefore lossy for rich sets. | **PARTIAL (WLC-13)** |
| Training-context JSON v1 | `js/portability/training-context.js` | Compact privacy-filtered export for an external coach/AI: goals/settings, active plan week (current week target resolved via `liftTarget` incl. sets/reps/weight/restSec/targetRirMin/Max/mode/progressionStyle), last 8 weeks/24 sessions with sets: weight, reps, seconds, metres, `loadMode`, `basis`, `band`, `bodyweight`, `failure`, `rir` or `rpe`; excludes name, notes, exercise notes/links, routes, photos, health records, body tape/body-fat, account ids. | No independent sides (`sides`), no laterality/rep convention enum, no calculation snapshot/version or setupId, only `loadMode`/`basis` strings; active plan is current week only (not full schedule/supersessions/custom rule text); no schema version negotiation docs/AI prompt/examples beyond header. | **PARTIAL / usable developer export** |
| Programme JSON v1 (`openhybrid-plan`) | `js/programs/program-json.js`, export/import actions on Plans | Exports/imports one programme as small human-readable JSON; carries name, totalWeeks, tagline/description/category/difficulty/equipment/goals, seven days (title/badge/color/desc/runs/lifts, lift order), per-lift `prescriptions` (sets, reps, restSec, starting weight kg, `targetRirMin`/`targetRirMax` normalized from effort target), `weeklyVolModifiers`, `progressionStyle`, `progressionModel`, dossier; imported plan becomes fresh editable custom programme (never overwrites catalogue/shared); v1 backwards-compatible additive fields; bounds clamp. | **Silent normalization:** parse clamps sets/reps/rest/weight and drops orphan targets/invalid fields without a preview or adjustment report; no duplicate fingerprint/warning; no versioned public JSON Schema, worked examples or AI prompts; does not preserve structured loading conventions/bodyweight-assist-band metadata/set shape/supersets/circuits/full week schedule/per-exercise overrides/admin-authored notes beyond limited dossier; no JSON import preview sheet/cancel guarantees beyond toast. | **PARTIAL / usable v1** |
| Individual routine JSON | Routine model/store exists (`js/routines/model.js`, `store.js`, `isValidRoutine` import validation); full backups carry routines/folders. | Routines remain session templates, not programme weeks; backup round-trip preserves routine names/templates. | No individual routine JSON file export/import path, schema, preview, duplicate check or examples. | **OUTSTANDING (§18.7)** |
| GPT-friendly programme text export | `js/programs/program-export.js` | Deterministic Markdown review with `PROGRAM_REVIEW_HEADER`; resolves equipment/lift targets through canonical owners; no history/health/account data. | Text prompt only; no machine-returnable schema/validation; kept intentionally as complementary to structured JSON sharing. | **DONE** |
| openGym plan import | `js/programs/opengym-plan.js`, `js/exercises/opengym-catalogue.js` | Reads `{opengym_plan:1, week, routines, customEx}`; maps weekday routines to custom programme days/prescriptions (sets/reps/weight/rest, warmup%, progression text, repsMin/Max, side flag, dbLoad metadata, unit conversion); reports unknown ids/unsupported cardio/time/distance; existing catalogue notices cover openGym metadata (AGPL) and ExerciseDB metadata (MIT). | No export of openGym format (not required unless owner wants); some richer fields (`side`, `dbLoad`, warmup rows, progression?) are carried in parsed output but need verification of how much creation persists in prescription sidecar; deferred plan portability review should confirm no silent drop. | **DONE import path; verify persistence in future slice** |
| External AI interoperability | Markdown review + training-context export + programme JSON (manual copy/file exchange only). | No accounts/network/runtime AI; user chooses when to export/share; privacy-filtered context. | No public JSON Schemas, downloadable examples or ready-to-copy prompts for ChatGPT/Claude/“any capable assistant”; no preview/adjustment report for returned JSON; no MCP/server/API by design (Liftin’ has MCP/AI app connectors; out of OpenHybrid scope unless owner changes non-goals). | **DEFERRED / partial** |

*WLC-13 note:* full-state JSON backup/merge preserves WLC fields/sides/calc
snapshots/prefs (confirmed by `data-integrity` and repository tests), but CSV
and training-context/programme transport remain incomplete; WLC-13 is
therefore **PARTIAL/PROPOSED** pending a portability slice, not fully done.

## Relevant source/test evidence

- Backup round-trip: [`evidence/data-integrity.json`](evidence/data-integrity.json)
  scenario `backup-export` / `backup-merge-import` (`openhybrid-export` v4,
  schema 21, 1 stream/356 samples, complete coverage, title + recipient weeks
  preserved), plus `backup-roundtrip-export.json`; scale failure in
  [`evidence/performance.json`](evidence/performance.json) `backups['10y-500fit']`.
- WLC validation: `js/state/import-validate.js` sanitizes loadModel/calc/sides/
  side rows/routine bases/load modes; `docs/design/workout-logging-calculation/README.md`
  defect D13 explicitly lists CSV/context gaps.
- Existing tests: `tests/csv_export.test.js`, `import_workout_csv.test.js`,
  `import_body_csv.test.js`, `import_measurements_csv.test.js`,
  `training_context.test.js`, `program_json.test.js`, `opengym_plan.test.js`,
  `activity_streams_db.test.js`, `activity_import_flow.test.js`,
  `route_portability.test.js`.
- Source inspections above are point-in-time at `d58d3463`; no runtime code was
  changed in this review.

## Recommended portability direction (deferred; owner sequencing decision)

Smallest safe sequence after the P0/P1 reliability fixes:

1. **Make backup truthful at scale (P0, not deferred):** decide streamed/
   chunked restore, split archive or explicit stream-exclusion export with
   manifest/coverage flag; test complete export→restore on `10y-500fit`; never
   produce a "complete" file the app refuses.
2. **WLC-13 CSV/convention completeness:** add canonical columns for load mode/
   implements/rep convention/laterality/side rows/assist/band/tempo/setup/calc
   version (or a documented single convention token), preserve notes/basis on
   import, explicit CSV side handling (single row vs paired columns or linked
   side rows), legacy files import with clearly labelled legacy meaning, and
   round-trip tests for unilateral/bodyweight/assisted/band/time/distance sets.
3. **Training-context v2:** include sides/convention enum/setup/calc version and
   full prescribed programme context (or a documented compact schema), keep
   privacy exclusions, add version negotiation and fixture tests.
4. **Programme JSON v2 + routine JSON v1:** publish versioned JSON Schemas tied
   to owning constants, downloadable examples and AI prompts; add
   preview/adjustment report (original → adjusted + reasons, no silent clamps),
   duplicate fingerprint warning with explicit import-another/cancel, complete
   round-trip of supported structured fields (load conventions/bodyweight/assist/
   band/set shape/RIR targets/progression style/weekly schedule/delays/notes),
   legacy v1 compatibility, and strict zero-write cancel/failure.
5. **Keep boundaries:** no accounts/cloud/API keys/runtime AI; plan/routine
   files contain template content only, never history/health/settings; keep
   Create backup clearly separate from sharing; clean-room import code and
   notices preserved.

Portability richness is **not** blocking a stable core release if the owner
explicitly defers it, except for the P0 backup self-restore defect, which is a
data-safety release blocker regardless of sequencing.
