# openHybrid Product Improvement Roadmap

> Product and engineering source of truth. **Last reconciled: 2026-12-19.**
>
> **Roadmap v2 adopted 24 November 2026.** The current delivery view below is
> the active queue. The experience programme (§13 onward) remains the gated
> capability backlog and records delivered Settings, Home, Logging and
> Progress work. Strength first; running expansion is deferred.
>
> Restructured on **22 November 2026** into a **gated capability backlog**: the
> experience programme keeps its rules and its bar, and capability work is
> sequenced underneath them. Each phase must pass the experience gates before
> the next starts.
>
> History lives in `docs/ROADMAP_ARCHIVE.md`. It is evidence, not a tracker.

## Current delivery view — 19 December 2026

**Activity History & Garmin FIT Import (`0.21.0`, MINOR) is implemented on `opencode/v0.21-activity-history` as a draft-PR candidate (not merged).** Built from merged `main` `ff0ae4fe` after PR #541/#542, the slice restores the exact pre-#541 Apache-2.0 Body Muscles heatmap (owner-reviewed restoration; v0.20 replacement retired and frozen in the refinement pass), adds first-class per-workout renaming across Home/Train/cockpit/Finish/recap/History/Progress/search/Shares/routines/backups, and delivers comprehensive local FIT import with canonical classification, compact summaries, IndexedDB v4 sensor streams, deterministic identity, duplicate/reimport/attach/enrich/detach without double counting, and adaptive editorial timestamped activity detail/charts/share cards with private defaults. Schema v21 is additive (names/recordings/type overrides) and envelope v4 carries bounded streams with restore/merge/cleanup safety. **Owner-review refinement pass (19 December 2026):** editorial activity detail hierarchy (compact nav header; title/date/classification/device; Share + contextual overflow menu; sport-prioritised flat 2×2 primary metrics; large interactive HR chart **239/239 px visible** in the 390 initial viewport; HR zones; visual aerobic/anaerobic TE scales; intervals/laps; collapsible additional statistics; recording information; attached F45 keeps logged strength row/workout with conditioning sensor hierarchy); dense chart series drop persistent point markers for clean lines/subtle areas with one focused inspection marker, metric-specific colours, real gap breaks and peak-preserving downsampling (sparse Progress charts unchanged); realistic synthetic interval HR fixtures (repeated peaks/recoveries/dropouts) replace the staircase functional fixture; non-destructive reimport reconciliation preserves richer fields/channels/samples/laps/route and titles/notes/classification/links/logged evidence, defaults conflicts/alternate exports to skip and offers explicit destructive Replace, reports rollback failures honestly, excludes sample/lap/set counts from identity and detects alternate exports as potential matches; editor and FIT preview share canonical classification reconciliation (run↔functional/run→motocross/cycling→motorised/attached strength) with no stale run projections; local-only privacy-safe `npm run fit:diagnose -- <file.fit> [--json]` reports real-FIT coverage (messages/metrics/samples/charts/zones/TE/pauses/render losses) without printing paths, titles, serials or coordinates. Synthetic fixtures remain distinct from genuine Garmin hardware acceptance. Local evidence: `npm run verify` passed typecheck, version/build-id `b3d1883c87f06`/precache `openhybrid-v122-hfc8945468dd6`/guards/smoke and the full Node suite; full local `npm run preflight` passed **76/76 required browser checks** in **963.0 s** (concurrency 3; 4 timeout retries passed on retry); Android `testDebugUnitTest lintDebug assembleDebug` succeeded (merged `versionName=0.21.0`, local debug only); 50 main gallery captures + 2 exported share PNGs + 10 untouched heatmap captures and 38-capture before/after redesign sets (identical realistic fixtures, 0 overflow, chart visibility 0–27/203 → 239/239 px) inspected across Light/dark/320/390/412/200%, charts and actual share images. Physical Android/real-Garmin acceptance remains **NOT RUN**; draft [PR #543](https://github.com/mjb96/openHybrid/pull/543) is open (refinement implementation head `b4698c5c` passed exact-head Required verification run `50437126906`, Security scanning run `50437126869`, CodeQL and Workers preview; this docs/evidence follow-up is the branch head and its exact-head CI is authoritative) and no merge/deploy/tag/release has occurred. [Ledger](design/v0.21-activity-history/README.md) · [FIT matrix](design/v0.21-activity-history/fit-support-matrix.md) · [Migration](design/v0.21-activity-history/migration-and-backup.md) · [Gallery](screenshots/v0.21-activity-history/README.md).

