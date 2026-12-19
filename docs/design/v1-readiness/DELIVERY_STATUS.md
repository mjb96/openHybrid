# Delivery status — openHybrid at `0.21.0`

*Baseline: merged `main` `d58d34632973ae55108ff7f5dff2f35fbb012043` (19 December
2026, public version `0.21.0`, internal build `b3d1883c87f06`, precache
`openhybrid-v122-hfc8945468dd6`, schema v21, IndexedDB v4). This is an
evidence-time delivery view for the v1.0 readiness review, not a second tracker:
[`docs/IMPROVEMENT_ROADMAP.md`](../../IMPROVEMENT_ROADMAP.md) remains canonical.*

## Status vocabulary

- **DONE** — present on merged `main` at `d58d3463` with named unit and/or
  real-Chromium evidence; where this review could execute the behaviour against
  the staged root, it did.
- **PARTIAL** — a working subset is on `main`, with a named unmet requirement.
- **OUTSTANDING** — not present in the running app.
- **DEFERRED** — deliberately parked by product direction; not a v1 blocker
  unless the owner reopens it.
- **DEVICE GATE** — requires the owner on hardware or with real FIT data;
  **NOT RUN** is the result.
- **NOT AUTHORISED / NOT MERGED** — draft or proposed only.

## Phase 1 — `0.21.0` merge and production verification

