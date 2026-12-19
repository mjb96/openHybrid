# Visual audit — Studio across 13 modes and 192 captures

*Baseline `d58d3463` (`0.21.0`). Evidence:
[`evidence/visual-audit.json`](evidence/visual-audit.json),
[`visual/geometry.json`](../../screenshots/v1-readiness/visual/geometry.json),
[`evidence/surface-audit.json`](evidence/surface-audit.json), and the indexed
[gallery](../../screenshots/v1-readiness/README.md).*

## Scope and method

- **Real Chromium** `159.0.8154.6` (Playwright headless) against the locally
  staged allowlisted production root with external network blocked.
- **Visual audit:** **146 rendered captures** across **13 modes** —
  320 Light, 320 Studio dark + 200% text, 360 Light/dark, 390 Light/dark,
  390 Light + 200%, 412 Light/dark, 768 Light/dark, 1280 Light/dark — covering
  Home, Train, Library (list + detail), Plans (landing/browse/detail/day),
  Program editor (overview/day/target sheet), History (list/calendar),
  Progress overview, Muscle load, Settings landing/leaves (Look, Units, Data &
  backup, Equipment, Watches, Profile, About), onboarding (welcome, profile,
  sex-required, goal, program, quick setup), active workout
  ready/logged/set-options/finish-review/saved-receipt, imperial units, theme
  switch, and after-onboarding Home.
- **Result:** **0 horizontal overflow entries**, **0 surface errors**, **0
  failed checks**; `geometry.json` records viewport/scroll widths per capture.
- **Surface audit:** **57/57 checks passed, 0 failed** across Programme builder
  edit/persist/reload, Library search/focus/Back, F45 attached/standalone FIT
  detail at 320-dark-200/390-light/390-dark/1280-dark, running detail tabs and
  Pace chart, dense HR chart behavior, keyboard scrub/fullscreen/data table,
  Share Studio six templates/three aspects and actual exported PNGs.
- **Journey audit:** 22 captures across profiles A–G (see
  [USER_JOURNEYS.md](USER_JOURNEYS.md)).
- **Actual images opened and inspected during this review** include the
  gallery's representative Light, Studio dark, 320/390/412/768/1280 and 200%
  screens, all four exported Share Studio PNGs and the surface/journey captures
  called out below. Not every one of the 146 captures was re-inspected
  individually in this pass; the full indexed set is committed for owner spot
  checks, and the automated zero-overflow/geometry assertions cover all 146.

## What is working well

- **Coherent Studio language:** warm paper/charcoal surfaces, teal primary
  action, typography-led hierarchy and flat divider-separated groups are
  consistent across Home, Train, Progress, Plans, History, Settings, active
  workout, receipt and sheets. No competing palette, gradient or card-stack
  drift was observed.
- **Light and Studio dark parity:** home, train, progress, plans, history,
  settings and active workout remain legible in both themes; exports follow
  dark Studio styling cleanly.
- **Responsive reflow holds broadly:** no horizontal overflow in 320/360/390/
  412/768/1280 Light/dark or 200% text. Navigation dock and primary actions
  stay reachable; 200% text wraps labels rather than clipping in the checked
  main surfaces (exceptions below).
- **Hierarchy in key journeys:** Today's planned workout card leads with the
  session and start action; active cockpit shows exercise rail, target,
  suggestion, set table and rest dock with clear focus; History rows separate
  strength and run sessions; Progress overview is editorial and readable;
  Settings directory/search/leaves are calm and scannable.
- **Activity detail/share:** F45 attached detail prioritises
  DURATION/CALORIES/AVG HR/MAX HR, dense HR chart renders a clean line/subtle
  area with one focused marker (0 persistent dots) and is 239/239 px visible
  in the 390×844 initial viewport; running adapts to HR/Pace/Elevation/Power/
  Cadence/Temp tabs; chart scrub/fullscreen/data table work; keyboard focus
  and accessible names are present in the tested controls.
- **Library honesty:** UI reports "40 of 5712 exercises" and "5,712 in the
  library · 157 with a form guide"; search stays focused and Back restores
  the query `bench`; detail shows best/last performed and guide context.
