# Recommended roadmap — smallest next milestones after this review

*Prepared 19 December 2026 from baseline `d58d3463` (`0.21.0`). These are
recommendations for owner authorisation, not approved implementation scope.
Each milestone is deliberately bounded, keeps the local-first/Studio boundaries
and separates automated evidence from physical-device gates. The canonical
delivery ledger remains [`docs/IMPROVEMENT_ROADMAP.md`](../../IMPROVEMENT_ROADMAP.md).*

## Sequencing principles

1. **Fix data/trust blockers before breadth.** Backup self-restore, storage
   quota rollback and beginner escalation come before new feature expansion.
2. **One owner per metric/state/setting.** No parallel backup engine, model,
   store, design language or tracker; extend existing modules accordingly.
3. **Exact-head evidence and owner approval per production PR.** Each
   production milestone bumps public semver as appropriate (PATCH for bug fixes/
   minor refinements, MINOR for features/redesigns), regenerates build id and
   precache, runs full preflight for high-risk changes and awaits owner merge.
4. **Hardware claims only from hardware evidence.** Physical Android and real
   Garmin FIT remain NOT RUN until recorded by the owner.
5. **Defer non-goals:** no accounts/cloud/social/paywall/runtime AI/iOS/watch
   expansion/new design system/dependency without a separate product decision.

## Milestone 1 (immediate) — Data safety, storage headroom and first-week honesty

**Status (19 December 2026):** reconciled draft PR #545 on
`opencode/m1-data-safety` (`0.22.0`, stacked above merged M2 main `26e82a7b`,
pending exact-head CI/owner merge) with OHB v1 streaming archive, split slice
storage, failed-write rollback, first-week baseline gate and persistence
failure-mode hardening (fail-closed markers/counts/corrupt slices, stale-tab
generation guard, concurrent-boot lock). Evidence:
[M1 ledger](../m1-data-safety/README.md). Physical Android and genuine Garmin
FIT gates remain **NOT RUN**.

**Goal:** remove the P0/P1 correctness blockers so a long-history user can
trust backup/restore and a beginner is not wrongly told they are overtraining.

**Scope**

- **Backup self-restore (P0 `V1-BACKUP-RESTORE`):** implement owner-approved
  large-backup policy — streamed/chunked import, split archive with manifest, or
  explicit labelled stream-exclusion export — with truthful coverage and
  export→restore round-trip at the 10-year/500-FIT scale. Update Data & backup
  copy and validation/tests; never produce an unrestorable "complete" backup.
- **Storage quota & rollback (P1 `V1-QUOTA-ROLLBACK`):** reduce appState/
  localStorage footprint for long histories (e.g., offload compact/archived
  data to IndexedDB with validation/migration or bounded summaries) and make
  every failed write roll back live state/DOM immediately with retry/export
  guidance. Add near-quota/failure regression tests and 500-FIT scale test.
- **First-week escalation (P1 `V1-FIRST-WEEK-ESCALATION`):** require a minimum
  chronic-load/history baseline before ACWR/overtraining escalation fires and
  show an honest "building your baseline" readiness state for new users while
  preserving profile C's genuine spike escalation and D/E/G behaviour. Update
  unit/Chromium risk tests.

**Acceptance evidence:** updated performance/data-integrity/journey evidence
(10y+500FIT backup restores; quota failure leaves live+stored 0; profile F no
overtraining warning; profile C still escalates); targeted Node/browser tests;
`npm run preflight` on exact head (high-risk schema/storage/coaching change);
Android debug build; physical Android backup/restore/quota checklist scheduled/
completed if available; owner approval of exact head. Suggested version:
`0.22.0` MINOR (or next approved PATCH if only fixes) with new build-id/precache
and session-log/handoff updates.

**Why first / immediate next assignment:** these are the only current P0 and
core P1 runtime findings inside the shipped product; they are bounded to
existing owners and directly unlock the `v1.0.0` data-safety promise.

## Milestone 2 — Visual/UX polish and Share Studio truth

**Status (19 December 2026): MERGED and production-verified** — PR #546
exact head `4afd4da4` squash-merged as `main` `26e82a7b`, production 460/460
assets equivalent and production Chromium 38/38 checks passed (`0.21.1`, build
`b1c96fab1c337`). Delivered target sheet 200% stack/scroll, opaque dynamic
sticky header, partial receipt basis, Share Studio owner-confirmed defaults
reconciled docs-only, programme JSON normalization/duplicate preview, bounded
History pagination and host CSP observation. Evidence:
[M2 ledger](../m2-ux-fixes/README.md) +
[`history-scale.json`](../m2-ux-fixes/evidence/history-scale.json) +
[`production-verification.json`](../m2-ux-fixes/evidence/production-verification.json).
Physical Android and genuine Garmin FIT gates remain **NOT RUN**.

