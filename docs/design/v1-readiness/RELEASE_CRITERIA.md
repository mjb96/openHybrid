# Evidence-backed `v1.0.0` release criteria

*Prepared 19 December 2026 from baseline `d58d3463` (`0.21.0`). These are the
gates the review recommends the owner require before the first stable public
`v1.0.0` GitHub release. The versioning policy in `docs/versioning.md` already
reserves `v1.0.0` for a complete, stable release; this document makes the exit
criteria executable and distinguishes automated evidence from mandatory human/
device gates.*

## Current verdict

**NOT READY to tag/release `v1.0.0` today.** The core app is strong in daily
use (journeys A–E/G; 0 overflow across 146 captures; production 44/44; data
protections), but the following stop-ship items remain:

1. **P0 `V1-BACKUP-RESTORE`** — a complete own backup at 10y/500-FIT scale
   (119.46 MB) is refused by the app's 60 MB restore limit.
2. **P1 `V1-FIRST-WEEK-ESCALATION`** — a beginner's single first-week session
   triggers "Overtraining risk — back off" and 15/100 readiness.
3. **P1 `V1-QUOTA-ROLLBACK`** — long-history state is near localStorage quota
   and a failed write shows a transient false-completed set in memory/DOM.
4. **P1 `V1-WLC-SCOPE-INCOMPLETE`** — the roadmap's mandatory WLC milestone has
   partial/outstanding requirements (conventions/sides/set-options/correction/
   portability) needing delivery or explicit owner waiver.
5. **P1 `V1-DEVICE-GATES`** — physical Android acceptance and real Garmin FIT
   validation are **NOT RUN**.
6. **Conditional P1 `V1-GARMIN-PR-BLOCKED`** — draft PR `#534` is stale and
   unverified on hardware/store/licence; it must be either explicitly outside
   `v1.0.0` scope or completed through the dedicated gates below.

No tag, signed APK/AAB, Connect IQ submission or GitHub Release should be
created to make the status look finished; fix and verify first.

## Gate 0 — canonical truth and scope decisions

- [ ] Owner records dated decisions in the canonical ledger for: backup
  self-restore policy; first-week risk/readiness guard; storage-quota approach;
  WLC remaining scope (deliver or waive); Garmin in/out of `v1.0.0` scope;
  Share Studio default; portability sequencing.
- [ ] `docs/IMPROVEMENT_ROADMAP.md`, `HANDOFF.md`, `ROADMAP.md`,
  `docs/versioning.md`, WLC ledger, Share Studio spec and component ledgers
  agree on active vs historical/partial status; session log keeps last ten
  entries; archive holds older entries verbatim.
- [ ] `npm run version:check`, `npm run build-id:check`,
  `npm run precache:check` pass; `docs/RELEASES.md` ledger current; Android
  `versionCode` never decreased; no premature `v1.0.0` tag.

## Gate 1 — data safety and integrity (P0/P1)

- [ ] **Complete backup round-trip at scale:** a synthetic 10-year/500-FIT
  dataset (or owner-approved supported maximum) exports and restores
  successfully (streamed/chunked import, split archive, or explicit labelled
  stream exclusion with truthful coverage); acceptance at least matches
  `evidence/performance.json` `10y-500fit` scale.
- [ ] Export→restore preserves history/weeks, custom titles, recordings,
  IndexedDB streams, routes/photos metadata, profile/Sex, settings, routines/
  programmes, WLC fields/sides/calculation snapshots; corrupt/future/cancel
  imports still write nothing; Merge preserves recipient identity/weeks.
- [ ] Near-quota/storage failure: storage headroom exists at long-history scale
  or is documented with mitigation; injected write failure leaves stored **and**
  live/DOM state consistent with honest retry/export recovery.
- [ ] Schema migrations from supported legacy versions (including v18→v21
  fixture) validate, preserve legacy set/PR identity and pre-migration snapshot;
  corrupt JSON stays recoverable via Export a copy/guarded Start fresh.
- [ ] Offline set logging survives offline reload; disabled modules hide entry
  points without deleting historical data.
- [ ] Real Android backup/export/restore, atomic mirror, disk-full and
  process-death checks pass on hardware (Gate 5).
- [ ] Backup/privacy copy is accurate: unencrypted JSON, separate photo ZIP,
  stream coverage/ownership; no secrets or real health data in repo/CI.

## Gate 2 — product correctness and mandatory requirements

- [ ] **First-week risk/readiness:** fixture F no longer shows overtraining
  warning/alarming readiness; fixture C still surfaces spike evidence; D/E/G
  unchanged; unit + Chromium tests cover 0/1/early-week and established
  baseline histories.
- [ ] **WLC disposition:** every WLC-01…WLC-14 requirement is either delivered
  with named unit + Chromium + import/export tests or explicitly owner-waived
  with dated rationale; partial rows in the ledger remain partial, never
  mislabelled DONE.
