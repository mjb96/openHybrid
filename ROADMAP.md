# openHybrid — roadmap and priorities

*Delivery overview as of 2026-12-19. This is the entrypoint, not a second
tracker. [docs/IMPROVEMENT_ROADMAP.md](docs/IMPROVEMENT_ROADMAP.md) owns the
current delivery table, capability matrix, settled choices and last ten
session-log entries. [docs/ROADMAP_ARCHIVE.md](docs/ROADMAP_ARCHIVE.md) keeps
older evidence verbatim. The dated v1.0 readiness review is in
[docs/design/v1-readiness/README.md](docs/design/v1-readiness/README.md); it is
an evidence/recommendation package, not a parallel tracker. Update the canonical
ledger and this orientation only when direction/status materially changes.*

## Active direction

Experience-first, strength-first: make the existing app genuinely pleasant to
use through the complete plan → workout → saved receipt → progress cycle.
Studio is approved; do not start a redesign, new analytics family or broader
feature expansion without a reviewed spec. Running expansion remains deferred
except for no-regression checks and bug fixes on existing behavior; `0.21.0`
local FIT activity import/detail is activity-history work, not a reopening of
running scope. See [PRODUCT.md](PRODUCT.md) and
[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

**Current v1.0 readiness verdict (19 December 2026): NOT READY to tag
`v1.0.0`.** Core daily use and production `0.21.0` verification are strong, but
these blockers remain: **P0** complete 10y+500-FIT backup exports 119.46 MB but
the app's own restore rejects >60 MB; **P1** beginner first-week single session
shows false "Overtraining risk — back off" and readiness 15/100; **P1**
near-quota 500-FIT state (4,769,554 localStorage chars) with a failed tick
leaving a transient false-completed DOM state until reload; **P1** mandatory WLC
milestone remains partial (deliver or explicitly waive); **P1** physical Android
and real Garmin FIT validation remain **NOT RUN**. Garmin draft PR `#534` is
blocked (stale base/version, 12 conflicts, hardware Scenarios A–F NOT RUN,
store/licence/duplicate-FIT decisions open). See
[FINDINGS.md](docs/design/v1-readiness/FINDINGS.md),
[RELEASE_CRITERIA.md](docs/design/v1-readiness/RELEASE_CRITERIA.md) and
[RECOMMENDED_ROADMAP.md](docs/design/v1-readiness/RECOMMENDED_ROADMAP.md).
**Immediate next assignment:** bounded Milestone 1 — backup self-restore,
quota-safe state/rollback and first-week risk/readiness honesty, with regression
tests, full preflight/exact-head CI and an owner device session.

## Release versioning policy (19 December 2026)

OpenHybrid remains in **pre-1.0 development** on the initial public semantic
baseline **`0.9.0`**. The released baseline is **`0.21.0`** (merged
`d58d3463`, production verified). PATCH covers bug fixes and minor refinements;
MINOR covers new features, significant redesigns and substantial improvements.
Every production PWA or Android update increments the public version; Settings
→ App & support shows both the running public version and internal build
identifier (`b3d1883c87f06` at `0.21.0`). **`v1.0.0` is reserved** for the first
complete, stable public GitHub release only after the approved roadmap,
comprehensive functional/visual/accessibility/performance/security verification,
physical Android testing, data integrity/backup/restore/upgrade verification,
final documentation/release notes and explicit owner release authorisation. See
[`docs/versioning.md`](docs/versioning.md) and
[`docs/RELEASES.md`](docs/RELEASES.md).

## Complete / integrated (selected milestones)

| Milestone | Evidence / source |
| --- | --- |
| Settings/Profile rebuild, Home and Progress architecture, logging/data/Plans foundations | Roadmap v2 H0–H5 and delivered-foundations sections. Existing UI, registry, one range, one plan page/routine library and app-wide contracts are the baseline, not pending redesigns. |
| Exercise library EX1/EX3 and detail EX2; hosted root, icons/security allowlist | PR #458 `cd264ed`; detailed library contracts in canonical ledger. |
| CI browser sharding/aggregate gate, navigation closeout, hygiene | PRs #459 `6c0a9d7`, #460 `56d74ca`; one exact-head PR verification (#489, 76 browser checks today). |
| UX0–UX2 synthetic athlete + active workout + one-tap Home start | PRs #461–#463; continued in V7/V8/UX3. |
| Studio across the app; V2 shell; V7 Home/Train; V3 Settings directory; mandatory Sex | V2 #515 `ca44ffb6`; V7 #518 `3061273c` + fixes #537/#539; V3 #521 `a51e5be7`; Sex #522 `4c810f4c` (0.9.0, schema v19). |
| Saved receipt and active logger refinement; Share Studio; C4 rest rating | UX3 #467; V8/UX1 #461/#462/#525; Share Studio #531 `53f6d2c2` (0.14.0); C4 #530 `a00a2bea` (0.13.0). |
| Training Intelligence TI1–TI5; Adaptive Strength Coaching 0.18.0; Personalised Training Intelligence 0.19.0 | TI1–TI5 #484–#495; Adaptive #538 `2662ec82`; PTI #540 `9cb72183` (0.19.0): per-exercise progression/effort prefs and setup profiles. |
| Progress & Analytics 2.0 (`0.20.0`) | PR #541 `e9a1a5a9`: ranges incl. 7D/custom, anatomy/muscle map, records book, comparisons, charts, photo split, Share Studio cards; heatmap artwork later restored by `0.21.0`. |
| Activity History & Garmin FIT Import (`0.21.0`, schema v21, DB v4) | PR #543 merged `d58d3463` (owner head `a3f267ac`, merged tree matches); production 461/461 assets, cache `openhybrid-v122-hfc8945468dd6`, version `0.21.0`, build `b3d1883c87f06`; 44/44 production checks; security run `50440036180` green. See [ledger](docs/design/v0.21-activity-history/README.md) and [v1 delivery status](docs/design/v1-readiness/DELIVERY_STATUS.md). |
| WLC partial delivery (mandatory milestone still open) | WLC-04 #527 (`0.10.1`), WLC-06/07 #528, WLC-01 core #529 (schema v20), WLC-10 #535 (`0.15.0`), WLC-05 #536 (`0.17.0`), C4 #530. Remaining WLC-02/03/08/09/11/12/13 are partial/outstanding; see [WLC ledger](docs/design/workout-logging-calculation/README.md). |
| Semantic versioning/release infrastructure, INF1–INF3, G5 rest alerts, APK1/REL1, TI1–TI5 | Merged as recorded in canonical ledger; build-only APK 1554 distributed for physical testing. G5/APK1 physical Android acceptance remains outstanding. |
| v1.0 readiness review package (19 Dec 2026) | 13 deliverables + indexed 200-PNG gallery + reproducible audit scripts: journeys 57/57 (1 finding), visual 146/0 overflow/0 errors, surface 57/57, data-integrity 32/32, performance to 10y/500 FIT, read-only Garmin #534 review, competitive review, findings/release criteria/5-milestone roadmap. No runtime changes. |

## In progress / immediate queue

1. **Milestone 1 (immediate, not yet authorized for implementation) — data
   safety, storage headroom and first-week honesty.** Bounded spec for P0
   complete-backup self-restore at 10y/500-FIT scale, P1 quota-safe appState/
   rollback or honest recovery, and P1 minimum-history guard/copy for
   first-week risk/readiness preserving genuine spike escalation. See
   [RECOMMENDED_ROADMAP.md](docs/design/v1-readiness/RECOMMENDED_ROADMAP.md).
2. **Mandatory WLC remaining scope — owner decision required.** Deliver or
   explicitly waive WLC-02 conventions/preferences, WLC-03 independent sides,
   WLC-08 comprehensive set-options/rest audit, WLC-09 preference UI, WLC-11/12
   consumers/correction and WLC-13 portability richness. Status reconciled in
   [WLC ledger](docs/design/workout-logging-calculation/README.md) and canonical
   roadmap §27.
3. **Visual/UX polish (Milestone 2 candidate).** Target-sheet 320/200% clipping
   (`V1-TARGET-SHEET-200`), active-workout sticky-header scroll bleed
   (`V1-ACTIVE-HEADER-SCROLL`), receipt partial-session comparison context
   (`V1-RECEIPT-COMPARISON`), and owner decision on Share Studio shipped
   default vs old spec (`V1-SHARE-DEFAULT-DRIFT`).
4. **Portability/external AI handoff (Milestone 3 candidate; currently
   deferred §18.7).** CSV conventions/sides notes/basis, training-context
   normalization, programme/routine JSON schemas/examples/AI prompts/preview/
   duplicate/round-trip. File-only; no accounts/cloud/runtime AI. See
   [PORTABILITY.md](docs/design/v1-readiness/PORTABILITY.md).
5. **Garmin wearable milestone — draft PR #534 blocked / conditional.** Read-only
   review in [GARMIN_READINESS.md](docs/design/v1-readiness/GARMIN_READINESS.md):
   stale base/version, 12 conflicts, hardware Scenarios A–F **NOT RUN**, no
   Connect IQ store submission, SDK/AGPL and duplicate-FIT policies open. Owner
   must decide whether it is in `v1.0.0` scope; if yes schedule Milestone 4
   reconciliation + hardware/licence gates, otherwise declare it outside v1.0.
6. **Release candidate closure (Milestone 5).** Only after blockers/gates:
   full verify/preflight/exact-head CI, re-run review audits, physical Android
   checklist + owner-installed PWA acceptance, real Garmin FIT summary, release
   engineering/notes/ledger/signing checks, and explicit owner authorization
   before any `v1.0.0` tag/release. See
   [RELEASE_CRITERIA.md](docs/design/v1-readiness/RELEASE_CRITERIA.md).

## Blocked / decision required

- **Physical Android hardware gate (human/device, NOT RUN):** existing
  [device checklist set](docs/IMPROVEMENT_ROADMAP.md#real-device-gate), native
  Back/keyboard, export/restore/mirror, offline cold launch/relaunch, GPS,
  permission denial, Health Connect, reminders/cancellation, Share sheet/FIT
  flows, 200% text; record model/OS/build/pass/fail. Desktop/CI is not a device
  result.
- **Real Garmin FIT validation (human/device, NOT RUN):** synthetic fixtures and
  `npm run fit:diagnose -- <file.fit>` local privacy-safe diagnostic do not
  replace owner real-file/hardware validation.
- **Garmin scope, SDK/licence and distribution decisions:** draft #534
  reconciliation, duplicate Garmin activity vs FIT import policy, rest-alert
  ownership with G5, proprietary Companion SDK 2.4.0 alongside AGPL, Connect IQ
  Store submission.
- **Owner scope decisions recorded in findings:** backup self-restore policy,
  first-week risk model, storage quota approach, WLC delivery/waiver, Share
  Studio default, portability sequencing.
- **Movement demos:** old two-frame photos are intentionally removed. Written
  technique/safety remains. A replacement needs a rights-cleared source and
  owner-approved motion/design, coverage and offline size; do not implement on
  visual similarity or use openGym artwork. A source/license evaluation is not
  permission to ship media.
- **Play Store/public beta and platform expansion:** paused until product
  confidence, device evidence and explicit owner release decision.
- **Cloudflare analytics-beacon CSP console noise:** observed again on
  production during Phase 1 verification; host configuration, not an app
  requirement. Decide with owner to disable injection at the dashboard; never
  relax strict `script-src` or add telemetry to remove an error.

## Future opportunities (not authorized implementation)

The detailed capability and H-phase matrices remain in the canonical ledger;
these are deliberately parked or queued, not promised or active simultaneously:

| Theme | Examples / why deferred |
| --- | --- |
| Strength review/analytics | Section 17.4 and H5 follow-ups: only extend one existing model/surface when evidence and action are clear. Block Review and gated Deload already exist; do not build a second version. |
| Running H6 | Structured intervals/zones, efficiency and plan adherence only after owner resumes running scope. Live/manual/GPS, best efforts, estimates and local FIT activity detail already exist. |
| Hybrid intelligence H7 | Evidence-based scheduling/load goals and replanning; one readiness/load owner, labelled estimates, never medical/injury claims or automatic plan changes. First-week baseline guard is the immediate correctness fix. |
| Native H8 | Ongoing workout controls, widgets and other platform ideas require separate device/security review. Garmin watch proposal remains draft PR #534, hardware-gated. |
| External fitness audit | [External fitness application audit](docs/research/external-fitness-app-audit/README.md) recommendations are recorded as deferred future opportunities in canonical §18.6; none is authorised. |
| Training Plan Portability and External AI Interoperability | **Deferred** (§18.7; V7 prerequisite is long complete but owner authorisation still required): individual programme/routine JSON, versioned public schemas, examples/prompts, transparent preview/validation, duplicate detection, complete supported round-trip preservation, v1 compatibility, separation from full backups. File-based only — no accounts, cloud or runtime AI. Current-state gaps reviewed in [PORTABILITY.md](docs/design/v1-readiness/PORTABILITY.md). **Not authorised.** |
| Competitive positioning | Current public matrix/clean-room lessons in [COMPETITIVE_REVIEW.md](docs/design/v1-readiness/COMPETITIVE_REVIEW.md): defend local-first/set semantics/adaptive honesty/Share/FIT; do not chase cloud/social/media volume; native iOS/watch/platform expansion needs explicit product decision. |
| Non-goals | Accounts, cloud sync, ads/social/paywall, remote AI, iOS app, watch app beyond approved Garmin scope, major framework change — require explicit product decision first. |

## How the queue changes

- The human owner sets priorities. Codex makes a concrete spec (see
  [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md)); OpenCode implements only
  the approved task. A defect outside scope is reported, not an excuse to
  implement all backlog rows.
- Every status distinguishes **proposed**, **approved**, **local**,
  **PR/CI**, **merged**, **deployed**, and **device-verified**. Link commit/PR and
  actual verification where known; say what remains unverified. Do not turn a
  historic dated finding into a claimed current defect without reproducing it.
- Each slice records the affected matrix/flow and evidence in the canonical
  session log; keep the last ten entries and archive earlier entries verbatim.
  The acceptance gate is full static/browser/CI evidence, not mere implementation.
