# M2 — Visual/UX polish, honest import/receipt and History scale (bounded implementation ledger)

*Status: **MERGED and production-verified** on 19 December 2026. Owner-approved
exact head `4afd4da4c9151f6aad995defae78dfe00dd673f5` (PR #546, required
verification run `50467000007`, CodeQL `155719587569`, Workers preview
`3c69b5c1-059f-43fd-81ad-e6dccd3b96c8`) squash-merged to `main`
`26e82a7b9f4a36c3f1f8670e6aafff70a7d6d8a4`; merged tree equals the approved
head tree exactly. Post-merge Security scanning run `50471124308` passed.
Public version `0.21.1` (PATCH), internal build `b1c96fab1c337`, precache
`openhybrid-v122-hd42f0cba4be6`. Production `https://openhybrid.app` serves
all **460/460** staged allowlist files byte-for-byte and production Chromium
verification passed **38/38** checks (see below). Integrated M1 candidate is
reconciled on `opencode/m1-data-safety` above this main commit. Physical
Android and genuine Garmin FIT validation remain **NOT RUN**; M2 makes no
`v1.0.0` readiness claim.*

## Scope (owner-authorised M2 slice)

1. **`V1-TARGET-SHEET-200`** — target sheet at 320/200% no longer clips RIR
   placeholders or loses its title/close; fields auto-fit/stack, header and
   actions stay reachable, body scrolls inside the viewport.
2. **`V1-ACTIVE-HEADER-SCROLL`** — active workout sticky band is opaque
   bordered Studio chrome; scroll offsets are measured dynamically; rest-dock
   reveal snaps the card heading cleanly out of the band instead of clipping it.
3. **`V1-RECEIPT-COMPARISON`** — partial-session receipts/Share copy state the
   comparison basis and suppress the misleading volume percentage when completed
   set counts differ; exact volume/set deltas remain.
4. **`V1-SHARE-DEFAULT-DRIFT`** — owner confirmed shipped defaults (Summary +
   Portrait 1080×1350 + Dark + all content on + All exercises) are retained;
   `docs/design/share-studio.md` and readiness records reconciled; **no runtime
   defaults or stored preferences changed**.
5. **`V1-PROGRAM-JSON-SILENT`** — plan JSON import previews a complete
   normalization report (`path: original → used — reason`), warns on duplicate
   normalized content with explicit **Import another copy** / **Cancel**, and
   writes storage-first so cancel/failure leave zero writes. v1 round-trip and
   legacy compatibility preserved.
6. **`V1-HISTORY-DOM`** — History list paginates at 60 rows (`Show N more`,
   honest visible/total count, focus preserved) while filters/search/calendar/
   day sheet continue over the full history; every activity remains reachable.
7. **`V1-HOST-BEACON`** — host Cloudflare `beacon.min.js` CSP console note
   documented as host configuration observation; strict CSP/offline allowlist
   unchanged.

## Explicit non-goals

- No redesign, new palette/visual language, dependency, account/cloud/network
  analytics/runtime AI, schema migration or persistence-owner change.
- No runtime/Share default change (owner retained shipped defaults).
- No public JSON Schema/AI prompt/routine-JSON portability expansion from
  §18.7 (deferred M3/portability slice; M2 only fixes the silent normalization,
  preview and duplicate-choice defects).
- No M1 data-safety edits on this branch (separate `opencode/m1-data-safety`
  branch/PR), no Garmin PR #534 changes, no protected heatmap artwork edits.
- Physical Android and real-Garmin gates remain **NOT RUN**.

## Delivered details

### 1. Target sheet at 200% (`js/program_builder.js`, `css/programs.css`)

- Markup wraps the default/grid/hint in `.program-editor__target-body` inside a
  flex-column sheet (`max-height` bounded by viewport minus safe-area padding,
  body `overflow-y:auto`/overscroll containment). Header/close and action
  footer remain fixed in the sheet frame; reopening resets body scroll to top.
- Grid uses `repeat(auto-fit, minmax(min(8.5rem, 100%), 1fr))`: two columns fit
  at normal 390px (`144px 144px`), while 200% text stacks to one full-width
  column. Inputs are `min-width:0`, border-box, with narrow-width padding
  reduced so the `Week default` placeholder fits horizontally at 320/200%
  (previously clipped to `Optic` in the two-column layout).
- Header close is 44×44px; actions wrap at large text; the sheet stays inside
  the viewport and title/close/actions remain visible on open.
