# M3 — Workout Logging and Portability completion (stacked implementation ledger)

*Status: implemented on stacked branch `opencode/m3-wlc-portability`, based on
the reconciled M1 head `9397df565f7ce4dbeff158af984c3832cb515810` above merged
`main` `26e82a7b` (M2 `0.21.1`). Public version **0.23.0** (MINOR: additive
logging conventions, independent sides, correction and portability/AI-context
surfaces; no remote service, account, dependency or runtime AI). Local gates
are green (`npm run verify` **4,095/4,095** Node tests; full 81-check preflight
PASS in 1041.2 s); draft stacked PR
[#547](https://github.com/mjb96/openHybrid/pull/547) targets the M1 branch
(`opencode/m1-data-safety`) at implementation head
`3538984f10f3ca7ddfad07174d4ad19e6e2d2265` and is **not merged**; merge
requires a separate exact-head owner approval and green required checks.
Implementation head `3538984f` passed exact-head Required verification run
`50497269356` (Classify, Web static verification, Browser checks 1/3–3/3,
Android verification 1m53s, Required verification aggregate) and Workers preview
build `a52340ff-32d4-477e-a80f-456c48289c00` deployed at
`7c39414f-openhybrid.mjb96.workers.dev`. Security scanning/CodeQL only triggers
on PRs to `main`, so it did not run on this stacked base; M1 PR #545 has green
exact-head security `50476541091`/CodeQL `155749577263`, and the M3 scan awaits
the PR-to-main restack. This docs/evidence follow-up is the branch head and its
exact-head CI is authoritative. Physical Android and genuine Garmin FIT
validation remain **NOT RUN**. Canonical requirements:
[WLC ledger](../workout-logging-calculation/README.md) and
[portability review](../v1-readiness/PORTABILITY.md).*

## Consolidated scope and acceptance plan (authored before implementation)

M3 completes the remaining mandatory Workout Logging and Calculation Accuracy
requirements without redesigning the Studio logger or creating competing
calculation owners:

| ID | Existing state at M1 head | M3 acceptance | Delivered evidence |
| --- | --- | --- | --- |
| WLC-01 | DONE (canonical calculator, schema v20/21) | Preserve arithmetic for every existing case; add independent expected-value matrix for M3.8 examples. | `tests/set_calculator.test.js`, existing WLC suites and new `tests/m3_conventions_sides.test.js` expected-value matrix (400/760/800/zero-assistance/partial-side cases) remain green. |
| WLC-02 | PARTIAL: model/metadata/prescriptions exist, convention UI incomplete | User-editable loading conventions (per-hand/total, single/pair implement, unilateral/alternating, per-side/total reps, side unit, paired/independent, bodyweight/added/assisted/band) at exercise and setup level; explicit plain-language examples; no retroactive history rewrite; convention frozen on completion. | `js/workout/convention-summary.js` (one label/explanation/coherent-draft owner), `exercise-options.js` full convention controls + explanations + reset/confirm, `exercise-config.js` APIs, `exercise-setups.js` setup-level `loadModel` override, `load-model.js` active setup overlay; `load-model.js` `stampCompletedSet` never rewrites stamped rows; tests + browser check. |
| WLC-03 | PARTIAL data model only; no independent-side UI | Compact paired row by default; deliberate expansion via set options or exercise default; L/R weights, reps, effort, failure, completion, partial/skipped side, corrections, undo, historical edit, previous performance and progression evidence; only completed side work counted; no invented reps/double count; History/receipts/Share/Progress/backup/restore. | `independent-sides.js` pure helpers; `templates.js` independent L/R rows (weight/value/side effort/side check/swipe delete preserved), compact paired default; `workout.js` side read/commit/check/rollback/rest/PR; `set-mutations.js` side logging toggle/effort/failure; `set-sheet.js` Separate L/R; `edit-saved.js`, `set-utils.js`, `session-recap.js`, `share/studio-model.js`, existing adaptive-progression incomplete-side guard; collapse refuses while side evidence exists; tests + browser check. |
| WLC-04 | DONE alignment | Preserve inputs/checkbox alignment at 320/390/412/200% Light/dark; independent side rows use same compact layout. | Unchanged existing alignment rules + new compact side grid (44px controls, narrow container reflow); `set-row-browser-check` and new browser check geometry. |
| WLC-05 | DONE inline effort/settings | Preserve; extend shared effort owner to per-side effort where applicable without auto-completing/restarting rest on edits. | `effort-picker.js` side target/title/context, `setSetEffort`/`toggleSetFailure` side transaction, `workout.js` per-side picker wiring; existing `wlc05-effort-browser-check` + `m3_conventions_sides.test.js` rollback tests. |
| WLC-06 | DONE swipe delete/Undo | Preserve; duplicate/insert/remove sets use transactional removal/Undo owners. | Independent rows retain `.gym-check-container--swipe-only > .set-row-delete-action`; duplicate/insert use `saveSetChange` rollback; existing swipe/Undo plus new `m3_set_actions.test.js` browser check. |
| WLC-07 | DONE discoverability | Preserve set-number tap target/hint. | Existing `set-row-browser-check` and `workout_logging` coverage unchanged. |
| WLC-08 | PARTIAL: core sheet options retained; regroup, duplicate/insert above-below, tempo, rest scope/precedence labels missing | Review actual sheet; keep Working/Warm-up/Drop/AMRAP + separate Failure, contextual load modes, plate calculator only barbell weighted, effort summary, rest scope labelled as per-exercise remembered override vs per-set value; add duplicate set, insert above/below, optional tempo; grouped/hide irrelevant controls; rapid actions minimal; rating/editing never interrupts rest timer. | `index.html` + `set-sheet.js` grouped actions (note/tempo/duplicate/insert above+below/custom rest/plate calculator), rest scope live effective/source text, contextual L/R + tempo state; `set-mutations.js` duplicate/insert/tempo actions (uncompleted copy clears completion/PR/effort/snapshot/setup, keeps entered values); tests + browser check. |
| WLC-09 | PARTIAL: catalogue metadata delivered, editable preferences incomplete | Full convention controls incl. metadata confirmation for generated external entries; custom exercises editable; setup-level convention override; prefs validated, backed up/merged, never retroactive. | `exercise-options.js` catalogue confirmation gate/reset; coherent prefs stored on existing `settings.exercisePrefs` owner; `normalizeSetupLoadModel`/sanitizer keep valid override and reject junk; `sanitizeImportedStateDetailed` validation test; metadata confirmation test (`Press Under` requires confirmation, unconfirmed fallback never assumes load; custom exercise editable). |
| WLC-10 | DONE bodyweight | Preserve reps-only/time-only/added/assisted/band semantics and zero body-mass tonnage. | Existing WLC-10 suites + M3 expected-value matrix (assisted zero tonnage, added-load-only, bodyweight zero) and CSV round-trip. |
| WLC-11 | PARTIAL: canonical calculator adopted; remaining consumers need independent-side/convention surfaces | Independent expected-value checks across volume/reps/sets/e1RM/PRs/progression, History detail/recap, Share Studio, Progress, CSV/context/backups; partial side contributes only completed side work; no false PR across conventions. | `set-calculator.js` canonical reads unchanged; `session-recap` includes partial set volume/reps, shows partial breakdown rows and side snapshots; `share/studio-model` snapshot/format; `set-utils` completed-side-only summary; `training-context` detailed conventions/sides; CSV snapshots; existing adaptive-progression guard for incomplete/unequal sides; tests. |
| WLC-12 | PARTIAL: legacy resolver/frozen snapshots/backup safety; correction preview UI missing | Historical edit UI supports weight/reps/duration/distance/RIR-RPE/set type/independent sides/loading convention/setup attribution/accidental sets; inline material-change preview (volume/sets/records/comparability); transactional save/rollback/draft retention; derived recalculation without rewriting unrelated workouts; provenance preserved for unchanged rows. | `edit-saved.js` draft capture/commit for weight/reps/time/distance/RIR/RPE/type/sides/new set/exercise, convention correction select per lift (seals only affected rows), setup attribution select (keep/none/setup), live `previewSavedWorkoutCorrection` (before/after volume, sets, exercises, PRs, material flag, comparability), draft retained on failed save via existing transaction/rollback listener; `m3_historical_corrections.test.js` + browser check cancel/save/correction volume. |
| WLC-13 | PARTIAL: full JSON backup preserves WLC fields; CSV/context/programme exchange incomplete | Lossless native backup remains authoritative; CSV export adds conventions/side rows/assist/band/tempo/setup/calc snapshot and import applies side/L-R conventions with legacy compatibility, preview/validation/duplicate/cancel/partial report/rollback; training-context v2 and programme/routine exchange; unit/field mapping/conflicts/units. | CSV v2 additive columns/round-trip + compact & linked side rows (`csv-export.js`, `import-workout-csv.js`), preview mapped fields/duplicates/units/skipped, cancellation and failed-save rollback; plan JSON v2 structured targets/notes + bounds report + legacy v1/newer guard (`program-json.js`); routine JSON v1 document/import preview/duplicate/transactional save/export (`js/routines/routine-json.js`, Plans `+` menu, routine menu); `m3_portability.test.js` + browser check. |
| WLC-14 | IN PROGRESS | Consolidated ledgers/docs/contracts/roadmap/handoff/gallery updated; verify/preflight/Android/CI/security/Workers evidence recorded; physical Android/real FIT remain NOT RUN. | This ledger, WLC ledger, `docs/ENGINEERING_CONTRACTS.md`, roadmap, handoff, capture gallery and local/CI evidence below; physical gates explicitly NOT RUN. |

### M3.5 external portability constraints (honest limits)

- The complete OHB archive ([M1](../m1-data-safety/README.md)) remains the
  authoritative full application backup. **CSV is an exchange/reporting format,
  not a backup** and does not restore settings, programs, routines, routes,
  photos, health records or frozen identity.
- CSV v2 is strictly additive: all legacy columns keep their exact positions and
  new convention/side/assist/band/tempo/setup/calc columns append after
  `Failed` and before run fields. Independent sides export as compact paired
  columns (`Left*`/`Right*`); import also accepts legacy linked rows using a
  `side` column. Legacy files with no convention columns retain their stored
  historical meaning (no invented metadata). Unit cells convert to canonical
  kilograms on import; source files remain external and lossy beyond mapped
  columns.
- Third-party headers are mapped only where the repository's clean-room
  fixtures and public documented shapes cover them (OpenGym/Strong/Hevy-style
  CSV and openGym plan JSON); no claim of verified compatibility with other
  product versions or proprietary exports is made.
- Plan JSON v2 keeps v1 readable, bounds/clamps every structured field and
  reports original → used + reason; version 3+ files are refused with an update
  message. Routine JSON v1 contains template content only (never history,
  folders, activity identity or personal setup definitions) and uses the same
  preview/duplicate/zero-write cancel/storage-first rollback contract.
- Returned AI/coach plans are untrusted data: the paste sheet only collects
  text; the existing preview/normalization/duplicate confirmation runs before a
  new custom plan is saved to My Plans and nothing is activated or executed.

### M3.6 training context and programme exchange

- **Training context v2** (`openhybrid-training-context`, version 2):
  compact/detailed output, trailing weeks 4/8/12/26 or inclusive custom date
  range (bounded to 366 days), 13 user-selectable inclusion groups, explicit
  convention/calculation facts and workload/uncertainty statements. Privacy
  defaults exclude name, notes, routes/GPS, photos, health records, setup ids
  and personal setup definitions; training notes are opt-in and the only free
  text group. The one-click compact JSON download is preserved; the new
  Settings row opens the options sheet.
- **Markdown brief, prompt, schema & examples**: deterministic Markdown brief;
  copyable programme-request prompt containing instructions, returned-plan
  contract/example and the selected brief; machine-readable
  `PLAN_RESPONSE_JSON_SCHEMA` (JSON Schema draft 2020-12) and a minimal valid
  `openhybrid-plan` v2 example that imports with zero adjustments. No network,
  API, model key, telemetry or runtime AI exists; clipboard/download only.
- **Returned programme paste**: Plans → + → Paste plan JSON opens a managed
  sheet, hands raw text to the same `inspectPlanFile` preview, duplicate choice
  and storage-first transactional save as file import; cancel and failure write
  nothing, saved plans stay custom/inactive until deliberately started.

### M3.7 Studio visual quality and captures

Preserved Studio tokens/language, compact logger, rest visibility, one-handed
entry, focus/scroll contracts and the restored anatomical heatmap (protected
heatmap files untouched). Capture evidence lives in
[`evidence/captures/README.md`](evidence/captures/README.md) and was generated by the real
Chromium M3 browser check at 390×1000 Light (plus 320×760 Studio dark at 200%
text) with synthetic fixture data only:

| Capture | Surface inspected |
| --- | --- |
| `01-exercise-convention-settings.png` | Exercise settings loading-convention choices, summary and plain-language example (pair combined total). |
| `02-set-options-rest-tempo-duplicate.png` | Set options grouped actions, rest scope/effective label, tempo/duplicate/insert, bilateral hides Separate L/R. |
| `03-independent-sides-settings.png` | Unilateral loading convention with Separate L/R and per-leg reps/side unit. |
| `04-independent-sides-partial.png` | Compact independent L/R row, partial side work and swipe-delete markup. |
| `05-independent-sides-complete.png` | Both sides complete with visible 44px checks, 760 kg expected volume and rest timer. |
| `06-history-correction-preview.png` | Saved-workout editor convention correction with inline `Volume 1320 kg → 820 kg` preview. |
| `07-training-context-sheet.png` | Training context options sheet, inclusion groups, custom range error and outputs. |
| `08-plan-paste-preview.png` | Pasted plan normalization preview before any write. |
| `09-training-context-320-dark-200pct.png` | 320 px Studio dark at 200% text with no horizontal overflow and sheet fit. |

All nine captures were opened and inspected; an earlier review caught a hidden
independent-side check icon (fixed with `opacity: 1` on the checked sibling) and
a misleading `total reps` sub-hint on independent rows (suppressed). No new
design language, card stack, gradient or competing palette was introduced.

### M3.8 deterministic expected-value coverage

- `tests/m3_conventions_sides.test.js` — convention coherent drafts, labels,
  plain-language examples, metadata confirmation gate, setup override, expected
  values for pair combined/per-hand, unilateral per-side, independent partial
  and complete sides, bodyweight/assisted/added load, Frozen snapshot
  immutability, rollback on failed side effort/failure writes, backup sanitizer
  round-trip.
- `tests/m3_historical_corrections.test.js` — preview before/after volume and
  material/comparability flags, zero mutation on preview/cancel, legacy vs
  corrected arithmetic, per-side-reps snapshot, setup attribution set/clear,
  partial→full side preview, notes-only no-material-change.
- `tests/m3_set_actions.test.js` — duplicate/insert transactional rollback and
  metadata clearing, side clone clearing, tempo validation/clear, single rest
  precedence owner + remembered override, compact L/R template markup/aria,
  convention card summary and side previous-compact display.
- `tests/m3_portability.test.js` — CSV v2 additive header contract and lossless
  convention/side round-trip (800/400/zero-tonnage), legacy/linked side rows,
  duplicate preview, plan v2 round-trip/adjustment report/newer-version refusal,
  routine v1 content/privacy/round-trip/adjustments/duplicates, training context
  v2 range/detail/include/privacy/Markdown determinism, prompt/schema/example
  contract.
- Existing `set_calculator`, `session_recap`, `share_studio_model`,
  `import_workout_csv`, `csv_export`, `program_json`, `routines_model`,
  `training_context`, `exercise_setups`, `workout_*`, `imported_content_rendering`
  and doc/registry guards remain green in the full verify run.

## Implementation record

### Files and owners

- Conventions/side logging: `js/workout/convention-summary.js` (new),
  `js/workout/independent-sides.js` (new), `js/workout/{exercise-config,exercise-options,exercise-setups,set-mutations,set-sheet,set-entry}.js`,
  `js/exercises/load-model.js`, `js/templates.js`, `js/workout.js`,
  `js/set-utils.js`, `js/workout/effort-picker.js`, `index.html`,
  `css/styles.css`.
- Historical correction: `js/workout/edit-saved.js`.
- Receipts/Share/Progress consumers: `js/session-recap.js`, `js/share/studio-model.js`.
- Portability/AI context: `js/portability/{csv-export,import-workout-csv,training-context,programme-exchange,training-context-sheet}.js`,
  `js/programs/{program-json,plan-paste-sheet,library}.js`,
  `js/routines/routine-json.js`, `js/settings.js`, `js/settings/render.js`,
  `js/app.js`, `js/navigation/destinations.js`, `AGENTS.md` count mirrors.
- Verification: new `tests/m3_*.test.js` suites, new
  `scripts/m3-logging-portability-browser-check.mjs` registered in the browser
  inventory (81 checks), updates to the imported-content escaping test for the
  v2 numeric-reps parser bound, and canonical regenerated `js/build-info.js` /
  `sw.js` / `js/constants.js` version mirrors.

### Behavioral decisions

- Conventions are stored on the existing per-exercise preference owner as a
  coherent `loadModel` override and optionally per setup; completed sets keep a
  frozen `calc` snapshot (`SET_CALC_VERSION=2`). Changing a preference or
  catalogue value never reinterprets history; an explicit historical edit
  reseals only the selected exercise/day rows.
- Independent sides are only offered for paired unilateral/alternating
  exercises. Seeding copies shared fields without completing uncompleted sides;
  collapsing back is refused once any side value/completion exists so entered
  work is never dropped; partial side work is preserved in History/Share and
  counts only completed side volume/reps while a one-sided set is not a full
  working set and does not drive automatic progression.
- Set options rest control remains a remembered per-exercise override; its hint
  now states the effective resolved rest and source while a per-set value or
  plan prescription keeps priority. Duplicate/insert create uncompleted copies
  and use the existing transactional save/rollback owner.
- Historical corrections support weight/reps/time/distance/RIR/type/sides/new
  sets/exercises plus convention and setup attribution; the inline preview is
  detached from stored state and the existing draft retention/rollback path is
  preserved.

## Acceptance checklist

| # | Requirement | State | Evidence |
| --- | --- | --- | --- |
| M3.0 | Consolidated scope/WLC reconciliation ledger authored before implementation | DONE | this file, authored before code slices |
| M3.1 | Exercise loading conventions, explanations, exercise + setup configuration, frozen snapshots/no retroactive rewrite | DONE | `convention-summary.js`, `exercise-options.js`, `exercise-config.js`, `exercise-setups.js`, `load-model.js`; `m3_conventions_sides.test.js`; browser check checks 1–5 |
| M3.2 | Independent L/R logging with compact paired default and full consumer coverage | DONE | `independent-sides.js`, `templates.js`, `workout.js`, `set-mutations.js`, `set-sheet.js`, `set-utils.js`, `session-recap.js`, `share/studio-model.js`; tests + browser checks 6–14 |
| M3.3 | Set options/rest review improvements | DONE | `index.html`, `set-sheet.js`, `set-mutations.js`; `m3_set_actions.test.js`; browser checks 5–11 |
| M3.4 | Historical correction flow with preview and transactional safety | DONE | `edit-saved.js`; `m3_historical_corrections.test.js`; browser checks 15–20 (cancel byte-identical, confirmed reseal) |
| M3.5 | CSV/native plan/routine portability completion | DONE | `csv-export.js`, `import-workout-csv.js`, `program-json.js`, `routine-json.js`, `app.js`, `library.js`, `plan-paste-sheet.js`; `m3_portability.test.js`; browser checks 34–59 |
| M3.6 | Training context v2, Markdown/prompt/schema and returned-programme exchange | DONE | `training-context.js`, `programme-exchange.js`, `training-context-sheet.js`, `settings.js`, `settings/render.js`; `m3_portability.test.js`; browser checks 21–33 |
| M3.7 | Studio visual/quality captures and responsive/theme/text inspection | DONE | nine inspected captures in `evidence/captures/`, geometry check at 320 dark 200%, no overflow, Studio tokens reused |
| M3.8 | Deterministic independent expected-value and regression coverage | DONE | new M3 suites + existing related suites; full `npm run verify` 4,095/4,095 Node tests pass |
| M3.9 | Verify/preflight/Android/CI/security/Workers + docs/handoff/gallery; physical gates NOT RUN | DONE (automated/CI; security-scan trigger documented) | local verify PASS (4,095/4,095); full local preflight PASS **81/81** in 1041.2 s; draft PR #547 implementation head `3538984f` passed Required verification `50497269356` (static, browser 1/3–3/3, Android, aggregate) and Workers preview; Security scanning/CodeQL trigger is PR-to-`main` only and awaits restack; physical Android + genuine Garmin FIT remain **NOT RUN** |

## Local verification evidence

- `npm run verify` (final code before docs): PASS — typecheck, version mirrors
  **0.23.0**, build `bb2367b0dc430`, precache
  `openhybrid-v122-h05c0ef1d9d70`, workflow/theme guards, **4,095 / 4,095 Node
  tests**, smoke.
- New real-Chromium check: `node scripts/m3-logging-portability-browser-check.mjs --required`
  — **PASS**, 58 checks + 9 captures (convention UI, independent partial/full
  sides and side effort, set options rest scope/tempo/duplicate and frozen
  snapshot 400 kg, History correction preview 1320→820 kg / save to 500 kg,
  training context custom-range validation/Markdown download/prompt copy/schema
  download, plan paste preview/cancel/import, routine import preview/cancel/
  export, 320 dark 200% no overflow).
- Existing affected real-Chromium checks re-run and PASS on this branch:
  `edit-saved-browser-check`, `plans-json-browser-check`,
  `import-browser-check`, `routines-browser-check`,
  `settings-nav-browser-check`, `wlc05-effort-browser-check`,
  `personalised-training-browser-check`, `core-ergonomics-check`, `set-row`,
  `lg2-keyboard`, `tap-audit` and `performance-baseline`.
- Full local `npm run preflight`: **PASS — all 81 required browser checks in
  1041.2 s (concurrency 3; 3 timeout retries `volume-guide`,
  `ux-active-workout` and `finish-review` all passed on retry; no failures)**.
  Verification-only stabilisation on this branch: the set-options sheet keeps
  the existing `min(88vh, visible-height − 24px)` cap with compact spacing/
  44 px targets (all natural content 726 px at 390×844; both LG2 and tap-audit
  pass), and `performance-baseline` keeps its installed-identity assertion but
  asks Chromium for `Page.getAppId` after the repeated offline launches
  (Chromium 159 cancelled a cached ES-module fetch on a later launch when that
  CDP command was attached before them). No gate or assertion was removed or
  weakened; authoritative exact-head CI is the Required verification run.
- Exact-head PR CI on implementation head `3538984f`: Required verification run
  [`50497269356`](https://github.com/mjb96/openHybrid/actions/runs/50497269356)
  **success** — Classify changes, Web static verification, Browser checks 1/3,
  2/3 and 3/3, Android verification (1m53s) and Required verification aggregate.
  Cloudflare Workers preview build
  `a52340ff-32d4-477e-a80f-456c48289c00` deployed at
  `https://7c39414f-openhybrid.mjb96.workers.dev` (PR comment
  [#7868563891](https://github.com/mjb96/openHybrid/pull/547#issuecomment-7868563891)).
  Security scanning/CodeQL workflow is configured for `pull_request` to `main`
  only, so no security/CodeQL run was triggered for this stacked base; M1
  PR #545 has exact-head security `50476541091`/CodeQL `155749577263` green and
  M3's scan must run when restacked/opened against `main`. This docs/evidence
  follow-up is the branch head; its exact-head CI is authoritative.
- Android: the checkout has no Gradle wrapper jar; the local attempt with the
  only installed JDK 26 and cached Gradle 9.1 failed
  `:app:compileDebugJavaWithJavac` (`JdkImageTransform`/`jlink` on android-36).
  Exact-head CI `Android verification` passed
  `testDebugUnitTest lintDebug assembleDebug` in 1m53s with Gradle 8.13/JDK 17
  in Required verification run `50497269356`. Physical Android device gate
  remains **NOT RUN** by the owner.

## Residual risks / follow-ups

- Physical Android device and genuine Garmin FIT validation are owner/device
  gates **NOT RUN**; Android CI builds/lints/tests the JVM side only.
- M1 PR #545 and stacked M3 PR [#547](https://github.com/mjb96/openHybrid/pull/547)
  remain separate draft approvals; this branch must be restacked on
  M1/`main` if M1 changes before merge.
- Clipboard behavior varies by browser permission/secure context; the sheet
  reports an honest failure status and always offers a download alternative.
- CSV import remains an exchange bridge, not a complete backup; see external
  limitations above.