- **Programme builder:** real edit path reaches target edit in **6 taps**
  (Plans → active plan → Edit plan → Monday → target edit → add exercise),
  saves personal plan targets/RIR range/added Face Pull across reload, Checks
  and Progression folds work, and saving a plan day creates one reusable
  routine named from plan/day.
- **Share Studio real exports:** four actual downloaded PNGs were opened and
  are visually clean, legible and consistent with the canvas preview:
  `share-summary-story.png` 1080×1920, 226,738 bytes, SHA-256
  `e9af3bf3…`; `share-strength-portrait.png` 1080×1350, 133,909 bytes,
  `32ec35e0…`; `share-minimal-square.png` 1080×1080, 87,737 bytes,
  `f6146921…`; `share-detailed-story.png` 1080×1920, 217,954 bytes,
  `5d919026…`. Reopening restores stored template/aspect (minimal/square).

## Findings and targeted improvements

These are deliberately **targeted** proposals on settled Studio surfaces; none
is a wholesale redesign, and none was implemented on this review-only branch.

| ID / priority | Observed in real capture | Impact | Proposed targeted change | Regression risk | Acceptance criteria |
| --- | --- | --- | --- | --- | --- |
| **V1-FIRST-WEEK-ESCALATION — P1** | `journeys/f/home-first-week-390-dark.png`: beginner after one normal 4-set week-1 session sees red "Overtraining risk — back off" and Readiness 15/100 / Limited signal. | High trust/health-messaging harm for new users; contradicts honest onboarding. | In the risk model (not by hiding UI only), require enough chronic-history/load observations before ACWR/overtraining escalation fires; show "building baseline" readiness copy in the first weeks while keeping profile C's real spike escalation. | Medium — risk/metric owner change needs Node + Chromium regression for C-style spike and D/E/F/G profiles. | Fixture F shows no overtraining warning and non-alarming baseline readiness; fixture C still escalates with same evidence; D/E/G unchanged; tests cover 0/1 session and first 2–4 weeks. |
| **V1-TARGET-SHEET-200 — P2** | `visual/program-target-320-dark-200.png`: in the program target sheet at 320px/200% text, **Target RIR min/max placeholders clip to "Optic"** and the sheet opens scrolled such that its title/close control is out of view. | Users at large text cannot read field intent; can feel trapped/confused in the sheet. | At narrow/200% widths, stack the 2-column target fields to single column (or shorten placeholder/allow wrap), keep labels/inputs unclipped, and ensure sheet header/close remains reachable at open or provide a clear fixed header. | Low — local sheet CSS/layout and browser geometry assertions. | 320/200% and 390/200% capture shows full "Optional" (or clear short label) with no clipping; target sheet title and 44px close control visible/reachable without hidden overflow; edit/save/cancel flow still passes. |
| **V1-ACTIVE-HEADER-SCROLL — P2** | `journeys/b/active-workout-logged-rest-390-dark.png`: after scrolling to later sets with rest dock open, scrolled exercise-title text peeks behind/overlaps the sticky stats header area; the top card heading appears partially cut. | Visual polish/focus distraction during the most-used logging screen; can look like broken layout. | Give the sticky stats/nav region an opaque background or contained scroll-padding so content cleanly scrolls beneath it; verify rest dock does not obscure active row controls without scroll clearance. | Low–medium — sticky header z-index/backdrop and scroll geometry tests. | At 390 and 320 (incl. 200%), scrolled active workout has no content text bleeding behind sticky header; focused row and inputs remain reachable above rest dock; existing active/rest/UX checks pass. |
| **V1-RECEIPT-COMPARISON — P2** | `journeys/b/saved-receipt-390-dark.png` / `visual/saved-receipt-390-dark.png`: after a 1-set partial session vs prior full 10-set session, receipt shows `-3640 kg volume (-89.8%) · -9 sets`. | Arithmetically true but can be misread as performance collapse; context-free percentage undermines encouraging receipt. | Add partial-session/comparison-basis context (e.g., "vs previous 10-set session · partial session") or avoid percentage when comparing incomplete vs complete sessions; keep exact numbers available. | Low — copy/model formatting + receipt/Share regression tests. | Partial receipt no longer implies a like-for-like volume regression; full session comparison unchanged; existing receipt and Share Studio tests pass. |
| **V1-SHARE-DEFAULT-DRIFT — P2 (RESOLVED by owner decision + doc reconciliation, 19 Dec 2026)** | `share-studio-390-dark.png` opens Summary + Portrait 1080×1350 + All exercises (2 pages). `docs/design/share-studio.md` stated Story 9:16 + Summary detail up to 5 exercises. | Spec/docs disagree with shipped default; owners/users may expect different default aspect/content. | Owner decision: either update spec to shipped default (recommended if current default is approved) or change runtime defaults to Story/Summary detail with migration-safe normalization. Do not silently flip prefs. | Low if docs-only; medium if runtime default change (existing stored prefs unaffected). | Spec and shipped default agree; reopening stored prefs still restores template/aspect; Share Studio browser check and gallery updated. |
| **V1-HISTORY-DOM — P2 (performance-adjacent)** | `performance.json`: 10y+500FIT History renders 2,576 rows / 36,172 DOM nodes; open median 430 ms on M1 desktop. Visual list itself is clean (`history-390-dark.png`). | Not a current visual defect; grows with long histories/FIT imports and can affect low-end mobile scroll memory. | Only if release performance budget demands: windowed/paginated History rows preserving filters, calendar, exact dates and all history export; do not delete history to solve it. | Medium — list rendering/row identity/scroll restore/navigation tests. | 10y+500FIT History DOM nodes bounded (e.g. ≤ a few thousand), open ≤ 300 ms or approved mobile budget, all filters/search/exact history rows reachable, zero overflow at 200%. |
| **Observation — disabled module copy** | `journeys`/data-integrity: disabling Running hides Train quick start/Endurance band while preserving 8 historical run rows in 20 History rows. | Good honest behaviour. | Keep as regression expectation. | — | History rows remain visible; module-disabled does not delete data. |
| **Observation — Cloudflare production beacon** | Production host injects `beacon.min.js`, blocked by strict CSP causing one console error. | Host/dashboard configuration, not app defect. | Disable Cloudflare beacon injection in dashboard if owner agrees; never relax `script-src` or add telemetry. | None in runtime. | Production console has no CSP violation from injected beacon; CSP remains strict. |

