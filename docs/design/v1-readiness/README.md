# openHybrid v1.0 readiness review — working package

*Branch: `opencode/v1-readiness-review`. Baseline: merged `main` `d58d3463`
(`0.21.0`, activity history/FIT import), merged 19 December 2026. Review date:
19–20 December 2026. **Status: COMPLETE — evidence collected and package ready
for owner review.** This is a review/decision package, not an implementation
slice: no shipped runtime, schema, migration, precache, design-system or
protected heatmap file is changed by this package.*

## Objective

Produce one honest, evidence-based view of what openHybrid has delivered, what
remains before a stable `v1.0.0` public release, where it stands against
credible competitors, and the smallest next sequence that closes the real gaps.
The review uses current source, tests, real Chromium renderings, synthetic
history, disposable data-integrity experiments and measured performance — not
historical claims copied forward.

## Headline outcome

- **Phase 1 `0.21.0` release verification is complete:** owner-approved head
  `a3f267ac99ca8ebd43b6c7c316f0885e2bfcbdf1` squash-merged as
  `d58d34632973ae55108ff7f5dff2f35fbb012043`; merged tree equals approved tree
  (`adab3b65980ee602c996b73f3158052ddb675a98`); post-merge security run
  `50440036180` green; production serves **461/461** staged files
  byte-for-byte, cache `openhybrid-v122-hfc8945468dd6`, version `0.21.0`,
  internal build `b3d1883c87f06`; **44/44** production Chromium checks passed
  (SW replacement, offline, FIT/attach/detach, heatmap, active workout, receipt,
  Progress). **No APK/AAB/tag/release/Connect IQ submission.** Physical Android
  and real Garmin FIT validation remain **NOT RUN**.
- **v1.0 readiness verdict: NOT READY to tag `v1.0.0` today.** The core daily
  product is strong, but these stop-ship items remain: **P0 backup
  self-restore** (10y/500-FIT complete backup 119.46 MB exported vs 60 MB own
  import limit), **P1 first-week overtraining escalation** (one beginner session
  triggers warning/readiness 15/100), **P1 quota rollback/ceiling** (near 5M
  localStorage quota; failed tick shows false completed in DOM until reload),
  **P1 WLC scope incomplete** (mandatory milestone partial — deliver or waive),
  and **P1 unclosed physical Android/real-Garmin gates**. Garmin draft PR
  `#534` is separately blocked (stale/12 conflicts/hardware NOT RUN/store/SDK
  licence/duplicate-FIT policy).
- **Strengths:** local-first/privacy, explicit set semantics, inspectable
  adaptive coaching, honest missed-week/return/sparse-recovery journeys, rich
  Progress/Share Studio, real FIT detail/chart, robust corrupt/migration/merge
  protections and strong Studio visual consistency (146 captures, 0 overflow).
- **Next assignment:** bounded Milestone 1 — backup self-restore + quota-safe
  state/rollback + first-week risk guard/copy, with failing regression tests,
  preflight/exact-head CI and owner device session
  ([RECOMMENDED_ROADMAP.md](RECOMMENDED_ROADMAP.md)).

## Guardrails

- **No runtime changes.** Audit scripts/tooling may be reused only if shipped
  runtime assets and existing behaviour are unchanged. The restored Body
  Muscles heatmap files (`js/home/body-paths.js`, `js/home/body-heatmap.js`,
  `js/analytics/anatomy.js`, `NOTICE.md`) are protected and were not edited.
- **No real data.** Only deterministic synthetic fixtures in isolated browser
  contexts / disposable Node data. No owner health data, credentials, real FIT
  files, routes, photos or backups.
- **Garmin PR #534 is read-only.** It is inspected against current `main` and
  never modified, rebased, merged or published.
- **Physical Android and real Garmin FIT validation remain NOT RUN** until the
  owner performs them on hardware; CI/browser/synthetic evidence is never
  labelled as device acceptance.
- **No invented capabilities, prices or measurements.** Competitor claims cite
  current public/credible sources with access date and mark unknown/unclear
  items explicitly. Performance results record machine, build, viewport,
  dataset sizes and method; all measured values are reproducible from committed
  scripts.
