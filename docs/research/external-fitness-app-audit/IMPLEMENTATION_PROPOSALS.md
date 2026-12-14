# Bounded implementation proposals

**Status: PROPOSED — research/design only. Not authorised for implementation.**  
**Baseline:** OpenHybrid `main` `a2b0924570202bb746aabe1ab8c46335977456a4`.  
Each card follows the repository acceptance/spec format and respects `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `ACCEPTANCE_CRITERIA.md` and the training-intelligence contract. Implementation requires owner approval, a final visual/training-contract spec where noted, exact-head CI and owner merge authorization. Do not merge any PR automatically.

Wireframes below are **documentation-only text sketches** using existing Studio components; they are not executable mockups or production UI. Final placement/copy must be approved by the owner/design spec, especially for active-workout/Plans/Settings surfaces touched by ongoing V7 work.

---

## P1 — Defer PWA update reload during an active workout

**Findings:** DATA-01 (ADOPT concept) · **Priority:** High quick win · **Complexity:** Low–medium.

### Problem statement
An installed PWA that receives a new service worker reloads immediately on `controllerchange` (`js/sw-reload.js:14-21`), even while an athlete is mid-set, mid-rest or has an unsaved input draft. The new worker activates after its complete cache is ready (`sw.js:462-464`), but nothing defers the page reload.

### Evidence of the existing gap
- `js/sw-reload.js:11-21`: controlled page listens for `controllerchange` and calls `window.location.reload()` immediately; first visit is intentionally skipped.
- `sw.js:462-464`: `await self.skipWaiting()` after required assets cached.
- No active-workout check exists in `sw-reload.js`, `app.js` or `state.js`.
- External precedent: Forge `src/lib/update.js:1-24` holds `pendingReload` while active and applies after finish/abandon; `local-first-pwa` ADR 0003 + `update.svelte.ts:3-15` hides updates during an active session and uses a waiting worker.

### Proposed solution
Keep OpenHybrid's classic `sw-reload.js`, complete-cache precache and controlled-update contract. Add a small, explicit coordination signal between the app and classic script so a reload triggered by a new worker is held while a workout is active:
1. App publishes a simple DOM/global signal from existing active-workout ownership (for example `document.documentElement.dataset.workoutActive="true"` or a tiny `window.__openhybridUpdateGate` read-only function) when the selected/active strength session has in-progress/unfinished work or an unsaved draft/modal requires protection. Keep it derived from existing state; no new persisted setting/store.
2. `sw-reload.js` on `controllerchange` (when previously controlled): if the gate reports active, set `pendingReload=true` and do not reload; otherwise reload as today.
3. On stable transitions (explicit finish saved, discard completed, active workout cleared, or app returns to a stable idle surface), the app flushes local save and asks `sw-reload.js` to apply a pending reload if safe/idle. Expose a tiny `window.__openhybridApplyPendingReload` hook or equivalent; never reload while a sheet/edit is pending.
4. If the app never reaches a stable transition before closure, the next natural launch loads the new version. No forced update modal/banner is required for the minimal slice; a quiet post-finish status could be designed later.
5. Preserve no-reload on first install, stale-module resilience, and the existing cache/update security model.

### User workflow
1. Athlete is logging a set on an installed PWA or controlled web tab.
2. A new deployment's worker finishes caching and claims/takes over.
3. The logger stays open; inputs/rest timer/current scroll are untouched; update is noted silently as pending.
4. Athlete taps Finish (saved) or Discard (explicitly confirmed). After the stable state is saved, the pending reload applies (or on next app launch); finish receipt/History state survives naturally.
5. If no workout is active, updates behave as today.

### Expected benefit
Eliminates mid-workout interruption and potential loss of uncommitted DOM input while retaining offline/update reliability. Matches external best practice without adopting a new service-worker lifecycle.

### Existing modules and surfaces affected
`js/sw-reload.js`; active-workout/session state derivation in `js/app.js` / `js/workout.js` / existing finish-discard handlers; `js/state.js` (`flushLocalSave`); `scripts/gen-precache.mjs` if asset list changes (usually `sw-reload.js` already listed); installed-upgrade browser harness/performance baseline; no HTML surface changes required for minimum slice.

### Architectural implications
No framework/build/network/permission/dependency change. Classic script stays dependency-free and cannot import app modules; communication is a minimal well-named DOM/global signal documented in `ARCHITECTURE.md`/contracts if implemented. Service-worker cache activation remains as-is; do not add a visible update banner unless separately designed.

### Data model implications
None. No new stored keys, schema migrations, backups or import/export fields. Do not persist pending reload (a reload after next launch is already automatic).

### Compatibility with existing user data
All existing state/backups/imports unaffected. Update behavior for idle users unchanged. Old cached clients continue to work; no dual-version state schema is introduced (state schema unchanged).

### Edge cases
- Active planned strength session with only warm-ups ticked / zero completed sets: still active/in-progress if user can resume? Define gate as "workout has in-progress session or unsaved input/draft"; at minimum any selected session with unfinished rows/active rest or dirty input; avoid breaking updates forever on a stale blank plan.
- One-off/routine/backdate session; same-day completed + new active; run-only session (run tracking has its own foreground/GPS lifecycle; do not reload while a run is active).
- Finish, discard, delete, reset/import/replace while pending reload exists: clear pending/act after successful stable state; save failure must not trigger reload and must report failure as today.
- Update arrives while a modal/sheet/unsaved edit is open or while `navigator.serviceWorker` unsupported; first install (no controller) must not reload; multiple controllerchange events; worker activation while offline page already loaded; Android WebView has no SW update path.
- Old client/new worker coexistence: no storage schema change in this slice, so safe; future schema migrations must remain backward-compatible per existing contract.

### Non-goals
No change to service-worker cache policy, allowlist, CSP, staging, update cadence, manifest, visible update banner/UI, background sync, or Android native code.

### Acceptance criteria
- **AC1:** GIVEN a controlled page with an active unfinished strength session and an installed/available new worker WHEN `controllerchange` fires THEN the page does not reload, inputs/rest timer/state remain intact, and a pending reload is recorded only in memory.
- **AC2:** GIVEN a pending reload from AC1 WHEN the athlete finishes and the state save succeeds (or explicitly discards) THEN the stable transition triggers the pending reload; if save fails, the page does not reload and existing failure messaging remains.
- **AC3:** GIVEN an idle/controlled page with no active workout WHEN `controllerchange` fires THEN reload happens as before; GIVEN a first visit (no previous controller) THEN no reload occurs.
- **AC4:** GIVEN a pending update with no stable transition before app close WHEN the app next launches THEN it loads the new version normally with saved state intact.
- **AC5:** All existing offline/installed-PWA upgrade, precache and security contracts remain green.

### Required automated tests
- Extend Node/jsdom tests for `sw-reload` coordination (simulate `ServiceWorkerContainer`/controllerchange), active gate transitions, first-install skip, finish/discard/flush hooks, save failure no-reload.
- `scripts/gen-precache.mjs --check`, workflow/theme guards; any new script hook included in precache if shipped.
- Existing `tests/runtime_graph_hygiene.test.js`, `tests/cache_upgrade_compat.test.js` (if relevant names) and unit coverage around active-session determination.

### Required browser verification
- `scripts/performance-baseline.mjs` installed/offline update lifecycle (idle update still reloads).
- New/extended focused Chromium probe: start workout, simulate new worker/controllerchange via test seam or real two-version harness, tick/edit/rest state preserved and no reload; finish/discard triggers pending reload; first-visit no reload; idle update still works.
- `scripts/rest-timer-browser-check.mjs`, `scripts/ux-active-workout-browser-check.mjs`, `scripts/finish-review-browser-check.mjs` to prove no regression; `touch-target`/`core-ergonomics` only if any control added.
- **Android-specific:** no native change; test Android WebView cold launch/offline manually as existing device gate only if shipped build touched, not required for logic change (no SW in bundled WebView).
- **Gate:** **`npm run preflight` required** because this is PWA/offline/precache/service-worker infrastructure (high-risk under AGENTS.md verification table), plus exact-head CI.

### Complexity, licensing, dependencies
Low–medium; ~2–4 source/test files plus harness updates. MIT concepts (Forge/local-first-pwa), independent implementation. No dependency. Sequence: first after owner approval; independent of P2–P6. **Do not modify V7 files**; coordinate if active-workout hooks overlap ongoing V7 changes.

---

## P2 — Validated external-AI handoff and plan-import report

**Findings:** TECH-01, TECH-02 (plus TECH-04 tests) · **Priority:** High · **Complexity:** Low–medium (split P2a model/docs, P2b UI preview).

### Problem statement
OpenHybrid already exports a compact training context and imports `openhybrid-plan` JSON, but has no published schema/examples/prompt for external AI tools, and plan import silently clamps/drops values and duplicates plans without telling the athlete. The roadmap marks S3 partially delivered ("Export context + import plan JSON; no model call", `docs/IMPROVEMENT_ROADMAP.md:1089`).

### Evidence of the existing gap
- `js/programs/program-json.js:39-70`: silent bounds/clamping/defaulting/drop; no adjustment/warning result.
- `js/app.js:2787-2829`: immediate commit + toast after parse; no preview/report/duplicate warning.
- `js/programs/editor-model.js:115-147`: basic draft validation only.
- `js/portability/training-context.js:1-223` and `tests/training_context.test.js`: good privacy-filtered context exists; no schema docs/prompt.
- `js/settings/render.js:530,654`: Data & backup has Training context (JSON); AI Coach page says "Not set up" and points to it.
- External: gymcoach safe-direction repair + recorded adjustments (`lib/schemas/program-generation-normalize.ts:1-25,140-165,243-264`), gym-buddy warnings/fingerprint (`src/logic/planExport.ts:115-229`), gym-coach rules validator (`coach/validate.mjs:50-254`), `local-first-pwa` versioned import schema + prompt generator (`docs/PRD.md:284-290,363-371`), Pumpel copyable prompt text (`src/services/jsonImport.ts:37-72`), openweight schema/versioning caveats (`docs/guide/versioning.md:1-45`).

### Proposed solution
**P2a (pure/docs, no UI change required beyond existing copy):**
1. Define and document a versioned public contract for:
   - `openhybrid-plan` v1 (already exists in code): name, totalWeeks 1–104, days/titles/lifts/runs/desc, prescriptions day→lift `{sets, reps, restSec?, weight?}`, weekly modifiers, progression style/model, dossier; include bounds and what is preserved/dropped. Add JSON Schema file(s), valid/invalid examples and a short "for external tools" document under `docs/` (not the shipped web root unless separately approved).
   - `openhybrid-training-context` v1 (already exists): document format/version, profile fields, units (canonical kg for data), window 1–26 weeks/1–80 sessions (default 8 weeks/24), privacy exclusions (no name/notes/exercise notes/links/routes/photos/health/tape/body fat), and schema/examples.
   - Versioning/migration policy: v1 fields additive only; unknown format/version rejected; no executable content/HTML.
2. Add a pure **plan import report** API in `js/programs/program-json.js` (name/structure to be fixed by the implementation spec, e.g. `parsePlanFileReport(text, options)` returning `{ok:true, plan, adjustments, warnings}` or `{ok:false, errors}`) while keeping `parsePlanFile` behavior available for existing callers/tests:
   - adjustments for every clamped/defaulted/dropped field: day/lift/field, original value, used value or null, reason code; no silent changes;
   - warnings for unknown/custom lifts (allowed; do not invent IDs), duplicate lifts within a day, Rest-titled days with training, duplicate target/lift mismatch, totalWeeks/keys mismatch, sandboxed/unsafe keys, non-canonical units? (plan starting weights are canonical kg in existing format; document), and duplicate plan fingerprint matching an existing personal plan (fingerprint over normalized days/lifts/prescriptions/modifiers, deterministic FNV/sha-free simple hash documented; warning only, never auto-skip);
   - errors for unusable files (invalid JSON, wrong format, missing name/days, no training days, too large, unsupported version/future fields? Keep additive tolerance for unknown plan keys per existing v1 behavior but report them).
   - Apply safe-direction principle where a repair direction exists; keep hard bounds; do not add a full rules/volume/redundancy AI validator as errors (OpenHybrid allows varied plans/custom exercises); optional informative warnings for obviously contradictory prescriptions (e.g. sets/reps invalid tokens) only if owner approves the copy.
3. Add a pure **external-AI prompt builder** (string function; no file/network access) that includes:
   - the chosen schema version and exact field names/bounds; canonical exercise names available from the exported context (or instruction to mark custom names clearly and avoid inventing existing names); instruction to output one JSON object only, no prose; use dates/units explicitly; no modifications to past history; no personal data beyond the user-selected export; assumptions listed if needed; no weights/loads beyond starting-load fields supported.
   - Expose via a quiet copy action on the existing AI Coach info page and/or near Training context export if owner approves UI copy (P2b); initial docs can carry the prompt template. Nothing is sent automatically, no API key/network/account.
**P2b (UI preview, needs Studio/Plans design spec):**
4. Extend the plan import action to show a managed existing sheet before commit:
   - title "Import plan" + file name/plan name;
   - summary line: weeks · training days · exercises · per-exercise targets;
   - adjustments count/list (first few + Show all disclosure) and warnings count/list; wording states what will be kept;
   - if duplicate fingerprint: "An identical plan already exists: [name]. Import another copy?" with explicit choice;
   - primary "Import plan" (48 px), secondary Cancel (44 px); zero state/program writes on open/Cancel/Back/Escape/save failure; existing focus/scroll/back restoration; 320/390/412 and 200% wrapping; Light/Studio dark. Keep file-size guard and legacy OpenGym path; consider same report sheet for OpenGym warnings.
   - On success preserve existing behavior (saved to My Plans, toast) + failure reporting/rollback; no auto-activation.

### Documentation-only wireframe (P2b, illustrative)

```
┌ Import plan ──────────────────────────────┐
│ strength_block.json                       │
│ 4 weeks · 3 training days · 14 exercises  │
│ 20 per-exercise targets                   │
│                                           │
│ Adjusted before import (2)                │
│ • Mon · Bench Press · sets: 99 → 20       │
│ • Mon · Barbell Row · rest: 5000 → 900 s  │
│ ▸ Show all                               │
│                                           │
│ Warnings (1)                              │
│ • “Ghost Lift” target was not on any day  │
│   and will be dropped.                    │
│                                           │
│ [ Cancel ]          [ Import plan ]       │
└───────────────────────────────────────────┘
```

### User workflow
1. Athlete exports Training context (existing) and copies the AI instructions/schema prompt from the existing AI Coach/Data & backup surface.
2. They paste the context into any external assistant, get an openhybrid-plan JSON file.
3. They choose Import plan in Plans → choose file → preview sheet shows summary, adjustments, warnings, duplicate notice; cancel does nothing; Import saves one new personal plan.
4. They review/edit the plan in the existing Programme editor before activation. No AI call occurs inside OpenHybrid.

### Expected benefit
Makes external AI planning safe and transparent without changing privacy/local-first product; reduces silent data distortion and duplicate imports.

### Existing modules and surfaces affected
`js/programs/program-json.js`, `js/programs/opengym-plan.js` (optional report reuse), `js/app.js` plan import handler, existing `js/ui/modal-stack.js`/sheet components/Plans library; `js/settings/render.js` AI Coach info/Data & backup copy if adding copy action; `docs/` schema/reference/example files (non-shipped by default); `tests/program_json.test.js`, `tests/import_atomicity.test.js`, `scripts/plans-json-browser-check.mjs`.

### Architectural implications
Pure parser/model remains dependency-free and DOM-free; UI sheet orchestrates preview then calls existing state mutation/save path. No runtime AI/network/API key/CSP change. Documentation assets must stay outside the staged web root/precache unless owner approves shipping a schema; if shipped via `assets/` or inline copy, regenerate precache and run theme/contrast/security gates.

### Data model implications
No new persisted fields or schema migration. Continue storing imported plan as a normal custom program with fresh ID. Optional fingerprint is computed on demand, not stored. Existing plan JSON v1 remains the format; additive parser result fields are in-memory only.

### Compatibility with existing user data
Old plan files without prescriptions/modifiers still import; existing `tests/program_json.test.js` bounds remain (with adjustments reported). Existing custom plans/history untouched. Cancel leaves zero writes. Import failure rolls back/no adoption. Backups/exports unaffected.

### Edge cases
Empty file/oversized >2 MB/invalid JSON/wrong format/version/newer plan; missing name/days/no training day; hostile record keys (`__proto__`, etc.), HTML/script text in names/descriptions (escaped on render, never executed); huge arrays/deep nesting/expensive strings; numeric strings, NaN/Infinity/null/booleans/arrays for sets/reps/rest/weight; reversed rep ranges, AMRAP/per-side/seconds text preserved as reps text not coerced; orphan prescriptions; duplicate lifts across days (allowed; within day error/warning); totalWeeks missing/out-of-range; weekly modifiers missing/extra; custom exercise names; plan identical to built-in/catalog vs personal (warning only for personal? built-in duplicate maybe warn too); storage quota/save failure keeps previous state and shows real error; keyboard/Back/Escape returns focus to import trigger; long file/plan names at 320/200%; data context exported in metric vs imperial display units (context data remains canonical kg with profile declaring units); no data exported automatically.

### Non-goals
No runtime AI/model call, API key, account, cloud, MCP server, openweight adapter yet, new plan format version/migration, auto-activation, automatic plan quality scoring, no rule/volume validator rejecting legitimate plans, no new destination/screen.

### Acceptance criteria
- **AC1 (pure report):** GIVEN an over-bound plan file WHEN parsed THEN output matches existing bounds and report lists every adjustment with day/lift/field/original/used; GIVEN valid plan THEN no adjustments/warnings (except intentional duplicate notice at UI layer); GIVEN malformed/unusable file THEN `{ok:false, errors}` and no state mutation.
- **AC2 (duplicate):** GIVEN an existing personal plan with identical content fingerprint WHEN importing same plan THEN preview warns and requires explicit "Import anyway" to add a second copy; Cancel changes nothing; a different plan does not warn.
- **AC3 (UI preview/no writes):** GIVEN import file chosen WHEN sheet opens/Cancel/Back/Escape/Tab switch THEN zero changes to `customPrograms`, state storage or history; GIVEN click Import THEN exactly one new plan persisted, toast + My Plans as before; storage failure leaves prior state and reports error.
- **AC4 (AI handoff):** JSON Schema/examples exist for plan and training context; examples validate; invalid fixtures reject with readable paths; prompt/schema contains no personal data/network instruction; AI Coach page remains "Not set up" and clearly states nothing is sent automatically.
- **AC5 (layout/a11y):** preview sheet at 320/390/412, 200% text, Light/Studio dark, keyboard/focus/Back, long names, warnings/adjustments disclosures; no horizontal overflow/overlap; 44/48 px controls.

### Required automated tests
- Extend `tests/program_json.test.js` for adjustment/warning objects (clamping, defaults, dropped orphans, silent-safe direction, unsafe keys, non-finite numbers, old format, duplicate fingerprint deterministic/stable across key order/units?).
- New `tests/program_import_report.test.js` (or colocated) for parse -> report -> unchanged state on cancel; prompt/schema example validation; training context schema fixture; existing `tests/import_atomicity.test.js`/`tests/imported_content_rendering.test.js` unchanged/passing.
- A schema consistency test that every documented bound matches parser constants (single source or generated/tested sync).
- No new dependency required; use existing `node:test` and simple fixture validation; if adding JSON Schema validation library, that is a new dependency and needs owner approval (prefer lightweight fixture/invariant checks or existing dev tools).

### Required browser verification
- Extend `scripts/plans-json-browser-check.mjs`: import normal file → preview shows summary → cancel no writes → import persists one plan; adjusted/warning file shows truthful rows; duplicate warning + Import anyway/Cancel; malformed shows error; keyboard Esc/Cancel returns focus to import trigger; 320/390/412 + 200% Light/Studio dark; offline context; storage failure mock leaves state intact; zero page errors.
- `scripts/program-editor-browser-check.mjs`/`program-preview-consistency` to ensure imported plan opens/edits/preview correctly.
- If AI Coach page copy/action added: `scripts/settings-nav-browser-check.mjs`/`settings-components`/`touch-target`/`core-ergonomics`/`contrast-audit` as applicable.
- **Android-specific:** no native code; if file-picker path/accept changes, verify existing Android export/import device checklist remains valid (file chooser accepts JSON); no claim of device pass from CI.

### Complexity, licensing, dependencies
P2a low (1–2 days equivalent model/docs/tests); P2b low–medium UI + browser tests. Concepts from MIT/AGPL projects, independent writing; no copy of openweight/gymcoach schemas. No new dependency/network. Depends on owner copy/design spec for P2b and placement of AI instructions; independent of P1/P3/P4.

---

## P3 — Evidence-gated progression for all weighted equipment + per-exercise increments

**Findings:** TI-01, TI-02 (ADAPT) · **Priority:** Highest training value · **Complexity:** Medium (split P3a model/coverage, P3b increment field/UI).

### Problem statement
TI1's strict progression decision only applies to catalogue-confirmed barbell lifts. Dumbbell, cable, machine and other weighted lifts still use the legacy diagnostic path with looser evidence and a single global increment. Athletes using typical gym equipment get less trustworthy recommendations than barbell lifters, and steps may not match the actual rack/stack.

### Evidence of the existing gap
- `js/engine.js:820-828`: strict path returns null unless `resolveExercise(liftName)?.equipment?.includes('barbell')`; JT Shed/Shed PPLUL excluded.
- `js/engine.js:945-1062`: legacy path accepts top-load sets, session-RPE fallback, 3-session flatness stall, global increment; snaps ladders after the fact (lines 1063–1090).
- `js/settings/registry.js:97`: one global `progressionIncrement`; `js/programs/editor/prescriptions.js` has no increment field.
- Equipment profiles already own plate counts/bar, dumbbell ladders, machine stacks per canonical exercise (`js/equipment-profiles.js:19-41,411-485`); plate solver/`heaviestBuildableWithin` exists (`js/workout/plates.js`).
- External: Forge equipment/explicit increments (`src/engine/progression.js:7-21`, `Plan.jsx:65-89`), gym-coach rules increments + per-hand load mode (`app/js/engine.js:24-57`), gymcoach equipment snapping (`lib/gym-loads.ts`), Ischys honest rep-increase fallback for unreadable stacks (`frontend/src/domain/progression.ts:65-119`), gym-buddy per-exercise steps.

### Proposed solution
**P3a — Extend the one TI1 decision owner to additional equipment (subject to owner/Codex contract):**
- Expand `computeTi1Diagnostic` eligibility from `equipment.includes('barbell')` to catalogue-confirmed weighted rep equipment classes approved in the spec (recommended first scope: dumbbell, cable, machine/leverage; keep barbell unchanged). Continue excluding JT Shed/Shed PPLUL specialized models, role-stamped work, holds/carries, bodyweight/assisted/banded for automatic load changes, and any non-rep shape. Non-eligible shapes remain reference-only or existing specialized behavior.
- Preserve every existing TI1 evidence rule: activation/program/day scoping, destination date, complete explicitly finished occurrence, exact planned set count, matching `tr`/rep ceiling, load basis, all sets completed at working load, same exercise identity, return >21 days, repeated-miss rule, explicit effort rule, weighted >0 reps only. Use existing `exercisePerformanceHistory`, `effortForSet`, `resolveExercise`, and TI1 reason/evidence shapes.
- Replace the global step with a resolution order: explicit per-exercise override → active equipment inventory (for barbell: plate solver; dumbbells: active ladder; machine: active stack for the canonical exercise id) → for eligible barbell only fall back to global `settings.progressionIncrement`; for dumbbell/machine/cable with no verifiable step, **do not invent one**: hold weight and offer/maintain rep progression with honest copy (e.g. "No reliable step is set for this machine — keep the load and add a rep" or omit a load increase). The exact copy and whether a global setting can serve dumbbells when no ladder is set is a spec decision; default to "no ladder = no load-up" to avoid fake precision.
- For a successful prescription where a load step exists: choose the smallest feasible next rung > W and ≤ W + resolved step (using plate/`heaviestBuildableWithin` or ladder next rung consistent with existing engine semantics); if none exists, hold at W × high with `NO_INCREMENT`-style reason. For misses/partial/returning/repeated-miss/hard-effort, keep exact TI1 behavior and reasons. Do not apply legacy fallback for eligible destinations (avoid confusing double logic).
- Make the decision explainable in the existing cockpit/receipt/Home/TI2 surfaces using the same `ti1Decision`/`reasonCode`/evidence fields; no cached recommendation state.
- Consider legacy-path consistency for remaining non-eligible work only as reference; do not broaden this slice into a full rewrite.

**P3b — Optional per-exercise progression increment:**
- Add optional `increment` (canonical kg, >0 and bounded e.g. 0.25–50 or consistent with existing `progressionIncrement` limits 0.25–20; owner to set) at `program.prescriptions[day][lift].increment`; absent means resolve from equipment inventory/global fallback per P3a.
- Extend `js/programs/editor/prescriptions.js` (`setLiftTarget`, clamping/validation, rename/prune/effective target helpers) so structural edits carry it; `program_builder.js` plan JSON import/export via `program-json.js` normalize/export it; plan editor target sheet shows resolved step/override in an existing row control (design spec needed; Studio components) — "Auto · [resolved description]" or value.
- Unit conversion at input/boundary uses canonical kg via existing weight unit owner; never persist display-rounded weight as different training.
- Carry/clear semantics on lift rename/replace/match existing prescription rules; deleting/removing lift prunes increment with target.
- No new top-level store/schema migration; additive properties inside existing prescriptions and plan JSON v1 (older files import without it; OpenHybrid older clients ignore unknown sidecar field? Verify existing code preserves unknown fields — it reads known fields; exported plan from new version with increment will drop it in old client, acceptable additive limitation or bump plan schema if owner prefers; record decision).

### User workflow
1. Athlete follows a plan with dumbbell press, cable row, leg press.
2. After finishing the exact prescription at the working load, the next session's target shows a feasible load increase only if a real rung/step exists; otherwise it holds and explains reps/no step.
3. In Plan editor, athlete can open a lift target and set its progress step (for example 4 kg on a particular machine/cable or Auto using their equipment profile).
4. Finish/receipt/Home insight and next workout agree on the same decision and evidence; no setting/plan change happens silently during logging.

### Expected benefit
Trustworthy daily targets for the majority of gym exercises; honest handling of coarse/unknown stacks; less under- or over-progression on dumbbell/cable/machine work; transparent athlete control over steps. Directly strengthens OpenHybrid's core differentiation.

### Existing modules and surfaces affected
`js/engine.js` (TI1 eligibility, step resolver, legacy gating), `js/programs/progression-style.js` (maybe no change), `js/equipment-profiles.js`, `js/workout/plates.js` (step/list helpers), `js/workout/exercise-history.js`, `js/workout/effort.js`, `js/workout/exercise-focus.js`/`target-why.js`/`session-recap.js` (evidence copy), `js/home/strength-insight.js`/`block-review.js` (if they share TI1 eligibility), `js/programs/editor/prescriptions.js`, `js/program_builder.js`, `js/programs/program-json.js`, `js/state/import-validate.js`/`import-merge.js`/`program-json` sanitization if sidecar sanitized, tests.

### Architectural implications
Keeps one training decision owner and existing state/activation/history structures; no new dependency/framework/network. Extends the approved TI1 contract; update `docs/design/training-intelligence-contract.md` and implementation docs with the new eligibility classes, step resolution and copy. Legacy path remains for non-eligible features but must not run for eligible destinations. No per-set profile ID exists; do not claim identical machine setup across history—only compare same exercise identity/basis as contract states, and allow explicit per-exercise step for gym-specific stack differences.

### Data model implications
Only additive optional `prescriptions[day][lift].increment` in custom programs/plan JSON; no schema version bump unless owner decides persistence shape requires it (it lives inside existing arbitrary object; verify import/merge round-trips preserve it). Sanitisation/bounds on import; canonical kg; no new storage key; existing plans with no increment unchanged. History sets unchanged. Equipment profiles already support ladders; no new field required for coverage part.

### Compatibility with existing user data
Old custom/catalog plans without increments keep using existing global/equipment resolution semantics (except behavior improvements from P3a, which will change recommendations for non-barbell lifts by design — document in handoff and keep history exact). Old plan files import; new plan files with increment remain readable by older app (field ignored/dropped) or reject? Since format v1 additive, prefer older app ignores unknown field; test round-trip. Existing TI1 barbell behavior/copy stays identical where no overrides/inventory changes; existing tests updated only where intended semantics change.

### Edge cases
No history; first exposure baseline; only warm-ups/partial; uncompleted latest vs older complete; latest unmatched prescription suppresses older suggestion (existing); multiple same-date rows; same exercise on two weekdays with different reps/sets; substituted/alternative rows; swapped-away lift; deleted/renamed lift; canonical aliases; custom exercise with missing catalogue metadata (no strict eligibility / no equipment step); hold/carry/time/distance/bodyweight/assisted/banded/role rows; zero/invalid weights/reps; fractional reps; RPE-only/RIR/failure conflicts; user-chosen weight different from suggestion (TI1 currently holds; keep); planned deload week; returning >21 days; repeated misses; active equipment profile missing machine stack/dumbbell ladder/plate counts/unlimited; lbs display with kg canonical storage; plate setup no buildable rung; machine stack unsorted/duplicate/non-finite; override unit conversion/rounding; imported plan with invalid/out-of-range increment; invalid unsafe keys; program switch/activation archive; app reload/offline no cached recommendation; cleared zero-fill vs null; "no increment" copy distinct from "missed".
 
### Non-goals
Do not change TI1 thresholds (21 days, 3 misses/14–56 days, 1%, effort rules) without separate contract decision; no automatic deload/load reduction; no readiness/soreness auto-regulation; no intra-set prediction; no 70% opener; no new algorithm for bodyweight/assisted/banded/holds/carries; no new readiness/fatigue metric; no AI; no schema/top-level store unless required; no rewrite of legacy progressions for specialized models.

### Acceptance criteria
- **AC1 (eligibility/evidence):** GIVEN a catalogue-confirmed eligible dumbbell/cable/machine weighted rep prescription WHEN all prior rules match and a feasible step exists THEN same TI1 decision/evidence/reason logic yields a feasible load-up; GIVEN partial/short/stale/unrated-less-than-threshold/mismatched basis or ceiling THEN no increase and honest reason; GIVEN bodyweight/assisted/banded/role/hold/carry/custom-unknown/excluded model THEN no new automatic load-up path.
- **AC2 (honest step):** GIVEN active equipment ladder/plate/stack has no rung within resolved step or no ladder is configured for that machine/dumbbell THEN no invented load increase: hold/rep-up with explicit no-step copy; GIVEN per-exercise override set THEN resolved step honored within bounds and canonical conversion; GIVEN barbell plate setup THEN chosen rung is buildable.
- **AC3 (one projection everywhere):** GIVEN same state/destination, cockpit, finish receipt, Home/TI2 and next-session preview agree on target/action/reason/evidence; correcting/editing/undoing history or changing equipment/increment recomputes with no stored recommendation.
- **AC4 (increment lifecycle):** GIVEN optional increment saved in plan WHEN exported/imported/renamed/swapped/copied/pruned/reloaded THEN it follows the same rules as targets; invalid/hostile values are clamped/reported per approved contract or rejected; old files unaffected.
- **AC5 (regressions/a11y):** All existing TI1 barbell/progression/recap/home/block tests (updated only for intentionally changed cases) pass; UI copy fits existing Studio surfaces at 320/390/412, 200%, Light/Studio dark, 44/48 px, keyboard/focus/Back; no schema/data corruption.

### Required automated tests
- Extend `tests/progression_evidence.test.js`, `tests/engine.test.js`, `tests/exercise_history.test.js`, `tests/session_recap.test.js`, `tests/home_strength_insight.test.js`, `tests/block_review.test.js` for dumbbell/cable/machine coverage, ladder/plate/stack feasibility, no-step holds, override resolution, basis/aliases, stale/partial/repeated-miss/returning/effort boundaries, bodyweight/assisted/banded/role exclusions, custom exercises, lbs/kg canonical conversion.
- New/updated `tests/plan_prescriptions.test.js`, `tests/plan_editor_prescriptions.test.js`, `tests/program_json.test.js`, `tests/import_roundtrip.test.js` for increment bounds/round-trip/prune/rename/copy/unsupported values/hostile input.
- Equipment profile/plate/progression invariant tests (TECH-04 style), e.g. every increase is buildable, never exceeds resolved step, never below current weight, no NaN/Infinity; no mutation outside plan prescription.

### Required browser verification
- Extend `scripts/finish-review-browser-check.mjs`, `scripts/program-preview-consistency-browser-check.mjs`, `scripts/plan-recommendations-browser-check.mjs`/`scripts/home-today-browser-check.mjs`/`scripts/active-program-edit-browser-check.mjs`/`scripts/rest-timer-browser-check.mjs`: non-barbell lift target on cockpit + receipt + next session consistent; equipment profile/ladder/override change reflected; no-step copy; 320/390/412 + 200% Light/Studio dark; keyboard focus/Back; no writes on passive recommendation; history edits recompute.
- Plan editor browser check for increment control: Auto/value states, save/cancel, invalid bounds, unit switching, rename/swap/copy/prune, reload, offline, 200%; tap/touch target if control added.
- **Android-specific:** pure JS/state/plan change; no native bridge changes. Android WebView uses same bundled app; run existing active-workout/plan browser checks and existing Android unit/lint/assemble CI; physical device check not newly required beyond existing gate, but verify offline launch/import/export if plan JSON field changed (owner device checklist as applicable).
- **Gate:** `npm run verify`, focused browser checks, and `npm run preflight` (shared UI/navigation/training core high-risk) before PR; exact-head CI.

### Complexity, licensing, dependencies
Medium (P3a ~engine/model/tests + contract doc; P3b ~sidecar/import/editor UI). All concepts independent/clean-room from MIT/AGPL-compatible projects; no assets/dependencies. Depends on owner/Codex approval of training contract (first slice equipment classes/no-step behavior) and any editor UI design spec. Coordinate with TI-02/TI-04/TI-05 shared owners; do not overlap V7 Home work unless approved.

---

## P4 — Short-on-time trim with exact Undo and labelled pace estimate

**Findings:** UX-01 (ADAPT) · **Priority:** High gym-floor value · **Complexity:** Low–medium, design spec required.

### Problem statement
When an athlete has less time than planned, OpenHybrid offers no bounded way to reduce untouched work. They must delete sets one by one or leave exercises undone, and there is no estimate of remaining time. Forge and Training Sheet show a better one-action, reversible pattern.

### Evidence of the existing gap
- No trim/time-budget/time-left action in `js/workout.js`/`js/workout/`; removal is via set delete with per-set Undo.
- `js/workout/set-plan.js:73-176` already owns session `plannedSets` stamping/restoration; `js/workout/completion-policy.js:30-60` uses plannedSets for completion; `js/ui/undo-bar.js` and W4a provide shared Undo with rest-dock clearance.
- External: Forge `SessionOverview.jsx:87-91,190-209`, `engine/session.js:166-185`; Training Sheet README time budget; gym-coach `cut_order`/`non_negotiable` schema fields.

### Proposed solution
- Add a pure model (owner e.g. `js/workout/session-trim.js` or colocate with `set-plan.js` if simple; lead decides) with:
  - `trimEligibility(weekData, day, blueprint, opts)`: lists lifts whose current session working rows have >2 sets, zero completed working/warm-up sets, no role-stamped work and weighted rep mode (recommended first scope; holds/carries/role rows/bodyweight? untouched remains; no false target changes). Empty when no eligible lift.
  - `applyShortOnTimeTrim(weekData, day, blueprint)`: captures exact snapshot (all affected sets arrays, liftOrder, liftMeta per lift, plannedSets stamps), reduces eligible lifts to 2 working sets (keeping warm-ups untouched and preserving first 2 working rows as-is), stamps session counts via `recordSessionSetPlan`, leaves template/program and historical data untouched. Returns snapshot/result; no hidden change.
  - `restoreShortOnTimeTrim(weekData, day, snapshot)`: exact restoration including prior stamps/liftMeta/order; refuses if session state has diverged unsafely (e.g. rows edited/completed since trim) with explicit message instead of overwriting.
  - `estimateMinutesLeft(weekData, day, activeNames, state, today)`: median whole-session minutes per completed working set over last 5 finished strength sessions with valid duration/set count, multiplied by remaining working sets; returns `null` when no usable history; always rendered as approximation ("about N min left") and never stored.
- UI in the existing active-workout session controls/sheet (placement/copy to be fixed by Studio spec; do not add a new screen or persistent header chrome):
  - eligible state only shows "Short on time" quiet action;
  - tapping opens a small existing-sheet confirmation explaining "Trim untouched exercises to 2 sets? Your plan and logged sets are not changed." with affected exercise names/count, thumb-friendly Cancel/Trim;
  - after trim, show a concise inline note/toast/Undo using shared Undo bar: "Trimmed N exercises to 2 sets" + "about X min left" (if available) and exact Undo (existing `showUndo` pattern with 44px action, rest-dock clearance); restore previous rows/stamps on Undo;
  - persists through existing state save path; reload shows the trimmed current session (plannedSets stamps), with program unchanged; no change to exercise history/plan.

### Documentation-only wireframe (illustrative)

```
Active session · session actions sheet (existing pattern)
┌ Short on time? ───────────────────────────┐
│ Trim exercises you have not started        │
│ to 2 sets. Logged sets, notes and your     │
│ plan are not changed.                      │
│                                            │
│ Bench Press · 4 → 2 sets                   │
│ Cable Row · 3 → 2 sets                     │
│                                            │
│ [ Keep as planned ]     [ Trim to 2 sets ] │
└────────────────────────────────────────────┘