- Regression: `scripts/program-editor-browser-check.mjs` adds 320/390 × 200%
  target-sheet geometry checks (title/close/actions visible, 44px close,
  single-column labels, placeholder text width ≤ input width, no overflow,
  body scroll reset and fixed header under scroll) plus existing PL5 flows.
- Inspected captures: `target-sheet-320-dark-200.png`,
  `target-sheet-390-light.png` under `docs/screenshots/m2-ux-fixes/`.

### 2. Active-session sticky header scroll (`js/workout.js`, `css/styles.css`, `css/brand-consistency.css`)

- Sticky band is opaque `background-color: var(--bg)` with a 1px divider border,
  `isolation: isolate`, no backdrop blur (and a fixed Light-theme token instead
  of the previously undefined `--bg-body`), so card content disappears cleanly
  behind it.
- `syncCockpitStickyMetrics()` measures the live band height with
  `ResizeObserver`/render/resize, publishes `--cockpit-sticky-offset` on the
  root for dynamic card/row `scroll-margin-top`, and row
  `scroll-margin-bottom` respects `--rest-dock-clearance`.
- `_revealWorkoutTargetAfterRest` now detects when its minimal scroll would
  leave the active card's header partially intersecting the sticky band and
  snaps the whole header cleanly above it while keeping the target row clear of
  the band and rest dock. `scrollCardUnderSticky` also syncs the offset.
- Regression: `scripts/ux-active-workout-browser-check.mjs` adds assertions that
  the sticky band is opaque/bordered with no blur, measured offset equals its
  height, the scrolled card header is never partially clipped
  (`cardHeaderPartial === false`), and existing next-row/dock clearance passes.
- Inspected captures: `active-header-scroll-390-dark.png`,
  `active-header-scroll-390-light.png`,
  `active-header-scroll-320-dark-200.png` (geometry: `cardHeaderPartial:false`,
  opaque rgb background, 1px border, dynamic offset 166/308 matching height).

### 3. Partial-session receipt comparison (`js/workout/session-comparison.js`, `js/session-recap.js`)

- `buildSessionComparison` now returns `currentSets`, `previousSets`,
  `setsMatch`, `partialSide` (`current`/`previous`/`null`), `basis`
  (`matched-sets`/`partial-session`/`partial-previous`),
  `volumePctSuppressed`, and only exposes `volumePct` when completed set counts
  match. Exact `volumeDelta`/`setsDelta` remain unchanged.
- Receipt/Studio copy names the basis: `Partial session · 1 of 10 sets logged`
  (or `Previous session was partial · …`) and omits `%` when set counts differ;
  neutral tone for partial context (no false `is-down` warning). Matched-set
  sessions keep the existing percentage/up-down treatment. Share card stats
  remain canonical truth (share card never displayed a comparison percentage).
- Tests: `tests/session_comparison.test.js` covers partial current/previous and
  matched sets; `tests/session_recap.test.js` verifies exact `-4600 kg volume ·
  -9 sets`, presence of partial basis, absence of `%` in both receipt variants,
  and matched-set `+10%` preserved.
- Inspected captures: `receipt-partial-390-dark.png`,
  `receipt-partial-390-light.png`, `receipt-partial-320-dark-200.png` (geometry
  `hasPercent:false`, `partialBasis:true`, zero overflow).

### 4. Share Studio doc/spec reconciliation (`docs/design/share-studio.md`)

- Owner confirmed the shipped defaults **Summary, Portrait (1080×1350), Dark,
  all content on, All exercises** are retained. The spec now records this as
  the confirmed default and marks the original never-shipped provisional
  Story/Summary-detail note as superseded.
- No runtime pref/default code changed (`js/share/studio-prefs.js` and stored
  preferences untouched; existing prefs tests still pass).
- Readiness records updated: `FINDINGS.md` (`V1-SHARE-DEFAULT-DRIFT` resolution),
  `DELIVERY_STATUS.md` row, `REQUIREMENTS_RECONCILIATION.md` row,
  `VISUAL_AUDIT.md` status, `tools/surface-audit.mjs` observation; historical
  baseline `evidence/surface-audit.json` retained as dated evidence.

### 5. Programme JSON normalization preview and duplicate choice (`js/programs/program-json.js`, `js/app.js`, `js/ui/confirm-modal.js`)

