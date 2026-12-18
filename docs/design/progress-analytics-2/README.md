# Progress & Analytics 2.0 — design, research and delivery ledger

**Status: review candidate (`0.20.0`, MINOR) on branch
`opencode/progress-analytics-2` from merged `main`
`9cb721837b318449f12350708d6350eba43c4427` (`0.19.0`).** Physical Android
acceptance remains **NOT RUN** (human/device gate). Merge, tag and production
deployment require owner approval of the exact verified PR head.

This milestone is a design-led transformation of OpenHybrid’s Progress
experience: a new editorial **Momentum** overview, interactive chart and metric
preference, a redesigned **Record book**, a prominent anatomical **Training map**,
and a polished **exercise analytics** chart/direct-record experience. It composes
the existing pure models, routes and calculation owners; it does not add a
second progression engine, a backend, a framework, a dependency or a schema
migration.

## 1. Phase 1 — existing product audit

### What already existed (preserved, not replaced)

| Surface | Existing owner / behaviour | Assessment |
| --- | --- | --- |
| Progress hub | `js/analytics.js`, `progress-dashboard.js`, `views/view-progress-hub.js`, nine registry bands (Pulse, Readiness, Main exercises, Muscles, Body, Reviews, Balance, Endurance, Fasting), single 30D/3M/1Y/All range, All/Strength/Endurance focus, Customize visibility/order, origin-aware Back | Correct single composer and routing; leaky global CSS made the landing read as a flat report rather than a premium analytics product; no period-over-period visual story, record celebration or anatomical hero above the fold |
| Strength / exercise history | `strength-detail.js` → `collectStrengthHistory`, `exercise-detail.js`, `views/view-strength-entity.js`, `strength/e1rm.js`, `set-records.js`, `records.js`, `pr-index.js` | Strong canonical owners already handle shapes, loading modes, warm-ups, PR rules, e1RM eligibility and direct set records; chart used a flat single-colour fill, direct rows printed raw ISO dates, and the chart had no direct link to its latest session |
| Records | `records-sheet.js` opened by `open-records`; all-time e1RM table + PR feed with search | **Calculation defect found:** canonical kg e1RM values were printed with the display unit label without converting for `lbs` athletes. It also did not distinguish estimated from directly achieved records, had no summary/milestone framing, and long lift names were ellipsised |
| Muscles | `muscles.js` muscle-credit reducer, `body-heatmap.js` / `body-paths.js` (existing Apache-2.0 static anatomy), `muscle-load.js` | Distribution stack and body map were correct but the anatomical visualisation was buried in collapsed detail; the landing lacked an immediate “where did the work go?” visual |
| Body / photos / reviews | `body-metrics.js`, `measures`, bodyweight chart, photo library, Reviews Week/Month/Year, year heatmap | Preserved unchanged; the Body band, Measures, photo privacy and Review calendars remain the owners |
| Consistency & History | Pulse, `training-calendar.js`, `year-heatmap.js`, History calendar/list, exact activity rows | Preserved; no duplicate calendar added |
| Personalisation | `js/ui/customize.js` Progress bands/children, `js/settings/*` | Visibility and order existed; no preference for the overview’s headline metric |
| Navigation / focus | `js/navigation/destinations.js`, `history.js`, `app.js` | Adding a second `muscle-load` link exposed an identity ambiguity in `captureReturn` when two controls shared attributes; fixed by making band headers carry explicit `data-band-origin` and record cards carry `data-date` (existing focus identity keys), so Back restores the exact originating control |

### Audit conclusions

- The data layer is unusually complete; the largest opportunity was **editorial
  hierarchy, visualisation quality and discoverability**, not more metrics.
- The landing had no single answer to “is my training moving?” above the fold;
  the period summary was a plain four-cell row.
- Records felt like a utility sheet rather than an achievement experience, and
  kg/lb conversion + estimate/direct semantics needed correction.
- Multiple bands duplicated a “question + number + small chart” pattern with flat
  rules. Rather than stacking a tenth card, the redesign adds one coherent
  overview story above the existing bands and preserves the band drilldowns.

## 2. Phase 2 — competitor and evidence review

Public app documentation, help centres and current user-review themes were
reviewed on 18 December 2026; this was a product-capability review, not a
hands-on UI benchmark of installations.

