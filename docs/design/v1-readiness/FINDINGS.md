# Findings and recommended owner decisions

*Baseline `d58d3463` (`0.21.0`), 19 December 2026. Severity reflects risk to a
stable `v1.0.0` public release: **P0** = data-safety/release blocker; **P1** =
high-impact correctness/trust or mandatory-scope blocker; **P2** = targeted
quality/portability/perf gap; **P3/observation** = minor/host/positive. These
findings are reported, **not silently fixed**, on this review-only branch.
Each has a reproduction/evidence source and proposed acceptance criteria.*

> **M1 implementation status (19 December 2026, reconciled draft PR #545 on
> `opencode/m1-data-safety`, pending exact-head CI/owner merge):**
> `V1-BACKUP-RESTORE`, `V1-QUOTA-ROLLBACK` and `V1-FIRST-WEEK-ESCALATION` are
> addressed by the bounded M1 data-safety milestone (public version `0.22.0`)
> reconciled onto merged M2 main `26e82a7b` with a focused persistence
> failure-mode review (fail-closed split markers/counts/corrupt slices, stale-tab
> generation guard, concurrent-boot lock, aborted transaction and root-commit
> rollback, honest staging quota copy). Evidence and acceptance matrix:
> [M1 ledger](../m1-data-safety/README.md) and
> [`m1-data-safety/evidence.json`](../m1-data-safety/evidence.json). Physical
> Android and genuine Garmin FIT gates (`V1-DEVICE-GATES`) remain **NOT RUN**.