After trim (inline + shared Undo bar):
Trimmed 2 exercises to 2 sets · about 24 min left (estimate)   [ Undo ]
```

### User workflow
1. Mid-workout with untouched exercises remaining, athlete opens existing session actions and sees "Short on time" only when eligible.
2. Confirms Trim; untouched exercises reduce to 2 working sets; started/completed lifts unaffected; plan unchanged.
3. Athlete finishes workout; finish/completion counts reflect session plan; Undo available immediately/while visible restores exact prior rows/stamps; after reload trimmed session remains unless undone before expiry; historical plan/export unaffected.
4. Optional estimate uses last five valid sessions only; if no valid history, no minutes shown.

### Expected benefit
Faster, less frustrating busy-day sessions; more athletes finish useful work rather than abandoning or hand-editing; exact Undo keeps data safe; no plan pollution.

### Existing modules and surfaces affected
New pure model (or extension of `js/workout/set-plan.js`), `js/workout.js` active cockpit/session actions renderer, `js/ui/undo-bar.js` integration, `js/state.js` persistence path (through existing save), maybe `js/workout/completion-policy.js`/`session-review.js` only read existing plannedSets; tests `tests/workout_set_plan.test.js`, `tests/completion_policy.test.js`, `tests/undo_bar` etc., browser active workout checks.

### Architectural implications
Pure model owns transformations; UI dispatches existing actions and calls existing save; no new store/route/state schema (signals use existing `liftMeta.plannedSets` and in-memory snapshot for Undo). Must preserve W4a rest identity/Undo clearance measurements. No dependency.

### Data model implications
Reuses existing per-session intent field `liftMeta[day][lift].plannedSets` (owned by `set-plan.js`) and existing set arrays; no new fields/schema migration. Undo snapshot is in-memory only (same pattern as set removal/editor Undo); if app reloads before Undo, trimmed plan counts persist as session intent with no program edit (consistent with manual set removal). No historical set rows are deleted by trim—only trimmed rows removed from current session; original values in earlier weeks/history untouched. Wait: reducing session working sets removes rows from `week.lifts[day][lift]`; if untouched blank rows have no data, safe; snapshot holds exact rows for Undo. Warm-ups untouched.

### Compatibility with existing user data
Existing program/history/import/export/backup unchanged. Completion count is session-based (plannedSets) already designed for removed sets. Export/backup includes current week as today (trim reflects actual session rows; if untouched blank rows removed, no completed work lost). Existing user edits/buttons on all surfaces continue.

### Edge cases
No eligible (all started/completed or all ≤2 sets): hide action, never show dead control; single exercise/no planned blueprint (one-off/routine/copy) — apply same rule based on current working rows; lift repeated on another day unaffected; swapped/alternative rows (origin metadata preserved if trimmed, never touch completed); superset/circuit groups—if a member is trimmed, keep valid group metadata/prune only when a lift removed? Trim to 2 never removes whole lift unless original had? Eligible requires >2 sets, so lift remains; preserve group ids; holds/carries/role-stamped excluded from v1; warm-ups kept exactly; custom/freeform workouts allowed but only current session rows; zero/blank sets; partially typed but unticked row: treat has value? Define eligibility based on any entered/started working row (weight/reps/partial edits) not merely ticked: do not trim a row with typed data; confirmation lists only untouched truly blank rows; current rest timer should remain valid for same session (not reset/dismissed); Undo after further edits must not overwrite them (refuse with message or only restore untouched rows if safe; simpler fail-safe: if resumed session changed any affected row, disable Undo and keep note); save failure restores snapshot and reports; reload persistence; 320/200%/long names; Light/Studio dark; 44px controls; reduced motion; screen reader labels.

### Non-goals
No automatic trimming, no auto-detection of time pressure, no automatic plan changes or deload, no exercise skipping/deletion reason (UX-03), no new timer/time-budget configuration setting, no pace estimates on Home/History, no new persisted setting/metric, no change to rest timer/Android native behavior.

### Acceptance criteria
- **AC1 (eligibility/plan integrity):** GIVEN an active strength session with untouched >2-set lift(s) WHEN Short on time is chosen/confirmed THEN only eligible lifts drop to 2 working sets, completed/warm-up/typed/started/role/hold/carry rows untouched, program template/other weeks unchanged, `plannedSets` stamped via existing owner; no action visible when none eligible.
- **AC2 (Undo/reload):** GIVEN a successful trim WHEN Undo invoked on unchanged session THEN exact prior rows/order/meta/stamps restored; GIVEN later conflicting edits THEN Undo does not overwrite and explains; GIVEN reload after trim THEN trimmed session remains with exact counts and plan unchanged; save failure leaves prior state and reports.
- **AC3 (estimate honesty):** GIVEN ≥1 usable finished strength session duration/set count in last 5 THEN shows "about N min left (estimate)" rounded whole minutes; GIVEN insufficient/invalid duration THEN shows only trimmed note, no number; estimate never stored/never changes completion.
- **AC4 (completion/receipt):** Finish review/completion/receipt show trimmed session counts consistently; no completed work/PR/volume fabricated; existing exceed/partial copy works; History after finish reflects actual work.
- **AC5 (layout/a11y):** 320/390/412, 200%, Light/Studio dark, long names, confirmation and notes wrap without overflow; keyboard/Escape/Back/focus/scroll return; controls ≥44px (primary ≥48px); shared Undo remains clear of rest dock; reduced motion respected.

### Required automated tests
- Pure model tests: eligibility matrix (0/1/many lifts, 2 vs 3 sets, partial/typed/ticked rows, warm-ups, roles/holds/carries, supersets/circuits, one-off/routine, repeated lift across days, swaps/alternatives), apply+undo exact equality, conflicting Undo refusal, `plannedSets` stamp integration, median pace (0/1/2/5 sessions, missing/invalid durations, remaining sets calculation), no program mutation, deterministic ids/stamps.
- Extend `tests/completion_policy.test.js`/`tests/session_review.test.js`/`tests/workout_set_plan.test.js` for trimmed session completion/finish.
- Save failure test with state/save mock ensures snapshot restored and truthful error.

### Required browser verification
- Extend `scripts/ux-active-workout-browser-check.mjs`, `scripts/rest-timer-browser-check.mjs`, `scripts/finish-review-browser-check.mjs`, `scripts/set-row-browser-check.mjs` (or new focused check if inventory owner approves): real taps to open/confirm trim, conflicts, Undo exact restore, reload, save failure, rest timer unaffected, finish/receipt, one-off and plan; 320/390/412 + 200%, Light/Studio dark; 44/48 px and rest-dock clearance; no horizontal overflow; keyboard/Back/focus restoration; copy says estimate only when shown; zero extra taps on normal path (tap audit unaffected).
- **Android-specific:** no native code change; active dock/timer unaffected (verify native rest mirror not cancelled by trim when same session/rest active); same WebView UI; existing Android CI; physical device check only per existing gate if PWA/Android build shipped.

### Complexity, licensing, dependencies
Low–medium. Independent implementation; no external code/assets needed. Depends on active-workout Studio design spec for action placement/copy and on merging/coordinating with any active V7 Home/Train work (do not edit V7 files without owner sequencing). Existing `set-plan.js`/Undo owners are the main dependency.

---

## P5 — Ranked, equipment- and history-aware exercise substitutions with reasons

**Findings:** UX-02 (ADAPT) · **Priority:** Medium-high quick win · **Complexity:** Low.

### Problem statement
The substitution picker returns catalogue-order matches within the same movement pattern that fit available equipment, with no ranking by muscle involvement, no preference for exercises with existing history, and no reasons. The athlete has to judge six names without context when equipment is occupied.

### Evidence of the existing gap
`js/workout/substitutions.js:51-70`: source/target pattern match, equipment availability filter, exclude source/conditioning, `.slice(0, limit)`, returns `{name, pattern, equip, bodyweight}` only. Existing picker uses this list. External: gym-buddy ranked similarity/difficulty + reasons (`src/logic/alternatives.ts:68-123`); Forge trained-history-first + varied equipment + last load (`src/lib/exercises.js:93-125`); gymcoach/Liftosaur general substitution docs.

### Proposed solution
- Upgrade `getSubstitutions(name, available, limit, options?)` (keep signature backwards-compatible; optional context for history/equipment) to return ranked `{name, pattern, equip, bodyweight, reason(s), lastPerformance?}`:
  - hard filters unchanged: canonical source exclusion, conditioning exclusion (unless source conditioning? preserve current), equipment availability respected (empty/missing `available` keeps existing "not configured = do not exclude" semantics; do not claim kit owned when settings absent), duplicate canonical IDs removed;
  - score: same movement pattern is primary (keep exact family first); within same pattern rank by shared primary/secondary muscle activation from existing catalogue `muscles` data, then by the athlete's logged history (has valid completed performance), then deterministic tie-break (e.g. lower technical complexity if metadata exists—OpenHybrid has no difficulty field, so do not invent one; use canonical name order/source order);
  - optionally show second tier "Similar muscles" only if no same-pattern candidates meet the limit AND the design spec approves: candidates sharing primary muscle/movement family, clearly labelled "Different pattern, similar muscles"; never replace the existing "Browse all exercises" handoff;
  - reasons are short factual strings derived from data, not claims: "Same movement", "Also hits chest/triceps", "Logged before · 42.5 kg × 8" (only when comparable weighted rep history; otherwise "Logged before" or omit load for holds/carries/bodyweight/ambiguous basis), "Needs barbell, rack" (or "No equipment" for bodyweight); do not use editorial difficulty/safety claims.
- Picker UI (`js/workout/exercise-picker.js` swap mode) renders one quiet reason line under each row within existing row layout; no new screen/filter; preserve search/filter/custom add/alternatives/warnings. C1 swap semantics remain unchanged.

### Documentation-only wireframe (illustrative)

```
Swap Bench Press · choose a substitute
[ search ] [ muscle ] [ equipment ]
────────────────────────────────────────
Dumbbell Bench Press          Last logged 32.5 kg × 8
Same movement · chest, triceps · dumbbells, bench