- **No wholesale redesign of settled Studio surfaces.** Improvements are
  targeted and ranked with impact, regression risk and acceptance criteria;
  no merge occurs without separate owner approval of the exact head.

## Deliverables

| Deliverable | Purpose | Status |
| --- | --- | --- |
| [DELIVERY_STATUS.md](DELIVERY_STATUS.md) | Delivery status across requirements/milestones, Phase 1 merge/production and evidence | COMPLETE |
| [REQUIREMENTS_RECONCILIATION.md](REQUIREMENTS_RECONCILIATION.md) | Current truth vs historical roadmap/spec claims, contradictions, partial/superseded items | COMPLETE |
| [USER_JOURNEYS.md](USER_JOURNEYS.md) | Real synthetic journeys A–G with observed results, frictions, taps/time measurements (57/57 checks) | COMPLETE — 1 finding |
| [COMPETITIVE_REVIEW.md](COMPETITIVE_REVIEW.md) | Current public competitor evidence, ahead/comparable/behind/missing/unknown matrix, clean-room lessons | COMPLETE |
| [VISUAL_AUDIT.md](VISUAL_AUDIT.md) | Walkthrough across 13 modes/146 captures, 0 overflow, targeted improvement proposals | COMPLETE — 1 P1 verified via journeys + P2s |
| [DATA_INTEGRITY.md](DATA_INTEGRITY.md) | Migration, corrupt protection, backup/merge/rollback, quota, disabled module, offline (32/32 checks) | COMPLETE — 1 P0 + 1 P1 scale finding |
| [PERFORMANCE.md](PERFORMANCE.md) | Reproducible benchmarks up to 10 years/500 FIT/180,500 samples + backup/FIT parse timings | COMPLETE — 1 P0 backup observation |
| [GARMIN_READINESS.md](GARMIN_READINESS.md) | Read-only review of draft PR #534 against current main, conflicts, hardware/store/licence gaps | COMPLETE — NOT READY |
| [PORTABILITY.md](PORTABILITY.md) | Deferred WLC-13/§18.7 portability and external AI interoperability gaps | COMPLETE |
| [FINDINGS.md](FINDINGS.md) | Prioritised P0/P1/P2 findings, top ten, evidence and owner decisions | COMPLETE |
| [RELEASE_CRITERIA.md](RELEASE_CRITERIA.md) | Evidence-backed exit criteria for `v1.0.0` including mandatory human/device gates | COMPLETE |
| [RECOMMENDED_ROADMAP.md](RECOMMENDED_ROADMAP.md) | Five sequenced next milestones and immediate next assignment | COMPLETE |
| [Screenshot gallery](../../screenshots/v1-readiness/README.md) | Indexed 200-PNG gallery incl. production captures, journeys A–G, visual modes, surface/share exports | COMPLETE |

## Progress tracker

| Workstream | Evidence location | State |
| --- | --- | --- |
| Phase 1 — approve/merge/deploy `0.21.0` | `DELIVERY_STATUS.md`, `evidence/phase1-production-verification.json` + log, `docs/screenshots/v1-readiness/production/`, `HANDOFF.md`, `docs/IMPROVEMENT_ROADMAP.md`, v0.21 ledger | **COMPLETE** (physical Android/real-FIT gates **NOT RUN**) |
| Baseline read and delivery/reconciliation | `DELIVERY_STATUS.md`, `REQUIREMENTS_RECONCILIATION.md`; active ledger statuses corrected in ROADMAP/HANDOFF/versioning/ledgers | **COMPLETE** |
| Real user journeys A–G + measurements | `USER_JOURNEYS.md`, `evidence/user-journeys.json`, `journeys/` 22 PNGs | **COMPLETE — 57/57, 1 finding** |
| Visual walkthrough and screenshot gallery | `VISUAL_AUDIT.md`, `evidence/visual-audit.json`, `visual/` 146 PNGs + `geometry.json`, gallery README | **COMPLETE — 0 overflow/errors** |
| Competitive research | `COMPETITIVE_REVIEW.md` (official sources accessed 2026-12-19) | **COMPLETE** |
| Data-integrity/failure/rollback experiments | `DATA_INTEGRITY.md`, `evidence/data-integrity.json`, synthetic backup artifact | **COMPLETE — 32/32, 1 observation** |
| Performance benchmarks | `PERFORMANCE.md`, `evidence/performance.json`, tools | **COMPLETE — 0 failures, 1 P0 observation** |
| Garmin wearable draft PR #534 review | `GARMIN_READINESS.md` (read-only) | **COMPLETE — not ready** |
| Portability/import richness review | `PORTABILITY.md` | **COMPLETE** |
| Findings/release criteria/roadmap synthesis | `FINDINGS.md`, `RELEASE_CRITERIA.md`, `RECOMMENDED_ROADMAP.md` | **COMPLETE** |
| Roadmap/handoff reconciliation, draft review PR and exact-head CI | `HANDOFF.md`, `docs/IMPROVEMENT_ROADMAP.md`, `ROADMAP.md`, `docs/versioning.md`, docs ledgers; PR checks | **COMPLETE — draft review PR opened; exact-head CI recorded on PR; not merged** |