**Goal:** close the targeted Studio issues found at narrow/200% and make the
receipt and Share Studio defaults/spec agree without redesign.

**Scope**

- `V1-TARGET-SHEET-200`: stack target fields/wrap placeholders at 320/200% and
  keep sheet header/close reachable.
- `V1-ACTIVE-HEADER-SCROLL`: opaque sticky header/scroll containment and rest
  dock clearance so scrolled content never bleeds behind top stats.
- `V1-RECEIPT-COMPARISON`: partial-session comparison context/basis copy.
- `V1-SHARE-DEFAULT-DRIFT`: owner decision to confirm shipped Summary +
  Portrait + All exercises default (update spec) or deliberately change runtime
  defaults with migration-safe normalization.
- Optional `V1-HISTORY-DOM` mitigation only if Milestone 1/mobile measurement
  shows a real budget failure (window History rows without deleting history).

**Acceptance evidence:** before/after real captures inspected at 320/390/412,
Light/Studio dark, 200%; targeted browser checks updated (`set-row`,
`active-workout`/`rest-timer`, `finish-review`, `share-studio`, etc.) and
geometry assertions; full verify + affected browser checks; no visual
regression in existing 76-check inventory. Suggested version: next PATCH/MINOR
according to scope (mostly PATCH; MINOR if user-visible design copy/behavior
change warrants it).

## Milestone 3 — Portability and external AI handoff richness (or explicit deferral)

**Goal:** complete WLC-13 and §18.7's bounded file-exchange promise without
accounts/cloud/runtime AI, after reliability fixes.

**Scope**

- **WLC remaining requirements (or explicit owner waivers):** approve and
  deliver WLC-02/03/08/09/12/13 slices in dependency order, or record a dated
  owner waiver narrowing the mandatory v1.0 checklist. At minimum, portability:
  CSV columns/import for load modes, conventions, sides, notes/basis,
  assist/band/tempo/setup/calc version; training-context v2 with sides/
  convention/version/full prescribed plan context; legacy file labeling.
- **Programme/routine JSON:** versioned public JSON Schemas tied to owner
  constants; downloadable curated examples and copyable ChatGPT/Claude/other
  AI prompts (local static docs, no network/runtime AI); import preview/
  adjustment report (original → used value + reason, no silent clamp);
  duplicate fingerprint warning with explicit import-another/cancel; individual
  routine JSON v1; complete round-trip of supported structured fields (load
  conventions/bodyweight/assist/band/set shape/RIR targets/progression/week
  schedule/notes); legacy programme v1 compatibility; template-only files with
  no history/health/settings; zero writes on cancel/failure.
- Keep Create backup clearly separate; keep Markdown review and OpenGym plan
  importer useful; clean-room notices/licensing intact.

**Acceptance evidence:** fixture round-trip tests for programmes/routines and
CSV/context (unilateral/bodyweight/assisted/band/time/distance); schema/bounds
drift tests; hostile/oversized/invalid reject safely with zero writes; preview/
duplicate/cancel browser checks; no personal data in exported template/context
files; updated docs/schema examples; full preflight after schema/shared UI if
applicable; owner exact-head approval. Suggested version: next MINOR (feature/
format additions).

## Milestone 4 (conditional) — Garmin wearable reconciliation and hardware gate

**Goal:** only if owner includes Garmin in `v1.0.0` scope (or explicitly
prioritises it after): move draft PR `#534` from stale branch to a mergeable,
hardware-verified feature.

**Scope**

- Rebase/reconcile PR `#534` onto current main; resolve 12 content conflicts
  plus semantic differences across 0.15–0.21 (`app.js`, settings/registry,
  state/import-validate/merge, activity titles/FIT import/schema v21, precache/
  build-id/constants/package, docs/AGENTS/NOTICE, browser inventory).
- Product policies/tests: duplicate Garmin watch activity + FIT import;
  Garmin rest vs G5 Android closed-app rest alert ownership; final set/effort/
  load semantics; active workout lifecycle/restart safety.
- New semantic version over `0.21.0` (likely MINOR), synced mirrors, regenerated
  build id/precache, current docs counts, Garmin browser check in 76+ owner
  inventory, updated evidence/README/NOTICE.