- [ ] **Portability (if in v1.0 scope):** CSV export/import round-trip
  preserves conventions/sides/notes/basis for supported shapes; training
  context includes normalized convention/sides/version; programme JSON/routine
  JSON schemas, preview/adjustment report, duplicate warning, examples/AI
  prompts and full supported round-trip are implemented with legacy v1
  compatibility and safe cancel; if deferred beyond v1.0, owner records the
  deferral and P0 backup fix still ships.
- [ ] **Garmin (if in v1.0 scope):** dedicated conditions in Gate 6 hold. If
  out of scope, release notes and roadmap explicitly say Garmin is not part of
  `v1.0.0`; FIT import remains independent and documented.
- [ ] All existing mandatory product contracts remain green: explicit Sex gate
  (onboarding/legacy/import/Profile without bypass), Studio visual rules, four
  bottom destinations, required workout flows, saved receipt, Share Studio,
  Activity History/FIT import, adaptive coaching/PTI, Progress analytics.

## Gate 3 — automated correctness, accessibility and visual evidence

- [ ] Exact-head `npm run verify` passes on the release candidate (typecheck,
  version mirrors, build-id/precache, workflow/theme guards, full Node suite,
  smoke).
- [ ] Exact-head `npm run preflight` passes all **76 required browser checks**
  (or newer registered inventory) in Light and Studio dark, 320/360/390/412/
  768/1280, 200% text, reduced motion, keyboard/Back/focus where applicable;
  CI `Required verification` aggregate authoritative and green on exact head.
- [ ] Re-run this review's four audit scripts on the release candidate and
  attach updated evidence:
  - `journey-audit.mjs` — profiles A–G assertions; finding F resolved;
  - `visual-audit.mjs` — zero overflow/surface errors across modes; repaired
    target-sheet/active-header captures inspected;
  - `surface-audit.mjs` — builder, library, FIT detail/chart, Share Studio
    exports; Share Studio default/spec reconciled;
  - `data-integrity-audit.mjs` — migration/corrupt/backup/merge/quota/module/
    offline scenarios including new rollback expectations.
- [ ] Targeted visual fixes accepted with real before/after screenshots
  inspected: `V1-TARGET-SHEET-200`, `V1-ACTIVE-HEADER-SCROLL`,
  `V1-RECEIPT-COMPARISON`; no new overflow/clipping at 320/200% or 390/200%.
- [ ] Contrast audit across palettes 0 P0/P1/P2; touch targets ≥44 px (48/51 px
  primary where specified) with any documented floor unchanged; accessible
  names/landmarks live regions; no horizontal overflow; safe-area clearance.
- [ ] Share Studio exported PNGs opened/inspected (not only generated) and
  dimensions/privacy defaults verified; no serials/raw coordinates/notes
  leaked by default.

## Gate 4 — performance, security and privacy

- [ ] Proposed performance acceptance approved and met on reference machine:
  `10y-500fit` cold boot ≤2,000 ms, Progress ≤800 ms, History ≤600 ms, detail
  ≤600 ms (or owner-approved thresholds); no quota rejection during normal
  logging; History DOM/windowing only if physical mobile evidence requires it.
- [ ] Physical Android long-history/offline timings recorded (Gate 5); headless
  desktop numbers are not mobile acceptance.
- [ ] 40-FIT parse fixture regression stable (avg ~3 ms/file parse/build in
  current conditions); backup export/restore round-trip succeeds at scale.
- [ ] Strict CSP/allowlist/Android origin/bridge validation unchanged; no
  accounts, telemetry, analytics, remote media/fonts/API/runtime AI or new
  permissions/dependencies without explicit owner security/product decision.
- [ ] Production Cloudflare beacon CSP console error resolved by host
  configuration (recommended) or explicitly accepted as a non-app host issue;
  never relax `script-src` or add telemetry to hide it.
- [ ] Licensing/notices current (`NOTICE.md`, `LICENSES`, About → source/
  licences accessible, AGPL-3.0-only); no copied competitor code/media/UI.

## Gate 5 — mandatory physical Android and owner device acceptance (NOT RUN)

Run on a named physical device with OS/WebView version, exact build identifier
and version/versionCode recorded; use fictional/low-stakes data, never share
credentials or real health data with an agent:

- [ ] Clean install/onboarding including mandatory explicit Sex selection;
  legacy/missing-Sex non-dismissible prompt; Profile change cannot clear.
- [ ] Offline cold launch and relaunch from installed PWA/APK; Android hardware
  Back from sheets/routes/direct hash; keyboard insets; safe-area/navigation
  inset (APK1) at gesture/3-button modes; 200% font scale/display size.
- [ ] Active workout: suggestion/log/rest/edit/tick, screen rotation/background,
  process kill/restart recovery/persistence, Finish/failure rollback/receipt,
  History row identity and no duplicate on retries.
- [ ] G5 closed-app rest alerts: schedule, fire, cancellation on tick/finish/
  dismiss/edit, foreground suppression, reboot/permission/exact-vs-inexact
  fallback, no stale alarm after process death.
- [ ] Backup/restore: manual JSON export via save picker/download, cancel/failure
  no timestamp write, restore Merge/Replace on device (including large backup
  policy), atomic private mirror recovery, corrupt/large-file behavior;
  photos ZIP separate and preserved per V0.
