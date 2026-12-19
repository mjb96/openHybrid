# Requirements reconciliation — current truth vs historical claims

*Baseline `d58d3463` (`0.21.0`), reviewed 19 December 2026. Method: read the
current code/tests and run the merged product, compare with the top-level and
design ledgers, then correct the active status lines in the owning documents.
Historical session-log entries and archived evidence are preserved, not
rewritten; where a historical entry was accurate for a draft PR it remains as
history and is superseded by the current delivery view.*

## Contradictions found and reconciled

| Document / claim found | Actual current truth at `d58d3463` | Action taken |
| --- | --- | --- |
| `docs/IMPROVEMENT_ROADMAP.md` current view: "`0.21.0` … draft-PR candidate (not merged)" | PR `#543` squash-merged as `d58d3463`; production verified; 461/461 assets, 44/44 production checks, security run `50440036180` green. | Replaced the top current view with merged/production status and review links; preserved draft candidate entries in the session log as history (archived where older than ten). |
| Same doc: "Mandatory Sex selection … not merged" | Merged in `#522` (`4c810f4c`) as `0.9.0`; schema v19; enforced in onboarding, launch prompt, imports, validation and all `0.21.0` journeys (`onboarding` visual audit). | Corrected active status; kept historical delivery entry. |
| `ROADMAP.md`: V7 Home and Train "open for review (not merged)" and V3 Settings "open for review (not merged)" | V7 merged in PR `#518` (`3061273c`), later fixes `#537`/`#539`; V3 merged in PR `#521` (`a51e5be7`). Both present and exercised in this review. | Rewrote ROADMAP active queue to current delivery state; historical delivery details remain in canonical ledger. |
| `docs/IMPROVEMENT_ROADMAP.md` "V3 delivery — awaiting owner exact-head approval and merge" | Merged `#521` (`a51e5be7`), production verified at the time. | Added a pre-merge-record note / corrected current delivery view; left dated evidence text where it records the branch state at the time. |
| WLC milestone block says "Status is PROPOSED — design only"; WLC ledger table shows WLC-05/WLC-10 "REVIEW", WLC-06/07 "REVIEW", WLC-01 "IN PROGRESS" | `0.21.0` includes WLC core `#529` (schema v20), alignment `#527`, swipe/discoverability `#528`, bodyweight `#535`, inline effort `#536` and C4 `#530`; WLC-02/03/08/09/12/13 remain partial/outstanding. | Added current delivery summary in roadmap; updated WLC ledger status column and marked old review-candidate sections superseded. No requirement was marked DONE without evidence. |
| `docs/design/share-studio.md` status "`0.14.0` review candidate"; default design "Summary, Story, Dark, … Summary detail up to 5 exercises" | Share Studio merged `#531` as `0.14.0` (`53f6d2c2`). Shipped defaults are **Summary + Portrait (1080×1350) + Dark + all content, All exercises**, and reopening restores stored template/aspect (`surface-audit.json`). Owner confirmed 19 Dec 2026 that shipped defaults are retained; M2 reconciles `docs/design/share-studio.md` only (no runtime/prefs change). | Marked spec reconciled to merged status; recorded drift as `V1-SHARE-DEFAULT-DRIFT`, then closed it by owner decision and doc reconciliation (historical evidence retained). |
| `docs/design/personalised-training-intelligence/README.md`: "ready for … merge … target 0.19.0" | Merged `#540` as `9cb72183`, release `0.19.0`, production verified at the time. | Updated status header to merged `0.19.0`; historical review detail kept. |
| `docs/design/adaptive-strength-coaching/README.md`: follow-on "merge/deployment remain pending" | Follow-on PTI merged `#540` as `0.19.0`; adaptive `0.18.0` merged `#538` (`2662ec82`), and original 0.18 ledger line "recovery hook not yet wired" is superseded by PTI wiring. | Updated follow-on status wording and pointed to PTI ledger; preserved original 0.18 evidence. |
| `docs/versioning.md`: "released baseline is `0.20.0`; Activity History candidate targets `0.21.0`" | `0.21.0` is merged and live in production. | Updated to released baseline `0.21.0`; no candidate pending. |
| `docs/design/v0.21-activity-history/README.md` "Release state: draft PR only … no merge, deploy…" | Merged `d58d3463`, production verified, no tag/APK/AAB/release created, device/real-FIT gates still NOT RUN. | Added release-state section with exact merge/production evidence; branch-gate evidence retained as historical proof. |
| `ROADMAP.md` and §18.6/§18.7 say portability "after V7" / V7 priority pending | V7 is long merged; portability remains **deferred and unauthorised**. | Clarified V7 prerequisite is complete but owner authorisation is still required; portability review is [PORTABILITY.md](PORTABILITY.md). |
| Prior external audit (`docs/research/external-fitness-app-audit/SOURCES.md`) listed an iOS FitNotes app; official `fitnotesapp.com` says "only available on Android" | Official FitNotes site (accessed 2026-12-19) explicitly says Android-only; an unrelated/similar App Store listing should not be attributed without verification. | Competitive review uses the official Android-only statement and flags iOS FitNotes 2 listings as out of scope/unverified. |
| `docs/IMPROVEMENT_ROADMAP.md` session log held 20 entries instead of the required last ten | Requirement: keep last ten session-log entries and archive older entries verbatim. | Added the two review/delivery entries and moved the 12 oldest entries verbatim to `docs/ROADMAP_ARCHIVE.md` (same `docs/` relative-link base). |
| `docs/ROADMAP.md` "delivery overview as of 2026-12-07" stale milestone table | Product is at `0.21.0` with Studio/Progress/Adaptive/PTI/WLC/FIT milestones delivered. | Rewrote orientation around current delivery + review; kept historical detail in canonical ledger. |