| App | Publicly documented strengths | Common user-valued qualities / complaints | OpenHybrid 2.0 response |
| --- | --- | --- | --- |
| **Hevy** | Statistics hub with 7-day/muscle body graph, muscle distribution charts/body, sets per muscle, main exercises, per-exercise projected 1RM/set/session/rep records, deep history; Pro gates all-time and advanced stats | Loved for logging flow, library and PR visibility; recurring complaints about subscription/paywalls, social-feed noise, custom-exercise caps and occasional reliability/import limits | Keep every range free; no social feed or paywall; surface PRs and muscle focus immediately with transparent methodology |
| **Strong** | Clean, fast logger, Apple Watch workflow, templates, personal records/history | Users praise simplicity and reliability; recent update friction centred on changed logging flow, watch history loss and sync/data-loss worries | Preserve fast logging; local-first state and explicit backup/restore; never invent data or force a new flow |
| **FitNotes** | Free ad-free Android logger, exercise history, 1RM/volume graphs, rep records | Valued for offline simplicity; limited programmed coaching and modern visual depth | Keep offline/local-first and free; add a distinctive visual analytics layer without clutter |
| **JEFIT** | Large library, 1RM/volume/workout time, weekly muscle breakdown, calendar heatmap, muscle recovery, body stats/photos, insights | Broad but busy; ads/Elite upsells, feature sprawl and dense legacy UI appear in comparisons | Keep strength-first concentration; refine hierarchy, not add a second dashboard |
| **Alpha Progression** | Adaptive plans and per-set progression with available-equipment awareness, RIR, muscle priorities, exercise/muscle charts, PRs, streaks/achievements, rest timers | Strong guidance and motivation; Pro gates charts/periodisation/advanced analytics; some users find plan guidance heavy | Existing Training Intelligence already covers progression; borrow the motivating record/achievement clarity, not another programming engine |
| **Boostcamp** | Curated programmes, plan-following and workout logging with community programmes | Programme-first value; analytics secondary to following a block | Preserve authored programme models; improve Progress overview and exercise drilldowns rather than changing plans |
| **StrengthLog** | Free cross-platform logging, programmes, basic statistics, body measurements, no ads | Free trust and usable stats; users wanting deeper coaching/smartwatch workflow look elsewhere | Match free, transparent analytics with stronger charts and privacy |
| **MacroFactor Workouts** | Nutrition-linked adaptive training programme, analytics and detailed logging | Strong for coordinated nutrition/training; heavier subscription/account model | OpenHybrid’s local-first, no-account, all-time free data is the differentiation |
| **GymBook** | Simple clean logging, excellent Apple Watch companion, history and basic progress | Users like calm simplicity/watch logging; analytics depth is a frequent gap versus data-heavy apps | Keep calm Studio composition but add depth through progressive disclosure, not density |

**Differentiation:** OpenHybrid can offer a **complete, all-time, local-first,
no-account analytics experience** with visible evidence, honest estimated versus
direct distinctions, free interaction with every range, original Studio visuals
and no paywall or social pressure. The redesign intentionally avoids dashboards
built from tiny KPI tiles and avoids opaque scores.

### Evidence for metric interpretation (measured vs estimated vs heuristic)

- **Directly measured:** completed limbs/seconds/metres/reloads from the log —
  working sets, repetitions, duration, distance, top working load and direct
  rep-target records. `set-records.js` keeps these separate from estimates.
- **Estimated:** e1RM is a projection from a completed working set using the
  existing Epley eligibility owner (`strength/e1rm.js`), labelled “est.” and
  never presented as a tested 1RM. It is excluded where the rep target is too
  high for a defensible estimate and never creates a bodyweight/assisted PR.
  RIR/RPE are self-reported proximity-to-failure estimates with limited accuracy
  (Mansfield et al., *J Strength Cond Res* 2020); meta-regressions suggest
  hypertrophy may benefit from closer-to-failure training while strength gains
  are less sensitive (Refalo / Sports Medicine dose-response review,
  doi:10.1007/s40279-024-02069-2), so effort remains contextual rather than a
  precise physiological input.
- **Training volume:** weekly set volume shows a graded dose–response with
  diminishing returns in meta-regressions (Schoenfeld et al., *J Sports Sci*
  2017, doi:10.1080/02640414.2016.1210197; 2025 volume/frequency meta-regressions,
  doi:10.1007/s40279-025-02344-w), but optimal doses vary and very high volumes
  do not guarantee better outcomes. Models must stay descriptive. Tonnage is
  mechanical work (weight × reps), not stimulus quality, and cannot compare
  holds/carries/bodyweight loads as if they were loaded reps.
