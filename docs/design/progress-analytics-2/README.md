# Progress & Analytics 2.0 — design, research and delivery ledger

**Status: merged and production-verified (`0.20.0`, MINOR).** [PR #541](https://github.com/mjb96/openHybrid/pull/541)
squash-merged as `e9a1a5a9176c132d7c27e2179d82d7e475735914` from owner-approved exact
head `41e73573f1267c251acb86d00c9a6d41b00aa362`; the merged tree matches the approved
head and sits above `main` `9cb721837b318449f12350708d6350eba43c4427` (`0.19.0`).
It delivers the coordinated Progress & Analytics 2.0 refinement including the
owner-requested final targeted quality and correctness pass (equipment setup
comparability, unobtrusive chart inspection, refined original anatomy,
exercise-analytics polish and final analytics correctness review), plus the
independent source-review correctness corrections (record-book calculation-
convention isolation, historical record navigation with archived setups,
activation-membership consistency/full >1-year adherence and documentation
build identifiers). Production `https://openhybrid.app` serves all **450** staged
files byte-for-byte with cache `openhybrid-v122-hcaa439e7840f`, version `0.20.0`
and build id `bef33ba6394bd`; a production Chromium smoke verified the active
worker, all 433 required precache entries, Settings → App & support metadata,
update cleanup of a seeded previous-release cache and offline
reload/Settings navigation with zero page errors. Physical Android acceptance
remains **NOT RUN** (human/device gate). No tag, signed APK publication or
formal release was created.

This milestone is a coordinated, design-led refinement of OpenHybrid’s Progress
experience: the approved **Momentum** foundation refined into one coherent
analytics product across the hub, Record book, original anatomical Training map,
exercise analytics, block comparisons, consistency/year heatmap, photo
comparison and Share Studio. It composes the existing pure models, routes and
calculation owners; it does not add a second progression engine, a backend, a
framework, a dependency, a remote service, a new favourites/photo store or a
schema migration (schema v20 is unchanged).

## 1. Requirements ledger (owner feedback + supplementary brief)

| Requirement | Delivery | Evidence |
| --- | --- | --- |
| **Momentum foundation refined, not replaced:** landing spacing, duplication, equal-period axis, comparisons, interactivity and relationship between sections | Hub layout tightened (`css/brand-consistency.css` card bands match the Momentum hero); summary strip inside the hero never repeats the selected headline metric; equal-length buckets, honest unavailable comparisons, previous-period overlay, pinned lifts, record book and map now read as one editorial sequence before the existing bands; 7D first, 30D default | `js/analytics/progress-overview.js`, `views/view-progress-overview.js`, `view-progress-hub.js`, `tests/progress_overview.test.js`, `progress-hub-browser-check.mjs`; after captures `hub-overview-*`, `hub-7d-*` |
| **Anatomical figures completely replaced:** large original front/back, addressable regions, direct/assisting breakdowns, weekly trends, exercise/workout drilldowns, accessible alternatives, Light/dark | Refined original inline SVG artwork authored for OpenHybrid in `js/analytics/anatomy.js` (200×420 per view; natural silhouette/proportions with shoulder/torso/limb transitions and muscle contours, 19 canonical muscle keys across front/back, mirrored left-side paths, pointer-addressable `<g>` regions with hover titles and selected state, plus decorative mode for Home/Pulse/canvas surfaces; the SVG is `role="img"` and the 44px native 19-muscle select + filter chips provide the keyboard/screen-reader equivalent instead of tiny sub-44px focusable SVG controls; dark-mode inactive muscles remain clearly legible while selected regions keep the accent outline and soft glow); large interactive map in the overview and `body-heatmap.js` rewrite; All / Direct / Assisting filter, 19-muscle select, direct vs assisting split bar, previous-period sentence, 8-week mini trend, contributing exercises with exact drilldowns and contributing workouts with activity ids; heat ramp + legend + relative-to-hardest note; `musclesBody` hide preference preserved | `js/analytics/anatomy.js`, `js/home/body-heatmap.js`, `js/analytics/muscles.js`, `views/view-progress-overview.js`, `css/progress.css`; `tests/progress_analytics_2.test.js` (artwork, credits, map rendering); hub browser check (region tap, filter, select, focus, live announcement, 44px targets); `NOTICE.md` records that the earlier vendored geometry was replaced and Apache attribution retained |
| **Record book + sheet redesigned:** featured achievement, supporting records, improvement indicators, less repetitive labels, contextual methodology | Overview book shows one featured latest estimated-1RM achievement (trophy, lift plus setup and convention labels when relevant, value, `+kg/+%` and previous best/date, Open lift) followed by supporting rows with per-kind labels and gain pills; Records sheet adds three summary stats, featured latest achievement, collapsed `<details>` methodology, estimated-1RM labelling, converted display units, wrapped lift names and **one all-time row per lift + setup bucket + calculation convention** (convention labels appear only on collision so legacy presentation is unchanged); PR feed/table copy explains setup/convention isolation; every featured/table/feed/Progress/compare record control carries exact setup/cohort/date navigation payloads | `js/analytics/records-sheet.js`, `views/view-progress-overview.js`, `tests/progress_analytics_2.test.js`; `records-browser-check.mjs` (featured/gain/method assertions); captures `hub-records-*`, `records-sheet-*` |
| **Exercise analytics substantially redesigned:** chart-led, prominent current/change, scrub, direct historical workout access, metric switch, PR markers, comparisons, less stat-tile reliance, coaching integration | Chart-led detail with hero latest-session card and relative-strength estimate, range chips `7D / 30D / 3M / 1Y / All` plus custom label, metric switch (`e1RM`, Top load, Volume, Reps / shape-specific), interactive scrub with a compact static inspection readout below the plot / previous-best line / PR markers / data table / fullscreen and a direct session action in that readout, setup context line when profiles are configured, explicit **Record context** when a historical record pins a different/archived setup or convention (naming `(archived)` and preserving the active preference read-only; out-of-range record dates open the full comparable bucket), Performance read (best, trend per week, previous period, consistency, estimated PR context), responsive 2×2 summary strip that keeps values such as `102.5kg × 5` unbroken, Direct set records and evidence rows, Pin to Progress and Share chart controls; no redundant bottom latest-session jump and no permanently floating tooltip | `js/analytics/exercise-detail.js`, `views/view-strength-entity.js`, `charts/interactive-chart.js`, `share-card.js`; `tests/exercise_range_handoff.test.js`, `tests/progress_analytics_2.test.js`; `all-lifts-browser-check.mjs`, `progress-hub-browser-check.mjs`; captures `exercise-analytics-*`, `exercise-chart-*` |
| **New visual language across every Progress section/detail screen** | Token-only studio cohesion layer: elevated divider bands with compact editorial eyebrows/values, shared detail headers/tabs/stat strips, reworked Muscle load, Measures, Bodyweight, Running, Week/Month/Year reviews and Block review headings, card radii/dividers; no new stylesheet, font, animation library or competing palette; theme literal guard unchanged | `css/brand-consistency.css`, appended `css/progress.css` sections, `tests/light_override_guard.test.js`, `tests/theme_contrast.test.js`, `tests/type_scale.test.js`; hub/detail captures |
| **Reusable interactive charting:** scrub readout, selected point, previous overlay, PR markers, full-screen, workout navigation, accessible data table, reduced motion, no scroll hijack | `chart-geometry.js` (nice axis ceiling, zero-baseline support, equal x labels) and `interactive-chart.js` (pointer/touch scrub on `touch-action: pan-y` without `preventDefault`, keyboard Left/Right/Home/End/Enter, compact static inspection readout rendered below the plot so charts stay fully readable before interaction and large floating tooltips never obscure 7D/series data, pointer vs keyboard hint spans with the keyboard-only guidance hidden on coarse touch-only interfaces, previous-period overlay path, PR marker shapes, `<details>` data table, DOM full-screen dialog with Escape/focus return/backdrop); transitions disabled under `prefers-reduced-motion`; bound in hub and exercise detail | `js/analytics/charts/chart-geometry.js`, `js/analytics/charts/interactive-chart.js`, `css/progress.css`; unit tests (geometry, keyboard selection, data alternatives, expansion); hub browser checks (keyboard scrub, real pointer drag, Escape collapse/focus, data table); captures |
| **7D range:** rolling 7 calendar days including today, previous 7 days, daily weekday buckets, rest/missing days, propagation to every consumer, sparse histories, five mobile controls fit | `RANGE_PRESETS` order `7D, 30D, 3M, 1Y, All`, `DEFAULT_RANGE_ID = '30d'`; 7D resolves to inclusive today-6..today, previous equal 7-day window; overview uses seven daily weekday buckets with honest zero/rest points and aligned previous-series values; dashboard, hub, Set effort, Muscle load, Strength exercise drilldown inherit the range; 5 chips fit at 320px | `js/analytics/ranges.js`, `progress-overview.js`, `progress-dashboard.js`, `analytics.js`; `tests/progress_analytics_2.test.js` (DST/local boundaries, daily weekday buckets, rest days, previous series, sparse history, drilldown range); hub browser check (pressed/persisted/7 rows/weekday labels/eyebrow/announcement); captures `hub-7d-390-light/dark.png` |
| **Custom date range:** discreet calendar control, inclusive local start/end, validation, previous equivalent window, persistence | Discreet calendar summary control in the range row opens a native-date panel (Inclusive local dates, Start/End capped at today, Apply/Cancel). Reversed or future dates are rejected inline with focus; valid ranges persist additively as `{id:'custom',startISO,endISO}`, produce daily buckets for short spans and compare against the preceding equal period. Active custom state is flagged and announced | `views/view-progress-hub.js`, `js/analytics.js`, `ranges.js`, `tests/progress_analytics_2.test.js`, hub browser check (open, invalid rejection, persistence, six-day daily buckets, focus return, no preset selected); captures `hub-custom-390-light/dark.png`; geometry confirms panel stays inside the viewport at 320/390/412 and 200% text |
| **Remembered last range** | Additive optional `settings.ui.progress.range` stores the last preset id or validated custom `{startISO,endISO}`; absent legacy data defaults to 30D; invalid imports are repaired; import merge keeps local choice and fills an unset local preference only | `js/ui/customize.js`, `js/state/import-validate.js`, `js/state/import-merge.js`, `tests/progress_analytics_2.test.js`; hub browser check: 7D preset survives a real reload; capture `selectedRange: 30d`, `rangeChips: 5` |
| **Personalised dashboard, pins, visibility, order, metrics** | Existing Customize visibility/order remains; persisted story metric (`volume|sets|sessions`); pin/unpin from exercise analytics writes only the existing `settings.favouriteExercises` (`setFavourite`, no new store); overview renders Pinned exercises cards with sparkline, latest set, date and e1RM change, clicking opens the same drilldown; duplicate metadata removed | `js/analytics.js`, `js/ui/customize.js`, `progress-overview.js`, `views/view-progress-overview.js`; unit tests pin model/persistence; hub browser check pin→Progress card→unpin flow, focus retention, announcement, duplicate-meta assertion; captures `hub-pinned-390-*` |
| **Consistency analytics:** annual heatmap, adherence, frequency, streaks, history, respect rest/deload/breaks | Year view rebuilt as a compact “Year at a glance” annual strip (53 week columns) with active-weeks / longest-streak facts over the true 12-month model; quarter tabs show the active quarter (3 months) while all 12 monthly grids and every day button stay in the DOM for contracts/accessibility; shading is by measured training time only, rest days stay unshaded and no adherence is inferred from missing days; existing Pulse/Review consistency owners remain authoritative | `views/view-year-heatmap.js`, `tests/progress_analytics_2.test.js`, `tests/year_heatmap_view.test.js`, existing year-review browser blocks; captures `year-heatmap-390-light/dark.png`; capture geometry reports 53 strip weeks, 4 tabs, 3 visible of 12 months |
| **Muscle-volume analytics:** weekly trends, contributors, direct/assist, period comparisons, no universal optimal-volume/red-green claims | `muscles.js` adds direct/assisting credit fields, contributor exercises with credits/sessions, exact workout activity ids, aligned 8-week weekly history and previous-period set deltas; overview map exposes All/Direct/Assisting filter, selected muscle detail, direct/assist split, previous-period change, 8-week trend and drilldowns. Volume colour remains the heat ramp/teal accent (no success/danger “optimal volume” coding) and copy states credits are estimates, not muscle growth or a biological limit | `js/analytics/muscles.js`, `views/view-progress-overview.js`, `views/view-muscle-load.js`, `css/progress.css`; `tests/progress_analytics_2.test.js` (credits, contributors, exact workouts, weekly history, map markup); hub browser checks (filter, map select, selected detail, contributors/workouts/8 trend columns) |
| **Training block comparisons:** strength, sets, frequency, duration, muscles, adherence, PRs, normalise unequal durations, avoid misleading comparisons | Pure `period-compare.js` builds period options (selected range, previous period, presets, programme activation groups with one effective-membership rule for stored and legacy unstamped weeks, custom dates), validates custom windows and compares totals plus per-week rates, average session duration, active days/week, volume, run distance, programme adherence for activations (current schedule projected over the **complete** activation date span including runs >1 year — no silent 370-day cap — with explicit reason when unavailable, never reconstructing a historical schedule), strength comparisons only within the exact canonical exercise + equipment setup bucket + calculation convention with ≥2 dated sessions in both periods, mixed/malformed setup entries excluded and counted, archived/unrecognised setup labels retained/distinct, muscle distribution share/credit deltas, PRs dated inside each period from the complete all-events index filtered by consistent activation membership for activation windows and methodology notes. Managed Compare periods sheet (`sheet/progress-compare`) repaints only results, preserves focus and closes on Escape/backdrop/button; normalises unequal durations and refuses strength claims on unmatched data | `js/analytics/period-compare.js`, `js/analytics/compare-sheet.js`, `js/analytics.js`, `js/app.js`, `js/navigation/destinations.js`; `tests/progress_analytics_2.test.js` (equal/unequal windows, constraints, activation adherence); hub browser check (trigger 44px, focus, options, period switch, activation context, custom reversed rejection, valid custom render, close focus return, 320–412 + 200% table fit); captures `compare-sheet-*` |
| **Photo comparison upgrades** | Photo viewer adds a Side by side / Split view segmented toggle (pressed states/ARIA); Split view renders the dated images in a clipped reveal with a draggable 44px range (`--pv-split`), date badges and the existing edit/replace/delete controls; picker, library, backup and local IndexedDB ownership unchanged | `js/ui/photo-viewer.js`, `css/progress.css`; `measures-browser-check.mjs` split-view assertions (both images decode, split follows range, mode pressed, side-by-side restored, 44px range); captures `photo-split-390-light/dark.png`, `photo-split-320-dark-200.png`; geometry reports split `72%`, 2 modes, 44px range, 0 overflow |
| **Share Studio exports** | Existing Progress summary card improved and a new exercise progress card paints the canonical model (hero metric, range plus setup label when configured, PR/change, deterministic canvas rows) reusing the existing `CARD_*` colour constants (no new theme literals); exercise volume is already in display units and is never converted twice (kg/lbs tested), set-record loads round through the display formatter, the Progress exercises row includes its setup label, and exported PNGs were opened and inspected; exercise analytics has a 44px Share chart control with toast/download behaviour | `js/analytics/share-card.js`, `views/view-strength-entity.js`; `tests/progress_analytics_2.test.js` share card paint, existing share card/row suites; hub browser check asserts Share chart and Pin controls; share destination registered (`share-exercise-progress`) |
| **Final targeted quality and correctness pass (owner-requested release blocker)** | (1) **Equipment setup comparability:** shared `js/analytics/comparability.js` adapter defines exact setup buckets and historical labels; strength comparisons require the same canonical exercise + exact setup bucket + calculation convention, mixed/malformed setup entries fail closed, legacy unstamped history never merges with stamped setups, archived setups keep labelled history while restored setups recover the same bucket, and insufficient/substituted/different-convention evidence never claims an improvement. Period compare, PR index/record book/feed, pinned exercises, exercise analytics, Main exercises/All lifts and share cards surface setup context and separate rows/labels; v0.19 logger/engine/recap PR baseline behaviour remains untouched. (2) **Interactive chart refinement:** compact static inspection readout below the plot replaces the large floating overlay; pointer/keyboard hints are separate spans with keyboard-only copy hidden on touch-only interfaces; redundant direction arrows next to signed percentages removed; scrub, keyboard, history/session actions, fullscreen and data tables retained; expanded layout orders plot → readout → hint → data table. (3) **Anatomical artwork refinement:** refined original SVG silhouette/proportions, shoulder/torso/limb transitions and muscle contours; inactive dark-mode muscles are legible; selected highlight keeps accent stroke/glow; interactive regions, owners and accessible alternatives unchanged. (4) **Exercise analytics polish:** responsive 2×2 summary keeps `102.5kg × 5`, three-digit/decimal/long-name/lbs values unbroken; removed redundant latest-session jump (readout action opens any selected session); volume unit conversion fixed once; metrics/units/alignment reviewed; no duplicate headline/comparison claims. (5) **Final correctness review:** 7D/custom boundaries, zero vs missing, percentages against zero, warm-ups, edits/deletes, muscle totals, e1RM vs direct records, current-schedule adherence projection, unit consistency, PR events beyond the 60-row presentation feed and exported PNGs verified | `js/analytics/comparability.js`, `period-compare.js`, `compare-sheet.js`, `strength/pr-index.js`, `records-sheet.js`, `progress-overview.js`, `views/view-progress-overview.js`, `exercise-detail.js`, `views/view-strength-entity.js`, `exercises-summary.js`, `views/view-exercises.js`, `all-lifts-sheet.js`, `share-card.js`, `charts/interactive-chart.js`, `anatomy.js`, `css/progress.css`; new `tests/progress_comparability.test.js` (11 tests covering setup/cohort isolation, archived/restored labels, mixed fail-closed, insufficient evidence, substitutions, zero denominators, long-history PR events, edits/deletes, adherence projection, share unit round-trip and static chart readout CSS) plus updated `tests/progress_analytics_2.test.js`; `progress-hub-browser-check` asserts readout below plot/no overlay, split hints, readout session action, no redundant jump, unclipped summary and zero 320–412/200% overflow; refreshed gallery + exported card PNGs |
| **Independent source-review final correctness pass** | (1) **Record book convention isolation:** `buildRecordIndex` rows, best e1RM/date and PR counts are computed per canonical lift + exact setup bucket + calculation convention; incompatible conventions never compete for one all-time best, each PR event belongs to one cohort, labels appear only when conventions collide (`legacy convention` / `current convention`) so ordinary legacy UX/event shape is preserved, and row best/date/value agrees with the exact detail bucket. (2) **Historical record navigation:** featured achievement, all-time table row, PR feed, Progress record cards and compare-sheet PR actions carry serialized setup bucket + convention + date; app/router/entity state forwards them; exercise detail resolves archived/unrecognised setup definitions read-only and exact cohort, shows `Record context · … (archived) · … convention` + “active setup was not changed” when different, opens the full bucket when the record is outside the active range, never mutates active equipment preferences and preserves ordinary exercise navigation. (3) **Activation comparisons:** removed the silent 370-day adherence loop cap (60-week/413-day run counts all 60 planned weeks); one `effectiveWeekActivationId`/`slotActivationId` rule across activation list, slot index dedup (legacy vs stamped overlapping same-date sessions kept distinct while legacy copies still dedupe), adherence logged-date set and PR event activation attribution; PR counts require event membership in the activation; current-schedule-only projection copy retained, no historical schedule invented. (4) **PR description build identifiers** refreshed to the final verified build/cache after the corrections | `js/strength/pr-index.js`, `js/analytics/records-sheet.js`, `js/analytics/progress-overview.js`, `views/view-progress-overview.js`, `js/analytics/compare-sheet.js`, `js/app.js`, `js/analytics.js`, `js/navigation/history.js`, `js/analytics/comparability.js`, `js/analytics/exercise-detail.js`, `views/view-strength-entity.js`, `js/analytics/weekly-aggregate.js`, `js/state/activation-identity.js`, `js/analytics/period-compare.js`; new 7-test `tests/progress_final_pass.test.js`; extended `scripts/records-browser-check.mjs` with rendered Home ↔ archived Commercial gym record navigation through table, Progress record card and PR feed (including out-of-range full-bucket evidence and active-preference invariance) |
| **Cohesive premium design with progressive disclosure** | Elevated card bands, warm-paper/charcoal surfaces, teal primary accent, typography-led values, flat divider rows inside cards; method text, chart data tables, record methodology, comparison notes and muscle detail are collapsed behind native `<details>` or select controls; existing nine band routes/drilldowns preserved below overview in Customize order | `css/brand-consistency.css`, `css/progress.css`; settings/theme/light-override guards; before/after gallery |
| **Accessibility, mobile geometry, themes** | Real Chromium assertions at 320/390/412 Light/Studio dark and 200% text; 44px controls (hub buttons, sheet controls, split range, chart action/expand, compare select/close); focus restoration and origin-aware Back; live announcements for range/metric/map/pin changes; keyboard chart exploration and accessible data table; reduced motion; no page-level horizontal overflow; compare table fixed-layout fits without horizontal scroll | `scripts/progress-hub-browser-check.mjs`, `records-browser-check.mjs`, `measures-browser-check.mjs`, `all-lifts-browser-check.mjs`, `tests/progress_analytics_2.test.js`; `docs/screenshots/progress-analytics-2/after/geometry.json` |
| **Data integrity, local-first and licensing** | No schema migration (v20), no new store, dependency, backend or network call; range persistence is additive/validated/merged; gender/health/logger/Training Intelligence owners untouched; earlier `body-paths.js` file removed from runtime and precache (NOTICE retains historical Apache-2.0 attribution for earlier releases while recording the new original artwork) | `js/state/import-validate.js`, `js/state/import-merge.js`, `NOTICE.md`, `tests/progress_analytics_2.test.js`, `tests/license.test.js`, `tests/runtime_graph_hygiene.test.js`, `npm run precache:gen` |

## 2. Phase 1 — existing product audit

### What already existed (preserved, not replaced)

| Surface | Existing owner / behaviour | Assessment |
| --- | --- | --- |
| Progress hub | `js/analytics.js`, `progress-dashboard.js`, `views/view-progress-hub.js`, nine registry bands (Pulse, Readiness, Main exercises, Muscles, Body, Reviews, Balance, Endurance, Fasting), single 30D/3M/1Y/All range, All/Strength/Endurance focus, Customize visibility/order, origin-aware Back | Correct single composer and routing; flat global CSS made the landing read as a report rather than a premium analytics product; no 7D/custom range, record celebration, interactive chart or anatomical hero above the fold |
| Strength / exercise history | `strength-detail.js` → `collectStrengthHistory`, `exercise-detail.js`, `views/view-strength-entity.js`, `strength/e1rm.js`, `set-records.js`, `records.js`, `pr-index.js` | Strong canonical owners already handle shapes, loading modes, warm-ups, PR rules, e1RM eligibility and direct set records; chart was a flat single-colour fill, direct rows printed raw ISO dates and there was no direct link to the latest session |
| Records | `records-sheet.js` opened by `open-records`; all-time e1RM table + PR feed with search | **Calculation defect found:** canonical kg e1RM values were printed with the display unit label without converting for `lbs` athletes. It also did not distinguish estimated from directly achieved records and had no achievement hierarchy |
| Muscles | `muscles.js` muscle-credit reducer, `body-heatmap.js` / `body-paths.js` (earlier vendored Apache-2.0 static anatomy), `muscle-load.js` | Distribution stack and body map were correct but the anatomical visualisation was buried, non-interactive and not original artwork; direct/assisting and contributor/workout drilldowns were missing |
| Body / photos / reviews | `body-metrics.js`, measures, bodyweight chart, photo library, Reviews Week/Month/Year, year heatmap | Preserved as owners; photo comparison was side-by-side only, and the year view presented twelve long monthly grids at once |
| Consistency & History | Pulse, `training-calendar.js`, `year-heatmap.js`, History calendar/list, exact activity rows | Preserved; year heatmap gained the annual strip/quarter tabs; no duplicate calendar added |
| Personalisation | `js/ui/customize.js` Progress bands/children, `js/settings/*` | Visibility and order existed; no persisted overview metric/range or pinned lifts on the overview |
| Navigation / focus | `js/navigation/destinations.js`, `history.js`, `app.js` | Adding a second `muscle-load` link exposed an identity ambiguity in `captureReturn` when two controls shared attributes; band headers carry explicit `data-band-origin` and record cards `data-date` so Back restores the exact originating control |

### Audit conclusions

- The data layer was complete; the opportunity was **editorial hierarchy,
  visualisation quality, interactivity and discoverability**, not more metrics.
- The landing had no single answer to “is my training moving?” above the fold;
  records felt like a utility sheet, anatomy was buried and the exercise chart
  lacked direct evidence links.
- Every new view composes canonical owners (`buildRangeSummary`,
  `collectStrengthHistory`, `buildRecordIndex`, `comparePeriodValues`,
  `buildMuscleModel`, `buildExerciseDetailModel`, Training Intelligence
  schedules) rather than duplicating calculations.

## 3. Phase 2 — competitor and evidence review

Public app documentation, help centres and current user-review themes were
reviewed on 18 December 2026; this was a product-capability review, not a
hands-on UI benchmark of installations.

| App | Publicly documented strengths | Common user-valued qualities / complaints | OpenHybrid 2.0 response |
| --- | --- | --- | --- |
| **Hevy** | Statistics hub with 7-day/muscle body graph, muscle distribution charts/body, sets per muscle, main exercises, per-exercise projected 1RM/set/session/rep records, deep history; Pro gates all-time and advanced stats | Loved for logging flow, library and PR visibility; recurring complaints about subscription/paywalls, social-feed noise, custom-exercise caps and occasional reliability/import limits | Keep every range free; no social feed or paywall; surface PRs and muscle focus immediately with transparent methodology |
| **Strong** | Clean, fast logger, Apple Watch workflow, templates, personal records/history | Users praise simplicity and reliability; update friction centred on changed logging flow, watch history loss and sync/data-loss worries | Preserve fast logging; local-first state and explicit backup/restore; never invent data or force a new flow |
| **FitNotes** | Free ad-free Android logger, exercise history, 1RM/volume graphs, rep records | Valued for offline simplicity; limited programmed coaching and modern visual depth | Keep offline/local-first and free; add a distinctive visual analytics layer without clutter |
| **JEFIT** | Large library, 1RM/volume/workout time, weekly muscle breakdown, calendar heatmap, muscle recovery, body stats/photos, insights | Broad but busy; ads/Elite upsells, feature sprawl and dense legacy UI appear in comparisons | Keep strength-first concentration; refine hierarchy, not add a second dashboard |
| **Alpha Progression** | Adaptive plans and per-set progression with equipment awareness, RIR, muscle priorities, exercise/muscle charts, PRs, streaks/achievements, rest timers | Strong guidance and motivation; Pro gates charts/periodisation/advanced analytics; some find plan guidance heavy | Existing Training Intelligence already covers progression; borrow motivating achievement clarity, not another programming engine |
| **Boostcamp** | Curated programmes, plan-following and workout logging with community programmes | Programme-first value; analytics secondary to following a block | Preserve authored programme models; improve Progress overview and drilldowns rather than changing plans |
| **StrengthLog** | Free cross-platform logging, programmes, basic statistics, body measurements, no ads | Free trust and usable stats; deeper coaching workflow is a common gap | Match free, transparent analytics with stronger charts and privacy |
| **MacroFactor Workouts** | Nutrition-linked adaptive training programme, analytics and detailed logging | Strong for coordinated nutrition/training; heavier subscription/account model | OpenHybrid’s local-first, no-account, all-time free data is the differentiation |
| **GymBook** | Simple clean logging, excellent Apple Watch companion, history and basic progress | Calm simplicity; analytics depth is a frequent gap versus data-heavy apps | Keep calm Studio composition but add depth through progressive disclosure, not density |

**Differentiation:** OpenHybrid offers a **complete, all-time, local-first,
no-account analytics experience** with visible evidence, honest estimated versus
direct distinctions, free interaction with every range, original Studio visuals
and no paywall or social pressure. The redesign avoids dashboards built from
tiny KPI tiles and avoids opaque scores.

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
  do not guarantee better outcomes. Models stay descriptive. Tonnage is
  mechanical work (weight × reps), not stimulus quality, and cannot compare
  holds/carries/bodyweight loads as if they were loaded reps.
- **Muscle credits:** the existing catalogue credits (primary = 1, assisting =
  0.5/0.25) are a transparent **product heuristic**, not measured muscle
  activation or growth. The overview calls them “estimated weighted sets” and
  states this limitation; direct/assisting differentiation comes from those
  credits, never from a fabricated recovery percentage.
- **Consistency/streaks:** showing up is a behavioural observation, not a
  prediction of adaptation; streak freezes are product rules owned elsewhere.
  The year heatmap shows measured training time only; rest days stay neutral.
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

## 4. Phase 3 — visual directions and chosen design

Three meaningfully different Progress overview directions were rendered from
realistic synthetic training data (20 sessions, 41,697 kg lifted, 116 sets,
16h 46m, 180 weighted muscle sets) and inspected before implementation.

| Direction | What it looked like | Critique |
| --- | --- | --- |
| **A — Momentum (chosen, refined)** | 390 Light editorial hero on a warm paper surface: oversized “41,697 kg lifted”, teal gradient area chart, metric chips, period stats, dark PR cards, rounded anatomical card with ranked bars | Strongest mobile hierarchy and brand fit; immediately readable in one viewport; pairs well with Studio dark and scales to 320/200% |
| **B — Performance Console** | Dark telemetry card with ring gauge, 2×2 metric tiles, record strip, compact muscle panel | Visually energetic and data-dense, but reads as a generic telemetry dashboard; ring gauge duplicates the headline; tiles fragment the story |
| **C — Training Atlas** | Large editorial number + narrative paragraph, chart annotations, asymmetric anatomical map and rank list, record feature, rhythm dot grid | Distinctive editorial voice and good anatomy; narrative copy and extra rhythm grid lengthen the landing and compete with actionable chart/drilldowns |

**Decision:** take Direction A as the base, borrow C’s explicit anatomical map
and reasoned copy, and inject A’s record celebration and chart interactivity.
Refinements after rendered review of both iterations:

1. **Equal-period axis and honest comparison.** 30D uses 5×6-day buckets aligned
   to the range end, 3M uses 6×15-day buckets, 1Y uses calendar months, All uses
   a bounded month/year plan; 7D and short custom windows use daily weekday/date
   buckets with real rest-day points. Previous values align to the same buckets;
   an unavailable previous overlay states so instead of drawing a fake zero.
2. **No duplicated headline.** The four canonical summary cells live inside the
   hero and omit whichever metric the story is currently showing (Volume, Sets
   or Sessions); Volume detail remains a 44px action in the strip.
3. **One interactive chart engine.** The hero chart and exercise chart share
   geometry, compact inspection readout, keyboard/touch scrubbing, previous
   overlay, PR markers, data table and full-screen dialog. Final-pass review
   replaced the floating overlay with a static compact readout below the plot
   (date/value/PR, previous/delta context and the selected-session action) so
   charts stay completely readable before interaction, especially 7D, while
   pointer/keyboard guidance is split and touch-only interfaces hide keyboard
   copy.
4. **Original anatomy, not a reused diagram.** The earlier vendored path file
   was removed; the new front/back figures are original inline SVG with refined
   silhouette/proportions, shoulder/torso/limb transitions and muscle contours,
   addressable muscle regions (tap/click with hover titles and selected state),
   mirrored geometry and a decorative mode for surfaces that only need the heat
   shape. Inactive muscles stay readable on the dark surface while the selected
   region keeps an accent stroke/soft glow. The map's SVG is labelled
   `role="img"`; the 44px native muscle select and filter chips are the
   keyboard/screen-reader equivalent, so every muscle is reachable without
   sub-44px focusable polygons.
5. **Mobile geometry.** 44px minimum on every control, five range chips fit at
   320px, custom date panel and compare table stay inside the viewport (fixed
   table layout with wrapping cells rather than hidden horizontal columns),
   long lift names wrap, and 200% text stacks without page-level overflow.
6. **Light and Studio dark parity** using semantic tokens only, surfaces and
   subtle teal glows, elevated record cards, an accessible heat ramp (no
   red-green volume judgement) and the existing theme/light-override guards.

### Chosen visual specification

- **Progress landing:** header `Progress` (“Your training, in motion.”) with
  History, Units, info method, Share and Customize actions. One range bar
  (`7D 30D 3M 1Y All` + discreet calendar control) and focus chips
  (`All Strength Endurance` + `Compare periods`). **Momentum hero:** eyebrow
  “Last 30 days · Momentum”, date range, metric chips, oversized tabular
  figure, previous-period pill or honest unavailable sentence (signed percentage
  only, no redundant direction arrow), interactive chart with labelled axes/
  previous overlay/PR markers/compact readout below the plot/expand/data table/
  training-history link, then the four-cell period summary strip.
  **Pinned exercises:** favourite-lift cards with latest set, date, change and
  sparkline. **Record book:** featured latest estimated-1RM achievement with
  trophy, gain pill, previous best/date and Open lift, then supporting rows and
  “All records →”. **Training map:** original large front/back figures with
  All/Direct/Assisting filter, muscle select, legend, selected-muscle detail
  (total, direct/assist split, previous-period comparison, 8-week trend,
  contributing exercises and exact workouts) and top-five ranked bars; honours
  the `musclesBody` hide preference. Existing bands follow below in Customize
  order with ranges/focus/collapse contracts intact.
- **Compare periods sheet:** managed bottom sheet opened from `Compare periods`.
  Period A/B native selects with `Selected range`, `Previous period`, presets,
  programme activation entries (with plan name) and `Custom dates…`; custom
  dates show validated Start/End fields; results show period summary cards,
  normalisation note (equal window or per-week rates for unequal windows),
  Training load table (totals + per-week rates, average session, active days,
  volume, run distance, activation adherence projected from the current
  schedule), Comparable strength (same canonical exercise + exact equipment
  setup bucket + calculation convention only, ≥2 dated sessions in both
  periods; mixed/malformed entries excluded and counted; removed/unrecognised
  setup labels retained), Muscle distribution share deltas, Personal records
  (complete events index) and a collapsed calculation-notes `<details>`.
  Invalid custom ranges announce an inline alert without losing input/focus.
- **Record book sheet:** header “Record book · Records”, search, three summary
  stats (Estimated PRs, Lifts tracked, Latest record), featured latest
  achievement, collapsed “How records are estimated” method (setup/convention
  isolation explained), All-time bests table one row per lift + setup bucket
  and dated PR feed with setup labels; estimated values are converted to the
  athlete’s display unit and labelled estimated, while direct set records stay
  in exercise analytics.
- **Exercise analytics:** back to Progress, range context pill, editorial title,
  Pin to Progress and Share chart buttons, `7D/30D/3M/1Y/All` range chips plus
  setup-context line when profiles are configured, latest-session hero
  (weight × reps, estimated PR badge, e1RM change without duplicate arrow,
  relative-strength estimate), responsive 2×2 summary strip that keeps
  `102.5kg × 5` unbroken, chart panel with metric switch, previous-period
  line/PR markers, interactive scrub with compact static readout below the
  plot (selected-session action opens that session; no separate latest-session
  jump), fullscreen, data table, Performance read coaching context, Direct set
  records and dated evidence rows; share card sublabels range + setup and
  paints display-unit volume once.
- **Year heatmap:** “Year at a glance” card with 12-month range label, time
  trained/days, active weeks/longest streak, compact 53-week annual strip, four
  quarter tabs (active quarter default, 3 months visible, all 12 in the DOM),
  monthly calendars with every day button, legend and exact-day History links.
- **Photo comparison:** photo viewer adds Side by side / Split view toggle;
  Split view shows the chosen image clipped over the prior image with
  `--pv-split` divider, date badges, 44px reveal range and accessible pressed
  states; tags and Edit/Replace/Delete/Close controls remain.
- **Personalisation persistence:** `settings.ui.progress.storyMetric`
  (`volume|sets|sessions`) and `settings.ui.progress.range` (preset id or
  `{id:'custom',startISO,endISO}`) are additively stored only when chosen,
  validated on import, merged without overwriting a local choice, and cleared
  back to 30D/volume defaults when absent. Favourites reuse the existing
  `settings.favouriteExercises` owner.

## 5. Phase 4 — implementation ownership and changes

| Area | Files | Notes |
| --- | --- | --- |
| Overview model | `js/analytics/progress-overview.js` | Pure composition of range summary, strength history, PR index, previous-period comparison and muscle model; 7D/custom daily weekday buckets, aligned previous series, featured/supporting records with gain indicators, pinned-exercise summaries and training-map data. |
| Overview presentation | `js/analytics/views/view-progress-overview.js`, `view-progress-hub.js` | Escaped HTML builders; hero/summary/chart/pins/record book/training map; range bar with custom date `<details>`; compare-periods trigger; chart controller init; custom state separation for the Muscles band focus vs overview map inspection. |
| Ranges & persistence | `js/analytics/ranges.js`, `js/ui/customize.js`, `js/state/import-validate.js`, `js/state/import-merge.js` | `7d` preset first + default `30d`, custom validation/normalisation, previous window identity, add-on persistence/repair/merge for range selection. |
| Interactive charting | `js/analytics/charts/chart-geometry.js`, `js/analytics/charts/interactive-chart.js` | Pure geometry + DOM controller: scrub, compact static inspection readout below the plot (no floating overlay/ResizeObserver), split pointer/keyboard hints hidden appropriately on touch-only, previous overlay, PR markers, keyboard, data table, full-screen dialog with focus trap/restore/Escape/backdrop, no scroll hijack, reduced-motion CSS. |
| Original anatomy & muscle depth | `js/analytics/anatomy.js`, `js/home/body-heatmap.js`, `js/analytics/muscles.js` | Refined original SVG figures and mirroring (natural silhouette/limb transitions/contours, readable inactive dark muscles, accent selected outline); heat-map renderer; direct/assisting credits, contributors, exact activity ids, 8-week history and previous deltas; decorative/interactive modes. |
| Records | `js/analytics/records-sheet.js` | Summary stats, featured achievement, gain indicators, collapsed method explaining setup/convention isolation, estimated/direct distinction, display-unit conversion, setup+convention-labelled lift rows/feed on collision, exact historical navigation attrs on featured/table/feed, preserved table/feed/search hooks. |
| Exercise analytics | `js/analytics/exercise-detail.js`, `views/view-strength-entity.js`, `js/analytics/share-card.js` | Active-setup/latest-convention default scope and historical read-only setup+cohort selection (archived/no-setup labels, record-context copy, full bucket for out-of-range records), mixed fail-closed handling, range vocabulary/custom windows, previous/best/PR metadata, chart-led view with compact readout/Performance read/pin/share actions, responsive 2×2 summary and no redundant jump, display-unit volume painted once and setup-labeled share canvas. |
| Block comparisons | `js/analytics/period-compare.js`, `js/analytics/compare-sheet.js`, `js/analytics/comparability.js`, `js/state/activation-identity.js`, `js/analytics.js`, `js/app.js`, `js/navigation/destinations.js` | Pure comparison model and managed sheet (`sheet/progress-compare`), full-span activation adherence projection (no 370-day cap), exact exercise + setup bucket + calculation-convention strength matching, mixed-entry exclusion/count, setup/convention labels, activation-membership-filtered all-events PRs, compare PR historical navigation attrs, muscle shares, normalisation notes; registered open/close/share/pin actions. |
| Equipment comparability | `js/analytics/comparability.js`, `js/strength/pr-index.js`, `js/analytics/exercises-summary.js`, `views/view-exercises.js`, `all-lifts-sheet.js` | Shared setup bucket keys/historical labels/active context and alias-combined uniformity check; convention-isolated record rows/best/PR counts with collision-only labels; setup + convention-aware PR events (complete all-events list, activation attribution) and navigation metadata; Main exercises/All lifts scoped to active setup and latest convention with setup labels; v0.19 logger/engine/recap owners unchanged. |
| Consistency / reviews | `js/analytics/views/view-year-heatmap.js` | Annual strip, active-weeks/longest-streak facts, quarter tabs while retaining all monthly grids/day buttons; token-only styling. |
| Photos | `js/ui/photo-viewer.js` | Side-by-side / Split comparison toggle and reveal range while preserving picker, library, backup and edit/delete flows. |
| Visual system | `css/brand-consistency.css`, `css/progress.css` | Momentum card bands and shared hub/detail cohesion, token-only new components, fixed-layout compare table, reduced-motion chart transitions; no new stylesheet/font/dependency and no added raw colour literals. |
| Licensing / cleanup | `NOTICE.md`, deleted `js/home/body-paths.js`, regenerated `sw.js` | Original artwork replaces the earlier vendored path file; historical Apache-2.0 attribution retained in NOTICE/LICENSES while noting the file is no longer shipped. |
| Evidence + tests | `tests/progress_analytics_2.test.js`, `tests/progress_comparability.test.js`, `tests/progress_final_pass.test.js`, updated `tests/exercise_range_handoff.test.js`, browser checks (`progress-hub`, `records`, `measures`, `all-lifts`), `scripts/progress-v2-capture.mjs`, docs/galleries | New unit, real-browser and rendered geometry coverage; 17-test `progress_analytics_2` suite, 11-test setup/correctness comparability suite, 7-test final-pass suite; records browser check drives rendered Home ↔ archived Commercial gym record navigation; captures (including exported Progress/exercise share PNGs) reproducible from the synthetic athlete. |

**Non-goals / preserved boundaries:** no schema migration (schema v20
unchanged), no new metric family or recovery score, no rewrite of Training
Intelligence, no new backend/network/account, no social/leaderboard features, no
competitor code or imagery, no changed logger flow, no new favourites/photo
store, no changes to concurrent Codex WLC/logger worktrees. Existing band
routes, drilldowns, Customize sheet, Body/photos ownership, Reviews/History and
Training Intelligence remain those owners. External strength-import richness
(slice 5) remains deferred and owner-scoped.

## 6. Phase 5 — calculation integrity matrix

| Case | Treatment in Progress 2.0 |
| --- | --- |
| Barbell/dumbbell compounds and isolations | `collectStrengthHistory` uses canonical valid working sets; exercise-name/alias resolution merges catalogue aliases, never custom names. Muscle class/credits come from catalogue metadata only. |
| Bilateral/unilateral/independent sides | Reuses existing set calculator/volume and e1RM eligibility; no new per-side arithmetic in the overview. Direct set records remain from the `set-records` owner. |
| Bodyweight, added resistance, assisted, banded | `collectStrengthHistory` counts valid working sets; e1RM projections are never fabricated for bodyweight/assisted sets. Period summaries keep set/time counts; hold/carry shapes remain shaped. |
| Timed and distance work | Excluded from rep/tonnage charts rather than treated as zero-rep lifts; counted in the summary and existing band/detail models. |
| Warm-ups/failed/incomplete sets | Warm-ups excluded by `isValidWorkingSet` / canonical history; failure flags follow existing owner rules; un-ticked/incomplete rows never contribute. |
| RIR/RPE | No new effort chart; existing Set effort view remains. Overview does not infer failure or effort from raw values. |
| Equipment setup identities | Shared `comparability.js` adapter groups canonical aliases per session then requires one exact setup bucket (null = legacy/no setup; malformed or mixed stamps fail closed). Period compare matches only exercise + setup bucket + calculation convention with ≥2 dated sessions each, labels archived/unrecognised setups and reports excluded mixed entries; PR index/record book rows, all-time bests and PR counts are isolated per lift + setup + convention (only collision labels shown), events carry activation attribution, and the complete event list extends beyond the 60-row feed slice. Record navigation pins exact setup/cohort/date through table, featured, feed, Progress cards and compare PR actions; exercise detail resolves archived setups read-only, shows Record context and opens the full bucket when outside the active range, never mutating active preferences. Pinned/exercise/Main exercises default to active setup + latest convention; legacy results never merge with stamped setups, archived history stays labelled/isolated, restored setups reuse the same bucket, and different loading conventions never claim an improvement. v0.19 logger/engine/recap PR baseline stays untouched. |
| Legacy/imported records | Date-strict canonical index; archived `arch:*` dates count in their real period; missing dates remain excluded and counted/reported by existing owners; no fabricated dates. |
| Edited/deleted sessions/exercise substitutions | Overview, exercise analytics, period compare and PR index recompute from current canonical history with no cached shadow copy (tested by deleting/editing a set and checking totals/PRs/records update); explicit catalogue aliases merge, unrelated exercises never substitute, single-session/insufficient evidence makes no change claim. |
| Programme changes and activations | Real local dates, not programme week counters; archived activations still appear in their historical window. One effective activation-membership rule (`effectiveWeekActivationId`/`slotActivationId`) covers activation options, slot filtering/dedup, adherence logged dates and PR event attribution for stored, legacy unstamped and overlapping-activation weeks. Compare periods projects the current schedule over the complete activation date span (no 370-day cap; >1-year programmes fully counted), never invents a historical schedule, and shows an explicit unavailable reason when no schedule/activation applies. |
| kg/lb conversion | Overview and record cards convert canonical e1RM once at display; records sheet converts instead of printing canonical numbers with a `lbs` label. Charts/period summaries use `formatVolume` and existing unit formatting. Exercise detail stores visible session/total volume in display units and the view/share canvas paint it once (no double lbs conversion), set-record weights round through the display formatter, and exported PNGs were inspected. |
| 7D / custom ranges and DST | Inclusive local calendar keys: 7D is today-6..today, previous is the preceding 7 days; custom start/end are validated calendar keys, inclusive, previous window is the preceding equal day count. Daily 7D buckets use local weekday labels; DST transitions are covered by `tests/progress_analytics_2.test.js` using local-key arithmetic, not UTC slicing. |
| Month/quarter/year boundaries and sparse history | Bucket plans are bounded (max 48 overview buckets; 7D/custom daily; equal periods otherwise); days with no sessions stay zero/rest and are described honestly; previous values align by bucket position from the end. Year heatmap uses local dates/time trained and keeps future days inert. |
| Compare-period strength claims | Comparable strength requires the same canonical exercise, exact setup bucket and calculation convention to have ≥2 dated e1RM sessions in both periods; otherwise no strength change is claimed and unmatched entries are listed with setup/convention labels. Mixed/malformed setup entries never enter a bucket, percentages are never divided by zero (median >0 and denominator guards), and unequal windows use per-week rates with normalisation copy while total rows remain labelled totals. |
| Zero vs missing, partial/unequal periods and muscle totals | Rest/missing days stay real zero/rest buckets (no fabricated deficit), partial weeks/unequal windows normalise per week, missing previous data yields unavailable copy rather than 0% or NaN, denominator-zero comparisons return `percentageChange: null`, and credited muscle shares allocate to 100 while direct + assisting equals each muscle's total; warm-ups never enter sets, volume, muscle credits, PRs or charts. |
| Muscle volume and direct/assist | Credits are product heuristics (primary 1, assisting 0.5/0.25) shown as estimated weighted sets; direct/assist split comes from those credits, never a fabricated recovery percentage. No universal optimal-volume target or red-green pass/fail claim is presented. |
| Favourite pins | Pin toggles only the existing `settings.favouriteExercises` value via the existing `setFavourite` owner; the overview reads canonical `buildExerciseDetailModel` data for sparkline/latest/change, so it cannot drift from analytics. No new store. |
| Records & estimated PRs | Estimated-1RM PR events use the shared e1rm index isolated per canonical lift + setup + convention (full events list not capped by the presentation feed) and are labelled estimated; direct set records remain separate in exercise analytics and are never conflated with e1RM. Record book rows/all-time bests/PR counts are convention-isolated, gain indicators compare canonical current vs previous best within the same bucket, labels appear only on convention collision, and displayed row best/date/value matches the exact historical detail bucket. |
| Photo comparison | Images remain IndexedDB blobs owned by the existing library; Split/Side comparison only changes presentation of the two chosen dated images, never copies/rewrites blobs or dates. |
| Share canvases | Progress and exercise share cards paint canonical models with existing card colour constants and no new theme colours; range/metric/PR context comes from the same view model. |

## 7. Phase 6 — verification and performance evidence

- **Unit coverage:** `tests/progress_analytics_2.test.js` (17 tests) covers 7D
  DST/cross-boundary windows, custom validation/equal previous windows, range
  persistence/import/merge, 7D daily weekday/rest-day/previous-series/PR
  markers, custom short-span daily buckets, dashboard/drilldown range
  propagation, chart geometry/rest baseline/previous overlay, interactive chart
  markup/keyboard/pointer selection/data alternatives/expansion with the
  static readout outside the plot, original anatomy addressing all 19
  canonical keys and accessible selection, muscle direct/assisting credits +
  contributors + exact workouts + 8-week history, overview map
  filters/select/detail, favourite pin model/persistence, record book
  featured/gain/method, period comparison equal/unequal normalisation +
  activation adherence + strength constraints, exercise share card paint and
  year heatmap annual strip/tabs/all 12 months. New
  `tests/progress_comparability.test.js` (11 tests) covers every owner
  comparability case: setup bucket keys/archived+restored+unrecognised labels,
  legacy vs explicit no-setup context, alias-combined mixed fail-closed,
  active-setup-scoped exercise analytics/pinned/Main exercises, setup +
  calculation-convention PR events/record book/feed, period comparisons across
  setups/conventions/mixed entries/legacy/subsets/insufficient evidence/aliases/
  substitutions/zero-bodyweight denominators, all-events PR index beyond the
  60-row feed limit, current-schedule adherence projection, edits/deletes
  recalculation, exercise share-card lbs volume single conversion and set-record
  rounding, and the static readout/coarse-pointer CSS contract. New
  `tests/progress_final_pass.test.js` (7 tests) covers the independent review
  defects: convention-isolated record rows/bestE1rm/date/PR counts + agreement
  with exact detail evidence, collision-only legacy labels and exact collector
  legacy event shape, historical navigation payloads on record/Progress/compare
  surfaces, archived setup + exact cohort rendering without active-preference
  mutation, full >370-day activation adherence (60 planned/logged weeks), and
  consistent legacy/overlapping activation membership across slots, adherence
  and activation-attributed PR counts. Updated
  `tests/exercise_range_handoff.test.js` covers the `7d/30d/3m/1y/all`
  vocabulary and custom label handoff. Existing `progress_overview`, `ranges`,
  `progress_dashboard`, `exercise_detail`, `exercise_detail_records`,
  `progress_share_card`, `progress_share_rows`, `year_heatmap`,
  `year_heatmap_view`, `light_override_guard`, `theme_contrast`, `type_scale`,
  `brand_visual_system` and registry/license suites remain green.
- **Real Chromium contracts (all required and in the 75-check inventory):**
  `scripts/progress-hub-browser-check.mjs` asserts 7D selection/persistence/
  reload/7 weekday rows/announcement/focus, custom panel open/invalid-rejection/
  six-day daily buckets/persistence/focus, interactive chart keyboard + real
  pointer drag + Escape/full-screen/focus return, inspection readout sibling
  below the plot with position static (no overlay), split pointer/keyboard hint
  spans, record book featured/supporting/gain/distinct labels, training-map 19
  keys across figures/3 filters/19 options/region tap/filter/select/focus/
  contributors/workouts/8 trend columns, pin→Pinned card→unpin persistence/
  focus/announcement and no duplicate card metadata, compare-sheet trigger
  height/options/live repaint/activation adherence/custom invalid+valid/close
  focus return/320–412 fit, and exercise-detail readout session action, absent
  redundant jump, unclipped 2×2 summary and zero horizontal overflow at
  320/390/412 and 200% text. `scripts/records-browser-check.mjs` asserts
  featured achievement/gain pill/collapsed method plus rendered historical
  navigation between the active Home dumbbells record and archived Commercial
  gym records through the table, Progress record card and PR feed (correct
  evidence bucket, archived `Record context` line, full bucket when the record
  is outside the active range, active setup unchanged, and legacy table/feed
  rows carrying exact setup/cohort payloads); `scripts/
  measures-browser-check.mjs` asserts five range chips in the explorer and
  Side-by-side → Split photo comparison/range/mode restoration;
  `scripts/all-lifts-browser-check.mjs` asserts the new exercise range list and
  Performance read weekly trend.
- **Typecheck, unit suite and static gates:** `npm run typecheck` passed.
  `npm test` passed the full Node suite (**3,951 tests, 3,951 pass, 0 fail** on the reviewed tree).
  `npm run build-id:gen` / `npm run precache:gen` report the tree up to date at
  internal build `bef33ba6394bd` / cache `openhybrid-v122-hcaa439e7840f`
  (version `0.20.0`, all version mirrors synced via `npm run version:check`).
  `npm run verify` passed typecheck, version mirrors, build-id/precache checks,
  workflow/theme/light-override guards, the complete Node suite and smoke. Full
  local `npm run preflight` passed **75/75 required browser checks in
  795.8 s** (concurrency 3, one timeout retry passed on retry). Earlier preflight/CI rounds
  caught and fixed sub-44px SVG muscle polygons (now pointer regions plus the
  44px native 19-muscle selector: 2,064 controls with 1 documented geometric
  floor), removed-module doc-link wording, narrow Linux-font Endurance band
  wrapping, and a 320px long keyboard-hint overflow (now wrapping instead of
  `nowrap`). Exact-head CI on `41e73573` passed: Required verification
  [50385532091](https://github.com/mjb96/openHybrid/actions/runs/50385532091)
  (Web static verification, Browser checks 1/3–3/3, Android verification,
  required aggregate) and Security scanning
  [50385531992](https://github.com/mjb96/openHybrid/actions/runs/50385531992)
  (CodeQL); post-merge Security scanning
  [50396213834](https://github.com/mjb96/openHybrid/actions/runs/50396213834)
  and Cloudflare Workers production build
  [d01e599d](https://dash.cloudflare.com/9b587b2823b7d00089cccb50fb8a7809/workers/services/view/openhybrid/production/builds/d01e599d-f7dd-4d70-a059-ba732daa12b6)
  passed.
- **Android build:** local Gradle `testDebugUnitTest lintDebug assembleDebug`
  completed `BUILD SUCCESSFUL` with Temurin JDK 17, cached Gradle 9.1.0 and
  Android SDK 36; merged debug manifest `versionName="0.20.0"` and bundled
  assets carry `APP_VERSION="0.20.0"` and build id `bef33ba6394bd`.
  Physical Android acceptance remains **NOT RUN** (human/device gate); the
  exact-head GitHub Android verification job and production browser smoke passed.
- **Rendered evidence and geometry:** `scripts/progress-v2-capture.mjs`
  produced the final after gallery from the deterministic synthetic athlete on
  the pinned clock (no real athlete data), including the real exported
  Progress and exercise share-card PNGs (390 dark, 1080×1350) which were opened
  and inspected. Seven modes were captured and inspected across hub overview,
  7D, custom range, pinned exercises, record book, training map,
  compare-periods sheet (top + scrolled detail), records sheet, exercise
  analytics/chart and year heatmap: `390-light`, `390-dark`, `320-light`,
  `412-light`, `412-dark`, `390-light-200`, `320-dark-200`; photo Side-by-side
  → Split view was captured at `390-light`, `390-dark` and `320-dark-200`.
  Across all seven hub modes `geometry.json` reports zero document overflow, zero undersized hub buttons, five range chips (30D default), four hero summary cells, five record cards (one featured + four supporting), one pinned card, 19 unique addressable anatomy keys, chart data rows matching the bucket plan (5 for 30D, 7 for 7D), custom panel inside the viewport, compare sheet 12 metric rows with `tableFits: true`, hero height 621/633/636 px at 390 Light+dark/320 Light/412 Light+dark and 982/1215 px at 200% text, and zero exercise/photo overflow, zero
  page errors, 7D seven weekday labels `Tue–Mon` with `Last 7 days · Momentum`,
  year view 53 annual strip weeks/4 quarter tabs/3 visible of 12 months, and
  photo split 2 images/2 modes/Split active at `72%`/44px range. Inspector
  review of `hub-7d`, `exercise-chart`, `hub-map` (Light/dark/200%), and the
  exported cards confirmed the chart readout no longer overlays the plot, the
  exercise summary stays on one line, inactive dark muscles read clearly, and
  exported values match the models.
- **Performance/cost:** no new dependency or network call; chart geometry/
  interaction is dependency-free SVG + DOM listeners with no resize observer or
  overlay positioning and a single bound controller per rendered chart. Existing
  performance and offline PWA checks are part of `npm run preflight`.

## 8. Phase 7 — delivery slices

All four design slices are delivered in PR #541 and merged to `main` so the
Progress experience is coherent; only the owner-scoped external portability
slice remains deferred.

| Slice | Status | Scope |
| --- | --- | --- |
| 1. Momentum overview, record book, training map, exercise analytics, metric/range preference, conversion/focus fixes | **Delivered (merged)** | Refined landing, interactive chart, 7D/custom ranges, original anatomy map, redesigned records/exercise analytics, persisted metric/range, lb conversion, focus restoration |
| 2. Muscle analytics depth | **Delivered (merged)** | Direct/assisting credits/filter, per-muscle selection, direct/assist split, prior-period comparison, 8-week trend, contributor exercise and exact workout drilldowns |
| 3. Favourite exercises and custom dashboard picks | **Delivered (merged)** | Pin/unpin from exercise analytics using existing favourites; Pinned exercises cards on Progress with canonical trend/latest/change and drilldown |
| 4. Programme block comparisons, photo comparison, consistency/share refinements | **Delivered (merged)** | Compare periods sheet with equal/unequal normalisation, activation adherence, matched strength, muscle shares, PRs; Side-by-side/Split photo viewer; annual strip + quarter tabs year heatmap; exercise share chart canvas |
| 5. Strength-metric portability & external import richness | **Deferred** | Owner-scoped portability work; no external service/account is introduced here |

**Residual limitations:** physical Android/device verification not run; muscle
credit weights remain heuristic estimates and are labelled so; e1RM is an
estimate with eligibility limits; the Momentum chart is strength-focused (runs
remain in the period summary, Endurance band and compare sheet); programme
adherence is the current schedule projected over activation dates and is only
shown when resolvable; custom-range daily buckets are bounded by the overview
bucket plan; estimated-1RM PR events use the shared e1rm index while direct
records remain in exercise analytics; the custom date panel uses native date
inputs on mobile; external import richness remains deferred.

## 9. Acceptance criteria matrix

| AC | Criterion | Status | Evidence |
| --- | --- | --- | --- |
| AC1 | Momentum landing visibly refined with premium hierarchy, one summary, honest equal-period comparison, 7D first and 30D default | DONE | Before/after gallery; `progress_overview` + `progress_analytics_2` tests; hub browser check; capture geometry |
| AC2 | Overview chart responds to Volume/Sets/Sessions, persists preference, announces and retains focus; interactive scrub/keyboard/fullscreen/data table/navigation work with an unobstructed compact readout below the plot, touch-only keyboard hint hiding and no redundant direction arrows, respecting reduced motion/no scroll hijack | DONE | Unit geometry/interaction tests (readout outside plot, pointer/keyboard); hub browser chart assertions (keyboard, drag, Escape, focus, static readout below plot, split hints); CSS `touch-action: pan-y` + coarse-pointer hint hide + reduced-motion; captures |
| AC3 | 7D range uses rolling 7 calendar days incl today, previous 7 days, daily weekday buckets, rest/missing days, propagates across consumers, survives reload | DONE | `progress_analytics_2` DST/bucket/propagation tests; hub browser 7D assertions + persisted reload block; `hub-7d-390-light/dark.png` |
| AC4 | Custom date range uses discreet calendar control, validates inclusive local dates, compares equal previous window, persists and restores focus | DONE | Unit validation/persistence/import-merge tests; hub browser custom block; `hub-custom-390-*`; geometry panel bounds |
| AC5 | Record book gives engaging recent PR/all-time experience with featured achievement, supporting records, improvement indicators, contextual method, estimated vs direct labels and unit conversion | DONE | `recordsHTML` tests; `records-browser-check`; `hub-records-*`, `records-sheet-*` captures |
| AC6 | Exercise analytics is chart-led with prominent current/change, metric switch, PR markers, previous comparison, compact readout/fullscreen, direct workout access without redundant jump, coaching performance read, unclipped 2×2 summary (102.5kg × 5), setup context, pin and share | DONE | `progress_analytics_2`, `progress_comparability`, `exercise_detail*`, `exercise_range_handoff` tests; `all-lifts` + hub browser checks (readout action, no jump, summary unclipped); `exercise-*` captures + exported card PNG |
| AC7 | Refined original anatomical artwork: natural silhouette/proportions and contours, readable dark inactive muscles, accent selected highlight, addressable 19 muscle keys, front/back, filters, direct/assist split, 8-week trend, exercise/workout drilldowns, accessible alternatives, Light/dark, decorative mode | DONE | `anatomy.js`/`body-heatmap.js`/`muscles.js` tests; hub browser map assertions; `NOTICE.md`; refined map captures |
| AC8 | Muscle-volume depth provides direct/assisting filter/detail, period comparison, weekly trend and contributor/workout drilldowns without universal optimal-volume or red-green claims | DONE | `progress_analytics_2` credits/contributors/history tests; hub browser map assertions; method/legend copy |
| AC9 | Favourite pin flow uses existing store, shows Pinned exercises with trend/latest/change and no duplicate metadata, opens the same drilldown and unpins with focus/announcement | DONE | Unit pin tests; hub browser pin→Progress→unpin and no-duplicate-meta assertions; `hub-pinned-*` captures |
| AC10 | Compare periods sheet compares blocks with normalisation for unequal durations, strength only within same exercise + setup bucket + calculation convention (mixed excluded/counted; archived/unrecognised labels; legacy separate), muscle shares, complete-index PRs, current-schedule adherence, validation and focus return | DONE | `progress_analytics_2` + `progress_comparability` equal/unequal/adherence/setup/convention/mixed/zero tests; hub browser compare-sheet block; `compare-sheet-*` captures |
| AC11 | Consistency/year heatmap presents annual strip + active weeks/longest streak + quarter tabs while keeping all 12 months/day buttons and respecting rest days | DONE | `progress_analytics_2` + `year_heatmap*` tests; existing year-review browser blocks; geometry 53 weeks/4 tabs/3 visible months; `year-heatmap-*` captures |
| AC12 | Photo comparison supports Side-by-side and Split view with accessible reveal control and local-first photo ownership | DONE | `measures-browser-check` split assertions; `photo-split-*` captures and geometry; existing photo browser check |
| AC13 | Share Studio includes improved Progress card and exercise progress chart card without new theme colours; exported PNGs match display models/units and include setup context | DONE | `progress_analytics_2` share paint test; `progress_comparability` lbs volume single-conversion/setup test; `progress_share_card`/`progress_share_rows` suites; hub browser Share chart control assertion; inspected `after/export-*.png` |
| AC14 | Unit/shape/model integrity (kg/lbs, warm-ups, shapes, legacy dates, boundaries, sparse histories) | DONE | `progress_analytics_2` + `progress_overview` mixed fixtures; existing analytics/data suites; records-sheet lb conversion fix |
| AC15 | Accessibility, mobile geometry and themes: 320/390/412, Light/Studio dark, 200% text, 44px, focus/Back, no horizontal overflow, reduced motion | DONE | Hub/records/measures/all-lifts browser checks; capture geometry zero overflow/undersized buttons at all seven modes; inspected captures |
| AC16 | Regression and delivery gates: typecheck, unit suite, `verify`, full `preflight`, Android build, regenerated build-id/precache, docs/handoff/gallery updated, exact-head PR CI green | DONE — merged and production-verified; physical Android NOT RUN | `npm test` 3,951/3,951; `npm run verify`; `npm run preflight` 75/75 in 795.8 s; Android `BUILD SUCCESSFUL`; build `bef33ba6394bd`; exact-head Required verification 50385532091 and Security scanning 50385531992 passed; merged as `e9a1a5a9`; production 450/450 staged files, cache `openhybrid-v122-hcaa439e7840f`, worker/offline smoke; `HANDOFF.md` |
| AC17 | Release-blocker equipment setup comparability: only genuinely comparable strength evidence (canonical exercise + exact setup bucket + convention, ≥2 sessions per period, mixed/malformed fail closed, legacy separate, archived/restored labels, insufficient/substitutions excluded) and setup context on pinned/PR/record/exercise/Main-exercise/share surfaces | DONE | New 11-test `tests/progress_comparability.test.js`; `progress_analytics_2` chart CSS test; refreshed `progress-hub-browser-check`; `js/analytics/comparability.js` shared adapter |
| AC18 | Independent source-review final correctness corrections: record book convention-isolated rows/bests/PR counts with legacy compatibility; historical navigation retains exact setup+convention including archived setups with no active-preference mutation; activation comparison adherence has no 370-day cap and activation membership is consistent across slots/adherence/PRs including legacy weeks, overlapping dates and >1-year runs; PR description build identifiers current | DONE | New 7-test `tests/progress_final_pass.test.js`; extended `scripts/records-browser-check.mjs` rendered Home ↔ archived Commercial gym navigation (table, Progress card, PR feed, out-of-range full bucket, localStorage active setup unchanged); `docs/ENGINEERING_CONTRACTS.md`; PR #541 body refreshed with final build/cache |