- Regenerate hardware-test package from reconciled candidate (debug
  `.hardwaretest` app id beside production; `fr255m` `.prg`); execute physical
  Pixel 8 Pro + Forerunner 255 Music Scenarios A–F with evidence; run real-FIT
  diagnostic on an owner Garmin file locally; validate Garmin Connect activity/
  HR/laps and button/daylight/feel.
- Owner/legal approval for proprietary Garmin Companion SDK 2.4.0 alongside
  AGPL distribution; Connect IQ Store signing/submission/listing/privacy policy
  if watch distribution promised; truthfully list supported watches.
- Fresh full preflight, Android JVM/lint/build, Connect IQ builds, exact-head CI
  and owner approval of exact head before merge/deploy. No store upload/tag/
  release without explicit owner authorisation.

**Acceptance evidence:** green exact-head CI + full preflight, hardware A–F
recorded, real Garmin FIT/Connect activity evidence, licence/store decisions
recorded, duplicate-FIT/rest-ownership tests, unchanged 76+ existing checks.
**If owner excludes Garmin from `v1.0.0`:** record that decision in
`RELEASE_CRITERIA.md` and keep `#534` draft/read-only; no code work required for
core release.

## Milestone 5 — Release candidate closure and `v1.0.0` authorization

**Goal:** prove the release candidate on exact head, close human/device gates
and publish only with explicit owner approval.

**Scope**

- Re-run all mandatory automated gates on release head: `npm run verify`, full
  `npm run preflight` (all browser checks), contrast/theme guards, Android
  unit/lint/signed-or-debug build as appropriate, exact-head CI/CodeQL/security.
- Re-run review audits after fixes (journey A–G, visual 146+/0 overflow,
  surface/share exports, 32+ data scenarios, performance incl. backup round-trip),
  inspect repaired screenshots and actual exports.
- Close physical Android checklist (G5 rest alerts, APK1 inset, backup/restore/
  mirror/disk-full, offline install/launch/update, Share sheet/FileProvider,
  FIT import, permissions/GPS/Health Connect denial, safe-area/keyboard/Back,
  200% text) and owner-installed PWA acceptance; record device/OS/build/pass/
  fail evidence.
- Real Garmin FIT validation summary (+ A–F if Garmin in scope).
- Release engineering: sync version mirrors to final release version (or
  `1.0.0-rc.1` if owner chooses RC pre-release first), regenerate build-id and
  precache; build signed Android APK/AAB from approved tag/head, verify
  signature continuity/embedded metadata/versionCode > distributed ledger;
  update `docs/RELEASES.md` for any distributed build-only APK; production
  Cloudflare deployment byte-match and production Chromium smoke; resolve host
  beacon CSP setting; write concise user-facing release notes and known
  limitations; update handoff/ledger/session log/archive; final documentation.
- **Explicit owner release authorization on exact final head/tag.** No merge,
  tag, GitHub Release, APK/AAB publication or Connect IQ submission before that.

**Acceptance evidence:** signed Gate 0–7 checklist in
[RELEASE_CRITERIA.md](RELEASE_CRITERIA.md), exact-head green CI, production
verification, device evidence, release ledger/checksums/tag/notes, owner
approval recorded. Only then tag/release `v1.0.0`.

## Immediate next assignment (recommended)

**Write and approve a bounded Milestone 1 specification** covering:
(1) large-backup self-restore policy and round-trip test at the 10y/500-FIT
scale; (2) quota-safe state footprint + immediate failed-write rollback; (3)
minimum-history guard/copy for first-week risk/readiness preserving genuine
spike escalation. Then implement that slice in focused PR(s) on the existing
owners, with failing regression tests first, updated evidence/gallery, full
`npm run preflight`, exact-head CI and owner approval. In parallel (owner
actions, not code), schedule the physical Android device checklist and decide
WLC/Garmin/Share-default/portability scope questions recorded in
[FINDINGS.md](FINDINGS.md#owner-decisions-requested).

## Out of scope / not recommended now

- Account/cloud/social/paywall/runtime AI, remote exercise media, framework
  rewrite, new design system, broad dependency upgrades.
- Automatic plan changes, auto-generated daily workouts, unreviewed risk
  thresholds, or hiding warnings without fixing the model.
- Merging stale Garmin PR `#534` or creating `v1.0.0`/tag/APK/ABI/Connect IQ
  submission without hardware, licence and explicit owner authorization.
- Building a second backup, calculator, History/Progress model, tracker or
  parallel roadmap; this review package is evidence only.