## Mode coverage map

| Mode | Width × height / treatment | Captures | Overflow |
| --- | --- | --- | --- |
| 320-light | 320×844 Light | 4 | 0 |
| 320-dark-200 | 320×844 Studio dark + 200% text | 16 | 0 |
| 360-light | 360×844 Light | 8 | 0 |
| 360-dark | 360×844 Studio dark | 2 | 0 |
| 390-light | 390×844 Light | 31 | 0 |
| 390-dark | 390×844 Studio dark | 34 | 0 |
| 390-light-200 | 390×844 Light + 200% text | 3 | 0 |
| 412-light | 412×844 Light | 4 | 0 |
| 412-dark | 412×844 Studio dark | 9 | 0 |
| 768-light | 768×1024 Light | 12 | 0 |
| 768-dark | 768×1024 Studio dark | 3 | 0 |
| 1280-light | 1280×900 Light | 6 | 0 |
| 1280-dark | 1280×900 Studio dark | 14 | 0 |
| **Total** | | **146** (+22 journeys, 16 surface, 8 share, 8 production = **200 PNGs**) | **0** |

## Evidence integrity notes

- Captures are from the locally staged allowlisted production root with
  external requests blocked, pinned deterministic clock and synthetic athlete
  data; fonts fall back to local Chromium rendering, so small antialiasing
  differences from a specific Android WebView are possible. Real-device visual
  acceptance remains a physical Android gate.
- The campaign scripts use synthetic fixtures only and set reduced motion to
  reduce confetti/overlay artifacts in static frames; all exported Share Studio
  images are actual rendered PNG bytes, not mocks.
- All captures and the indexed map are under
  [`docs/screenshots/v1-readiness/`](../../screenshots/v1-readiness/README.md).