- **Muscle credits:** the existing catalogue credits (primary = 1, assisting =
  0.5/0.25) are a transparent **product heuristic**, not measured muscle
  activation or growth. The overview calls them “estimated weighted sets” and
  states this limitation; direct/assisted differentiation comes from these
  credits, never from a fabricated recovery percentage.
- **Consistency/streaks:** showing up is a behavioural observation, not a
  prediction of adaptation; streak freezes are product rules owned elsewhere.
- **Progression/load jump heuristics:** ACSM’s 2009 position stand
  (doi:10.1249/MSS.0b013e3181915670, grade B) recommends 2–10% load increments
  after 1–2 extra reps on two consecutive sessions, in context; Plotkin et al.
  (*PeerJ* 2022;10:e14142, doi:10.7717/peerj.14142) found rep and load
  progression produced similar hypertrophy over 8 weeks in trained adults.
  Training Intelligence’s equipment-step bands are documented separately there;
  this milestone does not alter them.
- **ACWR/readiness:** ACWR remains a rough workload-ratio heuristic with known
  conceptual/statistical criticism (Impellizzeri et al., 2020) alongside
  practical use (Gabbett, 2016). Progress 2.0 does not create a new recovery
  score or diagnosis; existing Readiness/Pulse bands and Training Intelligence
  keep their owners.

## 3. Phase 3 — visual directions and chosen design

Three meaningfully different Progress overview directions were rendered from
realistic synthetic training data (20 sessions, 41,697 kg lifted, 116 sets,
16h 46m, 180 weighted muscle sets) and inspected before implementation.

| Direction | What it looked like | Critique |
| --- | --- | --- |
| **A — Momentum (chosen, refined)** | 390 Light editorial hero on a warm paper surface: oversized “41,697 kg lifted”, teal gradient area chart, metric chips, period stats, dark PR cards, rounded anatomical card with ranked bars | Strongest mobile hierarchy and brand fit; immediately readable in one viewport; depth from subtle gradients/shadows without a dashboard-template feel; pairs well with Studio dark and scales to 320/200% |
| **B — Performance Console** | Dark instrument panel: glowing volume card with ring gauge, 2×2 metric tiles, record strip, compact muscle panel | Visually energetic and data-dense, but reads as a generic telemetry dashboard; ring gauge duplicates the headline; tiles fragment the story and add noise on small screens |
| **C — Training Atlas** | Large editorial number + narrative paragraph, chart annotations, asymmetric anatomical map and rank list, record feature, rhythm dot grid | Distinctive editorial voice and good anatomy; narrative copy and extra rhythm grid lengthen the landing and compete with the actionable chart/drilldowns |

**Decision:** take Direction A as the base, borrow C’s explicit anatomical map
and reasoned copy, and inject A’s record celebration and chart interactivity.
Refinements after rendered iteration:

1. Equal-length buckets aligned to the selected range’s end (5×6d for 30D, 6×15d
   for 3M, calendar months for 1Y, bounded months/years for All) so a partial
   week does not create a false terminal zero and labels never show dates
   outside the range.
2. One period summary strip lives inside the hero, avoiding a duplicate card and
   retaining the four canonical totals.
3. 44px minimum on all overview controls (including narrow `All` focus chip and
   the record/all-record links); long lift names wrap in records instead of
   truncating; no raw colour in light-theme overrides (theme guard).
4. Dark mode rebuilt with surface gradients, teal glows, elevated record cards
   and the existing muscle heat ramp; 320px stacks the map, presets wrap.

### Chosen visual specification

- **Progress landing:** header `Progress` (“Your training, in motion.”) with the
  existing History, Units, info method, Share and Customize actions. One
  segmented range control and focus chips. **Momentum hero:** eyebrow “Last 30
  days · Momentum”, date range, large period figure and unit, comparison pill
  (“↑ +12.4% vs previous period” or an honest no-comparison sentence), interactive
  **Volume / Sets / Sessions** metric chips, gradient area/line SVG with labelled
  axes, latest-period readout and accessible `<details>` data table, then the
  four-cell period summary strip. **Record book:** horizontal-safe grid of dark/
  tinted PR cards (Estimated 1RM PR, lift, value, previous best/date), “All
  records →” opening the redesigned record sheet. **Training map:** anatomical
  front/back map with legend, top-five muscle bars (estimated weighted sets) and
  methodology note; “Muscle load →” opens the detail. Existing bands remain below
  in the Customize order with their ranges/focus/collapse contracts intact.
