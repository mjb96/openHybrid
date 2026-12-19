# Data integrity, failure modes and privacy experiments

*Baseline `d58d3463` (`0.21.0`). Evidence:
[`evidence/data-integrity.json`](evidence/data-integrity.json),
[`evidence/backup-roundtrip-export.json`](evidence/backup-roundtrip-export.json)
(synthetic 70 KB backup artifact), [`evidence/phase1-production-verification.json`](evidence/phase1-production-verification.json),
[`tools/data-integrity-audit.mjs`](tools/data-integrity-audit.mjs) and
[`tools/performance-audit.mjs`](tools/performance-audit.mjs).*

## Method

- Real Chromium `159.0.8154.6` (Playwright headless) against the locally staged
  allowlisted production root, external network blocked; disposable isolated
  browser contexts; deterministic pinned clock; synthetic athlete only. Backup
  file downloads and previews were executed through the real Settings → Data &
  backup UI, not stubbed.
- Synthetic migration fixture starts at schema v18 and migrates through current
  migrations to **v21**; no owner data, credentials, real FIT files, routes or
  photos were used.
- **Result: 32/32 checks passed, 0 failed, 1 observation** (quota-failure
  in-memory tick state). The long-history backup scenario in
  [PERFORMANCE.md](PERFORMANCE.md) additionally found one **P0** data-safety
  failure: a complete own backup can be refused by the app's own 60 MB import
  limit.

## Experiment matrix

| Scenario | What ran | Result | Evidence |
| --- | --- | --- | --- |
| Schema v18 → v21 migration | Seeded legacy 5-week v18 state with a completed set carrying `isPR`/`prKind`; booted app; inspected state/snapshot. | **PASS** — current schema 21; additive maps `activityTitles`, `activityRecordings`, `activityTypeOverrides` created empty; legacy set values `{w:"80", r:"5", c:true, isPR:true, prKind:"e1rm"}` preserved; exact pre-migration snapshot retained at schema 18; 0 page errors. | `data-integrity.json` scenario `migration-v18-v21` |
| Corrupt saved JSON | Replaced localStorage value with `{broken-json`; booted; inspected UI and bytes. | **PASS (protected recovery)** — app stopped before overwrite; UI "Your saved data needs attention … Export a copy first, then retry. If the file cannot be recovered, start fresh only after saving that copy."; offered **Export a copy** and guarded **Start fresh (erases this copy)**; raw bytes copied beside live key; onboarding did **not** overwrite unreadable data. | scenario `corrupt-json-protection` |
| Complete backup export | Seeded synthetic completed workout + FIT recording with 356-sample stream; Settings → Data & backup **Create backup** via real download. | **PASS** — envelope `openhybrid-export` v4, schema 21; carried custom title (`Backup Test Day`), 1 recording, 1 stream, 356 samples, complete stream coverage (`complete:true`, `complete-stream-read`); filename `openhybrid-training-2026-12-19.json`; 70,321 bytes; 0 page errors. | scenario `backup-export`; `backup-roundtrip-export.json` |
| Cancel preview writes nothing | Opened restore preview file picker and cancelled. | **PASS** — zero state writes. | scenario `backup-import` checks |
| Corrupt JSON import refused | Imported invalid JSON through restore. | **PASS** — readable error "THAT IS NOT VALID JSON", zero state change, sheet closed. | scenario `backup-import` checks |
| Future envelope refused | Imported unknown future export format. | **PASS** — "THIS BACKUP USES A NEWER EXPORT FORMAT. UPDATE OPENHYBRID, THEN IMPORT."; zero state change. | scenario `backup-import` checks |
| Merge backup into recipient | Imported backup into a separate synthetic recipient state (Athlete "Recipient Athlete", existing weeks 1–5) and chose Merge. | **PASS** — recipient name and weeks preserved; imported week kept as history (not mixed into active programme); custom title, FIT recording and IndexedDB stream (1 stream/356 samples) restored; persisted after reload; summary reported records added/already present/could not read honestly. | scenario `backup-merge-import` |
| Quota-failure tick | Forced `localStorage.setItem` failure for a completed-set tick, clicked tick, inspected stored/live/DOM state, reloaded, inspected stored state and toast. | **PASS with observation** — stored completed remained 0 after tick and after reload; honest toast "DEVICE STORAGE IS FULL — THIS CHANGE WAS NOT SAVED. EXPORT A BACKUP NOW." However **in memory the set was marked completed and DOM showed 1/4 completed** until reload (live completed=1, stored=0); reload restored stored state 0. | scenario `quota-failure-tick`; **finding `V1-QUOTA-ROLLBACK`** |
| Disabled Running module | Disabled Running in Settings; checked Train quick-start, Progress Endurance band and History. | **PASS** — Train run quick start hidden; Progress Endurance band hidden; **8 historical run rows retained** among 20 History rows; no page errors. Disabled module never deletes history. | scenario `disabled-running-module` |
| Offline operation | Served staged root through service worker, went offline, reloaded Home, logged a set offline, reloaded offline. | **PASS** — service worker controlled Home offline; logged set persisted across offline reload (`1 of 10 planned sets`, `Offline · logging still saved`); no non-network page errors. | scenario `offline-offline-reload` |
| Production SW/migration/backup-adjacent flows | Live `https://openhybrid.app` with production build: SW activation, seeded previous cache replacement, 449 precache entries, Settings/About/version, offline reload/navigation, synthetic History rename, FIT attach/detail/rename/detach, standalone running, heatmap, active workout log/finish/receipt/Progress. | **PASS** — 44/44 checks; 0 app errors (filtered host-injected Cloudflare beacon CSP error noted separately). No destructive real data used; only synthetic seeded state in test browser profile. | `phase1-production-verification.json` + log |