- New pure `inspectPlanFile(text)` returns `{ plan, adjustments, adjustmentCount,
  adjustmentsTruncated }`; each adjustment is `{ path, original, used, reason }`
  for every clamp/drop/coercion/unsupported field (totalWeeks bounds, trimmed
  name, ignored unknown envelope/plan/day/target/week/dossier fields, invalid
  or unsafe exercise names, truncated/trimmed reps, invalid/clamped/omitted
  rest/weight/effort, orphan or malformed prescriptions, unsupported
  progression style, invalid/dropped equipment/goals entries, weekly modifier
  coercions/out-of-range keys etc.). Clean exported v1 plan returns zero
  adjustments; `parsePlanFile` keeps returning the plan object for compatibility.
- New `planFingerprint` and `findDuplicatePrograms` compare normalized plan
  content ignoring ids/import timestamps; `planImportPreviewLines` renders the
  plan summary, duplicate warning, adjustment lines (`original → used — reason`)
  and "Nothing is saved until you confirm."
- `app.js` `handlePlanImportFile` shows a managed `confirmModal` preview before
  any write; duplicate plans use title `Import another copy?` and confirm label
  `Import another copy` (Cancel leaves plans unchanged). Only after confirm is
  the program created/pushed; state is saved storage-first with
  `{ requireLocal: true }`, and a failed save rolls back `appState.customPrograms`
  and reports failure with zero persisted change. OpenGym import path retained.
- `confirm-modal.js` now bounds `.cmodal` to the viewport with internal scroll
  so long adjustment reports keep Cancel/Confirm reachable.
- Regression: `tests/program_json.test.js` adds clean round-trip/report/duplicate/
  preview tests; `scripts/plans-json-browser-check.mjs` asserts preview before
  write, adjustment original→used+reason lines, cancel zero-writes, normalized
  persisted fields, duplicate explicit label + cancel keeps one copy, and
  injected quota failure leaves saved and live plans untouched.

### 6. History DOM scale (`js/activities.js`, `css/styles.css`)

- History list renders one bounded page of **60 rows** (`HISTORY_PAGE_SIZE`);
  `Show N more` increases the limit by 60, preserves scroll position and focus
  (on the control while more remains, else moves focus to the first newly
  revealed row), and disappears when all rows are shown. Count copy states
  `Showing X of Y activities` when paginated; hero count still states total.
- Filters (type/source/date/activation), search, calendar/dots/day sheet and
  export/detail lookups still operate on the full activity list. Changing
  filters/search/view/date resets to the first page; list snapshot preserves
  the loaded page across detail Back.
- Evidence from `node scripts/m2-history-scale.mjs` →
  [`evidence/history-scale.json`](evidence/history-scale.json) (10y/500-FIT
  fixture, 2,576 activities): rows `2,576 → 60`, DOM nodes `38,675 → 2,404`
  (**−93.78%**), open `448 → 158 ms` (124 ms synchronous render), second page
  120 rows in 268 ms / 3,187 nodes; search reaches the oldest activity before
  paging; calendar still marks the full history. Before figures are the merged
  readiness performance evidence; after figures measured in Chromium 159 on the
  staged allowlist root.
- Regression: `scripts/history-browser-check.mjs` adds a 150-activity paginated
  scenario covering slice copy, next-page label, focus movement, final page
  reachability, oldest-row search before paging, calendar/full filter counts,
  type filter reset and 200% overflow/44px Show more target.

### 7. Host CSP observation

- [`HOST_CSP_OBSERVATION.md`](HOST_CSP_OBSERVATION.md) records the production
  Cloudflare edge `beacon.min.js` injection and full CSP console error as a host
  configuration observation. The app contains no analytics/beacon; runtime CSP,
  script sources and local-first boundaries remain unchanged. Optional owner
  dashboard action and acceptance wording are documented; device/real-FIT
  gates unaffected.

## Local gate evidence

- **`npm run verify` PASS** — typecheck, version `0.21.1` mirrors, build-id
  `b1c96fab1c337` / precache `openhybrid-v122-hd42f0cba4be6`, workflow/theme
  guards, **4,031/4,031 Node tests**, `SMOKE OK`. The first verify run caught two
  integration regressions from the new UI: `history-show-more` was missing from
  the declared tap-intent registry (`js/navigation/destinations.js`; declared in
  `MUTATE_ACTIONS`, so the registry now has 412 and `AGENTS.md` was synced) and
  entry-doc backtick references to the host `beacon.min.js` filename tripped
  the dead-doc-path guard (rewritten as host beacon prose). Both are fixed;
  the same verify/preflight reruns below are green.