- **Records sheet:** header “Record book · Records”, search, three summary stats
  (Estimated PRs, Lifts tracked, Latest record), method paragraph distinguishing
  estimated e1RM from directly achieved set records, tables/feed labelled
  estimated, all values converted to the athlete’s unit, wrapped names.
- **Exercise analytics:** existing model and controls restyled with an editorial
  hero, tinted range/metric segments, gradient chart with latest-session
  caption, a 44px **Open latest session** direct link, measured **Direct set
  records** distinct from estimates, friendly dates and session evidence.
- **Personalisation:** existing Customize Progress visibility/order remains;
  the overview metric is persisted as an additive optional
  `settings.ui.progress.storyMetric` (`volume|sets|sessions`), repaired on
  import and filled additively on merge without storing defaults in legacy data.

## 4. Implementation ownership and changes

| Area | Files | Notes |
| --- | --- | --- |
| Overview model | `js/analytics/progress-overview.js` | Pure composition of `buildRangeSummary`, `collectStrengthHistory`, `buildRecordIndex`, `comparePeriodValues`, `resolveExercise` and the already-built muscle model. No state mutation or new store. |
| Overview presentation | `js/analytics/views/view-progress-overview.js`, `view-progress-hub.js` | Escaped pure HTML builders; summary lives inside hero; map honours the existing `musclesBody` hide switch; actions use existing registered destinations. |
| Composer / interaction | `js/analytics/progress-dashboard.js`, `js/analytics.js`, `js/ui/customize.js`, `js/state/import-validate.js`, `js/state/import-merge.js`, `js/navigation/destinations.js` | Adds `story` to dashboard output; metric chips persist preference, restore focus and announce change; `story-metric` declared in the mutation intent registry; invalid imports repaired; imported valid preference fills unset local only. |
| Records integrity and polish | `js/analytics/records-sheet.js` | Converts canonical e1RM values to display kg/lbs, adds summary/method/estimate labels and direct-record guidance; table/feed/search hooks preserved. |
| Exercise analytics | `js/analytics/exercise-detail.js`, `views/view-strength-entity.js` | Threads `activityId` into chart points for the latest-session link, adds gradient chart, “Direct set records” wording and friendly date formatting; existing model/range/metric/session hooks preserved. |
| Navigation focus robustness | `js/analytics/views/band-kit.js`, `view-progress-overview.js` | Band headers carry explicit `data-band-origin`; record cards carry `data-date`; overview map link carries a distinct band-origin so Back restores the exact control when two controls share a context. |
| Visual system | `css/progress.css` | `pg2-*` Momentum components, restyled hub header/range/summary, record sheet and exercise analytics, using semantic tokens; no new stylesheet, font or dependency. |
| Evidence + tests | `scripts/progress-hub-browser-check.mjs`, `scripts/records-browser-check.mjs`, `scripts/progress-v2-capture.mjs`, `tests/progress_overview.test.js`, docs/galleries | New assertions cover real DOM/interaction, estimates/direct wording, conversion, persistence, bounds and overflow. |

**Non-goals/preserved boundaries:** no schema migration (schema v20 unchanged),
no new metric family or recovery score, no rewrite of Training Intelligence, no
new backend/network/account, no social/leaderboard features, no competitor code
or imagery, no changed logger flow, no changes to concurrent Codex WLC/logger
worktrees. Existing band routes, drilldowns, Customize sheet, Body/photos,
Reviews and History remain those owners.

## 5. Phase 5 — calculation integrity matrix