- [ ] Share Studio/FIT: native share sheet/FileProvider, PNG/ZIP validation,
  file cleanup, FIT file picker/import/attach/detach, permission denial for
  file/photo/GPS, no path/file leakage; Share exports displayed correctly.
- [ ] Running/GPS/Health Connect integrations (existing scope): permission
  denial/revocation, background/offline behavior, no crash/data loss; exact
  permission strings and Play/privacy disclosures unchanged or approved.
- [ ] Real-device performance/scroll/memory at long history and offline; record
  timings and any scroll jank/overflow.
- [ ] Owner-installed PWA acceptance on target Android browser(s): install/
  launch/update replacement/offline, version/build visible, no mixed-release
  module graph on update during active workout.
- [ ] Evidence checklist signed/dated with pass/fail; failures fixed and
  re-tested on new exact head. Automated emulator/browser runs are supplemental,
  not substitutes.

## Gate 6 — Garmin conditions (only if Garmin is in `v1.0.0` scope)

- [ ] Dedicated reconciliation milestone rebases PR `#534` onto current main
  (all visible + semantic conflicts resolved deliberately), new semantic
  version over current baseline, synced mirrors, regenerated build-id/precache,
  current docs/AGENTS/browser-inventory counts, NOTICE/licence updates.
- [ ] Explicit product policy/tests for duplicate Garmin watch activity + FIT
  import, and single ownership between Garmin rest and G5 Android rest alerts.
- [ ] New Garmin browser check registered in owner inventory; full `preflight`,
  Android JVM/lint/build, Connect IQ builds for every claimed target, exact-head
  CI green.
- [ ] Physical Pixel 8 Pro + Forerunner 255 Music Scenarios A–F executed with
  evidence (including real HR, Garmin Connect activity save, disconnect/
  reconnect/restart/storage failures, setup/friction, button daylight/feel);
  real Garmin FIT diagnostic validated on an owner file locally.
- [ ] Owner/legal decision on proprietary Garmin Companion SDK 2.4.0 alongside
  AGPL distribution, Connect IQ developer agreement, Roboto-derived fonts,
  test-only codec; Connect IQ Store signing/submission/listing/privacy policy
  completed if watch distribution is promised; hardware/software support matrix
  truthful (currently `fr255m` only).
- [ ] Separate exact-head approval to merge; no Connect IQ upload/APK/tag
  without explicit owner authorization.

## Gate 7 — release engineering, communication and sign-off

- [ ] `package.json` `version` is the new release version (`1.0.0` or approved
  `1.0.0-rc.N`); mirrors (`APP_VERSION`, `package-lock.json`, Android default
  `versionName`) synced; regenerated internal build ID and precache reviewed
  (`sw.js` generated, never hand-edited).
- [ ] Android release: signed APK/AAB built from the approved tag/head with
  verified signature continuity, embedded version/build match, `versionCode`
  strictly greater than last distributed ledger value (never decreased); record
  any distributed build-only APK in `docs/RELEASES.md`; `v1.0.0` annotated tag
  on main equals `package.json`; GitHub pre-release for RC and full release for
  stable only after all gates + owner approval.
- [ ] Production PWA deployment matches merged staged root byte-for-byte; cache
  revision replaces previous cache; production Chromium verification passes
  online/offline/update/backup-share smoke with zero app errors. Verify whether
  a preview/production deployment from the release PR is clean.
- [ ] Release notes concise/user-facing: what is new, what is local-first/
  privacy, backup advice/limits, hardware-verified vs not verified statements,
  installed requirements/permissions, known limitations (e.g. Garmin not
  shipped if out of scope), source/licence link.
- [ ] Final documentation: all ledgers truthful, session log last ten entries,
  archive verbatim, handoff updated, no stale "candidate/awaiting merge" for
  released slices, `docs/versioning.md` released baseline correct.
- [ ] Explicit owner release authorisation for the exact final head/tag and
  publication; merge never automatic; no fabricated secrets/credentials/health
  data.

## Recommended minimum evidence bundle at release sign-off

1. Exact merge/tag SHA and tree hash; CI `Required verification` run URL/result
   on exact head; security scan/CodeQL result.
2. `npm run verify` + `npm run preflight` outputs/summary on exact head
   (including browser check inventory count).
3. Updated copies of `user-journeys.json`, `visual-audit.json`,
   `surface-audit.json`, `data-integrity.json`, `performance.json` (after fixes,
   with 10y+500FIT backup round-trip passing and F finding resolved).
4. Production verification JSON/log and staged-vs-production byte comparison;
   updated gallery links/screenshots inspected.
5. Signed physical Android checklist + real-FIT diagnostic summary (+ Garmin
   A–F evidence if in scope); build/signature/versionCode ledger checks.
6. Owner decisions/waivers and release approval recorded in canonical ledger.

**Release rule:** if any P0/P1 or mandatory device gate is unmet, the correct
version is the next pre-1.0 PATCH/MINOR (or `-rc` when explicitly chosen) — not
a `v1.0.0` tag.
