# openHybrid — UI/UX and feature review

## Status

| Slice | Scope | Status | PR |
| --- | --- | --- | --- |
| 1 | Settings clipping + text-fit guard (review #2, F4) | DONE | #443 |
| 2 | Copy/format quick wins | DONE | #444 |
| 3 | Rest timer vs toast (review #1) | DONE | #445 |
| 4 | Home safety card + Today card (review #3) | DONE | #446 |
| 5 | One definition of "done this week" (review #4, F5) | DONE | #447 |
| 6 | History hierarchy + hybrid titles (review #5, B4) | DONE | #448 |
| 7 | Cockpit noise (review #9, P5) | DONE | #449 |
| 8 | One visual language (review #10 + remaining quick wins) | DONE | #450 |
| 9 | Honest analytics + light body map (review #7, #8) | DONE | #451 |
| 10 | Type scale floor (review #6) | DONE | #452 |
| 11 | Logging speed (P2) | DONE | #453 |
| 12 | Plate math in the weight field (P4) | DONE | #454 |
| 13 | Cockpit set table at 320 + 200% text (Slice 12 discovered) | DONE | #455 |

---

**Date:** 30 Nov 2026 · **Build:** `7c1d6a8` · **Viewport:** 390×844 (reference), 320×844, deviceScaleFactor 2 · **Themes:** Midnight/dark, Light, Ember/dark · **Method:** real Chromium, seeded athlete (9-week hybrid plan, ~7 sessions, 6 weigh-ins, 2 tape entries, routines), pinned clock, external hosts blocked. Geometry measured in the live DOM; no unit test or browser check was modified. Screenshots were captured to a temporary directory and are not committed.

---

## 1. Top 10 display/UX problems, ranked by impact

### 1. The rest timer — the most important in-session element — can be covered by a "Baseline set" toast that shouldn't exist

- **Screen:** active cockpit, after the first tick.
- **Evidence:** `04d-rest-timer.png`. The green `#sysToast` pill sits on top of `#cockpitTimerBar` and covers the countdown/Skip row; measured boxes: timer bar 674–744 px, toast 719–756 px. The toast is fired for a *first-ever* set in `js/workout.js:1157` (`showToast('Baseline set — …')`) and styled at `css/styles.css:689-711` (`position:fixed; bottom:calc(108px + var(--safe-bottom)); text-transform:uppercase; font-weight:800`). The same non-event is also stated twice in the card (see #9).
- **Why it matters:** the rest countdown is the one number a lifter looks at between sets. Hiding it behind a congratulation for a set that isn't a record is worse than no feedback. It also trains people to ignore the toast, so a real error (quota, import) becomes invisible.
- **Fix:** remove the baseline toast entirely — the row already says "baseline" and the tick is its own feedback. If a toast must stay, place the toast zone **above** the rest bar (or give the bar a higher `z-index`), cap it to one line at 390, and add a geometry assertion that the two rects never intersect.

### 2. Settings is visually broken at 390 — the flagship H1 surface

- **Screens:** `13a-settings-workout`, `13e-settings-units`, `13c-settings-schedule`, `13g-settings-look`, `13j-settings-data`, `18-settings-look-320`.
- **Evidence:**
  - Labels are clamped to **89 px** wide and one line whenever the row has a segmented control: "Previous values" → **"Previous…"**, "Measurement unit" → **"Measurem…"**, "Week starts on" → **"Week start…"**, "Training days per week" → **"Training da…"**, "Default fasting goal" → **"Default fas…"**. Root cause: `.s-row__label { -webkit-line-clamp: 2 }` plus `.s-row:has(.s-segmented) .s-row__label { -webkit-line-clamp: 1 }` and a `minmax(72px, 0.8fr)` label column in `css/settings.css:124-146, 433-441`.
  - Values are `max-width:40vw; white-space:nowrap; text-overflow:ellipsis` (`css/settings.css:137-146`). On Data & backup five rows lose their meaning: "No manual backup yet —…", "Everything, including ro…", "Compact, no personal d…", "OpenGym · Strong · Hevy…".
  - `.s-segmented { flex-wrap: wrap }` (`css/settings.css:236`) makes Palette, Motion and Text size rows **112 px tall with a 92 px control** at 390; at 320 "Ember" wraps to a third line.
  - At 320 the back label collides with the page title: **"← Setting** + **Look & Home"** overlap, because `.s-page__header` is a centred `1fr auto 1fr` grid and the back button overflows column 1 (`css/settings.css:13-49`).
  - The component check can't see any of this: its fixture only uses a **2-option** segment (`scripts/settings-components-browser-check.mjs:53-60`) and it asserts document overflow and ≥64 px rows (`:102-103`), never `label.scrollWidth > clientWidth` or "the control fits on one line". Text clipping is not page overflow, so three widths pass.
- **Why it matters:** Settings/Profile is the owner's #1 priority and the trust surface for units, backup and destructive actions. "Measurem…" and "No manual backup yet —…" are not Apple-like; they are visibly unfinished.
- **Fix:** below ~430 px, a control row is two lines: label (up to 2 lines, no clamp, no ellipsis) then the control full-width. Never let a 3–4-option segment share a line with its label. For text rows, summaries may wrap to two lines. At ≤380 px the back control becomes a 44 px chevron only. Extend the check with a 4-option fixture, a label/value clip assertion and a 200%-text pass on the real pages.

### 3. Home spends 41% of the first screen on a safety card, then truncates today's session

- **Screen:** `01-home-dark.png`, `15-light-home.png`, `16-ember-home.png`.
- **Evidence:** `#homeOvertrainingCard` (`index.html:430-441`) is **342 px tall at y=105** on an 844 px viewport. The week strip only starts at 459 px and the Today card at 603 px, with the bottom nav at 754 px. Inside Today, the CTA takes ~138 px of a 356 px card and both meta lines truncate: "Monday · Hybrid Session · …" and "Bench Press 4×5 · Standin…" even though the card is 150 px tall with room below.
- **Why it matters:** Home is defined as the decision surface; on a bad-load day the decision is pushed under the nav. The card also repeats the same disclaimer twice and presents "I understand" (filled grey) and "Apply deload week" (filled red) as near-equal primary buttons.
- **Fix:** collapse the alert to a **one-row banner** ("Overtraining risk · back off today ›") with the signals, explanation, disclaimer and both actions inside the expansion. Keep exactly one filled action (deload); make dismiss quiet. Then make the Today card stack its CTA beneath the text below 430 px so the meta is never clipped. Acceptance: Today (title, target, last time, size, one action) fully visible on the first 844 px whenever a warning is present.

### 4. "Done this week" is three different numbers on three screens

- **Screens:** `01-home-dark` ("1 / 6 done"), `07-plans-dark` ("0 of 6 sessions done this week"), `05-progress-dark` ("1 of 1 planned days").
- **Evidence:** three different definitions, all labelled "done":
  - Home counts **any activity slot on a planned date** (`js/home/week-strip.js:47-66`, `done = slots.length > 0`), so a walk on a planned lifting day counts.
  - Plans counts **finished sessions** (`js/programs/active-plan-banner.js:84-94`, `status === 'complete'`).
  - Pulse counts **planned days elapsed** (`js/analytics/pulse.js:200-218`).

  A session with sets ticked but Finish never pressed is 1/6 on Home, 0/6 on Plans, 1/1 on Pulse. The Pulse copy is also ungrammatical for a single day: "1 of 1 planned **days**" (`js/analytics/views/view-pulse.js:125-126`).
- **Why it matters:** this is the clearest breach of "one owner per metric". An athlete comparing two tabs concludes the app can't count.
- **Fix:** publish one vocabulary and one rule: **"logged 1 of 6 sessions"** (any work) and **"finished 0 of 6"** (Finish pressed), each label naming its basis; Pulse keeps "1 of 1 planned days elapsed" but the label says *days elapsed*. Count a planned strength day as logged only when strength work exists, or label it "activity logged". Add one fixture test that renders Home, Plans, Pulse and History from the same state and asserts the numbers agree where they should.

### 5. History review is hierarchy-inverted and its numbers are unlabelled

- **Screens:** `09c-history-detail`, `19-history-detail-top`, `20-history-list-top`, `08-history-dark`.
- **Evidence:**
  - The first and loudest control on opening a finished session is a full-width filled **"🔁 REPEAT THIS WORKOUT"** (`js/activities.js:418` + `.btn-action-block`), before the date and the summary.
  - The header back control is `--text-lg`, 800 weight, uppercase, pill-shaped (`css/styles.css:1586-1604`), so "← HISTORY" is a primary-looking button; the title then runs under the `•••` menu with no reserved space (`js/activities.js:331-332,401`).
  - The list prints an unlabelled metric column: "**1 sets / 525 kg / 58**". The duration is the raw `gymStats.time` with no unit, and the singular is not handled (`js/activities/model.js:139-145`). The detail repeats an unqualified "DURATION 58".
  - The body map in the detail is ~326 px tall (39% of the viewport) and pushes LIFTS below the fold, for a one-set session.
- **Why it matters:** reviewing a session is a core daily loop and the place where analytics earns trust. Right now the app's first suggestion is to redo the workout rather than read it, and the numbers need decoding.
- **Fix:** title → date → one-line summary → the two tabs → quiet action row (`Repeat`, `Share`, `Edit`) or move all three into `•••`. Back becomes a chevron. Render "**1 set · 525 kg · 58 min**" with labels and correct plurals. Collapse the body map on History (keep it full-size in the finish recap) or place it after LIFTS.

### 6. The type scale bottoms out at 9.6–12.2 px

- **Screens:** every one — most visible on `01-home-dark`, `05-progress-dark`, `09-history-dark`, `13a-settings-workout`.
- **Evidence (measured computed styles at 390):** greeting 10.56 px, phase chip 9.92 px, card eyebrow 9.76 px, Today meta 11.2 px, Progress band eyebrow 9.92 px, range chip 10.88 px, Settings row label 13.76 px, Settings value 12.16 px. There are **853 `font-size` declarations at ≤12.5 px across `css/*.css`**; the most common values are 11.5, 10.9, 11.2, 9.9 and 9.6 px. Owners: `css/styles.css:2007` (`.home-greeting`), `css/progress.css:40` (`.pg-band__eyebrow`), `css/progress.css:557` (`.pg-range__chip`), `css/settings.css:124-146`.
- **Why it matters:** contrast passes (the tokens are measured), but 10 px uppercase with 0.1 em tracking is hard to read on a phone at arm's length or in a gym. It makes the UI feel denser and cheaper than Hevy/Strong, which use ~13 px secondary and 17 px body.
- **Fix:** a 12 px floor for text a user must read (badges may stay 10 px), 13 px for setting values and list meta, 16 px body. Reduce uppercase tracking on small labels. Re-run the 200% text check against the real pages, not the component probe.

### 7. Analytics speaks in internal metric names and states estimates as facts

- **Screens:** `07e-progress-readiness` ("FORM (TSB) −96", "LOAD RATIO (ACWR) 2.11", "Limited signal" twice), `07b-progress-muscles-detail` ("30.7 credited sets", "4.0 credits"), `07c-progress-exercise-detail` ("3.4t"), `07d-progress-running-detail` ("VDOT · RUNNING FITNESS 39" with no "(est.)"), `06b-progress-dark-scroll2` ("89.2 % strength", "BY SESSION LOAD").
- **Evidence:** `js/analytics/running-detail.js:100` declares VDOT an estimate in its metadata, but `js/analytics/views/view-running.js:86-94` prints the number with no qualifier; Home *does* add "(est.)" (`js/home/hybrid-dashboard.js:250`), so the same number is honest on one screen and not on another. The Recovery hero repeats "Limited signal" as a 28 px headline directly under the ring that already says it.
- **Why it matters:** the roadmap's own principle is "estimates labelled" and "natural language, not analytics jargon". A lifter cannot act on "ACWR 2.11" or "30.7 credited sets", and an unlabelled VDOT is a false claim.
- **Fix:** one formatter that always adds "(est.)" for derived scores; plain-language labels ("Training stress balance", "Recent load ratio") with the abbreviation as a sub-label; replace "30.7 credited sets" with "31 sets (weighted)" or keep the decimal but explain it in the info disclosure; show "9.3 t (9,300 kg)" or use kg; delete the duplicate "Limited signal" headline.

### 8. The light-mode body map is effectively invisible

- **Screen:** `15c-light-progress.png`.
- **Evidence:** the silhouette is `--heat-0: #dbe4ef` (`css/tokens.css:176-177`) on a white card, and every heat class gets `stroke: #fff` in light mode (`css/styles.css:2850-2855`). The result is a pale blue body on white with white seams; only the orange highlights read. In `07b` (dark) the same map is legible.
- **Why it matters:** the body map is the app's most distinctive analytics element and the one Light users cannot read. Contrast auditing only walks text, so it never sees this.
- **Fix:** a light heat ramp with a base at ≥1.5:1 against the card and a neutral dark stroke (e.g. `#cbd5e1` base, `#334155` 1 px), then add the map to the pixel audit as an image-chart case. Keep the dark ramp unchanged.

### 9. The cockpit is a stack of notices, with a clipped day selector and a repeated sentence

- **Screens:** `04-cockpit-dark`, `04b-cockpit-active`, `16c-ember-cockpit`.
- **Evidence:**
  - `#cockpitDaySelectorBar` is `overflow-x:auto` with the scrollbar hidden and no fade (`css/styles.css:809-817`), so at 390 the left chip reads "**d (Lower Body)**" and the right "**Fri (Hypertrop…**". The strips look broken, not scrollable.
  - The card prints the same sentence twice: "First time logging this — today sets your baseline." as the why line (`js/templates.js:192-194`, `js/workout/target-why.js:24`) and again as the history line (`js/templates.js:202` from `js/workout.js:418`). The dedupe only compares `targetWhy` with `diagnostic.message`, not with `historicalLineText`.
  - Header order: back, title, gear (own row), Quick start (own row), two blue notice cards, day strip, Start. Two right-aligned controls in different rows read as accidental.
  - "SS+" is unexplained jargon; "LOG" is a status label that looks like a button.
- **Why it matters:** this is where a lifter spends 45 minutes. Noise here costs attention on every set, and a clipped day strip hides the session you meant to open.
- **Fix:** suppress the history line when it equals the why line (and vice versa). Add a left/right fade (CSS mask) to the day strip. Put Quick start beside the gear in one header row. Merge the two notices into one line. Rename "SS+" to "Superset" (icon + accessible name), and make LOG a plain status or a real button.

### 10. Two visual languages: emoji vs SVG icons, green vs cyan switches, a gear that means Units

- **Screens:** `20-history-list-top` (emoji medals/runner), `01-home-dark` (🩺/🏋️/📅 quick actions), `21-plan-detail` (🏋️/⚡/💤/🔥 inline), `ob-3-goal` (🏋️/🏃/🏆), `17-home-customize` (green switches) vs `13a-settings-workout` (cyan switches), `05-progress-dark` (gear opens Units).
- **Evidence:** `js/activities.js:61` returns 🏃/🏋️; `index.html:427,538-547` uses ⏱️/🩺/🏋️/📅; `index.html:1314-1351` uses emoji in onboarding. `customize-sheet.js:82-99` renders `.settings-switch` (green when checked, `css/styles.css:4070`) while Settings pages render `.s-switch` (cyan, `css/settings.css:222`) — two implementations of one control. The Progress header gear is a shortcut to **Units settings** (`js/analytics/views/view-progress-hub.js:191-192`), not Settings.
- **Why it matters:** emoji are rendered by the OS (different on Android), sit at a different optical weight to the line icons, and change between releases. Two switch colours for the same state make "on" ambiguous. A gear that doesn't open Settings breaks the one convention the app taught on Home.
- **Fix:** use the existing `icon()` set everywhere (history, dumbbell, run, heart, calendar, clock, sparkle); one switch component, alias the other class to it; replace the Progress gear with the standard settings destination or remove it (Units is already linked from Settings and Body).

---

## Smaller defects (still specific, each one line)

| Issue | Evidence | Fix |
|---|---|---|
| Home strength delta prints `+5.833333333343 kg` | `js/home/hybrid-dashboard.js:222` | `formatWeight(deltaKg, unit, { decimals: 1 })` |
| Measures headline has no unit (`82.0`) and the chart axis none | `11-measures`; `js/analytics/views/view-measures.js:144` | `${value} ${model.measurementUnit}` and axis unit |
| Block Review heading printed twice | `07g`; `js/analytics/views/view-block-review.js:60,91` | Remove the outer `<h2>` or the inner eyebrow |
| VDOT not labelled as an estimate | `07d`; `js/analytics/views/view-running.js:86-94` | Always `(est.)` for derived VDOT |
| "1 of 1 planned days" | `05`; `js/analytics/views/view-pulse.js:126` | `planned day${n === 1 ? '' : 's'}` |
| "1 sets" in History | `20`; `js/activities/model.js:140` | Pluralise |
| "58" duration with no unit | `20`, `19`; `js/activities/model.js:144` | `${duration} min` |
| "WEDNESDAY" collides with the workout title | `03b-workout-picker`; `css/styles.css:2880-2893` (64 px day column, no overflow) | 76 px column or 3-letter labels |
| Dead "Not available yet" rows (Changelog, Feedback, Strava) | `13k-settings-about`, `13i-settings-integrations` | Omit until live, or use a disabled row with a reason (the component supports it) |
| Health Connect data toggles are live while "Not connected" | `13i` | Disable with "Connect first" reason |
| "10000 steps" | `13i` | `toLocaleString()` → 10,000 |
| Reminder permission warning is grey body text | `13d-settings-reminders` | A warning row with an "Allow notifications" action |
| Every settings reset is styled as destructive red | `13b/13c/13h` | Secondary style + Undo; red only for delete-all |
| Onboarding has no step progress | `ob-2-name` | "Step 2 of 6" or a progress rail |
| The "Watches" page only restates the FIT import | `22-settings-watches` | Add the import action there or remove the page |
| Empty endurance card leads with "—" then an aerobic estimate | `02-home-dark-scroll` | Show the estimate with "No runs this week" as context, not a blank value |
| Add-to-superset and set-type are jargon/sheet-only | `04b`, `04c` | See parity P3/P5 |

---

## 2. Feature suggestions

Effort: **S** ≈ one small PR, **M** ≈ 2–3 PRs, **L** ≈ multi-sprint/risky. Every proposal below is offline, no-build, local-only and WebView-safe unless stated.

### Track A — Parity (what lifters expect that is missing)

The baseline is already strong: supersets/circuits + group rest, warm-up ramp, drop sets, AMRAP, RIR, per-side reps, plate math, e1RM, PR kinds, routines/folders, program builder, plan files, History editing, repeat, bodyweight/measurements/photos, CSV/FIT import, JSON export. Do not re-add those.

| # | Feature | What it is | Why it matters | Screens touched | Effort | Constraints / conflicts |
|---|---|---|---|---|---|---|
| P1 | **Exercise demo + instructions in the logger** | Expandable still/instructions inside the cockpit card, tap the exercise name to open the existing detail modal | 142 core lifts already have Free Exercise DB stills (`js/exercises/media.js`), but they are only reachable from the picker/builder; at the bar you can't check form. Hevy/Strong show this inline | `js/templates.js` exercise header, `js/exercises/detail.js`, `js/workout.js` | M | All local assets, already precached; lazy-load images; no network. Watch the 200%-text layout |
| P2 | **Auto-advance set entry** | Ticking a set focuses the next unticked weight field; a "next set" action on the numpad; remembers the last field | Typing 4–8 characters per set is the real time cost, not taps. This is the core of Hevy's speed | `js/workout.js` tick handler, `js/workout/set-entry.js` | S | No new state; never skip a typed-but-unticked row; must work with the on-screen keyboard (`lg2-keyboard-browser-check`) |
| P3 | **Inline set type / effort** | Long-press or a small chip on the set number for Working/Warm-up/Drop/AMRAP and RIR; the sheet stays as the accessible path | Changing a set to warm-up/drop currently needs the 4-section sheet. Lifters do this mid-set | `js/templates.js` row, `js/workout/set-sheet.js`, `set-mutations.js` | M | 5-column row is at its width limit at 320 — do not add a sixth column; keep a non-gesture path (roadmap §4.7) |
| P4 | **Plate math in the weight field** | Typing a target total shows the per-side build inline; the existing sheet stays | The sheet and optional hint line exist, but the common action (I want 100 total) is not at the field | `js/workout/plates.js`, `plate-hint-dom.js` | S | Only when the active profile has a plate setup; never invent plates (already guaranteed by `plateHint`) |
| P5 | **Name the superset control** | "Superset" / circuit icon instead of "SS+", with the group letter visible | "SS+" is unexplained; the feature is invisible to a new lifter | `js/templates.js:177-183` | S | Pure copy/icon; keep the accessible name (`Circuit A, 3 exercises`) |
| P6 | **%1RM reference in the exercise drilldown** | A small table (100/90/85/80/75/70% of the all-time best e1RM) | Lifters pick loads by percentage; e1RM exists but there is no reference | `js/analytics/views/view-strength-entity.js` + `exercise-detail.js` | S | Label as estimate; no new storage; unit comes from state (guard tests forbid hardcoded kg) |
| P7 | **"Save as routine" on the finish recap** | One action after Finish, reusing `buildRoutineFromSession` | History already has it; the moment you'd want it is the recap | `js/session-recap.js` | S | Same model as History; no second routine builder |
| P8 | **Exercise library destination** | Roadmap EX1/EX3 | **Already owned by the roadmap** — do not re-plan. The blocker is the CodeQL baseline decision in the session log, not design | — | — | — |

### Track B — Hybrid (strength + running interplay nobody does well)

The roadmap queues H7 HY1–HY5 (interference scheduling, load-change signal, goal mode, replanning, hybrid review). These are **new** and complementary; all are deferred with H6/H7 except B4, which is a presentation fix and should ship now.

| # | Feature | What it is | Why it matters | Screens touched | Effort | Constraints / conflicts |
|---|---|---|---|---|---|---|
| B1 | **Session order, recorded and compared** | Stamp whether the run came before or after the lift on a double day; report average pace/HR/RPE for each order | "Does lifting first ruin my run?" is the defining hybrid question. Nobody measures it with the athlete's own data | cockpit run card, `js/workout/run-logging.js`, Endurance detail | M | Additive field on the run session; needs ~6 double days before saying anything; describe as association, never causation |
| B2 | **Strength under run volume** | Correlate weekly run km with per-lift e1RM change; show "in weeks above 30 km your squat gained X vs Y below 15 km" | Answers "is running eating my squat?" from existing `collectRunningHistory` + weekly e1RM. This is the hybrid insight a lifter cannot get anywhere else | Progress Main exercises detail, Endurance detail | M | Needs ≥8 weeks and ≥2 run-volume bands; render "not enough data" rather than a spurious line; no injury claims |
| B3 | **Run-load-aware progression** | When recent endurance load is high, a strength stall is expected: hold the load instead of suggesting a deload; say why | The engine currently judges a stall without knowing the athlete ran 40 km that week, so it can deload a lifter who is simply in a hybrid block | `js/engine.js` (`computeDiagnosticForLift`/`suggestProgression`), `js/programs/*model.js` | M–L | Read-time modifier only; RPE/fatigue/cut/stall precedence must stay; needs a full test matrix and a visible "because" line |
| B4 | **A mixed day is two activities, and the title says what happened** | A program day can prescribe a lift + an optional run; History lists the strength and the run separately; a strength-only record is never titled "Push A + Easy Run" | `20-history-list-top` shows two strength sessions titled "Push A + Easy Run" with no run. The title claims work that didn't happen — a hybrid-specific honesty bug | History list/detail, Home rail, Today card, recap | M | Runs already live in `runSessions`; mostly presentation + one rule, no migration. Ship independently of H6 |
| B5 | **Brick-day card** | One dated card for a lift + run done back-to-back, with both loads and the combined time | Hybrid athletes deliberately stack them; today they are two unrelated rows | Home day recap, History detail, Share card | M | Depends on B1/B4; keep the share card from the same model |

### Track C — Foundation (reliability, performance, accessibility, data safety)

| # | Feature | What it is | Why it matters | Screens touched | Effort | Constraints / conflicts |
|---|---|---|---|---|---|---|
| F1 | **Merge import** | Import a JSON and merge instead of replace: preview counts, per-conflict Keep newest / Keep both, union bodyweight/routines/settings, never merge archived weeks by numeric key without `activationId` | With no cloud, phone + tablet is the normal local-first failure; today `commitImportedState` replaces (`js/state.js:99`, `js/settings.js:2029`). This is the biggest data-safety gap | Data & backup | L | Must take a full backup first, dry-run by default, no network, and a restore test; `__proto__` guards stay |
| F2 | **Scheduled folder backup** | Remember a directory handle (File System Access is already used for saves) and write a dated JSON daily/after a session, keeping N copies | The 14-day nudge is the only durable browser copy; a missed nudge = no backup | Data & backup, Home nudge | M | Chromium-only (progressive enhancement); Android keeps its bridge; silent fallback |
| F3 | **Global search** | One search over exercises, settings, plans, routines and past sessions | 5,712 exercises, 100 destinations, years of sessions; Settings already proves the pattern | Home header / a sheet | M | Build the index lazily; no server; reuse `settings` search ranking |
| F4 | **Text-clip + control-fit guard** | Assert `scrollWidth <= clientWidth` for row labels/values, render 3–4 option segments, run the real pages at 200% text | This is the check that would have caught problem #2; today the suite passes while "Measurem…" ships | `scripts/settings-components-browser-check.mjs`, new page-level check | S | Highest leverage of the foundation items; no product change |
| F5 | **Cross-surface consistency fixture** | One state rendered into Home/Plans/Pulse/History, asserting the same counts and labels | Problem #4 exists because each surface is tested alone | test harness only | S | Fits the existing browser-check pool; no new dependency |
| F6 | **Data doctor** | A local integrity report: orphaned prescriptions, duplicate ids/dates, invalid sets, archived-week collisions, missing photo blobs; export the report | Local-only data with imports, archived weeks and (future) merges has no server to reconcile it | Settings → Data / About → Diagnostics | M | Read-only report first; repair only with backup + Undo |
| F7 | **One date/number/unit formatter** | "30/11/2026" (bodyweight sheet), "Mon, 30 Nov 2026" (History), "28 Nov 2026" (Measures), "10000", "9.3t"/"1,860 kg" | Four date styles and inconsistent grouping in one app; `Intl` is free | all | S | No dependency; respect the athlete's unit settings |
| F8 | **Storage budget** | Show used/budget, warn at 80% with an export action | localStorage is the source of truth; a quota failure is currently a toast | Data & backup | S | Browsers differ; state the approximation honestly |
| F9 | **Error surface** | "Last error" + copy in About → Diagnostics; keep the console hook | A blank card gives the user nothing to report; there is no crash reporter by design | About → Diagnostics | S | Local only; no network; do not log health data |

**Performance note (positive):** with 260 weeks / 15,600 sets seeded, boot was 651 ms, range switches 51–75 ms at 390 px, and the active DOM stayed at 2,016 nodes. The perf baseline is holding; no foundation work is needed there.

---

## 3. Quick wins (each under ~1 hour)

1. Format the Home e1RM delta — `js/home/hybrid-dashboard.js:222`.
2. Delete the baseline toast — `js/workout.js:1157` (and its call site).
3. Pluralise "1 set" — `js/activities/model.js:140`.
4. Label duration — `js/activities/model.js:144` (`58 min`).
5. Unit on the Measures headline — `js/analytics/views/view-measures.js:144`.
6. Remove the duplicate Block Review heading — `js/analytics/views/view-block-review.js:91`.
7. Add `(est.)` to the VDOT hero — `js/analytics/views/view-running.js:86-94`.
8. "planned day(s)" — `js/analytics/views/view-pulse.js:126`.
9. Suppress the duplicated baseline history line — `js/templates.js:202`.
10. Replace emoji in History rows with `icon()` — `js/activities.js:61`.
11. Point Customize at the cyan switch (or alias the two classes) — `js/ui/customize-sheet.js:82-99`.
12. Remove Changelog/Feedback/Strava "Not available yet" rows.
13. `10,000` steps — Integrations.
14. Turn the Reminders permission line into a warning row with an action.
15. Add a CSS mask fade to the cockpit day strip — `css/styles.css:809-817`.
16. Stop styling settings "Reset to defaults" as destructive red — `css/settings.css:443-449`.
17. Give the workout-picker weekday column `minmax(76px, max-content)` — `css/styles.css:2880-2893`.

---

## 4. Already done well — do not change

- **Set row anatomy:** five columns, tick as the only completion action, 44 px inputs, ghost values, live per-set comparison, plate line. It is fast and legible and it is the product.
- **Rest model:** one clock, persisted across reload, pause/skip, group rest resolved once per circuit, drop rows suppressed. (Only its visibility is broken — #1.)
- **Swap sheet:** equipment-aware substitutes, a real "Browse all exercises" handoff, target/sets carried over, duplicate/no-op refused. This is better than Hevy's inline replace.
- **Home decision model:** one Today card with target + last time + size, the seven-day rail, next-up, move-day with Undo, honest first-run/rest/no-plan/offline states.
- **Progress architecture:** one range bar, bands answering one question, band details inheriting the range with an origin-aware Back, previous-period comparison, true zeros, no duplicate "More detail" dashboard.
- **Exercise drilldown:** latest set + delta first, e1RM/top load/volume/reps from one model, relative strength labelled, set records opening the exact activity, all-time-anchored sparkline.
- **Bodyweight + Measures:** prefilled sheet with steppers and recent entries; the Measures trend explorer with per-site ranges and a text alternative.
- **Settings architecture:** the registry, validated store, search with deep links, per-page reset + Undo, typed DELETE, backup status wording. The information architecture is right even where the CSS isn't.
- **The discipline harnesses:** 44 px measured on real surfaces, measured AA contrast, tap budgets, precache hash, no render-blocking font, offline start. These are the reason the app feels solid.
- **Plans:** the typographic plan identity (no cover art), Plan → Week → Day editor, per-lift targets through `liftTarget`, routine cards that cannot masquerade as plans.
- **Theme tokens:** Midnight/Slate/Forest/Ember and Light are coherent; status colours are stable; the body-map ramp is right in dark.

---

## 5. Where I disagree with the roadmap's priorities

1. **H1 is marked DONE while the Settings pages fail at 390/320.** The architecture is excellent; the rendering is not. Make "no clipped label/value; 3–4 option controls fit; header never collides" part of H1's definition of done, and add F4 before N2–N6. This is a small, mechanical gate, not a redesign.
2. **History has no phase owner and it shows.** It is the surface opened after every session, yet "Repeat" outranks the summary, "58" has no unit, and "1 sets" ships. I would run a one-slice History polish (hierarchy + labels + body map) ahead of more Plans/N-batch work; it is cheaper than anything else on this list and it is the daily loop.
3. **The product brands itself hybrid while running is frozen.** Plan names ("Push A + Easy Run"), the Home banner and the Balance card all promise hybrid, but a strength-only record is titled after a run it never contained. Either make the strength-only presentation coherent (B4) or stop naming strength records after runs. This is a product decision, not a running feature.
4. **Tap count is the wrong north star for beating Hevy.** LG1's budgets are good, but the gap is keystrokes and next-field focus (P2), not taps. Add "characters typed / fields auto-advanced" to the audit.
5. **"One owner per metric" needs a cross-surface test, not a docs rule.** The weekly-count disagreement is the proof. F5 costs an hour and prevents the class.
6. **Do not add another metric family until the current labels are honest.** VDOT without "(est.)", ACWR/TSB without translation, "credited sets" and "3.4t" are already more vocabulary than a lifter asked for.

---

## Discovered

Defects found while implementing the slices are recorded here with evidence, and are not fixed in the slice that found them unless that slice's acceptance requires it.

### Slice 1 (Settings text fit)

- **The Profile panel shows identity twice.** `profileSettingsHTML` (Identity / Body metrics / Training goal) is inserted above the legacy athlete profile (`#settingsProfileContent` → `renderAthleteProfile`), so the same screen shows "Alex" + "Hybrid Athlete · 78.4 kg" once as an editable group and again in the legacy hero, followed by Overview | Stats and Current Program. Evidence: `after-01/390-dark-1x-profile.png`; `js/settings.js:546`, `js/settings/render.js` `profileSettingsHTML`, `js/athlete-profile.js`. The review's Settings item did not name this duplication.
- **The workout picker truncates its own session title.** `.program-workout-choice__main strong` is `nowrap` + ellipsis (`css/styles.css:2892`), so a long custom day name is unreadable in the list that exists to choose it. The same row's 64px weekday column collides with "WEDNESDAY" (review smaller-defects; Slice 8 owns the column).
- **The plan editor truncates exercise names.** `.program-editor__exercise-name strong` (`css/programs.css:1844`) and the picker result rows (`:1961`) are single-line ellipses; the row is the only place the lift's full name appears while editing its target.
- **History and evidence rows truncate titles with no detail for the name.** `.activity-history-sub` (`css/styles.css:9752`), `.an-evidence-row__title` (`css/analytics.css:1979`) and `.metric-evidence-row__main strong` (`css/analytics.css:1974`) clip the exercise list / session title. History detail owns the full data, so these are previews, but Slice 6 must not leave a name clipped in the list itself.
- **The per-set plate/unit hint can be clipped.** `.set-entry small` is `nowrap` + ellipsis (`css/styles.css:10216`); at 320 a "20 / side" hint next to a wide weight field can lose characters. Slice 12 owns the in-field plate build and must keep the hint readable. **Fixed in Slice 12:** `.set-entry small` wraps at 12px, and the plate line starts under the WEIGHT track and wraps instead of clipping.
- **The Settings home pack is not the only truncated row pattern.** A full `text-overflow`/`-webkit-line-clamp` inventory across `css/*.css` classified 96 declarations: 3 were the Settings defects fixed here, ~60 are numeric/chart/badge labels where `nowrap` is correct, and the rest are single-line previews with a detail route (listed above). They are not fixed in Slice 1.

### Slice 2 (copy/format)

- **The hybrid balance can contradict its own cards.** A week with a timed but unrated strength session (58 min, no RPE) and a rated run renders **"Strength time missing / 0% Strength / 100% Endurance"** while the Strength card beside it says `525 kg`, `1 working set` and the History row says `58 min`. `dayTrainingLoad` requires `gymRpe > 0` for the strength sRPE, and `buildHybridBalance` chooses the sRPE currency globally when *any* RPE exists, so the timed strength side is dropped instead of falling back to its measured minutes. Evidence: `after-02/390-dark-home-hybrid.png`; `js/metrics/training-load.js` (`dayTrainingLoad`), `js/analytics/hybrid-balance.js` (basis selection). Not fixed in Slice 2.
- **The selected measurement range paints a second outline.** On the Measures trend, the selected `All` chip shows the chip border plus a larger outer ring (visible in both dark and light). Evidence: `after-02/390-dark-measures.png`, `after-02/390-light-measures.png`; the range bar component/CSS. It reads as a focus state that never clears. Not fixed in Slice 2.

### Slice 4 (Home safety + Today)

- **At 200% text the week rail and bottom navigation collide.** Resolved in Slice 10: the Home rail becomes a horizontal scroller via an `em` container query, today is re-centred on resize, the range and counts fit, and the four nav labels keep a fixed 12px floor so they cannot overlap. Evidence: `home-today-browser-check` 200% pass.

### Slice 5 (one weekly-progress rule)

- **The Plans ring and the weekly sentence disagree at a glance.** The active-plan
  card prints "0%" in the progress ring (whole-plan completion) directly beside
  "1 of 5 sessions finished this week". The scope is only in the ring's
  `aria-label` ("0% of the plan complete · 0 of 4 weeks finished"), so a sighted
  athlete can read the two numbers as one contradictory figure. A visible "Plan"
  qualifier (or moving the ring to the plan-detail header) belongs with the Plans
  hierarchy work, not the weekly-progress slice.

### Slice 6 (History hierarchy + hybrid titles)

- **At 200% text the History search placeholder ellipsises** ("Search workouts,
  runs, e"). It is a hint, not a stored value, and typing reveals the field; the
  real controls and the List | Calendar toggle now wrap and stay inside the
  card. Left for the type-scale slice with the rest of the 200% pass.
- **A very long imported session name fills most of the first content screen** at
  200% (though never the sticky bar, and never clipped). The title is the
  session's identity, so this is preferred to truncation; the type-scale slice
  may tune the content title size.

### Slice 7 (cockpit noise)

- **A grouped circuit still shows "SS A · 2".** The ungrouped "SS+" is now a
  chain-link icon with a full accessible name, and the grouped control's
  `aria-label` explains the circuit, place and size; the visible abbreviation
  remains as a compact tag. "Circuit A" would be clearer but wider in the
  exercise header — a follow-up with the icon language pass.

### Slice 8 (one visual language + quick wins)

- **Onboarding still has no step progress.** The goal step reads "What's your main goal?" with no "Step 2 of 6" or rail. The review's smaller-defects list names it, but it is a flow addition rather than a quick win; left for a later onboarding pass.
- **Emoji remain in editorial content, not chrome.** Program cover/identity icons (`catalog.icon`), equipment labels in the plan preview and achievement/PR celebration glyphs still use emoji. They are programme identity or celebration, not navigation/status chrome; converting them needs their own art pass.
- **The Home strength card can read "−100%" beside "No working sets yet this week"** when the previous week had volume and the current week has none. The delta is technically true but misleading next to an empty week; belongs with the honest-analytics slice.

### Slice 9 (honest analytics + light body map)

- **A very large lifetime tonnage now prints as a long kilogram string.** The
  review preferred kilograms, so a 14,650 kg year reads "14,650 kg" rather than
  "14.7t"; it is longer and can wrap a narrow stat tile. The pixel/type pass
  should check the widest tiles at 320/200%.
- **"credits" still appears in the Volume Guide detail.** The Progress Muscles
  band and Muscle load detail now say "weighted sets" with the method explained;
  the Volume Guide's own `set credits` rows and its method disclosure are a
  separate, internally consistent surface and were left for a later copy pass.

### Slice 10 (type scale floor)

- **The 853 small declarations were not mass-migrated.** The named reading
  surfaces (Home greeting/rail/Today, Progress band/range/legend/summary,
  Settings groups/values/footnotes, History rows/metrics/dates) and the global
  `--text-xxs/xs/sm` tokens are at the 12/13px floor. Plan-card metadata and
  chart ticks still live at 9.6–12px as badges/auxiliary labels, which the review
  explicitly allows at 10px; a later sweep should use the same tokens.
- **The bottom-nav labels are fixed at 12px.** A 4-up bar cannot carry 24px
  labels at 200% text on a 390px screen without overlap. The labels keep the
  floor rather than scale; page text, controls and icons still scale, and the
  200% Home check pins the result.

### Slice 11 (logging speed)

- **Auto-advance stops at the exercise boundary.** Ticking a set focuses the
  next unticked row in the SAME exercise. When the final set is ticked the card
  deliberately stays expanded so the per-set RPE pad remains reachable; moving
  the caret into the next (collapsed) exercise would hide it. A cross-exercise
  advance needs a separate decision about that RPE pad.

### Slice 12 (plate math in the weight field)

- **The cockpit's five-column header collides at 320 and 200% text.** The labels
  run together as "SETPREVIOUSWEIGHTVALUE DONE" at 320 (4px gaps, 12px labels in
  44/60/1fr/54/44 tracks), and at 200% they overlap outright; the PREVIOUS value
  ("62.5×8") also clips in its 60px track. This is a row-wide text-scaling defect,
  not plate math: the typed per-side build is readable at both sizes because it
  starts under the weight track and wraps. A fix needs a row layout that can
  breathe at large text (stacked meta line, or an `em` container query like the
  Home rail) and should be its own slice. Evidence: real Chromium at 320/390,
  default and 200% text, dark and light. **Fixed in Slice 13 (#455):** the same five
  cells stack into SET + PREV + DONE / WEIGHT + VALUE at ≤18em, the caption is a
  fixed 12px legend, and the 200% pass proves the PREVIOUS value and a 137.5 kg
  load fit unclipped. The same pass keeps the rest of the cockpit inside the
  page: the Back to Train pill caps at 100% and wraps, the run header wraps its
  type badge, and the card header's name/status wrap so the link/gear stay inside
  the clipped card.

### Slice 13 (cockpit set table)

- **An invalid typed weight becomes the next row's ghost.** Setting a set to
  `-50` is correctly refused by the tick, but `syncNextRowGhost` copies any
  truthy weight into the next row's placeholder, so the following row suggests
  `-50` and `5` in grey. The values are only ghosts (nothing is stored), but the
  suggestion is wrong and invites the same error again. Fix belongs in
  `syncNextRowGhost` (copy only a finite positive weight / non-negative reps),
  not in the responsive layout. Evidence: 320px error-state capture from the
  Slice 13 visual pass.