| Case | Treatment in Progress 2.0 |
| --- | --- |
| Barbell/dumbbell compounds and isolations | `collectStrengthHistory` uses canonical valid working sets; exercise-name/alias resolution merges catalogue aliases, never custom names. Muscle class/credits from catalogue metadata only. |
| Bilateral/unilateral/independent sides | Reuses existing set calculator/volume and e1RM eligibility; no new per-side arithmetic in the overview. Direct set records remain from `set-records` owner. |
| Bodyweight, added resistance, assisted, banded | `collectStrengthHistory` only counts valid working sets; e1RM projections are never fabricated for bodyweight/assisted sets. Period summaries keep set/time counts; hold/carry shapes remain shaped. |
| Timed and distance work | Excluded from rep/tonnage charts rather than treated as zero-rep lifts; counted in the summary and existing band/detail models. |
| Warm-ups/failed/incomplete sets | Warm-ups excluded by `isValidWorkingSet` / canonical history; failure flags follow existing owner rules; un-ticked/incomplete rows never contribute. |
| RIR/RPE | No new effort chart; existing Set effort view remains. Overview does not infer failure or effort from raw values. |
| Equipment setup identities | Strength history/PRs remain compatible with setup-isolated history (setup ids are local, never exported); no cross-setup merge by the overview. |
| Legacy/imported records | Date-strict canonical index; archived `arch:*` dates count in their real period; missing dates remain excluded and counted/reported by existing owners; no fabricated dates. |
| Edited/deleted sessions/exercise substitutions | Overview recomputes from current canonical history and the shared PR index; no cached shadow copy. Substitutions remain separate exercises unless an explicit catalogue alias exists. |
| Programme changes and activations | Real local dates, not programme week counters; archived activations still appear in their historical window. |
| kg/lb conversion | Overview and record cards convert canonical e1RM once at display; **fixed** records sheet previously printing canonical numbers with a `lbs` label. Charts/period summaries use `formatVolume` and existing unit formatting. |

## 6. Phase 6 — verification and performance evidence

- **Unit coverage:** `tests/progress_overview.test.js` (13 tests) covers equal
  bucket planning (30d/3m/1y/all), bounded long histories (12 months, 3 years,
  mixed lifting/running/bodyweight/assisted/timed/warm-ups), previous-period
  comparisons, baseline versus PR honesty, escaping, hub integration, focus
  collapse preservation, metric preference defaults/validation/import/merge and
  lb conversion. Existing `progress_dashboard`, `progress_focus_collapse`,
  `progress_registry_guard`, `band_kit`, `progress_dispatch`, `pr_index`,
  `exercise_detail`, `exercise_detail_records`, `analytics_views_render`,
  `records-browser-check` and `progress-hub-browser-check` were retained and
  extended.
- **Real Chromium contract:** `scripts/progress-hub-browser-check.mjs` now also
  asserts the overview hero, single summary inside hero, momentum chart, metric
  chip labels/pressed state, record cards, mounted anatomical map + rows,
  click-to-switch metric persistence/focus/announcement, gradient chart/direct
  latest-session link/direct-record wording/friendly dates. It continues to
  assert 320/390/412 Light/dark, 200% text, origin-aware Back + focus, Customize,
  range/focus collapse, 75-check inventory compatibility and 44px controls.
- **Captures inspected:** 10 before images, 3 rendered design directions and 27
  after images (hub overview/records/map at 320/390/412 Light/Studio dark and
  200% text, records sheet and exercise analytics Light/dark) plus measured
  `geometry.json`; see the [gallery](../../screenshots/progress-analytics-2/README.md).
  All after modes report `overflow: 0`, zero undersized hub buttons, mounted
  body map and record cards; 320/200% maps stack to one column; hero heights are
  442–453px at normal 320–412 sizes and 721–844px at 200% text.
- **Performance probe:** on the 3-year synthetic history (156 training weeks,
  mixed modalities) median `buildProgressDashboard` was **13.8–16.8 ms** across
  30d/3m/1y/all ranges with 5–36 buckets and bounded record cards; hub render
  HTML for 1y took **7.8 ms**. In Chromium at 390×844, Progress open settled
  within two animation frames (**27.7–62 ms** across five runs, first run
  coldest), metric toggle **32.7–34.1 ms**, DOM **~2,300 nodes** (hub 720), JS
  heap **~21.5–24.3 MB**. Existing `performance-baseline`/offline checks remain
  in `npm run preflight`.
- **Local gates passed on the reviewed tree:** `npm run verify` passed typecheck,
  `0.20.0` version mirrors, build-id `bf3cdc3e9471d`/precache checks,
  workflow/theme/light-override guards, **3,915 Node tests** and smoke. Full
  `npm run preflight` passed **75/75 required browser checks in 918.8 s**
  (`concurrency 3; c1-performed-identity-browser-check and
  hybrid-dashboard-browser-check each timed out once and passed on their
  allowed retry; progress-hub-browser-check 106.2 s; records-browser-check
  5.0 s`). Local Android Gradle `testDebugUnitTest lintDebug assembleDebug`
  completed `BUILD SUCCESSFUL` with Temurin JDK 17, Gradle 9.1.0 and Android
  SDK 36 (full 52-task build 31s; final asset repackage after the 200%-text
  title clamp 7s with 8 tasks executed/44 up-to-date); merged debug manifest
  `versionName="0.20.0"`, bundled `APP_VERSION="0.20.0"` and build id
  `bf3cdc3e9471d` (8.1 MB debug APK). Exact-head GitHub CI on the
  PR is the authoritative remote gate and is recorded on the draft PR /
  `HANDOFF.md`; no physical Android claim is made from these checks.