## Evidence map

| Evidence | Contents |
| --- | --- |
| [`evidence/phase1-production-verification.json`](evidence/phase1-production-verification.json) + [`phase1-production-verify.log`](evidence/phase1-production-verify.log) | Live production 44/44 verification: SW/cache/offline/version/build, History rename, FIT attach/detach/chart, heatmap, active workout, receipt, Progress. |
| [`evidence/user-journeys.json`](evidence/user-journeys.json) | Profiles A–G assertions, observations, measurements, screenshots, finding `V1-FIRST-WEEK-ESCALATION`. |
| [`evidence/visual-audit.json`](evidence/visual-audit.json) | 146 capture metadata/widths/overflow, 13 modes, 0 overflows, 0 surface errors. |
| [`evidence/surface-audit.json`](evidence/surface-audit.json) | 57 surface checks, programme builder/library/FIT/share export dimensions, bytes, SHA-256, observations. |
| [`evidence/data-integrity.json`](evidence/data-integrity.json) + [`backup-roundtrip-export.json`](evidence/backup-roundtrip-export.json) | 32 checks across migration v18→v21, corrupt recovery, backup/merge, quota injection, disabled module, offline; synthetic backup artifact. |
| [`evidence/performance.json`](evidence/performance.json) | Machine/conditions, datasets, 3-trial medians, backups incl. refused 119.46 MB file, FIT parse timings. |
| [`tools/`](tools/) | Reproducible Node/Playwright audit scripts: `review-fixtures.mjs`, `journey-audit.mjs`, `visual-audit.mjs`, `surface-audit.mjs`, `data-integrity-audit.mjs`, `performance-fixtures.mjs`, `performance-audit.mjs`. |
| [Gallery](../../screenshots/v1-readiness/README.md) | Indexed 200 PNGs: 8 production, 22 journeys, 146 visual, 16 surface, 8 share (4 UI + 4 exports). |

## Reproducing the review

From the repository root (same toolchain as `npm run browser:verify`, Node
20–22, Playwright Chromium available):

```sh
node docs/design/v1-readiness/tools/journey-audit.mjs
node docs/design/v1-readiness/tools/visual-audit.mjs
node docs/design/v1-readiness/tools/surface-audit.mjs
node docs/design/v1-readiness/tools/data-integrity-audit.mjs
node docs/design/v1-readiness/tools/performance-audit.mjs
```

Scripts serve the staged allowlisted production root locally, block external
network, use fictional synthetic fixtures only and rewrite their evidence JSON
and screenshots. Production captures came from the Phase 1 verification script
against `https://openhybrid.app`.

## Evidence conventions

- **DONE** means code exists on merged `main` at `d58d3463`, with at least one
  named Node and/or real-browser contract where practical, and this review's
  own inspection/execution where feasible.
- **PARTIAL** means a working subset exists but an explicit
  requirement/edge/consumer remains incomplete, documented with the gap.
- **OUTSTANDING** means not present in the running app.
- **DEFERRED** means deliberately parked by the owner/PRODUCT.md or roadmap;
  not a v1 blocker unless the owner reopens scope.
- **DEVICE GATE** means automated evidence cannot close the claim; the owner
  must run the listed physical Android/PWA/Garmin check.
- **NO LONGER RECOMMENDED / SUPERSEDED** means an older proposal/claim was
  replaced and must not be implemented again.
- **NOT RUN** is a result, not a pass.