- **Full `npm run preflight` PASS** — **76/76 required browser checks in
  886.3 s** (concurrency 3, 2 timeout retries: `settings-scroll-browser-check`
  hit the 180 s timeout then passed on retry in 192.6 s;
  `jt-shed-simplified-browser-check` hit the 180 s timeout then passed on
  retry in 186.2 s; all other checks passed first attempt). The M2 branch's
  inventory stays at 76 checks (the M1 branch separately adds 4 M1 checks).
- **Android local Gradle `testDebugUnitTest lintDebug assembleDebug` BUILD
  SUCCESSFUL** — 52 tasks executed on the final `0.21.1` tree; staged web
  assets `APP_VERSION 0.21.1` / `APP_BUILD_ID b1c96fab1c337`.
- **`scripts/m2-history-scale.mjs` PASS**; focused browser checks passed
  (`program-editor`, `plans-json`, `history`, `ux-active-workout`, `rest-timer`,
  `share-studio`, `touch-target`, `contrast-audit`). Eight captures +
  `geometry.json` regenerated from the final tree; all `overflow: 0` and no
  page errors (320/200% receipt capture scrolled the comparison into view).

## Merge and production verification (19 December 2026)

- **Exact-head gate:** PR #546 remained at `4afd4da4c9151f6aad995defae78dfe00dd673f5`
  with mergeability CLEAN and green Required verification (all 3 browser shards +
  Android), CodeQL and Workers preview. Squash merge created
  `26e82a7b9f4a36c3f1f8670e6aafff70a7d6d8a4`; `git diff` between the approved
  head tree and merged tree is empty. No tag, GitHub release, signed APK/AAB or
  production release publication occurred.
- **Post-merge security:** Security scanning run `50471124308` on `26e82a7b`
  passed.
- **Production identity/equivalence:** `https://openhybrid.app` serves `sw.js`
  cache `openhybrid-v122-hd42f0cba4be6`, `APP_VERSION 0.21.1`,
  `APP_BUILD_ID b1c96fab1c337`. A staged-allowlist comparison fetched every
  file served by production (460 staged files, 460 fetched, 0 missing, 0
  mismatched SHA-256) and the full JSON/log are in
  [`evidence/production-verification.json`](evidence/production-verification.json)
  + [`evidence/production-verify.log`](evidence/production-verify.log).
- **Production Chromium verification — 38/38 pass, 0 failed** (isolated
  synthetic fixtures only; fresh contexts):
  - SW/cache/offline: current cache `openhybrid-v122-hd42f0cba4be6` holds 449
    entries; a seeded previous-release cache `openhybrid-v122-hfc8945468dd6` was
    replaced/removed before reload; controller present after reload; offline
    cold reload renders Home and navigates to Progress; Settings → App & support
    shows `openHybrid v0.21.1` / `b1c96fab1c337`; no page errors.
  - History pagination: 155 synthetic activities → 60 rows / bounded DOM, `Show
    60 more` / `Showing 60 of 155 activities`, second page `Show 35 more` /
    `Showing 120 of 155` with focus preserved, final page 155 rows/oldest
    reachable, search reaches `Bulk Session 149` before paging, type filter keeps
    `153 activities`, calendar uses full history.
  - Active sticky header: opaque `rgb(21, 22, 20)`, 1px border, no backdrop
    blur, measured offset 166 equals band height 166, `cardHeaderPartial:false`,
    zero overflow; no page errors.
  - Programme target sheet at 320 dark 200%: single-column `228px` grid
    (`stacked:true`), close 44×44, title/actions/sheet inside 320×900 frame, zero
    overflow.
  - Programme JSON preview/cancel: adjusted preview shows `Adjusted Plan · 104
    weeks` and adjustment lines (`totalWeeks: 200 → 104`, `Bench Press.sets:
    99 → 20`) plus "Nothing is saved until you confirm."; cancel leaves stored
    raw bytes and custom-program count unchanged; duplicate preview uses
    explicit `Import another copy` and cancel keeps one copy.
  - Partial receipt: `Compared with Wednesday, 1 Jul · Partial session · 1 of 10
    sets logged` with `-4600 kg volume · -9 sets`, no `%`, box right 370 within
    390 and zero overflow.

## Acceptance checklist