## 7. Phase 7 — delivery slices and deferred opportunities

This PR is **Slice 1: Momentum overview + Record book + exercise analytics
polish**, intentionally shippable as one coherent visual transformation.

| Slice | Status | Scope |
| --- | --- | --- |
| 1. Momentum overview, record book, training map, exercise chart polish, metric preference, conversion/focus fixes | **Review candidate in this PR** | Deliver visible redesign across Progress, Records and exercise analytics with regression and visual evidence |
| 2. Muscle analytics depth | Deferred | Direct vs assisting filter controls, per-muscle weekly trend mini-charts and exercise/session contribution drilldowns built on the existing credit owner |
| 3. Favourite exercises and custom dashboard picks | Deferred | Pin personal favourite lifts/records into the overview using existing `favouriteExercises` (no new favourites store) |
| 4. Programme block comparisons & more body/photo comparison | Deferred | Compare equal-length training blocks/photo timelines; preserve local-first photo storage and existing backup limits |
| 5. Strength-metric portability & external import richness | Deferred | Owner-scoped portability work; no external service or account is introduced here |

**Residual limitations:** physical Android/device verification not run; muscle
credit weights remain heuristic estimates and are labelled so; e1RM is an
estimate with eligibility limits; the overview chart is strength-focused (runs
remain in the period summary and existing Endurance bands); there is no
per-exercise favourite pinning yet; the selected range is intentionally
session-ephemeral, while the overview metric is persisted. Estimated 1RM PR
events use the shared e1rm index; direct records remain in the exercise
analytics set-record list rather than being duplicated into the PR feed.

## 8. Acceptance criteria matrix

| AC | Criterion | Status | Evidence |
| --- | --- | --- | --- |
| AC1 | Progress landing visibly transforms: premium Momentum hero, range/focus, meaningful period comparison and one summary | DONE | Before/after gallery; `progress_overview` tests; `progress-hub-browser-check` hero/summary/chart assertions |
| AC2 | Overview chart responds to Volume/Sets/Sessions, persists preference, announces and retains focus | DONE | `progress_overview` tests; browser check metric interaction + localStorage; capture geometry |
| AC3 | Record book gives an engaging recent PR/all-time experience, labels estimated vs direct | DONE | `recordsHTML` tests; `records-browser-check` hero/estimated/direct assertions; before/after records captures |
| AC4 | Exercise analytics charts are polished, interactive and navigate directly to evidence | DONE | Existing range/metric hooks + browser assertions for gradient, latest-session link, direct records, friendly dates; before/after captures |
| AC5 | Muscle distribution/anatomy is visible, transparent and respects hide preference/methodology | DONE | Overview map uses shared `body-heatmap`; hidden `musclesBody` test; browser map-mounted assertions; method copy |
| AC6 | Unit/shape/model integrity (kg/lbs, warm-ups, shapes, legacy dates, boundaries) | DONE | `progress_overview` mixed 3-year fixture + lb records test; existing analytics/data suites; fixed records-sheet lb conversion |
| AC7 | Personalisation is additive, validated and non-cluttering | DONE | `normalizeUi`/setter/import/merge tests; existing Customize tests; persisted metric browser assertion |
| AC8 | Accessibility, mobile geometry and themes: 320/390/412, Light/Studio dark, 200%, 44px, focus/Back | DONE | `progress-hub-browser-check`, `records-browser-check`, capture geometry (zero overflow, no small buttons, map stacks at 320/200%); screenshots inspected |
| AC9 | Regression and delivery gates: `verify`, full `preflight`, Android build, exact-head CI; docs/handoff updated | DONE (local); exact-head PR CI authoritative; physical Android NOT RUN | `verify`: 3,915 tests, build `bf3cdc3e9471d`; preflight 75/75 in 918.8 s (2 timeout retries passed); Android 52 tasks executed on the full build; final asset repackage 8 tasks executed/44 up-to-date; merged manifest `versionName="0.20.0"`, APK build `bf3cdc3e9471d`; [gallery], [ledger], roadmap session entry and `HANDOFF.md`; draft PR head CI must be green before owner-authorised merge |