## Requirements that are genuinely partial or outstanding

These are **not** contradictions; they are open requirements that earlier
status prose could obscure.

| Requirement | Current truth | Evidence / gap |
| --- | --- | --- |
| WLC-02 independent conventions + per-exercise preferences | Canonical model/metadata exists (`js/workout/set-conventions.js`, `js/exercises/*`, schema v20 + loadMode/basis fields in routines/sets) but full editable convention UI across the logger is not complete; legacy basis labels remain Each/Both/Per side in places. | `docs/design/workout-logging-calculation/README.md` D13 + WLC table; source grep; no independent-convention browser check on current main. |
| WLC-03 compact paired unilateral + optional independent L/R sides | Data fields/validation for `sides.left/right` exist in schema/import-validate; no production side-expansion UI in the set table. | WLC ledger; `js/state/import-validate.js` contains `cleanSide` but no UI owner on main. |
| WLC-08 set-options review/rest audit/duplicate/insert/tempo | Current set-options sheet retains core options; comprehensive regroup, duplicate/insert above-below, optional tempo and explicit rest precedence fix are outstanding. | WLC ledger; visual `set-options-390-dark/light` shows current sheet. |
| WLC-09 exercise-specific settings + full catalogue preference UI | Catalogue metadata/bodyweight distinctions delivered via WLC-10; full user-editable convention/load-class settings per exercise remains incomplete. | WLC ledger; no owner test for convention UI. |
| WLC-11/12 accurate consumers + explicit correction flow | Canonical calculator is adopted by major volume/PR/e1RM/analytics consumers and legacy snapshots are frozen; explicit per-record/per-exercise correction preview+Undo UI is outstanding; some consumers still depend on conventions that are not user-editable yet. | WLC ledger; `js/workout/set-conventions.js`; no correction flow UI observed. |
| WLC-13 portability completeness | JSON backup/merge preserves WLC fields/sides/calc/prefs. CSV export still lacks loadMode/implements/rep-convention/side/sides data; CSV import parses `side` but ignores it and does not restore SetBasis/SetNote convention; training context exports loadMode/basis strings but not sides/convention enum/calc snapshot; programme JSON preserves RIR targets/progression style but not full structured conventions/sides. | Source inspection documented in [PORTABILITY.md](PORTABILITY.md); `js/portability/csv-export.js`, `import-workout-csv.js`, `training-context.js`, `programs/program-json.js`. |
| §18.7 Training Plan Portability / external AI interoperability | Programme JSON v1 export/import, GPT Markdown export and OpenGym plan import exist. Individual routine JSON, public versioned JSON Schemas, examples/prompts, preview/adjustment report, duplicate fingerprint, full round-trip and explicit backup separation are outstanding and deferred. | [PORTABILITY.md](PORTABILITY.md); `docs/IMPROVEMENT_ROADMAP.md` §18.7. |
| Garmin wearable milestone | Draft PR `#534` is unmerged, stale (base `0.14.0`, version `0.15.0`, 12 conflicts), automated/simulator/JVM evidence only; hardware Scenarios A–F NOT RUN; Connect IQ Store submission and SDK/AGPL decisions open. | [GARMIN_READINESS.md](GARMIN_READINESS.md); read-only `gh pr view 534` and `git merge-tree`. |
| Physical Android / G5 / APK1 / real-device gates | Automated JVM/browser/emulator evidence exists; physical device checklist remains NOT RUN. | `docs/IMPROVEMENT_ROADMAP.md` real-device gate; `HANDOFF.md`. |
| Real Garmin FIT validation | `0.21.0` FIT engine tested on synthetic binary fixtures; privacy-safe local `fit:diagnose` exists; no genuine Garmin FIT committed or validated by this review. | `evidence/phase1-production-verification.json`; v0.21 ledger. |