| # | Requirement | State | Evidence |
| --- | --- | --- | --- |
| M2.0 | Ledger/spec and before baselines identified | DONE | this file; v1-readiness visual/performance evidence |
| M2.1 | `V1-TARGET-SHEET-200`: 320/390 200% single-column fit, visible title/close/actions, 44px close, no clipped placeholders, body scroll resets | DONE | `program-editor-browser-check` (200% matrix), `m2-ux-capture.mjs` screenshots inspected + geometry |
| M2.2 | `V1-ACTIVE-HEADER-SCROLL`: opaque/bordered sticky band, dynamic offset, no partially clipped card header after rest reveal, dock clearance retained | DONE | `ux-active-workout-browser-check` assertions, `rest-timer-browser-check` pass, captures inspected |
| M2.3 | `V1-RECEIPT-COMPARISON`: partial basis + exact numbers, percentage suppressed when set counts differ, matched sets unchanged | DONE | `session_comparison`/`session_recap` tests, receipt captures inspected |
| M2.4 | `V1-SHARE-DEFAULT-DRIFT`: owner-confirmed defaults documented; docs/spec reconciled only; runtime/prefs unchanged | DONE | `docs/design/share-studio.md`, readiness records, `share_studio_prefs` tests, `share-studio-browser-check` pass |
| M2.5 | `V1-PROGRAM-JSON-SILENT`: adjustment report original→used+reason, duplicate warning explicit choice, zero writes cancel/failure, v1 round-trip preserved | DONE | `program_json` tests, `plans-json-browser-check` extended, confirm modal scroll containment |
| M2.6 | `V1-HISTORY-DOM`: bounded rows/DOM, open under 300 ms, filters/search/calendar/dates/all rows reachable, zero overflow at 200% | DONE | `history-scale.json`, `history-browser-check` large scenario, captures |
| M2.7 | `V1-HOST-BEACON`: host CSP observation recorded, strict CSP unchanged | DONE | `HOST_CSP_OBSERVATION.md`; no CSP/runtime change |
| M2.8 | Docs/contracts/roadmap/handoff/findings updated; verify/preflight/Android/CI/PR exact head recorded | DONE locally; exact-head CI/owner merge pending | `npm run verify` 4,031/4,031 pass; full `npm run preflight` 76/76 browser checks in 886.3 s (2 timeout retries passed); Android `testDebugUnitTest lintDebug assembleDebug` BUILD SUCCESSFUL (assets `0.21.1`/`b1c96fab1c337`); draft PR exact head/CI recorded on the PR; physical Android and real Garmin FIT **NOT RUN** |

## Files (primary owners)

- UI/CSS: `js/program_builder.js`, `css/programs.css`, `js/workout.js`,
  `js/activities.js`, `css/styles.css`, `css/brand-consistency.css`,
  `js/ui/confirm-modal.js`.
- Receipts/plans: `js/workout/session-comparison.js`, `js/session-recap.js`,
  `js/programs/program-json.js`, `js/app.js`.
- Docs: `docs/design/share-studio.md`, `docs/design/v1-readiness/{FINDINGS,DELIVERY_STATUS,REQUIREMENTS_RECONCILIATION,VISUAL_AUDIT}.md`,
  `docs/design/v1-readiness/tools/surface-audit.mjs`,
  `docs/design/m2-ux-fixes/*`, `docs/screenshots/m2-ux-fixes/*`.
- Verification: extended `scripts/{program-editor,ux-active-workout,history,plans-json}-browser-check.mjs`,
  `scripts/m2-history-scale.mjs`, `scripts/m2-ux-capture.mjs`, extended
  `tests/{program_json,session_comparison,session_recap}.test.js`.

## Residual risks / limits

- Physical Android device acceptance remains **NOT RUN** (owner/device gate),
  including the 200% target sheet keyboard/Back path and real long-history
  scrolling on device.
- History pagination keeps computing the full activity list in JS to preserve
  exact filters/search/calendar; the measured 158 ms open on the 10y/500-FIT
  fixture is well under the 300 ms budget, and DOM nodes are bounded to ~2.4k.
- §18.7 public JSON schemas/examples/AI prompts/routine JSON remain deferred
  (not part of this bounded fix); M2 fixes normalization transparency/preview
  and duplicate confirmation only.
- Draft PR requires owner approval of the exact HEAD SHA; no merge, deploy,
  tag or release is authorised by this ledger.