**Progress & Analytics 2.0 (`0.20.0`) is merged and production-verified.** [PR #541](https://github.com/mjb96/openHybrid/pull/541) squash-merged as `e9a1a5a9176c132d7c27e2179d82d7e475735914` from owner-approved exact head `41e73573f1267c251acb86d00c9a6d41b00aa362`; the merged tree matches the approved head. Production `https://openhybrid.app` serves all **450** staged files byte-for-byte with cache `openhybrid-v122-hcaa439e7840f`, version `0.20.0` and build id `bef33ba6394bd`; a production Chromium smoke verified the active worker, all 433 required precache entries, Settings metadata, previous-cache replacement and offline reload/navigation with zero page errors. Exact-head Required verification [50385532091](https://github.com/mjb96/openHybrid/actions/runs/50385532091) and Security scanning [50385531992](https://github.com/mjb96/openHybrid/actions/runs/50385531992) passed (Web static verification, Browser checks 1/3–3/3, Android verification, CodeQL and required aggregate); post-merge Security scanning [50396213834](https://github.com/mjb96/openHybrid/actions/runs/50396213834) and the Cloudflare Workers production build succeeded. Physical Android remains **NOT RUN**; slice 5 external portability remains deferred; no tag, signed APK publication or formal release. [Ledger](design/progress-analytics-2/README.md) · [Gallery](screenshots/progress-analytics-2/README.md).

**V2 Studio shell and exact return is delivered.** [PR #515](https://github.com/mjb96/openHybrid/pull/515)
merged as `ca44ffb6` from approved head `8e96dd4b`. The desktop Studio rail,
mobile dock and exact contextual return are production-verified. The
[real-app comparison](screenshots/v2-shell/README.md) and [Flash handoff](design/cycle-3/flash-next-ui.md)
carry forward the V7, V3 and V8 implementation assignments. The V7 design is
on `main` via [PR #517](https://github.com/mjb96/openHybrid/pull/517).
[Implementation PR #518](https://github.com/mjb96/openHybrid/pull/518) awaits
separate exact-head approval. The [session log](#23-session-log) links the
corrections and staged runtime captures. Physical Android and owner-installed
PWA acceptance remain open. V5a and V15 retain their existing dependencies. V3 Settings directory is delivered on main via [PR #521](https://github.com/mjb96/openHybrid/pull/521) (`a51e5be7`). Mandatory Sex selection is implemented on `opencode/mandatory-sex-selection` from `a51e5be7` for owner review (not merged).

**Mandatory v1.0.0 milestone — Workout Logging and Calculation Accuracy
(implementation started 15 December 2026).** [§27](#27-workout-logging-and-calculation-accuracy--mandatory-v100-milestone)
and its [consolidated design/tracker](design/workout-logging-calculation/README.md)
capture every recent owner logger requirement: unilateral/dumbbell load math,
independent loading conventions, compact paired/optional independent sides,
BSS alignment, inline RIR/RPE and logging settings, swipe-delete + Undo,
set-number discoverability, set-options review, exercise preferences,
bodyweight exercises without mandatory weight entry across the catalogue,
accurate progression/volume/PRs/history, and portability compatibility. Status
is **PROPOSED — design only** pending owner approval of the proposed
layout/schema/PR sequence; no implementation PR or merge is authorised by the
design package.

**Direction changed 3 December 2026: experience-first.** Feature expansion pauses
while the active strength workout is brought to the standard of the best
dedicated gym trackers. UX0/UX1/UX2 are integrated. Following owner selection
of Studio, its visual language now applies across Home, Train, Progress, Plans,
Settings and the existing workout flow. UX3 extends that language to the saved
workout receipt and its progression signals. New slices require owner approval.

EX1/EX3 and EX2 are integrated on `main` (EX2: PR #458, `cd264ed`).
Changes continue through focused PRs; no commit is pushed directly to the
default branch.

The production PWA is now hosted at `https://openhybrid.app/` on Cloudflare
Workers. `www` redirects to the root domain. Both production and PR previews
use `scripts/stage-web-root.mjs` rather than serving the repository itself.
The private GitHub repository uses a Semgrep security gate with no telemetry;
CodeQL remains the public-repository check. PRs report only new findings and
the scheduled scan reports the full baseline.

| Order | Work | Status |
| --- | --- | --- |
| 0 | Combine the local WIP with EX1/EX3 and run the combined verification gates | Complete — combined branch verified locally |
| 1 | EX2: per-exercise detail with best, last performed and a route to Progress | Complete — pushed detail from the library; `npm run verify` and `npm run browser:verify` green |
| 1a | Finish EX2 review and production branding: browser icons, staged offline assets, preview configuration and date-safe photo preparation | Complete — PR #458 merged; production icons, service worker and allowlist verified |
| 1b | Reduce web verification time without losing coverage | Complete — PR #459 merged (`6c0a9d7`): 18m 46s → 7m 30s in the measured run; 6m 34s on the final green head |
| 2 | EX4: close the library count/paging/escaping ratchets | PR #460 merged (`56d74ca`) — picker, library and detail are required checks |
| 2a | N1–N7: close navigation coverage gaps and fix confirmed tap/Back defects | PR #460 merged — 47/47 live screens, 348 actual taps, zero classified defects/unreachable/unclickable controls in the measured audit |
| 2b | Repository and documentation hygiene: dead code, stale routes, duplicate helpers, obsolete docs and unsupported claims | PR #460 merged — static and all 67 required browser checks green |
| 3 | Run the Android/device check | Human/device gate — not run |
| 4 | UX0: deterministic synthetic training history for repeatable browser work | Complete locally — `scripts/lib/synthetic-athlete.mjs` + `tests/synthetic_athlete.test.js`; progression, PRs, bodyweight and hybrid days are asserted |
| 5 | UX1: active strength workout experience | PR #461 integrated (`39c73b5`); corrective pass merged in PR #462 (`05bae31`). Android device pass remains outstanding. |
| 6 | UX2: Home decision and one-tap start | PR #463 merged (`24fe240`); all 67 required browser checks green; see §26.4. |
| 7 | Studio: shared visual system and full-workout disclosure | PR #465 merged (`4dbef0e`); production verified; owner approved the direction. |
| 7a | Installed PWA launch | PR #466 merged (`9a197a4`); owner confirmed the installed PWA works. |
| 8 | UX3: Studio finish and progression | PR #467 merged (`e125ed8`) — both full GitHub browser aggregates, static, Android, private Semgrep and Cloudflare preview green; see §26.7. |
| 9 | Movement demos | Retired the former 284 photos and two-frame animation in UX3; written technique remains. Choose a rights-cleared motion source before adding new media. |
| 10 | Sustainable agent workflow (Codex lead, OpenCode implementer) | Documentation consolidation on `codex/agent-handoff`; root `AGENTS.md` routes to the current product, Studio, architecture, roadmap, handoff and acceptance contracts. No application redesign. |
| 11 | R-PWA-FIX-1: reliable installed launch without mixed releases | PR #468 merged (`4886f8b`), production verified — repeated launch guard 40/40, update lifecycle 8/8, full preflight green. |
| 12 | INF1: verification reliability — attempt-scoped shard evidence, installed-PWA upgrade, leaked Chromium cleanup, measured timeouts | PR #488 merged as `0ee735b` (approved head `f971c6d`, merged tree matches); 3,457 tests, 67/67 preflight in 444.1 s with no retries. Duplicate push+PR verification and the local-preflight policy move to INF2. |
| 13 | INF2: CI and agent-workflow optimisation — one exact-head PR run, superseded-run cancellation, fail-closed docs-only, permanent nine-step workflow | PR [#489](https://github.com/mjb96/openHybrid/pull/489) merged as `39ddb13` (approved head `2b3be9f`, merged tree matches); one exact-head run 7 jobs / 6 m 04 s. The separate #490 installed-upgrade harness fix merged as `6ea5273`. |
| 14 | INF3: milestone Android releases — tag/manual builds, semantic versionName, GitHub Releases with checksums/notes/source, APK+AAB identity/signature checks, pre-release and main/tag build-only modes, publication lock, no duplicate overwrite | PR [#491](https://github.com/mjb96/openHybrid/pull/491) merged as `e6a8d492` (approved head `01df934`, merged tree matches); no automatic signed build on the merge; `v0.2.0` not published. |


**Hygiene gate:** inventory candidates before removing anything; prove each has
no live caller, lazy import, precache, Android bridge, compatibility/migration,
or test-fixture dependency. Preserve historical decisions in the archive and
keep the entry docs aligned with their source owners. Remove only in focused
batches with `npm run verify` and the relevant real-browser checks; no feature
redesign, broad dependency upgrade, or speculative deletion in this pass.


### Cycle 3 accepted direction · 8 December 2026

The owner accepted the expanded design in principle at [draft PR #499](https://github.com/mjb96/openHybrid/pull/499), approved direction head `3fe4540d1d29668cadb8a062262971bea9a56a92`. Retain Home, Train, Progress and Plans, Studio decision surfaces and desktop rail, six-category Settings and a dedicated Data centre. C1–C9 and C12–C16 are core. C11 complete transfer feasibility and recoverable restore are prioritised conditional work; C10 remains optional. The [decision register](design/cycle-3/README.md) records the full closeout.

1. **First standalone safety slice.** [V0 Preserve photos during JSON Replace](design/cycle-3/replace-photo-safety.md). Cover normal Replace and the previous-copy restore, preserve matching local metadata/JPEG bytes and stage route writes without deleting the shared database. Proceed only after separate implementation approval.
2. **Then deliver the [ordered phases](design/cycle-3/implementation.md).** Correct record identity and observations, lay Studio and shell foundations, ship Settings/Data and the daily workout journeys, then Plans, evidence and secondary experiences. Flesh out the [assigned visual specifications](design/cycle-3/visual-spec-assignments.md) before routine creation, superset editing and peripheral leaves. Prove legacy-worker migration and guarded activation before shipping explicit restart. Validate C11 bounds and recovery on supported devices before claiming complete transfer.
3. **Accept on observable evidence.** Exact-head green verification supplements real before/after renders, accessibility, adversarial data/lifecycle outcomes and owner hardware acceptance. Every implementation slice and merge require separate owner approval. Physical APK1/G5 remain NOT RUN and v0.2.0 remains a separate unpublished milestone. [Handoff](../HANDOFF.md)

### V0 delivery — JSON Replace photo preservation · 8 December 2026

[V0](design/cycle-3/replace-photo-safety.md) merged as `74b49fc` (PR [#500](https://github.com/mjb96/openHybrid/pull/500)) from approved head `7470cdb`; the merged tree `370e59ae235d4ab3198e9153ac5a50a7d8312c1a` matches the approved tree.

- Both Replace and previous-copy restore keep validated local photo metadata and exact JPEG bytes. Imported JSON metadata is not adopted on Replace. JSON never carries photo images; the separate photo ZIP remains the image-transfer path.
- Destructive GPS scope requires a supported envelope, the required payload fields, an explicit complete-route-read marker, a matching count and zero repaired/reserved records. Historical or incomplete exports preserve local routes. Verified route replacement is one route-store transaction; raw legacy fallback coverage is synthesized or rejected, and migration bookkeeping is preserved.
- A pre-confirmation state revision and active-GPS check stop stale Replace before mutation. Weak legacy-run attribution is blocked when it could reach preserved routes; exact session-linked routes retain exact behavior. The real Android mirror result is inspected and partial/unconfirmed outcomes are reported.
- Evidence: `npm run verify` 3,606 Node tests; `npm run preflight` 67/67 browser checks in 497.8 s (one unrelated timeout retry); exact-head CI `48046388377` and security `48046388670` green; [before/after gallery](screenshots/v0-photo-preservation/README.md). Production serves `sw.js` cache `openhybrid-v122-h533a2c8955a2` and matching affected modules. Post-merge security `48047966044` passed. No signed build, tag or release.
- Residual: physical Android restore/reload and mirror witness **NOT RUN**; G5/APK1 hardware **NOT RUN**. A verified route transaction that fails after the state commit leaves prior routes and reports the partial outcome; cross-tab route writes and force-stop recovery remain V5a. Next slice: [V4a Backup truth](design/cycle-3/implementation.md).

### V4a delivery — Backup truth · 8 December 2026

[V4a](design/cycle-3/trust.md#backup-transfer-import-and-reset-flows) merged as `b967e66` (PR [#501](https://github.com/mjb96/openHybrid/pull/501)) from approved head `645d304`; the merged tree `43c7f18ce791917beb867d90e96ff215af9bf37c` matches the approved tree. The same PR carried the separate V0 documentation closeout; no V0 code changed.

- Data leads with **Create backup**. The Backup group names the JSON scope (training, settings and GPS routes), states that photo images are not inside it, and names the separate photo ZIP path. Reset copy requires JSON for training/settings/routes and the ZIP for images, and states that both are removed from the device. The storage row is labelled **App state text** and no longer implies a combined size for routes/photos.
- **Last export activity** replaces “last manual backup”. A confirmed save and a started browser download are recorded; Cancel and failure leave the timestamp untouched. The current adapter is shown before Save with “confirms the save” vs “only confirms it started” wording.
- Automatic folder status comes from the native `getStatus` result: configured folder, last successful write, previous write failure, not configured, unavailable bridge, and **status unknown** after a timeout/malformed/native exception. A `status:error` response without `configured` is never reported as an unconfigured folder; the native message is preserved, the copy states the setting was not changed, and the folder picker is not invited. Android-only action rows are omitted in browsers. Denied folder selection reports its own outcome.
- No schema, archive-format, Data-centre redesign or V5a recovery change.
- Evidence: `npm run verify` 3,613 Node tests; focused `backup-import`, `settings-components`, `settings-scroll`, `settings-interaction` and `settings-nav` browser checks green; exact-head Required verification [48058561756](https://github.com/mjb96/openHybrid/actions/runs/48058561756) and security [48058561814](https://github.com/mjb96/openHybrid/actions/runs/48058561814) green; post-merge security [48131660948](https://github.com/mjb96/openHybrid/actions/runs/48131660948) green. Production serves `sw.js` cache `openhybrid-v122-hee122150f168`; the affected modules and worker match `b967e66`. Staged root 409 files. Gallery: [V4a backup truth](screenshots/v4a-backup-truth/README.md). No signed build, tag or release.
- Residual: persistent verified-save vs download history would need a separate storage decision; the single activity timestamp remains. Physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. Next slice: C1 performed-set identity under the accepted [Cycle 3 capability contract](design/cycle-3/capabilities.md#c1--protect-performed-sets-during-swaps-and-fills).

### C1 delivery — Performed-set identity · 9 December 2026

[C1](design/cycle-3/capabilities.md#c1--protect-performed-sets-during-swaps-and-fills) merged as `c7d16d4` (PR [#502](https://github.com/mjb96/openHybrid/pull/502)) from approved head `b81cfc7`; the merged tree `e69f5c500077b5b645e65a2b6ec78a1b8829c445` matches the approved tree.

- A completed set (including a warm-up) refuses substitution. The same picker becomes **Add alternative**, which adds fresh blank rows beside the untouched performed exercise; the original exercise keeps its exact name, sets, load, reps and effort.
- An unstarted swap keeps position, set count and compatible drafts, but clears the old load, equipment/basis context, role stamps, effort, failure/drop markers and incompatible shapes. A swapped-in carry receives distance fields and no rep target.
- The picker is bound to the exact week/day/session/activation and source-set fingerprint; every confirmation revalidates and a changed workout stops with a reopen message. A stale tick falls back to an alternative.
- `origin:'swap'`, `replaces` and `plannedSets` prevent reload/activation from re-seeding the old blueprint lift or discarding the replacement’s rows; programme edits preserve explicit session substitutions.
- `Use previous values` uses the strict `validateSetEntry` owner, fills blank compatible fields only, never rewrites completed/special rows, and converts formatted holds through `parseDuration` to finite canonical seconds. A failed write keeps the unsaved draft and reports it.
- Typed custom exercises are validated before mutation, registered in memory only, and committed with the day in one write; refusal or failure restores both snapshots. No schema migration, archive-format change or metric-owner change.
- Evidence: `npm run verify` 3,646 Node tests; focused `c1-performed-identity`, `tap-audit`, `touch-target`, `exercise-picker`, `modal-accessibility`, `workout-history`, `ux-active-workout`, `active-program-edit`, `set-row` and `finish-review` browser checks; exact-head Required verification [48168899928](https://github.com/mjb96/openHybrid/actions/runs/48168899928), security [48168899904](https://github.com/mjb96/openHybrid/actions/runs/48168899904) and post-merge security [48170537421](https://github.com/mjb96/openHybrid/actions/runs/48170537421) green. Production serves `sw.js` cache `openhybrid-v122-hc3338b50f46d`; affected modules and worker match `c7d16d4`; staged root 410 files with `previous-values.js`. Gallery: [C1 performed identity](screenshots/c1-performed-identity/README.md). No signed build, tag or release.
- Residual: physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. Next slice: C2 observation before measurement.

### C2 delivery — Observation before measurement · 9 December 2026

[C2](design/cycle-3/capabilities.md) merged as `66c5cea` (PR [#503](https://github.com/mjb96/openHybrid/pull/503)) from approved head `bb1fd27`; the merged tree `d5eea75cc962c06f1adc143d12b07ad57dca57b3` matches the approved tree. The implementation is `7e89e14`; review corrections are `d683813`; the documentation closeout head is `bb1fd27`.

- A new weigh-in date starts blank; an existing date opens its own value and **Save changes**. Last recorded and Goal are read-only context, **Use last value** is explicit, and invalid/future dates never become today. Storage remains canonical kilograms; failed saves keep the draft.
- Wellness omissions and explicit zero are distinct through `js/metrics/wellness.js`: unanswered fields are absent, an explicit 0 h sleep carries `sleepObserved: true`, and at least one real observation is required. Readers, export/import and merge preserve the marker; legacy unmarked `sleep: 0` stays missing. Failed saves restore the prior record and keep the form draft.
- No schema version bump, metric-owner change, C6, V5a or Recovery redesign.
- Evidence: `npm run verify` 3,658 Node tests; focused `c2-observation`, `bodyweight`, `weight-unit`, `progress-hub`, `recovery-performance`, `recovery-metric` and `touch-target`; exact-head Required verification `48197467589`, security `48197467443`, CodeQL 0 alerts and post-merge security `48229731717` green. Production serves `sw.js` cache `openhybrid-v122-h657cfb5642af`; staged root 411 files with `js/metrics/wellness.js`. Gallery: [C2 observation](screenshots/c2-observation/README.md). No signed build, tag or release.
- Residual: physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. Next slice: V1 Studio primitives.

### V1 delivery — Studio primitives · 10 December 2026

[V1](design/cycle-3/implementation.md) merged as `d10af3a` (PR [#504](https://github.com/mjb96/openHybrid/pull/504)) from approved head `f21604d4ebf8f6bcb7e8208c4b759ef794ed43ed`; the merged tree `78dae969fee486c63cd9a55de7c502847cec1d84` matches the approved tree. The owner approved the exact head after visual review.

- One action treatment: `.btn-action-block` is sentence case 650, `--radius-md`, 48 px minimum and uses `--action-fill`/`--action-ink`; `.btn-blue` follows it. Filled green/amber/danger actions use `--text-inverse`, fixing white-on-bright-status text measured at 1.9–2.8:1 in Studio dark.
- Keyboard focus on shared controls, inputs, disclosures and actions is 2 px solid `--focus-ring`; the Light `accent-pressed` override and legacy indigo/translucent-orange focus rules are removed.
- Settings status explanations use `--warning-text`/`--danger-text` at full opacity while only the unavailable control dims. Row/select/header rules use `--divider`; segmented labels are 12 px with `--accent-text` selection; the History title joins the shared 2 rem top-level heading rule.
- No schema, dependency, typeface, route, navigation or storage change. The Settings contract now asserts action/status/focus geometry and AA across Light, Midnight, Slate, Forest and Ember.
- Evidence: `npm run verify` passed 3,658 Node tests; `npm run preflight` passed **69/69** browser checks in 523.4 s (one timeout retry); `contrast-audit` all five modes 0 P0/P1/P2; `touch-target` 2,063 controls with one documented floor; `core-ergonomics` AA/44 px/200%; Settings components contract green. Gallery: [V1 Studio primitives](screenshots/v1-studio-foundations/README.md).
- Closeout: exact-head Required verification [48236132307](https://github.com/mjb96/openHybrid/actions/runs/48236132307) passed (all browser shards, Android, static, CodeQL 0 alerts, Workers preview); post-merge security [48385174779](https://github.com/mjb96/openHybrid/actions/runs/48385174779) passed. Production serves `sw.js` cache `openhybrid-v122-hee764d035e90`; key CSS/JS/index bytes match `d10af3a`; staged root 411 files.
- Residual: physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**; the pre-existing History top-bar mid-word wrap at 320/200% remains owned by V11. No signed build, tag or release. Next: V9a Progress reflow.

### V9a delivery — Progress reflow · 10 December 2026

[V9a](design/cycle-3/implementation.md) merged as `0b31c3c` (PR [#505](https://github.com/mjb96/openHybrid/pull/505)) from approved head `0e53afc6ce32e581c007453fade6a55bdbef39b9`; the merged tree `bc93075e6db9402a34475d749799039c3adc6523` matches the approved tree. The initial implementation is `fea5455`; the Linux-font correction is `0e53afc`; the V1 delivery closeout is `76305f0`.

- Baseline at 320/200% with the synthetic athlete: **6 px** whole-document overflow, **22 px** hub overflow, exercise names squeezed to 17–33 px of 169–319 px content, one PR badge outside the viewport, and **15 px** Review overflow with a non-focusable exact table.
- The fix contains `.sr-only` labels inside the scoped chart rails, keeps the PR badge outside the truncating name, reflows the exercise row at `14em`, hides the decorative sparkline only on phone-width one-line rows, wraps the band unit, reduces the single-word title to 1.8rem and stacks Reviews at 200%, scopes the 12-week rail, reflows Review stats to one column, and makes the exact table a keyboard-scrollable region with a focus ring.
- No metric model, navigation, schema, storage or dependency change. This **closes the TI3 7 px whole-page 320/200% finding**.
- Evidence: `npm run verify` 3,658 Node tests; exact-head Required verification [48401506266](https://github.com/mjb96/openHybrid/actions/runs/48401506266) green (all browser shards, Android, static, CodeQL 0 alerts, Workers preview); final-tree `npm run preflight` **69/69** in 698.9 s (three timeout retries, all passed on retry); `progress-hub-browser-check` asserts document/body/hub 0, names unclipped, PR badges inside the viewport, stacks `auto`, Review/Block Review 0, scoped 12-week rail, one-column stats and keyboard table at 320/200%; `touch-target` 2,063 controls with one documented floor; `core-ergonomics` AA/44 px/200%; `contrast-audit` all five modes 0 P0/P1/P2. Gallery: [V9a Progress reflow](screenshots/v9a-progress-reflow/README.md).
- Closeout: post-merge security `48409290046` passed; production serves `sw.js` cache `openhybrid-v122-h1c4af308d8c9` and matching affected bytes; staged root 411 files.
- Residual: physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**; the History top-bar wrap remains V11. No signed build, tag or release.

### W1 delivery — Wellness check-in completion · 10 December 2026

[W1](screenshots/w1-wellness-checkin/README.md) merged as `b5be142` (PR [#507](https://github.com/mjb96/openHybrid/pull/507)) from approved head `f1a17ab29bde1f42dd34bcc2dc6f3df18f627d6a`; the merged tree `0f2cae24a72bfcfab2bd403cccd6616aa37045ff` matches the approved tree. The initial implementation is `90f304b`; the test-only correction is `cf27391`; the Light-mode cascade correction is `f1a17ab`.

- A completed check-in now opens a compact saved card with a check mark, **Check-in saved for today**, date/observation count, one row per observed field and a 44 px **Edit check-in** action. The full form no longer stays open.
- Edit shows Save changes/Cancel and an inline status for editing, unsaved, saving and failed states. Save is disabled/`aria-busy` while in flight, so a double click creates one record; a failed save keeps the exact draft and re-enables Save.
- Home shows `✓ Done today` for any observation, including sleep-only, and a rest-day **Review wellness check-in** action. The completed state survives reload and offline reload. C2 validation, missing-versus-zero and recovery calculations are unchanged.
- Measured: section 420 → 204 px at 390, 737 → 523 px at 320/200, 649 → 497 px at 390/200; all captured modes zero horizontal overflow; Edit 44 px.
- Evidence: `npm run verify` 3,658 Node tests; focused `c2-observation`, `home-today`, `recovery-performance`, `recovery-metric`, `touch-target`, `core-ergonomics`, `contrast-audit` and theme guard. The Light-mode legacy analytics paragraph rule is overridden only for W1: actual contrast 7.68:1 saved confirmation, 5.98:1 date/neutral status/hint, 8.31:1 invalid/failure. Gallery: [W1 wellness completion](screenshots/w1-wellness-checkin/README.md). Exact-head CI is authoritative.
- Usability walkthrough candidates: Recovery Stats hero says “Primed” with “Limited signal” confidence; Sleep trend copy ignores a self-reported check-in; weigh-in save closes without confirmation; History top-bar wrap remains V11. None require architecture. W2 implements the first three; the History wrap stays V11.
- Closeout: exact-head Required verification [48422717639](https://github.com/mjb96/openHybrid/actions/runs/48422717639) passed; post-merge security [48426331490](https://github.com/mjb96/openHybrid/actions/runs/48426331490) passed; production serves `sw.js` cache `openhybrid-v122-h54f26eda3d4d` and matching affected bytes; staged root 411 files.
- Residual: physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**. No signed build, tag or release.

### W2 delivery — Everyday feedback and recovery clarity · 10 December 2026

[W2](screenshots/w2-feedback-clarity/README.md) merged as `dc331ad` (PR [#508](https://github.com/mjb96/openHybrid/pull/508)) from approved head `a4de1189579d0ce4fc63baf01c542e992dc3473b`; the merged tree `d5c6184f66ec2605511ed18b3c4065ab7f488d5f` matches the approved tree. The initial implementation is `32a0f98`; the walkthrough record is `6efd975`; the Light-mode cascade correction is `a4de118`.

- **W2a readiness confidence:** the Recovery Stats hero reads the shared `readiness.status` and `readiness.confidence` instead of the nervous-system label. A one-signal read now says **Limited signal** with “one signal is not enough for a firm verdict”; it cannot say **Primed** while the ring says limited. Tone is neutral for low/moderate confidence. No scoring or threshold change.
- **W2b sleep clarity:** the panel is labelled **Self-reported sleep · 28 days**. Zero readings say no self-reported sleep yet; one reading shows its value and states “a data point, not a trend”; two or more render the chart. Every state names Health Connect as the separate device-sleep source. A saved check-in no longer triggers “Log sleep data to see trends.”
- **W2c weigh-in feedback:** a successful new or edited weigh-in shows **Weight logged** / **Weight updated** with the recorded value, unit and date, after persistence succeeds. Failures retain the existing error and show no success. C2 validation, date identity and rollback are unchanged.
- Measured: hero 397.8 → 413.5 px at 390 (the new explanation adds 15.7 px); one-reading sleep 112 → 156.8 px at 390; every captured state reports zero horizontal overflow, including 320/200%.
- Evidence: `npm run verify` 3,658 Node tests; focused `c2-observation` (one-signal hero, zero/one/three sleep states, source distinction, new/edited/imperial weigh-in success, failed-save no-success), `home-today`, `progress-hub`, `recovery-performance`, `recovery-metric`, `touch-target`, `core-ergonomics`, `contrast-audit` (all five modes 0 P0/P1/P2). The Light-mode legacy paragraph rule is overridden only for W2: computed hero copy 5.98:1, sleep state heading 15.48:1, sleep explanation/source note 5.98:1. Gallery: [W2 feedback clarity](screenshots/w2-feedback-clarity/README.md). Exact-head CI is authoritative.
- Closeout: exact-head Required verification [48439205866](https://github.com/mjb96/openHybrid/actions/runs/48439205866) passed; post-merge security [48442250327](https://github.com/mjb96/openHybrid/actions/runs/48442250327) passed; production serves `sw.js` cache `openhybrid-v122-h1cbd455abf47` and matching affected bytes; staged root 411 files.
- Residual: physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**; History top-bar wrap remains V11. No signed build, tag or release.
- Active-workout walkthrough candidates (W3 authorised): the toast starts with hidden false text “Session Saved ✓” in an assertive live region; Rest complete keeps a dead **Pause** control; Rest complete forces the progress fill to 100% while the clock says 0:00. The finish review itself passed the walkthrough.

### W3 delivery — Rest timer and workout polish · 10 December 2026

[W3](screenshots/w3-rest-timer/README.md) merged as `85525d5` (PR [#509](https://github.com/mjb96/openHybrid/pull/509)) from approved head `00bac9ef4c3a53632f2d0ba77201ac545c779177`; the merged tree `71581822afdf47fbb7bc9ff9f6f8dc029c080031` matches the approved tree. The initial implementation is `72f407a`; the test-settle correction is `9f6c52d`; the completed-rest/load-meaning correction is `00bac9e`.

- **Toast truth:** `#sysToast` starts empty instead of shipping hidden “Session Saved ✓” text in an assertive live region. Actual events still write the same alert.
- **Completion state:** at 0:00 the Pause control becomes **✓ / Dismiss rest timer** via the existing `dismiss-rest` action; Skip is hidden; the progress fill is **0%** for remaining time. Adding ±15 seconds after completion actually restarts the countdown and restores Pause; reducing the revived timer to zero returns to the truthful completed state and clears the persisted/native end.
- **Next-set context:** the dock shows **Next: exercise · set · existing target** from the row `refreshNextSetState` already marks. It refreshes after ticks/un-ticks, edits, suggested/previous fills and reload; blank rows omit the target, timed work shows time, carries show distance, warm-ups keep W labels, and the final set reads **Final set — finish when ready**. The load line reuses row load mode/basis: bodyweight and assisted omit effective body mass, banded names the band load, dumbbell each/per-side/total is explicit, and ambiguous modes omit the load. No second prescription calculation, schema or timer/Android contract change.
- Measured: dock 69 → 87 px at 390; 200% next line wraps with zero overflow and 115 px reserved clearance; completion fill 0% with Dismiss/Skip hidden.
- Evidence: `npm run verify` 3,671 Node tests; new `rest_context` unit tests (bodyweight/assisted/banded, each/per-side/total, ambiguous omission); `rest_alert_bridge` (completed rest cancels native, +15 schedules a fresh end); focused `rest-timer` (active/paused/completed/skipped, paused adjustment, actual elapsed time after +15, manual zero, edits/transitions, reload, group rest, final set, 320/390/412, 200%), `c2-observation` (empty initial toast), `finish-review`, `ux-active-workout`, `set-row`, `workout-history`, `touch-target`, `core-ergonomics`, `contrast-audit` and theme guard. The first exact-head CI run hit a one-off `set-row` effort-tap race during the sheet transition; the rerun passed, and the check now waits for the sheet to settle. Gallery: [W3 rest timer](screenshots/w3-rest-timer/README.md). Exact-head CI is authoritative.
- Closeout: exact-head Required verification [48454750440](https://github.com/mjb96/openHybrid/actions/runs/48454750440) passed; post-merge security [48457051130](https://github.com/mjb96/openHybrid/actions/runs/48457051130) passed; production serves `sw.js` cache `openhybrid-v122-h533d4687cf99` and matching affected bytes; staged root 412 files with `js/workout/rest-context.js`.
- Residual: the Home rest pill remains the compact timer/return control; physical Android folder/export, restore/reload, mirror witness, G5 and APK1 remain **NOT RUN**; History top-bar wrap remains V11. No signed build, tag or release.

### W4a delivery — Workout interaction corrections · 11 December 2026

[W4a](screenshots/w4a-workout-interaction/README.md) merged as `9581b067`
(PR [#510](https://github.com/mjb96/openHybrid/pull/510)) from approved head
`a096ad224370d010f7d4a6f7e8ef18cf5fcd838e`; the merged tree
`14d061f4dad54135cf981407abf21b82f6b7307e` matches. Initial `05f9858`; tap
follow-up `d2e4b12`; ownership corrections `f87635b`/`273a8954`/`a096ad2`.

- A rest now belongs to its `workoutSessionKey`, not its weekday. Switching to
  a genuinely different day/session/week/activation dismisses the dock, clears
  next-set/persisted/native rest, and preserves the original workout’s logged
  sets and in-progress state. Tabs, picker cancel and reopening the same
  workout preserve it; a confirmed same-weekday/new-week advance clears it.
  Restored keyed rests show no next context before reconciliation; legacy
  snapshots have unknown ownership, suppress ambiguous context, preserve a
  same-session reload/selection and dismiss on a genuinely different explicit
  change. Quick Activity and Today Summary use the reconciled day path.
- Set-removal Undo uses the shared Studio bar with measured rest clearance,
  44 px Undo, exact set restore and the 6 s window; it re-measures on
  `rest-dock:change`, window resize and visual-viewport resize. Active, paused,
  completed and 320/200% states are covered.
- Evidence: `npm run verify` 3,674 Node tests; focused `rest-timer` (tabs,
  cancel, same/different workout, confirmed same-weekday/new-week advance,
  direct selected-day change, restored keyed/legacy ownership, Quick Activity
  and Today Summary day paths, preserved sets, Undo placement in all rest
  states, live dock/viewport re-measurement, 320/200%), `set-row`,
  `c2-observation`, `ux-active-workout`, `finish-review`, `touch-target`,
  `core-ergonomics`, `contrast-audit`, theme guard and `npm run verify`.
  Gallery: [W4a workout interaction](screenshots/w4a-workout-interaction/README.md).
- Closeout: exact-head Required verification [48630042900](https://github.com/mjb96/openHybrid/actions/runs/48630042900)
  passed; post-merge security [48631995796](https://github.com/mjb96/openHybrid/actions/runs/48631995796)
  passed; production serves `sw.js` cache `openhybrid-v122-h1cad35a89ba6` and
  matching affected bytes; staged root 412 files.
- Residual: physical Android folder/export, restore/reload, mirror witness, G5
  and APK1 remain **NOT RUN**; History top-bar wrap remains V11. No signed build,
  tag or release.

### W4b delivery — Input and Settings polish · 11 December 2026

[W4b](screenshots/w4b-input-settings/README.md) merged as
`305b1bee5c201a901c1f7a38776e1113a5be6c54` (PR
[#511](https://github.com/mjb96/openHybrid/pull/511)) from approved head
`f03e282663ca5a84e3e8c5170b6032d06fdc1f96`; the merged tree
`190a24528e44bed1fd04238470d3c16ba95749b0` matches.

- Exercise picker at 320/200%: filters stack, names wrap, footer/custom-add stay
  in the sheet, star/info stay 44×44; search/filter/selection/detail behavior
  and the Add Exercise/Swap/Alternative entry points remain covered.
- Threshold pace displays/accepts `/km` or `/mi`, stores canonical seconds/km,
  converts 8:03/mi to 300 s/km and 5:00/km, refuses invalid input without
  overwriting, and has no drift across repeated unit switches.
- Rest presets use `is-selected` + `aria-pressed`, select only exact matches,
  leave custom values unselected, and restore Standard after reset/reload.
- Evidence: `npm run verify` 3,678 Node tests; `exercise-picker`, `settings-nav`,
  `c1-performed-identity`, `active-program-edit`, `finish-review`,
  `touch-target`, `core-ergonomics`, `contrast-audit` (0 P0/P1/P2 in all modes)
  and theme guard. Pace-unit contrast 5.98:1 Light / 7.21:1 dark. Gallery:
  [W4b input and settings](screenshots/w4b-input-settings/README.md).
- Closeout: exact-head Required verification [48636160842](https://github.com/mjb96/openHybrid/actions/runs/48636160842)
  passed; post-merge security [48649138662](https://github.com/mjb96/openHybrid/actions/runs/48649138662)
  passed; production serves `sw.js` cache `openhybrid-v122-h05a49f9795b3` and
  matching affected bytes; staged root 412 files.
- Residual: physical Android folder/export, restore/reload, mirror witness, G5
  and APK1 remain **NOT RUN**; History top-bar wrap remains V11. No signed build,
  tag or release.

### V3 delivery — Settings directory · 15 December 2026

[V3](design/cycle-3/settings-architecture.md) implemented on
`opencode/v3-settings-redesign` from `main` at
`3061273caf85c958b68430651c80bd0d4b5ab98a`; **awaiting owner exact-head
approval and merge**. Specification:
[V3 visual specification](design/cycle-3/settings-v3-visual-spec.md);
evidence gallery: [V3 Settings](screenshots/v3-settings/README.md).

- The Settings root is the approved six-category Studio directory — Athlete,
  Training, Personalisation, Notifications & integrations, Data & storage and
  App & support — with a named Back with editorial title, one local search, live
  summaries and one quiet Your data panel using `describeLastBackup`.
- Category presentation routes (`#/settings/athlete`, `training`,
  `personalisation`, `notifications`, `data-storage`, `app-support`) are
  declared in `js/navigation/destinations.js`; each lists its leaves and owns
  Back from its leaves. Existing 13 leaf routes/IDs, aliases, store paths/
  defaults, contextual origins and side-effect owners are unchanged. Athlete
  owns the single Profile entry; Profile Back returns to Athlete; the old
  landing profile card is retired (Profile photo stays editable in Profile).
- One search (`js/settings/search.js`) finds leaves and visible registered
  settings, shows category paths, opens profile-field results on Profile,
  scores one field/word at a time (`thm` → Theme; `backup` → Data & backup,
  not Equipment), hides module-disabled entries and restores query, focus and
  scroll on Back.
- Shared Studio visual pass across landing, categories, Profile and leaves:
  aligned 680 px desktop column, 64 px rows, 36 px icon tiles, 42×24 switches,
  quieter sentence-case group labels, 14 px labels, 13 px values/footnotes,
  stacked nav summaries, tracked segmented controls, compact steppers, 48 px
  inputs/time fields, 2 px focus rings and Light/Studio dark plus alternate
  palette parity. Timer alerts carries the `Rest alerts` group label; palette
  option reads `Studio dark`. No new setting, schema, dependency, permission or
  storage owner.
- Deferred as separate decisions: V6 Profile parity/Goals, Running leaf,
  week-start/rest-alert moves, V5b Data centre, V15a App updates, V14
  Offline/Help/Privacy, Android permission diagnostics, display density/date
  format preferences and storage-quota UI rollback.
- Evidence: `npm run verify` passed; full `npm run preflight` passed 70/70
  browser checks in 852.6 s (three timeout retries, all passed on retry); `contrast-audit`
  all five modes 0 P0/P1/P2; Settings components/navigation/scroll/
  interaction/contextual, Progress hub, equipment, module toggles, hybrid
  dashboard, import, V2 shell, safe-area, touch-target and core-ergonomics
  passed; `tap-map --surface=settings` 21/21 origins 0 defects; optional full
  crawl 54/54 origins with only the pre-existing Progress exercise Back row.
  Exact-head Required verification is recorded on the PR. No signed build, tag
  or release.

### Usability sprint W1–W4b — completed 11 December 2026

W1–W4b are **completed** and merged: W1 `b5be142`, W2 `dc331ad`, W3 `85525d5`,
W4a `9581b067`, W4b `305b1bee`. The final code baseline is `305b1bee`; the
documentation closeout follows on main. No W5, further usability audit or
additional implementation is authorised in this sprint. Cycle 3 may resume from
the final baseline. All physical Android / G5 / APK1 gates remain **NOT RUN**;
no signed build, tag or release.

### Training intelligence design and handoff

The owner accepted the direction and sequence in principle on 7 December 2026
and approved TI1's scope, thresholds and implementation on the same date. The
design package merged as `864b088` (PR #482); TI1 merged as `49f53f9` (PR
#484) from approved head `f835824`; TI2 merged as `6e648d6` (PR #486) from
approved head `42d0bfd`; TI3 merged as `0ce4d1e` (PR #493) from approved head
`a161533`; TI4 merged as `a8c0933` (PR #494) from approved head `11ffdc7`;
TI5 merged as `49b8947` (PR #495) from approved head `97e9b94`. Cycle 2
implementation is complete; APK1 and REL1 are delivered, and build-only APK
1554 is distributed for physical testing. The
[design review](design/training-intelligence-review.md) records
the principles, [owner decisions](design/training-intelligence-review.md#product-owner-decisions)
and visual evidence. Delivery status is recorded here only for substantiated
work.

| Order | Implementation slice | Status |
| --- | --- | --- |
| TI1 | [Explain the next-session target](design/ti1-explain-next-session-target.md) | **DELIVERED** `49f53f9`; release 1.0.1541; production verified. |
| TI2 | [One coaching action from recent training](design/ti2-one-coaching-action.md) | **DELIVERED** `6e648d6`; release 1.0.1543; production verified. |
| TI3 | [Programme block review](design/ti3-programme-block-review.md) | **DELIVERED** `0ce4d1e`; production verified. Its 7px whole-page 320/200% overflow was **closed by V9a** `0b31c3c` (document/body/hub 0; PR #505). |
| TI4 | [Review a lighter week](design/ti4-review-lighter-week.md) | **DELIVERED** `a8c0933`; production verified. No signed build/tag. |
| TI5 | [Bodyweight alongside strength](design/ti5-bodyweight-strength-context.md) | **DELIVERED** `49b8947`; production verified. No signed build/tag. |
| APK1 | Android navigation inset closeout (owner report; [v0.2.0 checklist](design/v0.2.0-release-readiness.md)) | **DELIVERED** `952c398`; production verified. No signed build/tag. |
| REL1 | Release artifact verification correction (build-tools 37 signer output) | **DELIVERED** `c6e6756`; build-only APK 1554 distributed for physical testing. No tag/release. |

TI1 evidence: the scoped decision owner in `js/engine.js` requires an explicit
finished lifecycle, the complete matching row count, uniform weighted load and
basis, the same activation/programme/planned weekday and the same stamped rep
ceiling. A return beyond 21 local days suppresses the increase. Double, Linear
and Rep-first retain their own miss rules; repeated misses and validated
failure/RIR evidence hold; equipment must offer a real plate rung. Train and the
saved receipt call the same evaluation; the receipt projects only the next
verified slot and cuts evidence off at the described workout. The evidence
matrix is in [tests/progression_evidence.test.js](tests/progression_evidence.test.js)
(38 focused cases) with the extended finish/active-workout Chromium checks and
the [before/after visual gallery](screenshots/ti1-next-target/README.md).
No schema, dependency, network, permission or programme write is part of TI1.
Residual risk: history has no per-set equipment-profile identity, so the active
plate inventory is used; unsupported or changed barbell evidence suppresses the
increase rather than falling back to a generic rule.

Post-merge evidence: release run `47721436144` passed with signed versionCode
1541 / versionName 1.0.1541; the APK/AAB retain certificate SHA-256
`170ad09e2aa5f5c62416239b0e7279ccf4daecf77102c57177b5a0a3fb8a7af0`. Production
returns 200 and serves `sw.js` cache `openhybrid-v122-ha65a1a060d79` with the
merged module and CSS hashes. Local `npm run verify` passed 3,425 tests and
`npm run preflight` passed 67/67 checks in 583.0 s (two automatic timeout
retries); exact-head required run `47719530980`, CodeQL run `47719530912` and
push run `47719527098` passed. G5 physical-device verification and the deferred
CI artifact debt remain unchanged.

TI2 evidence: `js/home/strength-insight.js` is the pure selector for the
approved priority order (planned deload → return >21 days → missed sessions →
repeated effort → repeated rep misses). Home and the live Week slot share exact
copy and one existing route; historical weeks remain observational, safety
warnings keep their owner, and one-offs/imported work are excluded. Focused
coverage is in `tests/home_strength_insight.test.js`,
`tests/weekly_review.test.js`, `tests/intensity_mix.test.js`,
`tests/progress_share_card.test.js` and `tests/weekly_review_view.test.js`; the
extended real-browser checks are `scripts/home-today-browser-check.mjs` and
`scripts/progress-hub-browser-check.mjs`. The rendered matrix is in
[screenshots/ti2-one-coaching-action](screenshots/ti2-one-coaching-action/README.md).
Local `npm run preflight` passed 67/67 browser checks in 792.6 s at concurrency 3;
four unrelated checks timed out once under load and passed on retry, and all four
were rerun green individually. No schema, dependency, network, permission or
programme write is part of TI2.

Post-merge evidence: the merged tree matches approved head `42d0bfd`; release run
[47737824342](https://github.com/mjb96/openHybrid/actions/runs/47737824342)
passed with signed versionCode 1543 / versionName 1.0.1543 and the unchanged
certificate SHA-256 `170ad09e2aa5f5c62416239b0e7279ccf4daecf77102c57177b5a0a3fb8a7af0`.
Production returns 200 and serves `sw.js` cache `openhybrid-v122-h0cf441c453a5`
with matching `index.html`, `js/home/strength-insight.js`, `css/styles.css`,
`js/analytics/views/view-weekly-review.js`, `js/analytics/share-card.js` and
`js/app.js` hashes. Security run
[47737824329](https://github.com/mjb96/openHybrid/actions/runs/47737824329)
passed.

The owner accepted the Home placement deviation: the card keeps its established
place after Today and the quick actions, and the earlier "before Quick actions"
wording is superseded in the specification.

### Real-device gate

**Owner:** athlete/device tester. The browser suite verifies the shared app;
no desktop run is evidence of a real Android sensor, permission or OS alarm.
Use a synthetic athlete or a backed-up test profile and the following existing
checklists before release:

- [Accessibility and system Back](android-accessibility-device-checklist.md)
  and [logging ergonomics](android-ergonomics-device-checklist.md).
- [Program editor and plan flows](android-program-editor-checklist.md).
- [Export, restore and file-provider behaviour](android-export-device-checklist.md).
- [GPS, backgrounding and permission denial](android-gps-device-checklist.md).
- [Health Connect permission and data handling](android-health-connect-device-checklist.md).

Also exercise offline cold start, force-stop/relaunch with logged history,
state-mirror recovery and reminder delivery/cancellation. Record Android
version, phone model, build/commit and pass/fail per item. The closed-app rest
alert remains an explicit implementation backlog item, not a passed check.

## 1. Product objective

Make openHybrid feel like the most natural way to combine strength and running:

- obvious without being simplistic;
- fast during training;
- calm and useful outside training;
- trustworthy when interpreting progress;
- adaptable without exposing unnecessary complexity.

The active goal is still **not Play Store release**. The next milestone is an app
whose setup and settings feel designed, whose Home answers "what should I do
today?" without a scroll, whose logging is fast in the gym, and whose Progress
explains whether strength training is working. Strength first; running is
deferred and must not regress. Release work remains parked while the product is
improved.

openHybrid should answer three questions exceptionally well:

1. **What should I do today?**
2. **How do I log it with minimal friction?**
3. **Is my training working, and what should I do next?**

Everything on a primary screen must help answer one of those questions.

### How the two goals relate

Coherence and capability are not rivals; they are ordered. Coherence is the
**gate** and capability is the **work**. A phase is not "done" because the
feature exists — it is done when the feature is as easy to use as the surfaces
that already exist. This ordering is what stops a parity push from turning the
app back into a list of features.

## 2. State at 22 November 2026 (snapshot)

### What is strong

- The core training model is unusually capable: planned and one-off strength
  sessions, running, program activations, real calendar attribution, exercise
  history, bodyweight loading, swaps, supersets, timers, GPS, Health Connect,
  backups, and import/restore guards.
- The app has meaningful analytics rather than decorative charts: strength,
  running, recovery, load, readiness, exact workout evidence, and honest
  partial-week comparisons.
- The visual identity is established and distinctive.
- Data safety and automated verification are strong foundations.
- The program and exercise catalogues are deep enough for product work to focus
  on discovery and clarity rather than more content.

### Shipped shape

The Home → Train → History → Progress → Plans surface overhaul and the Logger
upgrade have landed:

- **Home** is one week surface: the pinned Today decision, then an optional
  seven-day rail, a collapsible fresh-day card, inline completed-day recaps with the
  muscle heat map, bodyweight, one coach insight and quick actions.
- **Train** is a session preview (week rail, today's prescriptions, one
  Start/Resume), not a second Home.
- **History** is a full destination: Calendar | List, search, provenance, a
  source filter, a calendar day sheet, exact detail, lossless editing
  (add/remove exercise and set), delete/undo, Repeat workout and Share workout.
- **Progress** leads with the Pulse band (the selected week, streak and run/walk
  split), then the bands — Balance, Muscles, Main exercises, Endurance, Body,
  Fasting, Reviews — with body measurements (14 tape sites, entered body
  fat and per-site trends) and Measures (dated weight/tape/body-fat/photo
  entries) behind Body. Calendar-week attribution is used throughout; the
  Training Report covers 30 days or 12 months; the exercise drilldown has a real
  shape-aware trend, all-time bests and PR baseline.
- **Logger** supports reps, timed holds and loaded carries; failure, per-set
  rest/note, plate lines, load basis, effort, per-exercise shape/load/basis
  defaults, warm-up rest, a rest timer that survives reload/backgrounding, a
  `+ Drop` shortcut that seeds a lighter typed row, and a Last time / Next time
  recap.
- **Plans** keeps the active plan first — its Start/Resume is the only primary,
  with quiet create/import/manage utilities, one "Search plans" field shared
  by Discover and My Plans, and a three-up fit-tagged recommendation row — it
  recommends from athlete fit, and has an Overview | Structure | Plan detail
  with week-stepped targets.

### Baseline before the capability programme (22 Nov)

The pre-programme baseline was recorded on 22 November. Several items in it
have since shipped — plate maths, per-set RPE, routine categories and filters,
the year recap, and the body-composition record — so they are history, not
current gaps.

### Gaps at 24 November (superseded)

Each gap below was closed by the phase named beside it; this block is the
pre-H1 baseline, not outstanding work.

The gaps that drove the H phases:

- **Settings and Profile** *(closed — §14)*. Settings works, but it is a list of controls rather
  than a designed information architecture: no profile card, no declarative
  registry, no search, and athlete-fit inputs are not owned in one place.
- **Home** *(closed — §15)*. The Today card does not preview the planned lifts with target and
  last-time numbers, and a planned day cannot be moved without editing the plan.
- **Progress** *(closed — §16)*. A trailing "More detail" footer holds destinations cut off from
  the question they answer, and the week/month/year recaps are reachable under
  several names. Band details do not yet own their extra charts.
- **Strength analytics** *(closed — §16, §17)*. No stall detection, volume-vs-target per muscle,
  long-range e1RM trend, rep-range/intensity mix, PR timeline, muscle frequency
  or relative strength; "is this working?" is easier for a week than a year.
- **Workout logging** *(closed — §17)*. No reps-per-side model, no log-a-past-session flow, no
  closed-app rest alert, no favourite exercises, and progression targets do not
  explain themselves.
- **Foundation.** Large modules, CSS specificity and incomplete technique
  metadata still make changes riskier than they should be.
- **Native surfaces.** L14 (live activity) and S10 (widgets) are parked in H8.
- **Running.** Deferred while the owner is not running; existing behaviour must
  not regress.

### Product diagnosis

openHybrid does not need a broad redesign or a new visual identity. It needs
**progressive disclosure, clearer hierarchy, fewer competing actions, and
stronger continuity between planning, training, and review** — and then it needs
to finish the non-social jobs it currently stops short of.

## 3. Product direction

These are the working decisions for the improvement programme. They can change
when usability evidence contradicts them.

### Four primary destinations

1. **Home** — today, immediate coaching, and this-week orientation.
2. **Train** — planned session, quick start, active session, and recent
   activities.
3. **Progress** — strength, running, consistency, and recovery.
4. **Plans** — current plan, recommendations, programme discovery, and builder.

History is a first-class record destination reached from Home, Train and
Progress. Its detail reads **title → date → summary → the two tabs → quiet
actions**: Repeat/Share/Edit are one-tap 44px text controls under the date, the
`•••` menu keeps Save as routine and Delete, and the body map folds under LIFTS
so the work is visible first. A strength-only hybrid record never claims the
run it did not do (`strengthSessionTitle`). Profile and Settings open from the
Home header gear (`#/settings`); the avatar is no longer a route.

### Type scale

Body text is the browser's 16px. Text a user must read has a **12px floor**
(navigation, Home rail, Progress band labels, History rows/metadata, Settings
groups/footnotes) and setting/list values use **13px**; badges, chart ticks and
icon glyphs may stay 10px. `--text-xxs`/`--text-xs` are 12px and `--text-sm` is
13px. The four bottom-nav labels are deliberately fixed at 12px so a 4-up bar
cannot collide at 200% text. At large text the Home week rail becomes a
horizontal scroller through an `em` container query, today is centred when the
rail resizes, and the range/counts stack instead of truncating. `tests/type_scale.test.js`
pins the named surfaces; `home-today-browser-check` drives the real 200% layout.

### One visual language

Chrome (navigation, status, empty states, pickers, onboarding choices) uses the
inline stroke set in `js/ui/icons.js` through `icon()` or `data-icon`; it never
uses emoji. `.s-switch` is the one switch component (cyan), including the Home
and Progress Customize sheets. A gear always opens Settings; the Progress
Units shortcut is a **scale** icon so ST4's contextual shortcut does not break
that convention. Programme day types use dumbbell / run / shuffle / moon, and
`stripLeadingEmoji` removes a decorative prefix from authored run copy. Emoji in
programme cover art, equipment labels and celebrations are editorial content, not
chrome.

### Home is a decision surface

One dominant Today card, planned/rest status, a single Start/Resume/Review
action, one short coaching sentence, and a compact weekly strip. Hybrid Score,
readiness, streaks and charts remain available, but below the decision or inside
Progress. Home never repeats the same metric in two forms. One optional hybrid
section sits below the week surface (balance, strength this week, endurance this
week) because nothing else on Home answers "is my training balanced?"; it adds no
metric Home already shows and is hidden entirely when Hybrid training is off.

**Named exception — aerobic-fitness estimate.** The Home endurance card shows an
`(est.)` aerobic-fitness figure derived from `effectiveVdot`. It is a labelled
status, not a new metric family: its action is to open the Running detail, and it
disappears when Running is off. It stays because it answers "how is endurance
trending?" without a second analytics surface; it never claims to be measured.

### Train feels physical and immediate

Planned and quick-start modes live in one place. During a workout the current
exercise and next action dominate; advanced controls appear when relevant.
Inputs favour one-handed use, large targets and immediate feedback. Finishing
creates a short review, not another form. Running has an equally clear active
session mode.

### Progress explains, not merely reports

Every analytics surface answers, in order:

1. What changed?
2. Is the change meaningful and comparable?
3. What contributed to it?
4. What, if anything, should I do?
5. How was it calculated?

The landing page prioritises consistency, strength, running, and training
balance. Advanced metrics stay behind drilldowns. Do not add a metric until the
existing ones have an audience, a hierarchy, and an action.

### Plans recommend before asking users to browse

Lead with the active plan and its next week. Offer a small set of explained
recommendations from goal, experience, schedule and equipment. Keep Browse all
secondary. Explain fit, commitment, progression and equipment before catalogue
detail. Offer Simple and Advanced editing rather than every field at once.

### Coaching is brief, specific and inspectable

One recommendation at a time, naming its evidence, stating confidence when data
is sparse, preferring "because" over an unexplained score, offering one relevant
action, and never contradicting the planned session, completion status or a
recovery warning.

## 4. Interaction principles

Every new or revised surface must follow these rules:

1. **One obvious primary action.** Secondary actions are visually quieter.
2. **Progressive disclosure.** Show the common path first; advanced options
   remain reachable without dominating it.
3. **Direct manipulation.** Tapping the thing should edit or open the thing.
4. **Immediate feedback.** Logging, reordering, filtering, saving, and deleting
   visibly respond without requiring a refresh.
5. **Safe reversibility.** Prefer Undo and recoverable edits over repeated
   confirmation dialogs.
6. **Spatial continuity.** Closing a sheet returns focus and scroll to the
   initiating context.
7. **No gesture-only behaviour.** Swipes may accelerate an action but never be
   the only way to perform it.
8. **Natural language.** Use training language rather than storage, schema, or
   analytics jargon.
9. **Honest states.** Loading, empty, unavailable, partial, failed, and offline
   states are visually and verbally distinct.
10. **One-handed mobile use.** Frequent controls stay reachable, at least
    44px, and clear of keyboards and safe areas.
11. **Respect user attention.** Avoid decorative alerts, duplicate summaries,
    and low-value badges.
12. **Preserve identity.** Keep the current technical visual character,
    restrained orange accent, and dark/light themes.

## 5. How this roadmap works

- **One tracker.** This file. Do not create a parallel progress, audit or
  checklist document. `docs/ROADMAP_ARCHIVE.md` is historical and closed.
- **Statuses.** `DONE`, `DONE (unevidenced)`, `ACTIVE`, `NEXT`, `LATER`,
  `PARKED`, `CONTINUOUS`, `UNVERIFIED`. `UNVERIFIED` is a temporary H0 status:
  the row comes from the v2 plan and has not yet been checked against code.
  `CONTINUOUS` means the work is a standing quality bar that runs alongside an
  active phase, not a gate that must finish first. `◑ reframed` in §7 means the
  capability shipped deliberately narrower than the original row; the Decision
  column records what replaced it.
- **Phase families.** The historical capability programme uses **CP0–CP7**;
  the delivered experience programme uses **EP0–EP6**. The active programme is
  **H0–H8** (§13): H0 verifies, H1–H4 are the owner's sequence, H5–H8 are
  queued. References to "Phase N" in pre-v2 history are the old names.
- **Gating.** A phase starts only when the previous phase's acceptance section
  is green. A phase that is functionally complete but UX-below-bar stays open
  with its exact gaps named (see §10).
- **Evidence.** Every DONE phase carries a gate-evidence line: the checks that
  ran, the tap-count result, viewport/theme coverage and the commit. A phase
  with no recorded evidence is marked `DONE (unevidenced)`, never silently
  promoted. The H phases record the Part H flows before and after.
- **Scope.** The capability backlog covers the **36 non-social features** in §7,
  adapted to openHybrid. Social and Coach scope is deferred in §8.

## 6. Capability roadmap

Sequenced so analytics is built on trustworthy logging, organisation is built on
stable data contracts, and platform work is built on stable surfaces.

### CP0 — Baseline and truth

**Status: DONE (2026-11-24).** **Goal:** no new UI; make the matrix and the
metric definitions true.

**Gate evidence (24 Nov 2026):** every §7 row was checked against its owner and
tests; the matrix is the record. The full node suite and 48/48 browser checks
are green at this revision. Tap-count and viewport evidence was not recorded for
this phase — Part H supplies the baseline going forward.

Work:

1. Verify every row of §7 against code, a test, or a manual check. Correct this
   document where it is wrong — that is a valid CP0 deliverable.
2. Freeze the shared vocabulary in one place (§9): session, training day,
   working set, volume, active day, streak week, PR, body-composition reading,
   archived-week inclusion.
3. Name the owning module for every metric. Two owners is a bug.
4. Add the smallest regression test for any metric that has none.
5. Record the gap map (status, owner, missing behaviour, risk) in the PR body.

**Acceptance:** every row has a verified status, an owner and a named gap; every
metric definition has exactly one owning module; no product code changes.

**Verified 2026-11-24:** every row was checked against its owning module and its
tests. Owners were corrected where the shipped surface moved (P1 to the band
composer, PR to `strength/records.js`, active day to `analytics/logged-days.js`,
streak week to `analytics/pulse.js`). `✅` rows have no known gap; every `◐`/`○`
row names its gap in the matrix's Gap column.

### CP1 — Logging fidelity

**Status: DONE (2026-11-24).** **Goal:** a logged set carries everything later
analytics needs, so no later surface has to re-derive or invent it.

**Gate evidence (24 Nov 2026):** note/RIR/session-sidecar tests, cockpit and
set-sheet browser checks, and the full 48-check browser suite. Tap counts were
not recorded; Part H covers the logging flows from H0.

Features: L3, L4, L7, L8, L9, L10, L11, L12, L13 (see §7).

1. **Notes with real scopes.** Routine note, session note, and a pinned
   exercise note, each shown where it applies, with a clickable link rendered as
   a link. Existing per-set notes and `liftMeta` notes migrate losslessly; no
   note is duplicated into two scopes.
2. **RPE constrained.** 6–10 in 0.5 steps, per set and per session, entered
   live, reviewed later, never invented for a set the athlete did not rate.
   Out-of-range legacy values stay readable and are never rewritten.
3. **Plate calculator (landed).** A sheet from the set row: target total, bar
   weight, available plate sizes and pair counts, per-side output, and an
   explicit shortfall when the target is unreachable. It reads the active
   equipment profile and never invents a plate. The existing inline plate line
   stays.
4. **Warm-up editor.** Editable percentage/reps rows with insert and delete,
   plate and dumbbell rounding through the existing ramp, and per-lift opt-in.
   `liftMeta[...].autoRamp` still prevents resurrection after a dismissal.
5. **Rest timer polish (landed).** Per-exercise default, ±15 s adjustments,
   drop-set suppression, inline timer, alert sound/volume, and the existing
   reload persistence. Drop suppression is GLOBAL: a `type:'D'` row never
   starts a rest and never advances a circuit round; a warm-up tick keeps its
   own tier. Circuit rest uses ONE duration resolved across the group’s
   members (longest wins) instead of the ticked member’s alone.
6. **Circuit polish (landed).** Same-day lifts share a `groupId`; the group can
   be a pair or a circuit of three or more. Rest starts after the last member
   catches up, never after each member, using one governing duration resolved
   across the group (the longest member wins). A–F keep their colours and later ids
   continue through a wider palette; ids run A…Z then AA/AB. The panel adds,
   removes and unlinks members explicitly, and routines/copied sessions keep
   the membership.
7. **Previous values scope.** Verify the `last anywhere` / `last in this
   routine` toggle and tap-to-fill, and make the scope visible where it matters.
   Scope limits the panel and the fill action; it never limits PR detection.
8. **Live PR.** Detection for estimated 1RM, weight, reps and duration; show
   one non-blocking banner; persist the evidence on the set. Landed for e1RM,
   hold (duration), carry and reps; the settings switch `livePR` silences the
   banner without changing the badge or stored evidence. **Volume is
   deliberately not a separate badge:** set volume is weight × reps and is
   already represented by the load/rep records, while a volume trophy would
   reward adding sets rather than better performance.
9. **Finish sheet.** Name, duration, date/time, notes, summary. No visibility or
   social field exists to add.

**Data rules:** additive only. A set logged before this phase must read
identically after it. Never write derived effort. PR baselines use every earlier
session; a visible range filters the chart and the evidence list, never the
baseline.

**Reuse:** `js/workout/plates.js`, `plate-hint-dom.js`, `warmup-ramp.js`,
`set-shape.js`, `exercise-config.js`, `set-mutations.js`, `js/timers.js`,
`js/session-recap.js`.

**Acceptance:** a set logged in CP1 can answer every CP2 and CP5
question without a new field; an export taken before the phase re-imports
unchanged; all gates green.

### User-directed slice — Hybrid dashboard and training focus (2026-11-23)

**Status: DONE.** **Goal:** answer "is my training balanced?" on Home, and let an
athlete who trains strength only switch the hybrid surfaces off. Requested by
the owner; it does not reorder the gated sequence above.

**Gate evidence (24 Nov 2026):** hybrid-balance/dashboard tests, module
visibility tests, and the Home browser coverage in the 48-check suite.

Work:

1. **Calendar-week load split.** `dailyLoadBreakdownTimeline` is the one dated
   load reader (`metrics/training-load.js`); `analytics/hybrid-balance.js`
   buckets it into Monday-based weeks and classifies the strength/endurance
   share, with a pace-matched trend and an honest `unmeasured-strength` state.
2. **Home hybrid section.** Training balance, Strength this week and Endurance
   this week below the week surface, each hideable and each linking to the
   owning Progress surface. Endurance carries an aerobic-fitness estimate that
   is always labelled as an estimate — there is no measured VO₂ max source.
3. **Hybrid training preference.** `settings.hybridTraining` (v14→v15) hides
   hybrid-only cards and never rewrites the four feature modules.
4. **Repairs found while wiring it.** Quick-start Run/Walk/Fast now carry
   `data-module` hooks; the duplicated `#dashboardQuickActions` block is gone;
   the Home insight uses `moduleEnabled`; Home draws the shared bodyweight chart.

**Data rules:** calendar weeks only; archived activations count; same-day runs
merge; an in-progress week is compared with the SAME weekdays; missing session
durations never produce a fabricated ratio.

**Reuse:** `metrics/training-load.js`, `analytics/weekly-aggregate.js`,
`analytics/strength-calendar.js`, `state/run-sessions.js`, `analytics/charts.js`.

**Acceptance:** `tests/hybrid_balance.test.js`, `tests/home_hybrid.test.js`,
`tests/modules.test.js`, `tests/state_migrations.test.js` and
`scripts/hybrid-dashboard-browser-check.mjs` green; Hybrid off keeps the
strength card, Today and the week surface.

### CP2 — Progress analytics

**Status: DONE (2026-11-24).** **Goal:** answer consistency, strength and volume
questions with calendar-correct numbers, at week, month, year and all-time range.

**Gate evidence (24 Nov 2026):** analytics calendar guard, pulse/muscles/
exercises/running/body/fasting tests, and `progress-hub-browser-check` at
320/390/412 px light/dark. Tap counts not recorded.

All P2–P12 rows are now resolved. Three deliberate decisions close the last
gaps: the gym-performance question is answered across Pulse/Muscles/Main
exercises rather than a duplicate screen; muscle distribution stays in credited
sets because sessions/duration double-count a session across muscles; and the
training calendar stays at 12 weeks because 52 columns cannot fit a phone (Year
in Review owns the year).

Features: P2, P3 (model), P4, P5, P6, P9 (close gaps), P10.

1. **7-day activity strip + muscle diagram** on the performance view, reusing
   the Home heat map and `session-muscles.js`.
2. **Sets per muscle group** with weekly, monthly and yearly buckets, a muscle
   selection, and 30-day / 3-month / year / all-time ranges.
3. **Muscle distribution.** Landed as credited sets and share, with the
   per-muscle focus. Sessions/duration are deliberately not a currency: a
   compound set belongs to several muscles, so a per-muscle session or duration
   simply double-counts and is not an honest share. Period comparison is the
   equal-length previous window.
4. **Main exercises** — the top five in range, each opening the exercise detail.
5. **Consecutive-week streak** — current and best, defined as weeks with at
   least one session. This is deliberately **not** the existing day streak with
   freezes; both exist but are never presented as the same number. The calendar
   stays at 12 weeks because 52 columns do not fit a phone; Year in Review owns
   the year view.
6. **Exercise detail completeness** — set records by rep target, bodyweight
   reps, hold duration bests, carry distance bests, and cardio bests.
7. **Monthly report model** — the current calendar month (elapsed-matched prior
   month), sessions, volume, distance, active days, average score, consistency
   and projection, with text share. The toolbar keeps a trailing 12-month view.

**Data rules:** Monday-based calendar weeks only, never `state.currentWeek`.
Iterate numeric **and** `arch:<id>:<n>` weeks and attribute by stamped date.
Sessions are not training days: use `loggedSessionsByDate` for adherence.
Multiple slots may share a date — use the existing dedup/merge path
(`indexSlotsByDate`, `collectCalendarWeek`) and merge every field rather than
assigning it. Holds and carries have volume 0 but count as working sets. Resolve
aliases through the catalogue at read time; unknown custom names stay exact. An
empty range is a true zero with an empty state, never a fabricated comparison.

**Reuse:** `js/analytics/weekly-aggregate.js`, `training-calendar.js`,
`strength-calendar.js`, `exercise-detail.js`, `muscle-load.js`, `volume-guide.js`,
`period-comparison.js`, `js/home/body-heatmap.js`, `js/brain/monthly-report.js`.

**Acceptance:** archived weeks count; no analytics module reads
`state.currentWeek`; a strength + run day reports two sessions and merged
distance; a 5 km + 10 km day reports 15 km; empty weeks are honest.

### CP3 — Body composition

**Status: DONE.** **Goal:** close the body-composition gaps without risking
localStorage. All three items shipped; the tape/fat read path now has a
single-site explorer in Measures.

**Gate evidence (24 Nov 2026):** bodyweight/measurements/photos library and
import tests, plus bodyweight, measures and photo browser checks driving the
real file chooser and confirm at 390/320 px.

Features: P7, P8.

1. **Body fat and the full site set.** Landed: body fat percentage and 14
   circumference sites (neck, shoulders, chest, waist, hips, glutes, bilateral
   arm, forearm, thigh, calf). Centimetres stay canonical, one record per date,
   every site optional, and an existing date is never overwritten. A unit toggle
   changes the reading only; an edit preserves untouched stored centimetres.
2. **Bodyweight from a set.** Landed: a bodyweight-dependent load mode asks for
   the athlete's weight and writes today's weigh-in through the existing log,
   never silently guessing.
3. **Progress photos.** Landed: blobs in IndexedDB; `appState` holds metadata
   only. One photo per date, downscaled before storage, compare, edit/replace,
   delete with confirmation, and a hand-written zip export/import — the only
   backup path for bytes on Android (`allowBackup="false"`). A quota failure is
   visible; deleting a record deletes its blob.

**Data rules:** no base64 in `appState` or `localStorage`. A stored-schema change
needs a migration, a backup path and an `AGENTS.md` note. Export documents that
photos are device-local and carries metadata only.

**Reuse:** `js/metrics/bodyweight.js`, `js/metrics/measurements.js`,
`js/metrics/measures.js`, `js/analytics/measurement-explorer.js`,
`js/bodyweight-sheet.js`, `js/measurements-sheet.js`,
`js/portability/import-measurements-csv.js`, `js/portability/zip.js`.

**Acceptance:** deleting a record deletes its blob; a restore without photos
leaves readable metadata rather than broken images; the export is honest about
what it does not carry; an untouched site never drifts by 0.1 cm on a unit
round-trip.

### CP4 — Organisation

**Status: DONE (2026-11-24).** **Goal:** routines become a first-class library,
and a good session becomes reusable in one action.

**Gate evidence (24 Nov 2026):** routine store/model, program editor/copy/
import tests, and plans/program-editor/copy browser checks. Undo and snapshot
behaviour are covered by tests.

Features: P11, S5, S6.

Implemented in the routines slice: save a finished History session as a routine
(`state.routines`, schema v14), list it in Plans → My Plans and Start it as a
one-off session, and organise routines into ordered folders
(`state.libraryFolders`) with Undo. The routine library now has an optional
single-category vocabulary, a category sheet in the `•••` menu, a 44px filter
select, and folder sections that respect the filter. Programme browsing remains
in Plans → Discover.

1. **Save as routine** from a History detail, building a routine from the
   session's actual exercises, sets and rest. *Landed: History "Save as routine"
   (root `state.routines`/`state.libraryFolders`, schema v14, Undo) and the
   Plans → My Plans routine list — Start, Rename, Delete with Undo, a badge that
   counts routines, and an honest summary line. Categories and filters landed in
   the routine-library slice.*
2. **Copy, edit and delete** with Undo — verify the existing actions and close
   the gaps rather than adding a second action row.
3. **Routine folders** — create, rename, delete, reorder, assign, undo.
   *Landed: sortOrder-ordered folder sections plus an Unfiled bucket, a `•••`
   folder menu with Move up/down, and a Move-to-folder sheet. Deleting a folder
   files its routines under Unfiled and Undo restores the folder and membership.*
4. **Routine library** — one optional category per routine (at home, travel,
   dumbbells, band, cardio/HIIT, gym, bodyweight, suspension, other), a category
   sheet in the `•••` menu, a 44px filter select, and saving either a whole
   programme or a single routine. *Landed: saving a single routine from History,
   categories, filters and folder-aware filtering.*

**Data rules:** a plan-changing edit snapshots the PLAN only (`days` +
`weeklyVolModifiers`), never `state.weeks`, so an Undo can never rewrite logged
training. A customization is a frozen deep copy; it must not silently inherit a
new progression model at write time.

**Reuse:** `captureProgramDraft`, `markUndoable`, `duplicateCustomProgram`,
`js/programs/library.js`, `js/programs/copy-program.js`,
`js/activities/model.js`.

**Acceptance:** no organisation action can alter a logged set; every destructive
action has Undo; the routine list survives export/import.

### CP5 — Reports and recap

**Status: DONE (2026-11-24).** **Goal:** make the month and the year worth
reviewing.

**Gate evidence (24 Nov 2026):** monthly-report/year-review/share-card tests,
and the progress-hub check asserting real PNG downloads for the report and
review surfaces.

Features: P3 (share), P12.

1. **Monthly report share card** built from the CP2 model, using the one
   share pipeline. Landed: the Training Report's Share action now exports the
   same sessions/volume/distance/score/fitness/adherence figures the screen
   shows, as a PNG card, with the report text as its caption.
2. **Year in Review** — *Landed (P12):* a December/January section at the top of
   Review → Stats with annual totals, best month, the in-year consecutive run,
   per-date annual e1RM PR events and top exercises. It is seasonal by design:
   December recaps the current partial year, January the year just ended, and
   every other month renders nothing. Sessions are counted by identity on their
   stamped date (a strength + run day is two; a copied slot is one); volume is
   labelled in the athlete's stored unit and bodyweight is omitted because
   weigh-ins are stored in the unit the athlete was using then. A trained year
   now also offers **Share year**, built from the SAME annual totals.

**Data rules:** date-strict, using the same calendar series as CP2. No
fabricated comparison when the prior period has no data. No "supporters" or
social block exists to add.

**Reuse:** `js/brain/monthly-report.js`, `js/analytics/views/view-monthly-report.js`,
`js/analytics/share-card.js` (`shareSummaryCard`, `drawProgressCard`),
`js/brain/pr-share.js` (`shareImageCanvas`), `js/portability/export-service.js`.

**Acceptance:** every figure traces to a CP2 model value; the card cannot
claim a number the screen does not show; a first-year user sees an honest
partial year; the card downloads as a real PNG when Web Share is unavailable.

### CP6 — Platform and intelligence

**Status: DONE for the web/JS surfaces; native work moved to H8.** **Goal:**
native-feeling surfaces and assistance without a backend. S2 (adaptive trainer),
S3/S4 (training context and plan import) are DONE; L14 (live activity) and S10
(widgets) are queued as H8, not open CP6 items.

**Gate evidence (24 Nov 2026):** training-context/onboarding/starter tests, and
the full 48-check suite. Tap counts not recorded.

Features: L14, S10, S2, S3/S4 (reframed).

1. **Android live activity** — an ongoing notification with the current exercise
   and set, a set-complete action, and rest ±15 s / skip. Android only; the PWA
   degrades with no promise.
2. **Android widgets** — calendar, seven-day data, routine of the day, streak,
   quick log. No iOS widget promise exists.
3. **Adaptive trainer.** Landed: onboarding goal, level, equipment, weekly
   frequency and typical session length rank a fitting starter plan; working
   loads adapt through the cockpit's per-lift diagnostics, never by silently
   rewriting the plan. Deloads, progression shapes and Undo stay explicit.
   "Short tips" remain the existing Home insight/coach line.
4. **AI, reframed.** Landed: Settings → Data exports a compact
   `openhybrid-training-context` JSON (goals/settings, active plan, last eight
   weeks of sets/runs and weekly totals) with no name, notes, routes, photos or
   health records. Plans → Import plan (.json) is the return path. No OAuth,
   connector or hosted service exists.

**Data rules:** no backend, no account, no new network surface. Native code
changes require the Android device checklist and must not fork state ownership.

**Reuse:** `js/health/health-bridge.js` for the Android bridge pattern,
`js/programs/progression.js`, `js/programs/editor-model.js`,
`js/onboarding/starter-programs.js`.

**Acceptance:** browser and PWA builds degrade cleanly; a killed WebView loses
nothing; no data leaves the device except by an explicit user action (export,
share or backup).

### CP7 — Polish and scale (CONTINUOUS)

**Status: CONTINUOUS.** **Goal:** keep the finished surface fast and reachable.
CP7 runs alongside the active H phase; it is a quality bar, not a gate.

**Landed 2026-11-24:** Week in Review shares the one-canvas PNG from both its
Overview and Stats tabs (`weeklyReviewShareRows`); the calendar share card
remains.

**Gate evidence (continuous):** the current tree runs the full node suite,
typecheck, smoke, precache/workflow gates and the full real-browser suite. Each
polish slice adds its own evidence line in the session log.

Share cards for progress charts and the calendar; performance with five years of
history and a large photo library; accessibility and text scaling; empty states;
reduced motion; export/import for measurements, photo metadata and routines;
documentation.

**Order rationale:** logging → analytics → body → organisation → reports →
platform. CP6 may run in parallel once CP2's metric contracts are frozen. CP0
and CP1 are strictly sequential.

### F — Foundation (CONTINUOUS)

Scheduled, behaviour-preserving work that runs alongside a phase and never
blocks it. Touch only modules the active phase already touches.

1. Split large modules (`js/workout.js`, `js/app.js`) along the existing
   context/renderer boundaries; no new import cycles.
2. Reduce CSS specificity and duplicate rules where a phase edits the surface.
3. Finish reviewed technique metadata for the G9 core set in small batches.
4. Keep the suite green before and after; no behaviour change rides along.

## 7. Feature matrix

**Legend:** ✅ shipped · ◑ reframed · ◐ partial · ○ missing. `◑ reframed` means
the row shipped in a deliberately narrower form; the Decision column records
what replaced it. CP0 verified each row; do not rebuild a ✅.

### Progress tracking (12)

| ID | Feature | Owner | Target behaviour | Status | Gap | Decision | Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | Progress hub | `analytics/progress-dashboard.js` | Eight bands over calendar weeks; each answers one question and links to exact evidence | ✅ | — | — | — |
| P2 | Gym performance | `analytics/progress-dashboard.js` | Pulse, Muscles and Main exercises together answer the gym-performance question | ◑ | — | Merged into Pulse/Muscles/Main exercises; no duplicate gym-performance screen. | 2 |
| P3 | Monthly report | `brain/monthly-report.js`, `analytics/views/view-monthly-report.js` | Current calendar month with elapsed-matched prior month; trailing 12-month view; PNG share card | ✅ | — | — | 2, 5 |
| P4 | Muscle group chart | `home/body-heatmap.js` | Sets per muscle on the shared body diagram, respecting the selected period | ✅ | — | — | 2 |
| P5 | Sets per muscle per week | `analytics/muscles.js`, `analytics/views/view-muscles.js` | Weekly/monthly/yearly credited sets, long ranges, one-muscle focus | ✅ | — | — | 2 |
| P6 | Muscle distribution | `analytics/muscle-load.js`, `analytics/views/view-muscles.js` | Per-muscle credits and recovery; credited-set share with equal-length period comparison | ◑ | — | Credited sets + share with equal-length comparison; no percentage body-map. | 2 |
| P7 | Body measurements | `metrics/measurements.js`, `analytics/measurement-explorer.js` | Weight, body fat, 14 sites, per-site trend, Measures explorer | ✅ | — | — | 3 |
| P8 | Progress photos | `photos/library.js`, `portability/zip.js` | Dated photos, timeline, compare, edit/replace/delete, zip export/import | ✅ | — | — | 3 |
| P9 | Exercise performance | `analytics/exercise-detail.js`, `strength/set-records.js` | Graph, PR summary, set records by rep target, exact history | ✅ | — | — | 2 |
| P10 | Consistency and streak | `analytics/training-calendar.js`, `analytics/pulse.js` | Calendar weeks, current and best weekly streak, rest days | ◑ | — | Calendar-week streak; program-week grid retired. | 2 |
| P11 | Saved-workout actions | `activities/` | Summary, save as routine, repeat, edit, delete with Undo | ✅ | — | — | 4 |
| P12 | Year in Review | `brain/year-review.js`, `analytics/views/view-year-review.js` | Seasonal Dec/Jan calendar-year recap: totals, best month, per-date annual e1RM PRs, in-year consecutive run, top exercises; PNG share card | ✅ | — | — | 5 |

P7 is complete: the measurements record carries an entered body fat, 14
canonical bilateral tape sites (pre-14-site single Arm/Thigh readings preserved
and exported), and each measured cell toggles its own per-site trend below the
card — body fat on a percentage scale. **Measures** now also leads with the same
chart as a single-site explorer: choose any measured site or body fat, pick
30D / 3M / 1Y / All, and see the latest value, its change since the previous
reading and the exact readings table. The Body band's four site cells deep-link
to that site.

Year in Review renders only in December/January by design: it is a seasonal
recap, not the only year view. G4 (§17.2) adds an always-available year heatmap
inside Progress, so "show me my year" does not depend on the calendar month.

### Workout logging (14)

| ID | Feature | Owner | Target behaviour | Status | Gap | Decision | Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L1 | Log and track | `workout.js` | Routines or empty sessions, all variables, save | ✅ | — | — | — |
| L2 | Start empty workout | `workout.js` | Timer, add exercises, finish | ✅ | — | — | — |
| L3 | Exercise notes | `workout/exercise-config.js` | Routine, session and pinned exercise scopes, clickable link | ✅ | — | — | 1 |
| L4 | Rest timer | `timers.js` | Per exercise, 5 s–5 min, ±15 s, drop suppression, sound | ✅ | — | — | 1 |
| L5 | Add/remove sets | `workout/set-mutations.js` | Add, remove, reorder, load/reps/rep-range/time | ✅ | — | — | — |
| L6 | Set types | `workout/set-sheet.js` | Normal, warm-up, failure, drop with volume and PR rules | ✅ | — | — | — |
| L7 | Previous values | `workout.js` | Last anywhere vs last in routine, tap-to-fill | ✅ | — | — | 1 |
| L8 | Warm-up calculator | `workout/warmup-ramp.js` | Percentage rows, plate/dumbbell rounding, insert/delete | ✅ | — | — | 1 |
| L9 | Plate calculator | `workout/plates.js`, `workout/plate-sheet-model.js` | Target, bar, plates, counts, per-side, shortfall | ✅ | — | — | 1 |
| L10 | RPE | `workout/effort.js`, `workout/set-sheet.js` | 0–4 RIR (6–10 RPE) in half steps, per-set sheet, live entry, review later | ✅ | — | — | 1 |
| L11 | Supersets | `workout/superset.js` | Pairs and circuits, stable colours, rest after the group | ✅ | — | — | 1 |
| L12 | Saving a workout | `workout/session-status.js` | Name, duration, date, notes, summary | ✅ | — | — | 1 |
| L13 | Live PR | `workout.js`, `strength/records.js` | e1RM/hold/carry/rep detection, one non-blocking banner, persisted evidence; volume stays represented by load × reps, not a separate trophy | ◑ | — | e1RM/hold/carry PRs; no separate volume trophy. | 1 |
| L14 | Live activity | — | Lock-screen/ongoing notification with set and rest controls | ○ | No native notification surface | — | H8 |

### Settings and extra (10)

| ID | Feature | Owner | Target behaviour | Status | Gap | Decision | Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S1 | Workout settings | `settings.js` + `settings/nav.js` | One Logging card: rest tiers/presets/sound, previous values, progression, warm-up, plate hints, keep-awake and live-PR switches | ✅ | — | — | 1 |
| S2 | Adaptive trainer | `onboarding/starter-programs.js`, `engine.js`, `programs/progression.js` | Onboarding goal/level/equipment/frequency/session length produce a fitting plan; loads adapt via cockpit diagnostics; deloads and Undo stay explicit | ✅ | — | — | 6 |
| S3 | AI plan generation | `portability/training-context.js`, `programs/program-json.js` | Export compact training context; import a returned plan JSON; no account linking | ◑ | — | Export context + import plan JSON; no model call. | 6 |
| S4 | AI analysis | `portability/training-context.js` | Same external context; deterministic in-app coach Q&A remains the offline path | ◑ | — | Deterministic coach Q&A; no model call. | 6 |
| S5 | Folders and routines | `programs/library.js`, `routines/` | Create, folder, reorder, start | ✅ | — | — | 4 |
| S6 | Routine library | `programs/library.js` | Optional category, category filter, folders, save a programme or a single routine | ✅ | — | — | 4 |
| S7 | Exercise library | `exercises/` | 5,700+ entries, filters, instructions | ✅ | — | — | — |
| S8 | Custom exercises | `exercises/` | Name, equipment, muscles, type, duplicate/edit/delete | ✅ | — | — | — |
| S9 | Programming options | `workout/exercise-config.js` | Notes, rest, sets, types, load, reps/time, reorder, replace | ✅ | — | — | — |
| S10 | Home widgets | — | Calendar, 7-day data, routine of the day, streak, quick log | ○ | No Android home-screen widgets; live notification is L14 | — | H8 |

## 8. Deferred scope

Deliberately **not** in the backlog. None of these is rejected forever; each
needs a new product decision first.

| Scope | Why deferred |
| --- | --- |
| Social graph — feed, discovery, profiles, athlete workouts, compare, gyms, leaderboards, media upload, share folders, Strava | Explicitly excluded. openHybrid has no accounts and no backend. |
| Coach (B2B) | A separate product with its own onboarding and billing. |
| Strength Level percentiles | Requires a licensed population dataset. Without one, a percentile is fabricated. |
| Pro gating | No paywall exists and none is planned. Every feature ships ungated. |
| Cloud sync, accounts, connectors | Contradicts the local-first decision. Reopening it is a product decision, not a task. |
| Bring-your-own AI coach (live calls) | Breaks the no-new-network-surface rule if the app calls out; export/import of the training context is the current path. |
| iOS | Out of scope for the current launch push. No iOS project exists. |
| Public release work | Parked, not cancelled. See §11. |

## 9. Cross-cutting data and reliability rules

Product improvement must not weaken these foundations:

- Local data and successful training logs are never silently overwritten.
- Programme activations never leak old workout slots into a new run.
- Calendar analytics use real dates; programme progression uses programme week.
- Warm-ups and incomplete work do not become completed training evidence.
- Exercise aliases preserve historical identity without rewriting stored keys.
- One owning module per metric and per setting. A second copy is a defect; a
  shortcut must edit the same value, never a parallel store.
- Settings and profile changes are additive migrations with a backup path; a
  restored pre-change backup loads defaults for new keys and never silently
  resets a value the athlete chose.
- Sync, import, restore, deletion, and programme edits require recovery paths.
- An imported activity is attributed to the day it HAPPENED, from the source
  file's own timestamp — never to whichever day a screen happened to be showing.
  Imports carry an identity so re-importing the same file is refused rather than
  silently double-counted.
- Estimates remain labelled as estimates.
- Runtime JavaScript remains bundled and origin-restricted.
- Every bug fix adds the smallest useful regression test.
- Progress photos never enter `appState` or `localStorage` as base64. State holds
  metadata; blobs live in IndexedDB; deleting a record deletes its blob.
- No new network surface, account, or third-party data flow without a new
  product decision.

### Shared vocabulary

One definition per term, owned by one module. CP0 confirms each against code.

| Term | Meaning | Owner |
| --- | --- | --- |
| Session | One completed or in-progress training record — strength, run, or both | `activities/model.js` |
| Training day | A calendar date carrying at least one session | `analytics/logged-days.js` |
| Working set | A non-warm-up set with a valid shape; holds and carries count | `set-utils.js` |
| Volume | Weight × reps. Holds and carries are 0 | `set-utils.js` |
| Active day | A day with at least one session, used by reports | `analytics/logged-days.js` |
| Streak week | A Monday-based week with at least one session | `analytics/pulse.js` |
| PR | A set that beats every earlier comparable set, all-time | `strength/records.js` |
| Body reading | One dated record per site in canonical centimetres, plus an optional entered body-fat percentage | `metrics/measurements.js` |

## 10. Definition of done

A slice is complete only when:

- the primary user job is easier or clearer;
- the common path has fewer or better decisions;
- loading, empty, offline, error, and recovery states are covered;
- mobile, text scaling, keyboard, and accessibility behaviour are verified;
- existing user work and historical data remain intact;
- unit, typecheck, smoke, precache, and relevant browser checks pass;
- the roadmap status and session log are updated;
- the change is committed as one understandable unit.

### Quality gate

The programme is measured against a product bar, not a feature checklist. The
bar is the **nine Part H flows** (§19), run on a real phone and recorded as taps
and seconds: flow, openHybrid before, openHybrid after, Hevy, openGym, date. The
owner supplies the Hevy and openGym numbers. **A PR may not make any flow
slower.** The flows replace the old unfalsifiable "on par with Hevy" claim.

Every product PR states the matrix rows it closes, the Part H flow it improves,
and the evidence: before/after tap counts, browser checks for the interaction,
empty/error/loading/offline states, 320/390/412 px and light/dark checks, 44 px
targets, settings-driven units, correct calendar/program attribution, and no
history rewrite or new network surface. Tests and browser checks are added or
strengthened, never weakened to pass. Work is clean-room: no copied Hevy/openGym
code, assets, media or visual identity.

**Hard reject:** a slower logging path, unexplained extra taps, hidden settings,
duplicated surfaces, wrong attribution, unreachable controls, missing empty
states, hard-coded units, or no offline/data-safety coverage. If a phase is
functionally complete but UX-below-bar, leave the PR open and report the exact
gaps instead of merging. `.github/PULL_REQUEST_TEMPLATE.md` carries the
checklist.

## 11. Explicitly parked

Valid future concerns, not active priorities:

- Play Store submission, listing assets, legal publication, and signed release
  evidence;
- iOS, Capacitor, TWA, and other shell migrations;
- subscriptions, billing, advertising, and paywalls;
- normalised Supabase session persistence;
- major framework rewrites;
- social feeds, public leaderboards, or community marketplace features;
- additional analytics families without a clear user decision;
- further catalogue expansion before discovery and metadata quality are strong.

Data-loss, security, sync-isolation, and destructive-action defects remain P0
even while release work is parked.

## 12. Delivered programme

The experience overhaul that produced the current shell. Task lists,
inventories and incident post-mortems are in `docs/ROADMAP_ARCHIVE.md`.

| Experience phase | Date | Outcome |
| --- | --- | --- |
| EP0 — Experience map and product contract | 2026-08-03 | Shared model of jobs, destinations and interface rules; screen/sheet/route inventory; journey map; vocabulary |
| EP1 — Navigation and Home hierarchy | 2026-08-03 | Four intent-led destinations; Home became a decision surface; legacy routes kept working |
| EP2 — Natural workout and run logging | 2026-08-07 | Strength cockpit, review-not-form completion, focused live-run surface with persistent condition notices |
| EP2D — Logger upgrade | 2026-11-21 | Truth fixes, load basis, set shapes, rest overrides, plate line, timer persistence, `+ Drop`, adaptive warm-up ramp |
| EP3 — Progress and analytics redesign | 2026-08-09 | Decision-surface hub, metric tiers, one detail-screen contract, calendar-correct weekly attribution |
| EP4 — Plans, exercise discovery, editing | 2026-08-07 | Fit-based recommendations, active-plan lead, "Who it's for", Simple/Advanced progression, one editor undo |
| EP6 — Visual system, accessibility, performance | Continuous | Safe-area tokens, touch targets, non-blocking webfonts, content-hashed cache, performance baseline |

### Delivered foundations

| Area | Current capability |
| --- | --- |
| Navigation | Four intent-led destinations — Home, Train, Progress, Plans — with stable legacy route IDs and origin-aware drilldown Back behaviour |
| Home | One week surface: pinned Today decision before optional rail, inline day recaps with heat map, one insight, quick actions, then weekly metrics and bodyweight |
| Training | Planned/one-off strength, running, set logging, timers, swaps, supersets, bodyweight modes, session completion, focused live-run surface |
| History | Calendar \| List, search, provenance, source filter, day sheet, exact detail, lossless edit, delete/undo, repeat, share, save as routine |
| Plans | 58-program catalogue, active plan first with one primary action and one search, fit-based recommendations with reasons, compare, details, timeline, editable copies, builder, routine list with Start and folders |
| Exercises | 157 canonical exercises plus ~5,555 catalogue entries, 157 reviewed instruction sets (the whole core), aliases, filters and details |
| Progress | One range-driven dashboard of eight bands — Pulse, Balance, Muscles, Main exercises, Endurance, Body, Fasting, Reviews — over calendar-week attribution, with Measures (dated weight/body fat/tape/photo entries, a single-site measurement explorer, compare and export) behind Body; exact evidence and the week-scoped detail screens it links into remain |
| Data | Activity history, activation isolation, export/restore, CSV/FIT import, automatic backups, Android state mirror |
| Quality | The full node suite (`npm test`), typecheck, smoke, precache/workflow gates, 63 real-browser checks |

## 13. Roadmap v2 — active programme (H0–H4)

**Adopted 24 November 2026. One active phase at a time.** The CP/EP sections
above are the delivered evidence base; this programme supersedes their open
items. CP6's native leftovers (L14 live activity, S10 widgets) move to H8.
S2 (adaptive trainer) and S3/S4 (training context and plan import) are closed.

### 13.1 Owner priorities

1. **Settings and Profile first and foremost** — redeveloped to feel Apple-like
   and intuitive.
2. Then **Home**, **workout logging**, and the **Progress tab with strength
   analytics**. The Progress tab's trailing "More detail" section is dissolved
   into the surfaces that own each item (§16).
3. **Strength first.** Running is deferred while the owner is not running. Do
   not build running features now and do not regress what exists.

"Apple-like" means **interaction patterns and information architecture**, not
Apple's visuals. §4.12 (preserve identity: technical character, restrained
orange accent, dark/light) still holds. Do not copy Apple assets, SF Symbols or
wording; use the app's own icons and tokens.

### 13.2 Tracks

| Track | Purpose | Done when |
| --- | --- | --- |
| **Experience** | Settings, Profile and Home: obvious, calm, intuitive | Part H flows no worse than Hevy and openGym; §4 principles hold |
| **Strength** | Logging and analytics a serious lifter expects | Flows hold; analytics answer "is it working, what next" |
| **Foundation** | Module size, CSS specificity, metadata, tests | Scheduled, not a standing complaint |
| **Hybrid (later)** | Running and combined-load features | Queued after Strength; see §18 |

### 13.3 Phase queue

Status for every row is `NEXT` until started. H0 must finish before H1; H1–H4
run in order. H5–H8 are queued, not active.

| Phase | Scope | Gate |
| --- | --- | --- |
| **H0 — Verify and audit** (DONE 24 Nov; device baseline `[You]`) | Verify Parts C, D, D.2 and E rows against code and tests; ST1 inventory; baseline Part H flows; add the smallest regression test for any untested metric. Tests only. | Zero `UNVERIFIED` in C/D/E; one owner per metric; baseline recorded |
| **H1 — Settings and Profile** | ST1–ST11, G6 (ST7), G8 (ST8). Start with the P0 findings S-F1, S-F2, S-F4 decision and S-F5. | §14.6 |
| **H2 — Home** | HM1–HM7, G1 (HM2) | §15 acceptance |
| **H3 — Workout logging** | G2, G3, G5, G7, G9 (rolling), G10, LG1, LG2 | §17.1 acceptance |
| **H4 — Progress and strength analytics** | PG1–PG9 (§16) first, then A1–A9 and G4 inside the new structure | §16.6 and §17.2 acceptance |
| H5 — Strength coaching | §18.1 | queued |
| H6 — Running | §18.2 | deferred |
| H7 — Hybrid intelligence | §18.3 | deferred |
| H8 — Platform | §18.4 | queued |
| **F — Foundation** | Continuous. Split large modules and reduce CSS specificity **only in modules a phase touches**; finish technique metadata for the G9 core set. Behaviour-preserving; tests green before and after | Never blocks a phase |

**H0 evidence (24 Nov 2026):** all 47 C/D/D.2/E rows were checked against their
modules and tests; ST1 is recorded in §14.7 and PG1 in §16.7. Findings are
S-F1–S-F5 (§14.8), H-F1–H-F5, P-F1–P-F5 (§16.8) and L-F1–L-F6 (§17.3). The
Part H baseline table is recorded in §19.1; openHybrid/Hevy/openGym device
numbers remain `[You]`. No untested metric calculation was found — the gaps are
missing features, dead surfaces and navigation, not unverified arithmetic. H1
starts with the P0 data-safety findings.

## 14. Settings and Profile (H1)

> **Theme colour system — A3 and Part B complete; default palette approved 25 Nov 2026.**
> The A0 audit (`docs/audit/theme-colour-audit.md`) inventoried 3,590 literals.
> A1/A2 shipped the three-layer token system: `css/tokens.css` (primitives →
> semantic → personality) and `js/theme/tokens.js` (`resolveThemeTokens`,
> `applyThemeTokens`, `useThemeTokens` with `theme:changed`).
> **A3** applies it. Surfaces, text, borders, overlays, accents and data colours
> in the shipped CSS are now tokens or `color-mix` over tokens; the old indigo
> brand accent is gone (cyan/teal is the accent, and `--domain-strength` keeps
> the periwinkle labels), and 415 colour fallbacks were removed. Every chart
> module is literal-free — series, grids, axes, goal lines and dots read the
> semantic layer, so a chart flips with the theme. The in-app celebration canvas
> resolves tokens with `resolveThemeTokens`; exported share cards keep a fixed
> dark brand palette on purpose (they are art, not UI).
> Light mode is repaired, not just re-tinted: the legacy `--text-inverse` alias
> collision (white text on white sheets), `color-scheme: light`, the light brand
> block, light nav/gradients and the UA button face on nav items are fixed, and
> `theme-color` is synced from the resolved token at runtime.
> **Guard rails:** `scripts/theme-literal-check.mjs` is a ratchet in
> `npm run verify` — **1,750 literals remain across 57 files** (down from 3,590),
> mostly shadow stacks, one-off light overrides and the deliberately branded
> share art; no file may exceed its recorded ceiling.
> `tests/theme_contrast.test.js` pins WCAG AA for Midnight, Slate, Forest, Ember
> and Light.
> **Part B** ships Slate, Forest and Ember as full semantic palettes: a block in
> `css/tokens.css` plus an identical `PALETTE_TOKENS` map in
> `js/theme/tokens.js`, consulted by `resolveThemeTokens`. Only surfaces, text
> and the accent change; status/data colours stay constant, and light mode keeps
> its own palette (a choice is remembered for dark). `scripts/theme-screenshots.mjs`
> covers Home/Train/Settings for each palette, and the visibility check audits
> every mode at 390.
> **Contrast is now measured.** `docs/audit/ui-contrast-audit.md` records the
> audit that followed: 63 failing text runs (worst 1.11:1) across Home, History,
> Progress, Plans, Settings, Profile, Train and the cockpit, in light and all
> four dark palettes, at 390 and 320. `scripts/contrast-audit.mjs` measures AA
> against the backdrop actually painted behind each text run — compositing
> alpha text and treating a gradient as a set of candidate stops — and runs in
> `browser:verify` against a ratchet that fails only on new or worse rows.
> Fixes were colour-only and removed literals: status **text** tokens (a status
> hue on its own tint was 1.65:1), filled-button ink from `--on-accent`, one
> placeholder rule instead of the UA default, day-cell and badge dimming moved
> off the label and onto the dot/icon, and two invalid `color-mix(… 6200%)`
> fills that silently resolved to black on every dark card.
> **The dark surface ladder moved for all four palettes:** cards are borderless
> and separated by a 1.17–1.18:1 step (was 1.07:1 behind a 1px hairline), and
> `--text-3` was lifted with the surfaces. `tests/theme_contrast.test.js` now
> pins every text token against `bg`/`surface-1..3` in all five palettes, and
> `tests/light_override_guard.test.js` ratchets raw colours inside light-theme
> rules.
> Open: the remaining 1,544 literals (share art, shadow stacks, one-off light
> overrides — 180 raw colours still sit inside light overrides and may only
> fall), and Progress detail screens are not yet driven by name in the audit's
> `--full` tier.

### 14.1 Design stance

Patterns to adopt: a profile card at the top; grouped inset lists; one row =
one setting; label left, current value right, chevron to push a detail screen;
toggles only for on/off; pickers and segmented controls for short choices;
explanatory **footers under a group** instead of inline clutter; a large title
that collapses on scroll; consistent push/back navigation; **settings search**;
changes apply immediately with no Save button; destructive actions grouped at
the bottom and clearly marked.

Each screen answers one question. No screen has more than about seven rows
without a group break. Use training language, not storage or schema jargon
(§4.8).

### 14.2 Proposed information architecture

Verify this against the real settings first; ST1 is the inventory that proves
or corrects it.

| Group | Rows |
| --- | --- |
| **Profile card** (top) | Avatar, name, one-line training summary → Profile screen |
| **Training** | Workout logging · Programs and progression · Equipment · Training focus (Hybrid on/off) |
| **Units and formats** | Weight, distance, body measurements, week starts on (ST7), time and date format |
| **Notifications** | Rest-timer alerts, planned-day reminders (screens first; native delivery lands in H3) |
| **Appearance and feel** | Theme (system/light/dark), text size, reduced motion, haptics, sounds, exercise demo size (ST8) |
| **Health and devices** | Health Connect, imports (CSV/FIT) |
| **Data** | Backups and restore, export, training-context export, progress-photo backup, sync |
| **About** | Version, licences, help, reset, delete all data (destructive, last) |

### 14.3 Profile screen

- **Profile is the single owner of athlete-fit inputs:** level, goal, equipment
  access, training days per week, session length, focus. Plan recommendations
  and the adaptive trainer read from it. Verify what exists and remove any
  duplicate store of the same input.
- Also: name, avatar (local only), height (optional), and a link to bodyweight
  in Measures. Do not duplicate the bodyweight log here. Ask only for data a
  feature actually uses.
- Show what each input affects in a footer ("Used for plan recommendations").

### 14.4 Work items

| ID | Item | Owner | Target behaviour | Status | Evidence / gap |
| --- | --- | --- | --- | --- | --- |
| ST1 | **Settings inventory** | `state.js`, `index.html`, `settings.js`, `settings/nav.js` | Table of every setting: key, owner module, where shown, default, who reads it. Find duplicates, hidden, dead and misplaced settings; classify keep / merge / move / remove | DONE | Inventory in §14.7: 47 keys + 5 settings-like values; 2 migration-only, 1 write-only, 1 orphan. |
| ST2 | **Declarative settings registry** | `js/settings/registry.js`, `js/settings/store.js` | One registry (id, label, type, group, footer, search keywords, default, migration). Screens and search render from it; no setting exists outside it. Test: every stored key is in the registry | DONE | 65 descriptors now render the 13 Settings pages and profile editor through `js/settings/render.js` and `js/settings/components.js`; search and summaries read the same registry; `js/settings/store.js` validates writes, batches, resets and syncs. The registry test gates every stored key and default. |
| ST3 | **Settings search** | `js/settings/render.js`, `js/settings/registry.js` | Matches labels, footers and keywords; result opens the exact row with the group in view | DONE | Search is one field under the profile card. It matches registry labels and keywords, tolerates an in-order subsequence ("thm" → Theme), shows the section › page path, and selecting opens the page and pulses the exact row. Settings is tap 1 from Home. |
| ST4 | **Contextual shortcuts** | `settings.js` + owning surfaces | Gear or "Settings" links from the logger, Plans and Progress open the relevant detail screen and edit the same value (never a second copy) | DONE | The router forwards `data-page`/`data-anchor` to `openSettings`, and the surfaces link to the page that owns the value: Progress and Measures → **Units & language** (`once.units`, the same measurement/weight unit), Plans → **Equipment** (`once.equipment`, the kit a plan is built around). The logger keeps the registry-driven Workout settings sheet (`open-workout-settings`), so no value has a second writer. Tests: `contextual_settings_links` (router forwarding + each page target + the logger sheet); the Progress-hub, Measures and Plans browser checks open the real pages. |
| ST5 | **Profile redevelopment** | `settings.js`, `onboarding.js`, `equipment-profiles.js` | Per §14.3; migrates existing profile data losslessly | DONE | Profile now leads with editable Identity, Body metrics (weigh-in, height, DOB, sex, target/rate) and Training goal groups, with links to weight history and Measures. Schema v17 adds the optional fields as null; the weigh-in writes the canonical `bodyWeightLog` and stays in sync with Home. |
| ST6 | **Units and formats** | `settings.js`, `measurements-sheet.js`, `metrics/weight-unit.js` | One Units screen; every surface follows it (§10 rejects hard-coded units); unit toggles change display only, never stored values | DONE | **Weight is canonical kilograms.** `js/metrics/weight-unit.js` owns both boundaries; the v17→v18 migration converts an existing lbs state exactly once and stamps `state.unitBasis='kg'` (idempotent), and `setWeightUnit` is now display-only — no confirm, no rewrite, no recovery copy. Every weight-shaped value converts: set loads, bodyweight/target, `prGoals`, prescriptions, `progressionIncrement` and a weight-based `rateGoal`. Distance (km) and tape (cm) were already canonical; plate setups and dumbbell/machine/band ladders stay per-unit UI data by design. Exports are unambiguous: training CSV `WeightKg`/`BodyWeightKg`, bodyweight CSV `Date,WeightKg`, importers accept both and store kilograms. `scripts/weight-unit-browser-check.mjs` proves a typed 225 lb persists as 102.06 kg while a stored 90.72 kg reads "200" on Home and in the weigh-in sheet. Time/date format remains a separate, unbuilt item (not weight). |
| ST7 | **Week start (G6)** | `settings.js`, `analytics/weekly-aggregate.js`, `dates.js` | Monday or Sunday; rail, calendar and every "this week" total follow it. Touches the Monday-only data rule: needs a migration note, a backup path and tests across Pulse, Muscles, reports and Year in Review | DONE | `calendarWeekStart(date, weekStartDay)` is the one rule; `weekStartOf`/`weekKeyOf` resolve the setting through one projection applied on every `app:storage-loaded` (boot, import, Settings change), so Home's rail, History, bodyweight, Pulse, the week chart, strength volume, Muscles, Balance, Reports and the Year heatmap share it. Changing it repaints immediately (S-F3), and the weekly-summary notification follows the week end. **Program weeks stay Monday plan indices** (`startOfProgramWeek`, `weekSchedule`) by design. **No migration:** stored dates are already real calendar days, so the setting only changes bucketing and reverting restores the Monday view. Tests: `week_start` (both starts; Pulse, strength-week and Weekly Review attribution; Home rail; weekday labels; program anchor; wiring), `notifications` (week-end instant), and the Progress-hub browser check drives the real Settings control and asserts the rail + Pulse range change without a reload. |
| ST8 | **Appearance and feel** | `settings.js`, `theme.js`, `ui/motion.js`, `ui/text-size.js`, `haptics.js` | Theme, text size, reduced motion, haptics, sounds, demo size (G8) on one screen | PARTIAL | Theme, palette, System/Reduce/Full motion, **text size** (Default / Large / Extra large scaling the root font) and **haptics** (on/off for set/PR feedback) now share Look & Home. Sounds still live with the rest timers they belong to (Training → Logging), and demo size (G8) is not built. Tests: `text_size` + a static wiring guard; the Settings browser check toggles Extra large and asserts the root font grows.
| ST9 | **Data safety screens** | `settings.js`, `portability/auto-backup.js`, `photos/library.js` | Backup status, last backup, restore, export; honest about what each does and does not carry (photos are device-local) | DONE | Settings → Data now states the **last manual backup** (Today / Yesterday / N days ago) and gives one calm warning at 7+ days or when none exists. The timestamp is root metadata (`lastBackupAt`), written only after the platform confirms a saved/started export — never after a cancel or failure — and it is not a setting, so it never appears in the settings registry. Automatic backup keeps its own status/time; progress photos stay device-local with the Measures zip. Restore remains the JSON import + the previous-import snapshot. Tests: `backup_status` (wording, ISO timestamps, stale line, junk) and a static wiring guard. |
| ST10 | **Destructive actions** | `settings.js`, `ui/confirm-modal.js` | Reset and delete-all behind an explicit two-step confirm with a plain description of what is lost; recoverable actions use Undo instead (§4.5) | DONE | Delete-all now requires typing DELETE after the first confirmation; the Data page shows every export beside it. Simple pages have a confirmed Reset to defaults with an Undo snackbar; Units is excluded so a reset cannot relabel history without conversion. |
| ST11 | **Notifications screens** | `settings.js`, `notifications.js` | UI and preferences only; delivery work is G5 in H3 | PARTIAL | Four toggles + two time pickers exist. The master switch is now `settings.notificationsEnabled` and survives reload (S-F5); no planned-day preference yet. Delivery is G5. |

### 14.5 Data rules

- Additive migrations only. A settings or profile schema change needs a
  migration, a backup path and an `AGENTS.md` note. A restore of a pre-change
  backup must load with defaults for any new key.
- Never silently reset a setting the user changed. New defaults apply only to
  new keys.
- Preferences the app reads at runtime keep one owning module each (§9).

### 14.6 Acceptance

- Change units in **3 taps or fewer** from the app's first screen; find any
  setting via search in **2 taps or fewer**.
- Every setting appears once in the registry; any other place that shows it is a
  labelled shortcut editing the same value.
- Every toggle and picker takes effect immediately, with no refresh.
- 320/390/412 px, light/dark, 200% text scaling, keyboard and screen-reader
  labels pass; rows are at least 44 px.
- **No clipped content.** At 320/390/412 px and at 200% text, every Settings row
  label, value and footnote is fully readable (`scrollWidth`/`scrollHeight`
  within the element); a 3–4 option segmented control is one line at default
  text and never escapes its control at 200%; the back control never overlaps
  the page title. `scripts/settings-components-browser-check.mjs` walks every
  real page and the profile panel and fails on any of these.
- Old backups restore cleanly; no setting lost in migration (tested).

### 14.7 ST1 settings inventory (H0)

Every key under `appState.settings` plus the settings-like values stored
elsewhere. **Class:** keep · merge · move · remove. Current location is the
settings card; "not shown" means the value has no Settings row.

| Key | Current location | Default | Owner / writers | Readers | Class |
| --- | --- | --- | --- | --- | --- |
| `name` | Profile card + hero | `''` | `settings.js`, `onboarding.js` | athlete profile, Home, briefing, share card | keep |
| `avatarDataUrl` | Hero avatar | `null` | `settings.js` (320px JPEG in state) | athlete profile, Home, import validation | keep; move bytes to IndexedDB later |
| `fitnessGoal` | Profile card | `hybrid` | `settings.js`, onboarding, plan library | recommendation fit, Hybrid Score, training context | keep; Profile owns it |
| `fitnessLevel` | Profile card | `intermediate` | `settings.js`, onboarding, plan library | recommendation fit, Hybrid Score | keep |
| `weightGoal` | Profile card | `maintain` | `settings.js` | recommendation fit, training context | keep |
| `equipmentTier` | Not shown | `gym` | `onboarding.js`, plan library | recommendation fit, training context | merge: derive from the active equipment profile |
| `weeklyFrequency` | Not shown | `some` | `onboarding.js` only | none | remove or revive; recommendations use real frequency |
| `sessionMinutes` | Not shown | `45` | `onboarding.js` only | onboarding only | remove or revive |
| `recoveryFeel` | Not shown | undeclared | `onboarding.js` only | none | remove (write-only orphan) |
| `onboardingComplete` | Not shown | `false` | `onboarding.js` | recovery gate, onboarding | keep (system flag) |
| `defaultBodyWeight` | Profile card "Body Weight" | `null` | `settings.js`, set mutations, CSV import | set mutations | merge into `bodyWeightLog` |
| `weightUnit` | Training card | `kg` | `settings.js`, onboarding | most surfaces | move to Units |
| `distanceUnit` | Training card | `km` | `settings.js`, onboarding | GPS, Home, dashboard | move to Units |
| `measurementUnit` | Not shown (Measures sheet only) | seeded from weight unit | `measurements-sheet.js` | measurements, Measures | move to Units |
| `weekStartDay` | Training card | `mon` | `settings.js` | every calendar surface via `calendarWeekStart` (Home rail, History, bodyweight, Pulse/analytics); program weeks stay Monday | move to Units; S-F3 closed by ST7 |
| `progressionIncrement` | Logging | `2.5` | `settings.js` | engine, session recap | keep |
| `previousValuesScope` | Logging | `all` | `settings.js` | workout | keep |
| `showPlateHints` | Logging | `false` | `settings.js` | workout | keep |
| `autoWarmupRamp` | Logging | `false` | `settings.js` | warm-up ramp | keep |
| `keepAwake` | Logging | `true` | `settings.js` | workout wake lock | move to Appearance and feel |
| `livePR` | Logging | `true` | `settings.js` | workout PR banner | move to Appearance and feel |
| `restPeriods` | Logging | `DEFAULT_REST_TIERS` | `settings.js`, rest presets | timers, rest duration | keep |
| `restOverrides` | Logging ("Reset remembered rests") | `{}` | `settings.js`, timers | timers, set sheet | keep |
| `restTimerEnabled` | Logging | `true` | `settings.js` | timers | keep |
| `restAlertSound` | Logging | `true` | `settings.js` | timers | move to Appearance and feel |
| `restAlertVolume` | Logging | `0.4` | `settings.js` | timers | move to Appearance and feel |
| `exercisePrefs` | Not shown (cockpit exercise options) | `{}` | `exercise-config.js`, `exercise-options.js` | set shape, exercise config, workout | keep (single owner) |
| `musclePriorities` | Not shown (Progress → Volume Guide → Priorities) | `{}` | `view-strength.js` | volume guide, muscle load | keep; fix the false "set in Settings" pointer |
| `targetWeight` | Not shown (Bodyweight view) | `null` | `analytics.js` | bodyweight, body metrics, Home card | keep; link from Profile |
| `rateGoal` | Not shown (Bodyweight view) | `null` | `analytics.js` | bodyweight, view | keep |
| `fastingDefault` | Fasting card | `16` | `settings.js` | fasting actions as fallback | merge into one fasting-goal owner |
| `theme` | Appearance | `dark` | `settings.js`, onboarding | boot, onboarding | keep |
| `palette` | Appearance | `midnight` | `settings.js` | theme, boot | keep |
| `hybridTraining` | Modules card | `true` | `settings.js` | modules, CSS | keep; move out of Modules (presentation, not a module) |
| `modules` | Modules card | not in defaults (`{}` = all on) | `modules.js` via `settings.js` | modules, CSS, filters | keep; declare in defaults |
| `equipment` | Equipment card | 5 core true | `equipment-profiles.js` projection; onboarding writes directly | recommendation fit, compare, engine | keep as derived; onboarding write is a defect |
| `bandWeights` | Equipment sub-card | `10/20/30` | `equipment-profiles.js` projection | engine, volume, load mode | keep as derived |
| `equipmentProfiles` | Equipment card | `[]` (v6 seeds one) | `equipment-profiles.js` | plate sheet, suggestions, fit | keep (source of truth) |
| `activeEquipmentProfileId` | Equipment selector | `null` (v6 seeds one) | `equipment-profiles.js` | plate sheet, suggestions, fit | keep |
| `reminderTime` | Notifications | `07:30` | `settings.js` | notifications | keep |
| `streakAlertTime` | Notifications | `20:00` | `settings.js` | notifications | keep |
| `notifWeeklySummary` | Notifications | `false` | `settings.js` | notifications | keep |
| `notifStreak` | Notifications | `false` | `settings.js` | notifications | keep |
| `notifMissedWorkout` | Notifications | `false` | `settings.js` | notifications | keep |
| `notifFastingStage` | Notifications (Fasting sub-block) | `true` | `settings.js` | fasting nudge | keep |
| `ui` | Not shown (Home/Progress Customize) | normalized empty (v12) | `ui/customize.js` | customize, progress dashboard, analytics | keep |

**Settings-like values outside `appState.settings`:**

| Value | Current location | Class |
| --- | --- | --- |
| `state.thresholdPaceSeconds` | Settings → Training; written by analytics | move into Units (or a typed descriptor) |
| `state.healthConnect.stepGoal` | Settings → Health Connect | move into Health settings |
| `state.prGoals` | No Settings row | keep for now; no owner review |
| `state.profileSections` | Defaulted, never read | remove (dead) |
| `state.dashboardTiles` | Home drag-drop registry | keep only if the registry stays; otherwise remove |

### 14.8 H0 findings (Settings/Profile)

These are verified defects, not design preferences. Data-safety findings are
P0 and must be closed before H1's acceptance is claimed.

| ID | Finding | Evidence | Severity | Target |
| --- | --- | --- | --- | --- |
| S-F1 | **Fixed 24 Nov (#319):** onboarding now writes its equipment answer through `applyActiveEquipment`, so boot reprojects the profile without reverting it. | `equipment-profiles.js`, `onboarding.js`, `tests/equipment_profiles.test.js` | Resolved | H1 / ST5 |
| S-F2 | **Fixed 24 Nov (#319):** both readers use `latestWeighIn`, which orders by date and still accepts legacy undated readings. Back-dated entries no longer become current. | `metrics/bodyweight.js`, `workout/set-mutations.js`, `settings.js`, `tests/bodyweight_current.test.js` | Resolved | H1 / ST5 |
| S-F3 | **Fixed 27 Nov (ST7):** every calendar surface now resolves `settings.weekStartDay` through one rule (`calendarWeekStart`), the change repaints immediately, and the weekly-summary notification lands at the athlete's week end. Program weeks stay Monday plan indices. | `js/dates.js`, `js/analytics/weekly-aggregate.js`, `js/app.js`, `js/settings.js`, `tests/week_start.test.js` | Resolved | H1 / ST7; one calendar-week owner + tests |
| S-F4 | **Fixed 24 Nov (#321); superseded by ST6 27 Nov:** the switch used to convert stored weights behind a confirmation and recovery copy. Storage is now canonical kilograms, so the switch rewrites nothing and needs neither. | `metrics/weight-unit.js`, `settings.js`, `tests/week_start.test.js`, `tests/canonical_weight.test.js` | Resolved | H1 / ST6 |
| S-F5 | **Fixed 24 Nov (#319):** `settings.notificationsEnabled` is the persisted master switch; a granted OS permission alone never arms reminders, and switching off cancels the native alarm. | `state.js`, `notifications.js`, `settings.js`, `tests/notifications.test.js` | Resolved | H1 / ST11 |

### 14.9 Settings & Profile rebuild — Phase 0 audit (25 Nov 2026)

**Status: SUPERSEDED — delivered in §14.10–§14.13.** This section is the Phase 0
audit record, not a pending decision. The full setting-by-setting
matrix, entry-point audit, proposed 13-row IA, profile-field map and
dead/duplicate/conflicting list live in
`docs/audit/settings-profile-rebuild-audit.md`.

- **48 settings keys** under `settings.*` all map to a page; 3 settings-like root
  values (`thresholdPaceSeconds`, `prGoals`, `healthConnect.stepGoal`) need a
  registry descriptor that can point outside `settings`.
- **Entry points:** Home avatar → Profile → gear → Settings modal. The Home
  sliders button opens **Customize Home**, not Settings. No `/settings` or
  `/profile` URL exists, no PWA shortcut, no cockpit gear and no browser back
  through Profile.
- **Dead stores:** `settings.recoveryFeel` (write-only), `state.profileSections`
  (never read), `state.dashboardTiles` (legacy Home-layout store beside
  `settings.ui.home`). `weeklyFrequency`/`sessionMinutes` are written by
  onboarding and read nowhere.
- **Duplicates/conflicts:** `defaultBodyWeight` vs `bodyWeightLog`;
  `fastingDefault` vs `fastingSession.goal`; `equipmentTier` not re-derived;
  `equipment`/`bandWeights` projections; theme+palette will migrate in Part B;
  the requested module vocabulary (strength/running/analytics/wellness) does
  not match the stored `running`/`fasting`/`health`/`recovery` switch ids.
- **Missing for the requested IA:** height/DOB/sex/training-start fields,
  date/time/number/pace formats, last-backup timestamp, Watches, AI Coach and
  Strava. No current calculation uses height/sex/DOB, so storing them would be
  display-only until a formula exists.
- **Proposed top level (13 rows + profile card + search):** Training (Workout,
  Timer alerts, Plan & schedule, Reminders) · Set once (Units & language,
  Equipment, Look & Home, Modules) · Connections (Watches, Integrations, AI
  Coach) · Data & backup · About.
- **Decisions requested:** remove/revive the four dead stores; where
  `fastingDefault` lives; whether PR goals live on Profile or Workout; add
  height/DOB/sex now or later; add format keys now or defer; show or omit
  Watches/AI Coach/Strava; derive equipment tier; confirm the pushed-route tab
  bar behaviour.

Phase 1 starts only after approval: navigation + `/settings` route +
redirects + hidden tab bar + Settings shell. Phase 2 adds the typed registry,
store, validators and migrations; no control renders before those exist.

### 14.10 Settings & Profile rebuild — Phase 1 (navigation shell)

**Status: DONE for the navigation slice.** No setting was moved or removed; the
old cards remain inside the route until Phase 4 replaces them.

- **Home header:** the avatar is gone. A 48px gear opens Settings directly; the
  sliders button still opens **Customize Home** and is the same Home-layout
  control that will live under Look & Home.
- **Route:** full-screen `#/settings` with a 48px back chevron labelled **Home**.
  The hash token is the `/settings` route because the app is a static PWA
  (GitHub Pages sub-path + Android WebViewAssetLoader); a History-API path
  cannot be refreshed without a server rewrite. `#/settings/profile` is the
  Profile sub-page.
- **Profile:** reached only from the Settings profile card. The old
  `open-profile` action and `#profile` hash redirect to `#/settings/profile`.
- **Tab bar:** hidden on Settings and Profile, restored on Home.
- **Back:** browser/system Back and the chevron pop one level
  (Profile → Settings → Home) and restore Home's scroll position.
- **Profile content:** the existing athlete profile renders into the Settings
  sub-page (`settingsProfileContent`) with its own back control; no second data
  store.

**Not done yet:** the 13-row IA, registry renderer, search index, validators,
gym-profile sub-page, contextual workout sheet, deep links into individual
settings, and visual redesign. Those are Phases 2–6. **Known decision:** the
brief writes `/settings`; the implemented token is `#/settings` for static
hosting. Approve the hash or add a server/404 rewrite before Phase 6.

### 14.11 Settings & Profile rebuild — Phase 2 (registry + store)

**Status: DONE for the registry/store/migration slice.** No card was rewritten
and no stored key was deleted.

- **Registry:** `js/settings/registry.js` now has **57 descriptors** covering all
  48 `settings.*` keys, the three settings-like root paths
  (`thresholdPaceSeconds`, `prGoals`, `healthConnect.stepGoal`) and the three
  legacy stores (`recoveryFeel`, `profileSections`, `dashboardTiles`, marked
  `deprecated`). Every renderable entry has a section/page in the 13-row IA,
  keywords, type/default and a summary formatter; entries may declare
  `visibleWhen` and `enabledWhen` with a one-line disabled reason.
- **Store:** `js/settings/store.js` is the validated write path: `get`, `set`,
  `setMany` (atomic), selector `subscribe` by key/page/section, `describe`
  (value/visible/enabled/reason/summary), `resetPage` with a returned undo
  snapshot, `restore`, and `snapshot`. Writes persist through the existing
  `saveStateToLocalStorage`. Cross-tab `storage` events copy registered setting
  values only — never training history — into the live state.
- **Migrations:** `snapshotBeforeMigration` writes the exact pre-upgrade bytes
  to `<state>_pre_migration` before any ordered migration runs. Import already
  writes its `<state>_backup` before replacing live data.
- **Tests:** `tests/settings_store.test.js` covers validation-before-mutation,
  atomic batches, root paths, selector subscriptions, reset/undo, cross-tab
  isolation and the migration snapshot. The registry test now asserts every
  default passes its validator and every summary is throw-free. `npm test`
  passes 2,709 tests.
- **Not done yet:** the existing cards still write `appState` directly; Phase 4
  switches them to the store. The remaining Phase 0 decisions (dead-store
  removals, `fastingDefault` home, PR-goal home, optional personal fields,
  format keys, Watches/AI Coach/Strava, equipment-tier derivation) are still
  open.

### 14.12 Settings & Profile rebuild — Phase 3 (shared components)

**Status: DONE for the component layer.** No page was rebuilt; Phase 4 composes
these components into the 13-row IA.

- `js/settings/components.js` is the one builder set: `settingsPage`,
  `settingsGroup`, `settingsRow`, `toggleControl`, `segmentedControl`,
  `stepperControl`, `sliderRow`, `timeControl`, `textControl`, `selectList`,
  `pickerSheet`, `dangerRow` and `mountCollapsingTitle`.
- Rows are 64px with a 36px rounded-square icon tile, inset hairline dividers,
  a one-line truncated summary, a chevron only for drill-downs, and an explicit
  disabled reason. Toggles keep a 48px hit area around a 42×24 track; segmented
  options are 44px; steppers, inputs, time fields and the back control are 48px.
- `css/settings.css` uses the app's existing semantic tokens only (no hex/rgb),
  is linked in `index.html` and hand-listed in the precache CORE set.
- `tests/settings_components.test.js` pins structure, escaping, accessible
  names, the disabled contract and the no-literal-colour rule. A new
  `settings-components-browser-check` renders the real module at 320/390/412 in
  light/dark, measures every target and proves the title collapses.
- **Not done yet:** no user-facing page uses the components; Phase 4 replaces
  the legacy cards. The Phase 0 decisions remain open.

### 14.13 Settings & Profile rebuild — Phases 4–8 (pages, profile, links, data)

**Status: implemented and browser-checked.** The legacy cards are gone; the
Settings route now renders the 13-row IA from the registry and shared components.

- **Top level:** profile card, instant search and the five groups (Training,
  Set once, Connections, Data, About) → 13 pushed pages.
- **Pages:** Workout, Timer alerts, Plan & schedule, Reminders, Units &
  language, Equipment, Look & Home, Modules, Integrations, Data & backup,
  Watches, AI Coach and About. Rows use live summaries and dependency rules;
  equipment, Health Connect and backup actions keep their existing owners.
- **Profile (Phase 5):** the existing athlete page now leads with editable
  Identity, Body metrics and Training goal groups (name, weigh-in, height, DOB,
  sex, target/rate, goal/experience) plus links to weight history and Measures.
  Schema v17 adds those optional fields as null; nothing is estimated.
- **Search + links (Phase 6):** search matches labels/keywords across the
  registry, shows the page path and opens the exact setting with a pulse.
  `#/settings/<page>/<anchor>` restores the page and row on refresh. The active
  workout has a 48px gear that opens a workout settings sheet (rest timer, plate
  hints, warm-up, keep-awake, PR banners, active gym) and returns with the
  session intact.
- **Equipment (Phase 7):** multiple profiles with kit, bar/plates, pair counts,
  dumbbells, machine stacks and bands; one active profile, switchable from the
  workout sheet. Per-exercise rest overrides show Default vs Custom with a
  one-tap revert; other exercise defaults remain editable from the exercise card.
  Each simple page ends with a confirmed **Reset to defaults** and an Undo
  snackbar; Units is excluded because a unit reset must go through conversion.
- **Data & backup (Phase 8):** export JSON/CSV/context, import backup/CSV/FIT,
  auto-backup status, storage used, and a typed `DELETE` confirmation for the
  danger zone. Import still writes its pre-import backup and migrations keep the
  pre-migration snapshot.
- **Evidence:** `settings-nav-browser-check` covers every page, search, units,
  module gating, equipment, data and Health Connect; `settings-navigation`
  covers routes/back/scroll; `settings-contextual` covers deep links and the
  workout sheet; `settings-components` measures the component contract.
- **Remaining:** visual snapshot matrix and the final a11y/contrast pass for the
  full theme engine (Part B), plus the Phase 0 dead-store removal decisions.

## 15. Home (H2)

Source of truth for intent: §3 "Home is a decision surface". Verify what exists
first.

| ID | Item | Owner | Target behaviour | Status | Evidence / gap |
| --- | --- | --- | --- | --- | --- |
| HM1 | One-tap start with preview | `home/today-card.js`, `workout/session-preview.js`, `train/train-landing.js` | Today card shows the planned lifts with target and last-time numbers; one Start/Resume/Review action; start a fresh strength session from cold open in one tap | DONE | `sessionExercisePreview` resolves the same `liftTarget` and dated history the cockpit uses. UX2 brings Start above the week rail and opens the live cockpit in one tap (was two); `home-today-browser-check` verifies the clock, durable in-progress status, reload/Resume, correct day and the 320/390/412 px light/dark layout. Run-only retains explicit tracking/logging. |
| HM2 | Move a day (G1) | `schedule/week.js`, `home/week-strip.js`, `home/move-day-sheet.js` | Reschedule a planned workout from the day cell without editing the plan; attribution uses the real date; Undo | DONE | Free dates only in the current calendar week: `state.weekSchedule[weekStart][day] = date` moves the plan; Home/Train/cockpit resolve the scheduled day for a date; the old weekday reads rest, occupied/past dates are disabled with a reason, and the shared undo bar restores the override. Logged work keeps its stamped date. Logic and UI are covered by `tests/week_schedule.test.js` and `scripts/move-day-browser-check.mjs` (390/320). Replace/keep-both for an occupied target stays with G3. |
| HM3 | Strength this week | `home/hybrid-dashboard.js` | Sessions, sets and volume vs the same weekdays last week, plus this week's PRs; one line each; links to the owning Progress surface | DONE | Sessions, sets, elapsed volume delta, top e1RM change and PR count render on separate lines. The card now opens the Progress hub scrolled to the Main exercises band (`data-scroll-target`), whose “All N lifts” sheet is the PG5 index — no route to the legacy Strength screen. The browser check asserts the landing. |
| HM4 | One strength insight | `home/strength-insight.js`, `home.js` | A single "because" recommendation from strength data (stalled lift, under-trained muscle, deload cue), never contradicting the plan or a recovery warning | DONE | One line: a planned deload week, else the first stalled planned lift (decision owned by `computeDiagnosticForLift`, the same rule as the cockpit badge), else the previous generic insight. It never replaces a warning/caution line and is suppressed while the overtraining escalation is on screen; `tests/home_strength_insight.test.js` pins the precedence and the engine-driven stall. Under-trained-muscle wording stays with A2's volume guide. |
| HM5 | Quick actions | `index.html`, `home.js` | At most three: empty workout, log a past session (G3), and one contextual action | DONE (G3 deferred) | The three Home shortcuts are now **Empty workout · Weight · History**: Run moved to Train's Quick start (the surface that owns starting an activity), so Home is about starting/recording, not browsing. "Log a past session" stays in History until G3 lands. The module switches still hide the Train Run/Walk offers. |
| HM6 | Honest states | `home/today-card.js`, `home/week-view.js` | Rest day, no plan, first run, offline, partial data: each distinct and useful | DONE | Ready/rest/in-progress/completed/unresolved/no-plan/past-week empty were already distinct. Added an explicit **first session** state (no completed work anywhere), moved the offline note into the card head so it is visible while collapsed, and made a one-signal readiness read say "limited signal" instead of presenting it as settled. `home_today_card` tests pin all three; Home Today browser check passes. |
| HM7 | No duplicate metrics | `home/dashboard-model.js`, `week-strip.js`, `hybrid-dashboard.js`, `bodyweight-card.js` | Audit Home for the same figure shown twice or by two owners; also confirm there is one readiness surface and one owner (HY6) | DONE | One owner per figure: readiness → the Today card's guidance (and the recovery detail); bodyweight + delta → the bodyweight card; weekly volume, sessions and working sets → the Strength week card; planned sessions → the week rail. The coach is advisory only (fasting, load/ACWR, streak) and hides while the overtraining card is up. `tests/home_metric_ownership.test.js` pins the rule; `home-today-browser-check` still passes. |
| HM8 | Readiness on the collapsed card | `home/today-card.js`, `css/styles.css` | The day's readiness read must be visible without opening Today, and state confidence honestly | DONE | A 44px `card.readiness` row (score + confidence-aware status + the limiting signal when ≥2 signals; full list in the detail). Guidance is advice only, so the score has one owner. Links to `recovery-score` only while the Recovery module is on. Tests: `home_today_card` (present/absent, limiting, module gating), `home_metric_ownership`, and the browser check at 320/390/412 (named, 44px, reachable, still inside the first viewport). |
| HM9 | A coach line that answers | `home.js`, `home/dashboard-model.js`, `brain/coach-qa.js`, `index.html` | No filler line; the delivered ask-the-coach feature must be reachable | DONE | `pickTopInsight` returns `null` when there is no story (only an empty profile gets a prompt). Precedence: warning → strength stall/deload → the briefing's streak-at-risk → its memory line → nothing. Two 44px chips answer into `#coachAnswer` with `aria-live`; the line yields (chips stay) while the overtraining card is up; the card hides for a past week/picked day and clears a stale answer. Tests: `dashboard_model`, `home_metric_ownership`, browser check (chips, group, 44px, real answer). |
| HM10 | Daily check-in, one tap | `index.html`, `js/home.js` | The one readiness input the athlete supplies must be reachable on a training day; no duplicate destination tile | DONE | Quick actions are Check-in · Empty workout · History. The check-in reuses `open-wellness-checkin`, shows `✓ Done today` from `readiness.available` (today only), and carries `data-module="recovery"`. The Weight tile only duplicated the bodyweight card. Tests: `home_analytics_hierarchy`, browser check (44px, done state, opens the form, module-off hides it). |
| HM11 | Session size and what's next | `home/today-card.js`, `home/week-strip.js`, `js/home.js` | Say what today costs and name the next planned session | DONE | Today meta ends with `N lifts · M sets` from the same `sessionExercisePreview`/`liftTarget` (deload honoured; run days keep their prescription; no invented duration). `strip.nextPlanned` names the first planned date AFTER today (`Next up: Thu 6 Aug · Lower B`), today is never repeated, a past week shows none. Tests: `home_week_strip`, `home_today_card`, browser check both strings. |
| HM12 | Bodyweight verdict | `home/bodyweight-card.js`, `metrics/bodyweight.js` | State whether the rate is on pace, and how old the weight is | DONE | `bodyweightCardText` (pure) shows latest · age when 7+ days stale · rate · `rateStatusLabel` verdict · goal. The wording moved into `metrics/bodyweight.js` so Progress cannot drift; no corridor means no verdict. Tests: `home_bodyweight_card` (on pace, slower, no corridor, stale, empty). |
| HM13 | First-run state | `js/home/dashboard-model.js`, `analytics/logged-days.js`, `index.html` | A brand-new athlete gets one honest start, not four dash cards | DONE | `showHomeFirstRun` gates on no dated training, no stored training of any kind, no weigh-in and no saved customization; `#homeFirstRun` replaces the hybrid pair + bodyweight card. `hasAnyStoredTraining` is the one owner (and the Today card's private copy is gone). Tests: `home_first_run`, browser check (shown/hidden, 44px action). |
| HM14 | Rest survives the tab switch | `js/timers.js`, `home/rest-pill.js`, `index.html` | A running rest must be visible and returnable from Home | DONE | `readRestSnapshot()` is a pure read (expired/stale/malformed/foreign-version refused; never restores). `#homeRestPill` renders it; the cockpit's 250 ms tick updates the same clock and the completion branch hides it. No second timer. Tests: `rest_timer_persistence` + the browser check (shown, clock, aria, returns to Train, finished rest shows nothing). |
| HM15 | Backup trust on Home | `portability/backup-status.js`, `js/home.js`, `js/settings.js` | The only durable copy of local data must be nudged for where it matters, without nagging | DONE | `backupNudgeFor` shows only on a build without `HybridAutoBackupBridge`, for real data, 14+ days stale (never: after 21 days of use), and is dismissible for 30 days (`backupNudgeDismissedAt`, presentation-only). A successful export dispatches `app:backup-exported` and drops it. Tests: `backup_nudge` + the browser check (age, 44px, dismissal persisted, silent with the native bridge). |
| HM16 | Dead Home surfaces removed | `js/dashboard.js`, `home.js`, `home/today-card.js` | No renderer/state that nothing displays | DONE | The dormant At-a-Glance tile registry (557 lines) and its drag/hide helpers are deleted (the deprecated `appState.dashboardTiles` store stays for migrate/compat); `card.score` and the two `style.display='none'` lookups for removed elements are gone. `tests/home_analytics_hierarchy` pins the deletion. |
| HM17 | Safety banner is one row, Today still fits | `index.html`, `js/home.js`, `js/home/today-card.js`, `css/styles.css` | The overtraining escalation is a ~64px summary (title + "tap for the signals") with the advice, signal chips, one filled deload action and a quiet dismiss in a disclosure; the duplicated medical disclaimer is gone. On a warned ready day at 390×844, Today's title, size line, compact lift preview and Start are fully above the nav. | DONE | `home-today-browser-check` warning fixture (dated load EWMAs, no session today) at 320/390 × default/200%: banner 66px, Today bottom 539 vs nav 754, exactly one filled action, text unclipped; light/dark; ready/rest/in-progress/completed/no-plan/first-run covered. |

**One weekly-progress rule (UI review Slice 5).** Home (its rail and Today
card), Plans, Pulse and Week in Review ask the same question and now share one
answer: `js/analytics/plan-progress.js` (`plannedDayProgress`) is the only owner
of "did the plan happen on this date?". The rule is **modality-aware** — a planned
lifting day needs strength work, a planned run day needs a non-walk run, and a
hybrid day is logged when either required component exists. A walk never
satisfies a run day and a run never satisfies a lifting-only day; that activity
stays real in History/Today. `logged` means required work exists; `finished`
means the strength session was explicitly Finished (or a run-only day has its
saved run). The vocabulary is fixed: Home shows "N of M logged" and "N of M
finished" (the former is shown only when the counts differ), Plans reports "N of M sessions finished this week", Pulse reports "N
of M planned days logged" against the planned days that have elapsed, and Week
in Review's **Planned days logged** fraction and percentage share the elapsed
denominator. Home's Today card keeps the planned session startable when only
off-modality work is logged and names that work ("run already logged today").
A moved day is evaluated on its target date (`scheduledDayForDate`), never its
old weekday. `workout/planned-session.js` is the one planned-day classifier;
`schedule/week.js` `hasPlan` reads it, so "No structured run" is rest and a
walk-only label is not a Run Day. `strengthSessionTitle` and the completed-day
title rule are shared by History, Home's Today card and Home's day recap: a
strength-only record never claims an unlogged run, and a run-only record never
claims the lift.

**Acceptance:** Home answers "what should I do today?" without scrolling; no
metric appears twice; hybrid cards stay hidden when Hybrid training is off;
Part H flows do not regress.

## 16. Progress restructure (H4, first half)

### 16.1 What exists

- One range-driven dashboard: **Pulse** (always the current calendar week), then
  bands: Balance, Muscles, Main exercises, Endurance, Body, Fasting, Reviews.
  One range control, four chips. `Customize Progress` has per-band switches and
  keyboard reorder.
- The four legacy domain cards were retired because they were a second
  dashboard. The **footer** — the trailing "More detail" list plus five quiet
  links — was removed on 25 Nov 2026: History and the “how this is calculated”
  note are header icons, the recaps are one Reviews row, and every other
  destination is the detail behind its band.
- Other destinations reached from the tab: Measures and Photos (behind Body),
  Training Report (30 days or 12 months), Review → Stats with the seasonal Year
  in Review, the exercise drilldown, the Muscles detail screen.

The roadmap text has no literal "More detail" section. Treat that bottom
section on the live tab as the footer plus any other trailing destinations.
**PG1 finds out exactly what is there.**

### 16.2 Problem

A trailing "More detail" list is a dumping ground: destinations are cut off from
the question they answer, the same recap is reachable under several names
(Reports band, Training Report, Week in Review, Review → Stats, Year in Review),
and the list is easy to miss under the fixed bottom nav.

### 16.3 Principle

**Every destination has exactly one home, and that home is the band whose
question it answers.** Nothing is listed in a generic bottom section. A path
from Progress to any piece of evidence is at most two taps. A drilldown extends
a band; it never restates the Overview headline as a second dashboard (the
reason the legacy domain cards were retired).

### 16.4 Proposed structure

| Layer | Content | Rule |
| --- | --- | --- |
| **Overview** | Range control · Pulse · bands | Each band: one headline, one chart, one "because"/action. Nothing else |
| **Band detail** | Opened from the band header (whole header tappable, 44 px, "Details" affordance on every band) | Holds every extra chart, table and list the band currently pushes to the bottom. Inherits the range and shows its label |
| **Reviews** (one surface) | Week · Month · Year recap with Share | Merges the Reports band, Training Report, Week in Review, Review → Stats and Year in Review. Year is always reachable; the Dec/Jan banner promotes it. Legacy route IDs keep working |
| **Records** | PR table and timeline (A6) | One row, not a footer list |
| **History** | Header icon on Progress | Already a first-class destination; it leaves the footer |

Destination map (verify, then adjust):

| Today | New home |
| --- | --- |
| History | Header icon (also from Home and Train) |
| Week in Review, Training Report, Year in Review, Review → Stats | Reviews surface (Week \| Month \| Year) |
| Measures, Photos | Body band detail |
| Exercise drilldown, "all exercises" | Main exercises band detail (searchable All lifts list, favourites first (G7), sort by recent / PR / stalled) |
| Muscles detail, body map | Muscles band detail |
| Hybrid balance detail | Balance band detail (hidden when Hybrid training is off) |
| Any other trailing item | Assigned in PG2; if no band owns it, it is removed or moved to Settings |

Strength-first default order (Hybrid training off): Pulse → Readiness → Main
exercises → Muscles → Body → Reviews. Balance, Endurance and Fasting stay out of
the way when their module is off and return in their usual place when on.
Existing saved band choices keep working (`PROGRESS_CARD_ALIASES` pattern).

### 16.5 Work items

| ID | Item | Owner | Target behaviour | Status | Evidence / gap |
| --- | --- | --- | --- | --- | --- |
| PG1 | Inventory | `analytics/views/view-progress-hub.js` | List everything under the bottom "More detail" section and every Progress destination: label, target screen, route ID, owning module, how many taps from landing, duplicates | DONE | Inventory in §16.7: 22 entries; the five fixed footer links sit outside the existing guard arrays. |
| PG2 | One home per destination | `analytics/views/view-progress-hub.js`, `progress-landing.js` | Classify each PG1 entry: attach to a band, merge into Reviews, promote to Records, move to Settings, or retire. No entry left unassigned | DONE | `js/analytics/progress-sections.js` is the one registry; the footer and "More detail" list are gone. Reviews is one Week \| Month \| Year row, History is the header icon, and `tests/progress_registry_guard.test.js` fails on any unregistered section/destination. |
| PG3 | Band-header drilldown | `analytics/views/band-kit.js` | Same pattern on every band; extra content moves from the Overview and the footer into the band detail | DONE | Every band with a detail renders its whole header as a 44px "Details ›" control; the detail inherits the range (header chip) and Back scrolls to the originating band (`data-band-origin`). The browser check asserts the chip and the restored position. |
| PG4 | Reviews surface | `views/view-weekly-review.js`, `views/view-reviews.js` | One Week \| Month \| Year recap surface replacing the duplicated recap entries; the share card still draws from the same models as the screen | DONE | The hub's Reviews row and the screen now speak the same three periods. Week = the weekly story (stats, adherence, PRs, focus, share) + Streak + Goal progress; Month = the Training Report (month / trailing 12 months) + the Consistency Log; Year = Year in Review (seasonal) + the always-available year calendar. The duplicated Overview block was removed (it re-stated the weekly story), and the share card still draws from `buildWeeklyReview`. Legacy contexts open the period they name (`weekly-review`→Week, `monthly-report`/`weekly-summary`→Month, `year-review`→Year, `progress`/`streak`/`goal-progress`→Week); only Week follows the shared week navigator. Tests: `review_tabs` (period bar, aria-pressed, legacy names) and the Week render guard; the Progress-hub browser check drives all three tabs. |
| PG5 | All lifts index | `views/view-exercises.js`, `analytics/exercises-summary.js`, `analytics/all-lifts-sheet.js` | Searchable list of every lift with last performed, e1RM trend and stall flag; opens the exercise detail | DONE | “All N lifts” opens a searchable sheet over the SAME rows the band built: name, sessions, best e1RM, window change, last performed, PR badge and a **flat** badge (≥3 sessions with no e1RM improvement in the selected range — a window fact, not the engine's per-program PROGRESS CHECK). Search filters live with an honest “N of M” count, and a row opens the existing exercise drilldown. `tests/all_lifts.test.js` + `scripts/all-lifts-browser-check.mjs`. |
| PG6 | Records row | `strength/records.js`, `set-records.js`, `strength/pr-index.js`, `analytics/records-sheet.js` | PR table and dated feed (A6) | DONE | “Records →” opens one sheet with the all-time best e1RM per lift (date and PR count) and the dated PR feed, both from `buildRecordIndex`; Year in Review now reads the same collector. Search filters table and feed; a row opens the exercise drilldown. `tests/pr_index.test.js` + `scripts/records-browser-check.mjs`. |
| PG7 | Strength-first defaults | `ui/customize.js`, `customize-sheet.js`, `progress-dashboard.js` | Order per §16.4; Customize lists each band's detail switches; hidden modules are labelled "module off", not "no data" | DONE | Default order is Pulse → Readiness → Main exercises → Muscles → Body → Reviews, then Balance/Endurance/Fasting. Customize reads the registry for top-level rows and indented detail switches, keeps the reorder column at one x, and disables module-off rows with "module off" copy. Saved old orders preserve their position (`reports` → `reviews`); a pre-band `recovery` hidden choice maps to the Readiness band. |
| PG8 | Navigation contract | `analytics/navigation.js`, `analytics.js` | At most 2 levels to any evidence; origin-aware Back; scroll position and range preserved; range label on every drilldown; last row clear of the fixed bottom nav | DONE | Band-origin Back returns to and scrolls to the originating band; every detail shows the inherited `Progress · <range>` chip; the last band still clears the fixed nav. The browser check asserts all three. |
| PG9 | Overview concision | `views/view-progress-hub.js`, `analytics.js` | Move secondary charts and tables out of the Overview into band detail; keep the Overview scannable in one screen of scrolling per three bands | DONE | Slice 2 completed the split: the Main exercises band keeps its stall list and ranked rows but the rep-range/effort mix moved to the Strength detail (`#strengthMixSection`); Muscles keeps one chart + legend and its ranked rows + period body map moved to the Muscle load detail (`#muscleLoadMap`, range-labelled above the weekly recovery rows); the Body band keeps the weight chart, entered body fat and a **Measurements (N) →** action while the site strip, photo library and site table stay in Measures; Endurance keeps its bars/stats and lost its duplicated 12-week day grid + table (the G4 year heatmap owns day-level history); the four duplicated `Show data` tables were removed from those bands. Measured at 390px: 2,365px total (2.80 screens, from 3,541 / 4.2), max band 409px; at 320px 2,450px (2.90 screens, max 435px Pulse). The Progress-hub browser check now ratchets total ≤ 3.15 screens and no band > 470px at 320/390/412, and asserts the moved evidence in its new home. |
| PG10 | Readiness home | `analytics/readiness.js`, `analytics/readiness-band.js`, `views/view-readiness.js`, `progress-sections.js`, `dashboard-model.js`, `view-recovery.js` | A designated headline metric with no Progress home gets a today-scoped band; Home, Progress and Recovery read ONE score | DONE | `buildReadinessSnapshot` is the only readiness calculation (ratcheted by `readiness_single_owner`); stale sleep/HRV are excluded. The band is module-gated on Recovery, names today's real date, shows the score, confidence, limiting signal and the signals that scored, offers the check-in when it is missing, and its header opens Recovery & load. Recovery Stats no longer recomputes with stale sleep; the wellness-only chart is renamed **Check-in score trend**. Tests: `readiness_snapshot`, `readiness_band`, `readiness_single_owner`, the Progress dashboard/registry/customize fixtures, and the Progress-hub browser check (score, empty check-in, `Progress · Today` chip, module off). |
| PG11 | Filter and control honesty | `progress-dashboard.js`, `views/view-progress-hub.js`, `analytics.js`, `index.html`, `ui/customize.js` | A control must change the surface it claims, keep keyboard focus, and state what changed | DONE | The modality filter renders the other modality as a collapsed headline row (never a vanished band) and `expand-band` returns to All. Range/focus/grouping re-renders restore focus to the pressed chip and announce the change from a persistent `#analyticsAnnouncer` live region. “Nothing is logged yet” is gated on the composer's `hasAnyData`, so a weigh-in-only athlete no longer sees it above a real Body band. Share rows moved to `progressShareRows`/`NO_SHARE_BANDS` with a coverage guard; the dead `muscleLoadDetail` switch and unused `progressSectionVisible`/`showRunning` were removed. Tests: `progress_focus_collapse`, `progress_share_rows`, `progress_dispatch`, and browser assertions for collapse/expand, focus retention and announcements. |
| PG12 | Body map ownership | `home/session-muscles.js`, `session-recap.js`, `home/body-heatmap.js` | One muscle-credit reducer; the map appears where a session is reviewed | DONE | `buildSessionMuscles` now uses `isValidWorkingSet` (warm-ups and invalid completed rows excluded), matching tonnage/analytics. The recap no longer keeps its own credit loop: the finish recap and History detail Summary render the same body map, and Breakdown keeps the bar list as the text alternative. Tests: `session_recap` (recap credits byte-match the map; strength Summary has a map, run-only does not) and `session_summary`. The relative-intensity legend/caption and the share-image map are PG15. |
| PG13 | Period totals + drill controls | `analytics/range-summary.js`, `views/view-progress-hub.js`, `exercises-summary.js`, `views/view-exercises.js`, `exercise-detail.js`, `views/view-strength-entity.js`, `strength/set-records.js`, `views/view-body.js` | Answer "what did this period add up to?", make a record reach its workout, and let the exercise chart switch metric | DONE | One `range-summary` roll-up drives a four-cell hub row (Sessions · Time · Volume · Sets); Volume opens the tonnage screen, an empty period renders no row, and a session with no recorded time is named rather than counted as zero. The exercise chart switches e1RM / top load / volume / reps (time/distance for holds/carries) from existing per-session fields; top load is the heaviest working set. Set records carry `activityId` and open the exact workout. The Main exercises sparkline is anchored to the lift's all-time best (never its own range) and stays decorative. The Body band opens the entered body-fat trend. Tests: `range_summary`, `exercise_metric_switch`, `exercises_view`, `exercise_detail_records`, and browser assertions for the summary row, metric switch and body-fat link. |
| PG14 | Comparison + consistency | `analytics/endurance.js`, `views/view-endurance.js`, `analytics/muscles.js`, `views/view-muscles.js`, `views/view-weekly-review.js` | Draw the equal-length previous period, not only a sentence; give consistency a shape | DONE | Endurance draws the previous window as a muted bar per bucket; Muscles draws a dashed previous-TOTAL line behind the stack. Both align from the end, are named in the aria label, and share the current bucketing. Review → Month adds a 12-week sessions bar chart above the Consistency Log (sessions per calendar week; the exact table stays). Tests: `endurance_model`/`endurance_view`, `muscles_model`/`muscles_view`, `review_consistency_chart`, and browser assertions. |
| PG15 | Heatmap honesty + share image | `home/body-heatmap.js`, `home/session-summary.js`, `home/week-view.js`, `views/view-pulse.js`, `views/view-muscle-load.js`, `session-recap.js`, `share/workout-share.js`, `css/tokens.css` | Make the map's relative shade explicit, accessible and themeable; use it on the shared session image | DONE | Every site passes a caption naming its reference; the legend reads Less · Some · More · Most; regions carry a `<title>`; the inner SVGs are aria-hidden so the group label is the one announcement. The heat ramp moved to `--heat-0..4` (canvas falls back via `js/theme/tokens.js`), and the workout share card draws the same front/back map with `Path2D` (omitted when unsupported). Tests: `session_summary` (caption, aria-hidden, level/class parity), `workout_share` (map travels with the summary and is drawn), and the Progress/Home browser checks. |
| PG16 | Recovery & Load refresh | `views/view-recovery.js`, `css/recovery.css`, `css/analytics.css` | Replace the legacy inline-styled screen with token components; keep every number and the check-in behaviour | DONE | The screen is a presenter over the readiness snapshot + recovery/load models. `rec-*` components use semantic tokens only; tone classes carry ink and border; the check-in selection is `aria-pressed` markup (no inline colour parsing), the sleep field is labelled, and every control is 44px. `screenTabBar` tabs gained `min-height: var(--touch-target)` for all screens. The Progress-hub check asserts the hero/ring, zero raw inline colours, 44px controls and a persisted check-in at 390/320. `view-recovery.js` shrank from 662 lines of inline styles to a component-based presenter; theme literals fell again. |

### 16.6 Rules and acceptance

- Legacy route IDs and saved Customize choices survive (migration test).
- Calendar-week attribution, the single range vocabulary (`analytics/ranges.js`),
  the modality-aware planned-day rule (`analytics/plan-progress.js`) and the
  no-paywall guard test stay unchanged.
- No metric appears in two places except as a labelled shortcut to the same
  value. No new metric without an action (§3).
- **Honest analytics:** every derived score carries `(est.)` in its visible
  metric label (VDOT, threshold HR, running economy, endurance score, race
  projections); TSB and ACWR are plain-language cards with the abbreviation in
  the sub-label; tonnage is kilograms, never an unexplained `t`; muscle volume
  is "weighted sets" (1.0 / 0.5 / 0.25) with the method explained in the info
  disclosure; and the readiness status has ONE owner (the ring's accessible
  label, not also a headline). The light body map uses a neutral base ≥1.5:1
  against the card and a dark seam, guarded by a token-contrast test and a real
  computed-style browser check.

- Part H flows 6 and 7 and the new flows 8–9 take no more taps than before.
- The bottom section is gone: at most one quiet footer row remains if PG2 leaves
  an orphan with a real reason, and it is named in the roadmap.
- Empty, loading, partial and module-off states are distinct on every layer;
  320/390/412 px, light/dark, 200% text; the Progress hub browser check is
  rewritten for the new structure, not patched around.

### 16.7 PG1 destination inventory (H0)

Everything reachable from the Progress hub today. "Landing" is one tap on the
Progress bottom-nav item. Every row below is one tap from the hub; the duplicate
column names the other route to the same screen.

| # | Entry | Target | Route | Owning module | Duplicate entry |
| --- | --- | --- | --- | --- | --- |
| 1 | Pulse → History | `#activitiesScreen` | `open-activities` | `activities.js` | Footer History; Home quick action; Train History |
| 2 | Muscles row / Show all muscles | `#analytics-muscle-load` | `muscle-load` | `views/view-muscle-load.js` | Footer Muscle Load |
| 3 | Main exercises row | `#analytics-strength-entity` | `exercise` + entity | `views/view-strength-entity.js` | — |
| 4 | Main exercises → Show all | `#analytics-strength` | `strength` | `views/view-strength.js` | Footer Strength |
| 5 | Body site / All sites | `#analytics-measures` | `measures` + entity | `views/view-measures.js` | Footer Measures |
| 6 | Body photo tile | photo viewer | `data-photo-view` | `ui/photo-viewer.js` | Measures → Library |
| 7 | Body → Weight trend | `#analytics-bodyweight` | `bodyweight` | `views/view-bodyweight.js` | Footer Body Weight |
| 8 | Body → Log weigh-in | bodyweight sheet | `open-bw-sheet` | `bodyweight-sheet.js` | Home bodyweight card |
| 9 | Endurance → All running metrics | `#analytics-running` | `running` | `views/view-running.js` | Footer Running |
| 10 | Fasting → analytics | `#analytics-fasting` | `fasting` | `views/view-fasting.js` | Footer Fasting |
| 11 | Reports → Monthly Report | `#analytics-weekly-review` (Stats) | `monthly-report` | `view-weekly-review.js`, `view-monthly-report.js` | Footer Week in Review (Overview) |
| 12 | Reports → Year in Review (Dec/Jan) | `#analytics-weekly-review` (**Overview — wrong tab**) | `weekly-review` | `view-year-review.js` | Footer Week in Review |
| 13 | More detail → Fasting | `#analytics-fasting` | `fasting` | `views/view-fasting.js` | Fasting band |
| 14 | More detail → Body Weight | `#analytics-bodyweight` | `bodyweight` | `views/view-bodyweight.js` | Body band |
| 15 | More detail → Muscle Load | `#analytics-muscle-load` | `muscle-load` | `views/view-muscle-load.js` | Muscles band |
| 16 | More detail → Projections (running on) | `#analytics-projections` | `projections` | `views/view-projections.js` | — |
| 17 | Footer → Running (module on) | `#analytics-running` | `running` | `views/view-running.js` | Endurance band |
| 18 | Footer → Strength | `#analytics-strength` | `strength` | `views/view-strength.js` | Exercises Show all |
| 19 | Footer → Week in Review | `#analytics-weekly-review` (Overview) | `weekly-review` | `views/view-weekly-review.js` | Reports ×2 |
| 20 | Footer → Measures | `#analytics-measures` | `measures` | `views/view-measures.js` | Body band |
| 21 | Footer → History | `#activitiesScreen` | `open-activities` | `activities.js` | Pulse band |
| 22 | How this page is calculated | inline `<details>` | — | `view-progress-hub.js` | — |

Rows 13–16 sit under the "More detail" heading; rows 17–21 are footer links
appended after it with no heading. The router also holds `hybrid-score`, but no
hub entry links to it (legacy deep link only).

### 16.8 H0 findings (Home and Progress)

| ID | Finding | Evidence | Severity | Target |
| --- | --- | --- | --- | --- |
| H-F1 | **Fixed 24 Nov:** the rail and coach line now both count planned sessions (`planDone`/`planTotal`). The set-based `consistencyPct` remains only for the Hybrid Score pillar, not the "plan done" copy. | `dashboard-model.js` `planPct`, `tests/dashboard_model.test.js` | Resolved | H2 / HM7 |
| H-F2 | Home still cannot move a planned day: no reschedule control, attribution change or Undo. The lift preview part of this finding is fixed by HM1. | no reschedule action in `js/` | **P1** | H2 / HM2 |
| H-F3 | The single insight is not strength-derived and is not deload/overtraining-aware; it can cheer "primed for a hard session" beside the overtraining card. | `dashboard-model.js` `pickTopInsight` priority list | **P1** | H2 / HM4 |
| H-F4 | Quick actions are Weight / Run / History, not empty workout / log a past session / one contextual action. | `index.html`, `home.js` quick-action block | P2 | H2 / HM5 |
| H-F5 | No explicit first-run Home state; offline is a note inside Today, not a page-level stale signal. | `today-card.js`, `home.js` | P2 | H2 / HM6 |
| P-F1 | **Fixed 25 Nov:** the registry guard sees every rendered band and destination, so a footer leaf or an unregistered detail fails the suite instead of hiding outside the checked arrays. | `progress_registry_guard.test.js`, `progress-sections.js` | Resolved | H4 / PG2 |
| P-F2 | **Fixed 24 Nov:** "Year in Review" now routes to `year-review`, which opens Review's Stats tab where the year section actually lives. The Progress-hub browser check asserts the active tab and visible year container. | `view-reports.js`, `analytics.js`, `progress-hub-browser-check.mjs` | Resolved | H4 / PG4 |
| P-F3 | **Resolved 29 Nov:** every data band header opens its detail, PG5 (all-lifts search/stall) and PG6 (Records table/feed) shipped, and the exercise drilldown now switches chart metric and records open their exact workout. | `band-kit.js`, `view-exercises.js`, `strength/records.js` | Resolved | H4 / PG3, PG5, PG6, PG13 |
| P-F4 | The hub still computes the retired four-domain dashboard and 12-week series on every render, while reading only `secondary`/`allEmpty`. | `analytics.js` hub render | P2 | H4 / PG9 |
| P-F5 | **Fixed 25 Nov:** Back from a band detail carries `data-band-origin` and scrolls to that band after the hub renders. | `app.js`, `analytics.js`, `navigation.js` | Resolved | H4 / PG8 |
| P-F6 | **Fixed 29 Nov:** readiness is a designated headline metric but had no Progress destination — Home's readiness row and check-in were the only entry points. It now has a today-scoped band (module-gated on Recovery), and Home/Progress/Recovery share one calculation. | `readiness.js`, `readiness-band.js`, `view-readiness.js`, `progress-sections.js` | Resolved | H4 / PG10 |
| P-F7 | **Fixed 29 Nov:** the All / Strength / Endurance filter computed `collapsed` but the hub ignored it, so pressing it changed only `aria-pressed`. The other modality now collapses to one headline row and expands; range/focus changes keep keyboard focus and are announced. The empty lead no longer contradicts visible data. | `progress-dashboard.js`, `view-progress-hub.js`, `analytics.js`, `index.html` | Resolved | H4 / PG11 |
| P-F8 | **Fixed 29 Nov:** the recap kept its own muscle-credit loop, so the Home body map and the recap's muscle bars could disagree (they used different set predicates). `buildSessionMuscles` is now the one reducer, and the recap/History Summary renders the same map. | `session-recap.js`, `session-muscles.js`, `body-heatmap.js` | Resolved | H4 / PG12 |

## 17. Workout logging (H3) and strength analytics (H4)

### 17.1 Logging gaps

Verify first; sources: openGym, Hevy.

| ID | Gap | Owner | Target behaviour | Status | Evidence / gap |
| --- | --- | --- | --- | --- | --- |
| G2 | Reps per side | `workout/load-basis.js`, `set-utils.js` | Log the total, show the per-side split, step targets so a side never gets a fractional rep; history and 1RM keep meaning the total | DONE (display) | A unilateral row (catalogue `unilateral`) states the split beside the entry as the total is typed (`8 → 4 per side`), and an odd total is shown honestly (`4.5 per side`) rather than rounded. Storage, history and 1RM keep the TOTAL, so there is no schema change and no second truth. Target re-interpretation and even-step progression were deliberately not introduced: the plan's prescription stays what it says. |
| G3 | Log a past session | `activities.js`, `workout/one-off-session.js`, `ui/confirm-modal.js`, `workout/backdated-session.js` | From History: date, start time, duration, routine or freestyle, then the normal logger; if that day has a session, offer replace, keep both or cancel | DONE | History now offers **Log past**: one date prompt (never a future date), then the normal cockpit as a one-off `session:` week stamped with the chosen date at noon. The active program, current week and activation are never written. If that day already has training, a **Keep both / Cancel** choice names the day; replace is deliberately not offered for programmed or finished history (a photo-style irreversible delete would need its own Undo). Tests: `backdated_session` (validation, occupancy, noon stamp) + a static wiring guard; the History browser check creates a past session and proves the collision Cancel changes nothing. |
| G5 | Closed-app rest alerts | `notifications.js`, `js/notifications/reminder-plan.js`, `timers.js`, Android `RestAlertScheduler` | Rest-timer alert while backgrounded or closed (Android), plus an optional reminder on planned-but-unlogged days, scheduled per calendar date and cancelled when the day is trained or moved. Native checklist applies; no network surface | DONE — automated; device pending | **Both halves implemented in `2908479` (PR [#476](https://github.com/mjb96/openHybrid/pull/476)):** the planned-day reminder half is unchanged, and the rest timer now mirrors one validated snapshot to one `AlarmManager` alarm with `SCHEDULE_EXACT_ALARM`/inexact fallback, foreground suppression, stable rest identity, cancel-on-every-transition and a bounded 120 s stale cutoff. The receiver is non-exported; there is no service, wakelock, polling, dependency or network surface. JVM/JS tests and all required CI passed; signed versionCode 1534 built and production matches the merged root. **Physical Android verification is NOT RUN** — the owner deferred it after merge. See [spec](design/g5-closed-app-rest-alerts.md) and [device matrix](design/g5-android-device-matrix.md). |
| G7 | Favourite exercises | `exercises/favourites.js`; picker/library read it | Star an exercise; favourites sort first in the picker and library | DONE | Every picker row carries a 44px star (`aria-pressed`, Add/Remove <name>), and the unfiltered library leads with ONE **Favourites** section — catalogue and custom together, never duplicated — while a filtered list sorts favourites first. The preference is one id-keyed map (`settings.favouriteExercises`), so a catalogue alias stars the same exercise, toggling is idempotent and the map is bounded at 120; the import sanitizer keeps only `key: true` on a null-prototype object. Tests: `favourites` (alias key, custom key, bound, stable order, star naming, hostile import) and `exercise-picker-browser-check` (star size/state, persisted state, Favourites section, favourite leads). |
| G9 | Curated exercise core | `exercises/catalog.js` | Choose about 300–500 core exercises and give each reviewed instructions (66 reviewed today against ~5,700 entries). Ship in batches of 25. Do not expand the catalogue | DONE | **The curated core is fixed at 157 entries by owner decision; the 300–500 line is superseded.** All **157/157** now carry authored instructions, a declared difficulty and specific safety notes, shipped in human-reviewed batches of 25. Copy names the setup, the execution and what actually goes wrong under load; the sentence/length and complete-or-not-at-all guards hold, and the ratchet is 157. No catalogue expansion. |
| G10 | Explained targets | `engine.js`, `templates.js`, `workout/target-why.js` | Every progression target states in one line why today's number is today's number | DONE | The cockpit card now shows one why line under the target: the engine's message for a stall/fatigue hold, the progression rationale behind the suggested load, a baseline line for a first performance, or the program prescription when history exists but no progression applies. It never invents a reason, never duplicates the diagnostic message, and now suppresses the history line when it is the same sentence (punctuation-insensitive), so a first-time baseline prints once; `tests/target_why.test.js` and `tests/imported_content_rendering.test.js` pin the cases and the render. |
| LG1 | Set-entry tap audit | `templates.js`, `workout.js`, `set-sheet.js`, `exercise-picker.js`, `scripts/tap-audit-browser-check.mjs` | Count taps and seconds to log a set, add an exercise mid-session, replace an exercise, delete and undo a set. Remove avoidable taps. Never make the common path slower | DONE | `scripts/tap-audit-browser-check.mjs` counts trusted `pointerdown` taps, asserts a budget per flow and reports reach + ms. Measured at 390×844 (agent-traced): **log 1 · add 2 · duplicate add 2 · swap 2 · swap via the library 3 · delete 2 · undo 1** — every flow at its floor, so no common path got slower and none needed a tap removed. The audit's findings were reach and dead ends: the swap sheet promised a "full list below" that did not exist (L-F6 — the library now opens in **swap mode**, so a custom lift with no substitutes went impossible → 3 taps), a duplicate add toasted "Added" without changing state, a no-op swap closed silently, a typed catalogue name became a custom duplicate, and **Add Unplanned Exercise** sat 3.67 screens down (a 44px `+ Add` with the Exercises heading puts it at **0.5 screens**, on screen). Taps are asserted; ms is reported, never asserted (device timings stay `[You]`). |
| LG3 | Auto-advance set entry (P2) | `templates.js`, `workout.js`, `lg2-keyboard-browser-check`, `tap-audit-browser-check` | Ticking a set focuses the next unticked weight field; the numeric keyboard's next key walks weight → value → the next set; no new state; a typed-but-unticked row is never skipped | DONE | Tick auto-advance stays inside the exercise (`focusNextSetRow`) because the completed card keeps its per-set RPE pad open; the next row is the immediate unticked one, typed or blank. Inputs declare `enterkeyhint="next"` and a document keydown handler walks weight → value → next set, landing on the tick at the end. `tap-audit-browser-check` now reports characters typed and fields auto-advanced for the log flow; `lg2-keyboard-browser-check` asserts the hint and the real Enter sequence. |
| LG4 | Plate math in the weight field (P4) | `workout/plates.js`, `workout/plate-hint-dom.js`, `workout.js`, `css/styles.css`, `set-row-browser-check` | Typing a target total shows its per-side build at the weight field; the plate sheet stays; only a barbell carrying a weighted load; never invent plates | DONE | One `.set-plate-line` answers a typed total (and a ghost target on focus) without the setting; `settings.showPlateHints` now keeps that same line on every set instead of being the only switch. `plateLineVisible` is the tested matrix (typed until ticked, ghost on focus, persistent on, non-weighted never). The line starts under the WEIGHT track and wraps at 12px instead of the old nowrap/ellipsis, so a 320px row loses nothing; the plate sheet remains the accessible path and keeps the shortfall/nearest build. Tests: `plates.test.js` (visibility matrix, imperial, capped rack, large total, delta) + `set-row-browser-check` (typed 100 → `25 + 15 / side`, 12px, no clip/overflow at 320/390, ghost on focus, clears on tick, DB never shows). |
| LG5 | Responsive set table (320 + 200% text) | `templates.js`, `css/styles.css`, `set-row-browser-check` | The five cells stay; at ≤18em container width they stack into SET + PREV + DONE / WEIGHT + VALUE with a fixed 12px caption and full-scale inputs; the tick stays the only completion action | DONE | `.set-rows` is one `setRows` container. At 320 or any 200% text the same five cells stack: SET + PREV + DONE then WEIGHT + VALUE, with the tick in the single right-hand DONE column. 390/412 keep the single-line table. The caption is a fixed 12px legend (`PREV`, `DIST` for Distance) while the inputs scale; a role chip adds a line only on a row that has one. `set-row-browser-check` drives 320/390/412 at default and 320/390/768 at 200%, asserting no caption collision/clipping, no PREVIOUS/weight/value clipping, no row overflow, the stacked/single-line `grid-template-areas`, and 27.2px data under a 12px caption. The same 200% pass keeps the rest of the cockpit inside the page: the Back to Train pill caps at 100% and wraps, the run header wraps its type badge, and a `cockpitCard` query at ≤14em lets the card header's name/status wrap so the link/gear stay inside the clipped card. |
| LG2 | Ergonomics | `css/styles.css`, `ui/visible-viewport.js` | One-handed reach, keyboard and numpad behaviour, safe areas, large targets, no control hidden behind the keyboard | DONE | 44px, contrast, safe areas and inputmode pass. The visible viewport is tracked app-wide (`--visible-viewport-height`), the per-set sheet is capped by it instead of 88vh, numeric fields get `enterkeyhint="done"` on focus, and a delegated focus handler scrolls a field clear of the on-screen keyboard (nearest scrollable ancestor first). `scripts/lg2-keyboard-browser-check.mjs` drives the real browser at 390 with a shrunken viewport. |

**Cockpit chrome (UI review #9).** The idle cockpit is one header row (day badge,
gear, Quick start), one notice card (the move context and live score are stacked
lines, never two blue cards), an edge-aware day strip, and a primary Start. The
day strip fades only the side that hides more days (`is-scroll-left/right`);
`LOG` is plain status text (the tick is the only completion action); the
ungrouped superset control is a chain-link icon with the accessible name, not
"SS+". The why line and history line never say the same thing twice.
`train-landing-browser-check` drives all of it at 320/390/412, a non-today day
for the merged notice, and both scroll ends for the fade.

G8 (demo size) and G6 (week start) live in H1; G4 (year heatmap) is in §17.2.

**Acceptance:** each closed item names the Part H flow it improves with
before/after tap counts; no flow regresses; metric owners stay unique; every new
metric has a regression test and an action.

### 17.2 Strength analytics gaps

Principle (§3): every surface answers what changed, whether it is meaningful,
what contributed, what to do, and how it was calculated. Do **not** add metric
families without an action. Verify what already answers each question.

| ID | Item | Owner | Target behaviour | Status | Evidence / gap |
| --- | --- | --- | --- | --- | --- |
| A1 | Stall detection | `engine.js`, `templates.js`, `analytics/stall-list.js`, `views/view-exercises.js` | Per lift: flag a flat or falling estimated 1RM over N comparable sessions with the evidence and one suggested action | DONE | The cockpit already explains its PROGRESS CHECK; the Main exercises band now lists the same fact for the ACTIVE programme. `buildStallList` asks `computeDiagnosticForLift` per programmed lift (no re-derived rule), so each entry carries the engine’s evidence sentence and target; a row opens the exercise drilldown. The list is empty without a programme and is capped with an honest “+N more”. Tests: `stall_list` + the exercises view; the all-lifts browser check asserts the block. |
| A2 | Volume vs target per muscle | `analytics/volume-guide.js`, `muscle-load.js`, `analytics/muscles.js` | Weekly sets per muscle against the volume guide with under/over status and one action | DONE | The range view states the focused muscle's **weekly average** against the typical band (`MEV–MAV`), with the shared `classifyVolume` label (detraining/maintenance/growth/optimal/overreaching) and one action: **Review volume guide**. Copy stays factual — population references are never turned into “add N sets”. The current-week Volume Guide and its target band are unchanged. Tests: `muscles_model` average/landmarks and `muscles_view` focused block; the Progress-hub browser check asserts both. |
| A3 | Strength trend | `analytics/strength-detail.js`, `strength-calcs.js`, `exercise-detail.js`, `views/view-strength-entity.js` | e1RM trend for main lifts over 4 weeks, 12 weeks, 1 year and all-time, with rate of change | DONE | The exercise drilldown offers 4 weeks / 12 weeks / 6 months / 1 year / all time, and states the e1RM **rate of change per week** for the selected span (first→latest, never fabricated from one point or for holds/carries). ROI and block PR stay as they were; the program-week-indexed ROI is a separate metric, not this chart. `exercise-detail` tests pin the boundaries and the rate; the all-lifts browser check drives the range control. |
| A4 | Rep-range and intensity mix | `analytics/intensity-mix.js`, `views/view-exercises.js` | Share of sets by rep range and by RIR/RPE band; shows whether training matches the goal | DONE | **PG9 moved the mixed evidence to the Strength detail** (`#strengthMixSection`): the Main exercises band keeps the stall list and ranked rows, and the rep-range (1–3 / 4–6 / 7–12 / 13+) and effort (RIR 0–1 / 2–3 / 4+) shares, the unrated-set count and the goal line live one tap into the band. The mix states the observed split without prescribing. Warm-ups are excluded, holds/carries are excluded from rep ranges but keep a recorded RIR, shares add to 100 by largest remainder, and under five rep sets no mix is claimed. `tests/intensity_mix.test.js` + the exercises view; the all-lifts browser check asserts the block. |
| A5 | Session vs last time | `session-recap.js`, `workout/session-comparison.js`, `workout/session-review.js` | After a workout, compare to the last session of the same routine: volume, best sets, PRs | DONE | The recap Summary now carries one “vs last time” block: volume (and %), set delta, best-e1RM delta and the session’s PR count. Identity is the routine when the session came from the library, otherwise the same programmed day; only completed working sets count, a future/empty session is never the baseline, and runs are not compared here. `tests/session_comparison.test.js` + the recap test; verified in the History detail. |
| A6 | PR timeline | `strength/records.js`, `set-records.js`, `exercise-detail.js`, `year-review.js`, `strength/pr-index.js` | All-time PR table per lift plus a dated feed; baseline uses every earlier session | DONE | One shared date-strict collector (`pr-index.js`) owns e1RM PR events for the Records table/feed and Year in Review: first date is a baseline, a tie is not a record, same-date sessions merge to the best, aliases collapse, and `isE1rmPr` supplies the epsilon. Set records and per-exercise history remain in `set-records.js`. |
| A7 | Muscle frequency | `analytics/muscles.js`, `muscle-load.js`, `views/view-muscles.js` | Sessions per muscle per week with the same period comparison as sets | DONE | A session is a training DATE: one compound day trains chest and triceps once each, not once per lift or per set. The model exposes `sessions`, `previousSessions` and `sessionsDelta` per muscle and `sessionsByMuscle` per bucket; the focused muscle states `N sessions (+/− vs previous)` and both data tables carry a Sessions column. Tests: `muscles_model` frequency/previous-window cases; the Progress-hub browser check asserts the focused meta. |
| G4 | Year heatmap | `analytics/year-heatmap.js`, `views/view-year-heatmap.js` | Always-available year view shaded by time trained; tap a day for its recap; does not replace Year in Review | DONE | Review → Stats ends with **Year at a glance**: twelve month grids (the rolling year, Monday- or Sunday-first from the athlete's setting) shading each day by MEASURED training time — strength gym time plus run time. A day with training but no recorded duration is outlined as “logged, time not recorded” rather than shaded as a short session, and a run-only day is one session, never two. Every past day is a 44px button that opens History filtered to that date; future days are inert. It renders independently of the seasonal Year in Review, so off-season the year is still available. Tests: `year_heatmap` (shade bands, mixed/run-only/unmeasured days, archived weeks, window edges, week start) and `year_heatmap_view`; the Progress-hub browser check asserts 12 months, shaded days, the measured total, no overflow at 320/390/412 and a real day tap into History. |
| A8 | Relative strength | `profile-stats.js`, `athlete-profile.js`, `exercise-detail.js` | e1RM divided by bodyweight per main lift, labelled as an estimate; hidden without recent weigh-ins | DONE | The exercise drilldown states `X.XX× bodyweight (est. · <weight> on <date>)` for the big three, using the latest DATED weigh-in within 30 days and nothing else. The Profile band is labelled `est.` with the weigh-in note, and the undated per-session bodyweight fallback is gone (`_latestBodyWeight`/`_recentBodyWeight`). Tests: `relative_strength.test.js` + exercise-detail cases + the all-lifts browser check. |
| A9 | Long-range comparability | `analytics/ranges.js`, `progress-dashboard.js`, `view-strength-entity.js` | Every strength domain has week, month, year and all-time views, so "is this working?" is answerable for a year | DONE | The hub's 30D/3M/1Y/All bar is the one range control and governs every strength band (sets, muscles, rep mix). The chosen window now carries into the e1RM drilldown — `30d→4w`, `3m→12w`, `1y→1y`, `all→all` — so a one-year question opens on a year instead of resetting to 12 weeks; week-level questions stay on Pulse, the selected-week Strength screen and the Volume Guide, and all-time lives in Records plus the drilldown's All. Every strength metric detail already offers 4 weeks through All time. Tests: `exercise_range_handoff` (mapping, unknown ids, vocabulary), the all-lifts browser check asserts the inherited range, and the hub check covers the band ranges. |

**Data rules (ST6/ST7 shipped):** every stored weight is KILOGRAMS and
`settings.weightUnit` is display-only (distance km, tape cm); calendar weeks follow `settings.weekStartDay`
(Monday default, Sunday optional) through the one `calendarWeekStart` rule;
program weeks are Monday plan indices and never move; never
`state.currentWeek` in analytics; archived weeks count;
merge multiple slots per date; holds and carries are volume 0 but count as
working sets; estimates labelled; an empty range is a true zero.

### 17.3 H0 findings (logging and strength analytics)

| ID | Finding | Evidence | Severity | Target |
| --- | --- | --- | --- | --- |
| L-F1 | **Resolved in code by `2908479` (PR [#476](https://github.com/mjb96/openHybrid/pull/476)):** the closed-app rest timer now mirrors one validated snapshot to one native `AlarmManager` alarm outside the JS interval, with exact/inexact fallback, foreground suppression, stable identity and cancel-on-every-transition. The planned-day reminder half remains as delivered. **Physical Android delivery verification is still outstanding** (owner-deferred after merge). | `timers.js`, `RestAlertScheduler.kt`, `RestAlertPlan.kt`, `RestAlertReceiver.kt`, `MainActivity.kt`, `js/notifications/reminder-plan.js` | **P1** (device only) | H3 / G5 (device `[You]`) |
| L-F2 | A1's evidence text is dead code: the model builds "3 comparable sessions over N days … hold the load and review recovery", but nothing renders it; the cockpit shows a badge only and no analytics surface lists stalls. | `engine.js` diagnostic message, `templates.js` badge | **P1** | H4 / A1 |
| L-F3 | A4 has no owner at all. RIR/RPE is captured per set and used for sRPE/ATL, but no module distributes rep ranges or effort bands. This is the largest H4 scope risk and feeds H5. | repo-wide grep; `workout/effort.js` readers | **P1** | H4 / A4 |
| L-F4 | The strength analytics H4 depends on are orphaned by the P8 restructure: Lifetime PR/ROI/projection, 4w–all volume details and goal/PR rows live behind the legacy `strength` context, reachable only from Home's hybrid mini card. The hub has no strength/volume band. | `view-strength.js`, `progress-dashboard.js`, `hybrid-dashboard.js` | **P0 navigation** | H4 / PG3, PG5, A3, A6, A9 |
| L-F5 | G2 and G3 are schema/date risks, not UI rows. Reps are one `r` with no per-side field; strength sessions stamp `now`. A backdated strength flow reusing the run slot resolver would write into the active activation, the cross-run leak `arch:` weeks exist to prevent. | `set-utils.js`, `one-off-session.js`, `run-logger.js` | **P0 design** | H3 / G2, G3 |
| L-F6 | The replace-exercise sheet says "Use the full list below" but contains no full-list control; the G9 guard ratchets at >=32 while 66 entries ship. | `exercise-picker.js`, `exercise_catalog.test.js` | P2 | H3 / G7, G9 |

**H0 metric-owner conclusion:** every existing metric calculation already has a
test; no untested calculation was found. The gaps are missing features and
unreachable/dead surfaces, not unverified arithmetic. H0 therefore adds the two
inventories and the finding register rather than a redundant test.

## 17.4 Second analytics programme (strength-only, December 2026)

Adopted 1 December 2026. Strength only: running stays deferred (§18.2), and no
endurance feature is extended. Reference is the openGym Stats screen
(Body / Lifts / Effort); every model here is written from our own data and this
repo's existing owners, never copied.

| ID | Item | Owner | Target behaviour | Status | Evidence / gap |
| --- | --- | --- | --- | --- | --- |
| IM0 | Backup import repair | `state/import-merge.js`, `settings/import-sheet.js`, `settings/render.js`, Android `FileChooserTypes.kt` | Diagnose why a JSON backup could not be selected; add preview, Merge/Replace, a downloadable pre-import snapshot, per-record results and an error log; accept old and legacy shapes | DONE | The web chain was proven working end-to-end in real Chromium; the picker was the defect (`application/json` only, so OEM providers greyed the file out) plus a 25 MB wall. Now: wide accept on web and Android, 60 MB with the real size in the message, envelope `schemaVersion`, a pure merge contract with five documented rules, and one sheet for preview → choice → busy → outcome. `tests/import_merge`, `import_roundtrip`, `import_sample_fixture`, extended `import_validate`/`route_portability`, `scripts/backup-import-browser-check.mjs`. Device confirmation is `[You]` — test with `tests/fixtures/openhybrid-sample-backup.json`. |
| IM1 | Body band completion | `metrics/bodyweight.js`, `views/view-body.js` + new pure models in `js/analytics/` | EMA trend line with %/week and goal line; All weigh-ins; Structural balance, Journal and Tools rows | QUEUED | Starts only after IM0 imports on the owner's device. Measurements, photos and Reviews already exist and are extended, never rebuilt. |
| IM2 | Muscle volume | `analytics/muscles.js`, `analytics/muscle-load.js`, `views/view-muscle-load.js`, `views/view-muscles.js` | Lead with weighted sets for the selected period. Give the diagram and current-week Volume Guide separate, labelled places. | DONE | The period total and ranked credited sets lead; six rows show with a 44px Show more disclosure, the body diagram is closed/lazy with the same period, and the current-week guide is separately dated with existing focus/tracked rows, typical ranges and last-trained text. Hub/detail totals share `model.totalSets` at one-decimal precision; mapped/unmapped counters distinguish no work, no mapping and mixed mapping; All-time averages use the real earliest date. Evidence: [screenshots](screenshots/im2-muscle-volume/README.md), `muscle-load-browser-check.mjs`, model/view tests. Fatigue/Strength modes, strength levels, week/month steppers, planned overlays and custom target ranges remain parked. |
| IM3 | Set effort | `workout/effort.js`, `analytics/intensity-mix.js`, `views/view-set-effort.js`, Main exercises and Strength Stats | Open rated coverage, RIR distribution and trend from Main exercises in the inherited period. Keep averages secondary. | DONE | Coverage leads, then the inclusive 0–1 / >1–3 / >3 split, calendar trend and method. Explicit RIR out of domain stays unrated, failure-only sets stay missing, 4 is labelled as a lower bound, and Stats now carries **Rep ranges** plus the same Set effort row instead of a second effort chart. Evidence: [screenshots](screenshots/im3-set-effort/README.md), `progress-hub-browser-check.mjs`, `intensity_mix.test.js`. Exercise timing and timestamp schema changes remain deferred. |
| IM4 | Journal / Tools / structural balance detail screens | — | The three Body drilldowns named in IM1 | QUEUED | Each gets a registered Customize sub-card so it can be hidden. |

**Decisions taken with the owner (1 December 2026):** strength standards are our
own ratio table (no vendored dataset); body-fat may be estimated with the Navy
tape formula from the athlete's own readings and is always labelled estimated
(the "entered, never estimated" rule becomes "an entered reading is never
overwritten by an estimate"); the import limit is 60 MB.

**Deferred, with reasons:** "Your month" / "Your year" rows inside Body (Reviews
already owns Month and Year — §16.3's one-home rule); any second weight chart,
photo library, measurements editor or exercise-progress card (the existing ones
are extended); running analytics (deferred by §18.2).

## 18. Queued and deferred (H5–H8)

### 18.1 Strength progression coaching (H5)

G11 / S2: progressive-overload suggestions and a periodic progress report from
logged performance, with deloads and Undo. Builds on A1, A3, A4 and G10.

**Done (26 Nov 2026):** Review → Month → **Block Review** over the last four
completed calendar weeks — sessions, tonnage and per-lift e1RM change vs the
previous block, all-time PR flags and the engine's own progress checks.
**Slice 2** added a direct **Deload week N** action on `stalled` evidence.
**TI3 (8 Dec 2026)** replaced the ambiguous scorecard with three separate
stories — planned attendance, saved set targets and comparable lifts — and
removed the calendar report's average-adherence claim. Merged as `0ce4d1e`
from approved head `a161533`; production verified. Its 7px whole-page overflow
at 320px/200% text was **closed by V9a** `0b31c3c` (document/body/hub 0 at
320/200%; the scoped chart rails and keyboard-scrollable exact table are
covered by `progress-hub-browser-check`).
**TI4** replaces the direct deload action with evidence-based **Review a
lighter week**: a future-week preview, one modifier write and exact Undo, while
retiring the Home advisory and direct current-week mutation.

### 18.2 Running matrix (H6, DEFERRED — owner not running)

Do not verify, build or change running features now, other than a no-regression
smoke check when shared code (sessions, calendar, imports) is touched. When
resumed, verify each row first:

| ID | Feature | Target behaviour |
| --- | --- | --- |
| R1 | Run logging | Live GPS and manual entry on the shared session model |
| R2 | Structured intervals | Warm-up/work/recovery/cool-down with pace or HR targets, shown live |
| R3 | Zones | Pace and HR zones from user thresholds; time-in-zone |
| R4 | Volume and trend | Weekly distance, long run, same-weekday comparison |
| R5 | Best efforts and PRs | Fastest 1 km, 1 mi, 5 km, 10 km with persisted evidence |
| R6 | Race-time estimate | Labelled estimate with inputs; hidden when data is sparse |
| R7 | Efficiency trend | Pace-to-HR efficiency for comparable easy runs |
| R8 | Imports | FIT/CSV/Health Connect attributed to the real day; re-import refused by identity |
| R9 | Plan integration | Planned vs completed run, adherence |
| R10 | Run recap and share | Short review and PNG card from the same figures |

**H6a audit (26 Nov 2026).** Verified in the current app: **R1** (live GPS +
manual + the active-session journal), **R4** (weekly distance, longest run,
calendar comparison), **R8** (FIT/CSV imports with date identity and re-import
refusal), **R10** (recap + share from the same figures). Implemented now:
**R5** best efforts (fastest 1 km / 1 mi / 5 km / 10 km from recorded splits) and
**R6** Riegel race estimates, always `(est.)`, with the basis named. Still
deferred until the owner resumes running: **R2** intervals, **R3** zones,
**R7** efficiency, **R9** planned-vs-completed runs. Best efforts read only the
splits the runs already carry; no new stored field.

Running data rules: calendar dates only; a 5 km + 10 km day is 15 km; strength
+ run is two sessions; units follow settings; estimates labelled; no GPS routes
or photos in the training-context export; no new network surface.

### 18.3 Hybrid intelligence (H7)

HY1 interference-aware scheduling (configurable heuristics, never blocking,
always "because"); HY2 load-change signal on the existing sRPE reader (never
called an injury predictor); HY3 goal mode (race date or lift targets, taper,
maintenance floors); HY4 move/missed-session replanning; HY5 hybrid weekly
review reusing `analytics/hybrid-balance.js`. HY6 (single readiness owner) is
already in H2 via HM7.

### 18.4 Platform (H8)

L14 ongoing notification with set and rest controls; S10 widgets. No watch app
promise. **Parked decisions:** bring-your-own AI coach (breaks the "no new
network surface" rule if it calls out); cloud sync, accounts, iOS, public
release (§8, §11).

### 18.5 LiftShift adoption (QUEUED — after the Settings/Profile rebuild)

Local work order: `~/.opencode/plan/openhybrid-liftshift-adoption.md`.
We take ideas, methods and published numbers from primary sources; every line
and every word is ours. No attribution entry is needed because nothing is
derived from their source.

Three commits, in order:

1. **Correct `NOTICE.md`:** the exercisedb entry count is **1,273**, not 1,324
   (verified: 4,282 openGym + 1,273 exercisedb = 5,555 catalogue entries).
2. **Retire openGym plan-file import:** delete `js/programs/opengym-plan.js`,
   its test and browser check; keep `openhybrid-plan` JSON import/export,
   CSV/FIT history import, Customize/fork and the program builder. The catalogue
   and CSV importer stay.
3. **Focus prompts for the training-context export:** a pure
   `training-context-focus.js` with eight own-wording focuses and an ephemeral
   sheet opened by the existing export button. No new setting, no static markup,
   no network surface.

**Parked with a home:** per-lift status and premature-PR detection → A1; rep/RIR
band mix → A4; rolling per-muscle volume across a training break → A2; 52-week
heatmap → G4; drop/unilateral half-credit and library replacement → F/G9.
**Held:** strength balance ratios until a device export shows at least 8 of 13
pairs populated in a 90-day window.

### 18.6 External fitness application audit — deferred future opportunities (15 December 2026)

The research/design-only audit was accepted and merged as [PR #519](https://github.com/mjb96/openHybrid/pull/519)
(`f3a66b82b443f6cbd7eb853025cdd7ec051a117e`, approved head `0777314c0f8b2c69ba3ee3cfda6d31df634bed5a`).
It compares OpenHybrid `main` `a2b0924570202bb746aabe1ab8c46335977456a4` with
external fitness applications and open-source repositories. The full research
record, source commits, licence assessment and capability matrix are in
[docs/research/external-fitness-app-audit/README.md](research/external-fitness-app-audit/README.md),
with the scored recommendations in
[RECOMMENDATIONS.md](research/external-fitness-app-audit/RECOMMENDATIONS.md) and
the bounded proposal cards in
[IMPLEMENTATION_PROPOSALS.md](research/external-fitness-app-audit/IMPLEMENTATION_PROPOSALS.md).

**Status: deferred future opportunities only; no implementation is authorised.**
These recommendations are not in the active delivery sequence and do not change
the V7 Home/Train priority or any approved work. Any future slice needs explicit
owner authorisation and, where noted, a Codex/owner design or training-contract
decision and a current bounded specification.

| Deferred opportunity | Findings | What remains deferred / prerequisite |
| --- | --- | --- |
| P1 — Defer PWA update reload during an active workout | DATA-01 | Quick-win safety idea, deferred. **Prerequisite:** resolve the PWA mixed-release risk from independent review (below) before any implementation. |
| P2 — Versioned external-AI handoff and plan-import report | TECH-01, TECH-02 | Expanded into the dedicated deferred milestone **§18.7 Training Plan Portability and External AI Interoperability** below (individual programme and routine JSON, versioned public schemas, downloadable examples/prompts, transparent validation/preview, duplicate detection, full supported round-trip preservation and backup separation). Still unauthorised; no runtime AI, network or automatic model call. |
| P3 — Evidence-gated progression beyond barbell and optional per-exercise increment | TI-01, TI-02 | Deferred; highest training-value idea in the audit. Requires Codex/owner training-contract approval and an editor design decision; no global-step removal or invented machine increments. |
| P4 — Short-on-time trim with exact Undo and labelled pace estimate | UX-01 | Deferred. Requires an active-workout Studio design spec and exact set-plan/Undo semantics; no automatic trimming or plan change. |
| P5 — Ranked equipment- and history-aware substitutions with plain reasons | UX-02 | Deferred, low-risk quick win after approval. Requires Studio copy/layout confirmation; no new difficulty/safety rating or catalogue change. |
| P6 — Browser persistent-storage and approximate quota status | DATA-02 | Deferred, low-risk quick win after approval. Data & backup copy/row placement requires owner/Studio approval; no storage-engine rewrite or auto-prompt. |
| Supporting and later findings | TECH-04; UX-03–UX-05; TECH-03, TECH-06 | Deferred. TECH-04 invariant/fixture tests may support a future approved slice. Skip semantics (UX-03), late-finish duration timestamps (UX-04), duplicate exercise merge (UX-05), editable rules (TECH-03), openweight adapter/agent loops (TECH-06) and storage-engine rewrite are not authorised and need separate schema/identity/design decisions. |

**P1 prerequisite — PWA mixed-release risk (independent review).** Holding a
reload after a new service worker activates and claims the client can leave the
old page running against the newer release's cache/modules, reintroducing a
mixed-release module graph (the failure class mitigated by R-PWA-FIX-1 in
PR #468). Before any future P1 implementation is authorised or started, a
release-consistent update/handoff design must be specified, approved and
verified against installed-upgrade and mixed-release scenarios so one complete
release's HTML/CSS/JS is never mixed with another's.

The audit's avoided approaches (readiness auto-hold/deload, intra-set
autoregulation, 70% similar-lift opener, automatic 5% deload, feedback-driven
volume auto-adjustment, user-editable rules JSON, programme DSL, generated
daily workouts, runtime AI/cloud/social, ongoing notifications/widgets/wear,
`USE_EXACT_ALARM`, duplicate merging and exercise-media reuse) remain not
recommended; the audit also records where OpenHybrid is already ahead. See
[RECOMMENDATIONS.md](research/external-fitness-app-audit/RECOMMENDATIONS.md).

### 18.7 Training Plan Portability and External AI Interoperability — DEFERRED (high priority after V7)

**Status: deferred future milestone, high priority after V7 completes; not
authorised for implementation.** This expands audit recommendation P2
(TECH-01, TECH-02) in §18.6. It does not change the current approved sequence,
does not start before V7 is complete, and requires explicit owner approval of a
bounded implementation specification. Documentation only until then.

**Intended experience.** An athlete can export or import one programme or one
workout routine as a small, human-readable JSON file; download or copy a
versioned schema, worked examples and an AI generation prompt; ask an external
AI coach such as ChatGPT or Claude to review, generate or adapt a plan using
those files; and import the returned JSON back into openHybrid. Before anything
is saved, the app shows a plain-language validation and preview report with
every adjustment, warning and duplicate match. Imported content opens in the
existing programme editor or routine library. The whole workflow is manual file
exchange: no account, cloud service, API key, telemetry or runtime AI
dependency is added.

**Existing capabilities to review and extend — no duplicate systems.**
- **Programme JSON:** `js/programs/program-json.js` already owns
  `openhybrid-plan` version 1 (`buildPlanFile`, `parsePlanFile`,
  `createImportedProgram`, `planFilename`), with export/import actions on the
  existing Plans surfaces (`js/app.js`, `js/programs/library.js`) and tests
  (`tests/program_json.test.js`). It carries name, metadata, seven day slots,
  lifts, per-lift `sets`/`reps`/`restSec`/`weight`, `weeklyVolModifiers`,
  `progressionStyle`, `progressionModel` and a limited dossier. It currently
  clamps or drops some values silently and has no report, preview or duplicate
  warning.
- **Routines:** the routine model, store and validation already exist
  (`js/routines/model.js`, `js/routines/store.js`, `isValidRoutine` in
  `js/state/import-validate.js`), and full-state backup/restore already
  preserves routines and folders. There is no individual routine JSON
  export/import path yet; the milestone adds one through the same routine owner,
  not a second routine store.
- **Prescriptions, progression and exercise identity:** reuse
  `js/programs/editor/prescriptions.js`, `js/programs/progression-style.js`,
  `js/programs/progression.js`, `js/schema.js`, `js/engine.js` (`liftTarget`)
  and the canonical exercise catalogue/aliases/custom-exercise owner. Extend the
  existing owners where a field is missing rather than creating parallel
  fields.
- **Existing AI/export text and context:** `js/programs/program-export.js`
  already produces GPT-friendly Markdown with `PROGRAM_REVIEW_HEADER`, and
  `js/portability/training-context.js` exports compact privacy-filtered
  training context for analysis. Review these alongside JSON; do not duplicate
  them or turn the plan/routine transport into personal-data export.
- **File and backup infrastructure:** reuse `js/portability/export-service.js`
  for downloads, the existing file-picker/import actions and the existing
  modal/preview components. Keep
  [Create backup](research/external-fitness-app-audit/DATA_RELIABILITY.md) and
  full restore/merge (`js/portability/auto-backup.js`, `js/state/import-*`,
  Data & backup) completely separate from programme/routine sharing.

**Required milestone scope.**
1. **Individual programme JSON import/export.** Version the existing
   `openhybrid-plan` format additively; one file represents one programme.
   Export from the existing plan action; import always creates a fresh editable
   custom programme without overwriting a catalogue/shared plan, history or
   settings. Review any duplicate export path before adding UI.
2. **Individual workout routine JSON import/export.** Add one versioned routine
   file format owned by the existing routine model, with export from the
   routine library and import into the library as a fresh local routine. A
   routine remains a session template, never a programme or week slot.
3. **Versioned, publicly documented JSON schemas.** Publish machine-readable
   JSON Schemas and documentation for both formats, with explicit envelope,
   version, field types, limits, enums, units (canonical kg), unknown-field
   policy and version-negotiation rules. Schema constraints must be tested
   against the owning code constants so docs and import behaviour cannot drift.
4. **Downloadable example programmes and AI generation prompts.** Provide
   curated example programme and routine files plus ready-to-copy prompts for
   ChatGPT, Claude and any other capable assistant. Prompts specify the schema
   version, exact JSON-only output, canonical exercise names/identifiers,
   allowed prescription/progression/scheduling fields, units and the need to
   state assumptions. They are downloadable/copyable locally; no personal data
   is sent anywhere by openHybrid.
5. **Transparent import validation and preview.** Extend the P2 pure report
   model to both formats: every clamped, defaulted, repaired or dropped field
   lists its path, original value, used value and reason; warnings cover
   unknown/custom exercises, orphan prescriptions, duplicate lifts, schedule or
   instruction mismatches; unusable files return actionable errors. Show the
   summary and changes in an existing-pattern preview sheet before commit;
   Cancel, Back, Escape or a save failure makes zero writes. No silent
   normalisation.
6. **Duplicate detection.** Fingerprint the normalised shareable content
   (excluding local IDs, timestamps and private organisational metadata) for
   programmes and routines. Warn when an identical local item already exists
   and let the athlete explicitly import another copy or cancel; never
   auto-overwrite, overwrite an existing id or auto-skip silently.
7. **Complete round-trip preservation of supported content.** Export →
   import → export must preserve, without reinterpretation:
   - exercise identifiers, display names, canonical catalogue ids/aliases,
     custom names, exercise order and authored day notes/descriptions/runs;
   - training prescriptions: sets, reps/rep ranges/AMRAP text, starting load
     in canonical kg, per-exercise rest periods (including explicit no-timer
     where supported), set shape/mode (reps/time/distance), load mode/basis,
     bodyweight/assisted/banded metadata and supported superset/circuit groups;
   - RIR/RPE: preserve authored intensity/RIR/RPE text verbatim and round-trip
     structured per-exercise or week target RIR/RPE fields. If the existing
     prescription/progression owner does not yet expose a structured field, add
     it to that owner and editor with tests first; never implement a JSON-only
     sidecar or claim support the app cannot read;
   - progression rules: `progressionStyle` (`double`, `linear`, `rep-first`),
     weekly sets/reps/intensity/deload modifiers, `progressionModel` and its
     plan-owned configuration, and per-exercise progression overrides if TI-02
     is later delivered;
   - scheduling: total programme duration/weeks, weekday slots, training/rest/
     run structure, authored session counts and week-by-week schedule including
     deload/phase labels. Derived values are either preserved as authored or
     reported as recomputed, never silently lost.
   Where the current model cannot represent a required field, the milestone
   adds it to the existing owner and editor first, with tests, rather than
   claiming round-trip support in JSON alone.
8. **Backwards compatibility with existing exports.** Every existing
   `openhybrid-plan` version 1 file must import with its previous meaning; old
   files without newer fields remain valid. New versions are additive or carry
   an explicit version migration; reject future unsupported format versions
   clearly instead of guessing. Preserve the existing OpenGym importer path
   unless a separate approved decision retires it. Keep old fixture files in
   tests.
9. **Programme sharing is not personal-data backup.** Programme and routine
   files contain template content only: no workout history or logged sets, body
   measurements, wellness, profile/settings, Health Connect data, GPS routes,
   progress photos, reminders, accounts or keys. Keep export/import labels,
   menus, filenames and copy unambiguous (plan/routine sharing versus **Create
   backup**); plan/routine import is additive and never invokes full-state
   Replace/Merge or writes history. Full backups remain the only personal-data
   restore path and keep their existing validation, merge/replace and recovery
   contracts.
10. **No accounts, cloud services or runtime AI dependencies.** Reuse only
    local file export/file picker/clipboard-style copy and static documentation
    or packaged examples. No network requests, remote schema fetching, model
    calls, API keys, accounts, sync, telemetry or new permissions. Static docs
    and downloadable examples stay outside the staged shipped root unless a
    separate approved spec ships them; any shipped assets follow precache, CSP
    and offline rules.

**Architecture and delivery guardrails for a future spec.** Prefer one shared
pure envelope/schema/report/fingerprint layer reused by programme and routine
formats rather than separate parsers, with format-specific owners supplying
fields and bounds. No new runtime dependency without approval, no new persisted
app state/schema migration for the file format itself (imported records use the
existing programme and routine stores), and no second UI destination: extend
the existing Plans, routine-library and AI Coach information surfaces with
Studio components. Keep the existing Markdown review/copy and training-context
export useful and clearly distinguished from JSON plan sharing.

**Future acceptance checks (when authorised):** fixture-based round-trip
equality for programmes and routines including every supported field category
above; legacy v1 fixtures import unchanged; invalid/hostile/oversized files
reject safely with zero writes; every adjustment/warning appears in the preview;
duplicate cancellation makes no change; exported files contain no personal data;
schemas, examples and prompts validate against the same bounds owner; full
static/Node/browser gates and offline verification pass at implementation time.
No part of this milestone is in the current active sequence.

## 19. Measuring the bar

Replace the unfalsifiable "on par with Hevy" with these flows, measured as taps
and seconds on a real phone and recorded in a table (flow, openHybrid before,
openHybrid after, Hevy, openGym, date). The owner supplies the Hevy and openGym
numbers.

1. Change the weight unit.
2. Find a setting by name (search).
3. Start today's planned workout from a cold open.
4. Log a working set with previous values shown.
5. Add an exercise mid-session.
6. Review one lift's progress.
7. Review last week.
8. Open the month recap.
9. Find a past PR.

A PR may not make any flow slower. Keep a dated **friction log** from real
training weeks and promote recurring entries into the phases above.

### 19.1 H0 baseline table

H0 records the baseline here. openHybrid numbers are measured on the owner's
phone; Hevy and openGym numbers are owner-supplied. Blank cells are **pending**,
never assumed.

| # | Flow | openHybrid before | openHybrid after | Hevy | openGym | Date |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Change the weight unit | pending | — | pending | pending | — |
| 2 | Find a setting by name | pending | — | pending | pending | — |
| 3 | Start today's planned workout from cold open | 2 taps (browser) | 1 tap, fresh strength (browser, 390 px) | pending | pending | 2026-12-04 |
| 4 | Log a working set with previous values shown | pending | 1 tap (agent-traced, 390 px) | pending | pending | 2026-11-28 |
| 5 | Add an exercise mid-session | pending | 2 taps (agent-traced, 390 px) | pending | pending | 2026-11-28 |
| 6 | Review one lift's progress | 3 taps | 2 taps | pending | pending | 2026-11-25 (agent-traced) |
| 7 | Review last week | 2 taps | 2 taps | pending | pending | 2026-11-25 (agent-traced) |
| 8 | Open the month recap | 1 tap | 1 tap | pending | pending | 2026-11-25 (agent-traced) |
| 9 | Find a past PR | 2 taps | 2 taps | pending | pending | 2026-11-25 (agent-traced) |

**`[You]` task:** run each flow on the phone and on Hevy/openGym, record taps,
seconds and the date, and commit the filled table before H1 closes. The agent
can produce the interaction trace and a screenshot checklist; it cannot claim a
device timing it did not measure.

### 19.2 Friction log

| Date | Flow | Friction | Promoted to |
| --- | --- | --- | --- |
| — | — | — | — |


## 20. Roadmap v2 working rules

- One tracker: this file. No parallel checklist or audit file.
- Verify before building. Never rebuild a verified ✅. Never mark ✅ without a
  test or a check you actually ran.
- Additive data only. Anything logged or saved before a change must read
  identically after it. Never write derived effort. Migrations need a backup
  path and an `AGENTS.md` note.
- One owning module per metric and per setting. Two owners is a defect.
- Calendar analytics use real dates; programme progression uses programme week.
- Estimates stay labelled. Every bug fix and new metric adds the smallest
  useful regression test.
- Clean-room only: no copied Hevy, openGym or Apple code, assets, media, icons
  or visual identity. openGym is AGPL-3.0; copied code would bring those terms.
  Use them as behavioural references only.
- Update roadmap status and the session log in the same commit as the change.
  Keep the log to the last ten entries.
- When a phase is functionally complete but below the §10 bar, stop and report
  the exact gaps instead of merging.

## 22. Plans (PL0–PL8)

**Status: ACTIVE (opened 27 Nov 2026).** Owner-directed: Plans is the surface
the owner cannot currently use. Strength first; no running features; no accounts.

### 22.1 Measured diagnosis (390×844, active 8-week plan, 5 training days)

- Plans landing: **3,216 px, 40 controls, 0 filter chips**; four stacked control
  rows before content (card 20 px → utilities 186 → tabs 234 → search 283 →
  recommendations 337 → "All programs" 598).
- Browse: 12 of 58 plans, **A–Z only** ("10K Builder" first). Category/level
  chips render only while a filter is already active, and the only elements that
  set one live in dead code — so the catalogue cannot be filtered at all.
- Search in My Plans **hides your plans** and searches the catalogue only.
- My Plans: custom plans render as plain cards; no Edit/Duplicate/Delete.
- Plan page: **2,923 px, 62 controls**, leads with "Not a match for your
  profile", CTA at **636 px**, and no per-day exercise list (one 5-lift sample).
- Builder: **50 controls for one 6-exercise day** (5 per row); no per-exercise
  targets — the tab says "Per-exercise targets are coming".

### 22.2 Decisions

1. **Per-exercise targets are authoritative** on non-deload weeks, stored in the
   existing `program.prescriptions[day][lift]` sidecar (already read first by
   `liftTarget`, already written by imported plans and routines). Deloads apply
   to prescribed lifts too, derived as `max(2, round(sets/2))`. The weekly grid
   stays the fallback for lifts without a target and says so. No per-week ×
   per-lift table: the structured-programming ADR gate stays closed.
2. **One Plans home, Browse pushed.** The `Discover | My Plans` tabs, the utility
   row and the landing search retire. Search lives on Browse and covers the
   catalogue **plus your plans and routines**. Browse's equipment facet is
   **opt-in** — filtering by kit by default would silently hide a dozen plans,
   which is the same failure as a filter that cannot be cleared.
3. **Routines stay in Plans**, below plans, unchanged.
4. **A trained plan is archived, never deleted.** `deleteCustomProgram` refuses a
   plan with any activation or completion; the row offers "Archive (keeps
   history)" instead, and an Archived disclosure offers Restore. The record stays
   resolvable so History and previous runs keep the plan's name.
4. **Autosave stays** with a settled-state indicator: "Saving…" only after 150 ms,
   "Saved on this device", failure + Retry, a write-revision counter, a sticky
   editor header and no per-keystroke live-region announcements.
5. **Adopted from Hevy/Strong, behaviour only**: the row `⋯` as the only
   per-exercise action surface; a plan day is the logger's anatomy in planning
   mode (one shared row component); history prefill as a ghost; "Save this day as
   a routine". Not adopted: "program = folder of routines", four-way post-session
   update prompts, template limits, drag-only reordering.

### 22.3 Work items

| ID | Item | Status | Acceptance |
|---|---|---|---|
| PL0 | Contracts + reusable audit harness | DONE | `plans:audit` prints the measured surface; decisions recorded here |
| PL1 | Plans home | DONE | 844 px (one 390×844 screen), 17 controls, first content at 31 px, one primary, tabs/utility row gone; plan rows carry a `•••` (edit/duplicate/delete/make active). The original ≤12-control target was revised to ≤18 after measurement: the 17 are real actions (one plan row + its menu, three recommendation bookmarks, the recommendation basis, Browse, `+`), not chrome |
| PL2 | Browse (search + filter sheet + sort) | DONE | all 58 catalogue plans plus your own by default (59 with one custom plan); Strength 59 → 9, then 4 days 9 → 6, 13+ weeks 6 → 3; `plans-browse-browser-check` covers facets, clear-all, own-plan search, the Workouts switch, the empty state and Back-with-facets |
| PL3 | My plans management | DONE | management from the row `•••`; distinct counts; a **trained** plan offers Archive (keeps history) instead of Delete, with an Archived list + Restore; `plans-archive-browser-check` proves the record survives and history keeps its name |
| PL4 | Plan page unification | DONE | one page, one week control; day rows expand inline to per-lift targets (6 on the fixture day) resolved through `liftTarget` **with** `ctx`; CTA 504 → **314 px**; page 2,036 px / 25 controls → **1,840 px / 14**; fit below training; `#progActivePlanView`, the day-preview sheet and the `Overview | Structure | Plan` tabs deleted |
| PL5 | Editor: per-exercise targets | DONE | each row is name · **target** · `•••`; the target sheet writes `prescriptions[day][lift]`; 6 target controls on the fixture day; editor 1,770 → **1,596 px**, controls 50 → **38**; 3×12 survives reload, the deload preview shows 2×12, JSON round-trips and clamps |
| PL6 | Editor IA + new-plan entry | DONE | **Plan → Week → Day**: the editor opens on the plan (1,233 px), seven day rows, progression/checks as disclosures, day editor pushed; "New plan" asks where to start (blank / template / copy / import) instead of a name form; a plan day saves as a routine with its targets |
| PL7 | Cleanup + docs | PARTIAL | `collections.js` (no importers), the hero carousel, aplan view, utility row, editor tabs/day strip, landing search and sheet-grid CSS are deleted — **196 blocks, ~1,300 lines**; the brand test now ratchets `.plan-row`. The `programs.css` split into home/page/editor files is **deferred** (cascade-order risk for no product gain) and recorded as the remaining PL7 item. |
| PL8 | Verification | DONE | `npm run preflight` green (verify + 59 browser checks); §22.4 filled; the **device pass is `[You]`** (real phone: today's session, a plan edit, Browse at 390 px) |

### 22.4 Gate evidence

Recorded at the end of PL8. The before column is §22.1; the after column uses the
same fixture and harness.

| Measure | Before | After |
|---|---|---|
| Plans home height (390 px) | 3,216 px | **844 px** (one screen) |
| Visible controls / above the fold | 32 / 21 | **17 / 17** |
| First content top | 337 px (recommendations) | **31 px** (page title) |
| Filter a plan by goal + days + kit | impossible | **Strength 59 → 9 · 4 days 9 → 6 · 13+ weeks 6 → 3** in Browse |
| Find your own plan by name | impossible | Browse search covers catalogue + your plans + routines |
| Plan page height / visible controls | 2,036 px / 25 | **1,840 px / 14** |
| Plan page primary action position | 504 px | **314 px** |
| Per-lift targets on one day | hidden in a sheet, prescriptions dropped | **6 inline targets, `ctx`-correct** |
| Change one lift's sets/reps | impossible | **row target → edit → Save**, and it survives a reload |
| Editor controls per exercise row | 8 | **3** (name · target · `•••`) |
| Editor navigation | three content tabs | **Plan → Week → Day**, progression/checks fold on the plan |
| New plan | name/focus/weeks form first | **starting-point sheet**; name inline in the editor |
| Editor height / controls | 1,770 px / 50 | **1,233 px / 25** (plan screen) |
| Delete/duplicate from My Plans | 3 taps (into the page) | **1 tap** (row `•••`) |

PL1/PL2 measurements are from `npm run plans:audit` at 390×844 with the §22.1
fixture. PL4/PL5 measurements are included; PL6–PL8 fill the rest as they land.


## 24. Tap map (N0–N7) and the Exercise library (EX0–EX4)

**Status: local consolidation (opened 29 Nov 2026).** Owner-directed: review every tappable
screen and improve where a tap goes and what it shows. Runs alongside Plans
(§22); the audit slices (N0/N1) change no product behaviour, and each fix is
routed to the phase that owns the surface so there is still one active phase per
surface.

### 24.1 Measured problem

The app reached **100 destination states** and **367 distinct tap intents**
(`data-action` literals plus handler literals) with no single declaration of
where a tap goes *(measured 27 Nov 2026).* The 2 Dec consolidation registry
holds 99 destinations and 374 intents after removing a retired action and a
duplicate fasting-sheet identity. Three defect classes shipped as a result:

| Finding | Evidence | Severity |
| --- | --- | --- |
| Home load-warning link did not name the Recovery Stats destination and bypassed the Recovery module gate | `js/home.js`; `scripts/module-toggles-browser-check.mjs` drives the warning and disables Recovery | Fixed locally |
| **11 compatibility destinations** are reached by no ordinary control: `hybrid-score`, `load-focus`, `stress-balance`, `goal-progress`, `run-crossref`, `vdot`, `avg-pace`, `weekly-volume`, `strength-volume-trends`, `gym-performance`, `weekly-summary` | `js/navigation/destinations.js` `DECLARED_ORPHANS`, pinned by `tests/destination_registry.test.js`; preserve compatibility until its omission is deliberately proven safe | Retained |
| Retired Hybrid Score hero still contained self-link markup despite no runtime caller | Retired hero removed; compatibility detail and score/history retained, with no self link | Fixed locally |

`tap-audit-browser-check.mjs` counts taps in five flows, `touch-target-browser-check.mjs`
measures 44px on twelve surfaces, and `progress-sections.js` proves a destination
registry works — scoped to one tab. Nothing owned "where does a tap go and what
does the destination say".

### 24.2 Decisions

- **Crawl scope:** every control that changes screen or opens a sheet is tapped
  and classified. In-screen value controls (steppers, toggles) stay with the
  existing tap-audit/touch-target checks.
- **Sequencing:** N0/N1 are audit-only; fixes land in the owning phase.
- **Probe safety:** `mutate`, `destructive` and `external` actions are declared
  but never tapped by the crawler. A destructive probe would test the harness,
  not the app.
- **One owner:** `js/navigation/destinations.js` is the only declaration. Settings
  and Progress registries are consumed by it, not copied.

### 24.3 Defect taxonomy

| Code | Defect | Test |
| --- | --- | --- |
| D1 | Dead tap — looks live, nothing happens in this state | crawler |
| D2 | Silent tap — state changes with no confirmation | crawler |
| D3 | Wrong destination — label promises one screen, another opens | crawler + registry alias |
| D4 | Dead end — no Back, wrong Back label, Android Back exits | crawler |
| D5 | Duplicate — two controls, one job on one screen | crawler |
| D6 | Thin — the destination only repeats the caller | review |
| D7 | No next step — no primary action, empty state with no way out | crawler + review |
| D8 | Unknown affordance — no styling/copy saying what a tap does | crawler + review |
| D9 | Silent truncation — a list claims to be complete but is capped with no continuation | unit + crawler |

D9 was the exercise picker's silent 500-row cap against a catalogue of 5,712.
EX0 closed it with a real total and continuation; EX4 pins the row budget and
browser checks so the same problem cannot come back.

### 24.4 Phases

| # | Slice | Gate |
| --- | --- | --- |
| **N0a** ✅ 29 Nov | Destination registry + `data-action` ratchet | `tests/destination_registry.test.js`: every intent declared, every declaration exists, every observed `data-context`/`data-target`/`data-page` resolves, parents declared, owners exist, orphans pinned |
| **N0b** ✅ 29 Nov | Crawler + pure classifier (`scripts/tap-map-browser-check.mjs`, `js/navigation/tap-map.js`), `--surface=` bounded | Local fixture only; destructive/mutate/external actions never probed; sheet return asserted |
| **N0c** ✅ 29 Nov | Baseline (`docs/audit/tap-map.json` + `.md`), regenerated 2 Dec | EX4 snapshot reached 28/39 origins; current crawl supersedes it |
| N1 ✅ locally | Screen contract (title+scope, one answer, one primary action, honest empty state, correct Back) | All 47 live screens opened, 34 managed overlay identities mapped. Detailed empty-state/metric/module contracts remain in their feature-specific checks. |
| N2–N6 ✅ locally | Fixes: Home/nav → cockpit/sheets → Plans (§22) → Progress → History/Settings/overlays | Home recovery link, contextual Settings Back, Plans tab reset and import return fixed with browser assertions; no classified defects in the complete bounded fixture. |
| N7 ✅ locally | Ratchets in `verify`/`browser:verify` | Added bounded required live-origin gate plus existing intent, paging, module and tap-budget ratchets. All 66 browser checks passed; full crawl remains local. |

**N0a evidence (29 Nov 2026):** `npm run verify` green — 3,126 tests (+11),
typecheck, precache check, workflow check, theme guard, smoke. The registry holds
100 destinations, 367 intents (31 navigate, 4 dynamic navigate, 47 sheet, 46
dismiss, 15 destructive, 29 external, 195 mutate) and 11 pinned orphans.

**N0b/N0c evidence (29 Nov 2026):** the original snapshot attempted 35 origins
and recorded 153 probes at 390px. The Year Review date and previous-session
row findings were audit misclassifications, not demonstrated product defects.

**EX4 refresh (2 Dec):** the initial `npm run tap:map` reached 28 of 39 attempted origins,
probed 181 actual taps and inventoried 68 declared-but-not-probed controls.
The initial 223 count included 42 disabled, unclickable or origin-failure
outcomes; the corrected classifier reports these separately. No defects
were classified in that scope; this is not a zero-defect claim for the whole
app. History detail is distinguished from its list; the Year Review date opens
date-filtered History, and Edit activity opens its existing managed sheet.
The real crawl confirmed the Train recent-activity and Progress strength rows
land on History detail. Both exercise-library faces were reached, including
Back, the form guide and the handoff to Progress. The report now names the 11
origins it could not reopen; expanding those and the remaining unattempted
destinations is N1 work.

**Consolidated crawl (2 Dec):** all 47 requested live screen/face origins
reached; 348 actual tap verdicts, 102 declared-but-unprobed controls, two
legitimately disabled controls, zero unclickable controls, zero origin failures,
and zero classified defects. It observed 37 sheet openings across 19 distinct
overlay identities and checked their return. The registry declares 34 managed
roots; the remaining sheet states are covered where applicable by individual
feature checks, not automatically claimed as crawled. See the generated
`docs/audit/tap-map.json` and `docs/audit/tap-map.md` for the actual sample.

Recorded limitations, each honest rather than hidden:
- managed sheet identity is mapped by the registry; a mismatched or
  unidentified sheet no longer passes simply because an overlay opened;
- the Exercise library is now a crawler origin (`train/library`) and its pushed
  detail is `train/exercise`: `current()` recognises both, `openOrigin` opens
  the library from the Train row (and the Bench Press detail from the library),
  and `openOrigin` waits for `#trainLibraryScreen:not([hidden])` /
  `#trainExerciseScreen:not([hidden])` (the 2 Dec refresh reaches both);
- the Quick Activity full screen is recognised as a sheet and closed with its
  own Cancel, so a GPS start cannot block the rest of a Train crawl;
- repeated rows are keyed by their exercise/entity identity, not only
  action/context — without that the crawler probed the first row and skipped
  every sibling;
- the general fixture does not produce a Home load warning; the required
  module-toggle browser check now renders and taps that exact warning;
- repeated lists use a bounded per-origin probe budget. Destructive, external
  and in-place mutations are not automatically performed. Disabled, unclickable
  and origin-failure outcomes are not counted as successful probes.
The full crawler remains a local audit tool; `browser:verify` runs the bounded
origin gate, alongside the feature-specific and tap-budget checks.

### 24.5 Exercise library (EX0–EX4) — §25

EX1/EX3 now deliver the pushed Train library and the picker handoff. It has
catalogue/custom search with a live count, muscle/movement/equipment selects,
favourites, sanitized custom exercises, 40-row paging, and near-match
suggestions. The picker keeps add/swap; Progress's Main exercises keeps
answering "how is the lift I train going"; the library answers "what can I do?"

The owner-directed Filters sheet, body-part strip and equipment-profile facet
were not part of the shipped first screen. EX2 now owns the detail route; the
remaining filter presentation is deferred until usage evidence shows the native
selects need another surface.

**EX2 detail (2 Dec):** a library row opens `#trainExerciseScreen`
(`train/exercise`, a pushed face whose Back returns to `train/library`). It
states the best working set and the last performed session from
`buildExerciseDetailModel(state, name, { range: 'all' })` — the Progress model,
so there is no second PR rule — and hands the full story to the existing
`progress/exercise` drilldown through **Open in Progress**. A rescued
pre-catalogue `exerciseStatForName` maximum is labelled **Best estimated 1RM**
with no invented last-performed date or dead drilldown link; an unreviewed
catalogue entry says its form guide is not reviewed yet and offers none; a
custom name is sanitised and says it has no catalogue guide. `pr-label.js` is
the one PR badge for the library and picker, converting canonical kilograms
before naming the athlete's unit.

Decisions: **one screen**, pushed inside Train (same pattern as Plans Browse),
reachable from a Train row and from the picker's "Browse all". The picker keeps
its job (add/swap mid-session) and hands off. Progress's Main exercises keeps
answering "how is the lift I train going"; the library answers "what can I do".

| # | Slice | Gate |
| --- | --- | --- |
| **EX0** ✅ 29 Nov | Decisions + registry entry + **kill the silent 500 cap** | The picker states both numbers and pages; D9 closed there (`scripts/library-browser-check.mjs`) |
| **EX1** ✅ 2 Dec | Library screen (`js/exercises/library-model.js` pure + view): search + live count, muscle/movement/equipment filters, Create-your-own, favourites, 40-row paging, near-miss suggestions | `tests/exercise_library_model.test.js` (row budget, filters, last page, near misses, custom dedupe), `tests/exercise_library_view.test.js` (escaping), `tests/exercise_custom.test.js` (sanitise/catalogue/duplicate) and `scripts/library-browser-check.mjs` (search keeps focus, filters reset, favourites, refusals, paging to the end, 320 + 200%). |
| **EX2** ✅ 2 Dec | Detail: your best, last performed, "Open in Progress", unreviewed honesty kept | `tests/exercise_library_detail_model.test.js` (all-time best/last, aliases, hold/carry, rescued best, lbs, custom, unreviewed), `tests/exercise_library_detail_view.test.js` (empty/legacy/unreviewed honesty, escaping, units), `tests/exercise_pr_label.test.js` (one converted PR badge) and `scripts/exercise-detail-browser-check.mjs` (stored history → Progress drilldown, Back + focus, empty/legacy/unreviewed states, guide over detail, 320/390, 200% text, light/dark, 44px). Reuses `exerciseStatForName` + the Progress drilldown; no second PR calc. |
| **EX3** ✅ 2 Dec | Integration: Train entry, in-picker "Browse the whole library" handoff, one favourites owner | The browser check drives BOTH entry points; the star uses one `settings.favouriteExercises` owner (`ex-lib-favourite` updates in place, the picker reorders and repaints); LG1 tap budgets unchanged. |
| **EX4** ✅ locally 2 Dec | Closeout ratchets: catalogue count, row budget, escaping, no new media | `npm run verify` green; model covers more than 40 custom rows, CI inventory pins picker/library/detail checks, existing catalogue/media/escaping guards pass; real tap-map refresh reaches Library and detail. No new media or product UI. |

**CodeQL, resolved 2 Dec:** the eight `js/xss-through-dom` alerts were real
unescaped sinks, not false positives inside trusted builders. `statCard`, the two
insight renderers, `view-fasting`, `view-progress`, `view-recovery`,
`athlete-profile`/`profile-stats` and `home/fasting-card`/`fasting-ring` now
escape their own text (attributes included) and restrict colours with
`safeCssColor`; the local `_esc` delegates to `escapeHtml` so the analyser can
see it. Local CodeQL 2.27.6 (`XssThroughDom`) reports **0** results on the tree
(baseline: 6 on that query version; CI's eight also included `_renderPerformance`
and `renderInsightsHTML`). No builder was declared a barrier unless it actually
escapes.

**Shipped filter shape (2 Dec):** three labelled native selects (muscle /
movement / equipment), full-width so a 200% label cannot clip. They are the
picker's own vocabulary, ephemeral, reset on entry and never a second index. The
owner-directed Filters sheet + body-part strip + equipment-profile facet remains
a presentation upgrade for EX4-or-later, not a second search/count path.

**Out of scope:** animations and any openGym media (Gym-visual licensed), copied
openGym code (clean-room only, §20), promoting catalogue entries into the 157
reviewed core, Ladders/community.

## 26. Experience-first programme (UX0–UX2 and Studio)

**Status: UX0/UX1/UX2 integrated; Studio implemented locally following owner direction (4 December 2026).**
The product direction changed from feature expansion to experience-first
development. The benchmark is the openGym demo's **active workout** flow,
observed as behaviour only; no openGym code, media, assets or wording is used.
UX1 scope is the active strength workout; UX2 is the Home decision surface.
Plans, Settings and Progress remain unchanged, and there is no backend,
dependency or network surface.

### 26.1 UX0 — deterministic synthetic history (DONE)

`scripts/lib/synthetic-athlete.mjs` is a pure, entirely fictional state builder.
It reads no device, file or network and produces the same bytes for the same
options. It carries four completed progressive weeks (with the captured `tr`
target on every set, so the real engine can suggest the next load), a current
week of empty planned rows, a dated PR, six weigh-ins with a target corridor,
finished session sidecars/gym stats and hybrid lift+run days.

`tests/synthetic_athlete.test.js` pins determinism, the blank current week, the
engine's real load-up suggestion, the dated PR, the bodyweight trend and the
same-date hybrid run. `scripts/ux-active-workout-browser-check.mjs` is the first
consumer. Real athlete storage is never read or written.

### 26.2 UX1 — the current exercise leads (DONE locally, corrective pass 3 Dec)

The expanded cockpit card now has one compact **focus block** at the top:

- originally a reviewed form-guide still; UX3 retired the photographs and
  leaves a quiet written technique action below the logger's sets;
- one exercise-wide load decision in an explicit precedence: a
  current-activation **engine suggestion**, then the current plan's **starting
  load**, then **previous performance** as an explicit copy-only fallback. The
  kicker names which one (`Suggested load`, `Plan target`, `Last time`), and a
  suggestion never claims to be the next set;
- one **Use** action that writes only eligible blank rows, focuses the first
  field it filled and persists the draft immediately through
  `commitWorkoutUIState`. It never completes a set, claims a PR or starts rest;
  individual completion stays on the tick. A load accepted for a rep range
  survives even when actual reps are deliberately blank, without saving an
  unedited derived bodyweight display as an entered load.

`js/workout/exercise-focus.js` is a presenter over the existing
`computeDiagnosticForLift` progression, the current plan's starting load and
the existing prior-performance reader. It calculates no second load.
`suggestionRowPolicy` is the one row-eligibility rule: warm-ups, drop sets,
AMRAP/failure rows, role-specific rows, holds/carries and completed rows keep
their own targets; a non-weighted row keeps its load identity and accepts reps
only. `Log all at target` moved below the set rows as a secondary completion
action. It shares the set-entry verdict, counts only successful completions,
reports rejected entries and never starts rest for an entirely rejected batch.

The previous-performance disclosure now sits **below the set rows** and is the
one history evidence surface. When the focus itself is the previous-only
fallback it owns `Use last weights`, and the disclosure hides its duplicate
copy action. Card and header counts are the only progress indicators — the
card/session progress bars are gone — and the focus no longer repeats the row's
per-side plate line.

**Discovered and fixed while driving it:** after Start, a re-render opened two
exercise cards at once because the previously-open card did not clear the
"first field" flag. `renderWorkout` now chooses the ONE open exercise
(`openLiftName`) before it builds any card, so jump / add set / options / tick
cannot open a second. Header taps and the rail share one selection path; tapping
an unfinished open card retains it, while tapping a completed one may advance
to the next unfinished exercise. Correcting a completed set to an invalid value now
withdraws its check, comparison, PR claim, card count, session count, rail
count and next-set cue through one refresh path; `setSetType` also keeps the
row's `data-set-type` in step with the stored type so an AMRAP row is never
treated as ordinary blank work. The row's own ghost is the next-set truth, and
the focus copy stays exercise-wide.

**Preserved:** the row template, tick, plate line, previous-set sheet, RPE,
warm-ups, drop sets, supersets, swap, exercise options, rest timer, persistence
and program-activation isolation. All advanced capabilities stay in the set
sheet or the exercise settings sheet; the default card only adds the decision.

### 26.3 UX1 evidence

| Item | Evidence |
| --- | --- |
| Deterministic fixture | `tests/synthetic_athlete.test.js` — identity, blank current week, real `load-up`, PR, bodyweight, hybrid |
| Focus presenter | `tests/exercise_focus.test.js` — engine → plan → history precedence, units, previous-only action, row eligibility, honest empty |
| Technique | `tests/exercise_technique.test.js` — no retired photos in the precache or cockpit; reviewed instructions remain accessible |
| Rail labels | `tests/session_outline.test.js` — equipment-prefix trimming keeps the movement name |
| Real-browser contract | `scripts/ux-active-workout-browser-check.mjs`: 320/390/412 dark, 390 light, 320 at 200% text; form guide; engine suggestion; Use fills only and never completes; tick → next focus/rest/rail/counts; named navigation; options; resume; offline precache; hybrid day; 44px controls; keyboard weight → value → next row. The corrective passes add kg AND lb accept → immediate reload (both exact reps and a weight-only 8–12 range), single-open after header/jump/add/options/tick, empty/partially rejected/successful bulk completion, withdrawn-set truth, warm-up/drop/AMRAP eligibility, plan-target precedence over archived history, next-set ghost copy, and the 390 first-set geometry/no-lower-than-baseline gate |
| Before/after | `docs/screenshots/ux1-before-{320,390,412}-dark.png`, `ux1-before-390-light.png` and the updated matching `ux1-after-*` set, plus `ux1-after-320-dark-200.png`, `ux1-after-hybrid-390-light.png`, `ux1-after-offline-390-dark.png` and the corrective `ux1-after-persistence-*` and `ux1-after-invalidated-set.png` |
| Geometry | At 390×844 the first set starts at **393 px** (pre-UX1 baseline **522.5 px**, initial UX1 **615.9 px**) with **4** complete working-set rows above the nav; the compact focus block is ~80 px at 390 (320 keeps the action wrapped below the copy) |
| Tap counts | Logging a set stays **1 tap** (tick). Accepting the suggestion is **1 tap** then the normal ticks; **Log all** remains 1 tap; exercise navigation is **1 tap** on the rail. No common flow got slower. |

**Limitations, stated honestly:** UX3 retired the former photographs; motion
media is deferred until a rights-cleared source is chosen. The suggestion is
actionable only when the current activation has stamped history or the program
carries a starting load; otherwise the block honestly falls back to previous
performance or is omitted. At 320 px the focus action wraps
below the copy rather than shrinking the load into a word column. The focus
block is presentation, so setting an offered load still requires the athlete's
tick. Owner review of the screenshots and the real-device gym pass is the next
gate.

### 26.4 UX2 — Home makes today's workout the immediate decision

- Today comes before the week rail (and after any real safety banner or live
  rest). Its 48px primary action follows the title and compact preview, with
  readiness and expanded details below. Completed, rest, unresolved and
  offline states keep their distinct information and actions. When browsing
  a different date or a previous week, the same rail is placed before its
  recap in DOM order; back restores the Today-first layout.
- A fresh planned strength Start calls the existing session clock flow directly
  and persists `in_progress` on the actual date, with no completed sets or
  extra confirmation. Returning Home before the first set offers Resume, and
  reloading and resuming preserves the same clock/key. A run-only day opens
  its panel without starting the strength timer or tracking; an old dated slot
  opens for inspection without changing its date. A Recovery-off rest day offers
  a workout picker instead of a hidden wellness destination.
- Train still offers its own pre-session day/setup preview: its presenter maps
  the Home-only direct strength start to the existing select-day action. An
  active session's workout-wide Settings has a 44px gear beside the exercise
  rail, preserving access after bypassing the preview; the rail itself scrolls.
- Week completion leads with finished; show logged as well only when the counts
  differ, retaining the one existing plan-progress owner. Quick actions now
  precede the weekly summaries. Strength/endurance lead the optional hybrid
  cards; empty weeks have no negative delta badge or fabricated percentage
  split. The athlete's customization, calendar moves, overtraining alerts,
  bodyweight chart, local history and module switches are unchanged.
- **Browser trace, synthetic athlete, 390×844:** Start moved from 347–391px
  to 205–253px; quick actions moved from 1063–1148px to 598–684px (nav starts
  at 754px). Fresh strength start: 2 → 1 tap. The expanded existing Home gate
  asserts the same clock and status after reload, run-only safety, calendar
  selection order, visible count basis, 48px Start, dark/light at 320/390/412,
  200% text, and the direct rest-to-cockpit path. No new browser inventory item.
- Visual comparison: `docs/screenshots/ux2-before-390-dark.png` and
  `docs/screenshots/ux2-after-390-dark.png`, with matching light-theme images,
  plus `docs/screenshots/ux2-after-one-tap-390-dark.png` showing the live
  cockpit reached from Home without a second Start.
- Gate: `npm run preflight` passed (all 67 required browser checks, 630.3s
  with two successful timeout retries); the Train preview, contextual Settings,
  active-program edit and UX1 workout regression checks are green.
- CI reliability: the expanded UX1 check passed in 134.1s on Linux but two
  duplicate verification runs exhausted the 180s ceiling twice. Use its measured
  134.1s shard weight and a bounded 300s ceiling; the assertions and inventory
  are unchanged. A separate job spent 13 minutes installing Chromium and was
  cancelled by the 20-minute job cap, so the shard job has a 30-minute outer cap.
  The aggregate still requires every distinct successful browser result.
- **Device gate:** Android hardware remains untested. Owner review precedes UX3.

### 26.5 Studio — one visual language, not a new feature

The owner selected Studio out of the visual proposals and rejected an initial
pass that still resembled the old card-heavy app. Match the reference's warm
paper/charcoal material, editorial typography, teal primary action, restrained
dividers, flat navigation, and compact calendar and exercise rows. The actual
Home keeps the readiness signal, safety states, real dates and one-tap start.
Train, Progress, Plans, Settings and the live cockpit share the same appearance;
data, existing routes, training targets, module switches and settings IDs do not
change. Studio retains the stored `midnight` palette ID; alternate dark palettes
and light mode remain supported. Shared appearance lives in
`css/brand-consistency.css`, tokens stay in `css/tokens.css` and
`js/theme/tokens.js`.

- Visual evidence: `docs/screenshots/studio-light-home.png` and the matching
  dark screenshot, plus Train, Progress, Plans, Settings and the active
  workout screens in both modes. The `docs/screenshots/studio-light-populated-home.png`
  and `docs/screenshots/studio-dark-populated-home.png` captures use a fictional current week with
  two completed sessions; neither touches the athlete's actual storage.
- Measured contrast: 1,134 real text runs across light and all four dark
  palettes, no new low-contrast text. The first full pass exposed the header
  overflow at 320px/200% text and a stale light body-map colour expectation.
  The corrected wordmark wraps rather than overflowing; the body-map assertion
  matches the contrast-checked ramp. Final `npm run preflight` passed: every
  required browser check, 443.0s with no timeout retries. Owner review and
  the existing Android hardware gate remain outstanding.
- Owner follow-up: Home must never stop at three exercises. The compact view
  remains three numbered rows; “Show all N exercises” expands the single
  complete list in place, including prescribed targets and available last-time
  results. The heading and today's date cell stay synchronized with the
  disclosure. No training data or navigation changes. See the actual local
  captures `docs/screenshots/studio-light-full-workout-collapsed.png` and
  `docs/screenshots/studio-light-full-workout-expanded.png`. The full repeat
  of `npm run preflight` passed: all required browser checks in 509.5s,
  with one successful timeout retry.
- PR #465's initial Linux browser check exposed a 320px/200% text overflow
  in the Progress focus controls (system-font widths differ from macOS).
  Let the controls wrap rather than clipping the last option; the existing
  Progress gate also forces narrower available width to verify all three
  real controls remain readable on either platform. The same 200% pass showed
  the period-totals values and labels painting over the next cell, so its
  track minimum is now `em`-based (four cells become two wider pairs at 200%)
  and the gate asserts every value stays inside its own cell. The History gate
  now waits for the rendered decision and boot marker before its real tap
  instead of racing startup. A later Linux shard tapped Progress while
  bootstrap was still running, so the theme-visibility gate now waits for the
  same boot marker before driving the tab bar.
- Next owner direction: replace the old photographic form-guide presentation
  with a compact looping movement demo. Select a rights-cleared source first;
  never copy openGym's separately licensed artwork. The Studio/Home PR does
  not contain an unlicensed or unreviewed replacement.

### 26.6 Installed PWA launch — canonical root and legacy shortcut

The owner reported the installed PWA could not reach the site while the web
root loaded. Reproduced against production with a real controlling Chromium
service worker: `/index.html` redirects to `/` on Cloudflare; the cached
response is redirected, and replaying it to a navigation with manual redirect
mode causes `net::ERR_FAILED` both online and offline. The original manifest
launch was exactly `/index.html`. The manifest now launches `./` and declares
the old computed Chrome app ID, `/index.html`. The worker explicitly redirects
legacy navigations only when the cached response followed the host's canonical
redirect; direct and bundled hosts keep their original path. The performance gate emulates the
production redirect and checks both launch URLs online/offline, retained local
training and unchanged computed Chromium app identity.

### 26.7 UX3 — the saved workout receipt

The finish screen now tells the athlete what was saved, with the real workout
title, date, training volume or distance/sets/time, earned record values and
the same-workout comparison. The completed lifts keep their performed order,
show their recorded sets and the previous work; a next-time load only appears
when the progression engine has a real prescribed rep target. The next planned
day and completion count use the existing Home week model. History opens the
exact saved activity, or the date's list when the receipt combines activities;
the complete per-set breakdown and folded muscle map remain available. The
footer keeps Done, History and Progress reachable while the receipt scrolls.
The old photo animation and its 284 assets are removed; reviewed written
technique remains at the end of the exercise card. No replacement media or new
training-data store was added. Actual-device validation remains separate.

The actual saved receipt is captured in `docs/screenshots/recap-390-light.png`
and `docs/screenshots/recap-412-dark.png`. The required finish-review check
drives completion, both recap tabs and the exact History destination at
320/390/412px, plus the 320px/200% text layout.

Local verification: static verification passed. The full browser run passed
66 checks and hit one legacy PWA offline-launch timeout; the unchanged
performance gate passed twice in isolation, including both launch URLs and
retained offline training. Both GitHub aggregate browser runs passed all 67
checks, plus static, Android, private Semgrep and Cloudflare preview. PR #467
merged as `e125ed8` on 5 December (Sydney). The timeout did not reproduce; no
service-worker behavior was changed to suppress it.

### 26.8 R-PWA-FIX-1 — versioned modules come from their own release

**Fixed on `opencode/r-pwa-diag` (local, not merged).** The "one-off" legacy
installed-launch timeout was a real product failure: the cached shell loaded and
the ES-module graph aborted, so the app never hydrated. The same network-first
path could also put a newer release's module beside the cached shell.

- **Symptom:** 31–42% of `performance-baseline.mjs` runs failed "legacy launch
  (offline)" (5/16 unchanged, 21/50 instrumented), always with the static shell:
  no `#homePrimaryCta`, 1,451 instead of 2,168 characters of text, the boot
  marker still undefined after 90 s.
- **Cause:** the worker fetched every `/js/` module network-first. On some
  offline launches the renderer cancelled one module with `net::ERR_ABORTED`
  although the worker had already answered it from cache (348 requests → 348
  network failures → 348 cache hits), and one failed module aborts the whole
  graph. The same path wrote a new deploy's module into the active versioned
  cache.
- **Selected fix:** a module listed in `REQUIRED_ASSETS` is immutable for its
  release, so it is served cache-first from the same `CACHE_NAME` as the shell
  and CSS. Modules outside the precache keep network-first plus the runtime
  cache. No new dependency, storage or schema; `CACHE_NAME`, install/activate,
  `skipWaiting`, `clients.claim`, the canonical redirect and app identity are
  untouched. Updates still arrive because any asset edit changes the content
  hash in `CACHE_NAME`, so `sw.js` bytes change, the new worker installs
  atomically, claims the client and `js/sw-reload.js` reloads it.
- **Rejected:** an isolated/cloned request for the network-first fetch does not
  fix release consistency — the blocked-update assertion fails by construction,
  because the network copy is the next release. Stale-while-revalidate writes
  next-release modules into the active versioned cache, producing a mixed graph
  on the following document. A `navigator.onLine` short-circuit measured 4/6
  failures (the worker still reports online under emulation) and is an
  explicitly rejected sole signal.
- **Verification:** the repeated launch guard (five launches per run, both
  hydration markers) failed in every pre-fix run and passes **40/40 launches**
  across eight post-fix runs. The update-lifecycle assertions pass 8/8: a
  blocked update keeps the installed release self-consistent, an interrupted
  install keeps the working cache complete, the app stays usable offline while
  an update is outstanding, and the completed upgrade retires the previous cache
  with training intact. Full `npm run preflight` green — all 67 browser checks
  (496.2 s) and the complete Node suite. Startup medians moved 114→104 ms first
  paint, 668→693 ms cold start, 320→325 ms open workout: within run-to-run
  variance, with identical DOM and heap.

### 26.9 Studio athlete review — proposed slices

**Owner accepted the design direction and order on 5 December 2026.** The design
handoff merged as `332f51c` (PR #471). The sequence is complete: UX4
`c9129d9`, G5 `2908479`, PL9 `87b9167`, IM3 `d63c680` and IM2 `4a9b187` are
merged, deployed and release-built. G5 physical Android verification remains
the one outstanding gate. Codex will set the next product design assignment. The
[athlete walkthrough and visual handoff](design/studio-athlete-review.md) covers
the core routes in Chromium at mobile widths in Light and Studio dark. G5 is the
existing partially delivered item. The implementation sequence is:

1. [UX4 — Next set clear during rest](design/ux4-workout-rest.md). **DELIVERED
   2026-12-06 as `c9129d9` (PR #472).** The rest dock clears the nav and focused
   next row, the completed-row PR badge remains, and one polite live alert
   replaces the floating PR toast. Timer state/actions and workout data are
   preserved for G5.
2. [G5 — Background rest alerts](#171-logging-gaps). **DELIVERED
   2026-12-06 as `2908479` (PR [#476](https://github.com/mjb96/openHybrid/pull/476)).**
   The planned-day reminder half and the closed-app rest alert are implemented;
   automated verification and the signed versionCode 1534 release are complete.
   **Physical Android delivery verification remains outstanding** (owner-deferred
   after merge); the [device matrix](design/g5-android-device-matrix.md) is not
   evidence until it is run.
3. [PL9 — Studio plan editor fields](design/pl9-plan-editor.md). Fix the reproduced low contrast in the Light plan identity fields.
4. [IM3 — Set effort](design/im3-set-effort.md). Show rating coverage and reach existing evidence from Main exercises on the inherited range. Park exercise timing.
5. [IM2 — Muscle volume](design/im2-muscle-volume.md). Lead with ranked weighted sets for the selected period and isolate the current-week guide. Park extra modes and custom ranges.

OpenCode implements each separately under the existing owner approval and
acceptance workflow. Shipped assets, data contracts and delivery statuses
are unchanged by this handoff.

## 27. Workout Logging and Calculation Accuracy — mandatory v1.0.0 milestone

**Status: IN PROGRESS (17 December 2026).** The owner has directed the
takeover to continue the bounded sequence with exact-head approval before each
merge. The [requirement ledger](design/workout-logging-calculation/README.md)
records the requirements and acceptance gates. Swipe Delete and discoverability
merged in #528 (`0.11.0`). The calculation and historical safety slice
[#529](https://github.com/mjb96/openHybrid/pull/529) merged as `08d90c87`
(`0.12.0`, schema v20) from approved head `91382f7e`. The merged tree matched
the approved tree. [Required verification](https://github.com/mjb96/openHybrid/actions/runs/49939758345)
passed on the approved head. WLC-10 bodyweight logging is a `0.15.0` review
candidate in draft [#535](https://github.com/mjb96/openHybrid/pull/535) above
merged Share Studio `0.14.0`; its revised exact head `a212ca32` has green
Required verification. WLC-05 inline RIR/RPE logging is a `0.17.0` review
candidate in draft [#536](https://github.com/mjb96/openHybrid/pull/536) stacked
on that revised #535 candidate; see below.

- [Set options, discoverability, swipe-delete, inline effort, logging settings and bodyweight table](design/workout-logging-calculation/set-options-and-swipe.md)
- [Catalogue audit and proposed metadata](design/workout-logging-calculation/catalogue-audit.md)
- [Historical compatibility, migration, portability and regression matrix](design/workout-logging-calculation/migration-and-regression.md)
- [Production before evidence and proposed mockups](screenshots/workout-logging-calculation/README.md)

**Owner requirements tracked in the WLC ledger**

| ID | Requirement | Summary | Dependencies |
| --- | --- | --- | --- |
| WLC-01 | Unilateral/dumbbell load and rep calculations | Canonical BSS example 20 kg each × 10 reps/leg × 3 sets = 40 kg/rep, 20 total reps/set, 800 kg/set, 2400 kg total, 3 sets/leg; no bodyweight addition. | Canonical model |
| WLC-02 | Independent conventions + exercise preferences | Implements moved/rep, per-implement vs combined weight entry, bilateral/unilateral/alternating, standard/per-side/total reps; contextual labels; editable per-exercise/custom prefs; no runtime name/muscle inference. | WLC-01 |
| WLC-03 | Compact paired unilateral + optional independent L/R | One paired row default; expandable independent sides for unequal load/reps/effort or incomplete side; per-side effort/completion; partial contributions only completed work. | WLC-01, WLC-02, WLC-05 |
| WLC-04 | BSS alignment fix | Root fix outside input cells for all `.set-per-side`/`.set-backoff-hint` rows; aligned at 320/390/412/desktop/200% Light + Studio dark; production before/after captures. | PR1 |
| WLC-05 | Inline RIR/RPE + associated settings | Effort cell/picker; unrated ≠ 0; half steps + 4+; change/clear after completion; Off/RIR/RPE default RIR; rate warm-ups Off default; complete-on-rating Off default, existing validated completion/rest owner; shared state with options/rest dock. | WLC-01, C4 reconcile |
| WLC-06 | Swipe-left reveal Delete + Undo | Red trash Delete right action; explicit tap only; swipe right/tap elsewhere dismiss; one row open; vertical scroll/inputs preserved; exact Undo; same removal/persistence/Undo owner as options; no scaffolding regeneration; persistence failure preserves original; context recalculated. | Existing set-plan/undo |
| WLC-07 | Set-number discoverability + hint | Compact Studio button/chevron affordance retaining tap-for-options; one-time dismissible hint for tap settings/swipe Delete; compact alignment preserved. | WLC-06 |
| WLC-08 | Set options review + rest audit | Retain types/failure/load/conventions/sides/rest/notes/plates applicable/duplicate/insert/remove/optional tempo; hide irrelevant; explicit scope; fix "Rest after this set" vs exercise-wide persistence/precedence; duplicate/insert uncompleted without RIR/PR/completion metadata. | WLC-02/05/10 |
| WLC-09 | Exercise settings + catalogue metadata | Explicit load class/model/default shape metadata for core 157 + metadata-only 5,555 generated/override; custom editable; prefs validated/persisted, never historical rewrite. | WLC-01/10 |
| WLC-10 | Bodyweight exercises without mandatory weight | Unweighted bodyweight reps-only default; timed bodyweight duration default; optional added resistance via existing set/exercise settings; distinguish bodyweight-only/weighted bodyweight/assisted bodyweight/external-load; never assume full body mass; accurate validation/progression/previous/muscle credits/volume/history; relevant table fields aligned. | WLC-01/09 |
| WLC-11 | Accurate calculations across consumers | Canonical calculator for volume/e1RM/PR/records/progression/previous/analytics; per-side reps for eligible unilateral estimates; e1RM policy/suppression; no false cross-convention/legacy PRs; distinguish muscle sets from external tonnage; incomplete side no work/progression. | WLC-01/02/03/10 |
| WLC-12 | Historical compatibility + explicit correction | No silent reinterpretation; legacy resolver exact; frozen calc snapshot stamped on new completed records; preference changes never alter history; legacy backup compatibility; schema migration; explicit safe correction with preview/Undo. | WLC-01 |
| WLC-13 | Portability + future plan/AI compatibility | JSON/CSV/training-context/backups/routines preserve new fields/sides/conventions; explicit CSV side handling; coordinate structured prescriptions/RIR targets/full round trip with deferred 18.7 milestone. | WLC-01/02/03 |
| WLC-14 | Consolidated tracking + evidence | Single ledger/status; report outstanding items after each PR; unit + Chromium + accessible/theme/contrast + preflight gates; physical Android acceptance separately recorded as NOT RUN until done. | Per PR |

**Bounded PR sequence (each separately approved and verified)**
1. PR0 — this consolidated design/tracker package (docs/tooling only; no version bump).
2. PR1 — BSS alignment root fix (`0.10.1` PATCH).
3. PR2 — Swipe Delete + set-number discoverability + first-use hint + transactional removal/Undo hardening (`0.11.0` MINOR).
4. PR3 — Canonical calculation core + catalogue metadata + historical safety/schema plan (`0.12.0` MINOR).
5. PR4 — Bodyweight field model/table/validation/progression across catalogue (`0.15.0` MINOR).
6. PR5 — Loading conventions + exercise preferences + paired unilateral display (`0.16.0` MINOR).
7. PR6 — Inline RIR/RPE + Workout logging settings + rest-dock reconciliation (`0.17.0` MINOR).
8. PR7 — Independent L/R side logging + per-side effort/completion (`0.18.0` MINOR).
9. PR8 — Set options refinement + rest clarity/precedence + duplicate/insert/tempo (`0.19.0` MINOR).
10. PR9 — Portability/backup/CSV/context/plan compatibility (`0.20.0` MINOR).

**Current evidence in this package:** 14 confirmed defects with Node
reproductions and production captures; 2,371 metadata-only bodyweight entries
and 5,555 metadata-only unilateral=false entries audited; production geometry
captured at 320/390/412/desktop/200% Light + Studio dark in
`docs/screenshots/workout-logging-calculation/`; 13 proposed Studio mockups
rendered and inspected; regression matrix and physical Android checklist
recorded. **No shipped source, schema, version or production asset was changed.**

### WLC-05 inline effort and Workout logging settings — review candidate

Branch `opencode/wlc-05-inline-effort-clean` targets `0.17.0` (internal build
`bc4dea94568b0`) and stacks the reviewer corrections on the revised WLC-10
candidate (`a212ca32`, `0.15.0`), published as draft
[#536](https://github.com/mjb96/openHybrid/pull/536). The table adds an inline
44×44 RIR/RPE effort cell with a compact picker generated from
`EFFORT_OPTIONS`, shared canonical `setSetEffort` storage, a secondary Set
options summary/Edit effort, and three Workout logging settings (Off/RIR/RPE
default RIR; Rate warm-up sets default Off; Complete set when rating effort
default Off). The inline cell and combined set-options sheet work across
weighted, bodyweight, timed, assisted, band-resisted and mixed-mode rows while
preserving WLC-10's metadata-filtered load modes, assistance/band fields and
plate hiding; assistance and effort displays are verified in kg and lbs.

Persistence is transactional: picker and rest-dock actions revalidate exact
source identity, lock while saving, await confirmed local persistence, roll
back and show inline errors on failed writes, prevent auto-completion after a
failed save, and remain idempotent on edit/clear/failure without restarting
rest or altering another set. Off preserves stored ratings and hides the
column/rest-dock action; RPE shares stored `rir`/`rpe`; auto-completion
delegates once to the existing validated tick/rest owner and never completes
warm-ups, blank/invalid sets, or re-completes on edit/clear/failure. The picker
drops the redundant note and uses compact side-by-side Failure/Clear rating
actions with 3-column large-text reflow. Schema v20 is unchanged; backup
import/sanitize/merge covers the new keys; no new dependency or server.

**Final review correction (18 December 2026):** after the awaited local write,
the picker revalidates the captured workout/session and exact row before syncing
or firing the saved callback, and automatic completion rechecks that captured
session/row immediately before ticking; a session change, row replacement or
reorder during a pending save suppresses completion and leaves the new/other
row untouched. `setSetEffort`/`_setAt` and the picker share the same
active-workout day resolution (active one-off `sessionDay` wins over selected
programme day), covered by `tests/wlc05_effort_target_identity.test.js`.

`npm run verify` passed static gates and **3,837 Node tests**; the combined
`wlc05-effort-browser-check` and `set-row-browser-check` passed alongside
focused `rest-rating`, `rest-timer`, `core-ergonomics`, `lg2-keyboard`,
`touch-target`, `ux-active-workout`, `settings-interaction`,
`settings-components`, `tap-audit`, `c1-performed-identity` and
`contrast-audit` (0 skips, 0 P0/P1/P2). Full local `npm run preflight` passed
**74/74 required browser checks in 686.9 s (concurrency 3, no retries; `set-row` 166.7 s, `wlc05-effort` 66.0 s)**. Before/after renders plus combined
bodyweight/timed/assisted/band/mixed and RIR/RPE/Off/picker states were
inspected: [WLC-05 gallery](screenshots/wlc-05-inline-effort/README.md).
Physical Android keyboard, system Back, rest alerts and device checks are
**NOT RUN**. Draft PR published; exact-head CI is authoritative and merge
requires owner approval of the exact head.
[WLC ledger](design/workout-logging-calculation/README.md#wlc-05-inline-effort-and-workout-logging-settings--review-candidate-17-december-2026).
### WLC-10 bodyweight entry — review candidate

Branch `opencode/wlc-10-bodyweight-clean` from merged `main` `53f6d2c2`
targets `0.15.0` above Share Studio `0.14.0` (internal build `bfbde9b2d0861`),
published as draft [#535](https://github.com/mjb96/openHybrid/pull/535).
Reverse Crunch accepts reps alone and Plank duration
alone with no Weight field, weight validation or `0 kg` requirement. Metadata
load classification chooses bodyweight/assisted/added-resistance/external field
plans; added resistance keeps Weight, mixed cards keep aligned read-only
Bodyweight/Assist cells, and curated machine/band-assisted catalogue entries
classify as `assisted-bodyweight`. **Review correction:** band role and
supported load modes are metadata-driven across set options, exercise
defaults, routines, previous values and snapshots; a band on a non-assist
bodyweight movement (Push-Up, Reverse Crunch, Plank) is resistance, never
assistance, while assisted-capable movements keep measurable `assistKg` plus
Light/Medium/Heavy band tiers. Set options hide unsupported modes and the
plate calculator is limited to weighted barbell sets. Assistance and band
displays are verified in kg and lbs. Assistance never counts as added
resistance, external volume or e1RM. New bodyweight/assisted/banded completions
clear hidden body-mass `w` and freeze canonical v2 snapshots; History
list/detail/breakdown, recaps, Share, previous values and progression omit body
mass and show assist/band/duration/distance honestly. Legacy completed rows
and routine prescriptions are not rewritten. No schema migration, new
dependency or server was added.

`npm run verify` passed static gates and **3,820 Node tests**; full local
`npm run preflight` passed all **73 required browser checks in 762.9 s**
(concurrency 3, one unrelated `recovery-performance` timeout retry passed),
including the expanded `set-row` check with metadata filtering and kg/lbs
assistance flows. Refreshed captures at 320/390, 200% text and Light/Studio
dark were inspected, including the 200% set-sheet reflow fix; see the
[WLC-10 gallery](screenshots/wlc-10-bodyweight/README.md). Physical Android
keyboard and device checks are **NOT RUN**. Merge requires explicit owner
approval of the exact head. [WLC ledger](design/workout-logging-calculation/README.md#wlc-10-bodyweight-entry--review-candidate-17-december-2026).

### C4 Rate a set during rest — review candidate

Draft [#530](https://github.com/mjb96/openHybrid/pull/530) targets `0.13.0`
on `main` after the `0.12.0` calculation core ([#529](https://github.com/mjb96/openHybrid/pull/529)). The optional **Rate set N**
shortcut in the rest dock opens the existing reps-in-reserve scale. Selecting
a value saves to the exact completed source set and shows the result with
**Edit**. Cancel and Back are non-mutating, the return target is the dock
button, and the rest clock, Pause, adjustments and Skip remain available.

Source revalidation checks workout identity, row shape and set order. A failed
local write restores prior effort and leaves the panel open for retry. The
existing rest snapshot restores a valid source after reload. Legacy snapshots
continue to restore their timer. The existing effort owner is retained on schema v20. [Spec](design/cycle-3/capabilities.md#c4--rate-a-set-during-rest) ·
[Rendered evidence](screenshots/c4-rest-rating/README.md).

On the initial `0.11.0` C4 draft, `npm run preflight` passed `verify` and all 71 browser checks in
654.3 s without retries. The rest-timer check measured two taps via the dock
and three via Set options. An isolated Chromium quota-failure check passed in
Light and Studio dark. Gradle 8.13 `testDebugUnitTest assembleDebug` passed
with `versionName` `0.11.0` and internal build `b364456243d45` in the APK.

The `0.13.0` stack passed static verification and all 72 Chromium checks. The
first modal-accessibility attempt timed out. Its unchanged retry and isolated
rerun passed. The dedicated rest-rating check verified swipe Delete, exact Undo
and failed-delete rollback without changing the rest deadline.

GitHub run [49942097826](https://github.com/mjb96/openHybrid/actions/runs/49942097826)
failed the workout-picker step before Tuesday opened. The browser check now
waits for the picker transition and pending navigation, then requires Tuesday
to render before asserting that Monday’s rest was cleared.

The prior draft passed [Required verification](https://github.com/mjb96/openHybrid/actions/runs/49962047673).
The reconciliation against merged `main` preserves its runtime tree and
requires fresh exact-head CI and owner approval. Physical Android
rest alerts, IME and system Back are **NOT RUN**. Swipe Delete merged as [#528](https://github.com/mjb96/openHybrid/pull/528)
at `93943bcb` (`0.11.0`). Share Studio will need a version newer than C4.

### Share Studio — review candidate

Share Studio targets `0.14.0` above the `0.13.0` C4 draft. The workout receipt
and History open the same editor for templates, photos, presets and PNG
export. The editor keeps the existing workout facts and exact History identity.
The focused browser check verified every template and aspect, PNG and ZIP
export, local photo and crop persistence, paging, presets and modal focus.
The photo preview and reopen render the same stored JPEG. The Android build,
lint and unit tests passed. Physical Sharesheet, IME and Back tests remain
outstanding. Local `npm run preflight` passed all 73 required browser checks
in 698.8 seconds. The first theme-visibility attempt timed out and its unchanged
retry passed. [Design](design/share-studio.md) ·
[Inspected gallery](screenshots/share-studio/README.md).

## 23. Session log

- **2026-12-19 — v0.21 owner-review refinement pass: editorial activity detail, dense charts, realistic interval HR fixtures, reimport integrity, classification reconciliation and local real-FIT diagnostic (`0.21.0`, draft PR [#543](https://github.com/mjb96/openHybrid/pull/543)).**
  - On `opencode/v0.21-activity-history` above `36da8393`, frozen the restored Body Muscles heatmap files (no artwork/style/layout edits) and delivered the targeted owner-requested pass without new scope/dependency/backend: (1) **editorial activity detail** — `js/activities.js` + `activity-detail.js` compact header with title/date/classification/device and Share + contextual overflow (Repeat/Rename/Edit/Change activity type/Save as routine/Detach/Delete), flat sport-prioritised 2×2 primary metrics, large HR chart immediately following for F45/HIIT/functional (239/239 px visible in 390 initial viewport), HR zones, visual aerobic/anaerobic TE scales, intervals/laps, collapsible additional statistics, Recording information, hidden single-option tabs, removed redundant timestamp labels, attached F45 conditioning hierarchy preserving logged strength row/workout, running/cycling/strength/motocross-specific priorities and zero-only power/cadence hidden. (2) **chart refinement** — dense series drop persistent dots, clean line/subtle area with focused active marker, metric-specific theme colours, real dropout/pause/peak preservation incl min/max envelope + endpoints on downsampling, sparse Progress dots unchanged; readout below graph/fullscreen/data table/keyboard retained. (3) **fixtures** — realistic interval-based HR with peaks/recoveries/dropouts for F45 (356 samples/343 HR/avg146/max177) and functional circuit (88/83, avg130/max154) replacing staircase slope; tests cover peaks/recoveries/gaps/downsampling. (4) **reimport integrity** — new `js/activities/recording-reconcile.js` non-destructive metadata+stream merge (timestamp-union samples, existing values/channels/laps/sets/events/route/metadata win/conflicts, incoming-only enrichment), explicit destructive Replace only by choice, title/notes/classification/attachment/logged-evidence preservation, honest `rollbackFailed`/`rollbackErrors`/`cleanupErrors`, alternate-export potential matching (default skip, no silent duplicates/unrelated merges), identity seed excludes sample/lap/set counts; preview conflict/richer/alternate hints. (5) **classification consistency** — shared `reconcileRecordingType` in editor and preview/update moves standalone IDs/custom titles, creates/removes owned run sessions, keeps strength `gymStats`/links/logged evidence aligned, run rows accept only run-like attached type refinements; tests cover run→functional→run, run→motocross, cycling→motorised, attached strength retag/reimport and browser Change activity type. (6) **local real-FIT diagnostic** — `npm run fit:diagnose -- <path.fit> [--json]` (`scripts/diagnose-fit.mjs` + `scripts/lib/fit-diagnostic.mjs`) reports privacy-safe sport/messages/metrics/samples/charts/zones/TE/pauses/persistence/render coverage and parse→persist→render losses without paths/titles/serials/coordinates/values; synthetic tests remain distinct from genuine Garmin acceptance and no real FIT committed. (7) **evidence** — `scripts/activity-history-redesign-capture.mjs` produced 38-capture before (detached `36da8393` + same realistic fixtures) and after sets with 0 overflow and F45 chart visibility 0/203→239/239 px; main gallery refreshed to 50 captures + 2 real exported share PNGs + 10 untouched heatmap captures; representative Light/dark/320/390/412/200% detail, all sports, chart scrub/expanded/pace, share exports and restored heatmap visually inspected; ledger/FIT matrix/migration/contracts/architecture/handoff/gallery updated.
  - Evidence: `npm run verify` passed typecheck, version mirrors 0.21.0, regenerated build `b3d1883c87f06`/precache `openhybrid-v122-hfc8945468dd6`, guards, **4023 tests (4023 pass)** and smoke; Android local Gradle `testDebugUnitTest lintDebug assembleDebug` **BUILD SUCCESSFUL in 7 s** (merged debug `versionName=0.21.0`, local-only debug artifact); full local `npm run preflight` passed **76/76 required browser checks** in **963.0 s** (concurrency 3; 4 timeout retries passed on retry); `activity-history-browser-check`, `history-browser-check`, `edit-saved-browser-check`, `progress-hub-browser-check` and doc link/fact checks passed. Draft PR [#543](https://github.com/mjb96/openHybrid/pull/543) refinement implementation head `b4698c5c63e5e3dcd22871aea190daee6ba56a24` passed exact-head Required verification run `50437126906` (Classify, Web static verification, Browser checks 1/3–3/3, Android verification, Required verification aggregate), Security scanning run `50437126869` (Analyze JavaScript), CodeQL and Workers preview; this docs/evidence follow-up is the branch head and its exact-head CI is authoritative. No merge/deploy/tag/release; physical Android/real-Garmin acceptance **NOT RUN**.
- **2026-12-19 — v0.21 Activity History & Garmin FIT Import implementation candidate (0.21.0, schema v21, DB v4; draft PR).**
  - On `opencode/v0.21-activity-history` from merged `main` `ff0ae4fe` (PR #542 docs closeout; PR #541/0.20.0 merged at `e9a1a5a9`), restored the exact pre-#541 Body Muscles Apache-2.0 path/heatmap rendering and active attribution in `NOTICE.md`; added first-class `state.activityTitles` naming with shared Rename/Reset/Cancel dialog and propagation through Today/Week, cockpit (sticky active title + Workout settings rename), Finish review, History/calendar, recap, Progress strength/muscle/running rows, search, Share/copy/routines and backups; added comprehensive local FIT engine (`js/fit/fit-engine.js`, reproducible vendored parser patch for FIT `set` 225/repeated messages), canonical activity taxonomy, IndexedDB v4 `activityStreams`, deterministic `fit_<hash>` identity, import preview/commit/rollback, attach/enrich/update/detach without double counting, adaptive timestamped interactive activity detail and privacy-controlled share PNG; added schema v21 additive migration and envelope v4 stream portability/cleanup with archived-FIT-route week support.
  - Evidence: `npm run verify` passed plus typecheck/version/build-id/precache/guards/smoke; full local `npm run preflight` passed **76/76** required browser checks in **848.9 s** (concurrency 3, two timeout retries passed); new `activity-history-browser-check` registered in inventory; contrast audit 0 P0/P1/P2; Android Gradle `testDebugUnitTest lintDebug assembleDebug` succeeded (merged debug manifest `versionName="0.21.0"`); 45 captures + 10 heatmap captures inspected with zero overflow. Version `0.21.0`, build id `b20b2c062abf1`, cache `openhybrid-v122-hebd806d8c418`; draft [PR #543](https://github.com/mjb96/openHybrid/pull/543) opened (`3ab08768` exact-head Required verification run `50421269297` passed; final head CI authoritative); no merge/deploy/tag/release; physical Android remains NOT RUN. [Ledger](design/v0.21-activity-history/README.md) · [FIT matrix](design/v0.21-activity-history/fit-support-matrix.md) · [Migration](design/v0.21-activity-history/migration-and-backup.md) · [Gallery](screenshots/v0.21-activity-history/README.md).

- **2026-12-19 — Progress & Analytics 2.0 independent source-review final correctness pass, merge and production verification (`0.20.0`, merged in [#541](https://github.com/mjb96/openHybrid/pull/541)).**
  - Starting from `a893f5e9`, corrected four confirmed review findings without redesign/feature/schema changes: (1) **record book calculation-convention isolation** — `buildRecordIndex` rows, best e1RM/date and PR counts now compute per canonical lift + exact setup bucket + calculation convention, so incompatible conventions cannot compete for an all-time best or share counts; collision-only `legacy convention`/`current convention` labels preserve ordinary legacy presentation and direct collector legacy event shape; row evidence matches the exact detail bucket. (2) **historical record navigation** — featured achievement, all-time table row, PR feed, Progress record card and compare-sheet PR action carry serialized setup bucket + cohort + date; app/router/entity state forwards them; `buildExerciseDetailModel` accepts explicit read-only historical `setupId` (null no-setup, archived/unrecognised ids resolved) and `cohort`, shows `Record context · … (archived) · … convention` + active-setup-unchanged copy when context differs and opens the full bucket when the record date is outside the active range; active equipment preferences never mutate and ordinary exercise links retain active-context/latest-convention behaviour. (3) **programme activation comparisons** — removed the silent 370-day adherence cap (60-week/413-day run counts 60/60 planned/logged weeks); one `effectiveWeekActivationId`/`slotActivationId` rule now covers activation options, slot-index dedup (legacy vs stamped overlapping same-date sessions kept distinct while legacy copies still dedupe), adherence logged-date set and PR event activation attribution, so activation-specific PR counts and adherence share consistent membership for legacy weeks/overlapping dates/>1-year runs; no historical schedule is manufactured. (4) **PR description build identifiers** refreshed to the final verified build/cache.
  - Regression coverage: new 7-test `tests/progress_final_pass.test.js` covers convention-isolated record rows/events vs exact detail evidence, collision-only labels/legacy event shape, navigation payloads across records/Progress/compare, archived setup + exact cohort rendering without active preference mutation, >370-day adherence (60 weeks), legacy/overlapping activation membership and PR attribution, and unstamped legacy state; extended `scripts/records-browser-check.mjs` with rendered Home ↔ archived Commercial gym record navigation via table, Progress record card and PR feed (out-of-range full bucket, archived context, localStorage activeSetupId/archived unchanged).
  - Evidence: `npm test` passed **3,951 tests, 3,951 pass, 0 fail**; `npm run typecheck`, `npm run version:check`, `npm run build-id:gen`/`precache:gen` (build `bef33ba6394bd`, cache `openhybrid-v122-hcaa439e7840f`), `records-browser-check --required` and `npm run verify` passed. Full local `npm run preflight` passed **75/75 required browser checks in 795.8 s** (concurrency 3, one timeout retry passed on retry). Android local Gradle `testDebugUnitTest lintDebug assembleDebug` completed `BUILD SUCCESSFUL` (Temurin JDK 17/Gradle 9.1.0/SDK 36), merged manifest `versionName="0.20.0"` and APK build id `bef33ba6394bd` (8.3 MiB debug APK). Refreshed seven-mode + photo-split gallery, exported share-card PNGs and geometry are in [Progress 2.0 gallery](screenshots/progress-analytics-2/README.md); ledger/acceptance matrix: [Progress & Analytics 2.0 ledger](design/progress-analytics-2/README.md). Exact-head CI on owner-approved head `41e73573` was green: Required verification [50385532091](https://github.com/mjb96/openHybrid/actions/runs/50385532091) (Web static verification, Browser checks 1/3–3/3, Android verification, required aggregate) and Security scanning [50385531992](https://github.com/mjb96/openHybrid/actions/runs/50385531992) (CodeQL). Squash-merged as `e9a1a5a9176c132d7c27e2179d82d7e475735914` (merged tree `9cd5f409adb03c4dea8ecc104417272035bddbcd` matches approved head). Production `https://openhybrid.app` serves all **450** staged files byte-for-byte with `0.20.0`, build `bef33ba6394bd` and cache `openhybrid-v122-hcaa439e7840f`; production browser smoke verified the active worker, all 433 required precache entries, Settings → App & support metadata, update cleanup of seeded previous cache `openhybrid-v122-h0fc9f7017832` and offline reload/navigation with zero page errors. Post-merge Security scanning [50396213834](https://github.com/mjb96/openHybrid/actions/runs/50396213834) and Cloudflare Workers production build [d01e599d-f7dd-4d70-a059-ba732daa12b6](https://dash.cloudflare.com/9b587b2823b7d00089cccb50fb8a7809/workers/services/view/openhybrid/production/builds/d01e599d-f7dd-4d70-a059-ba732daa12b6) passed. No tag, signed APK publication or release; physical Android **NOT RUN**.
- **2026-12-19 — Progress & Analytics 2.0 final targeted quality and correctness pass (`0.20.0`, draft PR [#541](https://github.com/mjb96/openHybrid/pull/541) on `opencode/progress-analytics-2`).**
  - On top of the previously green candidate `8f237360`, the owner-requested final targeted pass (no feature expansion, no merge/deploy/tag/publish) delivered: (1) **equipment setup comparability release blocker** — shared `js/analytics/comparability.js` adapter (setup bucket keys, archived/restored/unrecognised historical labels, active setup context, alias-combined uniformity check, exercise+setup+calculation-convention keys); `period-compare.js`/`compare-sheet.js` strength comparisons now match only exact canonical exercise + setup bucket + convention with ≥2 dated sessions each, fail closed on mixed/malformed lift entries (excluded and noted), keep legacy vs stamped separate, label removed/unrecognised setups and clarify current-schedule adherence; `strength/pr-index.js` is setup+cohort aware, skips mixed entries, preserves legacy event shape and adds complete `allEvents` (range/period consumers no longer truncated by the 60-row feed); records/pinned/overview/exercise analytics/Main exercises/All lifts/share cards show setup context and separate rows; pinned/exercise analytics/Main exercises scope to active setup and latest calculation convention; v0.19 logger/engine/recap PR baseline untouched. (2) **interactive chart refinement** — compact static inspection readout below the plot replaces the floating overlay/ResizeObserver, selected date/value/PR + previous/delta context + action opens the selected session, split pointer/keyboard hints with keyboard copy hidden on coarse touch-only interfaces, redundant direction arrows removed next to signed percentages, scrub/keyboard/fullscreen/data tables/history links retained. (3) **anatomical artwork refinement** — refined original SVG silhouette/proportions, shoulder/torso/limb transitions, muscle contours, readable inactive dark-mode muscles and accent-stroke/soft-glow selected highlight while retaining regions, owners, decorative mode and accessible alternatives. (4) **exercise analytics polish** — responsive 2×2 summary keeps `102.5kg × 5` unbroken at 390 dark/320/200% and handles 3-digit/decimal/lbs/long names, redundant latest-session jump removed, exercise-detail set-record lbs tail fixed and exercise share-card volume double-conversion fixed (painted once in display units); exported Progress/exercise PNGs inspected. (5) **final correctness review** — 7D/custom boundaries, zero vs missing, zero denominators, warm-ups, edits/deletes, muscle totals, e1RM vs direct records, current-schedule adherence projection, display-export unit consistency and PR events beyond the feed limit verified with new `tests/progress_comparability.test.js` (11 tests) plus updated `progress_analytics_2.test.js` and `progress-hub-browser-check.mjs`.
  - Evidence: `npm test` passed **3,944 tests, 3,944 pass, 0 fail**; `npm run typecheck`, `npm run version:check`, `npm run build-id:gen`/`precache:gen` (build `b9f9bca756b2b`, cache `openhybrid-v122-hbbafdd1430f8`) and `npm run verify` passed. `progress-hub-browser-check --required` passed with readout-below-plot/no-overlay, split hints, exercise readout session action, no redundant jump, unclipped summary and zero 320–412/200% overflow. Full local `npm run preflight` passed **75/75 required browser checks in 870.0 s** (concurrency 3, one timeout retry passed on retry). Android local Gradle `testDebugUnitTest lintDebug assembleDebug` completed `BUILD SUCCESSFUL` (Temurin JDK 17/Gradle 9.1.0/SDK 36), merged manifest `versionName="0.20.0"` and APK build id `b9f9bca756b2b` (8.2 MiB debug APK). Refreshed seven-mode + photo-split gallery, exported share-card PNGs and geometry are in [Progress 2.0 gallery](screenshots/progress-analytics-2/README.md); ledger/acceptance matrix: [Progress & Analytics 2.0 ledger](design/progress-analytics-2/README.md). Exact-head PR CI is authoritative and recorded on draft PR #541; no merge, deploy, tag or publish, physical Android **NOT RUN**.
- **2026-12-18 — Progress & Analytics 2.0 review candidate (`0.20.0`, draft PR [#541](https://github.com/mjb96/openHybrid/pull/541) on `opencode/progress-analytics-2`).**
  - On `opencode/progress-analytics-2` from merged `main` `9cb72183` (`0.19.0`), the coordinated Progress & Analytics 2.0 refinement was implemented without a schema migration (v20), new dependency, backend/network call, new favourites/photo store or Training Intelligence rewrite. Requirements ledger, research, calculation matrix, implementation ownership and acceptance matrix: [Progress & Analytics 2.0 ledger](design/progress-analytics-2/README.md); final before/after + directions gallery: [Progress 2.0 gallery](screenshots/progress-analytics-2/README.md). Three directions (Momentum chosen/refined, Performance Console, Training Atlas) were rendered from realistic synthetic data and inspected.
  - Delivered: (1) **Ranges** — `7D 30D 3M 1Y All` with 30D default, rolling 7-day/previous-7-day windows, discreet custom date panel with inline validation and equal previous window, daily weekday buckets for 7D/short customs, range propagation across dashboard/hub/Set effort/Muscle load/Strength drilldown, additive validated/merged `settings.ui.progress.range` persistence surviving reload. (2) **Momentum hub** — refined hero with four-cell summary inside it omitting the active headline metric, persisted Volume/Sets/Sessions chips, `Pinned exercises` cards reading existing `favouriteExercises` + canonical `buildExerciseDetailModel` (sparkline/latest/change, same drilldown, no duplicate meta, no new store), featured + supporting Record book with gain pills/collapsed method and distinct kind labels. (3) **Original anatomy & muscle depth** — original inline SVG front/back artwork in `js/analytics/anatomy.js` (19 canonical keys, mirrored paths, pointer-addressable regions with hover titles/selected state and decorative mode; SVG is `role="img"` and the 44px native 19-muscle select/filter chips are the keyboard/screen-reader equivalent) shared by rewritten `body-heatmap.js`; large interactive Training map with All/Direct/Assisting filter, 19-muscle select, direct vs assisting split, previous-period sentence, 8-week trend, contributing exercises and exact contributing workouts; `muscles.js` adds credits/contributors/activity ids/weekly history; earlier vendored SVG-path module removed, `NOTICE.md` historical attribution retained. (4) **Reusable interactive charting** — `charts/chart-geometry.js` + `charts/interactive-chart.js` with previous overlay, PR markers, pointer/touch scrub (`touch-action: pan-y`, no scroll hijack), keyboard arrows/Home/End/Enter, `ResizeObserver` tooltip clamp, data table, full-screen dialog with Escape/focus restore/backdrop, reduced-motion CSS. (5) **Records & exercise analytics** — records sheet summary/featured/gain/method/estimate-direct/unit conversion/wrapped names; chart-led exercise analytics with new range vocabulary + custom label, hero latest session/e1RM change/relative-strength estimate, metric switch, previous-best line/PR markers, scrub/fullscreen/data table, 44px latest-session jump, Performance read coaching context, Direct set records, Pin to Progress and Share chart (`drawExerciseProgressCard`, existing `CARD_*` constants). (6) **Compare periods** — pure `period-compare.js` + managed `compare-sheet.js` (`sheet/progress-compare`) with selected/previous/preset/activation/custom options, equal/unequal window normalisation, totals/per-week rates/average session/active days/volume/run distance, activation adherence projected from the current schedule with explicit unavailable reason, matched same-exercise median e1RM only with ≥2 dated sessions each, muscle share deltas, PRs and method notes; focus-preserving repaint, inline validation, Escape/backdrop/Close focus return. (7) **Consistency, photos & cohesion** — year heatmap compact 53-week annual strip + active weeks/longest streak + quarter tabs (3 visible, all 12 grids/day buttons retained, measured time only); photo viewer Side-by-side/Split comparison with 44px reveal range and dated badges while staying IndexedDB-local; token-only studio cohesion layer in `css/brand-consistency.css`/appended `css/progress.css` across every Progress section/detail screen; destination registry intents now **406** with AGENTS count updated; build-id `b078542ad4564` and `sw.js` regenerated.
  - Evidence: full Node suite passed via `npm test` (3,933 tests, 3,933 pass; includes new 17-test `tests/progress_analytics_2.test.js` covering 7D DST/buckets/propagation, custom validation/previous/persistence/import-merge, chart geometry/keyboard/data/expansion, original anatomy addressing, muscle credits/contributors/history, map filters/drilldowns, pins, records, equal/unequal/activation comparisons, share paint and year heatmap strip/tabs/all months; updated `tests/exercise_range_handoff.test.js`); `npm run typecheck`, `npm run version:check`, `npm run build-id:gen`, `npm run precache:gen` and `npm run verify` passed. Extended real-Chromium contracts passed: `progress-hub-browser-check` (131.1 s in preflight; 7D persistence/reload, custom validation/six-day buckets, keyboard + pointer chart scrub/fullscreen, records, 19-key anatomy map tap/filter/select, pin→Progress→unpin, compare sheet options/switch/activation/custom/fit/focus return), `records-browser-check`, `measures-browser-check` (five explorer ranges + Split photo comparison) and `all-lifts-browser-check` (new range list + Performance read trend). Full local `npm run preflight` result: passed **75/75 required browser checks in 721.7 s** (concurrency 3, no timeout retries; progress-hub 131.1 s, touch-target 20.6 s, navigation-origins 49.9 s). An earlier full-preflight run exposed one touch-target failure on sub-44px SVG muscle polygons — fixed by making the SVG `role="img"` with pointer-addressable regions and the 44px native 19-muscle selector as the keyboard/screen-reader equivalent, so `touch-target-browser-check` now measures 2,064 controls with 1 documented geometric floor — and a transient navigation-origins timeout that passed standalone in 50.6 s before the final green run. After that green local run, exact-head CI surfaced two portability issues — missing-file doc links and Linux-font wrapping of the 320px Endurance band actions (487px tall vs the 470px budget) — fixed with backtick-free removed-module wording in entry docs and narrow-band padding/action compaction in `css/progress.css`; the affected `progress-hub-browser-check`, `doc_links` and `doc_facts` suites passed locally on the follow-up tree, and the final exact-head CI run is authoritative. Android: local Gradle `testDebugUnitTest lintDebug assembleDebug` `BUILD SUCCESSFUL` with Temurin JDK 17/Gradle 9.1.0/SDK 36 (52 tasks, 8 executed/44 up-to-date), merged manifest `versionName="0.20.0"`, APK `APP_VERSION="0.20.0"` and build id `b078542ad4564` (8.2 MiB debug APK). Captures: seven hub/detail modes (`390-light`, `390-dark`, `320-light`, `412-light`, `412-dark`, `390-light-200`, `320-dark-200`) plus photo split at three modes; `geometry.json` reports zero overflow, zero undersized hub buttons, five range chips/30D default, four summary cells, 19 anatomy keys, compare table fit with 12 metric rows, 7D seven weekday rows, year 53 weeks/4 tabs/3 visible of 12 months, photo split 72% with 44px range, zero page errors; representative renders inspected. Exact-head PR CI is authoritative; no merge/deploy/tag/publish and physical Android **NOT RUN**. Deferred: slice 5 external strength-import richness/portability (owner-scoped).

- **2026-12-18 — Personalised Training Intelligence final review candidate (`0.19.0`, ASC-07a/ASC-08a, PR [#540](https://github.com/mjb96/openHybrid/pull/540)).**
  - On `opencode/personalised-training-intelligence` from released `main` `4de32632` (`0.18.1`), per-exercise progression preferences (Inherit/Double/Linear/Rep-first/Autoregulated, effective source + reset) and an optional preferred RIR range resolve through the source-aware precedence owner (authored J&T/Shed → explicit prescription/call override → plan style → exercise preference → global default → Double); effort resolves independently, plan prescription wins without mutating stored targets, and Program Editor adds scope copy + `Use app default instead` reset. Optional setup profiles on `settings.exercisePrefs` (create/rename/select/soft-archive/remove/`Removed setups` restore, setup increment + per-unit ladder, 8 active separate from 32 stored definitions, opaque collision-resistant `exs_<time>_<random>` ids, bounded names) stamp newly completed sets with `setupId` (never overwriting existing stamps; un-tick/invalid correction/shape uncomplete/copied workout withdraw or omit; swap clears unstarted row's `setupId`; legacy unstamped sets = null bucket; mixed sessions fail closed), isolate logger/recap/Home/Progress history per setup, never transfer load recommendations across setups, and stay out of routines/plan JSON/training context. Import validation/repair/merge round-trip the additive fields and stamps; schema v20 and legacy records are unchanged.
  - Consistency/recovery review and independent acceptance corrections: Progress stall list routes every lift through the engine/TI1 path (no legacy barbell divergence); Rep-first/focus extra reps cap at an explicit range top; graduated return replaces the 21→22-day cliff with ≤14 normal / 15–41 ease-back / 42+ restart across adaptive, TI1 and Home; owned ladders remain authoritative for feasibility but pass `assessEquipmentLoadStep`/`EQUIPMENT_STEP_POLICY` proportionality (ACSM/NASM-anchored 10% compound / 5% isolation reference bands, 20% / 10% bounded ceilings, surplus-evidence gate, absolute+relative copy and keep/consolidate or smaller-step alternatives; configured step without ladder unchanged; assisted/bodyweight/timed/TI1 snapping excluded); partial effort needs ≥2 (or 1 of 1) sufficient rated sets while failures remain direct evidence; `js/workout/recovery-context.js` maps existing readiness/risk owners to `high`/`watch`/`null`, excludes `highRpeStreak`/`scoreSlide` feedback signals from progression caution (Home risk card retained), matches sleep freshness to readiness (latest ≤2 local days), and honours new `Recovery-aware progression` setting (default On; non-boolean imports repaired) while leaving ordinary Home readiness/risk information untouched; logger/Home/Progress hold under genuine caution (`consider-recovery` on high-risk miss) with the coaching note and no duplicate score/state mutation/auto plan change; saved receipts stay historical. The review also audited the three older browser fixtures (`all-lifts` genuine finished TI1 repeated-miss stall; `home-today` 35-day ease-back copy; `ux-active-workout` reverted the candidate's improper fixture `gymRpe` clearing and added no-load-increase ease-back assertions) and assessed per-exercise vs workout/location-wide setup switching (kept per-exercise; no new subsystem). ASC-07b role targets, ASC-08b volume/transfer and physical Android remain deferred/NOT RUN.
  - Evidence: `npm run verify` passed typecheck, `0.19.0` version mirrors, build-id `b4bac58589dff`/precache checks, workflow/theme guards, **3,902 Node tests** and smoke. Review regression coverage (`exercise_setups`, `progression_preferences`, `progression_consistency`, `risk` plus updated adaptive/engine/Home/stall/evidence/recap/import/routine suites) covers restore/collision/caps/swap, equipment proportionality matrix, stale sleep/opt-out, near-failure plans, conflicts, returns/deloads, repeated holds and no mutation. New real-Chromium `personalised-training-browser-check` (inventory **75**) covers inheritance/reset/setup CRUD/restore/stamping/untick-re-stamp/switch/Cancel, equipment-limit focus, recovery setting toggle/persistence, Program Editor reset, and 390 Light, 412 Light + 390/320 Studio dark 200% overflow/44px measurements. Full local `npm run preflight` passed **75/75 required browser checks in 712.6 s** (`concurrency 3, no timeout retries; personalised-training-browser-check 27.5 s`). Android: local Gradle `testDebugUnitTest lintDebug assembleDebug` completed `BUILD SUCCESSFUL` with Temurin JDK 17, cached Gradle 9.1.0 and Android SDK 36 (`testDebugUnitTest` up-to-date; lint/package executed), merged debug manifest `versionName="0.19.0"`, APK assets `APP_VERSION='0.19.0'` and build id `b4bac58589dff`. Inspected ten rendered captures: [PTI gallery](screenshots/personalised-training-intelligence/README.md); decisions, review findings, worked examples, acceptance matrix and limits: [Personalised Training Intelligence ledger](design/personalised-training-intelligence/README.md). PR #540 carries the final review head; exact-head CI is authoritative; merge/deploy only after that exact head is green and owner-authorised (none recorded in this candidate note); physical Android **NOT RUN**.

- **2026-12-18 — Home planned-workout disclosure consistency (`0.18.1`, reconciled release candidate).**
  - Reconciled onto merged `main` `2662ec82` (`0.18.0`, after merged #535–#538), preserving Training Intelligence 2.0. The Home planned-workout card's `Show all / Show fewer exercises` and `Workout options` controls share one full-width disclosure pattern (48px minimum row at default text, `10px 4px 10px 0` padding, 14px/1.3 type, 16px chevrons right-aligned on one vertical axis, matching expanded/collapsed colour and 180° rotation, whole row tappable). The shared `todayCardHTML()` component means the Train Today card uses the same pattern. Related disclosures were audited; no paired control needed unrelated redesign.
  - Evidence: `npm run verify` passed **3,869 Node tests** and static gates on reconciled `0.18.1` (build `bcc2673f73a79`); full local `npm run preflight` passed **74/74 required browser checks in 732.5 s** (concurrency 3; `contrast-audit` timed out once and passed on its allowed retry), including reconciled `home-today-browser-check` (92.4 s) and `v7-home-train-browser-check` (106.9 s). Measured 390px Light rows are all `324 × 48px` with 16px chevrons aligned at `353px` (`0px` delta), Home rows are both `346 × 48px` at 412 Studio dark with aligned chevrons, and 320px Studio dark 200% wraps labels without overflow. Inspected before/after Home and Train renders: [Home disclosure gallery](screenshots/home-disclosure-consistency/README.md). Exact-head CI is authoritative; physical Android remains **NOT RUN**.

- **2026-12-18 — Adaptive Strength Coaching (Training Intelligence 2.0) (`0.18.0`, merged in [#538](https://github.com/mjb96/openHybrid/pull/538)).**
  - Merged as `2662ec82` from the owner-verified final head `f2c4c3e0`; merged tree matches approved tree, and production `https://openhybrid.app` serves all **439** staged files byte-for-byte (cache `openhybrid-v122-hd37d0d7d5048`, version `0.18.0`, build `bd882a977698a`) with a production browser smoke verifying the active worker, cached adaptive module and offline launches.
  - On `opencode/training-intelligence-2` reconciled onto merged `main` `2f5dc09a` (`0.17.1`, after #535/#536/#537), the unified read-only adaptive evaluator handles weighted non-barbell, bodyweight, added-resistance, assisted (numeric/band tiers), banded, fixed/range reps, timed holds and distance work with Double/Linear/Rep-first/Autoregulated strategies, Strength/Hypertrophy/Endurance focus, equipment-step bounds/owned-rung reductions, optional prescribed RIR/RPE ranges, strict invalid/contradictory/unrated effort handling (never zero RIR), comparable-history stall detection (rising reps inside a range are progress), and planned-deload/warm-up/incomplete guards. Prescribed effort ranges integrate into strict TI1 barbell progression while J&T/Shed models remain authored. Logger focus, saved recap, Progress stall list and Home repeated-miss action share the engine decision; Program Editor target sheet/styles, plan JSON, routine copies/validation, training context and Settings Progression controls persist the additive fields/settings without changing schema v20 or legacy records.
  - Independent release review corrections: archived adaptive receipts carry their programme/activation identity; autoregulated copy states effort once and band reductions name the next tier; previous-session source evidence uses a pure shape-aware formatter without invented `0 kg`/`0 reps`; bodyweight/band/assisted rep increases offer reps-only `Use N reps` apply with suggested placeholders while timed/distance/assistance changes stay display-only; Home defers its effort prompt when both latest performances are within/easier than a prescribed effort range and names timed/distance units in repeated-miss evidence; malformed band tiers reject; lb display formatting matches the app formatter; backup import sanitises progression preferences; unfinished J&T/Shed receipts do not project a next load.
  - Evidence: `npm run verify` passed **3,869 Node tests** and static gates; full local `npm run preflight` passed **74/74 required browser checks in 906.1 s** (concurrency 3; `contrast-audit` and `performance-baseline` each timed out once and passed on their allowed retry); exact-head CI on `f2c4c3e0` passed Required verification, all three browser shards, Web static verification, Android verification, Analyze JavaScript, CodeQL and Workers preview. Rendered captures inspected: [adaptive coaching gallery](screenshots/adaptive-strength-coaching/README.md); ledger, literature limits and ASC-01..08 (ASC-07/08 proposed): [Adaptive Strength Coaching](design/adaptive-strength-coaching/README.md). Physical Android remains **NOT RUN**; the optional recovery-signal hook is tested but not yet wired into a production surface.

- **2026-12-18 — Home Workout options menu bug fix (`0.17.1`, merged in [#537](https://github.com/mjb96/openHybrid/pull/537)).**
  - On `opencode/home-workout-options-fix` reconciled onto `main` `f373082b` (`0.17.0`, after merged #535/#536), the Home Today card replaces the left-clipped floating Workout options `.action-menu` with an inline expandable Studio action group (`Choose another workout`, `Move this workout…` when movable). The trigger toggles, `aria-expanded`/chevron match state, actions are 44px+ full-width in-card rows, selecting an action collapses before its sheet opens, Android Back dismisses the expanded controls before navigating away, and scroll position is preserved. Shared `js/ui/action-menu.js` now clamps inside all viewport edges (including tall 200% lists), toggles from the same trigger and scopes its deferred outside-tap timer; the History inline Activity actions menu was audited as already safe.
  - Regression coverage: `tests/home_today_card.test.js`, new `tests/action_menu.test.js`, and `scripts/home-today-browser-check.mjs` (320/390/412 × both themes × 200% collapsed/expanded prescription matrix) plus updated `scripts/move-day-browser-check.mjs`. `npm run verify` passed 3,839 Node tests; full local reconciled `npm run preflight` passed **74/74 required browser checks in 826.2 s** (concurrency 3, two timeout retries passed on retry). The optional full `tap:map` crawl reached 54/54 origins and reported two existing unrelated navigation findings (`progress/exercise` Back landing `train/exercise`; `history/detail` Share opening `sheet/unidentified`), left for a separate fix; no menu regression was found. Before/after renders were inspected: [Home Workout options gallery](screenshots/home-workout-options/README.md). Merged at approved exact head `282b0eaa` as `2f5dc09a`; merged tree matches approved tree. Physical Android remains **NOT RUN**.

- **2026-12-17 — WLC-05 inline RIR/RPE and Workout logging settings review candidate (`0.17.0`, draft [#536](https://github.com/mjb96/openHybrid/pull/536)).**
  - `opencode/wlc-05-inline-effort-clean` now stacks the revised WLC-10 bodyweight candidate (`a212ca32`) on `0.17.0` (build `bc4dea94568b0`). The table adds an inline RIR/RPE effort cell and compact picker over shared canonical `setSetEffort`, Set options keeps a metadata-filtered load section plus secondary summary/Edit effort, and Settings → Training → Workout gains the Workout logging group (Off/RIR/RPE, warm-up rating, complete-on-rating). Off preserves history and hides primary entry points; RPE shares stored `rir`/`rpe`; auto-completion uses the existing tick/rest owner once for valid incomplete working sets. Persistence hardening makes picker/rest-dock/row effort and failure writes transactional with identity revalidation, saving locks, rollback plus inline errors, idempotent edit/clear after completion, and no auto-completion after a failed save; no rest restart or cross-set mutation. Final review correction: the picker and automatic completion revalidate the captured workout/session and exact row after the awaited write / immediately before ticking, and mutation/picker share active-workout day resolution, with pending-save session/row/reorder regression coverage. Combined coverage verifies RIR/RPE on bodyweight, timed, assisted, band-resisted and mixed-mode rows in kg/lbs.
  - `npm run verify` passed 3,837 Node tests and static gates; combined `wlc05-effort-browser-check` and `set-row-browser-check` passed with focused `rest-rating`, `rest-timer`, `core-ergonomics`, `lg2-keyboard`, `touch-target`, `ux-active-workout`, `settings-interaction`, `settings-components`, `tap-audit`, `c1-performed-identity` and `contrast-audit` green. Full local `npm run preflight` passed **74/74 required browser checks in 686.9 s (concurrency 3, no retries; `set-row` 166.7 s, `wlc05-effort` 66.0 s)**. Combined renders at 390 Light and 320 200% plus RIR/RPE/Off/picker and bodyweight/assisted/band/mixed states were inspected. Physical Android remains **NOT RUN**. Draft [#536](https://github.com/mjb96/openHybrid/pull/536) updated; exact-head CI is authoritative and merge requires owner approval. [Candidate](#wlc-05-inline-effort-and-workout-logging-settings--review-candidate) · [WLC ledger](design/workout-logging-calculation/README.md#wlc-05-inline-effort-and-workout-logging-settings--review-candidate-17-december-2026) · [Gallery](screenshots/wlc-05-inline-effort/README.md).
- **2026-12-17 — WLC-10 bodyweight entry review candidate (`0.15.0`, draft [#535](https://github.com/mjb96/openHybrid/pull/535)).**
  - On `opencode/wlc-10-bodyweight-clean` from `main` `53f6d2c2`, Reverse Crunch and Plank accept reps/time without Weight or a weight error; metadata drives bodyweight/assisted/added-resistance/external rows, band role and supported modes, curated machine/band-assisted entries expose measurable `assistKg` plus Light/Medium/Heavy band tiers, mixed cards keep aligned read-only Bodyweight/Assist cells, and new bodyweight/assisted/banded completions clear body-mass `w`, freeze v2 snapshots and count only actual external load in volume. History/recap/Share/previous formatting omits body mass, `0 kg` and `0 total reps`; legacy records and routines are unchanged.
  - Review correction: band role and supported load modes are metadata-driven; Push-Up/Reverse Crunch/Plank bands resist rather than assist; set options hide impossible modes and plate math; routines/previous values/snapshots use the same rules; kg/lbs assistance displays verified. `npm run verify` passed 3,820 Node tests and static gates; `npm run preflight` passed all 73 required browser checks in 762.9 s (one unrelated timeout retry passed), including the expanded `set-row` check in 167.3 s. Physical Android remains **NOT RUN**. Draft [#535](https://github.com/mjb96/openHybrid/pull/535) updated; exact-head CI is authoritative and merge requires owner approval. [Candidate](#wlc-10-bodyweight-entry--review-candidate) · [WLC ledger](design/workout-logging-calculation/README.md#wlc-10-bodyweight-entry--review-candidate-17-december-2026) · [Gallery](screenshots/wlc-10-bodyweight/README.md).

- **2026-12-17 — Share Studio prepared as a review candidate (`0.14.0`).**
  - Built on the verified C4 head `c5707d99` with schema v20. The same stored image is used before and after reopening. Verified persisted crop controls and inspected updated synthetic PNG and UI captures. Gradle `testDebugUnitTest lintDebug assembleDebug` passed. Physical Android acceptance remains outstanding.
  - [Share Studio candidate](#share-studio--review-candidate) and [gallery](screenshots/share-studio/README.md).

- **2026-12-17 — C4 Rate a set during rest prepared for review (targets 0.11.0).**
  - Rebased onto #527 (`3795fd83`) and reconciled V8’s merged status against #526.
  - The rest-dock rating uses the existing effort fields and validates the completed source set before saving. See the [C4 review candidate](#c4-rate-a-set-during-rest--review-candidate) and [gallery](screenshots/c4-rest-rating/README.md).

- **2026-12-16 — WLC takeover reconciled against GitHub and production.**
  - The alignment fix [#527](https://github.com/mjb96/openHybrid/pull/527)
    shipped in PWA `0.10.1` (`3795fd83`, build `b5d67a39a48dc`). The live
    template matched the merge and the row geometry check passed.
  - Swipe Delete and discoverability [#528](https://github.com/mjb96/openHybrid/pull/528)
    stay in review. The takeover tightened Undo, local save failure recovery,
    swipe gesture handling and Back/focus. See the
    [implementation captures](screenshots/workout-logging-calculation/README.md#pr2-swipe-and-first-use-hint).
  - The unfinished calculator and C4 drafts were preserved. Continue the
    calculation slice with the history and backup contract. Physical Android
    acceptance remains outstanding.

- **2026-12-15 — Workout Logging and Calculation Accuracy milestone design package recorded (mandatory v1.0.0; PROPOSED, design only).**
  - Consolidated every recent owner logger requirement into
    [docs/design/workout-logging-calculation/README.md](design/workout-logging-calculation/README.md)
    and companions (`set-options-and-swipe.md`, `catalogue-audit.md`,
    `migration-and-regression.md`): canonical unilateral/bodyweight load model,
    independent conventions, compact paired/optional independent sides, BSS
    alignment, inline effort/settings, swipe Delete/Undo, set-number
    discoverability, set options/rest audit, exercise prefs, catalogue-wide
    bodyweight field adaptation, history/PR/volume/progression rules and
    portability compatibility. Includes WLC-01–WLC-14 ledger with dependencies,
    acceptance criteria, status all PROPOSED and 10-PR sequence (`0.10.1` PATCH,
    `0.11.0`–`0.18.0` MINOR) awaiting owner approval; no implementation code,
    schema, version, precache or production asset changed.
  - Reproduced 14 defects (BSS volume 200 vs 800/2400, `5 per side` for 10/leg,
    Goblet 400 vs 200, dumbbell each/total e1RM 26.67 vs 53.33 false PR,
    bodyweight Reverse Crunch/0 kg and 2,371 metadata-only bodyweight entries,
    all 5,555 metadata-only `unilateral:false`, rest precedence plan 180 vs
    override 90/Off, portability drops). Captured actual production `0.10.0`
    BSS misalignment at 320/390/412/desktop/200% Light + Studio dark with
    `measurements.json` (390: reps input 17.5px above weight; 320/200%: 32.5px)
    and current set-options sheet; rendered and inspected 13 proposed Studio
    mockups preserving the current logger design plus a full regression matrix
    and physical Android checklist.
  - Status: design/tooling commit on `docs/workout-logging-calculation`, not
    merged; no PR opened/pushed, no version bump, no tag/release/signed build.
    Owner approval of this specification/layout/sequence is required before PR1;
    physical Android and existing G5/APK1 gates remain NOT RUN.

- **2026-12-15 — V8 Active workout cockpit implemented for owner review (targets 0.10.0).**
  - On `opencode/v8-active-workout-cockpit` from `main` `7a89cc7d`, the open exercise card leads with `Exercise N of M` (and superset position), the next incomplete set carries `aria-current="true"`, and the active header stats reflow at 320/200% without overlap or dropped labels. Existing set shape/warm-up/hold/carry/superset/effort/rest/keyboard/receipt owners are unchanged; no schema or new store.
  - `closeFinishSessionModal` is transactional: it snapshots day draft/dates/session key/PR stats, awaits the local save, and on failure restores the draft and keeps the finish review open with inline recovery, **Export backup** and re-enabled **Finish Workout** / **Keep Training**; no false receipt or navigation, and retry saves once. `js/workout/lifecycle.js` exposes a pure unsafe-to-restart guard with `window._hybridGetWorkoutLifecycle()` / `window._hybridFlushWorkoutForRestart()` for V15b.
  - Policy/version: public `0.10.0` (MINOR), checked mirrors and regenerated internal build id/precache; no tag, GitHub Release or signed build. Evidence: `npm run verify` 3,725 Node tests plus static gates; targeted `ux-active-workout`, `finish-review`, `set-row`, `lg2-keyboard` and `rest-timer` browser checks passed; full local `npm run preflight` passed **71/71 browser checks in 640.8 s** (one timeout retry passed); Gradle debug build passed with merged manifest `versionName="0.10.0"`; V8 captures regenerated and inspected (`docs/screenshots/v8-cockpit/README.md`). Exact-head CI recorded on PR. Physical Android device gates remain outstanding.

- **2026-12-15 — Semantic versioning, pre-1.0 baseline and release management delivered.**
  - PR [#523](https://github.com/mjb96/openHybrid/pull/523) squash-merged at approved head `362aae10af6ca3ed50dae08aaa5d10d6e66f1e6c` as `7a89cc7d3e0b7ee49a9d55e2fe003f51822c0023`; merged tree matches. The owner's revised directive sets the initial public semantic baseline to **`0.9.0`**; OpenHybrid remains pre-1.0 until the approved roadmap and release-readiness gates complete, and **`v1.0.0` is reserved for the first complete, stable public GitHub release** (never created prematurely). PATCH is bug fixes/minor refinements; MINOR is new features/significant redesigns/substantial improvements; MAJOR is generation/breaking compatibility.
  - `package.json` `version` is the single public source (strict `MAJOR.MINOR.PATCH` or `MAJOR.MINOR.PATCH-rc.N`); `npm run version:check` keeps `APP_VERSION`, `package-lock.json` and Android's default `versionName` synced. `js/build-info.js` (`npm run build-id:gen`/`build-id:check`) carries the content-derived internal build identifier; Settings → App & support displays both the running public version and internal build identifier, with About repeating them.
  - Every production PWA/Android change requires a newer public semantic version through the PR version-bump gate; docs-only, tests/tooling and internal development builds do not bump it. Release guards support pre-1.0 and `-rc.N` versions with strict semantic ordering; pre-1.0/RC milestones are GitHub pre-releases. Android `versionCode` remains the monotonic commit count, never reset; floor 1554 is pinned to `docs/RELEASES.md`. Signing, offline behavior, data and update mechanisms are unchanged.
  - Evidence: integrated PR #522 at `f9314c34` preserving mandatory Sex selection/schema v19 and all 71 browser checks; `sw.js` and `js/build-info.js` (`b528982913cea`) regenerated. Exact-head CI was fully green. `npm run verify` passed 3,721 Node tests; local preflight passed **71/71 browser checks in 659.3 s**; Gradle debug build passed with `versionName="0.9.0"`. Post-merge `main` synced, production served cache `openhybrid-v122-h8ae83ba73fe3`, 21 runtime files matched bytes, and live production Chromium confirmed Settings `openHybrid v0.9.0` / `Internal build b528982913cea` plus mandatory Male/Female enforcement. No tag, GitHub Release or signed build was created.

- **2026-12-15 — Mandatory Sex selection delivered.**
  - [PR #522](https://github.com/mjb96/openHybrid/pull/522) squash-merged at approved head `e949e2320f03624ca85c36aa1fb88d225b2c20d5` as `4c810f4ce3487f8cb1a2b10cf4f4cf063cb3bbec`; merged tree `7de2ee58` matches the approved head. Exact-head Required verification was fully green (static, all browser shards, Android, CodeQL, Workers preview).
  - On `opencode/mandatory-sex-selection` from `main` `a51e5be7`, **Sex** is required with canonical stored values `male`/`female`. New profiles choose explicitly in onboarding; existing/legacy/missing/null/invalid profiles get the non-dismissible prompt on launch; valid profiles are never prompted; Profile can change but not clear/reset; validation, store, cross-tab sync, imports and merge enforce the rules. Schema v18→v19 maps legacy values to temporary unresolved `null`; history/notes/weight/photos/preferences are preserved and no sex-dependent calculation existed to change.
  - Backups remain compatible: legacy values normalize to temporary unresolved `null`, Merge keeps a valid local choice or fills unresolved from a valid import, Replace prompts before continuing, exports are canonical. Browser/Android Back, Escape, direct navigation, reload, restart and offline launch cannot bypass the prompt. UI follows Studio in Light/dark at 320/390/412 and 200% text.
  - Evidence: `npm run verify` passed; full `npm run preflight` passed 71/71 browser checks in 791.0 s; new `mandatory-sex-browser-check` and updated modal accessibility pass; Gradle `testDebugUnitTest assembleDebug` succeeded and API 36 ARM64 emulator WebView verification passed onboarding, legacy prompt, hardware Back, direct hash, restart and data preservation. Captures: [mandatory Sex gallery](screenshots/mandatory-sex/README.md). Physical-device acceptance remains outstanding (owner/device gate).

- **2026-12-15 — V3 Settings directory delivered.**
  - PR [#521](https://github.com/mjb96/openHybrid/pull/521) squash-merged as `a51e5be7` from approved head `a9a87b17`; merged tree `aae8f1b1` matches the approved tree. The six-category Studio directory, search and single Profile entry are delivered; V8 remains the next visual slice after the semantic-versioning PR.

- **2026-12-15 — V3 Settings directory implementation evidence (pre-merge record; delivered in PR #521).**
  - On `opencode/v3-settings-redesign` from main `3061273c`, Settings now opens the approved six-category Studio directory with one local search, one Athlete → Profile entry and one quiet Your data panel. Existing leaf routes, page IDs, aliases, store paths/defaults and contextual owners are unchanged; six presentation category routes are declared in `js/navigation/destinations.js`.
  - Search finds leaves and visible settings, omits module-hidden entries, scores within one field/word (`thm` → Theme; `backup` → Data & backup) and restores query/focus on Back. Shared leaf/Profile visual polish keeps 64 px rows, 36 px icon tiles, 48 px controls and Light/Studio dark parity.
  - Deferred separately: V6 Profile/Goals, Running leaf, week-start/rest-alert moves, V5b Data centre, V15a updates, V14 offline/help/privacy, Android permission diagnostics, new preferences and storage-quota UI rollback. Specification: [V3 visual spec](design/cycle-3/settings-v3-visual-spec.md); captures: [V3 gallery](screenshots/v3-settings/README.md).
  - Evidence: `npm run verify` passed; full `npm run preflight` passed 70/70 browser checks in 852.6 s (three timeout retries, all passed on retry); `contrast-audit` 0 P0/P1/P2 across five modes; Settings surface checks and `tap-map --surface=settings` (21/21 origins, 0 defects) passed; full tap-map 54/54 origins with only the pre-existing Progress exercise Back expected-destination row.
  - Exact-head Required verification was recorded on the PR. Delivered in PR #521; no signed build, tag or release.
