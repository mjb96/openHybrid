# openHybrid — development handoff

*Snapshot: 2026-12-20, Australia/Sydney. Verify Git at the start of the next
session. A handoff records observed facts; it does not authorize scope by itself.*

## M3 Workout Logging and Portability completion — stacked draft (`0.23.0`, schema v21, DB v5)

**Status: implemented on stacked branch `opencode/m3-wlc-portability` above
reconciled M1 head `9397df565f7ce4dbeff158af984c3832cb515810` as draft PR
[#547](https://github.com/mjb96/openHybrid/pull/547) against
`opencode/m1-data-safety` (implementation head
`3538984f10f3ca7ddfad07174d4ad19e6e2d2265`). Local gates are green (`npm run
verify` **4,095/4,095** Node tests and full 81-check preflight PASS in 1041.2 s);
implementation head `3538984f` passed exact-head Required verification run
`50497269356` (Classify, Web static verification, Browser checks 1/3–3/3,
Android verification 1m53s, Required verification aggregate) and Workers preview
build `a52340ff-32d4-477e-a80f-456c48289c00` deployed at
`7c39414f-openhybrid.mjb96.workers.dev`. Security scanning/CodeQL only triggers
on pull requests to `main` and did not run on this stacked base (M1 PR #545 has
exact-head security `50476541091`/CodeQL `155749577263` green; M3's scan waits
for the PR-to-main restack). This docs/evidence follow-up is the branch head;
its exact-head CI is authoritative. No merge/deploy/tag/release; physical
Android and genuine Garmin FIT validation remain NOT RUN.**
M1 base `9397df56` has green exact-head CI on PR #545 (Required verification
`50476541095`, Security scanning `50476541091`, CodeQL `155749577263`, Workers
preview green) and its final evidence comment is posted; M1 and M3 await
separate exact-head owner approvals. Ledger/captures:
[docs/design/m3-wlc-portability/README.md](docs/design/m3-wlc-portability/README.md),
[`evidence/captures/README.md`](docs/design/m3-wlc-portability/evidence/captures/README.md).

- **Delivered (bounded M3/WLC-remaining scope only):**
  1. **Loading conventions and frozen snapshots (WLC-02/09)** —
     `js/workout/convention-summary.js` one label/explanation/coherent-draft
     owner; full convention controls, plain-language examples, reset and
     generated-metadata confirmation in `exercise-options.js`; setup-level
     `loadModel` override in `exercise-setups.js` + active setup overlay in
     `load-model.js`; every newly completed set freezes `calcVersion: 2`
     `calc` and later preference/catalogue edits never rewrite history or
     stamped rows. Generated external entries calculate `0` until confirmed;
     custom exercises use the same editable path; prefs validate/merge through
     backup sanitizer.
  2. **Independent L/R sides (WLC-03/05/11)** — compact paired default with
     deliberate Separate L/R per set/exercise for paired unilateral/alternating
     movements (`independent-sides.js`, `templates.js`, `set-mutations.js`,
     `set-sheet.js`, `workout.js`, `effort-picker.js`); L/R weight/value,
     side effort/failure, 44px visible completion checks, partial marker and
     retained swipe-delete action; seeding never invents completion and collapse
     is refused while side evidence exists; only completed side work counts
     (partial 20×2×10=400 kg, full 20×2×10 + 22.5×2×8=760 kg) in recap/Share/
     CSV/context; one-sided rows are non-working for automatic progression/PR.
  3. **Set options and rest scope (WLC-06/08)** — grouped controls with
     contextual L/R/plate visibility, effective rest + source label (per-set >
     warm-up > AMRAP > plan > remembered exercise override > tier), tempo
     prompt/validation, duplicate/insert above+below via storage-first rollback
     creating uncompleted copies that clear completion/PR/effort/failure/setup/
     snapshot while keeping entered values.
  4. **Historical corrections (WLC-12)** — `edit-saved.js` supports weight/reps/
     time/distance/RIR/RPE/type/sides/new sets/exercises plus per-lift convention
     and setup attribution; detached inline preview reports before→after volume/
     sets/exercises/PRs, material and comparability; only affected performed rows
     reseal; cancel is byte-identical; failed saves keep the draft.
  5. **Portability (WLC-13)** — additive CSV v2 convention/side/assist/band/
     tempo/setup/calc columns with compact and linked-row side import, duplicate/
     units/skipped preview and failed-save rollback (`csv-export.js`,
     `import-workout-csv.js`, `settings.js`); plan JSON v2 structured targets/
     notes with bounded original→used+reason report, v1 readable/newer refused
     (`program-json.js`); routine JSON v1 template-only import/export preview/
     duplicate/rollback (`js/routines/routine-json.js`, Plans `+` menu, routine
     menu); paste-plan JSON sheet routed through the same preview/confirm/save
     (`plan-paste-sheet.js`) with no auto-activation.
  6. **Training context v2 + AI exchange (WLC-13/portability)** —
     `training-context.js` v2 compact/detailed, 4/8/12/26-week or custom range
     ≤366 days, 13 inclusion groups, privacy flags/notes opt-in, explicit
     convention/workload facts, deterministic Markdown brief; existing one-click
     compact JSON download retained. `programme-exchange.js` prompt + JSON Schema
     draft 2020-12 + zero-adjustment example; managed Settings sheet
     (`training-context-sheet.js`) for JSON/Markdown downloads, brief/prompt/
     schema/example copy, schema/example download and inline range validation.
     No network/API/telemetry/runtime AI.
  7. **Visual evidence** — nine real-Chromium captures refreshed and inspected in
     `docs/design/m3-wlc-portability/evidence/captures/` (390×1000 Light and
     320×760 Studio dark 200%); review fixed invisible independent-side check
     icons, a misleading independent-row hint and the compact set-options layout
     (all controls fit within the original visible-height cap at 390×844 with
     44 px targets); protected heatmap files and Garmin PR #534 untouched.
- **Integrated local evidence:** `npm run verify` PASS — typecheck, version
  `0.23.0` mirrors, build `bb2367b0dc430` / precache
  `openhybrid-v122-h05c0ef1d9d70`, workflow/theme guards, **4,095 / 4,095 Node
  tests**, smoke. New `tests/m3_conventions_sides.test.js`,
  `m3_historical_corrections.test.js`, `m3_set_actions.test.js`,
  `m3_portability.test.js`; new
  `scripts/m3-logging-portability-browser-check.mjs` **PASS 58 checks** with
  nine refreshed/inspected captures; browser inventory now **81** checks.
  Full local `npm run preflight` **PASS — all 81 required browser checks in
  1041.2 s (concurrency 3; 3 timeout retries `volume-guide`,
  `ux-active-workout`, `finish-review` all passed on retry; no failures)**.
  `scripts/performance-baseline.mjs` retains its installed-identity assertion
  but queries `Page.getAppId` after the repeated legacy offline launches, since
  Chromium 159 cancelled a cached ES-module fetch on a later launch when the
  CDP command was attached before them. Android local attempt with the only
  installed JDK 26 and cached Gradle 9.1 failed `:app:compileDebugJavaWithJavac`
  (`JdkImageTransform`/`jlink` on android-36); exact-head PR Android verification
  passed in 1m53s on CI Gradle 8.13/JDK 17 (Required verification run
  `50497269356`; Workers preview build `a52340ff-32d4-477e-a80f-456c48289c00`
  deployed). Security scanning/CodeQL did not trigger on this stacked feature
  base; M1 PR #545 security/CodeQL are green and M3's scan awaits restack to main.
