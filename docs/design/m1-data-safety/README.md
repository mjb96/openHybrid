# M1 — Data safety, storage and coaching accuracy (bounded implementation ledger)

*Status: DONE locally on branch `opencode/m1-data-safety` above merged `main`
`24b8f8de` (`0.21.0` + merged v1.0 readiness review PR #544); draft PR pending
exact-head CI and owner merge approval. Public version `0.22.0` (MINOR), internal
build `b6abbe40df4c2` / precache `openhybrid-v122-h1ce3e6e5a6d3`. This is the authoritative M1 implementation/acceptance
ledger. Physical Android and genuine Garmin FIT validation remain **NOT RUN**;
this milestone does not claim `v1.0.0` readiness.*

## Scope (owner-authorised)

Address the three accepted readiness findings without unrelated features:

1. **P0 `V1-BACKUP-RESTORE`** — scalable, full-fidelity backup/restore that no
   longer fails its own 10-year/500-FIT dataset at the 60 MB memory guard.
2. **P1 `V1-QUOTA-ROLLBACK`** — measured localStorage footprint reduction for
   long histories plus immediate, consistent failed-write recovery.
3. **P1 `V1-FIRST-WEEK-ESCALATION`** — evidence-sufficiency rules for workload
   baseline and readiness/risk language across all consumers.

## Explicit non-goals

- No M2 visual/UX fixes (separate branch/PR), no M3 portability expansion, no
  Garmin PR #534 changes, no new product features, no redesign, no heatmap
  artwork changes, no new dependency/account/cloud/network/runtime AI.
- No weakening of CSP/privacy/Android validation gates; no simulated device
  acceptance. Physical Android and genuine Garmin FIT validation remain
  **NOT RUN**.

## Delivered architecture

### A. M1.1 — Single-file versioned archive `OHB` v1 + streaming restore

- One portable file (`openhybrid-backup-YYYY-MM-DD.ohb`) with magic header,
  independently validated manifest-section data and fixed footer locating the
  manifest. Sections: `state`, chunked `routes` (≤100 records/section), chunked
  `activityStreams` (≤32 streams / ~2 MB batches). Each section records absolute
  offset, stored/uncompressed length, encoding (`gzip` via
  CompressionStream/DecompressionStream when available else `identity`), CRC32
  of stored bytes, content CRC32 and count. Manifest carries its own CRC32 and
  format/version/schema/appVersion/createdAt/complete coverage metadata
  (`photosIncluded:false`), and readers enforce hard bounds (`ARCHIVE_LIMITS`).
- Export streams one bounded section at a time through `writeBackupArchive`
  (`js/portability/backup-archive.js`). Browser downloads collect Blob parts;
  Android uses a bounded chunked native export bridge (`FileExportBridge.kt` /
  `ExportSafe.kt`) instead of one giant base64 string; automatic Android backup
  uses `AutoBackupBridge.kt` chunked temp-file staging and rotates `.ohb`
  generations. Legacy v4 JSON export remains readable and the old
  `buildCompleteBackup` JSON path stays for compatibility/tests.
- Restore (`prepareArchiveImport` in `js/settings.js`) reads header/footer/
  manifest via `File.slice`/Blob, validates bounds/checksums/compression limits
  before use, stages sanitized stream records in the separate `backupStaging`
  store of `HybridTrainingDB` (schema v4→v5), and commits via existing
  Merge/Replace semantics after preview/confirmation. Preview cancel, corrupt
  archive, validation failure or abort clears staging with no live writes.
- Legacy v2–v4 JSON backups remain supported. Small files use the existing
  in-memory path; files over 60 MB use the bounded incremental scanner
  `js/portability/legacy-backup-stream.js`, which yields `activityStreams` /
  `routeRecords` one element at a time and stages sanitized streams in
  IndexedDB. Malformed/truncated files fail specifically and write nothing.
- Data/backup UI copy now names OHB archives for Create backup, Automatic
  backup, import and Reset flows while stating `OHB or JSON` for import.
- Tests: `tests/backup_archive.test.js` (writer/reader/corruption/bounds),
  `tests/archive_export_sink.test.js` (browser/Android streaming sinks),
  `tests/legacy_backup_stream.test.js`, `scripts/m1-data-safety-browser-check.mjs`
  (UI export/preview cancel/corrupt/Replace/reload/re-export/split snapshot,
  legacy v4 streaming, split migration) and `scripts/m1-benchmark.mjs`
  (10-year/500-FIT full UI round-trip + oversized legacy v4 UI import).

### B. M1.2 — Split localStorage slices to IndexedDB (separate archive DB)

- `js/state/split-storage.js` owns `HybridStateSlicesDB` v1 with token-prefixed
  `archivedWeeks` and `recordings` stores. A compact localStorage snapshot
  carries `storageSplitVersion:1`, `storageSliceToken` and expected slice
  counts. In-memory `appState` stays the synchronous canonical view: boot
  hydrates slices before app ready; archived weeks (`arch:*`) and
  `activityRecordings` are offloaded while live numeric weeks and the rest of
  state stay in the compact snapshot. The database is separate from
  `HybridTrainingDB`, so older cached clients keep their DB untouched.
- Migration writes all slices for a new token in one transaction, verifies
  content read-back, then replaces the legacy full localStorage bytes with the
  compact snapshot. Failure before the compact write leaves legacy bytes intact
  and removes the orphan token; retry next boot is idempotent. Normal saves
  track dirty archive/recording keys by generation, update only dirty rows
  under the current token, then persist the compact snapshot; older cached
  clients' root additions merge into the token before counts update;
  reset/import/replace/merge mint or clear tokens so old/partial data cannot mix;
  orphan tokens are cleaned after boot/commit. Android's private mirror still
  receives the complete full-state JSON so WebView loss recovers all history
  and re-splits safely.
- Tests: `tests/split_storage.test.js`, `scripts/m1-split-storage-browser-check.mjs`
  (interrupted migration quota failure, old-client root additions, rapid archived
  edit serialization, Android mirror full JSON recovery, Reset clearing tokens/
  slices/staging), plus `scripts/m1-benchmark.mjs` measurements below.

### C. M1.3 — Immediate failed-write recovery

- `js/state.js` keeps the last committed compact snapshot and slice generation.
  On a failed localStorage/slice write it restores the previous live state into
  the existing `appState` object synchronously, preserves slice rollback
  ordering, suppresses success toasts (`js/toast.js`), and dispatches
  `app:state-save-failed`; a central listener in `js/app.js` reconciles live
  DOM, timers, rest/PR/progression/receipt state and storage-full actionable
  copy. Explicit drafts (finish review, edited saved workout, effort-picker
  inline error) stay open for retry rather than showing false completion.
- Mutation coverage includes set tick/edit/undo/delete, exercise add/remove,
  effort rating, workout start/finish, activity rename, History rename/edit/
  delete, equipment profile/toggle, FIT attach/detach, exercise add, archived
  week edits and slice/quota failures; rapid successive interactions serialize
  against committed snapshots so a late rollback cannot overwrite a newer valid
  change.
- Tests: `scripts/m1-rollback-browser-check.mjs` exercises each mutation family
  with injected quota/slice failure, success-toast suppression, retry and
  reload consistency.

### D. M1.4 — First-week workload/readiness baseline

- `buildLoadBaselineEvidence` / `LOAD_BASELINE_RULES` in
  `js/metrics/training-load.js` derive status from the shared dated load
  timeline: `no-history`, `first-session` (≤1 loaded day), `early-weeks`
  (<28 observed days or <8 loaded days), `sparse-history` (≥28 days but <8
  loaded days), `returning` (gap ≥21 days since last loaded day) and
  `established` (28+ observed days, 8+ loaded days, no extended gap).
  Imported/archived history counts by real date, never program id; missing
  RPE/duration cannot establish load evidence.
- Readiness excludes the load/ATL-CTL component until baseline is established;
  with no other signals it shows the calm `Building your baseline` state with
  `Keep logging your workouts so we can learn your usual training load.` rather
  than a numeric score or warning. Established profiles keep existing scores
  and components. Home, Progress Readiness band, Recovery Overview/Stats,
  charts, morning briefing, coach evidence/QA, day verdict, recommendations,
  notifications and progression recovery context consume the same shared
  snapshot/evidence (`tests/load_baseline.test.js`).
- Risk (`js/brain/risk.js`) suppresses ACWR/elevated/deep-fatigue load signals
  while baseline is insufficient; ACWR spike weight is 3 so a spike alone is
  `watch` and corroborating signals escalate to `high` (profile C's load spike +
  deep fatigue still escalates with acknowledgement; D/E/G behaviour preserved).
- **Evidence rules and limits (research note):** the acute:chronic workload ratio
  originated in sports-injury literature (Gabbett, *Br J Sports Med* 2016) and
  has well-documented limitations (mathematical coupling, arbitrary 7/28-day
  windows, small chronic denominators and ratio instability after breaks). It is
  therefore treated here as a heuristic *evidence gate*, not a diagnosis: the
  28 observed-day / 8 loaded-day minimum ensures a meaningful denominator,
  returning athletes are not compared across a ≥21-day break, and ACWR alone
  cannot escalate to a high-risk warning. Copy avoids medical/diagnostic
  overclaims; genuine established-athlete spikes still get corroborated
  guidance. These are product thresholds, not clinical cut-offs.
- Rendered evidence: 25 captures under
  `docs/screenshots/m1-data-safety/first-week/` covering Home, Progress
  Readiness and Recovery Overview/Stats × 320/390/412 × Light/Studio dark plus
  320 dark 200% and the escalation check, inspected for layout/overflow and
  calm copy.

## Measured evidence

Generated by `node scripts/m1-benchmark.mjs` → [`evidence.json`](evidence.json)
(staged production allowlist, Chromium 159.0.8154.6, 390×844, synthetic fixtures;
timings are machine-specific).

### Storage footprint before/after split (Node fixture + real Chromium boot)

| Dataset | Full state JSON chars | Compact localStorage chars (fixture) | Reduction | Slice JSON chars | Browser post-boot localStorage | Browser boot/reload |
| --- | --- | --- | --- | --- | --- | --- |
| 10y strength | 2,727,601 | 39,342 | 98.56% | 2,688,383 | 42,683 | 637 / 577 ms |
| 10y / 500 FIT | 4,766,155 | 39,429 | 99.17% | 4,726,855 | 42,768 | 707 / 478 ms |
| 15y / 750 FIT (stress) | 7,155,764 | 48,715 | 99.32% | 7,107,178 | 52,021 | 737 / 491 ms |

The 15y/750 full legacy document fails Chromium localStorage with
`QuotaExceededError`; the post-split compact snapshot boots, hydrates all
1,526 archived weeks + 750 recordings and survives reload. 10y/500-FIT and 10y
strength migrate from the real legacy representation with all archived weeks/
recordings intact.

### 10-year / 500-FIT OHB round-trip (real UI)

- Source fixture: 1,020 weeks (1,016 archived), 500 recordings, 500 streams,
  180,500 samples, 1,500 laps, one seeded GPS route with three points plus
  edited activity title/recording title/archived note/lift weight.
- UI export: 1,670 ms; archive **3,239,401 bytes (3.09 MB)** vs pre-M1 legacy
  v4 backup 119.46 MB; 34 sections (1 state, 1 route, 32 stream), manifest
  complete; source/archive stream digest matches deterministic fixture digest.
- Fresh-install preview: 1,409 ms; Replace commit: 842 ms; reload: 477 ms;
  re-export: 1,647 ms → 3,239,437 bytes with identical counts and stream digest.
- Semantic comparisons passed for settings, current week/program, archived
  weeks/notes/lifts, recordings/titles, custom activity title, all 500 streams
  (samples/timestamps/HR/GPS/laps digest), seeded route identity/coordinates
  and re-export equivalence; staging cleared.
- Oversized legacy v4 UI import: generated valid **71.52 MB** JSON (320 streams,
  752,000 samples) through the real Settings picker → bounded preview in
  2,448 ms → Replace restore in 829 ms → all 320 streams / 752,000 samples
  restored, staging cleared, state settings survived reload (no 60 MB refusal).

## Acceptance checklist

| # | Requirement | State | Evidence |
| --- | --- | --- | --- |
| M1.0 | Ledger/spec authored, failing regressions identified first | DONE | this file; regression suites below |
| M1.1a | OHB v1 manifest/archive writer+reader, bounded sections, gzip/identity, CRC/bounds | DONE | `tests/backup_archive.test.js` (9 pass) |
| M1.1b | Browser/Android export sinks + Android chunked native export + file picker | DONE | `tests/archive_export_sink.test.js` (5 pass), Android JVM tests, `m1-data-safety-browser-check` |
| M1.1c | Streaming archive restore + legacy v4 compatibility + staging/rollback + preview/cancel/progress | DONE | `tests/legacy_backup_stream.test.js`, `m1-data-safety-browser-check`, `backup-import-browser-check` |
| M1.1d | 10y/500-FIT export→fresh restore→reload→semantic compare→re-export | DONE | `scripts/m1-benchmark.mjs` → `evidence.json` roundtrip + oversized legacy |
| M1.2a | Storage breakdown baseline captured from fixtures | DONE | above + `evidence.json` storage |
| M1.2b | Separate slice DB + split token hydrate/migrate/retry/orphan handling | DONE | `tests/split_storage.test.js`, `m1-split-storage-browser-check` |
| M1.2c | Archived weeks + recordings offloaded; dirty persistence; Android full mirror | DONE | same + `m1-benchmark.mjs` 10y/500/15y boot + reload parity |
| M1.2d | Before/after storage + larger stress measurements | DONE | `evidence.json` storage (10y/500/15y) |
| M1.3a | Central rollback + DOM re-render/timer/side-effect reconciliation | DONE | `js/state.js`, `js/app.js`, `js/toast.js`, rollback browser check |
| M1.3b | Mutation-family failure matrix + quota/slice failure tests | DONE | `scripts/m1-rollback-browser-check.mjs` (set/PR/rest/effort/exercise/workout/equipment/History/FIT/retry) |
| M1.4a | Baseline evidence helper + readiness snapshot/band/recovery/consumers | DONE | `tests/load_baseline.test.js` + readiness/risk/progression tests |
| M1.4b | Risk signals/copy + C preserved/F fixed/D-E-G preserved | DONE | `tests/risk.test.js`, `tests/readiness_band.test.js`, `tests/readiness_snapshot.test.js`, first-week browser check |
| M1.4c | Rendered Light/dark screenshots + literature/rules docs | DONE | 25 captures under `docs/screenshots/m1-data-safety/first-week/`; rules/limits above |
| M1.5 | Contracts/roadmap/handoff/findings updated, verify/preflight/Android/benchmarks/CI, draft PR head+CI | DONE locally; exact-head CI/owner merge pending | `npm run verify` 4,057/4,057 pass; Android gradle `testDebugUnitTest lintDebug assembleDebug` BUILD SUCCESSFUL (versionName 0.22.0, assets build `b6abbe40df4c2`); full local `npm run preflight` PASS **80/80 required browser checks in 878.5 s**; draft PR exact head/CI on PR; physical Android and real Garmin FIT **NOT RUN** |

## Files (primary owners)

- Backup/archive: `js/portability/backup-archive.js`,
  `js/portability/legacy-backup-stream.js`, `js/portability/export-service.js`,
  `js/portability/auto-backup.js`, `js/portability/backup-status.js`,
  `js/settings.js`, `js/settings/import-sheet.js`, `js/settings/render.js`,
  `js/db.js` (DB v5 `backupStaging`).
- Split storage: `js/state/split-storage.js`, `js/state.js`,
  `js/activities/recordings.js`, `js/activities.js`, `js/portability/import-fit.js`.
- Rollback: `js/state.js`, `js/app.js`, `js/toast.js`, `js/workout.js`,
  `js/workout/edit-saved.js`, `js/workout/effort-picker.js`.
- Baseline: `js/metrics/training-load.js`, `js/analytics/readiness.js`,
  `js/analytics/readiness-band.js`, `js/analytics/views/view-readiness.js`,
  `js/analytics/views/view-recovery.js`, `js/analytics/charts/recovery-charts.js`,
  `js/analytics/calculations/load-calcs.js`, `js/analytics/insights/insight-engine.js`,
  `js/home/dashboard-model.js`, `js/home/today-card.js`,
  `js/brain/{risk,recommendations,morning-briefing,coach-evidence,coach-qa,day-verdict}.js`,
  `js/workout/recovery-context.js`.
- Android: `android/app/src/main/java/com/mjb96/openhybrid/{ExportSafe,FileExportBridge,AutoBackupSafe,AutoBackupBridge,FileChooserTypes}.kt`
  + JVM tests.
- Verification: `scripts/m1-*-browser-check.mjs` (4 new inventory checks; total
  inventory now 80), `scripts/m1-benchmark.mjs`, updated `tests/*` for intentional
  backup/readiness/risk contract changes.

## Residual risks / limits

- Physical Android device acceptance (native SAF export/import, automatic backup
  folder rotation, mirror recovery, quota/disk-full) is **NOT RUN**; the JVM and
  Chromium bridge mocks cover protocol/contract behaviour only.
- Genuine Garmin FIT validation remains **NOT RUN**; all 500-stream evidence is
  synthetic fixture data.
- `gzip` compression depends on platform CompressionStream support; archives
  fall back to `identity` within declared size bounds.
- Draft PR requires owner approval of the exact HEAD SHA; no merge, deploy, tag
  or release is authorised by this ledger.