> **M2 implementation status (19 December 2026, MERGED and production-verified
> as `0.21.1`, PR #546, main `26e82a7b`):** `V1-TARGET-SHEET-200`,
> `V1-ACTIVE-HEADER-SCROLL`, `V1-RECEIPT-COMPARISON`,
> `V1-SHARE-DEFAULT-DRIFT` (owner confirmed shipped defaults; spec/docs only),
> `V1-HISTORY-DOM` (bounded 60-row pages; 10y/500-FIT DOM 38,675 → 2,404 nodes;
> integrated open 194 ms/render 111 ms) and `V1-HOST-BEACON` (host observation
> doc) are delivered; `V1-PROGRAM-JSON-SILENT` previews a complete normalization
> report and duplicate warning with explicit choice and zero writes on
> cancel/failure (remaining §18.7 schemas/routine JSON/AI prompts stay deferred).
> Production serves 460/460 staged files byte-for-byte and production Chromium
> verification passed **38/38** checks. M2 ledger and captures:
> [m2-ux-fixes](../m2-ux-fixes/README.md) +
> [`docs/screenshots/m2-ux-fixes`](../../screenshots/m2-ux-fixes/README.md).
> `V1-CSV-CONVENTION-LOSS`, WLC scope, Garmin and physical-device gates are
> unchanged; M3 logging/portability completion is stacked on reconciled M1.

## Top ten findings (ranked)

| Rank | ID | Severity | Finding in one sentence |
| --- | --- | --- | --- |
| 1 | `V1-BACKUP-RESTORE` | **P0** | A complete 10-year/500-FIT backup exports 119.46 MB but the app's own restore refuses files over 60 MB. |
| 2 | `V1-FIRST-WEEK-ESCALATION` | **P1** | A beginner's normal single first-week session triggers "Overtraining risk — back off" and readiness 15/100. |
| 3 | `V1-QUOTA-ROLLBACK` | **P1** | Near the ~5M localStorage quota, a failed tick remains visibly completed in memory/DOM (stored 0) until reload, and 500-FIT state is already at 4.77M chars. |
| 4 | `V1-WLC-SCOPE-INCOMPLETE` | **P1** | The mandatory WLC milestone remains partial (conventions/side UI/set-options/correction/portability richness) and needs delivery or explicit owner waiver before v1.0. |
| 5 | `V1-GARMIN-PR-BLOCKED` | **P1** | Draft PR `#534` is stale (12 conflicts, version 0.15.0), hardware A–F NOT RUN, store not done, SDK/AGPL and duplicate-FIT decisions open. |
| 6 | `V1-DEVICE-GATES` | **P1 gate** | Physical Android acceptance and real Garmin FIT validation remain NOT RUN; automated/synthetic evidence cannot close them. |
| 7 | `V1-TARGET-SHEET-200` | **P2** | At 320px/200% the programme target sheet clips RIR min/max placeholders to "Optic" and opens without its title/close visible. |
| 8 | `V1-ACTIVE-HEADER-SCROLL` | **P2** | After scrolling in active workout, exercise-card heading peeks behind/overlaps the sticky stats header area. |
| 9 | `V1-RECEIPT-COMPARISON` | **P2** | Partial-session receipt shows `-89.8% / -9 sets` against a prior full session without partial-session basis. |
| 10 | `V1-CSV-CONVENTION-LOSS` | **P2** | CSV/context/programme exchange still drops load modes, independent sides and convention metadata (WLC-13/§18.7 partial). |

Also recorded below: Share Studio default/spec drift, silent programme-JSON
normalisation, History DOM growth, and production host cloudflare beacon
configuration.

## P0 — release blocker

### `V1-BACKUP-RESTORE`

- **Severity:** P0.
- **M1 status (draft PR, pending merge):** Addressed by OHB v1 streaming archive
  export/restore + bounded legacy v4 streaming. `m1-benchmark.mjs` proves the
  10y/500-FIT UI export → fresh restore → reload → semantic compare → re-export
  (500 streams/180,500 samples/1,500 laps/route/titles/settings) with a 3.09 MB
  archive in ~1.7 s export / ~1.4 s preview / ~0.8 s restore, and a 71.5 MB
  legacy v4 UI restore; see M1 ledger/evidence. Physical Android backup/restore
  remains **NOT RUN**.
- **Evidence:** [`evidence/performance.json`](evidence/performance.json)
  (`backups['10y-500fit']`); reproduction script
  [`tools/performance-audit.mjs`](tools/performance-audit.mjs).
- **Observed:** With 10 years of history, 500 synthetic FIT recordings and
  180,500 stream samples, Settings → Data & backup exported a **complete v4
  backup of 125,258,142 bytes (119.46 MB)** in 1,516 ms (500 streams included).
  Selecting that same file for restore into the app produced no preview and was
  refused in 16 ms:
  > `THAT BACKUP IS 119.5 MB — OVER THE 60 MB IMPORT LIMIT. GPS ROUTES ARE USUALLY THE BULK OF IT.`
- **Impact:** The app can create the only backup file for a long-history user
  and then refuse to restore it; a real data-loss/recovery failure for a
  local-first product and explicit `v1.0.0` release blocker.
- **Recommended direction:** Owner chooses a policy: streamed/chunked import
  without a 60 MB JSON-string cap; split archive (state/routes/streams parts with
  manifest); or explicit opt-in stream-exclusion export with truthful coverage
  (not labelled complete). Never silently drop routes/streams from a
  "complete" backup. Add export→restore round-trip test at `10y-500fit` scale
  and copy explaining size limits.
- **Acceptance criteria:** Complete synthetic 500-FIT backup created by the app
  restores successfully (or is split into parts each verified to restore);
  incomplete/stream-excluded exports are visibly labelled and preserve local
  streams on Replace per existing coverage rules; round-trip preserves titles,
  history, recordings, streams, routes and settings; copy matches actual limits;
  no regressions in small backup/merge tests and production-style export.

## P1 — high-impact / mandatory-scope findings and gates

### `V1-FIRST-WEEK-ESCALATION`

- **Severity:** P1 (core coaching/trust correctness; can look health-alarming).
- **M1 status (draft PR, pending merge):** Addressed by the shared dated load
  baseline evidence gate (`js/metrics/training-load.js`): readiness excludes
  load until 28 observed + 8 loaded days with no ≥21-day return gap, shows
  `Building your baseline` calm copy, risk suppresses load signals and requires
  corroboration for ACWR escalation (spike weight 3), profile C preserved and
  first-week captures at 320/390/412 Light/dark inspected; see M1 ledger.
- **Evidence:** [`evidence/user-journeys.json`](evidence/user-journeys.json)
  profile F; [`journeys/f/home-first-week-390-dark.png`](../../screenshots/v1-readiness/journeys/f/home-first-week-390-dark.png);
  fixture in [`tools/review-fixtures.mjs`](tools/review-fixtures.mjs) (F).
- **Observed:** After one normal 4-set session in week 1 (no established load
  history), recomputed `loadMetrics` yield an acute:chronic ratio above 1.5 and
  Home shows **"🚨 Overtraining risk — back off"**; readiness is **15/100**
  ("Limited signal"). Profile C with a genuine 4-week baseline + heavy spike
  correctly raises the escalation with evidence; D/E/G behave honestly.
- **Impact:** Beginners are told they are overtraining after their first
  workout; undermines trust in coaching/readiness and could confuse a real
  overtraining warning.
- **Recommended direction:** Require a minimum chronic-history/load-observation
  window before ACWR/overtraining escalation can fire (or derive a conservative
  baseline guard), and use honest "building your baseline" readiness copy in
  the first weeks. Preserve genuine spike detection (profile C) and existing
  D/E/G behaviour. This is a risk-model/metric-owner change requiring
  Codex/product approval.
- **Acceptance criteria:** Fixture F shows no overtraining warning and a
  non-alarming baseline/developing readiness state; fixture C still shows the
  same escalation evidence/acknowledgement; D/E/G assertions unchanged; unit
  tests cover 0, 1 and early-week sessions and 4+ week baseline; browser
  journey passes at 320/390/dark/Light.

### `V1-QUOTA-ROLLBACK`

- **Severity:** P1 (storage availability / transient false UI state).
- **M1 status (draft PR, pending merge):** Addressed by split storage
  (`HybridStateSlicesDB`, archived weeks + recordings offloaded; 10y/500-FIT
  localStorage 4.77M → ~42.8k chars, 15y/750 stress 7.16M → ~52.0k chars with
  full migration/retry/orphan/mirror tests) and central failed-write rollback
  reconciling live state/DOM/timers/toasts across mutation families; see M1
  ledger/evidence. Physical Android disk-full/SAF remains **NOT RUN**.
- **Evidence:** [`evidence/performance.json`](evidence/performance.json)
  (`10y-500fit`: stored state 4,769,554 chars, near ~5M Chromium localStorage
  quota); [`evidence/data-integrity.json`](evidence/data-integrity.json)
  scenario `quota-failure-tick` (stored `completed` 0 after reload, live/DOM
  1/4 before reload, toast "DEVICE STORAGE IS FULL — THIS CHANGE WAS NOT
  SAVED. EXPORT A BACKUP NOW.").
- **Observed:** The failure is warned honestly and stored data stays 0 after
  reload, which is good. But the in-memory state and DOM show the set completed
  until reload, creating a false sense that the set was saved if the user keeps
  training; the appState ceiling is reached by a realistic 10-year/500-FIT
  scenario even though sensor streams live in IndexedDB.
- **Recommended direction:** Reduce `appState`/localStorage footprint (e.g.
  offload large archived history/stream summaries to IndexedDB with validation
  and migration, or bound/compact archived weeks/recording summaries) and make
  every failed write roll back the live UI state / disable false completion with
  clear retry/export recovery; test near-quota and real Android disk-full.
- **Acceptance criteria:** At `10y-500fit` scale logging/ticking does not hit
  quota in normal use or the app size has documented headroom; injected write
  failure leaves stored **and** live/DOM state consistent (completed remains 0)
  with retry/export recovery; reload preserves stored truth; migration/import
  round-trip covers any offloaded data; full preflight + physical Android check.

### `V1-WLC-SCOPE-INCOMPLETE`

- **Severity:** P1 release-scope gap (not a regression in delivered paths).
- **Evidence:** [`DELIVERY_STATUS.md`](DELIVERY_STATUS.md) WLC table,
  [WLC ledger](../workout-logging-calculation/README.md), source inspection in
  [PORTABILITY.md](PORTABILITY.md).
- **Observed:** WLC core/alignment/bodyweight/inline effort/swipe-delete are
  merged (`#527`, `#528`, `#529`, `#535`, `#536`, plus C4 `#530`), but the
  milestone's own mandatory requirements remain partial/outstanding: full
  editable load/rep conventions and exercise preferences (WLC-02/09),
  compact-paired + independent L/R sides UI (WLC-03), comprehensive set-options/
  rest audit with duplicate/insert/tempo (WLC-08), explicit safe historical
  correction UI (WLC-12), and portability completeness (WLC-13). The roadmap
  called WLC a mandatory `v1.0.0` requirement.
- **Impact:** Docs currently say WLC is mandatory for v1.0 while only a subset
  is delivered; without an explicit owner decision, release criteria would be
  ambiguous or falsely declared complete.
- **Recommended direction:** Owner either (a) approves bounded follow-up
  milestones for remaining WLC-02/03/08/09/12/13 slices, or (b) explicitly
  narrows/waives the v1.0 requirement in the canonical ledger. Do not mark
  partial rows DONE.
- **Acceptance criteria:** WLC ledger status table matches reality; each
  remaining item is either delivered with unit + Chromium + import/export tests
  or owner-waived with a dated note in canonical roadmap; no convention/side
  data silently reinterpreted.

### `V1-GARMIN-PR-BLOCKED`

- **Severity:** P1 for the wearable milestone (not a core PWA runtime defect;
  in/out of `v1.0.0` scope requires owner decision).
- **Evidence:** [GARMIN_READINESS.md](GARMIN_READINESS.md); read-only
  `gh pr view 534`, `git merge-tree --write-tree origin/main 62224072`.
- **Observed:** Draft PR `#534` (head `62224072`, base `53f6d2c2` / `0.14.0`,
  version `0.15.0`, 246 files +18,171/−35) is `DIRTY` with **12 content
  conflicts** plus semantic drift across 0.15–0.21; its automated/simulator/
  JVM evidence is historical; physical Scenarios A–F are **NOT RUN**; no
  Connect IQ Store submission/signing; proprietary Companion SDK 2.4.0/AGPL
  decision open; no duplicate-activity policy with `0.21.0` FIT import;
  rest-alert ownership with G5 needs integration contract.
- **Recommended direction:** Keep PR `#534` draft/read-only. If Garmin is in
  `v1.0.0` scope, schedule a dedicated reconciliation milestone (rebase,
  version/build/precache/docs, duplicate-FIT & rest ownership policies, new
  browser check registration, full preflight/Android/CI, physical A–F,
  real-Garmin FIT/activity validation, store/licensing approval). If not,
  explicitly state it is outside `v1.0.0` scope.
- **Acceptance criteria:** Rebased exact head on current main with version bump
  and regenerated build/precache; conflicts resolved deliberately; full
  preflight/Android/CI green; physical Pixel 8 Pro + FR255M Scenarios A–F
  recorded; duplicate-FIT and rest-alert ownership tests; owner/legal sign-off
  on SDK/AGPL/store distribution; separate exact-head merge approval.

### `V1-DEVICE-GATES` (blocker gate)

- **Severity:** P1 release gate — **NOT RUN**, not a code defect.
- **Evidence:** `HANDOFF.md`, `docs/IMPROVEMENT_ROADMAP.md` real-device gate,
  v0.21 ledger FIT matrix; Phase 1 production verification covers browser only.
- **Observed:** No physical Android device acceptance has been recorded for
  G5 closed-app rest alerts, APK1 navigation inset, native backup/export/
  restore/mirror, offline cold launch/relaunch, GPS/permissions/Health Connect,
  Share sheet/FileProvider, safe-area/keyboard/Back, or `0.21.0` FIT/share
  flows. No genuine Garmin FIT file has been validated by this review (only
  synthetic binary fixtures + privacy-safe local diagnostic command).
- **Recommended direction:** Schedule an owner device session with a written
  evidence template (device model/OS/build/versionCode, steps, pass/fail,
  captures), use synthetic/low-stakes data, never request credentials/health
  data. Regenerate Android hardware-test build from the release candidate; run
  real FIT diagnostic locally on an owner file without committing it.
- **Acceptance criteria:** Completed signed owner checklist with device details
  and evidence for all mandatory items; real-FIT diagnostic report (privacy-safe)
  attached or summarised; failures resolved or explicitly accepted by owner;
  release notes state what was device-verified.

## P2 — targeted quality, portability and performance findings

### `V1-TARGET-SHEET-200`

- **M2 status (draft PR, pending merge):** Target sheet body scrolls in a
  bounded flex column with fixed header/actions, 44px close and auto-fit grid
  stacking single-column at 320/390 × 200% with unclipped placeholders; see
  `program-editor-browser-check` and M2 captures.
- **Evidence:** [`visual/program-target-320-dark-200.png`](../../screenshots/v1-readiness/visual/program-target-320-dark-200.png).
- **Observed:** RIR min/max placeholders clip to **"Optic"** (Optional cut) and
  sheet opens scrolled with its title/close not visible; field intent unclear
  at 320px/200%.
- **Proposal/acceptance:** Stack target fields single-column or allow safe
  wrapping/short label at large text; keep sheet header/close visible/reachable;
  320/200% capture shows full label/placeholder without clipping and 44px close;
  edit/save/cancel flow passes existing checks.

### `V1-ACTIVE-HEADER-SCROLL`

- **M2 status (draft PR, pending merge):** Opaque bordered sticky band with live
  measured `--cockpit-sticky-offset`; rest-dock reveal snaps the card header
  cleanly above the band so no heading is partially clipped; next-row/dock
  clearance verified at 390/320 Light/Studio dark/200%.
- **Evidence:** [`journeys/b/active-workout-logged-rest-390-dark.png`](../../screenshots/v1-readiness/journeys/b/active-workout-logged-rest-390-dark.png);
  clean visual capture [`visual/active-workout-logged-390-dark.png`](../../screenshots/v1-readiness/visual/active-workout-logged-390-dark.png).
- **Observed:** In the scrolled logged/rest journey state, exercise-card title
  text peeks behind/overlaps the sticky stats header area; visual polish issue
  on the primary logging screen.
- **Proposal/acceptance:** Opaque sticky stats backdrop/contained scroll region
  and rest-dock clearance; at 390 and 320/200% no scrolled content bleeds
  behind sticky header; focused next row reachable above dock; existing
  active/rest/UX checks pass.

### `V1-RECEIPT-COMPARISON`

- **M2 status (draft PR, pending merge):** Comparison now carries
  `setsMatch`/`partialSide`/`basis`; partial sessions/sets mismatch suppress the
  volume `%` and state `Partial session · 1 of 10 sets logged` while keeping
  exact volume/set deltas; matched sets keep `%`; receipt + Share truth tested.
- **Evidence:** [`journeys/b/saved-receipt-390-dark.png`](../../screenshots/v1-readiness/journeys/b/saved-receipt-390-dark.png);
  [`visual/saved-receipt-390-dark.png`](../../screenshots/v1-readiness/visual/saved-receipt-390-dark.png).
- **Observed:** A 1-set partial session compared against a prior full 10-set
  session shows `-3640 kg volume (-89.8%) · -9 sets` without partial-session
  context.
- **Proposal/acceptance:** Add comparison basis/partial-session context or
  suppress % when comparing incomplete vs complete; keep exact numbers/Share
  truth; receipt/Share tests updated.

### `V1-SHARE-DEFAULT-DRIFT`

- **Resolution (owner decision, 19 December 2026):** Owner confirmed the shipped
  defaults (**Summary + Portrait 1080×1350 + Dark + all content on + All
  exercises**) are retained; `docs/design/share-studio.md` was reconciled to
  those defaults with **no runtime/prefs change** (M2 branch). Historical
  surface-audit evidence below records the pre-reconciliation state.
- **Evidence:** [`evidence/surface-audit.json`](evidence/surface-audit.json)
  (`Share Studio default drift`), [`share-studio-390-dark.png`](../../screenshots/v1-readiness/share/share-studio-390-dark.png),
  `docs/design/share-studio.md`.
- **Observed:** Runtime defaults are Summary + Portrait 1080×1350 + All
  exercises; original spec said Summary + Story + Summary detail up to 5.
  Runtime behaviour is internally consistent; spec/docs contradicted it.
- **Proposal/acceptance:** Owner chooses desired default; update spec or change
  runtime defaults with migration-safe normalization and updated browser check;
  reopening stored prefs still restores template/aspect.

### `V1-CSV-CONVENTION-LOSS`

- **Evidence:** [PORTABILITY.md](PORTABILITY.md); `js/portability/csv-export.js`,
  `import-workout-csv.js`, `training-context.js`.
- **Observed:** CSV export lacks load mode/implements/rep convention/side/sides/
  tempo/setupId/calc snapshot/assist/band; CSV import ignores parsed `side`,
  doesn't restore `SetBasis` and doesn't match `SetNote` alias; training context
  exports only `loadMode`/`basis` strings without sides/convention enum/calc
  snapshot. Full JSON backup preserves these fields.
- **Proposal/acceptance:** WLC-13/§18.7 bounded slice with explicit columns/
  conventions, side rows/paired handling, canonical notes/basis restoration,
  versioned schema/context, round-trip fixtures for unilateral/bodyweight/
  assisted/band/time/distance sets, legacy files labelled; no silent loss.

### `V1-PROGRAM-JSON-SILENT`

- **M2 status (draft PR, pending merge):** Plan JSON import previews every
  clamp/drop/coercion (`original → used — reason`), warns on duplicate
  normalized content with explicit **Import another copy** / **Cancel**, saves
  storage-first and rolls back on failure with zero writes on cancel/failure;
  clean v1 round-trips report zero adjustments. §18.7 public schemas/AI
  examples/individual routine JSON remain deferred/recommended-only.
- **Evidence:** [PORTABILITY.md](PORTABILITY.md); `js/programs/program-json.js`;
  [§18.7](../../IMPROVEMENT_ROADMAP.md#187-training-plan-portability-and-external-ai-interoperability--deferred-high-priority-after-v7).
- **Observed:** Programme JSON v1 clamps sets/reps/rest/weight and drops
  orphan/invalid prescriptions silently; no preview/adjustment report, duplicate
  warning, public JSON Schema/examples/AI prompts or individual routine JSON;
  full structured conventions/set shapes/superset/phases not yet in the format.
- **Proposal/acceptance:** §18.7 spec: schemas tied to owner constants,
  preview report with original→used value/reason, duplicate fingerprint with
  explicit choice, complete round-trip of supported fields, routine JSON v1,
  v1 backward compatibility, zero writes on cancel/failure.

### `V1-HISTORY-DOM`

- **M2 status (draft PR, pending merge):** History paginates at 60 rows with
  honest `Showing X of Y` + Show more and focus handling; filters/search/
  calendar/day sheet still run over the full activity list. 10y/500-FIT
  evidence: 60 rows / 2,404 DOM nodes vs 2,576 rows / 38,675 nodes (−93.78%);
  158 ms open (124 ms render); all rows reachable; see M2 ledger.
- **Evidence:** [`evidence/performance.json`](evidence/performance.json):
  `10y-500fit` History 2,576 rows / 36,172 DOM nodes / 430 ms open on M1
  desktop; visually clean in [`visual/history-390-dark.png`](../../screenshots/v1-readiness/visual/history-390-dark.png).
- **Observed:** Rendering every History row scales linearly; currently fast on
  desktop but a mobile-memory/scroll risk.
- **Proposal/acceptance:** Measure physical Android at long history; only if
  budget fails, add windowed/paginated rows preserving filters/calendar/dates/
  exact reachability; 10y+500FIT DOM bounded and open within approved budget;
  no history deleted.

### `V1-HOST-BEACON` (observation, host config)

- **M2 status:** Documented as a host configuration observation in
  [`docs/design/m2-ux-fixes/HOST_CSP_OBSERVATION.md`](../m2-ux-fixes/HOST_CSP_OBSERVATION.md);
  strict CSP/runtime unchanged; optional Cloudflare dashboard action recorded.
- **Observed:** Production Cloudflare edge injects `beacon.min.js` into HTML;
  strict CSP blocks it producing one console error. Not an app defect and no
  telemetry was added.
- **Proposal/acceptance:** Owner disables injection in Cloudflare dashboard if
  desired; CSP remains strict; production console free of injected-beacon CSP
  error.

## Positive observations worth preserving as regressions

- Offline logging/set persistence and offline reload/Settings/Progress work in
  production and staged-root audits.
- Corrupt JSON recovery gate preserves bytes and offers Export a copy/guarded
  Start fresh; migration snapshot retained; cancel/corrupt/future imports write
  nothing.
- Merge preserves recipient identity/existing weeks while restoring titles,
  recording and IndexedDB stream.
- Disabled Running module preserves historical run rows (8/20) while hiding
  entry points.
- Profiles A/C/D/E/G show honest stable/no-baseline/sparse/return/missed-week
  behaviour; first-ever record labelled baseline, not PR; first week not shown
  as failure.
- 146/146 visual captures have zero horizontal overflow; Share Studio real PNGs
  and F45/running activity detail are clean and accessible in inspected states.
- Production 44/44 checks, SW replacement/offline, restored heatmap and FIT
  attach/detach flows pass with zero app errors.

## Owner decisions requested

| Decision | Related finding | Recommended default |
| --- | --- | --- |
| Backup self-restore policy | `V1-BACKUP-RESTORE` | **Owner-approved M1 scope implemented in draft PR:** OHB v1 streaming archive + legacy v4 streaming verified at 500-FIT scale; pending exact-head merge. |
| First-week risk/readiness policy | `V1-FIRST-WEEK-ESCALATION` | **Owner-approved M1 scope implemented in draft PR:** 28-day/8-loaded-day baseline gate + calm copy, ACWR corroboration, profile C preserved; pending merge. |
| Storage ceiling/rollback approach | `V1-QUOTA-ROLLBACK` | **Owner-approved M1 scope implemented in draft PR:** archived weeks/recordings offloaded to slice DB, central live rollback; measured 4.77M → 42.8k localStorage chars; pending merge. |
| WLC remaining scope | `V1-WLC-SCOPE-INCOMPLETE` | Explicitly approve/sequence remaining slices or record owner waiver; do not mark partial DONE. |
| Garmin scope for v1.0 | `V1-GARMIN-PR-BLOCKED` | Keep draft; if in v1 scope schedule reconciliation + hardware/licence gates, else declare outside v1. |
| Share Studio default | `V1-SHARE-DEFAULT-DRIFT` | **Owner decided (19 Dec 2026):** retain shipped Summary+Portrait+Dark+all content+All exercises; reconcile `docs/design/share-studio.md` only (no runtime/prefs change); historical drift evidence retained. |
| M2 visual/UX + History/plan-JSON fixes | `V1-TARGET-SHEET-200`, `V1-ACTIVE-HEADER-SCROLL`, `V1-RECEIPT-COMPARISON`, `V1-HISTORY-DOM`, `V1-PROGRAM-JSON-SILENT` | **Implemented in M2 draft PR:** bounded target sheet scroll/200% stack, opaque dynamic sticky header, partial-session basis/no misleading %, 60-row History pagination (DOM −93.78%, open 158 ms), plan-import adjustment preview/duplicate explicit choice; pending exact-head CI/merge. |
| Portability sequencing | `V1-CSV-CONVENTION-LOSS`, `V1-PROGRAM-JSON-SILENT` | Approve bounded WLC-13/§18.7 slice after P0/P1 reliability fixes or explicitly defer beyond v1.0. |
| Physical device session | `V1-DEVICE-GATES` | Schedule owner Android + real-FIT session before tag/release; provide evidence template. |