Machine Chest Press           Logged before
Same movement · chest, triceps · machine

Push-Up                       Not logged yet
Same movement · chest, triceps · bodyweight
────────────────────────────────────────
Browse all exercises
```

### User workflow
1. Athlete opens swap/alternative picker on an exercise (existing flow; performed sets remain protected by C1).
2. Picker shows the most relevant available substitutes with one-line factual reason/equipment/history hint.
3. Choosing a candidate follows existing swap/alternative confirmation and draft rules; no new state or navigation.

### Expected benefit
Faster, more confident substitution when equipment is busy; athletes see alternatives that fit actual kit and their own history; reasons make rankings auditable.

### Existing modules and surfaces affected
`js/workout/substitutions.js` (pure owner), `js/workout/exercise-picker.js` (render labels/reasons), possibly `js/workout/exercise-history.js` helper pass-through, tests `tests/substitutions`? (search existing tests; add new), browser `scripts/exercise-picker-browser-check.mjs` and C1 `scripts/c1-performed-identity-browser-check.mjs`.

### Architectural implications
Read-only model; no new state/persistence/route/destination; catalogue metadata and history owners remain authoritative. Keep function pure by passing optional history snapshot callback/list, or have caller supply existing `exercisePerformanceHistory` results; avoid DOM/state reads in model. No new dependency.

### Data model implications
None. No schema/storage change. `lastPerformance` computed on demand from existing history, not stored/cached in state.

### Compatibility with existing user data
Existing swaps/alternatives/replacements and C1 safeguards unchanged. Search/filter behavior unchanged except ordering of unfiltered results; existing tests expecting first-N order must update only where explicitly intended (check current tests). Custom exercises without catalogue metadata still work with fallback pattern (if any) or appear through browse/custom flow as today.

### Edge cases
Unknown/custom source exercise (no metadata → return existing pattern behavior/empty safely); empty equipment settings (do not exclude everything); components with `equipment` labels vs settings flags (map exactly as current `SETTING_EQUIPMENT`); bodyweight exercises missing equipment field; aliases resolving to same canonical ID; candidate already in session excluded; entries already completed rows cannot be swapped (completed-set swap already falls back to Add alternative with C1); exercise appears on multiple days with different history/basis/share mode; history with holds/carries/bodyweight/assisted/banded/ambiguous basis → show only "Logged before" or omit load, never show numeric load as if comparable; long names/reasons at 320/200%; screen reader names include reason; keyboard navigation/44px row targets; no stale rank if history changes after picker opens? Picker re-renders from live state; C1 context validation still applies.

### Non-goals
No new difficulty/safety rating field, no copying gym-buddy's exact formula/weights, no online media, no automatic substitution, no change to C1 swap rules/progression reset, no new filter/screen, no change to exercise catalogue data.

### Acceptance criteria
- **AC1:** GIVEN source exercise with defined pattern/equipment WHEN substitutes requested with same inputs and history THEN order is deterministic and prioritises same pattern, then muscle overlap, then previously logged candidates; excludes source/duplicates/session entries/unavailable equipment.
- **AC2:** GIVEN candidate reasons THEN each string is factual from catalogue/history/equipment; numeric last load shown only for comparable valid weighted rep history matching basis; holds/carries/bodyweight/ambiguous history show no fake load; no invented difficulty/safety.
- **AC3:** GIVEN picker swap flow THEN existing C1 completed-set refusal/Add alternative/stale-context revalidation/cancel zero writes still pass; swapping an unstarted lift still carries compatible drafts and clears incompatible context; browser keyboard/Back/focus return.
- **AC4:** Picker at 320/390/412 and 200%, Light/Studio dark, long names/reasons, accessible names/roles, ≥44px targets, no horizontal overflow/overlap; offline works (pure local).

### Required automated tests
- Unit tests for `getSubstitutions` (or new model name): movement-pattern priority, muscle similarity ordering, history preference, equipment filtering incl. empty/unconfigured settings, canonical alias exclusion, conditioning/custom edge cases, deterministic tie-breaks, limit, reasons text/facts, load omitted for non-comparable history, no mutation/purity.
- Existing swap/C1/performed-set identity tests unchanged and passing; picker render/accessibility tests if present.

### Required browser verification
- Extend `scripts/exercise-picker-browser-check.mjs` and `scripts/c1-performed-identity-browser-check.mjs`: reasons/history labels render; long names wrap at 320/200%; keyboard navigation/focus/Escape/Back; swap + add alternative flows still write exact expected state; completed-set refusal; no page errors; Light/Studio dark; 44px targets.
- `scripts/tap-audit-browser-check.mjs` ensure common flow tap budgets unchanged (swap remains 2 taps, library 3); `touch-target`/`core-ergonomics` as needed.
- **Android-specific:** pure JS/PWA + Android WebView same UI; no native code/bridge; existing Android CI; no new device check beyond existing gate.

### Complexity, licensing, dependencies
Low. Independent model/UI label work; no new dependency/assets; concepts from MIT projects only, do not copy exact weights/copy. No dependency on P1–P4; can be implemented as an independent quick win after approval. Requires Studio copy/layout confirmation for reason line.

---

## P6 — Browser persistent-storage and approximate quota status

**Findings:** DATA-02 (ADAPT) · **Priority:** Medium quick win · **Complexity:** Low.

### Problem statement
Data & backup shows only the localStorage string size ("App state text") and backup history. It does not show whether the browser grants persistent storage or how much browser-reported quota is used, and OpenHybrid never calls `navigator.storage.persist()`. Athletes cannot tell whether browser storage is best-effort or protected, beyond the manual backup path.

### Evidence of the existing gap
- `js/settings/render.js:499-555`: Storage group only `App state text` KB; no `navigator.storage` use anywhere in `js/` at baseline.
- External: `local-first-pwa` `src/lib/storage/persistence.ts:1-35` (feature-detected persisted/persist/estimate, never throws), PRD line 57, Settings status/warning; Pumpel `src/services/persistentStorage.ts:1-20`; gym-buddy comment on localStorage 5 MB cap (`src/store/storage.web.ts:1-6`).

### Proposed solution
- Add a small feature-detected adapter (pure-ish module, e.g. `js/portability/browser-storage.js`) that safely reads:
  - `supported`: boolean when `navigator.storage` exists;
  - `persisted`: `true|false|null` from `navigator.storage.persisted()` with try/catch → unknown/null;
  - `estimate`: `{usageBytes?, quotaBytes?}` from `navigator.storage.estimate()` when finite non-negative; never throw/block;
  - `requestPersistence()`: calls `navigator.storage.persist()` only from explicit user action when available, returns truthful `true/false/unsupported/error`.
- Update the existing **Storage** group in Data & backup (same `dataPage` component, no new page/route):
  - show **Browser storage** row with truthful status: "Persistent" / "Not requested" / "Not supported" / "Unknown"; plus optional approximate usage row ("Approx. 2.1 MB used of 120 GB available · browser estimate") only when both finite; retain existing "App state text" row clearly separate, and Android mirror/auto-backup status as already implemented.
  - when supported and not persisted, show a quiet 44px action **Request persistent storage** (or similar Studio copy) inside the Storage group; after action, update status in place and show truthful confirmation/failure; never show success on false/rejection; never auto-prompt on startup.
  - footnote states: "This asks the browser not to clear this app's storage automatically. It is not a backup; export JSON to keep a copy you control." On browsers without API, static unsupported copy without an action.
- If status cannot be read, show "Unknown" not "Not protected"; no new persisted setting required. If owner wants to remember last check, use existing settings registry with reset/export validation — not needed for minimal slice.

### Documentation-only wireframe (illustrative)

```
Data & backup → Storage
┌────────────────────────────────────────────┐
│ App state text        412 KB · routes and  │
│                       photos are separate  │
│ Browser storage       Not requested        │
│ Approx. usage         2.4 MB of 120 GB     │
│                       (browser estimate)   │
│ [ Request persistent storage ]             │
│ This is not a backup. Export JSON to keep  │
│ a copy you control.                        │
└────────────────────────────────────────────┘
```

### User workflow
1. Athlete opens Settings → Data & backup and sees browser persistence/usage status alongside backup truth.
2. If supported/not persisted, taps Request persistent storage; browser decides/prompts; UI reports granted/not granted/unsupported truthfully; no data mutation or network.
3. Athlete continues to use Create backup for portable copies; Android mirror status remains separate.

### Expected benefit
Honest storage confidence; action available on supported browsers; reinforces backup ownership without changing architecture or claiming guarantees.

### Existing modules and surfaces affected
New adapter (e.g. `js/portability/browser-storage.js` or `js/settings/browser-storage.js`), `js/settings/render.js` `dataPage`, action wiring in `js/settings.js`/`js/app.js` (existing `data-action` registry/destination/contracts), `tests/settings_*`, browser settings checks. No new route.

### Architectural implications
Feature-detected progressive enhancement; pure/no-throw, no fallback network/cloud; keep one state/storage owner. No dependency. If a new `data-action` is added, register in the action registry/navigation contract tests as required by `ARCHITECTURE.md`/AGENTS. Precache regenerate if new shipped JS file added.

### Data model implications
None for live status/action. No new settings key/default/migration; no persisted timestamp. `persist()` affects browser storage policy only, not app data shape.

### Compatibility with existing user data
No data rewrite/move/delete; existing localStorage/IndexedDB/Android mirror unchanged. Works on old data and backups; unsupported browsers still render static status/fallback without action; existing settings reset/import/export unaffected.

### Edge cases
`navigator.storage` missing (Safari/private mode/older): "Not supported"/no action, never throw; `persisted()` rejects → "Unknown"; `persist()` returns false/user denies/Firefox prompt dismissed → "Not requested"/"Not granted" truthful, keep action available; `estimate()` returns undefined/0/NaN/Infinity/huge values → omit rows or display formatted approximate only; localStorage disabled/quota full — adapter independent, Settings still loads; Android WebView bridge present: show Android mirror/auto-backup status as existing, browser storage row may be unsupported/unknown without confusing duplication; action double-tap while promise pending disabled/aria-busy; page reload after grant reflects actual persisted; privacy: no data leaves device, no permission prompt on load; status language must not say "safe"/"protected" unless `persisted === true`, and even then footnote says not backup.

### Non-goals
No storage engine migration, no auto-prompt on first run, no cloud sync/backup, no new permission, no new storage key/metric, no claim of absolute eviction immunity, no UI redesign beyond Storage group rows.

### Acceptance criteria
- **AC1:** GIVEN `navigator.storage` supported and persisted true/false WHEN Data & backup renders THEN status row shows Persistent / Not requested accurately; action appears only when supported and not persisted.
- **AC2:** GIVEN supported not persisted WHEN athlete activates Request persistent storage THEN `persist()` called once; truthful grant/deny/error state updates in place, button busy/disabled while pending, no success on false/error.
- **AC3:** GIVEN API missing or methods reject/return malformed WHEN rendering/acting THEN Settings remains functional, no uncaught errors, shows Not supported or Unknown without fake action/success.
- **AC4:** GIVEN usage/quota estimates finite WHEN rendered THEN shown as approximate browser estimate with readable units; GIVEN unavailable THEN row omitted without layout gap.
- **AC5:** Layout/accessibility at 320/390/412, 200%, Light/Studio dark, long copy, keyboard/focus, 44/48 px; existing backup/import/reset rows unchanged; Android browser/native behavior preserved.

### Required automated tests
- Unit tests for adapter using injected/mocked `StorageManager` objects: supported/persisted true/false/null, persist true/false/reject, estimate variants, missing storage, throwing getters; assert no global mutation/crash.
- Settings render/action tests for all states/copy, action registry/contract guards, precache if new module; existing `settings_registry`/`settings_store`/`settings_wiring`/`data` tests unchanged.
- No real persistence request in Node/CI.

### Required browser verification
- Extend `scripts/settings-nav-browser-check.mjs`/`scripts/settings-components-browser-check.mjs` (or focused settings browser check) with mocked `navigator.storage` states via init script: not supported, persisted, not requested → request success/denial/rejection; status updates, no success on deny, keyboard/focus/44px, 320/390/412 + 200%, Light/Studio dark, no horizontal overflow; offline works; existing Data & backup export/import rows unaffected.
- `scripts/touch-target-browser-check.mjs`, `scripts/core-ergonomics-check.mjs`, `scripts/contrast-audit.mjs` if new controls/colors (reuse tokens; run anyway for affected Settings).
- **Android-specific:** no native change; browser adapter feature-detects WebView support; confirm Settings loads with bridge/without bridge in existing Android/JVM or browser contract; existing device checklist not invalidated. No new permission.

### Complexity, licensing, dependencies
Low. Independent implementation; MIT concepts; no dependency. Depends on owner/Studio approval for Data & backup copy/row placement (V4a backup truth owns that area) and regeneration of precache if new shipped module added. Independent of other proposals; good with P1/P5 as quick wins.

---

## P7 — Deferred candidates (outlines only, not authorised)

| Candidate | Why deferred | Minimum prerequisite before a spec |
| --- | --- | --- |
| UX-03 Explicit skip semantics/fixed reasons | Completion-policy/analytics/import semantics; additive stored shape. | Owner decision on what skip means for completion/coverage, reason taxonomy, storage/contract plan, active-workout + finish-review design. |
| UX-04 Late-finish duration correction | Needs per-set/session timestamp metadata and schema/import/merge/export decisions; UX choice suggest vs cap. | Owner approval for additive timestamp schema/migration or a clearly bounded in-memory alternative; finish-review copy/design. |
| UX-05 Duplicate exercise merge | Name-keyed history identity; very high data-integrity risk. | Evidence of duplicate burden; separate identity/alias design, transaction/Undo/metrics recomputation plan, Codex review. |
| Generic %1RM/training-max builder or workout scripting DSL | Complexity/authoring safety; current specialized models cover catalogue; Liftoscript model unsupported by OpenHybrid testing budget. | Product owner scope decision; new programme-model design and validation contract; not now. |
| openweight import/export adapter | Pre-1.0 alpha, lossy for rich set shapes, no current user demand proven. | Wait for stable openweight 1.0/migrations; owner approval; lossy-mapping report/tests. |
| Exercise media/library expansion | Rights/offline size/safety unresolved; written guidance deliberate. | Separate owner/legal provenance review, size/offline budget, design decision. |
| Ongoing notification/Live Activity/widgets/wear | Platform/product expansion; G5 rest alerts already cover timer need; physical device gate outstanding. | Separate native/security/Play-policy/product decision. |
