# openHybrid — roadmap and priorities

*Delivery overview as of 2026-12-07. This is the entrypoint, not a second
tracker. [docs/IMPROVEMENT_ROADMAP.md](docs/IMPROVEMENT_ROADMAP.md) owns the
current delivery table, capability matrix, settled choices and last ten
session-log entries. [docs/ROADMAP_ARCHIVE.md](docs/ROADMAP_ARCHIVE.md) keeps
older evidence verbatim. Update the canonical ledger and this orientation only
when the direction/status materially changes.*

## Active direction

Experience-first, strength-first: make the existing app genuinely pleasant to
use through the complete plan → workout → saved receipt → progress cycle.
Studio is approved; do not start a redesign, new analytics family or broader
feature expansion without a reviewed spec. Running work remains deferred except
for no-regression checks and bug fixes on existing behavior. See
[PRODUCT.md](PRODUCT.md) and [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

## Release versioning policy (15 December 2026)

OpenHybrid remains in **pre-1.0 development** on the initial public semantic
baseline **`0.9.0`** until this approved roadmap is completed. PATCH covers bug
fixes and minor refinements; MINOR covers new features, significant redesigns
and substantial improvements. Every production PWA or Android update increments
the public version; Settings → App & support shows both the running public
version and the internal build identifier. **`v1.0.0` is reserved** for the
first complete, stable public GitHub release only after the roadmap,
comprehensive functional/visual/accessibility/performance/security
verification, physical Android testing, data integrity/backup/restore/upgrade
verification, final documentation/release notes and explicit owner release
authorisation. See [`docs/versioning.md`](docs/versioning.md) and
[`docs/RELEASES.md`](docs/RELEASES.md).

## Complete / integrated (selected milestones)

| Milestone | Evidence / source |
| --- | --- |
| Settings/Profile rebuild, Home and Progress architecture, logging/data/Plans foundations | Roadmap v2 H0–H5 and delivered-foundations sections. Existing UI, registry, one range, one plan page/routine library and app-wide contracts are the baseline, not pending redesigns. |
| Exercise library EX1/EX3 and detail EX2; hosted root, new icons/security allowlist | PR #458 `cd264ed`; detailed library contracts in §24–25. |
| CI browser sharding / aggregate gate | PR #459 `6c0a9d7`; same complete inventory across three reports. |
| EX4 navigation closeout and repository hygiene | PR #460 `56d74ca`; real navigation/tap audit and tested cleanup. |
| UX0/UX1 synthetic athlete + active workout | PRs #461 `39c73b5` and #462 `05bae31`; one current exercise, load decision, set ergonomics. |
| UX2 Today first and one-tap strength start | PR #463 `24fe240`; full browser gate. |
| Studio across the app and full Today workout disclosure | PR #465 `4dbef0e`; owner approved direction; full-list disclosure. |
| PWA install launch/canonical redirect | PR #466 `9a197a4`; owner confirmed installed PWA works; legacy/manifest URLs online/offline tested. |
| UX3 Studio saved receipt + remove old form animation | PR #467 `e125ed8`; merged after full GitHub gates; real finish/History and enlarged-text tests; 284 old assets retired. See §26.7 and [HANDOFF.md](HANDOFF.md) for release evidence. |
| Studio design handoff and UX4 implementation | Design review merged as `332f51c` (PR #471); UX4 merged as `c9129d9` (PR #472), deployed to production and release-verified (versionCode 1530, same signing certificate, packaged assets match the merged staged root). |
| G5 closed-app rest alerts | Merged as `2908479` (PR #476), automated-verified and release-built as versionCode 1534 with the same signing certificate; production serves the merged root. **Physical Android delivery verification is outstanding** (owner/device, deferred after merge). The later slices are recorded below. |
| PL9 plan editor identity | Merged as `87b9167` (PR #477), release-built as versionCode 1536; production serves the merged root. |
| IM3 recorded set effort | Merged as `d63c680` (PR #479), release-built as versionCode 1537; production serves the merged root. |
| IM2 muscle volume | Merged as `4a9b187` (PR #480), release-built as versionCode 1538; period ranks, lazy diagram and current-week guide are delivered. The original Studio sequence is complete. |
| TI1 next-session target | Merged as `49f53f9` (PR #484) from approved head `f835824`, release-built as versionCode 1541 with the unchanged signing certificate; production serves cache `openhybrid-v122-ha65a1a060d79`. Training intelligence specs and visual references are in the [gallery](docs/screenshots/training-intelligence-2026-12-06/README.md). |

## In progress / immediate queue

1. **Agent workflow and handoff — merged in PR #469 (`a18260f`).** The
   product, design, architecture and acceptance documents guide review.
   OpenCode implements approved, bounded specs and Codex reviews cross-cutting changes.
2. **Release confidence / known-risk check — resolved and deployed.** The
   installed legacy launch and the mixed-release window were fixed in PR #468
   (`4886f8b`): versioned modules now come from their own cache. Verified by
   40/40 repeated launches, 8/8 update lifecycles, the full preflight and a
   production smoke that hydrated 5/5 offline legacy launches with a matching
   `sw.js` digest. Remaining release confidence rests on the device gate below.
3. **Real Android hardware gate (human/device, outstanding).** Existing
   [device checklist set](docs/IMPROVEMENT_ROADMAP.md#real-device-gate), native
   Back/keyboard, export/restore/mirror, offline cold launch/relaunch, GPS,
   permission denial, Health Connect, reminders/cancellation. Record model/OS,
   exact build and pass/fail. Desktop/CI isn't a device result. Prioritise this
   before any release; no simulated success.
4. **Studio implementation sequence — complete.** UX4 `c9129d9`, G5
   `2908479`, PL9 `87b9167`, IM3 `d63c680` and IM2 `4a9b187` are merged,
   deployed and release-built. G5 physical Android delivery remains the one
   owner/device gate. The Studio specs and visual references are linked in
   [canonical §26.9](docs/IMPROVEMENT_ROADMAP.md#269-studio-athlete-review--proposed-slices).
5. **Training intelligence — TI1 delivered; TI2–TI5 proposed.**
   The approved order remains **TI1 → TI2 → TI3 → TI4 → TI5**. The design
   handoff merged as `864b088` (PR #482) and TI1 as `49f53f9` (PR #484),
   release-built as versionCode 1541. TI2 requires explicit owner authorization
   before implementation. See the
   [canonical sequence](docs/IMPROVEMENT_ROADMAP.md#training-intelligence-design-and-handoff)
   and [TI1 evidence](docs/screenshots/ti1-next-target/README.md).

6. **V7 Home and Train — implemented, open for review (not merged).** On
   `codex/v7-home-train` from the approved V7 design baseline, Home and Train
   share the decision-first session sheet and week panel, exact Start/Resume/
   Review identity, Standard/Compact Home previews, inline dated week detail,
   desktop split, simplified Recovery/Coaching grouping and validated
   `settings.ui.home.previewDensity` persistence/backup. The final review pass
   corrected 200% Customize Home reflow, the empty Recovery group on a rest day
   without readiness, and duplicate week-end rest copy; local verification and
   all 70 browser checks passed. Production renders:
   [V7 implementation gallery](docs/screenshots/v7-home-train/implementation/README.md).
   Owner exact-head approval is still required; no merge, signed build, tag or
   release.

7. **V3 Settings directory — implemented, open for review (not merged).** On
   `opencode/v3-settings-redesign` from `main` at `3061273c`, Settings now has
   the approved six-category Studio directory, one local search with
   module-aware leaf/setting results, one Athlete → Profile entry, a quiet
   `Your data` panel and shared leaf/Profile visual polish. Existing leaf
   routes, aliases, store keys/defaults and side-effect owners are unchanged;
   deferred structural items are recorded in the
   [V3 visual specification](docs/design/cycle-3/settings-v3-visual-spec.md).
   Local `npm run verify` and the full 70-check preflight passed. Owner
   approval of the exact head is required; no merge, signed build, tag or
   release. Before/after evidence:
   [V3 Settings gallery](docs/screenshots/v3-settings/README.md).

8. **Workout Logging and Calculation Accuracy — mandatory v1.0.0 milestone, design PROPOSED (15 December 2026).** A consolidated requirement ledger (WLC-01–WLC-14), defect audit, canonical load/bodyweight calculation model, catalogue audit, migration/regression matrix, production before evidence and proposed Studio mockups are recorded in [`docs/design/workout-logging-calculation/README.md`](docs/design/workout-logging-calculation/README.md) and canonical [§27](docs/IMPROVEMENT_ROADMAP.md#27-workout-logging-and-calculation-accuracy--mandatory-v100-milestone). It covers the owner's full recent logger feedback: unilateral/dumbbell calculations, independent conventions, compact paired/optional independent sides, Bulgarian Split Squat alignment, inline RIR/RPE and settings, swipe Delete with Undo, set-number discoverability, set options/rest review, exercise preferences, bodyweight exercises without mandatory 0 kg weight, historical/PR/volume accuracy and future portability compatibility. Design only; no implementation PR, merge, version bump or production asset change yet. Awaiting owner approval of the specification/layout and bounded 10-PR sequence before implementation.

## Blocked / decision required

- Workout Logging and Calculation Accuracy: specification/layout/sequence
  recorded as PROPOSED (mandatory v1.0.0); owner approval is required before the
  first implementation PR. No requirement is waived or deferred.
- Movement demos: old two-frame photos are intentionally removed. Written
  technique/safety remains. A replacement needs a rights-cleared source and
  owner-approved motion/design, coverage and offline size; do not implement on
  visual similarity or use openGym artwork. A source/license evaluation is not
  permission to ship media.
- Play Store/public beta and platform expansion: paused until product confidence,
  device evidence and explicit owner release decision. Background rest delivery
  is implemented in [G5](docs/design/g5-closed-app-rest-alerts.md); its
  [physical Android matrix](docs/design/g5-android-device-matrix.md) is still
  not run and remains the device gate.
- Cloudflare analytics-beacon CSP console noise was observed previously; it is
  host configuration, not an app requirement. If still present, decide with the
  owner to disable injection at the dashboard; never relax strict `script-src`
  or add telemetry to remove an error.

## Future opportunities (not authorized implementation)

The detailed capability and H-phase matrices remain in the canonical ledger;
these are deliberately parked or queued, not promised or active simultaneously:

| Theme | Examples / why deferred |
| --- | --- |
| Strength review/analytics | Section 17.4 and H5 follow-ups: only extend one existing model/surface when the evidence and action are clear. Block Review and gated Deload already exist; do not build a second version. |
| Running H6 | Structured intervals/zones, efficiency and plan adherence only after owner resumes running scope. Live/manual/GPS, best efforts and estimates already exist. |
| Hybrid intelligence H7 | Evidence-based scheduling/load goals and replanning; one readiness/load owner, labelled estimates, never medical/injury claims or automatic plan changes. |
| Native H8 | Ongoing workout controls, widgets and other platform ideas require separate device/security review. For background rest alerts, use the G5 item in the Studio sequence above. |
| External fitness audit | [External fitness application audit](docs/research/external-fitness-app-audit/README.md) recommendations are recorded as deferred future opportunities in [canonical §18.6](docs/IMPROVEMENT_ROADMAP.md); **none is authorised**, and the current approved V7 sequence is unchanged. The PWA mixed-release risk is a prerequisite for any future P1 update-gate implementation. |
| Training Plan Portability and External AI Interoperability | **Deferred high priority after V7** ([canonical §18.7](docs/IMPROVEMENT_ROADMAP.md)): expands audit P2 into individual programme and routine JSON import/export, versioned public schemas, downloadable examples and AI prompts, transparent preview/validation, duplicate detection, complete supported round-trip preservation, v1 compatibility and separation from full backups. File-based only — no accounts, cloud or runtime AI. **Not authorised.** |
| Non-goals | Accounts, cloud sync, ads/social/paywall, remote AI, iOS, watch app, major framework change — require explicit product decision first. |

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