## Duplicated / obsolete / superseded items

- **v0.20 replacement anatomy:** superseded by the owner-directed `0.21.0`
  restoration of the exact pre-`#541` Apache-2.0 Body Muscles heatmap. The old
  v0.20 anatomy ledger entry remains historical evidence, not a current design
  requirement.
- **v0.2.0 readiness checklist:** historical only (per `AGENTS.md`); do not
  create `v0.2.0` or reuse its checklist as a current plan.
- **WLC proposed sequence with target versions** (`0.10.1`, `0.11.0` …
  `0.20.0`) is superseded by the actual merged sequence (`0.10.1`, `0.13.0`
  C4, `0.14.0` Share Studio, `0.15.0` WLC-10, `0.17.0` WLC-05, `0.18.0`
  Adaptive, `0.19.0` PTI, `0.20.0` Progress, `0.21.0` Activity/FIT). Future
  slices must take the next appropriate semver, not an old proposal target.
- **Garmin PR `#534` version/build/precache/docs/AGENTS counts** are stale by
  six releases (`0.15.0` → `0.21.0`, 402 intents/old inventory era → 411
  intents/76 browser checks, old schema v20 normalizers). They are not current
  facts; see [GARMIN_READINESS.md](GARMIN_READINESS.md).
- **Earlier stale roadmap status blocks** for V7/V3/WLC/C4/Share Studio/PTI in
  the canonical ledger are retained only where they are dated pre-merge records
  inside the session log; top-level status now points to the truth.
- **No new parallel tracker:** this review package is a dated snapshot and
  recommendation set. `docs/IMPROVEMENT_ROADMAP.md` and `HANDOFF.md` remain the
  active delivery owners; `docs/design/v1-readiness/` does not own runtime
  requirements.

## Owner decisions surfaced by reconciliation

1. **Share Studio default:** keep the shipped Summary + Portrait + All
   exercises default and update the spec, or change runtime to Story + Summary
   detail (requires design/owner approval; default change is user-visible).
2. **Backup self-restore policy:** how complete exports should handle very
   large FIT stream sets (streaming import, split archives, optional stream
   exclusion, or a verified raised/streamed limit) — see
   [FINDINGS.md](FINDINGS.md) `V1-BACKUP-RESTORE`.
3. **Garmin scope:** whether the wearable milestone is in `v1.0.0` scope; if
   yes it needs a rebased PR, hardware evidence, SDK licence/AGPL review and
   distribution decision before merge.
4. **Portability sequencing:** whether WLC-13/§18.7 richness is a `v1.0.0`
   requirement or remains after the stable release.
5. **Risk-threshold behaviour:** approve a minimum-history guard for
   acute:chronic escalation (and readiness wording) for first training weeks.