| Gate | Result | Evidence |
| --- | --- | --- |
| Owner-approved exact head | `a3f267ac99ca8ebd43b6c7c316f0885e2bfcbdf1` | PR [#543](https://github.com/mjb96/openHybrid/pull/543) |
| Squash merge on `main` | `d58d34632973ae55108ff7f5dff2f35fbb012043` (2026-12-19T03:52:14Z) | `git log -1 d58d3463` |
| Merged tree equals approved tree | **PASS** — tree `adab3b65980ee602c996b73f3158052ddb675a98` for both | `git show -s --format=%T` |
| Post-merge security scan | **PASS** — Security scanning run `50440036180` completed `success` on `d58d3463` | GitHub Actions |
| Production assets | **PASS** — `https://openhybrid.app` serves **461/461** staged allowlist files byte-for-byte; **15/15** forbidden internal paths return 404 | Phase 1 staged-vs-production comparison |
| Production identity | **PASS** — cache `openhybrid-v122-hfc8945468dd6`, Settings `openHybrid v0.21.0`, internal build `b3d1883c87f06`; production `sw.js` SHA-256 `273efc74ab383c0f9b45edac7eefaf624d264dbc3d6e5666012f87ccd31fe395` matches `origin/main` | [`phase1-production-verification.json`](evidence/phase1-production-verification.json) |
| Production Chromium verification | **PASS — 44/44 checks, 0 failed**: SW registration/activation, replacement of a seeded previous-release cache, 449 cached entries, offline reload/Settings/Progress, Settings/About/version/build, synthetic History rename, FIT attach/detail/chart scrub/fullscreen/data table, detach preserving logged set, standalone running FIT/pace chart, restored 19-muscle heatmap, active workout suggestion/log/rest/finish/receipt, Progress after logging | [`phase1-production-verify.log`](evidence/phase1-production-verify.log), production captures in [gallery](../../screenshots/v1-readiness/README.md#production-0210-verification) |
| Host observation | Production edge injects Cloudflare `beacon.min.js` into browser HTML requests; strict CSP blocks it, producing one console error only. Filtered for app-error assertions; recorded as host dashboard configuration, never fixed by relaxing `script-src` or adding telemetry. | Phase 1 log; [ROADMAP.md](../../../ROADMAP.md) blocked list |
| Physical Android acceptance | **DEVICE GATE — NOT RUN** | Owner report required |
| Real Garmin FIT validation | **DEVICE GATE — NOT RUN** — synthetic binary FIT fixtures and the local privacy-safe diagnostic are not genuine Garmin acceptance | [FIT matrix](../v0.21-activity-history/fit-support-matrix.md) |
| APK/AAB/tag/release/Connect IQ submission | **None created** | Release ledger unchanged |

## `0.21.0` scope — requirements ledger status

All six requirements below are **DONE** in code and automated/real-browser
evidence on merged `main`; device/real-FIT gates remain NOT RUN. The detailed
acceptance matrix is preserved in the
[`0.21.0` ledger](../v0.21-activity-history/README.md).

| Requirement | Status | Independent review confirmation |
| --- | --- | --- |
| 1. Restore exact pre-`#541` Body Muscles Apache-2.0 heatmap | DONE | Production journey renders 2 SVGs, 67 regions, 19-muscle selector, 3 filters, 5 legend swatches; selecting a region updates detail. Protected files were not edited by this review. |
| 2. First-class per-workout naming across app and backups | DONE | Production rename persisted `activityTitles`, did not mutate source session title, and updated detail/receipt; backup round-trip carries custom title. |
| 3. Comprehensive local Garmin/FIT import with streams, classification and attach/enrich/detach | DONE (automated/synthetic) — **real FIT NOT RUN** | Surface audit F45/running detail across 320/390/1280 Light/dark/200%; data-integrity attach/merge/rollback; production attach adds no duplicate History row; detach preserves logged set and cleans stream link. |
| 4. Premium adaptive activity detail and privacy-controlled share PNGs | DONE | F45 primary 2×2 labels DURATION/CALORIES/AVG HR/MAX HR; dense HR chart 0 dots + 1 focused marker, 239/239 px visible at 390; keyboard scrub/fullscreen/data table; running tabs HR/Pace/Elevation/Power/Cadence/Temp; four real exported Share Studio PNGs inspected. |
| 5. Data ownership, integrity, local-first privacy, long-history performance | DONE with findings | Migration v18→v21 preserves legacy set/PR; corrupt JSON preserved; backup envelope v4 streams/coverage; merge round-trip; offline set survives reload. **This review found two data-safety findings**: complete 10y+500FIT backup is refused by its own 60 MB restore limit, and near-quota failure leaves an in-memory completed tick visible until reload. |
| 6. Verification, visual evidence and documentation | DONE historically; release-truth reconciliation in this review | Prior local `verify` + `preflight` (76/76) + Android debug build + exact-head CI are recorded in the ledger. This review adds 57 journey checks, 146 visual captures (0 overflow), 57 surface checks, 32 data-integrity checks, performance benchmarks and a draft review PR. |

## Broader delivery status across the product

| Milestone / slice | Current truth at `d58d3463` | Evidence / note |
| --- | --- | --- |
| Studio shell, Home/Train, Settings directory, active workout/logger, saved receipt | **DONE** (merged in `0.9.0`–`0.21.0`) | V2 `#515`; V7 `#518`/fix `#537`; V3 `#521`; V8/UX3 #525/#467; mandatory Sex `#522`; production journeys A–G and 146 captures here. |
| Semantic versioning and release infrastructure | **DONE** | `package.json` `0.21.0`; checked mirrors; build-id/precache generators; release guards. No signed APK/AAB, tag or GitHub release for `0.21.0`. |
| Progress & Analytics 2.0 | **DONE** — merged `#541`, release `0.20.0` | 7D/custom ranges, anatomy map, comparisons, interactive charts, records; later heatmap artwork restored by `0.21.0` as owner-directed. |
| Adaptive Strength Coaching (`0.18.0`) and Personalised Training Intelligence (`0.19.0`) | **DONE** — merged `#538`, `#540` | Unified read-only adaptive evaluator; per-exercise progression/effort preferences and setup profiles; workout tests/browser check. |
| Workout Logging & Calculation (WLC) mandatory milestone | **PARTIAL** | WLC-01 canonical calculator/schema v20/legacy safety **DONE** (`#529`); WLC-04 alignment **DONE** (`#527`); WLC-05 inline effort/settings **DONE** (`#536`); WLC-06/07 swipe-delete/discoverability **DONE** (`#528`); WLC-10 bodyweight entry **DONE** (`#535`). **Outstanding:** independent load/rep convention UI and exercise prefs (WLC-02), independent L/R sides UI (WLC-03), comprehensive set-options/rest audit (WLC-08), full exercise-settings/catalogue preference UI (WLC-09), full WLC-11/12 consumers/correction UI, WLC-13 portability completeness. See [WLC ledger](../workout-logging-calculation/README.md) and [PORTABILITY.md](PORTABILITY.md). |
| Share Studio | **DONE** — merged `#531` | Six templates × three aspects; real PNG/ZIP export; privacy defaults; reviewed exports in this gallery. **Spec/doc reconciled (owner decision 19 Dec 2026):** shipped defaults Summary + Portrait 1080×1350 + Dark + all content on + All exercises confirmed retained; `design/share-studio.md` updated with no runtime/prefs change. |
| C4 Rate a set during rest | **DONE** — merged `#530` | Rest-dock effort rating shares canonical stored effort; covered by existing effort/rest checks. |
| Activity History & Garmin FIT Import (`0.21.0`) | **DONE** — merged `#543`, production verified | This table above and [section ledger](../v0.21-activity-history/README.md). |
| Garmin wearable milestone — draft PR `#534` | **NOT MERGED / BLOCKED** | Open draft head `62224072` on stale base (`0.14.0`, version `0.15.0`), `DIRTY` with **12 content conflicts**; automated/simulator/JVM evidence exists on old base; physical Scenarios A–F **NOT RUN**; Connect IQ Store signing/submission not done; SDK licence/AGPL decision open. See [GARMIN_READINESS.md](GARMIN_READINESS.md). |
| Training Plan Portability & External AI Interoperability (§18.7) | **DEFERRED / NOT AUTHORISED** | Programme JSON v1 and OpenGym plan importer already exist; routine JSON, public schemas/examples/AI prompts, preview report, duplicate detection and complete round-trip are outstanding. See [PORTABILITY.md](PORTABILITY.md). |
| Running expansion (H6) | **DEFERRED** | FIT running import/detail in `0.21.0` is activity import/analysis, not reopening running scope. |
| Movement demonstrations | **BLOCKED** | No rights-cleared motion source; written technique/safety remains. No copied competitor/Garmin media. |
| Non-goals (accounts, cloud sync, ads/social/paywall, remote AI, iOS/watch app, framework change) | **Deliberately absent** | Requires explicit owner product decision. |

## Verification artefacts in this package

| Evidence | Result |
| --- | --- |
| [`evidence/user-journeys.json`](evidence/user-journeys.json) | 57/57 checks, 1 finding (`V1-FIRST-WEEK-ESCALATION`), profiles A–G, 22 captures |
| [`evidence/visual-audit.json`](evidence/visual-audit.json) | 146 captures across 13 modes, 0 horizontal overflow, 0 surface errors |
| [`evidence/surface-audit.json`](evidence/surface-audit.json) | 57/57 checks, 16 surface captures + 4 Share Studio UI captures + 4 actual exported PNGs with dimensions/bytes/SHA-256 |
| [`evidence/data-integrity.json`](evidence/data-integrity.json) | 32/32 checks, 1 observation (quota tick in-memory state); synthetic round-trip artifact `backup-roundtrip-export.json` |
| [`evidence/performance.json`](evidence/performance.json) | 0 test failures, 1 observation (own 119.46 MB backup refused); 3-trial medians and backup/FIT timings |
| [`evidence/phase1-production-verification.json`](evidence/phase1-production-verification.json) + log | 44/44 production checks, 0 failed |
| Reproducible scripts | [`tools/`](tools/) — Node + Playwright against the staged allowlisted root; fictional synthetic data only |

**Device and data gates still NOT RUN:** physical Android acceptance (including
G5 closed-app rest alerts, APK1 navigation inset, native export/restore/mirror,
GPS/permissions/Health Connect and `0.21.0` share/FIT flows), real Garmin FIT
verification on an owner file, and Garmin hardware Scenarios A–F. Nothing in
this review converts automated/synthetic evidence into hardware acceptance.