- **Next bounded task:** owner merges M1 PR #545 when ready, then restacks and
  reviews stacked M3 draft PR [#547](https://github.com/mjb96/openHybrid/pull/547)
  above the merged M1 head (running the main-only security/CodeQL scan); do not
  merge M1 or M3 without separate exact-head approval. Physical Android device and genuine Garmin FIT
  remain owner/device gates NOT RUN; M3 ledger lists honest CSV/AI limits and
  clipboard fallback.

## M1 data safety, storage and first-week baseline — reconciled draft PR #545 (`0.22.0`, schema v21, DB v5)

**Status: reconciled onto merged `main` `26e82a7b` (M2 `0.21.1`, PR #546) as
draft PR #545 on `opencode/m1-data-safety`; local integrated gates DONE,
exact-head CI and separate owner merge approval pending. No merge/deploy/tag/
release; physical Android and genuine Garmin FIT validation remain NOT RUN.**
Reconciliation merge commit `301bcb3e` resolves overlapping runtime/docs
semantically (M2 History pagination/plan preview/partial receipts/target sheet/
sticky header + M1 split storage/rollback/baseline). Ledger/acceptance matrix:
[docs/design/m1-data-safety/README.md](docs/design/m1-data-safety/README.md) +
[`evidence.json`](docs/design/m1-data-safety/evidence.json).

- **Delivered (bounded M1 scope only):**
  1. **OHB v1 streaming archive backup/restore** (`js/portability/backup-archive.js`,
     `legacy-backup-stream.js`, `export-service.js`, `auto-backup.js`,
     `settings.js`, `db.js` DB v4→v5 `backupStaging`, Android
     `ExportSafe`/`FileExportBridge`/`AutoBackupSafe`/`AutoBackupBridge`/
     `FileChooserTypes` + JVM tests). One `.ohb` file with bounded manifest-
     checksummed state/route/stream sections (gzip/identity), streaming
     browser/Android sinks, staged restore with preview/cancel/corrupt/rollback/
     snapshot semantics, legacy v2–v4 JSON streaming for oversized files; Data
     UI copy reconciled to OHB archive/`OHB or JSON`.
  2. **Split slice storage** (`js/state/split-storage.js`, `js/state.js`) —
     archived weeks + `activityRecordings` in separate `HybridStateSlicesDB`
     token slices, transactional legacy migration/retry/orphan cleanup/old-client
     merge/dirty saves, full-state Android mirror recovery; measured localStorage
     10y/500-FIT 4,766,155→42,768 chars, 15y/750 stress 7,155,764→52,021 chars
     (legacy 15y seed QuotaExceededError).
  3. **Immediate failed-write rollback** (`js/state.js`, `js/app.js`,
     `js/toast.js`, workout/History/effort/equipment/FIT mutations) — committed
     snapshot restore, success-toast suppression, central
     `app:state-save-failed` DOM/timer/side-effect reconciliation, draft
     retention/retry across mutation families.
  4. **First-week load baseline** (`js/metrics/training-load.js` +
     readiness/risk/dashboard/coach/recovery/progression consumers) — 28
     observed days / 8 loaded days / 21-day return gap evidence gate, calm
     `Building your baseline` readiness copy, risk load suppression and ACWR
     corroboration (spike weight 3; profile C preserved, D/E/G intact). 25
     inspected captures under `docs/screenshots/m1-data-safety/first-week/`.
  5. **Data-safety review hardening on integrated tree** — split markers/counts
     now fail closed (missing/invalid counts or malformed token/marker never
     treated as legacy/partial state); corrupt/missing archived slice rows fail
     closed with root bytes preserved and recoverable; stale-tab writes in a
     conflicting generation are refused before slices/root (clear reload toast) and
     cleanup retains the current root token; concurrent two-tab legacy boot is
     serialized with Web Locks and adopts the winning split generation;
     aborted IndexedDB transactions and root-after-slice commit failures roll back
     both live state and slice rows; restore staging quota exposes an honest
     "Device storage is full — the backup could not be staged" message; empty saved
     value stops in protected recovery. Failure-mode matrix in M1 ledger.
- **Integrated local evidence (reconciled tree):** `npm run verify` PASS —
  typecheck, version `0.22.0` mirrors, build `bcc3bb8b1fbcf` / precache
  `openhybrid-v122-hbd64ac7430a5`, guards, **4,070/4,070 Node tests**, smoke.
  `node scripts/m1-benchmark.mjs` PASS on integrated tree (10y/500-FIT real-UI
  OHB round-trip export ~3.09 MB, preview/restore/reload/re-export semantic
  streams/samples/laps/route/titles/state; 15y/750 stress; 71.52 MB legacy v4 UI
  import; refreshed `evidence.json`). `node scripts/m2-history-scale.mjs` PASS on
  integrated tree (2,576 → 60 rows / 2,404 DOM nodes, open 194 ms/render 111 ms,
  Show more 165 ms; refreshed M2 evidence). Cross-version legacy→M2 UI edits
  (rename + archived edit beyond page one)→M1 split migration passed 9/9
  (`evidence/cross-version-migration.json`). Focused M1/M2 checks passed:
  split storage, data safety, rollback, history large combined edit/failure/
  rename/calendar, first-week, plans-json, program-editor, ux-active-workout.
  Four M1 browser checks remain registered (inventory **80**). Final full local
  `npm run preflight`, Android Gradle tests/lint/debug and reconciled exact-head
  CI/security/Workers results are recorded on PR #545.
- **Next bounded task:** owner reviews/authorises exact PR #545 head merge after
  CI is green. M3 (Workout Logging and Portability completion) is stacked on the
  reconciled M1 branch with its own draft PR; do not merge M1 or M3 without
  separate exact-head owner approval. Remaining v1.0 blockers: WLC mandatory
  scope (M3 completion or owner waiver), Garmin PR #534 policy/reconcile, physical
  Android + genuine Garmin FIT device gates.

## M2 visual/UX, honest plan/receipt and History scale — MERGED (`0.21.1`, schema v21, DB v4)

**Status: MERGED and production-verified 19 December 2026.** Owner-approved
exact head `4afd4da4c9151f6aad995defae78dfe00dd673f5` (PR #546; Required
verification, CodeQL and Workers preview green) squash-merged to `main`
`26e82a7b9f4a36c3f1f8670e6aafff70a7d6d8a4`; merged tree matches approved head
tree. Post-merge Security scanning run `50471124308` passed. Production
`https://openhybrid.app` serves all **460/460** staged files byte-for-byte, cache
`openhybrid-v122-hd42f0cba4be6`, version `0.21.1`, build `b1c96fab1c337`;
production Chromium verification passed **38/38** checks (SW replacement/449
entries/offline, version/build, History pagination/search/filter/calendar,
active sticky header, target sheet 320 dark 200%, programme JSON
preview/cancel/duplicate, partial receipt basis). Evidence:
[production-verification.json](docs/design/m2-ux-fixes/evidence/production-verification.json).
No tag/release/APK/AAB published; physical Android and genuine Garmin FIT remain
NOT RUN.** Ledger:
[docs/design/m2-ux-fixes/README.md](docs/design/m2-ux-fixes/README.md).

- **Delivered (bounded M2 slice only):**
  1. **Target sheet 200%** (`js/program_builder.js`, `css/programs.css`) —
     bounded flex sheet with scrollable body, fixed header/actions, 44px close,
     auto-fit grid stacking single-column at 320/390 × 200% with unclipped
     placeholders (`program-editor-browser-check`).
  2. **Active sticky header scroll** (`js/workout.js`, `css/styles.css`,
     `css/brand-consistency.css`) — opaque bordered band with
     `isolation:isolate`/no blur, live ResizeObserver `--cockpit-sticky-offset`
     (card/row scroll margins + dock clearance), and header-snap reveal so the
     scrolled card heading is never partially clipped by the band.
  3. **Partial-session receipt honesty** (`session-comparison.js`,
     `session-recap.js`) — `setsMatch`/`partialSide`/`basis`; volume `%`
     suppressed when set counts differ and `Partial session · 1 of 10 sets
     logged` basis stated, exact deltas kept; matched sets keep `%`.
  4. **Share Studio spec reconciliation** (`docs/design/share-studio.md`) —
     owner-confirmed shipped defaults Summary + Portrait 1080×1350 + Dark + all
     content on + All exercises retained; docs/readiness records updated with
     **no runtime/prefs change**.
  5. **Programme JSON preview/duplicates** (`js/programs/program-json.js`,
     `js/app.js`, `js/ui/confirm-modal.js`) — `inspectPlanFile` adjustment
     report (`original → used — reason` for every clamp/drop/coercion),
     duplicate fingerprint warning with explicit **Import another copy** /
     **Cancel**, v1 round-trip preserved, storage-first save with rollback and
     zero writes on cancel/failure.
  6. **History DOM scale** (`js/activities.js`, `css/styles.css`) — 60-row
     pagination with `Show more`, visible/total count and focus handling;
     filters/search/calendar/day sheet still over full history; measured
     2,576 activities → 60 rows / 2,404 DOM nodes vs 38,675 (−93.78%), open
     158 ms (124 ms render), all rows reachable; `scripts/m2-history-scale.mjs`
     evidence in `docs/design/m2-ux-fixes/evidence/history-scale.json`.
  7. **Host CSP observation** (`docs/design/m2-ux-fixes/HOST_CSP_OBSERVATION.md`)
     — Cloudflare edge beacon.min.js blocked by strict CSP documented as host
     configuration; no CSP/runtime relaxation or telemetry added.
- **Inspected captures:** 8 screenshots + `geometry.json` under
  `docs/screenshots/m2-ux-fixes/` (target sheet 320-dark-200 / 390-light,
  active header 390 dark/light + 320-dark-200, partial receipt 390 dark/light +
  320-dark-200); all zero overflow, no page errors.
- **Local gates:** `npm run verify` PASS — typecheck, version `0.21.1` mirrors,
  build `b1c96fab1c337` / precache `openhybrid-v122-hd42f0cba4be6`, guards,
  **4,031/4,031 Node tests**, `SMOKE OK`. Full `npm run preflight` PASS —
  **76/76 required browser checks in 886.3 s** (concurrency 3, 2 timeout
  retries: `settings-scroll-browser-check` 180 s → pass retry 192.6 s and
  `jt-shed-simplified-browser-check` 180 s → pass retry 186.2 s). Android local
  Gradle `testDebugUnitTest lintDebug assembleDebug` BUILD SUCCESSFUL (52 tasks,
  final tree; assets `0.21.1` / `b1c96fab1c337`). Focused checks passed
  (`program-editor`, `plans-json`, `history`, `ux-active-workout`, `rest-timer`,
  `share-studio`, `touch-target`, `contrast-audit`); `scripts/m2-history-scale.mjs`
  PASS. Eight captures + `geometry.json` regenerated and inspected from the
  final tree (`overflow: 0`, no page errors; 320/200% receipt capture scrolled
  comparison into view). New `history-show-more` intent declared (registry now
  412; `AGENTS.md` synced); entry-doc backtick references to the host beacon filename rewritten as
  beacon prose so the doc-link guard passes. Draft PR number/head
  and exact-head CI/security/Workers results are recorded on the PR.
- **Next bounded task:** owner merges M1 (`opencode/m1-data-safety`, `0.22.0`)
  and/or M2 (`opencode/m2-ux-fixes`, `0.21.1`) after exact-head CI and explicit
  approval. Remaining v1.0 blockers unchanged: WLC mandatory scope (deliver or
  owner waiver), Garmin PR #534 policy/reconcile, physical Android + real Garmin
  FIT device gates, §18.7 schemas/routine JSON/AI examples and CSV convention
  richness (portability milestone). Share Studio owner decision recorded; no
  runtime default change.

## v0.21.0 merged + v1.0 readiness review package (docs-only draft PR) · 19 December 2026

**Status: `0.21.0` merged and production-verified; v1.0 readiness review
package complete on branch `opencode/v1-readiness-review` as a docs-only draft
review PR (not merged).** Merged `main` baseline is
`d58d34632973ae55108ff7f5dff2f35fbb012043` (public version `0.21.0`, internal
build `b3d1883c87f06`, precache `openhybrid-v122-hfc8945468dd6`, schema v21,
IndexedDB v4). No runtime, schema, migration, precache or design-system file is
changed by the review package; restored heatmap files
(`js/home/body-paths.js`, `js/home/body-heatmap.js`, `js/analytics/anatomy.js`,
`NOTICE.md`) were not edited. Garmin draft PR `#534` was inspected read-only and
not modified, rebased or merged.

**Phase 1 — `0.21.0` merge/deploy verification (complete; device gates NOT RUN)**
- Owner-approved exact head `a3f267ac99ca8ebd43b6c7c316f0885e2bfcbdf1`
  squash-merged via [PR #543](https://github.com/mjb96/openHybrid/pull/543) as
  `d58d34632973ae55108ff7f5dff2f35fbb012043`; merged tree
  `adab3b65980ee602c996b73f3158052ddb675a98` equals approved tree.
- Post-merge Security scanning run `50440036180` on `d58d3463` completed
  `success`.
- Production `https://openhybrid.app` serves **461/461** staged allowlist files
  byte-for-byte (15/15 forbidden internal paths return 404), cache
  `openhybrid-v122-hfc8945468dd6`, version `0.21.0`, build `b3d1883c87f06`;
  production `sw.js` SHA-256
  `273efc74ab383c0f9b45edac7eefaf624d264dbc3d6e5666012f87ccd31fe395` matches
  `origin/main`.
- Production Chromium verification **44/44 checks, 0 failed**: SW
  registration/activation, seeded previous-release cache replacement, 449
  cached entries, reload controlled, offline reload/Settings/Progress,
  Settings/About/version/build, synthetic History rename persisted without
  mutating source title, FIT attach with no duplicate History row, attached F45
  detail/primary 2×2 metrics/dense HR chart 239/239 px visible/scrub/fullscreen/
  data table, detach preserving logged set and cleaning link/stream, standalone
  running FIT + pace chart, restored 19-muscle heatmap (2 SVGs/67 regions/
  19 options/3 filters/5 swatches), active workout suggestion/log/rest/finish/
  receipt, Progress after logging. Evidence:
  `docs/design/v1-readiness/evidence/phase1-production-verification.json` + log;
  production captures in `docs/screenshots/v1-readiness/production/`.
- Host observation: Cloudflare edge injects its beacon script into production HTML
  and strict CSP blocks it (one console error, filtered for app assertions).
  Host dashboard configuration only; never relax CSP or add telemetry.
- **No APK/AAB/tag/release/Connect IQ submission; physical Android and real
  Garmin FIT validation remain NOT RUN.**

**Phase 2 — v1.0 readiness review package (complete; docs-only draft PR)**
- 13 deliverables under `docs/design/v1-readiness/` + indexed 200-PNG gallery
  `docs/screenshots/v1-readiness/README.md`; start at
  `docs/design/v1-readiness/README.md`. Reusable synthetic audit scripts are in
  `docs/design/v1-readiness/tools/`; evidence JSON/artifacts in
  `docs/design/v1-readiness/evidence/`.
- Executed on merged `d58d3463` in real Chromium/Node with fictional synthetic
  data only: journeys A–G **57/57 checks**, 22 captures, 1 finding
  (`V1-FIRST-WEEK-ESCALATION`); visual **146 captures**, 13 modes, **0
  horizontal overflow / 0 surface errors**; surface **57/57 checks**, 16
  captures + 4 actual exported Share Studio PNGs (dims/bytes/SHA-256);
  data-integrity **32/32 checks** (migration v18→v21, corrupt recovery,
  envelope v4 backup/merge, quota failure, disabled Running history retention,
  offline); performance medians to 10y/500 FIT/180,500 samples + backups/FIT
  parse. Production Phase 1 run separate.
- **Verdict: NOT READY to tag `v1.0.0` today.** All findings/P0–P2/owner
  decisions are in `docs/design/v1-readiness/FINDINGS.md`:
  - **P0 `V1-BACKUP-RESTORE`:** complete `10y-500fit` backup exported
    125,258,142 bytes (119.46 MB, 500 streams/180,500 samples) then refused by
    own restore ("OVER THE 60 MB IMPORT LIMIT") in 16 ms — own backup not
    self-restorable.
  - **P1 `V1-FIRST-WEEK-ESCALATION`:** beginner after one normal 4-set first-week
    session sees "Overtraining risk — back off" and readiness 15/100; profile C
    genuine spike escalation works and must be preserved.
  - **P1 `V1-QUOTA-ROLLBACK`:** 500-FIT state reaches 4,769,554 localStorage
    chars near ~5M quota; forced quota failure leaves live/DOM completed 1/4
    while stored 0 until reload (honest toast exists; stored truth recovers).
  - **P1 `V1-WLC-SCOPE-INCOMPLETE`:** mandatory WLC milestone partial
    (conventions/side UI/set-options/correction/portability richness); owner
    must deliver or explicitly waive before v1.0.
  - **P1 `V1-DEVICE-GATES`:** physical Android and real Garmin FIT **NOT RUN**.
  - **P1 `V1-GARMIN-PR-BLOCKED`:** draft PR #534 head `62224072` base `53f6d2c2`
    (`0.14.0`), version `0.15.0`, **12 content conflicts**, hardware Scenarios
    A–F NOT RUN, no Connect IQ store submission, proprietary Companion SDK
    2.4.0/AGPL decision open, duplicate-FIT/rest-ownership policy needed with
    `0.21.0` FIT import; not ready to merge. Read-only review in
    `docs/design/v1-readiness/GARMIN_READINESS.md`.
  - **P2:** target sheet 320/200% clipping (`V1-TARGET-SHEET-200`), sticky
    header scroll bleed (`V1-ACTIVE-HEADER-SCROLL`), partial-session receipt
    comparison (`V1-RECEIPT-COMPARISON`), Share Studio shipped default
    (Summary+Portrait+All) vs spec Story/up-to-5 (`V1-SHARE-DEFAULT-DRIFT`),
    CSV/context/programme portability richness (`V1-CSV-CONVENTION-LOSS`,
    `V1-PROGRAM-JSON-SILENT`), History DOM growth (`V1-HISTORY-DOM`), host
    beacon CSP observation.
- **Documentation reconciled:** active statuses corrected in `ROADMAP.md`,
  `docs/IMPROVEMENT_ROADMAP.md` (top current delivery view, §27, session log),
  `docs/versioning.md`, `docs/design/v0.21-activity-history/README.md`,
  `docs/design/share-studio.md`, WLC/PTI/Adaptive ledgers and current review
  package; session log trimmed to last ten entries with 12 older entries moved
  verbatim to `docs/ROADMAP_ARCHIVE.md`. Historical branch evidence preserved.
- **Evidence integrity:** 200 PNGs = 8 production + 22 journeys + 146 visual +
  16 surface + 8 share; review scripts use synthetic fixtures only and set
  reduced motion. No owner health data, credentials, real FIT files, routes or
  photos were used or committed. Physical Android/real-Garmin device gates
  remain **NOT RUN**; no simulated result is labelled device acceptance.
- **Draft review PR / CI:** branch `opencode/v1-readiness-review` from
  `origin/main` `d58d3463`; draft PR against `main` opened for owner review.
  Exact final review head and its `Required verification` result are recorded
  on the PR; do not merge without owner approval of that exact head. Review PR
  is docs-only and must not be merged automatically.

**Next bounded task (recommended — owner authorization required)**
Write and approve a bounded Milestone 1 specification covering (1) large-backup
self-restore policy + export→restore round-trip at `10y-500fit`, (2) quota-safe
state footprint + immediate failed-write rollback, (3) minimum-history guard/
"building baseline" copy for first-week risk/readiness preserving profile C.
Then implement in focused PR(s) on existing owners with failing tests first,
updated evidence/gallery, full `npm run preflight`, exact-head CI and owner
approval. Owner decisions also needed on WLC remaining scope, Share Studio
default, portability sequencing, Garmin v1 scope, and scheduling the physical
Android + real-FIT device session. See `docs/design/v1-readiness/RECOMMENDED_ROADMAP.md`.


## Activity History & Garmin FIT Import — owner-review refinement pass (0.21.0, schema v21, DB v4) · 19 December 2026

**Status: targeted owner-review quality and data-integrity pass implemented
locally on draft [PR #543](https://github.com/mjb96/openHybrid/pull/543) branch
`opencode/v0.21-activity-history`; not merged.** Base is merged `main`
`ff0ae4fe38ad9102f22823125f29c5afe663c9d0` (0.20.0). Previous branch head was
`36da8393cce5c3cd75990b9599373a7d3baa17c8`; the refinement implementation head
`b4698c5c63e5e3dcd22871aea190daee6ba56a24` passed its exact-head Required
verification (run `50437126906`: Classify, Web static verification, Browser
checks 1/3–3/3, Android verification and Required verification aggregate;
CodeQL passed; Workers preview built/succeeded; Security scanning run
`50437126869` Analyze JavaScript passed). This docs/evidence follow-up is the
final branch head; its exact-head CI is authoritative and merge requires owner
approval of that exact SHA. Public version **0.21.0**, internal build identifier
**`b3d1883c87f06`**, precache cache **`openhybrid-v122-hfc8945468dd6`**, schema
**21**, IndexedDB **4**. Garmin draft PR #534 and unrelated worktrees were not
modified. The restored pre-#541 Body Muscles heatmap files
(`js/home/body-paths.js`, `js/home/body-heatmap.js`, `js/analytics/anatomy.js`,
`NOTICE.md`) were **not modified** in this pass.

**What this refinement pass delivers**
- **Editorial activity detail redesign:** compact sticky nav header; content
  header with title/date/classification/device and Share + overflow (`•••`);
  Repeat workout, Rename workout, Edit, Change activity type, Save as routine,
  Detach sensor recording and Delete live in the contextual overflow. F45/HIIT/
  functional hierarchy: flat 2×2 primary metrics (Duration/Calories/Avg HR/Max
  HR) → large interactive HR chart (239/239 px visible in 390×844 initial
  viewport; was 0–27 px) → HR zones → visual aerobic/anaerobic TE 0–5 scales →
  intervals/laps → collapsible Additional statistics → Recording information;
  attached F45 keeps the History row's strength classification and logged
  workout while using the conditioning sensor hierarchy. Sport-specific
  prioritisation for running (Duration/Distance/Avg pace/Avg HR), cycling
  (Duration/Distance/Avg speed/Avg power), strength (Recorded sets first),
  motocross (non-human Recorded distance + motorised note; zero-only power/
  cadence charts hidden), multisport and others. Bordered tile wall, redundant
  “REAL RECORDED TIMESTAMPS”/“timestamp-accurate” labels and single-option
  selectors are removed.
- **Sensor chart refinement:** dense series (>24 points/>30 raw samples) drop
  persistent per-point markers; clean continuous line + subtle area fill;
  single focused active marker/cursor during inspection; genuine HR dropouts/
  missing-record gaps and peaks preserved (min/max envelope + true endpoints);
  metric-specific theme colours (`data-chart-metric`: HR, pace, speed,
  elevation, power, cadence, temperature); readout stays below the graph with
  keyboard/pointer scrub, data table and full-screen; dense styling isolated to
  `.ichart--dense`/`.actd-ichart` so sparse Progress charts keep existing dots.
- **Realistic synthetic interval HR fixtures:** `scripts/lib/fit-fixture.mjs`
  adds stateful first-order interval HR response with breathing noise, sensor
  dropouts and missing-record gaps. F45 now has 3-min warm-up + repeated 45s
  work/45s recovery blocks with 2 HR dropouts + 1 missing-record gap (356
  samples, 343 HR, avg 146/max 177/min 92, repeated peaks/recoveries);
  `functionalNoDistance` has 60s work/recovery circuit rounds + dropouts (88
  samples, 83 HR, avg 130/max 154). Artificial ascending-staircase functional
  fixture removed; tests assert peaks/recoveries/dropouts/gap breaks/downsampling.
- **Reimport data integrity:** new pure `js/activities/recording-reconcile.js`
  compares summaries (channels/metrics/conflicts/richness) and merges metadata
  + IndexedDB streams non-destructively — timestamp-union samples, saved values/
  channels/laps/sets/events/route/developer metadata win on overlap/conflict,
  incoming-only data enriches; explicit `replace` is destructive sensor-data
  replacement only by user choice. `commitFitImportActions` reads prior streams
  before mutation, preserves titles/notes/classification overrides/links/
  attachments/logged exercise evidence, defaults duplicate conflicts and
  alternate exports to skip, surfaces safe Update vs explicit Replace options,
  and reports `rollbackFailed`/`rollbackErrors`/`cleanupErrors` honestly on
  interrupt/failed restoration. Recording identity seed excludes sample/lap/set
  counts; `findAlternateRecordingMatches` detects alternate exports (start
  window/sport/duration/device product) as potential saved-recording matches
  without silent duplicates or unrelated merges.
- **Classification consistency:** shared `reconcileRecordingType` powers both the
  editor's Change activity type action and FIT preview/update: standalone ids
  move `run:`/`strength:`/`activity:` with custom titles; owned run-session
  projections are created/updated/removed with no stale totals; strength
  `gymStats` reconcile without touching logged sets/notes; attached recordings
  preserve logged evidence and links; logged run rows only let run-like attached
  recordings refine their type. Tests cover run→functional, functional→run,
  run→motocross, cycling→motorised, attached strength recording, editor+preview
  paths and browser Change activity type persistence/run restoration.
- **Local real-FIT diagnostic:** `npm run fit:diagnose -- <file.fit> [--json]`
  (`scripts/diagnose-fit.mjs` + `scripts/lib/fit-diagnostic.mjs`) reports
  privacy-safe sport/sub-sport, supported/unsupported FIT messages and record
  channels, available metrics (presence/counts), parsed vs persisted samples/
  channels, chart coverage (points/raw/gaps/downsampling), HR zones/TE,
  pause/interval/step/set/lap evidence, persistence/render coverage and explicit
  `losses` between parse → persist → render. Never prints paths/file names/
  titles/notes/serials/GPS coordinates/values; synthetic fixtures remain distinct
  from genuine Garmin/device acceptance; no real FIT committed.
- **Evidence:** `scripts/activity-history-redesign-capture.mjs` produced
  like-for-like 38-capture before (detached `36da8393` + updated fixture) and
  after sets in `docs/screenshots/v0.21-activity-history/redesign/{before,after}`
  (same realistic fixtures; 0 overflow; F45-attached chart visibility 0/203 →
  239/239 px, all sport details 239/239 px), plus actual 1080×1200 exported
  share PNGs. Main gallery refreshed with `scripts/activity-history-capture.mjs`
  (50 captures + 2 exported share PNGs + 10 untouched heatmap captures, 0
  overflow). Representative Light/dark/320/412/200% details, standalone/
  attached F45, functional, strength, running, cycling, motocross, charts
  (scrub/expanded/pace), share exports and restored heatmap were opened and
  inspected.

**Local verification (on this refinement tree)**
- `npm run verify` **PASS** — typecheck, version mirrors 0.21.0, regenerated
  build-id `b3d1883c87f06` / precache `openhybrid-v122-hfc8945468dd6`, workflow/
  theme guards, **4023/4023 node tests** (including new `fit_diagnostic` and
  expanded reimport/classification/chart/detail tests) and `SMOKE OK`.
- Full `npm run preflight` **PASS** — `verify` completed (typecheck, version 0.21.0 mirrors, build-id/precache checks, workflow/theme guards, Node suite, `SMOKE OK`) then all **76/76 required browser checks** passed in **963.0 s** (concurrency 3; 4 timeout retries `session-outline-browser-check`, `backup-import-browser-check`, `routines-browser-check` and `library-browser-check` all passed on retry).
- Focused checks during work passed: `activity-history-browser-check`
  (new header/menu/primary/hierarchy/dense chart/chart visibility/duplicate
  preview/classification UI/rename/share/detach/delete+Undo/200% geometry),
  `history-browser-check`, `edit-saved-browser-check`,
  `progress-hub-browser-check`; doc link/facts checks.
- Android local Gradle 9.1.0 / JDK 21 / `ANDROID_HOME`:
  `testDebugUnitTest lintDebug assembleDebug` **BUILD SUCCESSFUL in 7 s**
  (52 actionable tasks, 8 executed/44 up-to-date), merged debug manifest
  `versionName="0.21.0"`. Local-only debug artifact; no distributed APK,
  versionCode or release-ledger change.
- Docs/ledger updated: design ledger, FIT matrix (real-Garmin diagnostic vs
  synthetic coverage), migration/backup rollback/merge contract, contracts,
  architecture, gallery README, roadmap session log, this handoff, generated
  `js/build-info.js` and `sw.js`; navigation intent count now **411**
  (`change-activity-type` declared; AGENTS updated).
- Draft PR / exact-head CI: draft PR [#543](https://github.com/mjb96/openHybrid/pull/543) refinement implementation head `b4698c5c63e5e3dcd22871aea190daee6ba56a24` passed exact-head Required verification run `50437126906` (Classify, Web static verification, Browser checks 1/3–3/3, Android verification, Required verification aggregate) and Security scanning run `50437126869` (Analyze JavaScript); CodeQL passed and Workers preview build `fd22c0c5-4ce9-4884-adfe-2e5beba15763` succeeded. This docs/evidence follow-up is the branch head; its exact-head CI is authoritative and merge requires owner approval of that exact SHA.

**Open / next**
- Exact-head Required verification on the draft PR is authoritative; merge
  requires owner approval of that exact head SHA. No merge, deploy, tag,
  publish or signed release.
- **Real Garmin/device validation remains NOT RUN:** synthetic binary fixtures
  are not genuine Garmin hardware acceptance. The owner can run the local
  privacy-safe diagnostic on their own real FIT file with
  `npm run fit:diagnose -- <path-to-private.fit>` (do not commit the file);
  physical Android/device acceptance remains a human/device gate.
- Earlier v0.21 baseline delivery (restored heatmap, naming, FIT engine,
  streams/schema v21/DB v4, share privacy) remains valid; full historical
  baseline evidence is in
  [ledger](docs/design/v0.21-activity-history/README.md) and git history.

## Progress & Analytics 2.0 — merged and production-verified (0.20.0) · 19 December 2026

[PR #541](https://github.com/mjb96/openHybrid/pull/541) squash-merged
Progress & Analytics 2.0 as `e9a1a5a9176c132d7c27e2179d82d7e475735914` from the
owner-approved exact head `41e73573f1267c251acb86d00c9a6d41b00aa362`; the
merged tree `9cd5f409adb03c4dea8ecc104417272035bddbcd` matches the approved head
and sits above merged `main` `9cb721837b318449f12350708d6350eba43c4427`
(`0.19.0`). The release is **0.20.0** MINOR (internal build `bef33ba6394bd`,
precache `openhybrid-v122-hcaa439e7840f`). It preserves Training Intelligence,
the logger, schema v20, local-first storage and all existing band routes/owners.
Exact-head Required verification [50385532091](https://github.com/mjb96/openHybrid/actions/runs/50385532091)
and Security scanning [50385531992](https://github.com/mjb96/openHybrid/actions/runs/50385531992)
passed on `41e73573`; post-merge Security scanning
[50396213834](https://github.com/mjb96/openHybrid/actions/runs/50396213834)
(Analyze JavaScript) passed and the Cloudflare Workers production build
[d01e599d-f7dd-4d70-a059-ba732daa12b6](https://dash.cloudflare.com/9b587b2823b7d00089cccb50fb8a7809/workers/services/view/openhybrid/production/builds/d01e599d-f7dd-4d70-a059-ba732daa12b6)
succeeded. Production `https://openhybrid.app` serves all **450** staged files
byte-for-byte at version `0.20.0`, build id `bef33ba6394bd` and worker cache
`openhybrid-v122-hcaa439e7840f`; a production Chromium smoke verified the
active worker, all 433 required precache entries, Settings → App & support
metadata, update cleanup of a seeded previous-release cache and offline
reload/Settings navigation with zero page errors. No tag, signed APK publication
or formal release was created. Physical Android acceptance remains **NOT RUN**.

**Audit, research and ledger.** Phase 1 audit found the data layer complete but
the landing visually flat; two real defects were fixed (records-sheet canonical
kg e1RM printed with a `lbs` label; direct set records showing raw ISO dates)
and focus restoration ambiguity was removed via explicit `data-band-origin` /
`data-date`. Phase 2 reviewed publicly documented apps and exercise-science
evidence (ACSM 2009 progression, Plotkin 2022 volume-vs-load, Schoenfeld 2017
and 2025 volume/frequency dose-response, RIR accuracy, ACWR criticism),
separating measured values, estimates and heuristics. Three directions were
rendered and inspected; Momentum was chosen and refined. The complete owner
feedback + supplementary requirements ledger, research, calculation matrix,
implementation ownership, gallery and acceptance matrix live in
[Progress & Analytics 2.0 ledger](docs/design/progress-analytics-2/README.md)
and [before/after gallery](docs/screenshots/progress-analytics-2/README.md).

**Delivered (all four design slices in this PR; slice 5 deferred).**
- **Ranges & persistence:** `js/analytics/ranges.js` orders `7D 30D 3M 1Y All`
  with 30D default; 7D resolves to rolling today−6..today and previous 7 days,
  custom inclusive local start/end dates validate inline (Start/End capped at
  today) and compare with the preceding equal window. Additive optional
  `settings.ui.progress.range` persists presets/custom via `customize.js`,
  repairs/normalises imports and merges additively; dashboard, hub, Set effort,
  Muscle load and Strength drilldown inherit the range. Daily weekday buckets
  cover 7D/short custom windows; sparse/rest days stay honest.
- **Momentum hub & interaction:** `progress-overview.js` +
  `views/view-progress-overview.js` refine the approved Momentum hero; the
  four-cell period summary lives inside the hero exactly once and omits the
  active headline metric (Volume detail remains a 44px action); metric chips
  (`Volume|Sets|Sessions`) persist `settings.ui.progress.storyMetric`. Featured
  latest achievement plus supporting rows with gain pills, collapsed method and
  no repeated kind labels replace the old record grid. Pinned exercises read
  the existing `settings.favouriteExercises` (no new store) via the canonical
  `buildExerciseDetailModel`, showing sparkline/latest/change and opening the
  same drilldown; Pin to Progress is in exercise analytics with focus and live
  announcement.
- **Original anatomy & muscle depth (final pass refined):**
  `js/analytics/anatomy.js` is refined original inline SVG front/back artwork
  (200×420 per view; natural silhouette/proportions with shoulder/torso/limb
  transitions and muscle contours, 19 canonical muscle keys, mirrored left-side
  paths, pointer-addressable regions with hover titles and selected state,
  readable inactive muscles on dark surfaces, accent-stroke/soft-glow selected
  state, and decorative mode; the SVG is `role="img"` with the 44px native
  19-muscle select/filter chips as the keyboard/screen-reader equivalent
  instead of tiny sub-44px focusable SVG controls) shared by
  `js/home/body-heatmap.js` and canvas heat rendering; the earlier vendored
  SVG-path module was removed and `NOTICE.md` retains historical Apache-2.0
  attribution. The large overview
  Training map adds All/Direct/Assisting filter, 19-muscle select, direct vs
  assisting split, previous-period sentence, 8-week trend, contributing
  exercises and exact contributing workouts; `muscles.js` adds those credits,
  contributors, activity ids and aligned weekly history. Credit weights remain
  labelled heuristics; no optimal-volume red/green claim is shown.
- **Reusable interactive charting (final pass refined):**
  `charts/chart-geometry.js` and `charts/interactive-chart.js` provide nice
  axis geometry, zero-baseline/rest support, previous-period overlay, PR
  markers, pointer/touch scrub (`touch-action: pan-y`, no scroll hijack),
  keyboard arrows/Home/End/Enter, a compact static inspection readout below the
  plot (date/value/PR, previous/delta context and action; no floating overlay
  or ResizeObserver; expanded order plot → readout → hint → data table), split
  pointer/keyboard hint spans with keyboard-only copy hidden on touch-only
  interfaces, `<details>` data table and a full-screen DOM dialog with
  Escape/focus restore/backdrop. Bound in the hub and exercise analytics;
  reduced motion disables dot transitions. Redundant direction arrows beside
  signed percentages were removed from new Progress surfaces.
- **Records & exercise analytics (final pass refined):**
  `records-sheet.js` adds summary stats, featured latest achievement, gain
  indicators, collapsed methodology explaining setup/convention separation,
  estimated/direct distinction, display-unit conversion, wrapped names, setup
  labels, one table row per lift + setup bucket + calculation convention
  (labels only on collision), and exact setup/cohort/date navigation from
  featured/table/feed/Progress/compare records while keeping table/feed/search
  hooks. Historical record navigation resolves archived/unrecognised setups
  read-only and opens the full bucket when out of range. `exercise-detail.js` +
  `views/view-strength-entity.js` scope history/trends/PRs/set records to the
  active setup bucket (mixed entries fail closed), are chart-led with
  `7D/30D/3M/1Y/All` + custom label, setup-context copy when configured,
  prominent latest session/e1RM change (no duplicate arrow)/relative-strength
  estimate, metric switch, previous-best line/PR markers,
  scrub/compact readout/fullscreen/data table, responsive 2×2 summary strip
  keeping `102.5kg × 5` unbroken, Performance read coaching context, Direct set
  records, Pin to Progress and Share chart (`drawExerciseProgressCard` paints
  already-display-unit volume once, rounds set-record weights through the
  display formatter and labels range + setup). The redundant bottom
  Open-latest-session jump was removed; the readout action opens any selected
  session.
- **Compare periods (final pass refined):** pure `period-compare.js` + managed
  `compare-sheet.js` (`sheet/progress-compare`) compare selected/previous/preset
  periods, programme activations and custom dates: equal-window or per-week
  normalisation, totals/rates/average session/active days/volume/run distance,
  activation adherence projected from the current schedule (explicit reason
  when unavailable), Comparable strength restricted to the exact canonical
  exercise + equipment setup bucket + calculation convention with ≥2 dated
  sessions in both periods (mixed/malformed setup lift entries excluded and
  noted, archived/unrecognised setup labels retained, legacy unstamped sets
  separate), muscle share deltas, PRs from the complete `allEvents` index
  (never truncated to the 60-row feed) and method notes. Selection changes
  repaint results without losing focus; custom dates validate inline;
  Escape/backdrop/Close restore focus. Destinations
  `open/close-progress-compare`, `share-exercise-progress`, `pin-exercise`,
  `custom-range-*`, `map-muscle`, `muscle-filter`, `grouping`, `focus`,
  `range` are declared in `js/navigation/destinations.js` (intent registry now
  **406**; AGENTS updated).
- **Final targeted quality & correctness pass (equipment comparability
  release blocker + review):** new shared `js/analytics/comparability.js`
  adapter exposes setup bucket keys, archived/restored/unrecognised historical
  labels, active setup context, alias-combined uniform-setup grouping
  (mixed/malformed entries fail closed) and exercise+setup+convention strength
  keys. `strength/pr-index.js` emits PR events/rows per canonical lift + setup
  bucket + calculation cohort, skips mixed entries, preserves legacy event
  shape and adds `allEvents` so range/period consumers are not limited by the
  presentation feed. Pinned exercises, exercise analytics, Main exercises/All lifts,
  Record book/feed and compare-period results are setup-aware and labelled;
  pinned trends, exercise analytics and Main exercises scope to the active setup
  and latest calculation convention so charts/PRs/set records/change claims never
  cross legacy vs frozen loading conventions.
  v0.19 logger/engine/saved-recap PR baseline behaviour is untouched.
  `exercise-detail.js` fixes set-record lbs rounding; the exercise share-card
  volume double-conversion bug (and 0.00-style conversion drift) is fixed and
  tested, with exported PNGs inspected. Correctness review added regression
  coverage for 7D/custom boundaries, zero vs missing, denominators zero,
  partial/unequal windows, warm-ups, edits/deletes, muscle totals (shares sum
  to 100; direct+assisting=total), e1RM vs direct set records, current-schedule
  adherence projection, complete PR events beyond the feed limit, and
  exported/displayed unit consistency.
- **Independent source-review final correctness pass:**
  record-book all-time rows, best e1RM/date and PR counts are isolated per
  canonical lift + exact setup bucket + calculation convention (incompatible
  conventions cannot compete; convention labels appear only on collision so
  legacy UX/event shape stays compatible; row best/date/value matches the exact
  detail bucket). Every featured achievement, table row, PR feed item, Progress
  record card and compare-sheet PR action carries serialized setup bucket,
  cohort and date; routing/entity state preserves them, exercise detail resolves
  archived/unrecognised setups read-only and exact cohort, shows `Record context
  · … (archived) · … convention` + “active setup was not changed” when context
  differs, opens the full bucket for out-of-range records, and never mutates
  active equipment preferences (ordinary exercise links keep active-context
  behaviour). Activation comparisons remove the silent 370-day adherence cap
  (60-week/413-day run counts all 60 planned weeks) and use one
  `effectiveWeekActivationId`/`slotActivationId` membership rule for the
  activation list, slot-index dedup (legacy vs stamped overlapping same-date
  sessions kept distinct while legacy copies still dedupe), adherence
  logged-date set and PR event attribution; activation PR counts require event
  membership and adherence still projects only the current schedule. Covered by
  new 7-test `tests/progress_final_pass.test.js`; `scripts/records-browser-check.mjs`
  now drives rendered historical navigation between active Home dumbbells and
  archived Commercial gym records via table, Progress record card and PR feed,
  including out-of-range full-bucket evidence and localStorage active-preference
  invariance. PR description build/cache identifiers refreshed to the final head.
- **Consistency, photos & cohesion:** `views/view-year-heatmap.js` shows the
  compact 53-week annual strip, active-weeks/longest-streak facts and quarter
  tabs (3 months visible, all 12 grids/day buttons retained) shaded by measured
  time trained only. `js/ui/photo-viewer.js` adds Side by side / Split view with
  a 44px reveal range and dated badges while keeping local IndexedDB ownership
  and edit/delete flows. Progress and exercise share canvases reuse existing
  `CARD_*` colour constants. `css/brand-consistency.css` and appended
  token-only `css/progress.css` rules bring the Momentum language to every
  Progress section/detail screen with no new stylesheet, font, dependency or
  theme literal; build-id/precache regenerated (`bef33ba6394bd` /
  `openhybrid-v122-hcaa439e7840f` in `sw.js`).

**Evidence (reviewed tree).** `npm test` passed the full Node suite
(3,951 tests, 3,951 pass, 0 fail; including the 17-test `tests/progress_analytics_2.test.js`,
new 11-test `tests/progress_comparability.test.js`, and updated
`tests/exercise_range_handoff.test.js`). `npm run typecheck`,
`npm run version:check` (`0.20.0` mirrors), `npm run build-id:gen` /
`npm run precache:gen` passed and reported the tree up to date
(`bef33ba6394bd`, cache `openhybrid-v122-hcaa439e7840f`). Extended
real-browser contracts passed directly on the final tree:
`progress-hub-browser-check.mjs` (7D persistence+reload, custom
validation/six-day buckets, keyboard + pointer chart scrub/fullscreen,
inspection readout below plot/no overlay, split pointer/keyboard hints, records,
19-key anatomy map tap/filter/select, pin→Progress→unpin flow, compare-sheet
options/switch/activation/custom validation/focus return/table fit, exercise
detail readout session action, no redundant latest-session jump, unclipped 2×2
summary and zero overflow at 320/390/412 + 200%), `records-browser-check.mjs`,
`measures-browser-check.mjs` (explorer five ranges + Side-by-side/Split photo
comparison), and `all-lifts-browser-check.mjs` (range vocabulary + Performance
read trend). `npm run verify` passed; full local `npm run preflight` passed
**75/75 required browser checks in 795.8 s** (concurrency 3, one timeout
retry passed on retry). Earlier rounds caught/fixed sub-44px SVG muscle polygons (now pointer
regions + 44px native 19-muscle selector; 2,064 controls with 1 documented
geometric floor), removed-module doc-link wording, narrow Linux-font Endurance
band wrapping, and a 320px long keyboard-hint overflow (wrapping hint copy).
Android: local Gradle `testDebugUnitTest lintDebug assembleDebug` completed
`BUILD SUCCESSFUL` with Temurin JDK 17, cached Gradle 9.1.0 and Android SDK 36;
merged debug manifest `versionName="0.20.0"`, APK assets
`APP_VERSION="0.20.0"` and build id `bef33ba6394bd` (8.3 MiB debug APK). Fresh captures:
seven modes (`390-light`, `390-dark`, `320-light`, `412-light`, `412-dark`,
`390-light-200`, `320-dark-200`) plus photo split at
`390-light`/`390-dark`/`320-dark-200` and real exported Progress/exercise share
PNGs at 390 dark; `docs/screenshots/progress-analytics-2/after/geometry.json`
reports zero document overflow, zero undersized hub buttons, five range chips
(30D default), four hero summary cells, five record cards, one pinned card, 19
unique addressable anatomy keys, chart data rows matching the bucket plan, custom
panel inside the viewport, compare sheet 12 metric rows with `tableFits: true`,
hero heights 621/636/982/1215 px across 390/412/200% modes, and zero
page/error/exercise/photo overflow. Representative captures, exported
PNGs and anatomy Light/dark renders were opened and inspected. Exact-head CI on
`41e73573` passed: Required verification [50385532091](https://github.com/mjb96/openHybrid/actions/runs/50385532091)
(Web static verification, Browser checks 1/3–3/3, Android verification and the
required aggregate) and Security scanning [50385531992](https://github.com/mjb96/openHybrid/actions/runs/50385531992)
(CodeQL). Production verification is recorded in the opening paragraph. No tag,
signed APK publication or formal release was created.

**Pending / limitations.** Physical Android acceptance (gesture/three-button
Back, IME, touch, upgrade/restore, hardware gates) is **NOT RUN**.
Deferred: slice 5 external strength-import richness/portability (owner-scoped).
Muscle credits remain labelled heuristics; e1RM remains an estimate with
existing eligibility limits; programme adherence is the current schedule
projected over activation dates; the Momentum chart is strength-focused while
runs remain in the period summary/Endurance band/compare sheet; direct
achievement records stay in exercise analytics rather than duplicating the
estimated PR feed. No concurrent Codex WLC worktree was modified.

## Personalised Training Intelligence — final review candidate (0.19.0) · 18 December 2026

Branch `opencode/personalised-training-intelligence` is based on released
`main` `4de32632` (`0.18.1`) and targets `0.19.0` MINOR (internal build
`b4bac58589dff`). It delivers ASC-07a per-exercise progression style/preferred
effort range, ASC-08a optional setup profiles and setup-aware history, the
targeted progression consistency review, and production wiring of the existing
recovery/readiness caution, without changing schema v20 or legacy records.
PR [#540](https://github.com/mjb96/openHybrid/pull/540) carries the independent
acceptance review corrections described below. The exact final head is recorded
on the PR; exact-head CI is authoritative, and merge/deployment require that
exact head to be green and owner-authorised. Physical Android acceptance
remains **NOT RUN**.

**Delivered (including independent acceptance review corrections).**
Per-exercise `progressionStyle` and canonical preferred RIR range live
additively on `settings.exercisePrefs`; source-aware precedence is authored
J&T/Shed → explicit prescription/call override → plan style → exercise
preference → global default → Double, with effort resolved independently and
plan prescriptions winning without mutation. The Exercise settings sheet offers
`Inherit default` + four styles, effective/source copy, reset, nested preferred
effort inputs/validation/clear and nested Setups (select `None` or a setup, add,
rename, optional step/ladder, remove/archive, plus `Removed setups` restore)
with 44px controls; Program Editor shows plan-style scope copy and
`Use app default instead` reset (`b-prog-style-reset`), and its target hint
states plan effort outranks exercise preference. Optional setup profiles use
opaque collision-resistant `exs_<base36-time>_<random>` ids (no reusable
sequential ids), 8 active setups separate from 32 stored definitions, and
per-display-unit ladders; newly completed sets stamp `setupId` (existing stamps
never overwritten; un-tick/invalid correction/shape uncomplete/copied workout
withdraw or omit); swapping an unstarted exercise clears `setupId`; legacy sets
stay unstamped in the `null` bucket; mixed-setup sessions fail closed; switching
setup retains isolated history without transferring a load recommendation while
returning or restoring recovers exact identity/context. Setup increments/ladders
override global/app equipment tuning across adaptive and strict TI1 barbell
paths; shared routines/plan JSON/training context never carry personal setup
definitions or stamps. Import validation/repair/merge round-trips the additive
fields and stamps; schema v20 and legacy records are unchanged.
Consistency/recovery review: Progress stall list routes all lifts through the
engine/TI1 path; Rep-first/focus extra reps cap at an explicit range top;
graduated return (≤14 normal / 15–41 ease-back / 42+ restart) replaces the
21→22-day cliff across adaptive, TI1 and Home; partial effort requires ≥2 (or
1 of 1) sufficient ratings while failures remain direct evidence; owned ladder
rungs remain authoritative for feasibility but pass a context-sensitive
proportionality check (`assessEquipmentLoadStep`/`EQUIPMENT_STEP_POLICY`:
ACSM/NASM-anchored 10% compound / 5% isolation reference bands, 20% / 10%
bounded single-session ceilings, surplus-evidence gate above reference, hold
with absolute+relative copy and keep/consolidate or smaller-step alternatives,
unchanged configured step without a ladder, assisted/bodyweight/timed/TI1
snapping excluded). `js/workout/recovery-context.js` bridges existing
readiness/risk owners to `high`/`watch`/`null`; after adversarial review it
excludes `highRpeStreak`/`scoreSlide` from progression caution (they remain on
Home's broad risk card), matches sleep freshness to readiness (latest reading
≤2 local days), and honours the new `Recovery-aware progression` setting
(default On; non-boolean imports repaired) while leaving ordinary Home
readiness/risk information untouched. Logger/Home/Progress pass the signal so
met targets hold under caution (`consider-recovery` on a high-risk miss) with
the coaching note, no duplicate score/state mutation/auto plan change and
historical receipts kept historical. The independent review also audited the
three older browser fixtures (`all-lifts` genuine finished TI1 repeated-miss
stall; `home-today` 35-day ease-back copy; `ux-active-workout` reverted an
improper fixture `gymRpe` clearing and added no-load-increase ease-back
assertions — the original synthetic athlete now passes under the corrected
production bridge).

**Evidence.** `npm run verify` passed typecheck, `0.19.0` version mirrors,
build-id `b4bac58589dff` / precache checks, workflow/theme guards,
**3,902 Node tests** and smoke. Review regression coverage adds
`tests/exercise_setups.test.js` (restore, archived-cap separation, unique ids,
swap stamp clearing, alternating Home-hold/Commercial-unlock history),
`tests/progression_preferences.test.js`, `tests/progression_consistency.test.js`
(equipment proportionality matrix; recovery exclusions/opt-out/stale sleep;
near-failure plans, conflicts, returns/deloads, repeated holds, no mutation),
`tests/risk.test.js` (sleep freshness/options) plus updated
adaptive/engine/Home/stall/evidence/recap/import/routine suites. New real-
Chromium `scripts/personalised-training-browser-check.mjs` (inventory **75**)
covers exercise-settings inheritance/reset/setup CRUD/restore/stamping/
untick-re-stamp/switch/Cancel, equipment-limit focus, the recovery setting
toggle/persistence, Program Editor style reset, and 390 Light, 412 Light plus
390/320 Studio dark 200% overflow/44px measurements. Full local
`npm run preflight` passed **75/75 required browser checks in 712.6 s**
(concurrency 3, no timeout retries; `personalised-training-browser-check`
passed in 27.5 s). Android: local Gradle `testDebugUnitTest lintDebug
assembleDebug` completed `BUILD SUCCESSFUL` with Temurin JDK 17, cached Gradle
9.1.0 and local Android SDK 36 (the first local attempt with default JDK 26
failed jlink and was rerun with JDK 17; `testDebugUnitTest` was UP-TO-DATE, lint
and debug packaging executed); merged debug manifest `versionName="0.19.0"`,
APK assets `APP_VERSION = '0.19.0'` and build id `b4bac58589dff`, 8.2 MB debug
APK built. Ten rendered captures were opened and inspected:
[PTI gallery](docs/screenshots/personalised-training-intelligence/README.md)
(including removed-setup restore, equipment-limit rationale and recovery
setting). Decisions, worked progression examples, independent review findings,
acceptance matrix and limits:
[Personalised Training Intelligence ledger](docs/design/personalised-training-intelligence/README.md).
PR #540 is open on the branch; exact-head CI is authoritative; no merge,
deployment or signed build has been recorded in this candidate snapshot.

**Pending / limitations.** Physical Android acceptance (gesture/three-button
Back, IME, touch, upgrade/restore, hardware gates) remains **NOT RUN**.
ASC-07b set-role effort targets and ASC-08b richer volume review/transfer
verification remain deferred; recovery guidance is advisory at evaluation time
and does not replace existing Home readiness/risk owners; adding an unstamped
set to an already-stamped saved session intentionally fails closed rather than
inventing setup identity; no workout/location-wide setup selector was added
(per-exercise setup switching assessed as sufficient); setup definitions are
capped at 8 active / 32 stored per exercise with restore but no hard-delete
control. Merge and deployment occur only after the exact verified PR head is
green and owner-authorised.

## Home planned-workout disclosure consistency — release candidate (0.18.1) · 18 December 2026

Branch `opencode/home-disclosure-consistency` is reconciled onto merged `main`
`2662ec82d73f90514d21b820c2e78b518763b807` (`0.18.0`, after merged #535–#538) and
targets `0.18.1` PATCH (internal build `bcc2673f73a79`), preserving all
Training Intelligence 2.0 functionality. Exact-head verification is
authoritative; merge follows the owner release instruction for the verified
final head.

The planned-workout card's `Show all / Show fewer exercises` row and
`Workout options` row share one full-width `today-card__disclosure` pattern:
identical 48px minimum height at default text, `10px 4px 10px 0` padding,
14px/1.3 type, 16px chevrons right-aligned on the same vertical axis, matching
expanded/collapsed colour and 180° rotation, and the whole row as a tap target.
At 200% text both rows share padding, minimum height and chevron axis while
longer labels wrap naturally without overflow. The Train Today card uses the
same `todayCardHTML()` component and inherits the fix. Related disclosures
(Plan detail day rows, previous-session summary, analytics `<details>` rows)
were audited; no paired chevron misalignment needed unrelated redesign, and the
remaining gallery documents the audit.

**Evidence.** Reconciled `0.18.1` head: `npm run verify` passed typecheck,
`0.18.1` version mirrors, build-id `bcc2673f73a79` / precache checks,
workflow/theme guards, **3,869 Node tests** and smoke. Full local
`npm run preflight` passed **74/74 required browser checks in 732.5 s**
(concurrency 3; `contrast-audit` timed out once and passed on its allowed
retry), including the reconciled `home-today-browser-check` (92.4 s; shared
geometry/padding/typography/height/16px chevron axis, independent and combined
expanded states, full-row edge taps, Android Back and scroll stability) and
`v7-home-train-browser-check` (106.9 s). Before/after renders were inspected at
390 Light, 412 Studio dark, 320 Studio dark 200% and the matching Train Today
card rows: [Home disclosure gallery](docs/screenshots/home-disclosure-consistency/README.md).
Exact-head CI is authoritative; merge follows the owner release instruction
once that exact head is green. Physical Android remains **NOT RUN**.

## Adaptive Strength Coaching (Training Intelligence 2.0) — merged (0.18.0) · 18 December 2026

[PR #538](https://github.com/mjb96/openHybrid/pull/538) merged as
`2662ec82d73f90514d21b820c2e78b518763b807` from the owner-verified final head
`f2c4c3e0e8fefe2815a50689ed67d76d969274a6`; the merged tree matches the approved
tree. Production `https://openhybrid.app` serves all **439** staged files
byte-for-byte with cache `openhybrid-v122-hd37d0d7d5048`, version `0.18.0` and
build `bd882a977698a`; a Chromium production smoke verified the active worker,
cached adaptive module and offline canonical/legacy reloads. Earlier
review-candidate notes remain below as delivered evidence.


The unified read-only evaluator in `js/workout/adaptive-progression.js` builds
on the existing effort, set-shape, load-mode, unit and equipment owners. After
the ten review corrections and the independent release review it now:
integrates prescribed RIR/RPE ranges into strict TI1 barbell progression while
preserving J&T/Shed models; validates every completed working set individually
(mixed modes/shapes, invalid loads/band tiers, conventions, identities,
incomplete/extra sets); compares only genuinely comparable history for stall
detection (rising reps inside a range are progress); enforces equipment-aware
increases within the configured step and owned-rung reductions; implements
distinct Double/Linear/Rep-first/Autoregulated strategies with documented
precedence (specialized model → exercise prescription → programme style →
global default → Double); neutralises invalid/contradictory/unrated effort
without treating unrated as zero RIR; suppresses planned deloads, warm-ups and
incomplete/unfinished workouts; and gives loading-model-specific advice for
weighted, bodyweight, banded, timed, distance, assisted (numeric/band tiers)
and unilateral/independent-side work. Logger focus, saved recap, Progress
stall list and Home repeated-miss action consume the same decision; existing
Program Editor target sheet, plan/routine persistence and Settings controls
carry the optional fields/preferences without new banners or mutation. The
release review also fixed archived adaptive receipts, duplicated
autoregulated effort copy, non-weighted evidence sources, reps-only apply for
bodyweight/band/assisted rep increases, Home's prescribed-effort conflict and
timed/distance evidence units, lb display formatting, backup import
sanitisation and unfinished J&T/Shed receipt projection. Strict TI1 barbell
and authored J&T/Shed progression remain intact; schema v20 and legacy records
are unchanged.

**Evidence (final candidate head).** `npm run verify` passed typecheck, `0.18.0` version mirrors,
build-id `bd882a977698a` / precache checks, workflow/theme guards, **3,869 Node
tests** and smoke. Full local `npm run preflight` passed **74/74 required
browser checks in 906.1 s** (concurrency 3; `contrast-audit` and
`performance-baseline` each timed out once and passed on their allowed
retry). Rendered captures inspected at 390 Light, 390 Studio dark 200%,
320 Light Settings, bodyweight logger with reps-only apply and source
evidence, Home coaching line, Program Editor target sheet/styles, saved recap
next line and Progress progress check:
[gallery](docs/screenshots/adaptive-strength-coaching/README.md). Ledger,
literature limits, independent review corrections and ASC-01..08 (ASC-07/08
proposed): [adaptive coaching ledger](docs/design/adaptive-strength-coaching/README.md).
Physical Android acceptance remains **NOT RUN**; the optional recovery-signal
hook is tested but not yet wired into a production surface; ASC-07/08
(set-specific effort roles/exercise style preferences and technique/equipment
fingerprint) remain intentionally deferred.

## Home Workout options inline action group — merged (0.17.1) · 18 December 2026

Branch `opencode/home-workout-options-fix` reconciles the Home Workout options
fix onto `main` `f373082b` (`0.17.0`, after merged #535/#536) and targets
`0.17.1` (PATCH, internal build `be56092e6d16b`). [PR #537](https://github.com/mjb96/openHybrid/pull/537)
was squash-merged at owner-approved exact head `282b0eaa` as
`2f5dc09aad7e0cf35d1c52150202bd60447fa3cf`; the merged tree matches the approved
tree and preserves both the WLC-10/WLC-05 combined implementation and this Home
fix.

The Home Today card's `Workout options` control now toggles an inline Studio
action group inside the card instead of opening the shared floating
`.action-menu`. It stays collapsed by default, reflects state through
`aria-expanded` and a rotating chevron, renders both `Choose another workout`
and `Move this workout…` (when movable) as 48px full-width action rows inside
the card, closes after choosing an action, and keeps scroll position stable when
toggling. Android system Back collapses the expanded controls in place and
keeps focus on the trigger before navigating away; the inline disclosure is
presentation-only and never writes state. The shared `js/ui/action-menu.js`
used by Plans/routines/program/editor overflow menus also clamps measured
width/height inside every viewport edge (fixing left-edge clipping and tall
200%-text lists), toggles closed from the same trigger, and ties its deferred
outside-tap timer to the menu instance. History's inline Activity actions menu
was audited and already toggled/clamped/dismissed safely.

**Evidence.** `npm run verify` passed typecheck, `0.17.1` version mirrors,
build-id/precache checks, workflow/theme guards, **3,839 Node tests** and smoke.
New `tests/action_menu.test.js` plus updated `home_today_card.test.js` pass.
Focused `home-today-browser-check` (320/390/412 × dark/light × 200% inline
options matrix over collapsed/expanded prescriptions: toggle, chevron, 44px+
targets, hit-testing, clipping, overflow, scroll stability, action selection,
Android Back), `move-day-browser-check` and the focused overflow-menu checks passed. The optional full `npm run tap:map` crawl reached 54/54 origins and reported two existing navigation findings unrelated to this slice (`progress/exercise` ← Back to Exercise landing `train/exercise` instead of `progress/hub`, and `history/detail` Share opening `sheet/unidentified` instead of `sheet/share-studio`); neither is a Workout/overflow menu regression and both are left for a separate navigation fix.
Full local reconciled `npm run preflight` passed **74/74 required browser checks in 826.2 s** (concurrency 3, two timeout retries passed on retry).
Refreshed before/after captures were inspected at 412/390, both themes and
200% text: [Home Workout options gallery](docs/screenshots/home-workout-options/README.md).

**Pending.** Physical Android device acceptance (Pixel 8 Pro gesture/three-button
Back, large text and real WebView touch) is **NOT RUN** (human/device gate).
Production deployment verification: all **438** staged files matched byte-for-byte at
`https://openhybrid.app` with cache `openhybrid-v122-h72f37a3e2b8a`, `0.17.1` and
build `be56092e6d16b` (`/tmp/prod-verify-537.log`).
## WLC-05 inline effort and Workout logging settings — review candidate · 17 December 2026

Draft [#536](https://github.com/mjb96/openHybrid/pull/536) on branch
`opencode/wlc-05-inline-effort-clean` targets `0.17.0` (internal build
`bc4dea94568b0`) and stacks on the revised WLC-10 bodyweight candidate
(`a212ca32`, `0.15.0`), so the two reviewer corrections are integrated and
verified together. The exact PR head SHA is recorded on the draft PR;
exact-head CI is authoritative and merge/deployment require explicit owner
authorization.

The workout table renders an inline 44×44 RIR/RPE cell between the value column
and Done (Off removes the column; unrated `—` is distinct from RIR 0; 320/200%
stacks without overflow). Combined with WLC-10, the cell stays aligned and
available on weighted, bodyweight, timed, added-resistance, assisted and
band-resisted rows and mixed-mode cards while preserving metadata-filtered load
modes, read-only Bodyweight/Assist cells and plate hiding. Tapping it opens one
compact managed picker generated from `EFFORT_OPTIONS`; choosing saves through
the canonical idempotent `setSetEffort` writer (legacy `setPerSetRir` toggle
remains), updates the row, closes and returns focus to the cell. Clear leaves
unrated; Failure is a separate flag. The picker drops the redundant note and
uses compact side-by-side Failure/Clear rating actions with 3-column large-text
reflow. Set options combines metadata-filtered load controls with a secondary
Effort summary/Edit effort over the same picker and separate Failure.

Persistence hardening: picker and rest-dock actions revalidate the exact
workout/source set identity, lock while saving, await confirmed local
persistence, roll back and show inline errors on failed writes, and never
auto-complete or complete another set after a failed save. Edit/clear/failure
after completion is idempotent and never restarts rest. **Final review
correction (18 December 2026):** after the awaited local write, the picker
revalidates the captured workout/session and exact row before syncing or firing
the saved callback, and automatic completion rechecks that captured
session/row immediately before ticking; a session change, row replacement or
reorder during a pending save suppresses completion and leaves the new/other
row untouched. `setSetEffort`/`_setAt` and the picker share the same
active-workout day resolution (active one-off `sessionDay` wins over selected
programme day); `tests/wlc05_effort_target_identity.test.js` covers these
regressions. Settings → Training →
Workout gains a Workout logging group: `effortTrackingMode` Off/RIR/RPE
(default RIR), `rateWarmupEffort` (default Off), `completeSetOnEffort` (default
Off). Off preserves stored ratings and hides the table column and rest-dock
rating action; RPE shares stored `rir`/`rpe`; warm-up cells follow Rate warm-up
sets. Auto-completion delegates once to the existing validated tick/rest owner
for a valid incomplete working set, never warm-ups/blank/invalid sets, and
never re-completes or restarts rest on edit/clear/failure. Settings
persist/reset/merge/validate through the registry/store/backup owners; schema
v20, history, dependencies and the server boundary are unchanged. Independent
L/R side effort remains WLC-03; full set-options/WLC-08 and WLC-09 remain
separate slices.

**Evidence.** `npm run verify` passed typecheck, `0.17.0` version mirrors,
build-id/precache checks, workflow/theme guards, **3,837 Node tests** and smoke.
Combined `wlc05-effort-browser-check` (including RIR/RPE on bodyweight, timed,
assisted, band-resisted and mixed-mode rows in kg/lbs) and
`set-row-browser-check` passed; focused `rest-rating`, `rest-timer`,
`core-ergonomics`, `lg2-keyboard`, `touch-target`, `ux-active-workout`,
`settings-interaction`, `settings-components`, `tap-audit`,
`c1-performed-identity` and `contrast-audit` checks passed. Rendered
before/after captures plus combined RIR/RPE/Off/picker and
bodyweight/assisted/band/mixed states were inspected at 390 Light and 320
Studio dark 200%: [WLC-05 gallery](docs/screenshots/wlc-05-inline-effort/README.md).
Full local `npm run preflight` passed **74/74 required browser checks in 686.9 s (concurrency 3, no retries; `set-row` 166.7 s, `wlc05-effort` 66.0 s)**.
Exact-head CI is authoritative. [WLC ledger](docs/design/workout-logging-calculation/README.md#wlc-05-inline-effort-and-workout-logging-settings--review-candidate-17-december-2026)
and [roadmap §27](docs/IMPROVEMENT_ROADMAP.md#27-workout-logging-and-calculation-accuracy--mandatory-v100-milestone)
record the delivery state.

**Pending.** Physical Android keyboard/system Back/rest-alert/device acceptance
is **NOT RUN** (human/device gate). Merge remains unauthorized pending owner
approval of the exact head. The pre-existing dirty
`/private/var/folders/6f/xfbl97yn6550ff51rv25yq5h0000gn/T/opencode/openHybrid-wlc10`
checkout was preserved untouched.

## WLC-10 bodyweight entry — review candidate · 17 December 2026

Draft [#535](https://github.com/mjb96/openHybrid/pull/535) on branch
`opencode/wlc-10-bodyweight-clean` from merged `main` `53f6d2c2` targets
`0.15.0` (internal build `bfbde9b2d0861`). Merge and deployment require explicit
owner authorization of the exact PR head SHA recorded on the draft PR.

Reverse Crunch accepts reps alone and Plank accepts duration alone, with no
Weight field, weight validation or `0 kg` requirement. Metadata load
classification chooses the field plan; added-resistance (Weighted) and
external-load rows keep Weight, mixed cards keep the load column aligned with a
read-only Bodyweight/Assist cell, and curated machine/band-assisted catalogue
entries classify as `assisted-bodyweight`. **Review correction:** band role is
metadata-driven (`supportsAssistance` required), so Push-Up/Reverse Crunch/
Plank bands resist and never expose Assisted; supported load modes filter set
options and exercise defaults, plate math is hidden outside weighted barbell
sets, and routines, previous values and calculation snapshots use the same
model/preferences. Assistance is measurable via canonical `assistKg` plus an
optional band tier (Light/Medium/Heavy), shown as a read-only Assist cell and
set-sheet input, preserved through routines and backup import, and never
counted as added resistance, external volume or e1RM; kg/lbs displays were
verified. New bodyweight/assisted/banded completions clear hidden body-mass
`w` values and freeze canonical v2 calculation snapshots; History
list/detail/breakdown, recaps, Share, previous values and progression omit body
mass and show assist/band/duration/distance honestly. Legacy completed rows
and routine prescriptions are not rewritten. No schema migration, new
dependency or server was added.

**Evidence.** `npm run verify` passed typecheck, `0.15.0` version mirrors,
build-id/precache checks, workflow/theme guards, **3,820 Node tests** and smoke.
The expanded `set-row-browser-check` passed (Reverse Crunch, Plank,
added-resistance Pull-Up, generic-assisted Dip, band-resisted Push-Up, Band
Assisted Dip, metadata-filtered set options, kg/lbs assistance conversion,
reload/recovery, History list/detail/breakdown). Full local `npm run preflight`
passed **73/73 required browser checks in 762.9 s** (concurrency 3, one
unrelated `recovery-performance` timeout retry passed); `set-row` took 167.3 s.
Refreshed renders at 320/390, 200% text and Light/Studio dark were inspected,
including the 200% set-sheet reflow fix; see the
[WLC-10 gallery](docs/screenshots/wlc-10-bodyweight/README.md). The
[WLC ledger](docs/design/workout-logging-calculation/README.md#wlc-10-bodyweight-entry--review-candidate-17-december-2026)
and [roadmap §27](docs/IMPROVEMENT_ROADMAP.md#27-workout-logging-and-calculation-accuracy--mandatory-v100-milestone)
record the requirement and delivery state. [Required verification](https://github.com/mjb96/openHybrid/actions/runs/50042242052)
passed on exact head `a212ca3217e87cd7fb45c8159278d50fa7c0c961`; merge requires
explicit owner approval of that exact head.

**Pending.** Physical Android keyboard/device acceptance is **NOT RUN**. The pre-existing dirty
`/private/var/folders/6f/xfbl97yn6550ff51rv25yq5h0000gn/T/opencode/openHybrid-wlc10`
checkout (`opencode/wlc-10-bodyweight` at `1bf586e5`) was preserved untouched.

## Share Studio — review candidate · 17 December 2026

`codex/share-studio-review` targets `0.14.0` above C4 head `a22c132b` on merged `main` after the `0.12.1` Done fix.
[Share Studio](docs/design/share-studio.md) opens from a saved workout receipt
or History detail. It makes the preview and export from the same workout model
and PNG renderer. The local background is decoded from the stored image both
on first preview and on reopen. Share preferences use the existing settings
and backup owners. Schema v20 is unchanged.

The [refreshed photo gallery](docs/screenshots/share-studio/README.md) shows the
stored image, crop and dimming states. Gradle `testDebugUnitTest lintDebug
assembleDebug` passed with bundled build `bec61ab56b58c`. Physical Sharesheet,
keyboard and system Back acceptance are outstanding.

WLC-10 bodyweight logging ([#535](https://github.com/mjb96/openHybrid/pull/535),
`0.15.0`) and stacked WLC-05 inline effort ([#536](https://github.com/mjb96/openHybrid/pull/536),
`0.17.0`) are the draft-PR review candidates recorded above.
See the [existing implementation sequence](docs/design/workout-logging-calculation/README.md#implementation-sequence-and-version-increments).

## C4 Rate a set during rest — implementation candidate · 17 December 2026

Draft [#530](https://github.com/mjb96/openHybrid/pull/530) targets `0.13.0`
on `main` after the `0.12.0` calculation core [#529](https://github.com/mjb96/openHybrid/pull/529)
merged as `08d90c87`; the `0.12.1` Done fix merged as `a5ce317c`. The [C4 specification](docs/design/cycle-3/capabilities.md#c4--rate-a-set-during-rest)
and [rendered evidence](docs/screenshots/c4-rest-rating/README.md) cover the
optional rest-dock shortcut. Choosing reps left saves effort to the completed
source set and returns focus to the dock. The clock and rest controls stay
available. Set options remains the alternate entry point.

The timer snapshot carries the source coordinates and performed-row signature.
The mutation revalidates the source and requires a successful local save before
showing the rating as saved. C4 uses the existing effort fields in schema v20.
See the [canonical delivery entry](docs/IMPROVEMENT_ROADMAP.md#c4-rate-a-set-during-rest--review-candidate)
for verification status and remaining gates. Physical Android rest alerts,
IME and system Back are **NOT RUN**. Share Studio [#531](https://github.com/mjb96/openHybrid/pull/531)
targets `0.14.0` after C4.

## Workout Logging and Calculation Accuracy · 16 December 2026

The [WLC ledger](docs/design/workout-logging-calculation/README.md) and
[canonical roadmap §27](docs/IMPROVEMENT_ROADMAP.md#27-workout-logging-and-calculation-accuracy--mandatory-v100-milestone)
track delivery. The design merged in [#526](https://github.com/mjb96/openHybrid/pull/526)
(`3fd52a87`). WLC-04 merged in [#527](https://github.com/mjb96/openHybrid/pull/527)
(`3795fd83`). Live production reported `0.10.1` / `b5d67a39a48dc`, and the
served workout template matched that merge byte for byte. The alignment browser
check passed across the covered widths, both themes and large text.

**WLC-06/07 · Merged.** [#528](https://github.com/mjb96/openHybrid/pull/528)
landed at `93943bcb` (`0.11.0`) with exact-head checks green, bringing Swipe
Delete, exact Undo and the set-number affordance. The current candidate keeps
both removal entry points and verifies them against rest rating.

**Calculation core · Merged.** [#529](https://github.com/mjb96/openHybrid/pull/529)
landed as `08d90c87` (`0.12.0`) from approved head `91382f7e`. The merged tree
matches the approved tree. The calculation owner preserves legacy arithmetic
and recorded-set meaning as schema v20 is introduced. Required verification,
CodeQL and the Workers preview passed. Physical Android acceptance remains open.

## V8 Active workout cockpit — delivered · 15 December 2026

[PR #525](https://github.com/mjb96/openHybrid/pull/525) squash-merged as
`ec33bbcf066b3e078b0e55330f0aff0654188f72` from head
`6a862662530d4fb6f6b1c45fc809620fb8ce2a39`, carrying public version **`0.10.0`**.

**Delivered.** The open exercise card now leads with `Exercise N of M` (and
superset member position) above the exercise name; the single next incomplete
set keeps its accent cue and carries `aria-current="true"`; the active header
stats reflow on narrow/200% text without overlap or dropped labels.
`closeFinishSessionModal` is now transactional: snapshots the day draft, dates,
session key and PR stats, awaits the local save, and on storage failure restores
the exact draft and keeps the Finish review open with an inline recovery
message, **Export backup**, and re-enabled **Finish Workout** / **Keep
Training**; no false receipt, timer stop or navigation occurs. Retrying after
storage recovers saves once. `js/workout/lifecycle.js` exposes the pure
unsafe-to-restart guard and `window._hybridGetWorkoutLifecycle()` /
`window._hybridFlushWorkoutForRestart()` provide the verified guard/flush for
later V15b activation; no worker/reload/update action is added.

**Preserved.** Existing set-entry, shape, carried/hold, warm-up, superset,
effort, rest-dock, keyboard, review and receipt owners are unchanged; no schema
migration or new store; schema v19 and mandatory Sex enforcement remain intact.
Versioning mirrors are `0.10.0`, `js/build-info.js` regenerated, `sw.js`
precache regenerated, and the PR version-bump gate requires the MINOR bump.
Design decisions, acceptance matrix and captures:
[docs/design/cycle-3/v8-cockpit.md](docs/design/cycle-3/v8-cockpit.md) ·
[docs/screenshots/v8-cockpit/README.md](docs/screenshots/v8-cockpit/README.md).

**Evidence.** `npm run verify` passed typecheck, `version:check` (0.10.0),
`build-id:check`, precache, workflow/theme guards, **3,725 Node tests** and
smoke. Targeted `ux-active-workout-browser-check` (including position/ARIA and
lifecycle guard/flush passes), `finish-review-browser-check` (including
storage-failure preserve/retry), `set-row-browser-check`,
`lg2-keyboard-browser-check` and `rest-timer-browser-check` passed. Seven V8
captures were regenerated and inspected (Light/Studio dark, 320/390/412, 200%
text, normal finish and storage-failure recovery). Full local `npm run preflight`
passed **71/71 browser checks in 640.8 s** (concurrency 3, one timeout retry
which passed). Gradle `testDebugUnitTest assembleDebug` passed with merged debug
manifest `versionName="0.10.0"` and staged Android assets carrying build id
`b4bf322e521f9`. Exact-head Required verification is authoritative.

**Device evidence.** Physical Android device testing remains an outstanding
owner/device gate.

## Semantic versioning, pre-1.0 baseline and production verification — delivered · 15 December 2026

[PR #523](https://github.com/mjb96/openHybrid/pull/523) squash-merged at the
owner-approved exact head `362aae10af6ca3ed50dae08aaa5d10d6e66f1e6c` as
`7a89cc7d3e0b7ee49a9d55e2fe003f51822c0023`; merged tree `9d19c6c7` matches the
approved head. Exact-head Required verification was fully green (static, all
browser shards, Android, CodeQL, Workers preview).

**Policy and implementation.** OpenHybrid stays pre-1.0 from the initial
`0.9.0` baseline; `v1.0.0` is reserved for the first complete stable public
GitHub release after the approved roadmap, comprehensive verification, physical
Android testing, data/upgrade evidence, final docs and explicit owner approval.
`package.json` `version` is the single public source (strict `MAJOR.MINOR.PATCH`
or `-rc.N`); `npm run version:check` keeps `APP_VERSION`, `package-lock.json`
and Android's default `versionName` synced. `js/build-info.js` holds the
content-derived internal build id; Settings → App & support and About display
both running identifiers. Every production PWA/Android update requires a newer
public semver through the PR version-bump gate; docs-only/tests/tooling/internal
development changes do not bump it. Release guards support pre-1.0 and future
`-rc.N` versions with strict RC ordering; `versionCode` remains the monotonic
commit count, floor **1554**, never reset. Signing, offline behavior, storage and
update mechanisms are unchanged. Policy docs: `AGENTS.md`, `ARCHITECTURE.md`,
`ROADMAP.md`, `docs/ENGINEERING_CONTRACTS.md`, `docs/versioning.md`,
`docs/RELEASES.md`.

**Post-merge production verification.** Main synced to `7a89cc7d`; `npm run
verify` passed 3,721 Node tests plus all static gates. Cloudflare production
`openhybrid.app` deployed cache `openhybrid-v122-h8ae83ba73fe3`; 21 key runtime
files matched the merged tree byte-for-byte. Live Chromium against production
confirmed Settings → App & support shows `openHybrid v0.9.0` and `Internal
build b528982913cea` (About repeats both); fresh onboarding requires an explicit
Male/Female choice before continuing; legacy profiles without canonical Sex get
the non-dismissible prompt, Escape is blocked and choosing Male persists
canonically. No tag, GitHub Release or signed Android build was created.

## Mandatory Sex selection — delivered · 15 December 2026
## Mandatory Sex selection — delivered · 15 December 2026

Merged in [PR #522](https://github.com/mjb96/openHybrid/pull/522) as
`4c810f4ce3487f8cb1a2b10cf4f4cf063cb3bbec` from approved head
`e949e2320f03624ca85c36aa1fb88d225b2c20d5`; exact-head Required verification was
fully green. `settings.sex` requires canonical `male`/`female` (label **Sex**),
new onboarding requires explicit choice, existing/legacy/missing/invalid
profiles receive the non-dismissible launch prompt, Profile can change but not
clear it, imports normalize legacy values to temporary unresolved `null` and
resolve before continuing, and schema v19 preserves all existing data. No
sex-dependent calculation existed and none was invented. Studio Light/dark,
320/390/412 and 200% layouts are captured in
[docs/screenshots/mandatory-sex/README.md](docs/screenshots/mandatory-sex/README.md).
Gradle `testDebugUnitTest assembleDebug` passed; API 36 ARM64 emulator WebView
testing covered onboarding, legacy prompt, Back/direct-route blocking, choice
persistence and data preservation. **Physical-device testing remains
outstanding** (no physical device; owner/device gate). No signed build, tag or
release was created.

## V3 Settings directory — delivered · 15 December 2026

Merged in [PR #521](https://github.com/mjb96/openHybrid/pull/521) as
`a51e5be784716c094342086a09a3e41852d56c6c` from approved head
`a9a87b17c597babf7da609230e6db5ab076e7a14`; the merged tree is
`aae8f1b1a710964659848428d960a8558164b0e0`, matching the approved tree.
Six-category Studio Settings directory with one local search, one Profile
entry, quiet Your data panel and existing leaf routes preserved. Evidence and
captures are in the roadmap and [V3 gallery](docs/screenshots/v3-settings/README.md).
V8 Active workout cockpit is implemented for owner review on
`opencode/v8-active-workout-cockpit`.


## V7 Home and Train review corrections · 15 December 2026

Design-only [PR #517](https://github.com/mjb96/openHybrid/pull/517) squash-merged
as `415d782247b4fb8c21a4a4ac04e3398758906167` from the owner's approved head
`f7fbb136b39c1c3891a2e66b4a67e83b3d01b13d`. Both have tree
`aa2f1af012c3e6a862e47bf63a624fa728af5e8a`. The fix constrains prototype
settings to their declared fields and renders bridge labels as DOM text.
The production allowlist is identical to its parent. Eight live files matched
both commits, including the index, worker, manifest, Studio styles and the
Home/Train runtime. [Required verification](https://github.com/mjb96/openHybrid/actions/runs/49416563104) ·
[CodeQL](https://github.com/mjb96/openHybrid/runs/152106214617) ·
[Main security scan](https://github.com/mjb96/openHybrid/actions/runs/49417640557).

Implementation [PR #518](https://github.com/mjb96/openHybrid/pull/518) is
held for separate exact-head owner approval. Flash's original implementation
head was `d2930c9cc82f96611debdd8a0907a6ac2ccad232`.
[Original required verification](https://github.com/mjb96/openHybrid/actions/runs/49409233622).
Codex's rebased candidate `d249f5bab8f1c68b45313b2d32c7a887d47a3fd2` passed
exact-head Required verification, CodeQL and the Workers preview.

| Review item | Change and evidence |
| --- | --- |
| Studio fidelity and reflow | Home and Train share the flat padded session grouping. The plan context sits in the session, and the disclosure has one chevron. At 320/390 and 200% the ordinary title breaks between words and targets stack on the left. [Staged runtime captures](docs/screenshots/v7-home-train/implementation/README.md). |
| Dated week inspection | Explicit Today inspection opens the recap. Date-filtered History preserves the exact strength, run and walk records and returns to the selected date and trigger. An activity marker includes off-schedule work. Planned adherence retains its modality and Finish rules and credits the matching scheduled slot. Past unlogged slots remain observational. |
| Preview choice | Standard remains implicit until chosen explicitly. Failed density changes and Reset roll back the exact UI object and keep failed candidates out of the Android mirror. Merge fills only a missing choice. Replace and previous-backup restore use the existing validated import path. |
| Navigation and offline coverage | History origins use the real Home → History → list/detail routes without reloading between origins. The 48-origin gate and the installed-worker, offline reload and update assertions remain separate. The optional full crawl flagged the Progress exercise Back action's expected destination on both the original and corrected heads. |

The 15 December takeover review corrected three edge defects without changing
the approved design: Customize Home's preview label/control stacks and remains
readable at 320/390 with 200% text; a rest day with no readiness row hides the
empty Recovery & wellness group while keeping Check-in primary; and a rest day
with no remaining planned session suppresses the duplicate week-end
next-session line on Home and Train. Regression assertions cover all three.
`npm run verify` and the full local `npm run preflight` passed on this final
tree; exact-head GitHub verification is recorded on the PR.

The change uses the existing schema and storage for training records and
preferences. Physical Android and owner-installed PWA checks are outstanding.
The owner reviews and approves the implementation separately.

## V2 Studio shell and exact return — delivered 14 December 2026

V2 squash-merged in [PR #515](https://github.com/mjb96/openHybrid/pull/515)
as `ca44ffb69ee07ba5bef39e1869fa7484c9622738` from approved head
`8e96dd4b48291f9515ee444f78135d422049c227`. Both commits have tree
`44437ec995da00edc403761ac36086f12f5cc3ce`.
The four destination controls share a mobile dock and desktop Studio rail.
Progress and Plans expose a single Resume action when the existing workout
owner has a running session or draft. Settings, History, route adapters and
the modal manager participate in the document's browser Back order. Returning
restores the actual source controls and their scroll where available. Direct
Settings routes have safe parent entries and unavailable destinations use
the owning fallback. V2 changes runtime navigation and appearance. Training
persistence, schema, workout/rest ownership and native permissions keep
their existing contracts.

- [Real baseline and candidate renders](docs/screenshots/v2-shell/README.md)
- [Flash handoff for Home, Settings and the workout cockpit](docs/design/cycle-3/flash-next-ui.md)
- [PR #515 browser shard 3 failure](https://github.com/mjb96/openHybrid/actions/runs/48675307326):
  the Muscles check measured a centred header, then Playwright scrolled it to
  the viewport top before dispatching the click. Back restored the scroll
  captured at the click and focused the original header. The check now waits
  for Progress entry motion and sends a pointer click at the measured location.
  It requires the same focus and two-pixel viewport tolerance and also checks
  the document scroll offset.
- [Exact-head Required verification](https://github.com/mjb96/openHybrid/actions/runs/49206476793)
  passed static checks, all 69 browser checks and Android CI. [Post-merge
  CodeQL](https://github.com/mjb96/openHybrid/actions/runs/49208731164) passed
  on the squash merge.
- [Production](https://openhybrid.app/) serves cache
  `openhybrid-v122-h288575d2445e`. The index, worker, manifest and all changed
  shipped assets matched the staged merge byte for byte (20 comparisons from
  a 414-file root). Fresh Chromium verified the active worker and hydrated
  canonical and legacy launches online and offline, including five offline
  legacy launches with training preserved. The live Progress 3M → Month →
  exact History round trip restored the row, scroll, focus and range.
- Physical Android and owner-installed PWA acceptance remain outstanding.
  This includes gesture and three-button Back, IME and rest alarms. Keep the
  [existing device checklists](docs/IMPROVEMENT_ROADMAP.md#real-device-gate).
  No signed build, tag or release was created. Flash owns V7, V3 and V8
  implementation under the existing handoff.

## Cycle 3 design closeout · 8 December 2026

The owner accepted the [expanded direction](docs/design/cycle-3/README.md) in principle in draft PR #499 at `3fe4540d1d29668cadb8a062262971bea9a56a92`: four destinations, Studio decision surfaces and desktop rail, searchable six-category Settings, Data centre and the C1–C9 / C12–C16 core. Today shows three planned exercises by default or two in Compact, with the full list inline. C11 is prioritised for measured feasibility and recoverable restore; C10 stays optional. Multi-client PWA restart requires legacy-worker migration proof. Physical APK1/G5 remain **NOT RUN** and APK 1554 / unpublished v0.2.0 are separate.

1. [V0 JSON Replace photo preservation](docs/design/cycle-3/replace-photo-safety.md) is the first standalone production safety correction, independent of broader Studio/Settings/backup work. Codex owns the storage boundary; Flash handles bounded UI, tests and evidence.
2. Follow the [ordered phases](docs/design/cycle-3/implementation.md) for record safeguards, Studio/shell, Settings/Data, daily/workout/Plans, evidence and running, updates and final acceptance. Flash leads routine delivery. [Visual specifications](docs/design/cycle-3/visual-spec-assignments.md) for routine creation, superset editing, Settings leaves and other named flows are required before their dependent feature work.
3. Each implementation slice and exact head require separate owner authorisation, actual comparative product and accessibility renders, adversarial state tests and required green CI. This closeout is design only.

## V0 JSON Replace photo preservation — delivered 8 December 2026

V0 merged as `74b49fc` (PR [#500](https://github.com/mjb96/openHybrid/pull/500)) from approved head `7470cdb`; the merged tree `370e59ae235d4ab3198e9153ac5a50a7d8312c1a` matches the approved tree. Both Replace and **Restore previous import backup** now keep validated local photo metadata and exact JPEG bytes; imported JSON photo metadata is not adopted on Replace. JSON never contains photo images; the separate photo ZIP remains the image-transfer path.

The route boundary now requires a supported envelope version, required fields, an explicit successful complete route-read marker and a matching sanitized count before destructive replacement. Historical, incomplete, repaired or reserved-id payloads preserve local routes. Verified route replacement clears rich records and obsolete legacy fallback rows in one route-store transaction, preserves migration bookkeeping, and rejects unrepresented/malformed routes rather than silently omitting them. A state revision captured before confirmation is rechecked across the asynchronous snapshot and route read; active GPS, weak legacy-run attribution and stale photo/state changes stop Replace before mutation. The actual Android mirror result is inspected; browser unavailability is silent and applicable error/unconfirmed outcomes are partial, never a complete cross-store claim.

Evidence: `npm run verify` passed 3,606 Node tests; `npm run preflight` passed **67/67** browser checks in 497.8 s (one unrelated `theme-visibility` timeout retry); focused `backup-import-browser-check.mjs --required` passed. Exact-head CI run `48046388377`, CodeQL run `48046388670` and post-merge security run `48047966044` passed. Production serves `sw.js` cache `openhybrid-v122-h533a2c8955a2` and matching affected modules; the staged root is 409 files, with the two new state modules. [Before/after evidence](docs/screenshots/v0-photo-preservation/README.md). No signed build, tag or release.

**Residual and device gates:** physical Android restore/reload and mirror witness are **NOT RUN**; G5 and APK1 hardware remain **NOT RUN**. A verified route transaction that fails after the state commit leaves the prior routes and reports the partial outcome; cross-tab route writes and force-stop recovery remain V5a. Next bounded slice: **V4a Backup truth**.

## V4a Backup truth — delivered 8 December 2026

V4a merged as `b967e66` (PR [#501](https://github.com/mjb96/openHybrid/pull/501)) from approved head `645d304`; the merged tree `43c7f18ce791917beb867d90e96ff215af9bf37c` matches the approved tree. The PR also carried the separate V0 documentation closeout; no V0 code changed.

Data now leads with **Create backup** and names the JSON scope (training, settings and GPS routes), the absence of photo images and the separate photo ZIP path. The Reset copy requires JSON for training/settings/routes and the ZIP for images and states that both leave the device. The storage row is labelled **App state text** rather than implying a combined size. **Last export activity** replaces “last manual backup”: a confirmed save or started download is recorded; Cancel and failure leave the timestamp untouched. The Save adapter states whether it confirms the save or only that the download started.

Automatic folder status comes from the native `getStatus` result: configured, last successful write, previous write failure, not configured, unavailable bridge and **status unknown** after a timeout, malformed response or native exception. A `status:error` without `configured` is never reported as an unconfigured folder; the native message is preserved, the copy states the setting was not changed and the folder picker is not invited. Android-only rows are omitted in browsers, and denied folder selection reports its own outcome. No schema, archive format, Data-centre redesign or V5a recovery change.

Evidence: `npm run verify` 3,613 Node tests; focused `backup-import`, `settings-components`, `settings-scroll`, `settings-interaction` and `settings-nav` browser checks passed; exact-head Required verification `48058561756` and security `48058561814` passed; post-merge security `48131660948` passed. Production serves `sw.js` cache `openhybrid-v122-hee122150f168`; affected modules and worker match `b967e66`; staged root 409 files. [Gallery](docs/screenshots/v4a-backup-truth/README.md). No signed build, tag or release.

**Residual and device gates:** the single activity timestamp is not a verified-save/download history; that needs a separate storage decision. Physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. C1 Performed-set identity is delivered; next bounded slice: **C2 Observation before measurement**.

## C1 Performed-set identity — delivered 9 December 2026

C1 merged as `c7d16d4` (PR [#502](https://github.com/mjb96/openHybrid/pull/502)) from approved head `b81cfc7`; the merged tree `e69f5c500077b5b645e65a2b6ec78a1b8829c445` matches the approved tree. The original implementation was `4fccda4`, the four review corrections `c81dde7`, and the final hold-duration correction `1786330`. The V4a closeout is `bf4d465`.

**Baseline reproduced before changing the boundary.** The old `applyExerciseSwap` re-keyed the entire set array, so completed barbell sets moved under the replacement exercise. The old previous-value writer assigned weight before checking the set shape: a browser probe seeded a reps history `20×10` and a current time-shaped row; `Use previous values` wrote `w:"20"` onto the time row while leaving its seconds blank.

**Delivered.** A completed set (including a completed warm-up) refuses substitution with `reason:'logged-work'`; the same picker becomes **Add alternative**, which adds fresh blank regular rows for the remaining work and leaves the source sets byte-identical. An unstarted swap keeps its position, set count and compatible rep/time/distance drafts, but clears the old load, basis/equipment context, role stamps, effort, failure/drop markers and an incompatible value shape; a swapped-in carry renders distance and receives no rep target. The replacement records `liftMeta[day][new] = { origin:'swap', replaces:oldSlot, plannedSets }`. `verifyWeekStorageSchema` and `reseedActiveProgramIntoWeek` skip the replaced blueprint slot, so reload/activation cannot re-seed the old exercise or discard the replacement's drafts; `reconcileActiveProgramEdits` preserves an explicit swap/alternative day. Alternatives use `origin:'alternative'` and join `activeSessionLiftNames`. `Use previous values` now uses the pure `js/workout/previous-values.js` policy: only blank fields of an uncompleted regular working row, only a matching prior shape, and a load only when the weighted mode and basis still agree. The mutation boundary also refuses unsafe record keys. No schema migration, archive-format change or metric-owner change.

**Review corrections (`c81dde7`).** The picker now captures the exact week/day/session/activation/program and source-set fingerprint; every confirmation revalidates, and a changed workout, source row or non-completion draft edit stops with a reopen message instead of applying the same exercise name to another session. A completed set still falls back to the alternative path. A failed previous-value save no longer claims success: the filled values remain visible as an unsaved draft and the UI says they are not saved. Prior rows are now checked by the same strict `validateSetEntry` owner as the tick; malformed numbers, fractional/invalid reps, malformed holds/carries and two live shape fields are refused, and ambiguous load contexts cannot contribute a load. Typed custom exercises are validated first, registered in memory only, saved with the day in one write, and both snapshots are restored on refusal or save failure. The C1 browser check now exercises context/day changes, a source draft edit, a failed previous-value write, malformed history, a failed custom swap rollback and an unsafe custom name.

**Final hold-duration correction (`1786330`).** Previous-value fill now converts a valid formatted hold through the existing `parseDuration` owner instead of `Number`. Numeric seconds, `MM:SS` and `H:MM:SS` history all persist finite canonical seconds; malformed durations remain rejected by `validateSetEntry`. Unit coverage asserts numeric, `1:30` and `1:02:05` values plus malformed forms and no NaN; the real previous-values path asserts a `1:30` history persists `sec: 90` and the row shows `1:30`.

**Evidence.** `npm run verify` passed **3,646** Node tests plus typecheck, precache, workflow/theme guards and smoke. Focused real-Chromium checks passed: `c1-performed-identity` (performed identity, Cancel zero writes, stale tick/context/source edit, reload, carry shape, failed previous-value save, malformed history, formatted-duration persistence, custom rollback, unsafe name, 320/200%), `tap-audit` (7/7 budgets), `touch-target`, `exercise-picker`, `modal-accessibility`, `workout-history`, `ux-active-workout`, `active-program-edit`, `set-row` and `finish-review`. The full local browser suite was started before the final edits; focused checks were rerun at the final tree, and exact-head CI remains authoritative. Gallery: [C1 performed identity](docs/screenshots/c1-performed-identity/README.md).

**Closeout.** Exact-head Required verification `48168899928`, security `48168899904` and post-merge security `48170537421` passed. Production serves `sw.js` cache `openhybrid-v122-hc3338b50f46d`; affected modules and worker match `c7d16d4`; the staged root is 410 files with `js/workout/previous-values.js`. [Gallery](docs/screenshots/c1-performed-identity/README.md).

**Limits.** Physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. No signed build, tag or release. Next slice: **C2 Observation before measurement**, implemented on `codex/c2-observation` from `c7d16d4` in a separate review PR.

## C2 Observation before measurement — delivered 9 December 2026

C2 merged as `66c5cea` (PR [#503](https://github.com/mjb96/openHybrid/pull/503)) from approved head `bb1fd27`; the merged tree `d5eea75cc962c06f1adc143d12b07ad57dca57b3` matches the approved tree. The implementation commit is `7e89e14`; the review corrections are `d683813`; the documentation closeout head is `bb1fd27`.

**Baseline reproduced before implementation.** A new weigh-in sheet opened at the latest 85.9 kg even with no record for the chosen date, and had no separate goal/last context. Setting the date field empty and pressing Save silently wrote that value as today. An untouched wellness form wrote `{sleep:0,mood:0,soreness:0}`, so missing and explicit zero were indistinguishable.

**Delivered.** A new weigh-in date starts blank; an existing date opens its own value with **Save changes**. Last recorded and Goal are separate read-only context and never prefill the field; **Use last value** is an explicit action. Date changes load that date or a blank field and keep typed values per date; invalid/future dates revert or refuse without becoming today. Storage remains canonical kilograms. A failed bodyweight save/delete keeps the sheet/draft and reports it.

Wellness uses `js/metrics/wellness.js`: unanswered fields are omitted, an explicit 0 h sleep carries `sleepObserved: true`, and at least one real observation is required. Readers, export/import and merge preserve the marker; a legacy unmarked `sleep: 0` stays missing, while a legacy positive sleep remains real. Older records are left as stored. A failed wellness save restores the prior record and keeps the form draft with a truthful error. The form re-renders the mounted Recovery Stats surface after success. No schema version bump, metric-owner change, C6, V5a or Recovery redesign.

**Review corrections (`d683813`).** Wellness presence now validates the raw value before numeric conversion: numbers and canonical decimal/integer strings are accepted, while null, blank strings, booleans, arrays, objects, exponent/hex forms and malformed values are rejected. Imported numeric-string ratings (`"4"`, `"4.0"`) render as pressed and survive editing another field; readiness and fasting readers use the same strict owner. Recent-row **Edit** and reopening an already-active sheet now use the same draft-safe transition as the date picker, so a typed value under another date is restored exactly. Unit and real-browser regressions cover malformed imported records reaching readers, numeric-string ratings and per-date draft restoration.

**Evidence.** `npm run verify` passed **3,658** Node tests plus typecheck, precache, workflow/theme guards and smoke. Focused Chromium checks passed: `c2-observation` (blank start, context, Use last, recent Edit/reopen drafts, invalid/future save refusal, canonical kg, imperial round trip, explicit zero, invalid sleep, numeric-string ratings, save failures, 320/200%), `bodyweight`, `weight-unit`, `progress-hub`, `recovery-performance`, `recovery-metric` and `touch-target`. Gallery: [C2 observation](docs/screenshots/c2-observation/README.md).

**Closeout.** Exact-head Required verification `48197467589`, security `48197467443` and CodeQL (0 alerts) passed; the PR was CLEAN before merge; post-merge security `48229731717` passed. Production serves `sw.js` hash `98f44351338fb8511cf8b595bddc338d1caa752309c3f8d2fa046bdfcd119e42`, cache `openhybrid-v122-h657cfb5642af`; affected modules match `66c5cea`, and the staged root is 411 files with `js/metrics/wellness.js`. No signed build, tag or release.

**Limits.** Physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. Next slice: V1 Studio primitives on `codex/v1-studio-foundations`.

## V1 Studio primitives — delivered 10 December 2026

V1 merged as `d10af3a` (PR [#504](https://github.com/mjb96/openHybrid/pull/504)) from approved head `f21604d4ebf8f6bcb7e8208c4b759ef794ed43ed`; the merged tree `78dae969fee486c63cd9a55de7c502847cec1d84` matches the approved tree. The owner approved the exact head after visual review. This closeout is a separate docs commit on `codex/v9a-progress-reflow`, following the C2→V1 pattern; V9a follows in the same PR.

**Baseline reproduced before changing the primitives.** Computed styles and real renders showed four shared inconsistencies: Light keyboard focus used `accent-pressed` (`#065D51`) instead of `--focus-ring` (`#087465`); filled `.btn-action-block.btn-blue` used pale accent with dark ink in Studio dark and remained uppercase 800 at 13 px radius, unlike the approved Home/Train primary; white `.btn-green`/`.btn-amber`/`.btn-danger` text on bright dark-mode fills measured 1.9–2.8:1; and Settings status text used base warning/danger hues while the whole disabled row was dimmed, taking the reason to roughly 2.5:1 in Light. Settings row rules were 4% `--border-subtle`, not the semantic `--divider`, and the segment label was 11.52 px.

**Delivered.** One shared action treatment: `.btn-action-block` is sentence case, 650 weight, `--radius-md`, at least 48 px, with `--action-fill`/`--action-ink`; `.btn-blue` follows it. Filled status actions use `--text-inverse` (dark ink in dark mode, white in Light), fixing green/amber/danger contrast. Keyboard focus on shared controls, inputs, disclosures and actions is 2 px solid `--focus-ring`; the legacy `accent-pressed`, indigo and translucent-orange focus overrides were removed. Settings status explanations use `--warning-text`/`--danger-text` at full opacity while only the unavailable control dims. Settings rows, select rows and the page header use `--divider`. Segmented labels are 12 px with `--accent-text` selection. The History page title joins the shared 2 rem top-level heading rule. No schema, dependency, typeface, route, navigation or storage change.

**Evidence.** `npm run verify` passed typecheck, precache, workflow/theme guards, **3,658** Node tests and smoke. `npm run preflight` passed **69/69** browser checks in 523.4 s (one timeout retry). The Settings components contract now asserts the action fill/ink, 48 px sentence-case geometry, status text tokens, effective-opacity/AA contrast, and 2 px `--focus-ring` focus on the row, chip, stepper, input, back and switch across Light, Midnight, Slate, Forest and Ember. `contrast-audit` measured all five modes with 0 P0/P1/P2 rows; `touch-target` measured 2,063 controls with one documented floor; `core-ergonomics` passed AA/44 px/200%; the performance baseline and installed offline/update checks passed. The computed before/after ledger and representative renders are in the gallery. Gallery: [V1 Studio primitives](docs/screenshots/v1-studio-foundations/README.md).

**Closeout.** Exact-head Required verification [48236132307](https://github.com/mjb96/openHybrid/actions/runs/48236132307) passed, including all three browser shards, Android, Web static verification and CodeQL 0 alerts; the Workers preview build passed. Post-merge security [48385174779](https://github.com/mjb96/openHybrid/actions/runs/48385174779) passed. Production `openhybrid.app` serves `sw.js` SHA-256 `0897ace3c6ddd6071630b5eab3b6632ff8e98526bf49e31f0c87157674f3fe85`, cache `openhybrid-v122-hee764d035e90`; `css/styles.css`, `css/settings.css`, `css/brand-consistency.css`, `index.html` and `js/settings/components.js` bytes match the merged tree. The staged root remains 411 files. No signed build, tag or release.

**Limits.** Physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. The History top bar still wraps its short title mid-word at 320/200%; that pre-existing issue remains owned by V11, while V9a fixes the Progress/Block Review reflow. Next slice: V9a Progress reflow on `codex/v9a-progress-reflow`.

## V9a Progress reflow — delivered 10 December 2026

V9a merged as `0b31c3c` (PR [#505](https://github.com/mjb96/openHybrid/pull/505)) from approved head `0e53afc6ce32e581c007453fade6a55bdbef39b9`; the merged tree `bc93075e6db9402a34475d749799039c3adc6523` matches the approved tree. The initial V9a implementation is `fea5455`; the Linux-font correction is `0e53afc`; the V1 delivery closeout is `76305f0`.

**Baseline reproduced before changing the layout.** At 320 px with 200% root text, the synthetic athlete made `documentElement.scrollWidth` 326 against a 320 px viewport (**6 px** whole-document overflow); the hub's content overflowed its own box by 22 px. Exercise names were squeezed to 17–33 px while carrying 169–319 px of text, and one PR badge sat at x 304–335, outside the viewport. Review → Month had **15 px** internal overflow, 12-week bar labels outside their columns, a two-column stats grid, and a table wrapper at `tabindex="-1"`.

**Delivered.** The stacked-chart buckets and 12-week columns are now containing blocks, so their absolute `.sr-only` labels are clipped by the scoped rail instead of widening the document. The exercise row has a title wrapper so the PR badge stays visible; at 200% a `14em` container query puts the name on its own line and the sparkline/delta below it. On phone-width one-line rows the decorative sparkline is hidden so the name and PR badge stay readable; the delta and metadata remain the text evidence. The band headline wraps its unit instead of colliding with Details. At 200% the single-word page title reduces to 1.8rem and the Reviews row stacks, so wider Linux font metrics cannot widen the hub. The 12-week chart is a scoped `overflow-x: auto` rail, the Review stats reflow to one column, and the exact Review table is a focusable `role="region"` with a visible focus ring. No metric model, navigation, schema, storage or dependency change.

**Evidence.** `npm run verify` passed typecheck, precache, workflow/theme guards, **3,658** Node tests and smoke. `npm run preflight` passed **69/69** browser checks in 579.2 s (two timeout retries: `theme-visibility` and `recovery-performance`, both passed on retry) on the implementation tree; the final Linux-font title/reviews adjustment is covered by the focused `progress-hub` check, a Verdana-width stress probe and exact-head CI. `progress-hub-browser-check` now reproduces the synthetic-athlete 320/200% case and asserts: document/body/hub overflow 0; every exercise name has `scrollWidth <= clientWidth`; every PR badge is inside the viewport; both stacks are `overflow-x: auto`; Review and Block Review overflow 0; the 12-week rail is scoped; stats are one column; the table is `tabindex="0"` with `overflow-x: auto` and a visible 2 px focus ring. The TI3 fixture also asserts page/review/block overflow 0 and table keyboard access at 320/200%. A Verdana-width stress probe reproduced the CI Linux-metric failure: the 2rem single-word title was 297 px against the 288 px hub; after the 1.8rem title/stacked Reviews reflow, hub overflow is 0. `touch-target` measured 2,063 controls with one documented floor; `core-ergonomics` passed AA/44 px/200%; `contrast-audit` measured all five modes with 0 P0/P1/P2; the theme guard passed. Gallery: [V9a Progress reflow](docs/screenshots/v9a-progress-reflow/README.md). Exact-head CI is authoritative.

**Closeout.** Exact-head Required verification [48401506266](https://github.com/mjb96/openHybrid/actions/runs/48401506266) passed, including all three browser shards, Android, Web static verification, CodeQL 0 alerts and the Workers preview. Post-merge security `48409290046` passed. Production `openhybrid.app` serves `sw.js` SHA-256 `9a30fb11935595b52a6ab2dbf4c382d51eb8ab566fbf266e1a02f06bd47854cd`, cache `openhybrid-v122-h1c4af308d8c9`; the affected `css/progress.css`, `css/styles.css`, `js/analytics/views/view-exercises.js`, `js/analytics/views/view-weekly-review.js` and `index.html` bytes match the merged tree. The staged root remains 411 files. The final-tree local preflight also passed **69/69** browser checks in 698.9 s (three timeout retries, all passed on retry). This closes the TI3 7 px whole-page 320/200% finding; the History top-bar wrap remains V11. No signed build, tag or release.

**Limits.** Physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. The History top-bar mid-word wrap at 320/200% remains owned by V11. No signed build, tag or release.

## W1 Wellness check-in completion — delivered 10 December 2026

W1 merged as `b5be142` (PR [#507](https://github.com/mjb96/openHybrid/pull/507)) from approved head `f1a17ab29bde1f42dd34bcc2dc6f3df18f627d6a`; the merged tree `0f2cae24a72bfcfab2bd403cccd6616aa37045ff` matches the approved tree. The initial implementation is `90f304b`; the test-only Progress correction is `cf27391`; the Light-mode cascade correction is `f1a17ab`.

**Baseline.** A completed check-in still rendered the full form at all times: 420 px tall at 390, 737 px at 320/200 and 649 px at 390/200. The only confirmation was a small `✓ Check-in saved for today` line under Save; saving, unsaved and failed states had no inline treatment; duplicate saves were not guarded; Home's quick action and rest-day action could still ask for the check-in.

**Delivered.** A completed check-in now opens a compact saved card: check mark, **Check-in saved for today**, date/observation count, one row per observed field, and a 44 px **Edit check-in** action. Edit opens the form with **Save changes** and **Cancel**; a status line states “Editing today’s check-in”, “Unsaved changes”, “Saving check-in…” or a save failure. Save is disabled and `aria-busy` while in flight, so a double click creates one record. A failed save keeps the form and the exact draft, re-enables Save, and states the failure inline as well as in the toast. A successful save returns to the compact card at the same page position and focuses Edit; Home shows `✓ Done today` for any observation (including sleep-only) and a rest-day **Review wellness check-in** action. The completed state survives reload and an offline reload. C2’s validation, missing-versus-zero semantics and recovery calculations are unchanged; no schema, navigation or dependency change.

**Measured.** The check-in section is 420 → 204 px at 390, 737 → 523 px at 320/200 and 649 → 497 px at 390/200. The compact state shows all three observations in one row at 390 and one column at 320/200; Edit is 44 px; every captured mode reports zero horizontal overflow.

**Evidence.** `npm run verify` passed typecheck, precache, workflow/theme guards, **3,658** Node tests and smoke. Focused real-Chromium checks passed: `c2-observation` (compact state, Edit/Cancel, saved rows, unsaved/saving/failure, duplicate guard, zero/missing, imported numeric strings, reload, offline reload, Home reflection, 320/200), `home-today` (done state, rest-day Review, sleep-only, long/large layouts), `recovery-performance`, `recovery-metric`, `touch-target`, `core-ergonomics`, `contrast-audit` (all five modes 0 P0/P1/P2) and the theme guard. The Light-mode legacy `#analytics-recovery p` important grey is overridden only for the W1 paragraphs; actual computed contrast is **7.68:1** for the saved confirmation, **5.98:1** for the date/neutral status/hint and **8.31:1** for invalid/failure text. Gallery: [W1 wellness completion](docs/screenshots/w1-wellness-checkin/README.md). Exact-head Required verification is authoritative and recorded on the PR.

**Closeout.** Exact-head Required verification [48422717639](https://github.com/mjb96/openHybrid/actions/runs/48422717639) passed, including all three browser shards, Android, Web static verification, CodeQL 0 alerts and the Workers preview. Post-merge security [48426331490](https://github.com/mjb96/openHybrid/actions/runs/48426331490) passed. Production `openhybrid.app` serves `sw.js` SHA-256 `5637d7393887523c2475b8648f825cca02ab2797262f1d8c7b7a569df904b650`, cache `openhybrid-v122-h54f26eda3d4d`; `css/recovery.css`, `js/analytics/views/view-recovery.js`, `js/home.js`, `js/home/today-card.js` and `index.html` bytes match the merged tree. The staged root remains 411 files. No signed build, tag or release.

**Limits.** Physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. The History top-bar mid-word wrap at 320/200% remains owned by V11. No signed build, tag or release.

### W1 usability walkthrough — W2 scope

Practical walkthrough at 390/320/200% in Light and Studio dark across Home, Train, active workout, Progress, Plans, History, Recovery and Settings. The highest-value, lowest-risk findings:

1. **Recovery Stats hero confidence wording (high value, low risk).** With one wellness signal, the hero says “Primed” while the ring says “Limited signal” and the meta says “low confidence · 1 signal”. Use the shared readiness status/confidence in the hero so Home, Progress and Recovery tell the same story; presentation only.
2. **Sleep trend copy after a self-reported check-in (medium value, low risk).** A 7.5 h check-in sleep produces “7.5 h 28-day avg” but the body still says “Log sleep data to see trends.” Say that one self-reported reading is not a trend yet and name Health Connect as the device-sleep path; keep the calculations.
3. **Weigh-in save closes without confirmation (medium value, low risk).** The sheet closes on success with no completed summary or success toast. A brief “Weight logged” confirmation (or a compact saved state) would match W1 and reduce doubt.
4. **History top bar mid-word wrap at 320/200% (known, V11).** Retained as an existing V11 reflow issue, not a W1 regression.

No architecture change is proposed for these. W2 implements items 1–3; item 4 remains V11.

## W2 Everyday feedback and recovery clarity — delivered 10 December 2026

W2 merged as `dc331ad` (PR [#508](https://github.com/mjb96/openHybrid/pull/508)) from approved head `a4de1189579d0ce4fc63baf01c542e992dc3473b`; the merged tree `d5c6184f66ec2605511ed18b3c4065ab7f488d5f` matches the approved tree. The initial implementation is `32a0f98`; the walkthrough record is `6efd975`; the Light-mode cascade correction is `a4de118`.

**Baseline reproduced before changing the copy.** With one wellness signal the Recovery Stats hero said **Primed** and “Readiness signals are positive” while the ring and meta said **Limited signal** / “low confidence · 1 signal”. One self-reported 7.5 h check-in produced “7.5 h 28-day avg” while the chart body still said “Log sleep data to see trends.” A successful new or edited weigh-in closed the sheet with no confirmation.

**Delivered.** The Stats hero now reads the shared `readiness.status` and `readiness.confidence`; low/moderate confidence stays a neutral early read, and the explanation names the evidence and why a firm verdict is not possible. The sleep panel is labelled **Self-reported sleep · 28 days** and distinguishes no readings, one reading (“a data point, not a trend”), and two-or-more readings with a chart; every state names Health Connect as the separate device-sleep source. A successful weigh-in now shows **Weight logged** or **Weight updated** with the recorded value, unit and date only after persistence succeeds; failures keep the existing error and never show success. C2 validation, date identity, failed-save rollback, scoring and thresholds are unchanged; no schema, storage, navigation or dependency change.

**Evidence.** `npm run verify` passed typecheck, precache, workflow/theme guards, **3,658** Node tests and smoke. Focused real-Chromium checks passed: `c2-observation` (one-signal hero, zero/one/three sleep states, source distinction, success/updated/imperial weigh-in confirmations, failed-save no-success), `home-today`, `progress-hub`, `recovery-performance`, `recovery-metric`, `touch-target`, `core-ergonomics` and `contrast-audit` (all five modes 0 P0/P1/P2). The Light-mode legacy paragraph rule is overridden only for W2: computed hero copy **5.98:1**, sleep state heading **15.48:1**, sleep explanation/source note **5.98:1**. Gallery: [W2 feedback clarity](docs/screenshots/w2-feedback-clarity/README.md). Exact-head Required verification is authoritative and recorded on the PR.

**Closeout.** Exact-head Required verification [48439205866](https://github.com/mjb96/openHybrid/actions/runs/48439205866) passed, including all three browser shards, Android, Web static verification, CodeQL 0 alerts and the Workers preview. Post-merge security [48442250327](https://github.com/mjb96/openHybrid/actions/runs/48442250327) passed. Production `openhybrid.app` serves `sw.js` SHA-256 `d7b8b2966671c9bf9eab3b0209801be26908744b77e289e034e7cb10fa2855e9`, cache `openhybrid-v122-h1cbd455abf47`; `css/recovery.css`, `js/analytics/charts/recovery-charts.js`, `js/analytics/views/view-recovery.js`, `js/bodyweight-sheet.js` and `index.html` bytes match the merged tree. The staged root remains 411 files. No signed build, tag or release.

**Limits.** Physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. The History top-bar mid-word wrap at 320/200% remains owned by V11. No signed build, tag or release.

### Active-workout walkthrough — W3 scope

Walkthrough at 390 Light/dark and 320/200% across start, set logging, rest, expiry and finish. W3 implements items 1–4; see below:

1. **The toast starts with a false success message (high value, trivial risk).** `#sysToast` has `role="alert"`, `aria-live="assertive"` and initial text “Session Saved ✓” while `opacity: 0`. The text stays in the accessibility tree on every load, including a first run. The toast should start empty; success/error text is written only when an action happens.
2. **Rest complete keeps a dead Pause control (medium value, low risk).** At 0:00 the 44 px control still says “Pause rest timer”, but `toggleRestPause` correctly refuses to pause a finished timer. The completion state needs a truthful action (for example a Done/dismiss control) and no dead pause affordance.
3. **Rest complete forces the progress fill to 100% (medium value, low risk).** `.global-timer-bar.rest-done .rest-progress-fill` sets `width: 100% !important` while the clock reads 0:00 and the status reads “Rest complete”; a full green bar reads as a full rest remaining. The completed indicator should agree with the clock.
4. **The rest bar does not name the next set (optional).** The highlighted row carries the next target, but the fixed bar showed only “Rest” and the clock. W3 implements the compact next-set line from the existing next-row owner; no second prescription calculation.

The finish review itself holds up: one dominant **Finish Workout** action, separated destructive discard with Undo, saved recap with PR/next-time evidence, and no overflow at 320/200%.

## W3 Rest timer and workout polish — delivered 10 December 2026

W3 merged as `85525d5` (PR [#509](https://github.com/mjb96/openHybrid/pull/509)) from approved head `00bac9ef4c3a53632f2d0ba77201ac545c779177`; the merged tree `71581822afdf47fbb7bc9ff9f6f8dc029c080031` matches the approved tree. The initial implementation is `72f407a`; the test-settle correction is `9f6c52d`; the completed-rest/load-meaning correction is `00bac9e`.

**Baseline.** The toast shipped with hidden **“Session Saved ✓”** text inside an `aria-live="assertive"` alert. At 0:00 the rest dock still offered a Pause control that refused to pause, kept Skip beside it, and forced the progress fill to 100% while the clock read 0:00. The dock named only “Rest” and the clock; the next target lived only in the highlighted row.

**Delivered.** The toast starts empty and keeps its alert/live region. At completion the Pause control becomes **✓ / Dismiss rest timer** using the existing `dismiss-rest` action, Skip is hidden, and the progress fill is 0% for the remaining-time meaning. Adding ±15 seconds after completion now actually restarts the countdown (`restTimerInt` is null after expiry) and restores Pause; reducing the revived timer to zero re-enters the truthful completed state and clears the persisted/native end. The dock now shows **Next: exercise · set · existing target**, read from the row `refreshNextSetState` already marks; no load or prescription is recalculated. The load line reuses the row's `data-load-mode` and `data-load-basis`: bodyweight and assisted work omit effective body mass, banded work names the band load, and dumbbell each/per-side/total is stated explicitly. Unknown/ambiguous modes omit the load. The line updates after ticks/un-ticks, field edits, suggested/previous fills and reload; a blank row omits the target, timed work shows time, carries show distance, warm-ups keep their W label, and the final set reads **Final set — finish when ready**. Timer persistence, Android notification mirroring and the existing actions are unchanged.

**Evidence.** `npm run verify` passed typecheck, precache, workflow/theme guards, **3,671** Node tests and smoke. New `rest_context` unit tests cover reps, load-only, blank targets, warm-ups, timed work, carries, bodyweight, assisted/banded, each/per-side/total bases, ambiguous loads and the final cue. `rest_alert_bridge` asserts a completed rest cancels the native mirror, leaves no stale snapshot and +15 schedules a fresh future end. `rest-timer-browser-check` asserts active/paused/completed/skipped states, paused adjustments, **actual elapsed time after completed → +15**, manual reduction to zero, next-target edits and transitions, reload, group rest, final set, 320/390/412 and 200% text, 44 px controls, dock clearance, toast overlap and no overflow; `c2-observation` asserts the empty initial toast. `finish-review`, `ux-active-workout`, `set-row`, `workout-history`, `touch-target`, `core-ergonomics`, `contrast-audit` (all five modes 0 P0/P1/P2) and the theme guard passed. The first exact-head CI run hit a one-off `set-row` effort-tap race during the sheet's 300 ms transition on shard 2; the rerun passed, and the check now waits for the sheet to settle before tapping. Exact-head Required verification remains authoritative and is recorded on the PR. Gallery: [W3 rest timer](docs/screenshots/w3-rest-timer/README.md).

**Closeout.** Exact-head Required verification [48454750440](https://github.com/mjb96/openHybrid/actions/runs/48454750440) passed, including all three browser shards, Android, Web static verification, CodeQL 0 alerts and the Workers preview. Post-merge security [48457051130](https://github.com/mjb96/openHybrid/actions/runs/48457051130) passed. Production `openhybrid.app` serves `sw.js` SHA-256 `114a45d9cdd4513c6a53edcb812bc1bbd74b559316a44b90967569e23b0fafa3`, cache `openhybrid-v122-h533d4687cf99`; `css/styles.css`, `index.html`, `js/timers.js`, `js/workout.js` and `js/workout/rest-context.js` bytes match the merged tree. The staged root is 412 files with `js/workout/rest-context.js`. No signed build, tag or release.

**Limits.** The Home rest pill remains the compact timer/return control; the next-set line is on the in-workout dock. Physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. The History top-bar mid-word wrap at 320/200% remains owned by V11. No signed build, tag or release.

## W4a Workout interaction corrections — delivered 11 December 2026

W4a merged as `9581b067` (PR [#510](https://github.com/mjb96/openHybrid/pull/510))
from approved head `a096ad224370d010f7d4a6f7e8ef18cf5fcd838e`; the merged tree
`14d061f4dad54135cf981407abf21b82f6b7307e` matches the approved tree. Initial
`05f9858`; tap-audit follow-up `d2e4b12`; session-key/Undo corrections
`f87635b` and `273a8954`; final ownership correction `a096ad2`.

**Baseline.** Switching from Monday Bench to Tuesday Lower Strength kept the
3:00 rest and changed its next line to Back Squat while the persisted lift was
still Bench. Removing a set during rest used a bespoke dark snackbar at
744–812 px over the 739–826 px dock, covering the clock, +15/Skip and next line.

**Delivered.** A rest now belongs to the workout identity that started it. The
timer stores the existing `workoutSessionKey`; switching to a genuinely
different day/session/week/activation dismisses the dock, clears its next-set
line and persisted end, and cancels the native mirror. Tabs, picker cancel and
reopening the same workout preserve it; a confirmed week advance with the same
weekday clears it. Starting an empty, backdated, copied or routine session also
clears it. A restored keyed rest shows no next-set context until its session is
reconciled; a legacy snapshot with no key has unknown ownership, suppresses
ambiguous next context, survives same-session reload/selection and is dismissed
by a genuinely different explicit change. Quick Activity and Today Summary use
the same reconciled selected-day path. The set-removal Undo now uses the shared
Studio Undo bar, measures clearance above the rest dock in active/paused/
completed states, re-measures on `rest-dock:change`, window and visual-viewport
resizes, keeps its 44 px Undo and exact restore action, and retains the 6 s
window. No schema, timer-identity or Android contract change.

**Evidence.** `npm run verify` passed typecheck, precache, workflow/theme
guards, **3,674** Node tests and smoke. Focused
`rest-timer` (tabs, cancel, same workout, different workout, confirmed
same-weekday/new-week advance, direct selected-day change, restored keyed/
legacy ownership, Quick Activity and Today Summary day paths, original sets
preserved, active/paused/completed Undo placement, live dock/viewport
re-measurement, 320/200%, set restore),
`set-row`, `c2-observation`, `ux-active-workout`, `finish-review`,
`touch-target`, `core-ergonomics`, `contrast-audit` and theme guard. Before/
after gallery: [W4a workout interaction](docs/screenshots/w4a-workout-interaction/README.md).
Exact-head Required verification is authoritative and recorded on the PR.

**Closeout.** Exact-head Required verification [48630042900](https://github.com/mjb96/openHybrid/actions/runs/48630042900)
passed, including all three browser shards, Android, Web static verification,
CodeQL 0 alerts and the Workers preview. Post-merge security
[48631995796](https://github.com/mjb96/openHybrid/actions/runs/48631995796)
passed. Production `openhybrid.app` serves `sw.js` SHA-256
`9060b514c99f5ecbf40f5216f93c5dd21adf73f9616dd98a71a902a6fb9026eb`, cache
`openhybrid-v122-h1cad35a89ba6`; affected bytes match the merged tree. The
staged root remains 412 files. No signed build, tag or release.

**Limits.** Physical Android folder/export, restore/reload, mirror witness, G5
and APK1 remain **NOT RUN**. History top-bar wrap at 320/200% remains V11. No
signed build, tag or release.

## W4b Input and Settings polish — delivered 11 December 2026

W4b merged as `305b1bee5c201a901c1f7a38776e1113a5be6c54` (PR
[#511](https://github.com/mjb96/openHybrid/pull/511)) from approved head
`f03e282663ca5a84e3e8c5170b6032d06fdc1f96`; the merged tree
`190a24528e44bed1fd04238470d3c16ba95749b0` matches the approved tree.

**Delivered.** The exercise picker stacks its three filters and wraps names at
narrow/large-text widths, keeps the full footer and custom-add row inside the
sheet, and retains 44 px star/info targets. Threshold pace displays and accepts
the selected distance unit (`/km` or `/mi`) while storing canonical seconds/km;
unit switches are display-only, invalid input never overwrites, and repeated
switches do not drift. Rest presets use the shared `is-selected` treatment and
`aria-pressed`, highlight only an exact match, and leave all unselected for
custom values. No schema, metric-owner, navigation or Android change.

**Evidence.** `npm run verify` passed typecheck, precache, workflow/theme
guards, **3,678** Node tests and smoke. `exercise-picker` covers the 320/200%
reflow and preserves search/filter/selection/detail behavior; `settings-nav`
covers km/mi display, 8:03/mi → 300 s/km → 5:00/km, repeated switching, invalid
input, preset change/custom/reset/reload and 320/200%; `c1-performed-identity`,
`active-program-edit`, `finish-review`, `touch-target`, `core-ergonomics`,
`contrast-audit` (all five modes 0 P0/P1/P2) and theme guard pass. New pace unit
tests cover conversion, round trips and bounds. Computed pace-unit contrast is
**5.98:1** Light and **7.21:1** Studio dark. Gallery:
[W4b input and settings](docs/screenshots/w4b-input-settings/README.md).
Exact-head Required verification is authoritative and recorded on the PR.

**Closeout.** Exact-head Required verification [48636160842](https://github.com/mjb96/openHybrid/actions/runs/48636160842) passed,
including all three browser shards, Android, Web static verification, CodeQL 0
alerts and the Workers preview. Post-merge security
[48649138662](https://github.com/mjb96/openHybrid/actions/runs/48649138662)
passed. Production `openhybrid.app` serves `sw.js` SHA-256
`ceb175a6bee712ce17205af63a54dd6eb5284ea25a0ad65a96261e98958aa99c`, cache
`openhybrid-v122-h05a49f9795b3`; affected `settings.css`, `styles.css`,
`analytics.js`, `analytics/utils.js`, `app.js`, `settings.js`,
`settings/registry.js`, `settings/render.js` and `index.html` bytes match the
merged tree. The staged root remains 412 files. No signed build, tag or release.

**Limits.** Physical Android folder/export, restore/reload, mirror witness, G5
and APK1 remain **NOT RUN**. History top-bar wrap at 320/200% remains V11. No
signed build, tag or release.

## Usability sprint W1–W4b — completed 11 December 2026

The owner-directed usability sprint is complete and merged in order:

| Slice | Merge | Scope |
| --- | --- | --- |
| W1 | `b5be142` | Wellness check-in compact completion and Home done state |
| W2 | `dc331ad` | Readiness/sleep/weigh-in feedback and Light cascade |
| W3 | `85525d5` | Rest completion, next-set context and toast truth |
| W4a | `9581b067` | Session-keyed rest ownership and shared Undo clearance |
| W4b | `305b1bee` | Exercise-picker reflow, pace units and preset selection |

The final code baseline is `305b1bee`; this documentation closeout is the final
main commit after it. W1–W4b are recorded as **completed** in
`docs/IMPROVEMENT_ROADMAP.md`. No W5 or further usability audit is authorised;
Cycle 3 may resume from the final baseline. All outstanding physical Android /
G5 / APK1 gates remain unchanged and **NOT RUN**. No signed build, tag or
release.

## Design review addendum

On 5 December the local repository opened clean on `main` at `a06a7c1`.
The original documentation PR #469 is already in that history as `a18260f`.
The product review was performed at `a06a7c1` and saved on
`codex/product-design-review`. The production and device evidence below
remains tied to the revisions named there.

Read the [Studio athlete review](docs/design/studio-athlete-review.md) and
[canonical proposal order](docs/IMPROVEMENT_ROADMAP.md#269-studio-athlete-review--proposed-slices).
The owner accepted the direction and sequence in principle on 5 December.
The four standalone specs, [mockup board](docs/mockups/studio-design-review.html)
and [screenshot gallery](docs/screenshots/design-review-2026-12-05/README.md)
are available in the checkout. The order is **UX4 → G5 → PL9 → IM3 → IM2**.
G5 retained its existing roadmap scope and followed UX4 as a separate Android
implementation; it merged as `2908479`, with physical device verification still
outstanding.

The original Studio sequence is complete at product baseline `4a9b187`.
G5 physical-device verification remains an owner gate.

## Training intelligence handoff

On 7 December 2026 the product owner accepted the training intelligence
direction and **TI1 → TI2 → TI3 → TI4 → TI5** in principle, approved TI1's
scope and implementation, and approved the design handoff. The design package
merged as `864b088` (PR [#482](https://github.com/mjb96/openHybrid/pull/482));
TI1 merged as `49f53f9` (PR [#484](https://github.com/mjb96/openHybrid/pull/484))
and its closeout merged as `1736c615` (PR [#485](https://github.com/mjb96/openHybrid/pull/485)).
TI2 was approved after TI1 closeout and merged as `6e648d6` (PR
[#486](https://github.com/mjb96/openHybrid/pull/486)) from approved head
`42d0bfd`; it is released and production-verified. TI3 merged as `0ce4d1e`
from approved head `a161533`; TI4 merged as `a8c0933` from approved head
`11ffdc7`. TI5 merged as `49b8947` from approved head `97e9b94`; all three are
production-verified. APK1 merged as `952c398`; the REL1 release-verifier
correction merged as `c6e6756`, and build-only APK 1554 is distributed for
physical testing. See the
[design review](docs/design/training-intelligence-review.md), [shared contract](docs/design/training-intelligence-contract.md),
[TI1 specification](docs/design/ti1-explain-next-session-target.md),
[TI2 specification](docs/design/ti2-one-coaching-action.md),
[TI3 specification](docs/design/ti3-programme-block-review.md),
[TI4 specification](docs/design/ti4-review-lighter-week.md),
[TI5 specification](docs/design/ti5-bodyweight-strength-context.md) and
[canonical sequence](docs/IMPROVEMENT_ROADMAP.md#training-intelligence-design-and-handoff).

### TI1 implementation — delivered

The owner-approved scope was the initial catalogue-confirmed barbell
prescriptions, the 21-local-day recency cutoff, the complete matching
prescription, the same activation/programme/planned weekday, the removal of the
automatic body-goal hold for eligible lifts and one authoritative decision
shared by Train and the saved receipt. TI1 merged on 7 December 2026 as
`49f53f9` from approved head `f835824`; the merged tree matches the preserved
implementation head `726464c`. The design handoff includes the accepted
test-only repair to `scripts/progress-hub-browser-check.mjs`; no production code
was changed by that repair.

Implemented: one scoped `evaluateProgressionDecision` owner in `js/engine.js`
(consumed by `computeDiagnosticForLift` and `session-recap.js`), exact
finished/lifecycle/row-count/load/basis/`tr` matching, the 21-day return gate,
the Double/Linear/Rep-first rules, repeated-miss and validated-effort holds,
feasible plate-rung selection, the same decision for the next verified receipt
slot, the post-start-only Use action, and the `Why this target?` evidence block.
History, PRs, set logging, programmes and non-barbell/J&T/Shed behaviour keep
their owners. No schema, dependency, network, permission or programme write.

Evidence: [38 focused model/receipt cases](tests/progression_evidence.test.js),
the extended [finish receipt browser check](scripts/finish-review-browser-check.mjs)
and [active-workout browser check](scripts/ux-active-workout-browser-check.mjs),
and the [before/after gallery](docs/screenshots/ti1-next-target/README.md).
Rendered captures cover 320/390/412 in Light and Studio dark, 200% text,
pre-start, the evidence disclosure, partial, returning, hard-effort and receipt
states. The same saved workout advanced to its next Monday slot shows the same
`107.5 kg × 5` and recorded-evidence sentence in Train and the receipt.

Post-merge release run [47721436144](https://github.com/mjb96/openHybrid/actions/runs/47721436144)
passed and built signed **versionCode 1541 / versionName 1.0.1541**, incrementing
the IM2 release (1538). The APK and AAB carry certificate SHA-256
`170ad09e2aa5f5c62416239b0e7279ccf4daecf77102c57177b5a0a3fb8a7af0`, unchanged
from the prior release. APK artifact `16017408092` and AAB artifact `16017397989`
are on that run. Production `openhybrid.app` returns 200 and serves the merged
root: `sw.js` cache `openhybrid-v122-ha65a1a060d79` (SHA-256
`dee63b9e514aced022d8c8a6db94caa716bccd0c956a3c504d85408fc46498d4`), with
matching `js/engine.js`, `js/session-recap.js`, `js/workout.js`,
`css/styles.css` and `index.html`.

Local gates: `npm run verify` green (3,425 tests, typecheck, precache, guards,
smoke); `npm run preflight` green, **67/67** required browser checks in 583.0 s
at concurrency 3 (two automatic timeout retries passed). Exact-head CI: required
run [47719530980](https://github.com/mjb96/openHybrid/actions/runs/47719530980),
CodeQL/security run [47719530912](https://github.com/mjb96/openHybrid/actions/runs/47719530912)
and push run `47719527098` all passed; the final PR was CLEAN. No TI1-specific
check failed.

Residual risk: stored history still has no per-set equipment-profile identity;
the current active plate inventory is used. Unsupported or changed barbell
evidence suppresses the increase rather than falling back to a generic rule.
The historical receipt projection uses the plan target and moved schedule
available when reopened; later workouts are cut off at the described session.
G5 physical-device verification and the deferred CI infrastructure debt remain
unchanged.

### TI2 implementation — delivered

TI2 merged as `6e648d6` from approved head `42d0bfd`; the merged tree matches the
approved head. It is released as versionCode 1543 / versionName 1.0.1543 and
production-verified. `js/home/strength-insight.js` is the pure selection owner for the approved order: planned deload → return
after >21 local days → missed planned strength sessions (prior 14 days ending
yesterday, at least three opportunities/two misses/half missed) → repeated
effort near failure (two latest finished comparable performances in 21 days,
each with at least two explicit ratings and half of working sets rated, at least
half of those rated at ≤1 RIR in each) → repeated rep misses from TI1's engine
evidence. One-offs, imports, runs/walks on a strength day and ambiguous or
conflicting schedules do not satisfy it. Home and the live Week review share the
copy and one exact route; historical weeks stay observational, safety warnings
keep their owner, and Back restores the invoking row/focus. No schema,
dependency, network, permission or programme write is part of TI2.

Evidence: focused coverage in `tests/home_strength_insight.test.js`,
`tests/weekly_review.test.js`, `tests/intensity_mix.test.js`,
`tests/progress_share_card.test.js` and `tests/weekly_review_view.test.js`;
extended real-browser checks in `scripts/home-today-browser-check.mjs` and
`scripts/progress-hub-browser-check.mjs`; rendered matrix at
[docs/screenshots/ti2-one-coaching-action](docs/screenshots/ti2-one-coaching-action/README.md).
Local `npm run verify` is green (all Node tests, typecheck, precache, guards,
smoke); `npm run preflight` is green at 67/67 required browser checks in 792.6 s
at concurrency 3. Four unrelated checks (`theme-visibility`, `customize`,
`module-toggles`, `program-preview-consistency`) each timed out once under the
concurrent load and passed on the automatic retry; all four were rerun
individually and passed without a retry. Exact-head CI was green: required run
[47734682062](https://github.com/mjb96/openHybrid/actions/runs/47734682062)
passed after rerunning the documented `performance-baseline` installed-upgrade
flake, push run
[47734664786](https://github.com/mjb96/openHybrid/actions/runs/47734664786)
passed, and security run
[47737824329](https://github.com/mjb96/openHybrid/actions/runs/47737824329)
passed. No TI2-specific check failed.

The owner accepted the Home placement deviation: the advice card keeps its
established place after Today and the quick actions. The earlier specification
wording ("before Quick actions") is superseded and recorded in the TI2 spec and
delivery view.

Post-merge release run
[47737824342](https://github.com/mjb96/openHybrid/actions/runs/47737824342)
passed and built signed versionCode 1543 / versionName 1.0.1543 with the unchanged
certificate SHA-256 `170ad09e2aa5f5c62416239b0e7279ccf4daecf77102c57177b5a0a3fb8a7af0`.
APK artifact `16024322912` (SHA-256
`2ab1a54c54831bac01036ad510149e737333ef4140ec3042d7888229b75e42ce`) and AAB
artifact `16024422995` (SHA-256
`200a49b95e3df39b62e5b50bdb7cd4898aa611be994daad039989c413096e730`) are on that
run. Production `openhybrid.app` returns 200 and serves `sw.js` cache
`openhybrid-v122-h0cf441c453a5` (SHA-256
`d4b6b422dc37308cd6c80b81158840785ec0e1b5d3f65270321cbed792bf7104`), with
matching `index.html`, `js/home/strength-insight.js`, `css/styles.css`,
`js/analytics/views/view-weekly-review.js`, `js/analytics/share-card.js` and
`js/app.js` hashes.

G5 physical-device verification and the deferred CI infrastructure debt remain
unchanged.

### TI3 implementation — delivered

TI3 merged as `0ce4d1e` (PR [#493](https://github.com/mjb96/openHybrid/pull/493))
from approved head `a161533`; the change set is byte-identical to the approved
tree (34 files, patch SHA-256
`91753c4407fab26d7273288f66a1f8943ca2348f919fe1ef10075db4bfee351a`). Block
Review now separates planned attendance, saved set targets and comparable lifts,
and the calendar report no longer states average adherence. No schema, history
mutation or new store.

Evidence: `npm run verify` passed 3,512 Node tests; focused `progress-hub`,
`all-lifts` and `navigation-origins` checks passed 48/48; `npm run preflight`
passed 67/67 in 556.8 s with one successful retry. Exact-head CI run
`47799841204` was green. Production build
`c09ef271-5663-4bcf-83ed-1b3587012730` serves `sw.js` cache
`openhybrid-v122-h96ebbf4edb3b`; security run `47894483492` passed. No signed
Android build, tag or GitHub Release was created.

**Residual (closed by V9a, `0b31c3c`):** the 320px/200% text audit found a
7px whole-page horizontal overflow from page chrome outside Block Review. V9a
removed it: the synthetic-athlete 320/200% case now reports document/body/hub
overflow 0, the Progress and Review assertions cover the whole page, and the
scoped chart rails contain their visually hidden labels. The History top-bar
mid-word wrap remains separately owned by V11.

### TI4 implementation — delivered

TI4 merged as `a8c0933` (PR [#494](https://github.com/mjb96/openHybrid/pull/494))
from approved head `11ffdc7`; the merged tree matches (`587df0c8…`). It was
implemented on `codex/ti4-lighter-week` under the approved
[TI4 specification](docs/design/ti4-review-lighter-week.md). It replaces the
Block Review direct deload action with an evidence-gated **Review a lighter
week** preview, writes only the target week's `intensityLabel`, and offers exact
Undo. The Home advisory deload card and the warning's direct current-week
mutation are retired; the warning evidence/dismiss and the editor's manual
deload remain. No schema or history mutation, no signed build, no tag.

Exact-head CI run [47923972471](https://github.com/mjb96/openHybrid/actions/runs/47923972471)
passed all three browser shards, Android, web static, classification, CodeQL and
Required verification; post-merge security run
[47927033186](https://github.com/mjb96/openHybrid/actions/runs/47927033186)
passed. Production serves the merged `sw.js`
(`openhybrid-v122-hf6dc282988d7`) and key module/CSS/index bytes.

Local evidence after review corrections: `npm run verify` passed 3,535 Node
tests plus typecheck, precache, workflow/theme guards and smoke; `npm run
preflight` passed 67/67 required browser checks in 597.4 s (two bounded timeout
retries). The target-week check now reads the real nested
`week.lifts[day][exercise]` records and covers completed, incomplete and drafted
rows plus session overrides and blank scaffolding. The occurrence contract
requires explicit finishes, planned exercises and prescriptions, complete
working sets and matching planned set counts; inferred legacy completion stays
in TI3 reporting and never qualifies TI4, while an explicit in-progress status
also fails; effort uses the shared validator.
TI4 evaluates every qualifying cohort independently and then deduplicates by
greater unrounded decline and programme order, leaving TI3's display selection
unchanged. The extended `all-lifts` check covers zero writes on open,
Escape/focus, stale-preview refresh, touched-week terminal Close, save failure,
duplicate suppression, the one-label write, exact Undo, failed Undo save and
320/200% sheet geometry. `home-today` covers the retained warning/dismiss/focus
and the absent advisory and mutation controls; `program-preview-consistency`
proves the saved label resolves to the same `2 × 5` in plan detail and the
cockpit.

### TI5 implementation — delivered

TI5 merged as `49b8947` (PR [#495](https://github.com/mjb96/openHybrid/pull/495))
from approved head `97e9b94`; the cycle-2 implementation is complete. It was
implemented on `codex/ti5-bodyweight-strength` from `a8c0933` under the approved
[TI5 specification](docs/design/ti5-bodyweight-strength-context.md).
The existing Weight trend gains a flat **Bodyweight and strength** section for
the same 21-day window: the shared fitted rate and weigh-in count, up to two
dated comparable-lift rows with Higher/Similar/Lower estimates, exact History
links, and insufficient/error states. Strength evidence requires explicit
finishes, the current activation or routine-provenanced one-offs, matching
weekday/prescription/basis, and at least three dates across both halves.
Bodyweight, e1RM, history and date owners are reused; no schema, goal or
programme write, and no causal or body-composition claim. No signed build,
tag or release; G5 physical Android remains **NOT RUN**.

The review follow-up keeps the validated 21-day calendar fit, set eligibility and
AA supporting copy. The same validated, corrected log now supplies the
seven-day average. An empty seven-day window has no average. Summary-only
finishes require a real ISO timestamp and positive whole set counts. The latest
unambiguous workout for an exercise and date supplies at most one occurrence.
Cohorts use recorded equipment and distinguish stamped target reps from
unstamped logged reps. Metric evidence retains microplate precision. History
checks actual activity rows for uniqueness and shows **Source workout
unavailable** for ambiguous evidence.

History list, detail and Strength chips share entry setup in `js/activities.js`.
Escape, Android Back and the History header restore the corresponding origin.
The History list and calendar can still open restored records by their exact
slots. TI5 return focus follows workout identity through evidence reranking and
Undo. The focused bodyweight and History Chromium checks cover these paths,
including the restored collision and return without a write. Light and Studio
dark screenshots were inspected at 390 px, plus 412 px Light and 320 px Studio
dark at 200% text. G5 physical Android verification remains **NOT RUN**.
The later build-only test APK is versionCode **1554**; its physical testing
remains **NOT RUN**.

Takeover verification passed 277 focused Node tests and full `npm run
preflight` with 3,564 Node tests and 67 browser checks in 538.4 seconds.
The first preflight exposed the Running evidence Back regression. Restoring
its two-step History return passed the focused Running check and the full
rerun. The settings navigation check passed on its single timeout retry.
The Progress and History tap maps reported zero defects. An independent
Chromium probe reopened the populated TI5 comparison offline and confirmed
exact History, Escape return and unchanged storage.

Post-merge security run [47956027563](https://github.com/mjb96/openHybrid/actions/runs/47956027563)
passed. Production serves the merged `sw.js`
(`openhybrid-v122-h4791450a9705`). No signed build, tag or release was created.

### APK1 implementation — delivered

APK1 merged as `952c398` (PR [#496](https://github.com/mjb96/openHybrid/pull/496))
from approved head `782c4f3`; the merged tree matches. It is the Cycle 2
Android navigation closeout on `codex/apk1-navigation-inset` from `49b8947`. The native shell now publishes
`--app-safe-bottom` from the real `navigationBars()`/`mandatorySystemGestures()`
union (gesture and three-button navigation) in addition to the existing top
inset. The bottom navigation, rest timer, sheets and content clearance all use
the shared safe-area token, and a body-level fill extends the Studio navigation
background through the system inset. The fill is 0px in ordinary browsers and
`max()` prevents double padding in installed PWAs. The focused safe-area check
covers 24px gesture and 48px three-button insets, keyboard-safe resize, rotation
via the insets re-fire, and zero-inset desktop parity. No schema, signed build,
tag or release. Physical Android navigation verification remains **NOT RUN**.

Local evidence: `npm run verify` 3,565 Node tests; `npm run preflight` 67/67
browser checks in 779.1 s (three bounded retries). The focused safe-area and
UX1 active-workout checks passed. Android compilation/verification is the
exact-head CI gate.

Post-merge security run [47965280137](https://github.com/mjb96/openHybrid/actions/runs/47965280137)
passed. Production serves the merged `sw.js`
(`openhybrid-v122-hc19d33030512`). No signed build, tag or release was created.
Cycle 2 implementation is complete; physical Android navigation remains
**NOT RUN**.

### REL1 implementation — delivered

REL1 corrects the release-verification parser. It merged as `c6e6756` (PR
[#497](https://github.com/mjb96/openHybrid/pull/497)) from approved head
`d1c8b27`; the merged tree matches. The build-only failure was diagnosed as a
**format change in build-tools 37**, not a signing failure or an unsigned APK:

- build-tools ≤36: `Signer #1 certificate SHA-256 digest: <hash>`
- build-tools 37: `V2 Signer: certificate SHA-256 digest: <hash>` and
  `V3.0 Signer: certificate SHA-256 digest: <hash>`

The parser accepts both formats. If a command succeeds but yields no parseable
signer, verification prints only a safe shape diagnostic (line count and
signer-label family; no certificate material or secrets) and remains
fail-closed. No Gradle signing change, explicit re-sign, key rotation, identity
relaxation or new dependency. Failed build-only run `47965626689` produced
versionCode 1553 but was never distributed and remains outside the ledger.
Exact-head CI run `47969394976` and post-merge security run `47970501215`
passed. No tag or GitHub Release.

### Build-only signed APK — versionCode 1554 distributed

Run [47970576855](https://github.com/mjb96/openHybrid/actions/runs/47970576855)
built from `c6e6756` with `publish=false` and succeeded. The workflow verifier
reported:

`release artifact verification OK — com.mjb96.openhybrid 0.0.0-main.1554 (1554), certificate 170ad09e2aa5f5c62416239b0e7279ccf4daecf77102c57177b5a0a3fb8a7af0`

The signed APK and AAB are in artifact
`openhybrid-0.0.0-main.1554-47970576855`
([artifact page](https://github.com/mjb96/openHybrid/actions/runs/47970576855/artifacts/16127583351)),
with `SHA256SUMS-0.0.0-main.1554.txt`. I re-downloaded the artifact, checked
both SHA-256 sums, read the badging (`com.mjb96.openhybrid`, 1554,
`0.0.0-main.1554`) and read the same certificate from the APK with build-tools
36.1.0/37.0.0 and from the AAB with keytool; `jarsigner -verify` reported
`jar verified`. No GitHub Release, tag or publication occurred. The build is
recorded in `docs/RELEASES.md`; physical Android navigation and G5 remain
**NOT RUN**.

## UX4 outcome

The design handoff merged on 5 December as `332f51c` (PR #471). The approved
first slice, [UX4 — next set clear during rest](docs/design/ux4-workout-rest.md),
merged as `c9129d9` (PR #472) after all required checks passed on approved head
`3058fe9`. It keeps the five set columns, checked-row record badges, timer state
machine, pause/adjust/skip actions and workout data; only presentation and the
live-PR announcement path changed. G5, PL9, IM3 and IM2 followed; the Studio
sequence is complete.

Evidence for the slice is in
[docs/screenshots/ux4-workout-rest](docs/screenshots/ux4-workout-rest/README.md):
before/after renders at 320/390/412 in Light and Studio dark, 200% text,
paused/completed states and a published 48px bottom inset. The dock clears the
nav by 8px and the focused next row by 8px, with four measured 44px controls.
No schema, migration, dependency, network or permission change is part of UX4.

Post-merge verification and release (run `47561686516`) passed: all browser
shards, static, Android, CodeQL and Cloudflare preview green; signed APK/AAB
built at **versionCode 1530 / versionName 1.0.1530**. The APK and AAB carry the
same signing certificate SHA-256 `170ad09e…8a7af0` as the previous release
(versionCode 1529). Production `openhybrid.app` serves `sw.js` SHA-256
`d52f0b8c…34ceed` plus matching `js/timers.js`, `js/workout.js` and
`css/styles.css`, identical to the merged staged web root. Packaged
`assets/www` also matches that staged root byte-for-byte.

## G5 outcome

[G5 — closed-app rest alerts](docs/design/g5-closed-app-rest-alerts.md) merged
as `2908479` (PR #476) from approved head `d44900d`; the merged tree matches the
approved head. The web timer remains authoritative and Android mirrors one
validated snapshot to one `AlarmManager` alarm with `SCHEDULE_EXACT_ALARM` plus
inexact fallback, foreground suppression, stable rest identity, cancellation on
every transition and a bounded 120-second stale cutoff. The receiver is
non-exported and there is no service, wakelock, polling, dependency or network
surface. One Settings row reports app-level notification permission and the Rest
Timer channel.

Post-merge run `47590658869` passed all required jobs and built signed
**versionCode 1534 / versionName 1.0.1534**. The APK and AAB carry the same
certificate SHA-256 `170ad09e…8a7af0` as versionCode 1530; packaged `assets/www`
matches the merged staged root byte-for-byte outside host-only
`.nojekyll`/`.DS_Store`. Production serves `sw.js` SHA-256
`a33d79cd…b262956c` with matching `js/timers.js`, `js/notifications.js` and
`js/settings/render.js`.

**Physical Android verification is NOT RUN.** The owner deferred it until after
merge using the signed APK. The
[device matrix](docs/design/g5-android-device-matrix.md) remains the release gate;
CI is not device evidence.

## Studio cycle outcome

The approved sequence **UX4 → G5 → PL9 → IM3 → IM2** is complete on `main` at
`4a9b187`:

| Slice | Merge | Signed release |
| --- | --- | --- |
| UX4 foreground rest / next set | `c9129d9` (#472) | versionCode 1530 |
| G5 closed-app rest alerts | `2908479` (#476) | versionCode 1534; **physical Android matrix NOT RUN** |
| PL9 plan editor identity | `87b9167` (#477) | versionCode 1536 |
| IM3 recorded set effort | `d63c680` (#479) | versionCode 1537 |
| IM2 muscle volume | `4a9b187` (#480) | versionCode 1538 |

Each merge used its approved head and the standard signed APK/AAB build; signing
continuity and packaged staged-root parity are recorded in the release evidence.
Production serves the merged roots. G5 physical Android delivery remains the one
outstanding release gate. The docs-only G5 release aggregation failure and stale
shard-artifact issue were fixed in INF1, merged as `0ee735b` (PR
[#488](https://github.com/mjb96/openHybrid/pull/488)); §5 records the measured
fixes.

## Infrastructure optimisation cycle (INF1–INF3) — delivered

INF1 (`0ee735b`), the installed-upgrade harness fix (`6ea5273`), INF2
(`39ddb13`) and INF3 (`e6a8d492`) are merged and verified. The exact-head PR run
is the authoritative gate; branch pushes do not duplicate it, and docs-only PRs
skip browser/Android only through the fail-closed aggregate. Signed Android
builds are milestone-only; the highest distributed versionCode is recorded in
`docs/RELEASES.md`, and the next milestone must use a later commit and a higher
versionCode. No milestone tag or GitHub Release was created by INF3. TI3 merged
as `0ce4d1e`; TI4 merged as `a8c0933`; TI5 merged as `49b8947`. APK1 is the
remaining navigation closeout; no signed build or `v0.2.0` tag exists.

## Verification reliability handoff (INF1)

On 7 December the owner paused TI3–TI5 and put verification reliability first.
INF1 merged as `0ee735b` (PR [#488](https://github.com/mjb96/openHybrid/pull/488))
from approved head `f971c6d`; the merged tree `34698f86…` matches the approved
tree. TI3 is preserved at `d6e93b2` on `codex/ti3-programme-block-review`
(no PR). TI2's documentation closeout is this PR (#487), rebased on INF1 for
fresh exact-head approval. Measured causes and fixes:
- **Stale shard evidence.** Run 47739158343 kept four same-named
  `browser-report-2` artifacts across attempts, so the aggregate could validate
  the attempt-1 failure while the latest attempt passed. Reports now carry run
  id, attempt, head SHA and inventory fingerprint; names are attempt-scoped; the
  aggregate selects the latest attempt per shard and refuses a foreign,
  missing, duplicate or ambiguous set. In CI a report without a positive
  integer attempt is refused; a legitimate partial rerun may still mix attempts.
- **Partial service-worker cache.** A failed install left an incomplete new
  cache that stopped the installed client upgrading. Only a positively
  incomplete cache is deleted: a complete same-name cache and an uninspectable
  cache are kept, so an interrupted reinstall cannot remove the active working
  cache. `tests/sw_install_cache.test.js` evaluates the real `sw.js` for all
  three cases; the previous worker fails the added browser assertion (`rc=1`)
  and five consecutive performance baselines pass with the fix.
- **Leaked Chromium.** 96 Playwright PIDs (51 reparented, load average 9.08)
  survived the old group-only cleanup because Chromium leads its own session
  (`pgid == pid`). Each attempt now carries a cleanup token in its environment;
  the runner sweeps the exact `OPENHYBRID_BROWSER_TOKEN=<token>` assignment on
  every close, timeout and SIGINT/SIGTERM, leaving concurrent attempts with
  other tokens and unrelated processes untouched. Checked runs end with zero
  Playwright processes; the regression test proves an escaped browser survives
  the group signal and dies on the token sweep.
- **Timeout headroom.** `touch-target` (199.5 s), `progress-hub` (257.5 s) and
  `warmup-ramp` (184.3 s) each passed every assertion after a 180 s retry;
  ceilings are 240/300/240 s. Assertion failures are never retried and a timeout
  is retried at most once.

Gates: `npm run verify` green (3,457 tests), workflow gates 8/8, shard tests
23/23, cleanup tests 3/3, SW install tests 3/3, and `npm run preflight` green at
67/67 in 444.1 s with no retries. Earlier runs under heavier desktop load passed
with one or two bounded retries; local wall-clock still varies, so CI remains
the timing authority. No check failed twice and no assertion is weaker. No schema, signing, branch-protection,
dependency or production change.

Post-merge: CodeQL run `47756155942` passed (the repository is public, so CodeQL
is the active scanner and Semgrep is skipped by its existing condition). Release
run `47756155999` built signed versionCode 1544 / versionName 1.0.1544 with the
unchanged certificate SHA-256 `170ad09e…8a7af0`; APK artifact `16032069656`
(SHA-256 `9508efe0…e1681`) and AAB artifact `16033095482` (SHA-256
`2d2f934c…bcf9`) are on that run. Production returns 200 and serves the merged
`sw.js` (`72e02af3…`) and `index.html` (`f00b168b…`) bytes exactly. The residual
limitation is the duplicate push+PR full verification (two runs, 12 jobs,
~5 m 15 s each on the same head); INF2 removes it. G5 physical-device
verification remains NOT RUN.

## CI and agent workflow handoff (INF2)

INF2 merged as `39ddb13` (PR
[#489](https://github.com/mjb96/openHybrid/pull/489)) from approved head
`2b3be9f`; the merged tree matches. The separate installed-upgrade harness fix
merged as `6ea5273`. It streamlines the gate without removing coverage:
- **One full verification per pull-request head.** Branch-push triggers are
  removed and `concurrency` cancels a superseded PR run; release and manual runs
  never cancel. The exact-head PR run is authoritative.
- **One aggregate.** `Required verification` depends on static, all three
  browser shards and Android. It independently recomputes the documentation-only
  classification from the exact base/head diff; browser/Android may be skipped
  only when the classifier succeeded, agreed and static passed. Missing,
  cancelled, skipped or misclassified evidence fails closed.
- **Exact PR head provenance.** Browser reports carry both the checked-out head
  and the PR head, so an artifact from an older head cannot satisfy the
  run/attempt check.
- **Local policy.** Routine work runs `npm run verify` plus the browser checks
  for the changed surfaces; the full preflight is retained for high-risk
  changes: storage/schema/migrations, offline/PWA/SW/precache, verification or
  CI infrastructure, shared UI/navigation/theme, Android/release/signing and
  dependency/toolchain. `AGENTS.md` records the permanent nine-step workflow.
- **Measured baseline.** One exact head previously produced two full runs
  (12 jobs, ~5 m 15 s each). Chromium installation measured ~21 s per shard and
  npm `ci` ~1 s, so no browser cache was added; npm and Gradle caches stay.
- **Installed-upgrade gate root cause (merged separately as `6ea5273`).** The
  gate's 300 ms fetch through the old controller starved `skipWaiting`
  activation on loaded Linux runners: 4/6 diagnostic shard-2 runs showed a
  complete new cache and a waiting new worker while the old worker still served
  the old module; 6/6 passed when the fetch paused until the registration
  settled. The failed install was retried with identical bytes, so Chromium did
  not suppress the reinstall. Test-only correction; no production service
  worker change.

## Milestone release handoff (INF3)

INF3 merged as `e6a8d492` (PR
[#491](https://github.com/mjb96/openHybrid/pull/491)) from approved head
`01df934`; the merged tree matches. The merge triggered only Security scanning,
with no automatic signed Android build. It changes the Android distribution path
only; the shared web app and continuous PWA deployment are unchanged:
- **No automatic signed builds.** `release-aab.yml` no longer runs on a `main`
  push. It runs for an annotated `vMAJOR.MINOR.PATCH` tag on `main`, or a manual
  dispatch on that tag. No workflow creates a tag.
- **Versioning.** `versionName` is the tag; `versionCode` remains the commit
  count and must exceed 1554 and the previous GitHub Release. Downgrades,
  non-main/lightweight tags and duplicate releases fail closed. Pre-1.0.0 tags
  are published as GitHub pre-releases.
- **Distribution.** A successful build publishes one GitHub Release with the
  signed APK, AAB, `SHA256SUMS` file, release notes from the annotated tag, the
  exact source commit and the signing certificate SHA-256. Before publication
  the APK is checked for the fixed application ID, version metadata and
  certificate; the AAB is independently checked for the same metadata with
  bundletool, a valid jarsigner signature and the same certificate. The
  annotated tag object and version ordering are revalidated while holding the
  atomic publication lock (`refs/openhybrid/release-lock`); a second publisher
  fails without cancelling the first. It never overwrites.
- **Build-only operation.** A manual dispatch with `publish=false` (the default)
  builds on the current `main` tip or an existing milestone tag, verifies and
  uploads the signed artifacts and checksums, and never creates a release. A
  main build uses `0.0.0-main.<commitCount>` and must still exceed the last
  signed build and the latest GitHub Release. Signed workflow artifacts in this
  public repository are not private distribution.
- **Concurrency.** The release workflow has no shared concurrency group: GitHub
  can replace a pending run even with `cancel-in-progress: false`. Duplicate
  protection is the pre-build guard plus atomic release creation. The reusable
  verification workflow groups non-PR runs by run id, so a milestone build is
  never replaced.
- **Publication gate.** `v0.2.0` is **not tagged or published**. The owner tags
  after APK1 and explicit publication approval; the tag message is the release
  notes. See [the v0.2.0 readiness checklist](docs/design/v0.2.0-release-readiness.md). The highest distributed versionCode (1554) is recorded in
  `docs/RELEASES.md`; build-only 1554 was uploaded as a workflow artifact, not a
  GitHub Release. A milestone must use a later commit and higher versionCode
  than that ledger, not merely a later GitHub Release.

## 1. Read before implementing

Start with [AGENTS.md](AGENTS.md), then its linked product, design, architecture,
roadmap and acceptance documents. The repository is the briefing: no chat
history is required. The former long two-agent briefs are consolidated into
[docs/ENGINEERING_CONTRACTS.md](docs/ENGINEERING_CONTRACTS.md); no settled
implementation rule is intentionally discarded. `CLAUDE.md` is the mandatory
read shim, not a competing brief.

## 2. Exact baseline and repository state

| Item | State at this handoff |
| --- | --- |
| Repository | `mjb96/openHybrid`; public GitHub repository, AGPL-3.0-only source. Local-first static PWA and Android wrapper. |
| Production baseline verified in this handoff | `c6e6756` (REL1, PR [#497](https://github.com/mjb96/openHybrid/pull/497)), squash-merged 8 December Sydney from approved head `d1c8b27`; merged tree matches. Previous product baselines: `952c398` (APK1, PR #496), `49b8947` (TI5, PR #495), `a8c0933` (TI4, PR #494), `0ce4d1e` (TI3, PR #493), `6e648d6` (TI2, PR #486), `49f53f9` (TI1, PR #484), `4a9b187` (IM2, PR #480), `d63c680` (IM3, PR #479), `87b9167` (PL9, PR #477), `2908479` (G5, PR #476), `c9129d9` (UX4, PR #472). |
| Last product feature head | TI5 merged from `codex/ti5-bodyweight-strength` (`97e9b94`) as `49b8947`; APK1 merged from `codex/apk1-navigation-inset` (`782c4f3`) as `952c398`; REL1 merged from `codex/rel1-release-verification` (`d1c8b27`) as `c6e6756`. Production serves the merged root. Build-only signed APK **1554** was distributed as a workflow artifact only. The highest distributed versionCode is **1554** (`docs/RELEASES.md`); failed build-only 1553 was never distributed. No signed build was created for TI3–TI5 or APK1, and no tag or GitHub Release exists. The earlier UX3 head `94c724f` and release-fix head `68f1fb8` are also merged; do not cherry-pick them again. |
| Documentation work | Agent handoff merged as `a18260f` (PR #469). The Studio design review merged as `332f51c` (PR #471). The Studio cycle closeout is `05be494` (PR #481). The training intelligence design handoff merged as `864b088` (PR [#482](https://github.com/mjb96/openHybrid/pull/482)), including the Monday-only Progress fixture repair (briefly isolated as #483, now closed). A docs-only follow-up carries the TI1 closeout. |
| Production | [openhybrid.app](https://openhybrid.app/) on Cloudflare Workers. For `c6e6756` the root returns 200; served `sw.js` cache `openhybrid-v122-hc19d33030512` still matches the staged root because REL1 changes only the release verifier and docs. Security scan `47970501215` passed. |
| Distributed test APK | `0.0.0-main.1554` (versionCode **1554**) from `c6e6756`, workflow run `47970576855`, artifact `openhybrid-0.0.0-main.1554-47970576855` (id `16127583351`). Signed with the existing certificate `170ad09e…8a7af0`; no GitHub Release. Physical testing **NOT RUN**. |
| Toolchain | Declared Node `>=20 <23`; GitHub runs Node 20. The handoff workstation now selects **Node 22.23.5** via Homebrew `node@22` (keg-only, `/opt/homebrew/opt/node@22/bin`, npm 10.9.9) with a clean `npm ci`. The pre-existing system Node 24.16.0 at `/usr/local/bin/node` is intact and unmodified; `brew unlink node@22` reverts the PATH default. Do not alter `engines` to accommodate a local version. Observed macOS 15.6.1, Chromium for Testing 1255 (Playwright 1.65.1). Android JDK 17 / Gradle 8.13 in CI. |
| Worktree | At session start run `git status --short`, `git branch --show-current`, `git log --oneline -15` and check the actual remote/PR if authorized. Keep other agents' WIP intact. Do not push to the default branch. |

Other local worktrees were observed but not edited or claimed clean:
`codex/local-ex1-integration` at `c8878ac`, `ex1/library-lazy` at `a19c5f3`,
the preserved detached OpenCode WIP `ec104ca`, and the detached UX1 baseline
`56d74ca`, plus old temporary baseline worktrees marked prunable by Git. They
are **not** the current product baseline. Do not prune/delete/reuse them or
resume OpenCode in one by mistake. Check `git rev-parse --show-toplevel`,
branch and commit; coordinate with the owner before touching any saved WIP.

Recent product integration in sequence:

| PR / merged commit | Purpose |
| --- | --- |
| #458 `cd264ed` | EX2 exercise detail; domain branding, staged offline root and preview. |
| #459 `6c0a9d7` | Three deterministic browser check shards with aggregate coverage. |
| #460 `56d74ca` | EX4, navigation/tap map and repository hygiene. |
| #461 `39c73b5`, #462 `05bae31` | UX0 synthetic data and UX1 active workout, corrected owner findings. |
| #463 `24fe240` | UX2 Today decision and one-tap strength start. |
| #465 `4dbef0e` | Studio visual identity across app; full Today workout disclosure. |
| #466 `9a197a4` | Installed PWA legacy launch redirect fix; owner confirmed working. |
| #467 `e125ed8` | UX3 Studio finish receipt; exact History/progression, no old form animations. |
| #471 `332f51c` | Studio design handoff, proposals and visual references. |
| #472 `c9129d9` | UX4 foreground rest dock and next-set clarity; signed versionCode 1530. |
| #476 `2908479` | G5 closed-app rest alerts; automated verified and signed versionCode 1534. Physical Android matrix still outstanding. |

## 3. Settled decisions from owner review

- The owner selected Studio (warm paper/charcoal, typography and teal, quiet
  dividers), and rejected a first implementation that still felt card-heavy.
  Do **not** recreate generic cards, floating glossy nav or a new palette.
  See real [visual references](DESIGN_SYSTEM.md#8-approved-visual-references-actual-app-not-mockups).
- Home must show the entire today's workout: three-row compact preview with
  an inline Show all N disclosure, actual targets and optional previous values.
  Do not silently truncate to the first three exercises or add a second sheet.
- Strength now leads the experience. The active logger is current-exercise first,
  not an information card stack. Five-column input row, one explicit Use and tick,
  real previous/progression, rest and exact completion remain central.
- The old Free Exercise DB photographic crossfade/form thumbnails were disliked
  and removed: 284 still files, ~3.8 MB of payload and the renderer, no longer in
  shipped cache. Keep reviewed written technique and safety as a quiet link after
  sets; do not ship substitute GIFs or openGym/Gym-visual media without approved
  rights/coverage/offline design. No copied competitor code/assets.
- UX3 actual result: saved receipt shows factual title/date, measured volume or
  distance/sets/time, actual record evidence, comparable prior performance,
  completed lifts in order, next prescribed load when valid, next plan day, and
  fixed Done/History/Progress. Exact History saved record remains editable.
  Multiple same-date activities are not misrepresented as one run route.
- No accounts/back end/cloud sync or new metric family. Local state, archives,
  explicit exports/Android mirror and single owner for metrics/settings. New
  running features and public release parked; hardware testing outstanding.

## 4. Verification evidence (UX3 product baseline)

- `npm run verify` passed (full Node suite, typecheck, generated precache,
  workflow/theme guards and smoke). No schema migration; no new runtime dependency
  or media. Real active-workout gate passed, including offline written technique.
- `npm run preflight` first run passed 66/67 browser checks; performance baseline
  timed out once waiting for legacy offline `/index.html` bootstrap (548.0s full
  browser wall clock, concurrency 3). The unchanged
  `scripts/performance-baseline.mjs` then passed **twice in isolation**, including
  online/offline manifest and legacy URL, direct-file host and retained local
  state. Do not hide the original timeout or assert its root cause is established.
- Real Train → Resume → Finish → Summary/Breakdown → exact History passed at
  320/390/412px in light/dark and 320px/200% root text. The 200% overflow found
  during development was fixed and re-verified; footer/action remained visible.
  [Light receipt](docs/screenshots/recap-390-light.png),
  [dark receipt](docs/screenshots/recap-412-dark.png) and new
  [active light](docs/screenshots/studio-current-active-light.png)/
  [dark](docs/screenshots/studio-current-active-dark.png) are actual isolated
  fictional-state captures. The active-workout screenshot pass also ran for
  this handoff; no real stored training was accessed.
- PR #467: both required-verification runs were green, **every** browser shard
  and both aggregate reports passed. Authoritative PR run
  [47410302880](https://github.com/mjb96/openHybrid/actions/runs/47410302880)
  browser shards 7m48s / 5m55s / 7m58s, aggregate 15s, web static 1m56s,
  Android 2m37s. Duplicate push run
  [47410258342](https://github.com/mjb96/openHybrid/actions/runs/47410258342)
  also passed. Private Semgrep passed 40s; Cloudflare preview passed; CodeQL
  skipped by design for this private repository. Merge state was CLEAN before
  squash merge. Not a physical Android device test.
- Served worker cache content ID `openhybrid-v122-hf20e064a2a90`, served worker
  SHA-256 `93eab8c015961ce05c47f3a86f19a876ea8b588f747a227a68aab9d823514e83`
  and served recap SHA-256
  `28681018441a8295a01070502844ca75058a9eadd3968e466885ed7271bfa9a9`.
  They matched the merged product files after deployment; future commits
  legitimately change these hashes. Check current assets rather than pinning
  tests to a stale version.
- Live Chromium smoke with a fresh, explicitly dated synthetic session: actual
  Resume → Finish showed Upper Strength, 425 kg, one working set and a 99.2 kg
  estimated 1RM record (previous 93.3 kg); History opened Upper Strength.
  Worker controlled the page with the cache above; offline legacy entry booted
  at the canonical root with zero JavaScript page errors. This is browser
  evidence, not a physical installed-Android test.

## 5. Open issues and next implementation order

Documentation-slice verification: `npm run verify` passed, including the new
agent-entrypoint, design-token/schema/Settings fact, relative-link and PR
template contracts; staged-root tests assert internal Markdown/docs stay out of
production. The active-workout Chromium check passed with fresh screenshots;
each referenced visual was inspected. No app/runtime changes relative to the
merged product baseline.

On 2026-12-05 the agent workflow documentation branch was re-verified on the supported Node 22.23.5 toolchain:
`npm run verify` green (complete Node suite, no failures, smoke OK). Its first
full `npm run preflight` reported **66 of 67** — the single failure was the
pre-existing installed-launch defect, not this slice, and it was reported as a
red gate rather than hidden. That defect merged as `4886f8b`; the workflow documentation branch was
rebased onto it and merged as `a18260f`. The two 180 s timeouts
in that earlier run (`muscle-load`, `modal-accessibility`) passed on the
automatic retry and are treated as machine contention, not defects.

| Item | Status / next owner |
| --- | --- |
| Agent workflow docs | Merged as `a18260f` (PR #469). Contracts and accepted operating model guide the proposed Studio slices. |
| Installed legacy offline launch | **Fixed, merged (`4886f8b`) and verified in production.** Versioned modules are served from their own cache, so the cached shell cannot mix releases and the offline launch hydrates. 40/40 launches and 8/8 update lifecycles in CI; 5/5 production offline launches; served `sw.js` digest matches. |
| Android hardware | Not run. Human/device checklist, real permission/GPS/Health Connect/reminder/**closed-app rest alert**/file provider/mirror/backup/Back/keyboard/offline checks with actual build. Desktop/Android CI not evidence of hardware. |
| Replacement movement animation | Blocked on source/licensing/design approval; keep written guidance and no media. Lead/owner decides before implementation. |
| Cloudflare injected analytics | **Confirmed present** in the 2026-12-05 production smoke: Cloudflare injects its Web Analytics beacon into the response and strict CSP blocks it (console error, no telemetry sent). Dashboard matter, not permission to allow it. Recheck/disable only with owner authorization. |
| Deferred CI technical debt | **Fixed in INF1 (`0ee735b`, PR #488), INF2 (`39ddb13`, PR #489) and INF3 (`e6a8d492`, PR #491):** attempt-scoped shard evidence with run/attempt/head/PR-head provenance, conservative partial-cache recovery in `sw.js`, exact-token Chromium cleanup, measured timeout ceilings, one exact-head PR run, fail-closed docs-only classification and a single aggregate. INF3 makes signed builds milestone-only with APK/AAB identity checks, build-only mode and a publication lock; the installed-upgrade harness fix merged as `6ea5273`. See [Verification reliability handoff](#verification-reliability-handoff-inf1), [CI and agent workflow handoff](#ci-and-agent-workflow-handoff-inf2) and [Milestone release handoff](#milestone-release-handoff-inf3). |
| Next UI/feature | TI1 (`49f53f9`), TI2 (`6e648d6`), TI3 (`0ce4d1e`), TI4 (`a8c0933`), TI5 (`49b8947`), APK1 (`952c398`) and REL1 (`c6e6756`) are delivered; Cycle 2 implementation is complete and build-only APK 1554 is distributed. The [v0.2.0 readiness checklist](docs/design/v0.2.0-release-readiness.md) gates the milestone on physical testing. No tag or release is published. See the [training intelligence handoff](#training-intelligence-handoff). |

### R-PWA-FIX-1 — outcome (merged 2026-12-05 as `4886f8b`)

**Status:** merged in PR [#468](https://github.com/mjb96/openHybrid/pull/468) as
`4886f8b`, deployed and verified in production. Four commits: regression test
(`5ec1f60`), worker fix (`686bde4`), roadmap evidence (`cfd59d4`) and a harness
hardening pass (`68f1fb8`). Evidence and rejected alternatives are in
[`docs/IMPROVEMENT_ROADMAP.md` §26.8](docs/IMPROVEMENT_ROADMAP.md).

**Selected solution:** a module listed in `REQUIRED_ASSETS` is immutable for its
release, so it is served cache-first from the same `CACHE_NAME` as the shell and
CSS. Modules outside the precache keep network-first plus the runtime cache. No
dependency, schema, UI or storage change; `CACHE_NAME`, install/activate,
`skipWaiting`, `clients.claim`, the canonical redirect and app identity are
untouched. Updates still arrive because any asset edit changes the content hash
in `CACHE_NAME`, so `sw.js` bytes change, the new worker installs atomically,
claims the client and `js/sw-reload.js` reloads it.

**Rejected:** an isolated/cloned request for the network-first fetch (does not
fix release consistency: the blocked-update assertion fails by construction);
stale-while-revalidate (background revalidation writes next-release modules into
the active versioned cache, producing a mixed graph on the next document); a
`navigator.onLine` short-circuit (4/6 failures, and the worker still reports
online under emulation; an explicitly rejected sole signal).

**Verification on the fix branch:** the repeated launch guard (five launches per
run, both hydration markers) failed in every pre-fix run, including against the
final harness, and passes 40/40 launches across eight runs. Update lifecycle
8/8 — blocked update stays self-consistent, interrupted install keeps the working
cache complete, offline remains usable, completed upgrade retires the old cache
with training intact. `npm run preflight` green: all 67 browser checks (496.2 s)
plus the full Node suite. Startup medians 114→104 ms first paint, 668→693 ms
cold start, 320→325 ms open workout — within run-to-run variance, identical DOM
and heap. No physical-device test was performed.

**Remaining risks:** a deploy that lands between a document load and the first
worker install can still pair that document with the newer installed cache — the
pre-existing update window, not made worse by this change. The exact reason
Chromium cancelled the worker-served module is removed rather than explained.
The upgrade guard drives the local fixture server, not a Cloudflare deployment.

**Integration:** `4886f8b` is in `main`. Subsequent commits include the
workflow handoff (`a18260f`) and the release gate fix (`a06a7c1`).

This was a diagnostic, not permission to change UX. When the device gate and
this risk are addressed, Codex specifies the next smallest experience slice
using measured friction, precise layout and explicit tests.

## 6. Start and finish each handoff

```bash
git status --short
git branch --show-current
git log --oneline -15
npm run verify
```

Read the actual affected code and contracts first. Use a single owned branch,
no real stored data, no broad refactor and no unsolicited feature scope. Return
what changed, actual evidence, risks and the next bounded task. Update this
date-stamped snapshot and canonical roadmap as appropriate. Push/PR/merge only
as authorized; reviewer is Codex, owner sets release/product decisions.