## Long-history and large-backup findings

From [`evidence/performance.json`](evidence/performance.json) (full method in
[PERFORMANCE.md](PERFORMANCE.md)):

1. **P0 `V1-BACKUP-RESTORE`:** the synthetic `10y-500fit` state (10 years,
   500 FIT recordings, 180,500 stream samples) exported a complete v4 backup of
   **125,258,142 bytes (119.46 MB)** in 1,516 ms carrying all 500 streams. When
   that same file was selected for restore into the app, the import was
   **refused immediately (16 ms)** with:
   *"THAT BACKUP IS 119.5 MB — OVER THE 60 MB IMPORT LIMIT. GPS ROUTES ARE
   USUALLY THE BULK OF IT."* No preview was shown and the file could not be
   restored through the app. A backup the app itself created is not
   self-restorable — unacceptable for a `v1.0.0` data-safety promise.
2. **P1 `V1-QUOTA-ROLLBACK`:** the same `10y-500fit` state occupies
   **4,769,554 stored localStorage chars** after boot (dataset JSON ~4.55 MB;
   Chromium localStorage quota is roughly 5M chars). That is near the storage
   ceiling even though FIT sensor streams live in IndexedDB. Under an actual or
   forced quota write error, the current UI warns honestly but the failed tick
   remains visibly completed in memory/DOM until reload; a user could continue
   logging on a false assumption. (Stored data is not corrupted; reload recovered
   stored 0.)
3. **Privacy note (existing product truth):** complete backups are unencrypted
   JSON by design, and photo images are not included (separate photo ZIP).
   Streams only leave the device when the user explicitly exports/shares.
   Records sanitize device serials/file names; share cards default route/notes
   off and never include serials/raw coordinates.

## Privacy and local-first verification

- Single `appState` in `js/state.js`; schema migration is additive and retains a
  pre-migration snapshot; corrupt bytes preserved; corruption recovery gates
  before onboarding; import/merge validates before writes; cancel/corrupt/future
  envelopes make zero state writes.
- Sensor streams are stored in IndexedDB (`activityStreams`, DB v4); backup
  envelope v4 affirms stream coverage and restore Replace only rewrites streams
  with complete coverage (otherwise preserves local streams), merge adds missing
  referenced streams and prunes unreferenced ones (v0.21 ledger/tests).
- The app makes no runtime network call/account/cloud sync/telemetry; strict CSP
  and staged allowlist apply. Production host Cloudflare beacon injection is a
  host configuration error blocked by CSP, not an app call.
- Only synthetic data was used in this review; no real FIT file or owner health
  data is committed.

## Recommended data-integrity work (not implemented here)

1. **Fix self-restore (P0):** choose an owner-approved policy — e.g. streamed/
   chunked import beyond an in-memory cap, split backup archives (state+streams/
   routes parts with manifest), or explicit opt-in stream exclusion with clear
   "routes/streams excluded" copy — and prove export→restore at the
   `10y-500fit` scale. Never silently drop streams from a file labelled complete.
2. **Remove near-quota failure state (P1):** reduce appState size or move
   non-critical/large collections out of localStorage (e.g. archived history/
   stream summaries), and on any failed write immediately roll back the live UI
   state (no false 1/4) with retry/export recovery; test at 500-FIT scale on a
   real mobile browser/WebView.
3. **Physical device checks:** run real Android backup/export/restore, atomic
   mirror, quota/disk-full behavior, process death during write, and offline
   reload on hardware (owner gate — **NOT RUN**).
4. **Keep existing protections:** pre-migration snapshot, corrupt copy,
   merge/replace semantics, disabled-module history preservation and honest
   error copy are strengths to regression-test, not replace.
