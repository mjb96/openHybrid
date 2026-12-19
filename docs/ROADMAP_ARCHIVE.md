# openHybrid Roadmap Archive

> **HISTORICAL — not a tracker.**
>
> This file holds the pre-restructure `docs/IMPROVEMENT_ROADMAP.md` verbatim, as
> it stood on **22 November 2026** (commit `8e07b85`), plus the full session log.
> It is kept for one reason: the completed phases, inventories, incident
> post-mortems and rejected alternatives are the evidence behind decisions that
> are still in force. Read it to answer "why is it like this?", never to find the
> current plan.
>
> The live plan is `docs/IMPROVEMENT_ROADMAP.md`. Do not add plan entries here;
> historical session-log entries are moved here verbatim so the live log stays
> at ten.
>
> What moved where:
>
> | Archive content | Current location |
> | --- | --- |
> | Sections 1–4 (objective, status, direction, principles) | Restructured in place, kept current |
> | Phase 0 experience inventory, journey map, vocabulary | Archive only (delivered) |
> | Phases 1–4, 2D, 6 task lists | Compressed to outcomes in "Delivered programme" |
> | Cross-cutting data rules, definition of done, quality gate | Kept current in the main doc |
> | Incident post-mortems (weekday dependence, silent skip, CI timing) | Archive only, plus the guards they produced |
> | Sections 10–11 (delivered foundations, execution queue) | Replaced by the capability matrix and phase queue |
> | Session log entries before 2026-11-20 | Archive only |

---

# openHybrid Product Improvement Roadmap

> Product and engineering source of truth.
>
> Reframed on **3 August 2026** around product quality rather than release
> readiness.

## 1. Product objective

Make openHybrid feel like the most natural way to combine strength and running:

- obvious without being simplistic;
- fast during training;
- calm and useful outside training;
- trustworthy when interpreting progress;
- adaptable without exposing unnecessary complexity.

The active goal is **not** Play Store release. Release work is parked while the
core product is improved. The next milestone is an app that feels coherent and
effortless in repeated personal use, not an app with more features.

openHybrid should answer three questions exceptionally well:

1. **What should I do today?**
2. **How do I log it with minimal friction?**
3. **Is my training working, and what should I do next?**

Everything on a primary screen must help answer one of those questions.

## 2. Current-state assessment

### What is strong

- The core training model is unusually capable: planned and one-off strength
  sessions, running, program activations, real calendar attribution, exercise
  history, bodyweight loading, swaps, supersets, timers, GPS, Health Connect,
  backups, and sync protection.
- The app has meaningful analytics rather than decorative charts: strength,
  running, recovery, load, readiness, exact workout evidence, and honest
  partial-week comparisons.
- The visual identity is established and distinctive.
- Data safety and automated verification are strong foundations.
- The program and exercise catalogues are deep enough for product work to focus
  on discovery and clarity rather than more content.


### Current status — 21 November 2026

The Home → Train → History → Progress → Plans surface overhaul and the Logger
upgrade have landed. In order:

- **Home** is one week surface: an optional seven-day rail plus the pinned Today
  decision, a collapsible fresh-day row, inline completed-day recaps with the
  muscle heat map, bodyweight, one coach insight and quick actions.
- **Train** is a session preview (week rail, today's prescriptions, one
  Start/Resume), not a second Home.
- **History** is a full destination: Calendar | List, search, provenance, a
  source filter, a calendar day sheet, exact detail, lossless editing
  (add/remove exercise and set), delete/undo, Repeat workout and Share workout.
- **Progress** leads with a this-week hero and 12-week strip, then Strength,
  Running, Recovery and Review, with body measurements (waist, chest, hips,
  arm, thigh, neck) beside the bodyweight trend. Calendar-week attribution is used throughout;
  the Training Report covers 30 days or 12 months; the exercise drilldown has a
  real shape-aware trend, all-time bests and PR baseline.
- **Logger** supports reps, timed holds and loaded carries; failure, per-set
  rest/note, plate lines, load basis, effort, per-exercise shape/load/basis
  defaults, warm-up rest, a rest timer that survives reload/backgrounding, a
  `+ Drop` shortcut that seeds a lighter typed row, and a Last time / Next time
  recap.
- **Plans** keeps the active plan first, recommends from athlete fit, and has a
  Overview | Structure | Plan detail with week-stepped targets.

Deliberate follow-ups (not regressions): readiness history components,
per-muscle corridor charts, Android landscape/device checks and the remaining
authored exercise-metadata batches.

### What holds the experience back

- The product exposes too much of its capability at once. Home, Insights,
  Programs, Settings, and the workout cockpit can all become information-dense.
- The four-destination shell now uses Home / Train / Progress / Plans, but Train
  still opens directly into the workout cockpit rather than a true landing
  surface. Quick starts and recent activities need a more coherent Train home.
- Home contains several competing summaries and calls to action before the
  user reaches the answer to “what do I do now?”
- Analytics has many valid metrics but insufficient hierarchy. Users can see
  numbers without immediately knowing which matter, why they changed, or what
  action follows.
- Programs offers 57 choices before establishing a strong recommended path.
- Advanced logging controls are valuable but can visually compete with the
  basic set-completion flow.
- Some surfaces still behave like separate feature additions rather than one
  continuous interaction system.
- Non-EZ exercise technique metadata remains incomplete.
- Large modules and CSS specificity make consistent UX changes riskier than
  they should be.

### Product diagnosis

openHybrid does not need a broad redesign or a new visual identity. It needs
**progressive disclosure, clearer hierarchy, fewer competing actions, and
stronger continuity between planning, training, and review**.

## 3. Opinionated product direction

These are the working decisions for the improvement programme. They can change
when usability evidence contradicts them.

### Recommended information architecture

Use four primary destinations:

1. **Home** — today, immediate coaching, and this-week orientation.
2. **Train** — planned session, quick start, active session, and recent
   activities.
3. **Progress** — strength, running, consistency, and recovery.
4. **Plans** — current plan, recommendations, programme discovery, and builder.

Profile and Settings remain accessible from the avatar. The current central
Start destination should become part of **Train** and context-aware Home actions
rather than compete with Workout in the bottom navigation.

This is a proposed structural change. Implement it behind focused browser tests
and keep existing deep links/back routes working during migration.

### Home should be a decision surface

The first viewport should contain:

- a concise greeting/date;
- one dominant Today card;
- planned session or rest-day status;
- Start, Resume, or Review as the single primary action;
- one short coaching sentence;
- a compact weekly-progress strip.

Hybrid Score, readiness, streaks, weekly charts, goals, and highlights can
remain, but below the primary decision or inside Progress. Home should not
repeat the same metric in multiple forms.

### Train should feel physical and immediate

- Planned training and quick-start modes live in one place.
- During a workout, the current exercise and next action dominate.
- Advanced controls appear when requested or when context makes them relevant.
- Inputs favour one-handed use, large targets, predictable keyboard behaviour,
  and immediate feedback.
- Finishing creates a short useful review, not another form to complete.
- Running gets an equally clear active-session mode rather than feeling like an
  attachment to the strength cockpit.

### Progress should explain, not merely report

Every analytics surface should answer, in order:

1. What changed?
2. Is the change meaningful and comparable?
3. What contributed to it?
4. What, if anything, should I do?
5. How was it calculated?

The default Progress landing page should prioritise:

- consistency and completed training;
- strength progress;
- running progress;
- training balance/recovery.

Advanced metrics remain available through drilldowns. Do not add more metrics
until the existing ones have a clear audience, hierarchy, and action.

### Plans should recommend before asking users to browse

- Lead with the active plan and its next week.
- Offer a small set of clearly explained recommendations based on goal,
  experience, schedule, and equipment.
- Keep Browse all as a secondary path.
- Explain why a plan fits, its weekly commitment, progression, and equipment
  before showing catalogue-style detail.
- Offer Simple and Advanced editing paths rather than presenting every
  programme field at once.

### Coaching should be brief, specific, and inspectable

- One primary recommendation at a time.
- Name the evidence behind it.
- State confidence when data is sparse.
- Prefer “because” over unexplained scores.
- Offer one relevant action, not several generic question chips.
- Never let coaching contradict the planned session, completion status, or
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

## 5. Prioritised roadmap

Status: **ACTIVE**, **NEXT**, **LATER**, **DONE**, or **PARKED**.

## Phase 0 — Experience map and product contract

**Status: DONE 2026-08-03**

**Outcome:** a shared model of the app’s main jobs, destinations, and interface
rules before individual screens are polished in isolation.

### Tasks

- Inventory every app screen, sheet, modal, entry point, back route, primary
  action, empty state, loading state, and destructive action.
- Map these end-to-end journeys:
  - first use to first useful session;
  - open app to start/resume today’s workout;
  - quick-start strength/run/walk;
  - log, edit, finish, and review a workout;
  - understand this week’s progress;
  - choose or modify a plan;
  - find and understand an exercise;
  - recover from offline, sync, permission, or data errors.
- Classify every visible item as primary, supporting, advanced, or removable.
- Create a shared vocabulary for page headers, section titles, metric labels,
  actions, empty states, and error language.
- Record a baseline for taps, decision points, and time-to-completion on the
  core journeys.

### Completed experience inventory

The inventory below was reconciled against `index.html`, the app/action routers,
the analytics context router, programme and workout modules, automated browser
journeys, and the rendered app at 320px and 390px. It describes product
surfaces, not implementation-file ownership.

#### Primary and full-screen surfaces

| Surface | Current user job and entry | Important states/actions | Product owner |
| --- | --- | --- | --- |
| **Home** | Open app and decide what matters today | One week surface: the seven-day rail plus a state-aware Today decision that collapses to one compact row on a fresh day; alerts, Activities; sparse-data, rest-day, completed, active-fast, warning, and offline states | **Home**. Today owns the first decision and never hides its primary action; the rail is optional, Today is pinned. Progress owns deeper interpretation. |
| **Train** (`workout` route retained) | See the planned session, start/resume it, or start an unplanned activity | Week rail, session preview with exercises and `liftTarget` targets, one Start/Resume, Quick start (Run/Walk/Fast), one recent row; cockpit day selector, schedule context, session timer, GPS/manual run, exercise/set logger, advanced set options, swap/add/reorder/superset/plate math, finish, clear; rest, empty one-off, in-progress, completed, GPS wait/failure and invalid-input states | **Train**. The landing is a session preview, not a second Home. Start opens the cockpit directly; an active session is Resume. |
| **Progress hub** (`analytics` route retained) | Understand training history and choose a domain | Hybrid Score, Strength, Running, Recovery & Load, Review, optional Fasting, Body Weight, Projections | **Progress**. The old visible “Insights” label is retired; internal context IDs remain compatible. |
| **Progress details** | Explain a metric and expose evidence | Strength overview/stats, weekly volume, Gym Performance, exercise/muscle/metric drilldowns; Running overview/stats/performance/metric; Recovery overview/stats/performance; Review week/month; Hybrid Score; activity calendar; fasting/bodyweight/projections | **Progress**. Origin-aware Back returns to Home or Progress; entity drilldowns return to their parent and preserve calendar week. |
| **Plans library** (`program` route retained) | Continue, discover, save, compare, or create a plan | Active-plan banner, Discover/Saved/Completed, search, 16 category filters, five level filters, recommendations, collections and empty results | **Plans**. Phase 4 will lead with fit/recommendations before catalogue controls. |
| **Plan detail / active plan** | Decide whether a plan fits and inspect the current run | Overview/Structure/Plan, week/day preview, commitment/equipment, compare, save/copy/start/customise; current week/schedule and prior-run continuity | **Plans**. Preserve preview/logger prescription parity and activation isolation. |
| **Plan builder** | Create or modify a personal plan | Name/duration, days, exercise picker, order/replace/remove, weekly progression, preview/save/delete; unsaved and invalid states | **Plans**. Split Simple and Advanced paths later. |
| **Profile** | Review identity, all-time stats, active plan and achievements | Opened from Home avatar; links to plan, settings and goal editing; sparse-stat and no-plan states | **Profile**, reached from avatar rather than primary navigation. |
| **Settings** | Configure identity, units, training behaviour, equipment, notifications, appearance, backups, Health Connect and account | Long modal panel; permission unavailable, signed-out, backup unavailable, recoverable snapshot, destructive reset/delete and import-replace states | **Profile/Settings**. Preserve focus return, Android Back/Escape and explicit destructive scope. |
| **History list/detail** | Find exact logged strength, run and walk evidence; edit/delete a record | Calendar \| List, month headers, search, same-day separate runs, imported provenance, detail, route / no-route, empty history, delete with Undo | **History** is the record/action destination; **Train** keeps recent activity and **Progress** links to the same records as evidence. |
| **Session recap** | Review a just-finished or historical session | Completed work, comparisons, notable progress, share, route; sparse/partial session states | **Train**, with deep links into Progress evidence. |
| **Quick activity** | Track a run or walk now | GPS acquisition, live time/distance/pace, pause/resume, finish/cancel, permission/background/replay failures | **Train**. Phase 2C will give this surface parity with the strength cockpit. |
| **Onboarding and restore** | Start safely with a new profile or recover existing work | Restore-first gateway, name, goal, experience/frequency/recovery/equipment, recommended plan, optional units/bodyweight, notification choice, provisional score; import failure paths | **First use**. New setup must never obscure restore options or trap a permission denial. |

#### Visible hierarchy classification

| Surface | Primary | Supporting | Advanced / disclose on demand | Merge, move, or remove from default hierarchy |
| --- | --- | --- | --- | --- |
| **Home** | Today status + Start/Resume/Review | Greeting/date, one coaching sentence, retained Strength/Running In Focus cards | Calculation details beyond In Focus | Keep briefing/CTA/status merged into Today; remove repeated glance metrics; preserve In Focus and suppress score prominence while calibrating |
| **Train** | Current session, active exercise/set or active run, Finish | Day/session context, remaining outline, rest timer, Last performed | RPE/RIR, set type, load mode, notes, swap/add/reorder/superset, plate math | Move imports/setup out of active run; collapse completed/future exercise detail; keep alternate activity behind Quick Start |
| **Progress** | Consistency, Strength, Running, Recovery & Load headlines | Trend, interpretation, evidence link | Formula explanations, CTL/ATL/TSB, diagnostics, optional fasting | Merge overlapping Gym/Strength destinations; make Hybrid Score optional synthesis; remove equal visual weight from all eight current hub entries |
| **Plans** | Active plan and three-to-five explained recommendations | Weekly commitment, fit, sample week, progression, Browse all | Full filters, compare, complete plan, Advanced builder | Move 16 category and five level filters behind Browse all; remove repeated stats/decorative labels |
| **Profile/Settings** | Identity and entry to settings | Current goals, active plan and all-time context | Equipment map, notification tuning, integrations, backup/account controls | Group the long settings panel by job; never mix destructive data/account actions with everyday preferences |
| **Onboarding** | Restore existing data or set up a new profile; start first plan | Goal, experience, schedule/equipment fit | Units/bodyweight, notifications, score explanation | Shorten or defer optional score reveal/settings if first-session observation shows they delay training |

#### Dialog, sheet, and system-state inventory

| Group | Surfaces | Required close/recovery contract |
| --- | --- | --- |
| **Training** | Today summary, manual run logger, finish review, add exercise, exercise detail, swap exercise, clear today, workout picker, Quick Start, workout preview, rest/plate/set action disclosures | Escape/Android Back/visible Close where dismissible; commit current inputs before navigation; return focus and scroll to the trigger. Clear/discard names the exact workout and must not imply account deletion. |
| **Plans** | Create programme, activation/start-week choice, compare, builder exercise picker, programme-text fallback, programme rating | Return to the exact library/detail/builder context. Starting/restarting archives prior runs; it never edits catalogue data. |
| **Progress/profile** | Fasting detail, PR goal, settings, avatar/photo choice, celebration/share | Dismissal returns to the originating card. Optional or unavailable integrations remain skippable. |
| **Data safety** | Generic confirm, migration recovery, import preview, reset all data, Android state mirror | No silent default. Explain local scope, keep the durable mirror, and require an explicit destructive verb. |
| **System feedback** | Offline status, toast, loading copy, GPS acquisition/quality, Health Connect permission, service-worker update | Loading, offline, permission-denied, partial success and failure use different language; logging remains locally safe. |

#### Duplicate and competing ownership

| Current overlap | Decision |
| --- | --- |
| Workout tab versus global Start tab | **Resolved in the shell prototype:** Train owns the planned cockpit and Quick Start; no fifth Start destination. |
| Home CTA, Morning Briefing mission and Choose another workout | Phase 1B combines status/coaching/action into one Today card. One primary action; alternate workout remains secondary. |
| Home In Focus graphs, former At-a-Glance tiles and Progress domains | **Resolved:** Home retains the two owner-preferred In Focus graphs; the repeated At-a-Glance grid is removed. Progress owns deeper comparison and calculation detail. |
| Home History, Progress activity calendar and session evidence | **History** owns calendar/list browsing, detail and edit/delete. Train owns recent activity; Progress links to the same exact records as evidence rather than maintaining a competing calendar. |
| Manual run logger, cockpit run card and GPS Quick Activity | Train distinguishes **Track now** from **Log a past activity**; the active-session hierarchy is shared in Phase 2C. |
| Active-plan banner in Plans, Home programme week and workout day selector | Plans owns plan management; Home shows only today/this-week context; Train owns session/day selection. |
| Current body weight in Settings and Body Weight history in Progress | Settings owns the profile baseline/unit; Progress owns dated entries and trend interpretation. |

### Journey map and baseline

Tap counts are the shortest current path from the named start with the needed
data already present. “Decision points” count screens/sheets where the user must
choose a path, not individual form fields. Human recognition time has not been
measured; the repeatable baseline is tap/decision count plus the visible
first-viewport evidence. Phase acceptance that specifies seconds still requires
direct usability observation.

| Journey | Current shortest path and completion | Baseline | Recovery and principal friction | Intended owner |
| --- | --- | --- | --- | --- |
| **First use → first useful session** | Restore/new gateway → name → goal → experience/equipment → choose recommended plan → optional setup → notification choice → score reveal → Home → Today | 8–10 taps after text entry; 7 decision surfaces | Back exists through setup; import is available before creating empty data. It is capable but long, and the provisional score delays first training. | First use → Home → Train |
| **Open → planned start/resume** | Home → Start/Resume today | 1 tap; 0 intermediate decisions | Strong path. Rest/completed/unresolved-day states must never reuse the wrong action. | Home → Train |
| **Choose another strength session** | Home → Choose another workout → programme/empty/copy-past choice | 2 taps plus session choice; 1 sheet | Choice sheet is safe and activation-aware, but “planned”, “empty” and “copy past” need clearer hierarchy. | Home/Train |
| **Quick run/walk/fast** | Train → Quick start → mode | 2 taps when already in Train; 3 from another destination | The four-tab prototype removes a competing global Start destination but adds one tap from Home. A future Train landing should expose common modes without crowding the active cockpit. | Train |
| **Log → edit → finish → review strength** | Edit weight/reps → complete set; repeat → Finish Workout → Finish → recap | Normal set: 3 interactions; finish: 2 taps; 1 finish decision | Explicit validation, session persistence, Keep Training and Discard exist. Advanced controls and long scrolling compete with the active exercise. | Train |
| **Understand this week** | Home orientation → tap strength/run/readiness/volume → Progress detail/evidence | 1 tap to a detail; 1 domain decision if entering Progress directly | Accurate calendar attribution is strong; Home repeats summaries and Progress presents eight equal entry choices before interpretation. | Home → Progress |
| **Choose or modify a plan** | Plans → search/filter/recommendation → detail → Start/Customise → activation/builder | 3–6 taps before activation; 2–4 catalogue decisions | Compare, fit and safe copy exist. Sixteen category filters and 57 programmes precede a confident recommendation path. | Plans |
| **Find and understand an exercise** | Train add/swap or builder picker → search/filter → detail → select | 3–5 taps; 2 picker decisions | Shared search/detail/aliases are consistent and custom exercises are preserved. Technique metadata outside reviewed EZ-bar entries remains incomplete. | Train/Plans shared picker |
| **Recover from failure** | Offline banner/local save; GPS/Health permission message; sync choose-version modal; import preview; snapshot recovery in Settings | 1–3 decisions depending on failure | Data recovery is strong but scattered. Error copy and a single “where do I fix this?” route need standardisation. | Context first, Settings for durable repair |

### Shared product vocabulary

| Meaning | Use | Avoid or reserve |
| --- | --- | --- |
| Primary destinations | **Home, Train, Progress, Plans** | Workout/Insights/Programs as destination labels |
| Named schedule | **plan** in navigation and general guidance; **programme** when referring to a specific catalogue/builder object | Routine, template, schema |
| One performed occurrence | **session**; use **workout** for strength-oriented sessions and **activity** for cross-modality history | Day slot, record, blob |
| Begin/resume/review | **Start**, **Resume**, or **Review** according to actual state | Go to, continue when the resulting state is ambiguous |
| Persist deliberate work | **Save** for forms/imports; set completion is direct and immediate; **Finish workout/activity** ends a session | Submit, commit, sync as user-facing verbs |
| History-derived values | **Last performed** for read-only evidence; **Suggested next** for active-run progression; **Use previous values** for explicit copying | Previous target, auto-filled history |
| Empty/loading/error | “No … yet” + next action; “Loading …”; “Saved on this device”; specific failure + recovery action | Blank cards, perpetual spinners, generic “Something went wrong” |
| Destructive actions | Verb + exact object: **Discard workout**, **Delete activity**, **Reset all data**, **Delete account and cloud data** | Clear, remove, reset without scope |

### Four-destination route contract

The visible information architecture can change without a risky route rewrite:

| Stable internal target | Visible destination | Compatibility rule |
| --- | --- | --- |
| `home` | Home | Remains the default landing and owner of today’s single primary action. |
| `workout` | Train | Existing Home, programme, quick-start and resume actions continue to resolve. Train owns the Quick Start trigger. |
| `analytics` + existing context IDs | Progress | All current contexts and `app:navigate` deep links remain valid. Internal origin value `insights` is retained for compatibility; visible Back copy says Progress. |
| `program` | Plans | Programme details, active-plan view, builder, profile links and browser checks retain their current targets. |
| `profile` / `custom:settings` | Avatar surfaces | No primary nav item. Back closes the modal/subview before returning Home. |
| full-screen activity/recap and managed modals | Contextual child surfaces | Android Back/Escape closes the top child first and restores the initiating surface/focus. |

### Acceptance

- **Met:** each journey has a stated start, completion, recovery and friction.
- **Met:** every destination, important full-screen surface and modal group has a
  user job and product owner.
- **Met:** duplicate actions have an explicit owner and resolution.
- **Met:** Home / Train / Progress / Plans keeps stable internal route IDs and
  was validated against current action routes before the shell prototype.

## Phase 1 — Navigation and Home hierarchy

**Status: FOUNDATION COMPLETE — In Focus polish remains a later bounded pass**

**Outcome:** opening openHybrid immediately answers what matters today.

### 1A. Navigation

- **DONE 2026-08-03:** Replaced the five-item Home / Workout / Start / Insights /
  Programs shell with four intent-led destinations: Home / Train / Progress /
  Plans. Quick Start moved inside Train, visible analytics/back copy now says
  Progress, and internal route/context IDs remain unchanged for compatibility.
- [x] Prototype the four-destination navigation.
- [x] Consolidate Workout and Start into Train.
- [x] Rename Insights to Progress.
- [x] Keep avatar access to Profile and Settings.
- [x] Preserve history/back behaviour for every analytics and programme drilldown.
- [x] Make active state, labels, and icons unambiguous at 320–412px and 200% text.

### 1B. Home

- **DONE 2026-08-03:** Replaced the full Hybrid Score hero, Morning Briefing,
  standalone workout CTA, and separate alternate-workout action with one
  calendar-day-aware Today card. It owns the first decision and does not follow
  a stale day last selected in Train.
- **DONE 2026-08-03:** Support these mutually exclusive states:
  - planned session ready;
  - session in progress;
  - session completed;
  - rest day;
  - unresolved workout from another day;
  - limited/offline data.
- **SETTLED:** a missing/corrupt active plan continues to route directly to the
  existing Plans recovery surface, which explains that history is safe and asks
  for a replacement. The pure Today model also has a no-plan fallback, but Home
  must not bypass that stronger data-recovery contract.
- [x] Combine readiness/coaching into one short contextual message.
- [x] Reduce Hybrid Score to a supporting summary unless it has enough evidence to
  explain a meaningful change.
- **OWNER DIRECTION 2026-08-03:** Keep the Strength and Running **In Focus**
  cards on Home. Their inspectable weekly bars and exact-day interaction are a
  valued part of the product, not expendable duplication.
- **DONE 2026-08-03:** Removed the four-card At-a-Glance grid because its
  Readiness, Weekly Volume, Top Lifts, and Average Pace repeated information
  already owned by Today, In Focus, and Progress.
- [x] Preserve and clarify the In Focus cards, including their exact Progress
  and activity routes.
- [x] Move repeated supporting metrics out of Home.
- [ ] Revisit In Focus visual density only as a deliberate polish pass; do not
  replace or remove the cards without owner direction.
- [x] Make Choose another workout a clear secondary action inside Today/Train.

### Acceptance

- **Needs direct observation:** a user can identify and start the intended
  action in under five seconds.
- **Met in responsive browser checks:** the first viewport has one primary
  button and the complete decision card remains visible at 320–412px.
- **Met:** no separate At-a-Glance grid repeats Today/In Focus metrics; the
  retained In Focus cards remain the intentional Home analytics surface.
- **Met in state and routing tests:** rest, completed, in-progress, and
  unresolved states cannot recommend starting the wrong
  session.
- **Met:** Home remains useful with no history and sparse data; missing/corrupt
  plans use the explicit Plans recovery surface.

## Phase 2 — Natural workout and run logging

**Status: COMPLETE 2026-08-07 — 2A, 2B and 2C all delivered.** One 2A item was
consciously left: making superset, reorder and plate-math contextual rather than
equally prominent (only `+ Warmup` was done). It is a prominence tweak, not a
gap in the journey, and is folded into the Phase 6 visual-system work.

**Outcome:** logging feels faster than remembering the workout later.

### 2A. Strength cockpit

- **DONE 2026-08-03:** Separate global Last performed history from
  activation-and-workout-day-scoped progression suggestions. New-program fields
  stay blank and historical values enter them only after **Use previous values**.
- **DONE 2026-08-05:** Make the active exercise visually dominant; collapse
  completed/future exercises while retaining a clear session overview. The
  accordion already did the dominance and collapsing; the session outline (below)
  supplied the missing "clear session overview" half.
- Design a consistent set-row interaction:
  - **DONE 2026-08-05 — previous values visible.** Last time's numbers were only
    ever an input PLACEHOLDER, so they vanished on the first keystroke — exactly
    when you want to compare against them. Each row now carries a persistent
    `Last 62.5kg × 8` line (`previousSetLabel`), from the same
    `priorPerformance.workingSets` the call site was already computing and
    `buildSetRow` was silently discarding.
  - weight and reps easy to edit;
  - **DONE 2026-08-05 — completion is the strongest row action.** Quick-log and
    the tick both complete a set, and quick-log was the loud one: a filled blue
    button beside a plain grey square. Quick-log is now a quiet outline and the
    tick is drawn as the primary control even before it is ticked. Touch targets
    unchanged at 44px — this de-emphasises, it does not shrink.
  - RIR/RPE, set type, load mode, and notes progressively disclosed *(RIR is
    already disclosed on completion via CSS; set type/load/remove sit behind the
    `⋯` control)*;
  - **DONE 2026-08-05 — invalid or incomplete input explained inline.**
    Completion previously ran a blank-check only, so `-50` and `0` reps were
    both accepted. `validateSetEntry` (`js/workout/set-entry.js`) refuses
    impossible values and warns on merely surprising ones, and the message
    renders on the offending row instead of in a toast.
- **SETTLED 2026-08-05:** ticking a set opens the rest timer (existing
  behaviour) rather than advancing focus. Keeping it: rest is the thing that
  actually happens next, and with the timer now attached to the card and
  pausable, it no longer takes the screen away from the athlete. Advancing focus
  would also fight the auto-flow accordion, which already moves on when an
  exercise finishes. Recorded as a decision, not left implicit.
- **DONE 2026-08-05:** Keep rest timing attached to the active exercise/set,
  with obvious pause/skip/adjust controls. Adjust (±30s) and skip (Done) already
  existed and the bar already re-parents into the open card; **pause did not** —
  the bar rendered a decorative "⏸ REST" label with no pause behind it.
  `toggleRestPause` makes that label the control it looked like.
- **PARTLY DONE 2026-08-05:** Make add, swap, reorder, superset, warm-up, and
  plate-math actions contextual instead of equally prominent. `+ Warmup` now
  steps aside once a working set is logged (you do not warm up after your work;
  any row can still be re-typed to a warm-up from its ⋯ menu). Superset, reorder
  and plate-math prominence are untouched.
- **DONE 2026-08-05:** Lightweight session outline above the accordion
  (`js/workout/session-outline.js` pure model + render in `js/workout.js`):
  one row per exercise with its working-set count and done/active/todo status,
  plus a summary stating remaining WORK ("4 sets left · 1 of 5 exercises done"),
  never a percentage. Tapping a row jumps to that exercise. Counting rules
  match the logger exactly — warm-ups excluded, `isCompletedSet` decides done —
  so the outline can never promise more remaining work than the card beneath it.
- Preserve all existing data and programme-target semantics.

### 2B. Session completion

**Status: DONE 2026-08-06.**

- **DONE — a review, not a form.** The sheet showed two numbers and asked for
  three inputs. Duration stays visible; gym effort, run effort and notes moved
  behind an optional disclosure that auto-opens when any of them already has a
  value (a collapsed field holding real data reads as "not recorded"). Finish is
  the one dominant action, Keep Training is quiet, and Discard is separated below
  a divider so it cannot be hit while reaching for Keep Training.
- **DONE — notable progress.** The sheet could not have shown an achievement
  even if it wanted to: `updateExercisePRs()` runs inside the finish handler,
  after the sheet is populated and as it closes. `js/workout/session-review.js`
  (`buildSessionReview`, pure) computes the session's bests from the SAME
  canonical primitives the Strength screen uses — `isValidWorkingSet`,
  `estimatedE1rmForSet`, `isE1rmPr`/`E1RM_PR_EPSILON` — so a "new best" here can
  never be one the rest of the app disagrees with. Hidden entirely when nothing
  was beaten. The previous best spans archived program runs, so switching
  programs cannot hand out fresh records.
- **DONE — notes optional, and remembered where they were entered.** The sheet's
  notes field reads and writes `week.notes[day]`, the same store the cockpit's
  notes field uses, so the two can never hold different text for one session and
  the athlete is never asked twice on a blank field.
- **DONE — low adherence explains itself without blocking completion.**
  `completionPresentation` was returning one generic body for every finishable
  session — including one that completed everything, which was warned that work
  "will be treated as skipped" when nothing had been. Adherence now selects the
  explanation (complete / strength-complete / run-complete / partial) and never
  the availability of Finish. The partial wording states it is a normal session,
  not a failure.
- **DONE — discard scope unmistakable and recoverable.** The confirmation said
  "Clear today's log?" — wrong whenever another day was selected, and "Clear"
  is reserved by the shared vocabulary precisely because it states no scope. It
  now names the exact workout ("Discard Friday's Pull B + Easy Run workout?")
  and what is and is not affected. `snapshotDayWorkoutData` /
  `restoreDayWorkoutData` (beside the clear, so a field cannot be cleared
  without being captured) make it reversible, and the stored GPS route is
  deferred to the undo window's `finalize` — deleting it immediately would let
  Undo restore a run whose route was already destroyed.
- **DONE — the completed state does not dead-end.** The recap offered only
  "Done"; it now links to the exact record in history and to Progress.
- **Extracted while doing it:** `js/ui/undo-bar.js`. Activities and the cockpit
  share one undo DOM element, so two independent implementations would race for
  the same timer and strand each other's `finalize()` — an orphaned GPS route.
  One owner, `finalize` guaranteed to run exactly once.

### 2C. Running

**Status: DONE 2026-08-07.**

- **DONE 2026-08-07 — the live run has its own focused surface.** The cockpit
  run card enters a focus mode while a session is live (`run-session-active`):
  setup, manual distance/time/RPE entry, notes and the watch-import tile step
  aside so the session and its controls are what is on screen. Nothing is
  removed — `stopTracking` fills those same inputs, so they return holding the
  run the moment it ends.
- **DONE 2026-08-07 — elapsed time, distance, pace, GPS quality, pause/resume
  and Finish are the priority.** A live signal chip was added to both surfaces
  (cockpit + Quick Activity), and Pause/Finish were rendering at 38px, under the
  app's own 44px touch target — found by driving the surface, not by reading it.
- **DONE 2026-08-07 — the live run speaks the athlete's distance unit.** The
  tracker was the ONE surface in the app that did not convert: a miles athlete
  watched kilometres climb under a hardcoded "DIST (KM)" label, then saw the
  number change on Stop, because `stopTracking` fills the cockpit input in the
  display unit. `js/gps/active-run-display.js` is the shared model for both
  surfaces, and the browser check asserts the live figure and the saved figure
  are the same number.
- **DONE 2026-08-07 — a live run cannot be collapsed or reparented out of
  view.** `.run-collapsed` hides `.run-body-content` wholesale and a re-render
  applied it on any day with no scheduled run — precisely when an unscheduled
  run is being tracked. Reordering is skipped for the same reason: moving the
  node detaches the live Leaflet map from under the athlete.
- **DONE 2026-08-07 — acquisition, permission denial, background tracking,
  replay and partial-route states all read honestly.**
  `js/gps/run-notices.js` is the copy model; the rule it enforces is that a
  toast is for something that HAPPENED and is over, while every state here is a
  CONDITION still true after the message fades.
  - **Acquisition + signal**: searching / strong / fair / weak / no-signal /
    paused, graded from the LAST accepted fix, never the whole-run summary.
  - **Permission denial**: the three `GeolocationPositionError` codes were
    collapsed into one "GPS unavailable" message. They are now distinct, and a
    denial points at the setting only the athlete can change.
  - **Background tracking**: the web build states plainly that it stops when the
    app leaves the foreground; Android states that it keeps recording. Shown
    before the phone goes in a pocket, not discovered by losing a run. An
    unknown platform defaults to the weaker claim.
  - **Replay**: a recovered run says whether anything is MISSING — the one fact
    the athlete cannot work out themselves when the run disagrees with their
    watch. Rendered without sending the still-live session back to the start
    panel.
  - **Partial route**: "saved without its map" names what survived (distance,
    time, splits) instead of a vanished toast; a run that never had a route is
    not reported as having lost one.
- **DONE 2026-08-07 — fixed a dead end this work uncovered.** With location
  denied, Home Quick Start opened a full-screen Activity view holding nothing
  but "← Cancel": the web error path called `showPanel('start')` and that scope
  has no start panel. `startTracking` now returns `{ ok, reason }` instead of a
  bare boolean every caller ignored, and the notice is that screen's content.
  Retry repeats the same activity — a blocked walk must not return as a run.
- **DONE 2026-08-07 — a mid-run dropout no longer risks the session.**
  `onPositionError` while tracking returns after refreshing the signal, so
  recorded distance is never discarded over a transient loss.
- Use the user's distance unit consistently at every boundary. *(Live tracker
  done. The other two write boundaries already land on the canonical km store:
  the manual logger converts its input by the setting, and a FIT session's
  `total_distance` is parsed as kilometres to begin with.)*

### Acceptance

- A normal working set can be logged with one edit-and-complete sequence.
- Advanced controls never obstruct basic logging.
- No keyboard covers the active input or primary action.
- Changing exercise/day/session preserves user-entered work.
- Strength and running finish flows use the same interaction vocabulary.

## Phase 2D — Logger upgrade (planned)

**Status: L0–L4 done.** The logger has the truth fixes, set shapes, rest
overrides, plate line, timer persistence, `+ Drop` and the adaptive warm-up
ramp. The openGym logger was inspected as a reference for
CONCEPTS only. No openGym code, media or nested data shape is copied.

**Outcome:** the number the athlete types means what they think it means, and a
set can be a rep set, a hold, a carry, or a failure without lying to volume,
1RM, history or progression.

### Surface model — list, not one exercise per page
- **No page-per-exercise carousel.** openGym's version is built around a large
  exercise demo; without that media it would hide the session and add a swipe
  to every jump. Hevy's scrolling exercise list is the better reference.
- Keep the existing accordion: a numbered exercise rail (`1..N`) jumps between
  exercises, the active card expands, completed cards collapse to a summary,
  and Prev/Next at the card foot moves focus without hiding the rest.
- A deliberate "Focus" mode may come later as an optional layout; it is not the
  default and is not part of the first slice.

### Set-row contract
- Five columns only: **SET | PREVIOUS | WEIGHT | REPS | ✓**. The set number is a
  label, not a Log button; the tick is the single completion action. A blank row
  takes its visible target/ghost and then validates, as the checkbox already
  does.
- PREVIOUS is the real prior set for that row (`60×8`), or an em dash when there
  is none. It is never the prescription or a ghost.
- Completed rows read as one compact line; the active row is the only one with
  highlighted inputs. RIR/RPE appears after completion. Set type, load, rest
  after this set, note and remove live in the `⋯` sheet.
- Target: a working row no taller than ~52px, so a 390×844 cockpit shows the
  active exercise, its previous values and at least the first working set under
  the sticky session block.

### Settings model — simple but comprehensive
Three levels only. Session defaults live in Settings; per-exercise and per-set
options live in the `⋯` sheets. Nothing appears in two places.

**Settings → Training → Logging (session defaults)**
- Weight unit (kg/lbs) with an explicit Convert / Keep numbers choice.
- Dumbbell load default: **Each / Both**; one-arm work is detected, and an
  exercise can override it.
- Effort scale: **Off / RIR / RPE** (one scale, not one per set).
- Rest: auto timer on/off; compound / accessory / isolation tiers; warm-up rest.
- Auto warm-up ramp: off/on (rungs round to owned plates/dumbbells).
- Previous values: **Last / Best** under each exercise.
- New exercises start with: **Plan / Last session**.
- Plate hints: off/on (bar and plate inventory stay under Equipment).
- Keep screen awake; collapse completed exercises.

**Per-exercise `⋯` (only what that exercise needs)**
- Mode: Reps / Time / Distance.
- Load default: Weighted / Bodyweight / Assisted / Band.
- Weight meaning: Each / Both / Per side (auto-detected, overrideable).
- Rest: Use default / Custom / No timer.
- Warm-up: Auto / Own / None (only when the ramp is relevant).
- Note.

**Per-set `⋯`**
- Set type: Working / Warm-up / Drop / Failure.
- Load mode (the row-level version of the default).
- Rest after this set: default / custom / no timer.
- RIR/RPE after completion; note; remove.

**Deliberately not copied from openGym**
- Pyramid sets, tempo, per-side L/R sub-rows, per-exercise unit pins,
  per-exercise plate-loading overrides, cardio mode inside the strength logger,
  circuits/AMRAP player, animations/orientation/button-layout switches, custom
  sound packs, spoken cues, and warm-up/bodyweight volume toggles. These are
  either separate features, analytics settings, or complexity without a clear
  logging payoff.

### L0 — Truth fixes (first)
- **DONE 2026-11-20 — a first-ever row no longer labels the prescription as
  history.** `buildSetRow` defaulted `previousSetData` to the ghost target, so a
  new lift with a coaching/target weight rendered `Last 112.5kg × 6` above
  "First time logging this". The default is now null; only a real prior set
  renders the persistent Last line.
- **Unit switch needs an explicit decision.** Changing kg ↔ lbs must offer
  Convert the numbers / Keep the numbers and change the label (openGym's
  behaviour), never silently reinterpret stored loads. Convert every weight
  field before writing the new unit.
- Keep target, ghost and history visually separate: target is a prescription,
  ghost is an editable suggestion, Last is measured work.

### L1 — Load basis (the big one)
- Add an optional `basis` to a set/exercise: `total` (default legacy), `each`
  (a dumbbell pair; volume counts both) or `per-side` (one-arm; volume counts
  the one implement). One-arm/pair detection comes from the catalogue and the
  exercise name, never from guessing at entry time.
- Store `w` as ENTERED and stamp the basis used; old sets have no basis and keep
  exactly today's meaning (total, counted once). No retroactive rewrite.
- Centralise `effectiveLoad(set, exerciseName)` and use it in `setVolume`,
  e1RM, history, weekly aggregation and progression. The weight column label
  becomes `Each (kg)` / `Both (kg)` / `Per side (kg)`.
- **DONE 2026-11-21 — per-exercise Load default and Weight meaning.** The
  config sheet stores Weighted/Bodyweight/Assisted/Band and Each/Both/Per side;
  a blank row renders that default, and completion stamps the load mode/basis
  actually used. Logged sets are never rewritten. openGym plan prescriptions
  carrying a basis remain future import work.

### L2 — Set shapes
- **DONE 2026-11-21 — failure flag**; unrated failure reads as RIR 0.
- **DONE 2026-11-21 — timed holds (`sec`) and loaded carries (`dist`, metres)**
  are real set modes. The row swaps its second input to time/distance and the
  `⋯` sheet cycles Reps → Time → Distance. Volume stays weight × reps, so
  holds/carries add no invented tonnage; they still count as working sets.
  CSV import now preserves them instead of skipping them, and a carry name
  containing “walk” is not turned into a run.
- **DONE 2026-11-21 — `+ Drop` shortcut.** `appendDropSetRow` appends a separate
  `type:'D'` row after the prescribed sets, seeded from the last filled non-warm-up
  set: 80% load rounded to a loadable step (2.5 kg / 5 lb), same shape and reps,
  and the source's basis/load mode. It is hidden until a working set exists, and a
  bodyweight/band/assisted source keeps its load instead of inventing a discount.
  Rest-pause/cluster stay deferred until real use demands them.

### L3 — Rest and timer
- Surface the rest tiers that already exist but are hidden (compound/accessory/
  isolation), plus warm-up and next-exercise rest.
- Per-exercise and per-set rest overrides (`restSec`) with an explicit "No
  timer" value (0).
- Superset rounds rest once, on the longest member.
- Persist the running timer (`endsAt`) across reload/background; arm the
  Android notification at START, not only when the countdown happens to end
  while hidden. ±15s alongside the current adjustment.

### L4 — Plates and warm-ups
- Inline per-set plate line (per side) with a "short" warning and delta chips
  between consecutive loads; bar weight per equipment type.
- **DONE 2026-11-21 — warm-up rungs adapt to the equipment and the movement.**
  Dumbbell lifts now ramp on the profile's owned ladder (each rung rounds DOWN
  to a bell the rack has, and an unconfigured ladder produces no ramp rather
  than barbell math). `rampSetsFor` gives compound lifts the three-rung
  40/60/80 ladder and single-joint work two rungs (50/75%); bodyweight-only
  movements never ramp because there is no external load to build up.

### L5 — Polish
- Per-set note (140 chars), RIR/RPE display choice, planned-vs-last prefill
  choice. No new account, sync or backend surface.

### Acceptance
- A 2 × 20 kg dumbbell set at 8 reps counts **320 kg** volume with basis
  `each`, **160 kg** with `total`; a one-arm row counts once. Existing logs
  keep their stored meaning.
- A timed hold or carry is loggable and importable without inventing reps.
- A failure set contributes RIR 0 unless the athlete rated it.
- A running rest timer survives a reload and alerts when backgrounded.
- Every new setting is reachable from Settings or the exercise config.

## Phase 3 — Progress and analytics redesign

**Status: COMPLETE except readiness-component details, which need a persisted
readiness history (see 3D) and are deferred to a data-model change.**

**Detail screens re-audited 2026-08-09 — no change warranted.** Every analytics
context renders lean (22–108 nodes, 406–900px) with no placeholder `--` tiles,
and the dense load-model dashboard already sits behind an opt-in Stats tab as 3B
requires. A proposed reorder of the Strength detail was withdrawn: it rested on a
measurement taken from the wrong element. Render the context by name and count
before reopening this.

**Outcome:** Progress turns training history into understandable decisions.

### 3A. Progress landing page

Create four primary domains:

1. **Consistency** — sessions completed, planned versus performed, and streak
   context without shame.
2. **Strength** — comparable lift progress, volume, and muscle set credits.
3. **Running** — distance, pace, duration, and performance trends.
4. **Recovery & Load** — readiness inputs, training load, and balance.

Each domain shows one headline, one trend, one interpretation, and one link to
detail. Optional fasting analytics appear only when the user enables fasting.

- **DONE 2026-08-04:** The hub is no longer a static index of eight equal links.
  `js/analytics/progress-landing.js` (pure model) and
  `js/analytics/views/view-progress-hub.js` (presentation) render the four
  domains above, each with a headline, a like-for-like comparison, one
  plain-language interpretation and one route to its evidence.
- [x] Consistency exists as a first-class domain for the first time, built from
  real stamped dates so archived activations still count.
- [x] Hybrid Score demoted to a secondary destination (optional synthesis).
- [x] Fasting appears only for profiles with an active or completed fast.
- [x] Review is owned by the Consistency card alone — the duplicate secondary
  entry to the same screen was removed.
- [x] **DONE 2026-08-04:** domain cards now carry a labelled trend sparkline
  where an honest series exists — Consistency (training days, 8 weeks),
  Strength (the named lift's own e1RM, 12 weeks, same-exercise) and Running
  (the metric engine's weekly points). Recovery has no trend, because
  readiness keeps no history and a fabricated flat line would be worse than
  none. Fixed `spark()` while doing it: a constant series was pinned to the
  baseline, so a steady 3 sessions a week rendered identically to zero.

**Volume Guide (MEV) — DONE 2026-08-04.** The guide was the weakest analytics
surface: buried under Strength → Stats, drawn as one unlabelled bar stacking
four overlays, and described in vocabulary rather than facts.

- [x] Unified onto the single `classifyVolume` landmark classifier. The module
  had been re-implementing weaker thresholds of its own, so the guide and the
  muscle landmark report could describe identical volume differently.
- [x] Rows now carry the full MV/MEV/MAV/MRV scale and draw against an axis that
  runs to the usual ceiling, with the landmarks labelled. Previously the band
  collapsed to min–max and discarded MRV, so 30 credits against a ceiling of 26
  looked identical to a merely productive week.
- [x] Statuses state facts and distances — "4 credits below the 8–18 typical
  range", "26 credits is the usual weekly ceiling" — replacing "Below general
  reference" / "Covered". Guidance never becomes a prescription; a browser
  assertion fails the build if any status starts instructing.
- [x] Focus tab sorts by what needs attention (below range, then above ceiling,
  then in range).
- [x] Priority selects moved off the 19-row default list into their own
  Priorities tab.
- [x] Summary splits into in-range / below / above-ceiling / not-started, and
  the four buckets always sum to the focus count.
- [ ] Deferred by owner decision: per-muscle multi-week corridor charts
  (`muscleVolumeCorridor` exists but is barely surfaced) and any review of the
  landmark values themselves.

### 3B. Metric hierarchy

Classify every metric:

- **Headline:** useful to most users and actionable.
- **Supporting:** explains a headline.
- **Advanced:** useful to an informed subset.
- **Diagnostic:** visible only when explaining a model.
- **Remove/merge:** duplicates another metric or has no clear action.

Initial recommendations:

- Promote completed sessions, same-exercise estimated 1RM trend, weekly running
  volume, best sustainable pace, and readiness confidence.
- Keep CTL/ATL/TSB and formula-level values behind explanations.
- Treat Hybrid Score as an optional synthesis, not the sole definition of
  progress.
- Merge “Gym Performance”, “Strength Stats”, and overlapping strength
  destinations into a clearer Strength Progress hierarchy.
- Use Training Load and Recovery as related but distinct concepts.

### 3C. Detail-screen contract

Every metric detail includes:

- plain-language title and current value;
- date range and comparison basis;
- accessible trend visual;
- “What changed” summary;
- exact contributing activities;
- “How this is calculated” disclosure;
- honest empty, sparse, partial-week, and permission-limited states.

### 3D. Remaining model work

**Status: SUBSTANTIALLY DONE 2026-08-04 — one item deliberately not attempted.**

- [x] **Strength Performance on calendar-dated, same-exercise e1RM + exact
  evidence.** Satisfied by `strength-calendar.js` / `calendarStrengthSummary`
  (same-exercise only, identity = the lift's bare-string name) plus
  `strength-detail.js`'s evidence rows. Verified during the audit below rather
  than rebuilt.
- [x] **Recovery details** for sleep, resting HR, HRV and steps —
  `js/analytics/recovery-detail.js` + `views/view-recovery-metric.js`. Soreness
  and mood were added alongside them.
- [ ] **Readiness COMPONENTS remain undone, and not by oversight.** Readiness is
  computed on demand and no history is persisted, so a component detail would
  have no series to show. Giving it one means persisting a readiness history —
  a data-model change with sync and migration consequences, which does not
  belong inside a presentation phase. Deliberately deferred, not forgotten.
- [x] **Projection sample-size/confidence treatment** — `trendQuality` grades
  each projection on sample count AND fit, and the horizon it may claim is
  capped by that grade.
- [x] **Calendar-week/program-week audit.** Result: `running-detail.js`,
  `strength-detail.js` and `strength-volume-detail.js` contain ZERO genuine
  `state.currentWeek` reads (their `currentWeek` mentions are local period
  parameters). The only real reads are `logged-days.js`'s `resolveSlotDate`
  pair, which legitimately owns the legacy program-slot mapping used when
  writing an activity back to a program day. `tests/analytics_calendar_guard.js`
  now covers five further modules so this stays true; the extension was verified
  by planting a violation and confirming it fails.
- [x] **Edit/delete/import propagation** — `tests/analytics_propagation.test.js`
  mutates state in place (the same object identity the app mutates) and asserts
  every model recomputes: deleting a workout, editing a set weight, correcting a
  DATE so work moves week, importing a run, importing wellness readings, and
  coaching projections losing confidence as history is removed.

### Acceptance

- A non-expert can explain the main trend after reading one screen.
- No default screen requires knowledge of analytics acronyms.
- Every recommendation links to its evidence.
- Partial weeks compare like-for-like elapsed periods.
- Zero, sparse, or missing data never produces false precision.
- No new analytics metric is added without an audience and action statement.

## Phase 4 — Plans, exercise discovery, and editing

**Status: 4A, 4B and 4C COMPLETE (2026-08-07)** — recommendation engine,
active-plan lead, chip/collection overload, compare, the programme-detail
decision order with a real "Who it's for", Simple | Advanced progression editing,
and one undo across every plan-changing editor action. **4D (exercise metadata)
is the only Phase 4 item left.**

**Outcome:** choosing and changing training feels guided rather than
catalogue-driven.

### 4A. Plans landing page

- **DONE 2026-08-07 — leads with the active plan, and the plan it describes is
  the one the athlete is actually in.** The banner was already first on the
  screen, but it read the programme TEMPLATE and nothing else, so it announced
  "Today: Push A" over a session that was already finished, in progress, or
  performed on another day — Plans and Home disagreed about what to do next, and
  Plans was the one that was wrong. `js/programs/active-plan-banner.js`
  (`buildActivePlanBanner`, pure) reads the same canonical primitives Home's
  Today card and the workout picker read — `evaluateSessionCompletion`,
  `explicitSessionStatus`, `activeOneOffSession`, `buildProgramSessionChoices` —
  in the same precedence order, so the two surfaces cannot drift:
  - an unfinished **one-off** session outranks the plan, as on Home; offering a
    programmed day first would have quietly dropped the one-off pointer;
  - a **part-logged** day resumes on ITS day, not today;
  - a **finished** day reads "Completed today" and names what is next;
  - a **rest** day names the next real session by weekday — the old card said a
    bare "Next", which told the athlete nothing about when;
  - "still to come this week" stops at Sunday. The old forward scan wrapped, so
    on a Saturday an unlogged Monday was presented as upcoming.
- **DONE 2026-08-07 — "Continue" now carries the day it means.** It dispatched a
  bare tab switch, so it opened the cockpit on whatever day was last selected
  THERE. It now emits the same day-carrying actions Home does
  (`select-program-workout` / `start-today-workout` /
  `open-program-workout-picker`); the browser check parks the cockpit on Friday,
  presses Resume on Plans, and asserts Monday opens. `continue-active-program`
  and the `library:continue-training` event are gone with it.
- **DONE 2026-08-07 — one progress number, and progress that actually moves.**
  The plan percentage was printed three times (ring, bar, footer text) and only
  changes when the program WEEK does, so the card looked identical after a
  session as before it. It is now stated once, with its basis on the ring's
  accessible label ("25% of the plan complete · 2 of 8 weeks finished" — the
  ring had no label at all), beside this week's real count ("1 of 3 sessions done
  this week").
- **DONE 2026-08-07 — the leading card is reachable and hittable.** It was a
  `div` with a `data-action` and no `role`/`tabindex`, so the first thing on the
  Plans screen could not be operated by keyboard, and its only button rendered at
  31px against the app's own 44px target.
- `tests/active_plan_banner.test.js` (12 cases, including one asserting Home and
  Plans agree state-for-state) + `scripts/plans-active-banner-browser-check.mjs`.
- **DONE 2026-08-07 — three to five recommendations with explicit "why it fits"
  reasons.** They were neither personalised nor reasons. `scoreForUser` read
  popularity, completionRate, rating, `featured` and `author.type` — catalogue
  constants identical for every athlete — plus the active program id and a
  beginner boost; it never read `fitnessGoal`, `fitnessLevel`, `equipmentTier`,
  `equipment` or `weightGoal`, all of which onboarding collects. A dedicated
  advanced runner with no kit and a beginner with a full gym received
  byte-identical suggestions under the heading "Based on your training".
  `js/programs/recommendation-fit.js` now scores goal, level, equipment, weight
  goal and *actual recent training frequency*, and every card states a reason
  that is true of that athlete. Editorial signal survives only as a tiebreaker
  that can never promote an unfitting programme or appear as a reason. When
  nothing personal matches, the row does not render — an empty row is honest,
  an invented one is not.
- **DONE 2026-08-07 — the recommendations state their basis, correctable in
  place.** "Ask only for missing information" turned out to be unreachable as
  written: `settings` ships with `fitnessGoal: 'hybrid'`, `fitnessLevel:
  'intermediate'`, `equipmentTier: 'gym'` already seeded, and
  `shouldShowOnboarding` auto-completes onboarding for anyone with stored data
  (`_hadStoredState`) **without asking anything**. So nothing is ever "missing",
  and an upgrading athlete has never answered these questions while the row
  tells them it was built on *their* goal. Nothing in state distinguishes an
  assumption from a choice. The row now names what it used
  ("Hybrid · Intermediate · Full gym") in a collapsed disclosure, and one tap
  corrects it — writing the SAME settings fields the Settings screen owns, so
  the two can never disagree. A prompt for missing values was built first and
  discarded when it proved to be dead code.
- Make Browse all secondary but complete. *(Already complete: all 58 programmes
  are reachable through the category chips — see the corrected note below.)*
- **DONE 2026-08-07 — chip and collection overload cut, and recommendations now
  actually lead.** Measured before changing anything, the default Discover surface
  carried **36 chip controls** — 16 categories and 5 levels at the top, plus the
  same 15 categories AGAIN in the Browse-all grid — above a 220px `featured`
  carousel, with the personal recommendation row starting 651px down.
  - The filters are the tool for browsing, so they now render only while browsing
    (`isBrowsing()`); picking a category from the Browse-all grid enters that
    mode, and "All" leaves it. Default-mode chips: **36 → 15**, drawn once.
  - The editorial carousel moved BELOW everything personal. It is `featured` —
    identical for every athlete — and the recommendation rules already keep
    editorial out of the personal score and out of the stated reasons; letting it
    own the top of the screen contradicted them just as plainly. Hero: y415 → y1465.
  - The recommendation row is now the first row on the surface, after the active
    plan itself: **y651 → y327**, inside the first viewport.
  - Deliberately unchanged: the last-used filter still persists across reloads, so
    an athlete who left mid-browse returns to it. That is existing intended
    behaviour and reversing it is a separate decision.
- **DONE 2026-08-07 — compare states its numbers.** The two-programme,
  seven-consistent-field comparison already met this bullet, so nothing was
  rebuilt. But its "training focus" bars were bare coloured strips with no value,
  no scale and no accessible name, while every stat row beside them stated its
  value — the one part of the comparison that is a CHART could not be read at all
  by a screen reader. Both values are now printed and each row carries an
  accessible summary. The compare modal had no browser coverage at all; it does now.

### 4B. Programme detail

**Status: DONE 2026-08-07** (with one bullet consciously adapted — see below).

- Present in this order:
  1. who it is for;
  2. weekly commitment;
  3. equipment fit;
  4. sample week;
  5. progression;
  6. full plan;
  7. Start or Customise.
- Remove repeated stats and decorative labels that do not affect a decision.
- Keep preview/logger prescription parity.

**DONE 2026-08-07 — the page answers "who is this for", which it previously could
not answer at all.** The closest it came was a marketing tagline and a "What
you'll achieve" list, neither of which knows anything about the athlete reading
them. `js/programs/detail-fit.js` (`buildWhoItsFor`, pure) leads the page with:

- an **audience line** about the PROGRAMME, from its authored level ("Written for
  new lifters and anyone rebuilding a base") — true whoever is reading it;
- a **verdict** and reasons for THIS athlete, from the same `programFit` scoring
  the Plans recommendations use, so a programme cannot be called fitting on one
  surface and unfitting on the other. The verdict follows the personal SCORE, not
  the count of reasons — three weak matches beside one disqualifying caution is
  not a fit;
- the **cautions**, which the recommendations row deliberately never shows. The
  row drops an unfitting programme rather than caption it; someone who opened
  this page needs to know what it will cost them. Real output for an intermediate
  athlete on StrongLifts: *Fits, with caveats · ✓ Matches your strength goal ·
  ✓ Uses only equipment you have · ! Easier than your intermediate level.*
- An athlete who has answered nothing gets the audience line alone. No verdict,
  no invented match — the same rule 4A applied to the recommendations row.

**DONE 2026-08-07 — order and duplication.** Measured before and after at 390px:

| Section | Before | After |
| --- | --- | --- |
| Who it's for | *absent* | y369 |
| Weekly commitment | y369 | y516 |
| Equipment fit | inside the Overview tab | y582 |
| Sample week | y707 | y900 |
| Full plan (tabs) | y1664 | y1857 |

- Equipment was promoted out of the Overview tab and now states **fit**, not just
  a kit list: missing items are marked, and the heading says "You have the kit" or
  "N items missing" so colour is never the only signal.
- The decorative tag row lost its **difficulty tag** (the stats row already has a
  Level column, and the fit verdict now leads with it) and its **equipment-tier
  tag** (the equipment section directly above names the actual kit and whether you
  own it). Goals remain. Verified in the browser: zero of each.

**ADAPTED, not skipped — Start/Customise is not last.** 4B lists it seventh, but
the page measures 2,547px; putting the primary action at the bottom would trade
one hierarchy problem for a worse one, and "one obvious primary action" outranks
strict list order. It now sits immediately after the three fit answers (who it's
for, commitment, equipment) and before the deep material (sample week,
progression, full plan) — the decision information comes first, which is what the
ordering was for. Recorded as a decision rather than left as a silent gap.

### 4C. Builder

- Introduce **Simple** editing for name, days, exercises, and broad progression.
- Keep **Advanced** editing for weekly targets, deloads, and future per-lift
  prescriptions.
- Make day selection, reorder, replace, copy, rest-day conversion, and preview
  feel direct and reversible.
- Do not introduce normalised per-lift prescriptions until an ADR covers
  migration, old workout history, exports, sync, and rollback.

**DONE 2026-08-07 — Simple | Advanced progression, and the ADR gate untouched.**
Name, days and exercises were already Simple editing; the gap was "broad
progression". The only way to say *make this get harder* was the per-week grid —
three inputs times every week, so **36 fields on a 12-week plan before the
programme exists**.

- The Progression tab now opens on **Simple**: three shapes (`steady`, `volume`,
  `intensity`) plus a deload cadence (none / every 4th / every 6th).
  `js/programs/progression.js` gained `planProgressionShape` /
  `applyProgressionShape` / `restoreProgression` / `describeProgressionPlan`, all
  pure.
- **Nothing is written until Apply.** Choosing a shape only re-plans, and the
  block is described in one sentence first — "3 sets · 8-10 reps across 3 training
  weeks · 1 deload week (4)". Rewriting every week at once is not something to do
  to someone silently.
- **Apply hands back a real Undo** (a deep snapshot, not a live reference), which
  is 4C's "direct and reversible" for the one edit that touches the whole block.
- The shapes ramp from the athlete's OWN week-1 values, not fixed constants, and
  a deload never consumes a step of the ramp it exists to recover from.
- **Advanced is unchanged** and still owns per-week sets/reps/phase/deload.
- **No new stored field.** Shapes write the same `weeklyVolModifiers` the grid
  writes, so the ADR gate on normalised per-lift prescription DATA is not
  approached, let alone opened.
- **Pre-existing defect found by driving it:** the Advanced week rows had
  sub-target buttons — `Copy W-1` at 36px and the deload toggle at 40px, against
  the app's 44px standard. They were never measured because the editor check only
  ever looked at the Schedule tab. Both now use `--touch-target`, and the check
  visits Advanced.

**DONE 2026-08-07 — one undo for every plan-changing edit, and three
confirmation dialogs removed.** Interaction principle 5 prefers Undo over
repeated confirmation, and the builder had the dialogs *without* the Undo: remove
an exercise, wipe a day to rest, or copy over a planned day each cost a modal and
still left the mistake permanent.

- `captureProgramDraft` / `restoreProgramDraft` (`editor-model.js`, pure) snapshot
  the whole editable plan — `days` + `weeklyVolModifiers` — rather than the one
  field an action touches. A single shape is impossible to get subtly wrong per
  action, and the plan is seven days and a week table. **The snapshot is the PLAN
  ONLY**: logged workouts live in `state.weeks` and are never captured, so an undo
  can restore a template without ever rewriting training history.
- One strip, above the section body so it is visible from any tab, naming the
  edit ("Removed Bench Press", "Monday is now a rest day"). Covers remove, add,
  replace, reorder, rest-day, copy-day and the progression apply — the
  progression-only undo added earlier in the day was folded into it.
- The confirmations on remove / rest-day / copy-day are **gone**. A dialog asks
  before the fact and still leaves the mistake permanent; Undo answers the case
  the dialog was actually protecting against.
- **A dead control, found by driving it:** the day card's "Make rest day" /
  "Add training" toggle carried no `data-day`, and both handlers are guarded by
  `&& day` — so that button had **never done anything**, on any day, since it was
  written. It works now, and the check clicks it.

### 4D. Exercises

- Complete instructions, difficulty, safety notes, muscles, movement, and
  equipment for the remaining catalogue in reviewed batches.
  **Batch 2 shipped 2026-08-07 — the 16 most-programmed lifts, now 32 of 155.**
  `muscles` / `movement` / `equipment` are complete across the catalogue (which is
  what made muscle browsing possible); `instructions`, `difficulty` and
  `safetyNotes` are the authored half and stood at 16 of 155.
  - The batch was chosen by **real usage across the programme catalogue**, not
    alphabetically: Back Squat (41 programme references), Barbell Bench Press
    (31), Barbell Row, Lateral Raise, Conventional Deadlift, Romanian Deadlift
    (26 each), and down through Pull-Up, Chin-Up, Leg Press and Barbell Curl.
    These are the lifts an athlete actually meets in the cockpit.
  - `tests/exercise_catalog.test.js` now guards the SHAPE, so a later batch cannot
    ship half-filled: an entry with instructions must have a difficulty from
    `EXERCISE_DIFFICULTIES` and at least one safety note, and every line must read
    as a sentence (20–160 chars, capitalised, terminated). An exercise that
    explains how to do it without saying what to watch for now fails the suite.
  - The `EZ()` helper was renamed `REVIEWED()` — it was never EZ-bar-specific,
    only first used there.
  - **Batch 3 shipped 2026-08-07 — 48 of 155.** Same selection method (next 16 by
    programme usage): Plank, Rear-Delt Fly, Face Pull, DB Shoulder Press, Lat
    Pulldown, Front Squat, Band Face Pull, Push-Up, Dip, Incline DB Curl, Hanging
    Leg Raise, Close-Grip Bench, One-Arm DB Row, DB Lying Leg Curl, Leg Curl,
    SkiErg.
  - **Batch 4 shipped 2026-08-09 — 64 of 155.** Same selection method: Chest-
    Supported DB Row, Ab Wheel Rollout, Farmer Carry, Skull Crusher, DB Curl,
    Reverse Lunge, Incline Barbell Bench, Overhead Triceps Extension, Cable Row,
    DB Romanian Deadlift, Band Leg Curl, Barbell Standing Calf Raise, Seated Calf
    Raise, Burpee Broad Jump, Sled Push, Wall Ball. **This clears every exercise
    referenced more than once by the programme catalogue** — the remaining 91 are
    each used 0–1 times, so batch 5 onward is long-tail coverage rather than
    lifts an athlete is likely to meet in the cockpit.
  - **91 entries remain.** Safety notes are a claim shown to someone loading a
    barbell, so batches stay small enough to read in a PR rather than being
    bulk-generated. This content is conservative, standard gym guidance offered
    FOR REVIEW, not as expert instruction. Coverage past roughly the top 30 lifts
    has sharply diminishing value — stopping is a legitimate outcome, and the
    remaining entries degrade gracefully (the detail sheet simply shows less).
- **DONE 2026-08-07 — primary-muscle browsing, in six training words.**
  `MUSCLES` holds 19 anatomical keys, which is exactly the clutter this bullet
  warns against — a picker with nineteen chips is worse than no muscle filter.
  `MUSCLE_GROUPS` (Chest / Back / Shoulders / Arms / Legs / Core) covers every
  anatomical key exactly once, and `primaryMuscleGroups` claims a group only on
  FULL credit: filtering on any involvement returns 21 exercises for glutes
  against the 8 that actually train them, and a list answering "what can I do for
  glutes" with Bench Press is not a filter. Live in both pickers (workout library
  and builder), composing with search and equipment.
  - **A mislabelled control, found on the way:** the filter beside it was labelled
    "Filter by muscle group" / "All muscle groups" while filtering
    push/pull/legs/core/conditioning — movements, not muscles. It now says
    "All movements".
  - Conditioning movements with no single primary muscle (Burpee, Kettlebell
    Swing, Rowing, SkiErg) are NOT forced into a group; they stay reachable with
    no muscle filter set, and a test asserts it.
  - Custom exercises carry no catalogue muscle data, so they are withheld while a
    muscle filter is active — the same rule the category and equipment filters
    already followed — and stay first-class otherwise.
- Preserve distinct identities for materially different equipment variations.
- Consider favourites and recent exercises only if they reduce repeat search.
- Keep custom exercises first-class and clearly identified.

### Acceptance

- A user can reach a suitable plan without browsing all 57.
- Plan recommendation reasons are understandable and correct.
- Common programme edits require no knowledge of the storage schema.
- Exercise search, filters, details, aliases, and custom entries behave the same
  in workout and programme flows.

## Phase 5 — Coaching and personalisation

**Status: LATER**

**Outcome:** the app adapts its presentation and advice without becoming opaque.

- Let users choose the domains they care about: strength, running, recovery,
  fasting, body weight, and advanced load metrics.
- Hide irrelevant optional surfaces while keeping them recoverable in Settings.
- Turn Morning Briefing into one recommendation with evidence and one action.
- Remember dismissed or repeatedly ignored prompts locally.
- Make recommendation confidence explicit.
- Improve goal-aware coaching only when the underlying evidence is sufficient.
- Investigate personal volume baselines after at least 6–8 stable weeks of data;
  do not label general ranges as personal limits.
- Keep all coaching deterministic or inspectable unless a future product
  decision explicitly changes that rule.

## Phase 6 — Visual system, accessibility, and performance

**Status: CONTINUOUS**

These are part of every phase, not a final polish pass.

### Visual system

- Establish a small spacing scale and use it consistently.
- Reduce unnecessary nested cards, borders, badges, and uppercase micro-labels.
- Increase minimum body/metadata legibility where the current dense style falls
  below comfortable mobile reading.
- Standardise headers, section spacing, cards, list rows, inputs, segmented
  controls, bottom sheets, dialogs, toasts, and empty states.
- Keep colour semantic: orange for restrained emphasis, red for destructive or
  genuine danger, green for completion/success, blue for information/action.
- Use motion to explain continuity, never to delay interaction.

### Mobile viewport correctness

**Status: SAFE-AREA SYSTEM DONE 2026-08-06.** Split out of the accessibility
bullet below, because "test safe areas" had been true on paper while the app
shipped controls underneath the Android status bar for months.

- **DONE 2026-08-06:** `--safe-top` / `--safe-bottom` tokens
  (`css/styles.css`, beside `--touch-target`) consult BOTH inset sources, and
  every top-anchored surface pads from them: `.view-container` (all five
  destinations), `.modal-overlay`, `.ob-step`,
  `.migration-recovery`, `.week-nav-bar`, plus bottom clearance on
  `.bottom-sheet`, `.profile-customiser-sheet` and `.fasting-sheet`.
- **DONE 2026-08-06:** `scripts/safe-area-browser-check.mjs` publishes a
  non-zero inset the way the Android shell does — the first check in the suite
  to do so, and the reason this class of defect was previously invisible.
- **DONE 2026-08-06:** `CACHE_NAME` now carries a content hash, so a CSS-only
  fix actually reaches installed PWA clients.
- [ ] Remaining: `--app-safe-bottom` has no publisher in `MainActivity`, so
  bottom clearance still relies on `env()` alone. Add it if a gesture-bar
  overlap is observed on device; the CSS side already consumes it.
- [ ] Remaining: landscape and keyboard-open layouts are not yet covered by the
  safe-area check.

### Accessibility

- **DONE 2026-08-09 — 44px targets are now MEASURED, not asserted in markup.**
  `tests/accessibility.test.js` greps `index.html`, which only ever sees the
  static shell. This app renders most controls from JS template literals, and
  every offender found lived there — invisible to the static test:
  - `.hero-dot-btn` **5×5px** (a 25px² target, the smallest control in the app)
    and with no accessible name at all;
  - `.wfg-tab` 19px tall, `.collection-see-all` 11px, `.wfg-arrow` 28×28,
    `.create-cta-btn` 32px, `.lib-tab` 33px, `.wfg-detail-link` 30px,
    `#progSearchInput` 42px.
  - `scripts/touch-target-browser-check.mjs` drives all four destinations and
    measures the EFFECTIVE hit area: **23 controls under 44px → 2**, and
    **3 unnamed → 0**, out of 145 visible controls.
  - It measures REACHABILITY, not CSS. Each control is scrolled into view and
    probed with `elementFromPoint` at the edges of its claimed hit area, so a
    hit area cropped by an `overflow: hidden` ancestor or stolen by a later
    sibling is caught. Two traps found while building it: a point outside the
    viewport is UNKNOWN, not unreachable (one pair of In Focus week arrows lives
    at x≈615 in a horizontal scroller and every probe against it returns null);
    and without `scrollIntoView` almost everything is below the fold, so every
    probe returns null and the check silently degrades to trusting the CSS.
  - Two mechanisms, deliberately distinct: `min-height: var(--touch-target)`
    where the box can grow, and a new `.hit-target` utility (`css/styles.css`)
    where the visual size is deliberate — it grows a centred `::after` that
    takes the taps while the component looks byte-identical.
  - The remaining 2 carry a documented geometric floor: a carousel dot whose
    pitch is 10px (a 44px-wide hit area would overlap its neighbours and make
    the first two dots UNREACHABLE — worse than a small target), and one of
    seven day columns in a 390px chart. `tests/touch_target_exemptions.test.js`
    keeps that list to at most three, requires each entry to state arithmetic
    rather than a preference, and fails if the 44px minimum itself is lowered.
- **DONE 2026-08-09 — the walk now covers the in-session cockpit and its
  modals**, which is where an athlete actually spends a session and where the
  densest controls live. Coverage went from **145 controls to 895**.
  - Both accessible-name defects were in the SET ROW, the app's core logging
    interaction: the reps input was unnamed while the weight input beside it
    carried `aria-label="Effective load for set N"` — one was labelled and the
    other missed — and the completion checkbox's only name was a `✓` glyph
    inherited from its wrapping label. A screen-reader user logging a set could
    not tell weight from reps.
  - Six undersized cockpit controls fixed: `.run-pace-input` (21px),
    `.gps-start-btn` (29px), `.wk-clear-link` (35px), `.subview-back-btn` (37px)
    and the three run inputs (41px). These are reached mid-workout, one-handed,
    which is the worst case a 44px target exists for.
  - Three unnamed text inputs in the pickers (`elSearchInput`,
    `customExerciseTextInput`, `swapCustomInput`) had placeholders only.
  - Each modal must actually OPEN before it is measured — the opener is asserted,
    so a selector that stops matching FAILS rather than silently contributing
    nothing. Verified by introducing a typo in one opener.
- **DONE 2026-08-09 — the live-run surface and onboarding are walked too.**
  Coverage is now **875 controls across 12 surfaces**.
  - The live-run map's zoom buttons ship from **Leaflet at 30×30** and are
    injected at runtime, so they appear in no markup in this repo and nothing
    static could ever have seen them. They are real controls on the one surface
    operated while the athlete is moving. Third-party defaults do not get an
    exemption; they are now 44×44.
  - Leaflet's required credit link IS exempt (49.5×14) with the arithmetic: it is
    not an operable control, and a 44px-tall credit bar would cover a fifth of a
    220px map. The zoom buttons in the same map are not exempt.
  - New rule in the walk: a COVERED control is not that surface's control. While
    onboarding is up, Home is still `.view-container.active` underneath it, so
    its week arrows were measured and — correctly — found unreachable through the
    overlay. That is not a defect in the arrows. The same rule stopped every
    modal from double-counting the cockpit behind it (add-exercise 383 → 359
    controls), so the totals are now honest rather than merely large.
- Maintain 44px targets and zoom support.
- Test TalkBack, keyboard, Switch Access, focus return, Android Back/Escape,
  reduced motion, light/dark contrast, landscape, and 200% text.
- Ensure charts have meaningful summaries and interactive data has a non-visual
  equivalent.
- Avoid noisy live regions and unlabeled icon controls.

### Performance

**BASELINES ESTABLISHED 2026-08-09** — `scripts/performance-baseline.mjs`
(`npm run perf:baseline`), in the browser suite.

- **The measurement found a real defect on its first run.** `index.html` loaded
  the Google Fonts stylesheet as a plain render-blocking `<link>`, under a
  comment claiming `display=swap` kept first paint fast. It does not:
  `display=swap` governs how the font FILE swaps in, while the stylesheet itself
  blocks rendering until it loads **or fails**. On any start where
  `fonts.googleapis.com` is unreachable — which is EVERY offline start of this
  PWA — first contentful paint measured **12,656ms, of which that one request was
  12,530ms**. Fully cached, and the app painted nothing for twelve seconds
  waiting on a font it did not need. Now **280ms**. The assumption was written
  down, it was plausible, and it was wrong; that is the entire argument for
  measuring rather than reasoning.
- Fix is CSP-safe: `media="print"` makes the link non-blocking and
  `js/font-css.js` (classic, external — the CSP forbids inline script, including
  `onload`) flips it to `all` on load. A `<noscript>` keeps the blocking link for
  script-less clients. Verified the font still APPLIES when reachable, not just
  that paint got faster.
- **A second bug, introduced by that fix and caught before merge:**
  `js/font-css.js` was not precached, because the generator walked the module
  graph from `js/app.js` and nothing *imports* a classic `<script>`. It would
  have 404'd offline, leaving the stylesheet at `media="print"` forever and the
  brand font permanently unapplied — on exactly the start the precache exists to
  serve. `computeRequiredAssets` now takes every script root, and
  `tests/precache_manifest.test.js` derives the roots FROM `index.html` rather
  than a second hand-written list.

Measured baseline (this container; ~3× slower than CI, and neither is a phone):

| scenario | new athlete | 5 years | 5 years, offline |
|---|---|---|---|
| first contentful paint | 204ms | 152ms | 140ms |
| cold start | 863ms | 1,000ms | 1,086ms |
| warm start | 854ms | 1,087ms | 1,183ms |
| Train / Progress / Plans | 117/101/124ms | 373/247/107ms | 343/298/115ms |
| open workout | 109ms | 430ms | 407ms |
| filter 155 exercises | 25ms | 31ms | 23ms |
| active-view DOM nodes | 218 | 224 | 224 |
| JS heap | 11.5MB | 16.1MB | 16.1MB |

**Budgets are asserted only where the number does not move with the machine:**

- first contentful paint under 3s (measured ~0.2s; the defect signature was
  12.6s) — a guard on render-blocking, not a speed target;
- the active view renders no more than 1.35× the nodes with five years of
  history than with one week (measured **1.03×** — the DOM is genuinely bounded,
  so nothing renders per-record);
- the app renders with every external host blocked.

Wall-clock is REPORTED, never asserted: this container is ~3× slower than CI and
neither is representative hardware, so a millisecond budget would be flaky or
useless. The table is for same-machine comparison, which is the only comparison
it supports.

- [ ] Remaining: no measurement yet on a real device, which is the only place
  "representative hardware" is true. `[You]` — the harness prints the same table
  against a deployed build.
- Optimise only demonstrated bottlenecks.
- Prefer bounded DOM, keyed updates, deferred optional work, and smaller modules
  without weakening offline behaviour.

### Maintainability

- **STARTED 2026-08-09 — the injected context is extracted, which is what the
  split was blocked on.** `js/workout.js` held its six app accessors
  (`_getState`, `_getSelectedDay`, `_getDays`, `_saveState`, `_switchTab`,
  `_scheduleSave`) as module-local `let`s set once by `initWorkout`. Any module
  carved out of the file still needs them, and its only route was to import
  `workout.js` — which would import the new module back. ES modules tolerate that
  cycle, but it makes initialisation order load-bearing, which is a poor
  foundation for a refactor whose purpose is to make the file safer to change.
  `js/workout/context.js` now owns them and both sides depend on it, so the graph
  stays a tree.
  - **A "pure move" nearly shipped a behaviour change.** Two guards read
    `if (!_getState || !_getSelectedDay) return;` as a readiness test. Once the
    accessors became wrapper functions they were permanently truthy, so
    `renderWorkout` and `refreshSessionOutline` would have run before the app
    wired anything instead of bailing. `workoutContextReady()` exists for exactly
    that and both guards now use it. Worth remembering that "move, don't change"
    is not automatically true once the shape of the thing being moved changes.
  - The precache guard added earlier the same day caught the new module before it
    could 404 offline — the ratchet paying for itself within hours.
  - Verified: 1,780 unit tests, typecheck, smoke, precache regenerated, and all
    seven workout-surface browser checks (set-row, session-outline, rest-timer,
    finish-review, exercise-picker, workout-history, train-landing).
- **FIRST SEAM CUT 2026-08-09 — exercise selection is its own module.**
  `js/workout/exercise-picker.js` (252 lines) owns the add-exercise library and
  the in-session swap. `js/workout.js` is **2,670 → 2,492 lines**.
  - Two dependencies pointed backwards and both are now resolved forward.
    `_unitOf` was read on both sides, so it moved to `js/workout/units.js`
    (`weightUnitLabel`) rather than being duplicated or owned by either.
    `renderWorkout` is registered with the context (`setWorkoutRenderer` /
    `rerenderWorkout`), so the picker asks for a redraw without importing
    workout.js back — the honest shape, since it does not own how one happens.
  - `renderExerciseLibraryList` is EXPORTED because workout.js's `change` router
    re-renders the list when a filter changes. That router is the next thing worth
    moving; naming the seam beats reaching into a private across a file boundary.
  - The public surface is re-exported from workout.js, so `js/app.js` — its only
    importer — is untouched. Moving an implementation is the change; moving the
    public surface too would spread the diff for no benefit.
  - **`tests/workout_split_guard.test.js` holds the shape the approach depends on:**
    no `js/workout/*` module may import `../workout.js`; `context.js` must stay
    dependency-free (it is the root of the extracted subtree); the split modules
    must actually be wired in rather than orphaned; and workout.js must still
    export every name app.js imports. All four verified to FAIL when violated. A
    cycle would not fail loudly — ES modules resolve them, and the bug surfaces
    later as an `undefined` binding under an unrelated refactor.
  - **Verified by DRIVING it, not by unit tests** — this code is DOM-heavy and
    almost untestable in isolation. A scripted swap and a scripted add both
    redraw the cockpit, close their modal and persist: `Bench Press` →
    `Machine Chest Press` appears in the cockpit, `Face Pull` appends, 7 lifts
    stored. That is the `rerenderWorkout` indirection proven end to end.
  - Noted while wiring the guard: **app.js imports 21 of workout.js's 44
    exports.** Roughly half the public surface is either internal-only or dead.
    Worth auditing before the next seam — a smaller surface is a cheaper split.
- **EXPORT AUDIT 2026-08-10 — nothing to remove, and it corrected the plan.**
  I recorded that "app.js imports 21 of 44 exports, so half the surface is
  internal-only or dead". Measured: **zero are dead.** The other 23 are each
  called from the event ROUTERS, most with exactly one reference. Un-exporting
  them — the audit's obvious action — would have been precisely wrong, because
  the next step needs them exported.
- **The routers must go LAST, not next.** They are only **81 lines** but dispatch
  to **27 functions defined in workout.js**. Extracting them means importing all
  27 back, which is the cycle `tests/workout_split_guard.test.js` forbids and
  should forbid. The correct order is the reverse of what I proposed: move
  HANDLERS out while the router stays and imports them, and move the routers only
  once there is nothing left in workout.js for them to reach into.
- **SECOND SEAM CUT 2026-08-10 — `js/workout/clear-log.js`** (156 lines): the
  confirm-reset flow, the destructive corner of the cockpit. **workout.js
  2,492 → 2,379 lines.**
  - **This cut found a live bug I had shipped in #209.** The context wrapper was
    `switchTab = (tab) => _switchTab?.(tab)`, and `clear-log.js` calls
    `switchTab('home', { skipWorkoutCommit: true })` when a workout is discarded.
    The wrapper silently dropped the options object, so discarding a workout
    committed UI state for the workout it had just thrown away. Nothing failed —
    no types, the call still returned, and the only symptom was a stale commit
    nobody was watching for. Every wrapper now takes `...args`, and
    `tests/workout_split_guard.test.js` asserts it, verified against the original
    one-parameter form.
  - The type-checker again found what a grep did not: my dependency scan covered
    lines 2009–2100 while the block ran to 2126, so `renderWorkout`, `showUndo`,
    `restoreDayWorkoutData`, `snapshotDayWorkoutData` and `deleteDayWorkoutData`
    were all missing from the new module's imports. `@ts-check` on every extracted
    file is what makes these cuts safe at this pace.
- **THIRD SEAM CUT 2026-08-10 — `js/workout/run-units.js`** (65 lines): distance
  and pace conversion at the UI boundary. **workout.js 2,379 → 2,334 lines.**
  - The easiest seam in the file and worth taking early: pure functions, no DOM,
    no module state — the athlete's unit setting arrives as an argument.
  - **The real gain is coverage, not line count.** These were private helpers, so
    nothing could import them and the suite had NO test of them at all —
    including the entire MILE path, which is every athlete on `distanceUnit:'mi'`.
    `tests/run_units.test.js` is their first test: 10 cases covering unit
    defaulting, conversion both ways, pace/time inversion, zero-padded seconds,
    and the refusal to invent a pace from a distance with no time.
  - Documented invariant: distance is STORED canonically in km and the display
    value is ROUNDED, so a round trip is lossy BY DESIGN. A test asserting exact
    round-tripping would assert something false; one case pins the lossy-but-close
    behaviour instead, so removing the rounding fails loudly.
  - Two of my own errors, both caught by running things: the first test asserted a
    NUMBER where these return strings (they feed input values), and my
    verification fixture used `distance:` where the state field is `dist:`, which
    silently produced an empty input and would have "verified" nothing. Fixed,
    then proven: 10 km stored renders as `10 @ 5:00/km` and `6.21 @ 8:03/mi`.
- **FOURTH SEAM CUT 2026-08-11 — `js/workout/run-logging.js`** (244 lines):
  cockpit run rendering, manual persistence, imported evidence, map refresh and
  live-input pace/time derivation now have one owner. Pure distance/pace
  conversion remains in `run-units.js`; run logging owns when that UI boundary
  is applied. **workout.js 2,334 → 2,130 lines.** The event routers stay in
  workout.js and call the extracted input handler; the finish-review run-RPE
  write stays with completion, where that lifecycle choice belongs.
  - Canonical kilometres remain the storage boundary. New integration coverage
    proves a miles edit round-trips to km, keeps its existing session identity,
    and preserves imported cadence evidence rather than replacing the run blob.
  - Live-run safety assertions moved with the code: a rerender still cannot
    collapse or reparent an active card and detach its Leaflet map.
  - `tests/workout_split_guard.test.js` ratchets both `clear-log.js` and
    `run-logging.js` as wired, forward-only modules.
- **FIFTH SEAM CUT 2026-08-11 — `js/workout/set-mutations.js`** (297 lines):
  row addition/removal and removal Undo, warm-up/type/RIR changes, bodyweight
  prompting, and direct/band load choices now have one owner. **workout.js
  2,130 → 1,837 lines.** The facade still re-exports every existing handler and
  the event routers still dispatch to those names, so app.js and the DOM action
  surface did not move.
  - The latest-bodyweight reader is an explicit shared export because workout
    rendering needs the same value as load mutation. The first focused run
    caught that dependency as a runtime `ReferenceError`; wiring it explicitly
    kept one source of truth rather than cloning the lookup back into the facade.
  - Quick-log, checkbox completion and finish review stay in workout.js: they
    coordinate PRs, timers, accordion flow and session lifecycle rather than
    being simple row mutations. The split guard ratchets `set-mutations.js` as
    wired and forward-only.
- [ ] Next seam: supersets — move its handlers out while the router stays.
  Routers still move last.
- Split `js/workout.js` by rendering, set mutations, exercise selection, run
  logging, and completion.
- Split `js/app.js` routing/event ownership.
- Continue decomposing State and Settings by domain.
- Retire the now-dormant Home tile registry/renderers after Progress confirms
  which pieces still merit reuse; retain the weekly-chart presenter used by In
  Focus.
- Reduce inline styles and specificity/`!important` hotspots.
- Add reusable view primitives only after two real surfaces share the pattern.

## 6. Cross-cutting data and reliability rules

Product improvement must not weaken these foundations:

- Local data and successful training logs are never silently overwritten.
- Programme activations never leak old workout slots into a new run.
- Calendar analytics use real dates; programme progression uses programme week.
- Warm-ups and incomplete work do not become completed training evidence.
- Exercise aliases preserve historical identity without rewriting stored keys.
- Sync, import, restore, deletion, and programme edits require recovery paths.
- An imported activity is attributed to the day it HAPPENED, from the source
  file's own timestamp — never to whichever day a screen happened to be showing.
  Imports carry an identity so re-importing the same file is refused rather than
  silently double-counted.
- Estimates remain labelled as estimates.
- Runtime JavaScript remains bundled and origin-restricted.
- Every bug fix adds the smallest useful regression test.

## 7. Product validation loop

Each shippable slice follows this loop:

1. **State the user job.**
2. **Record the current friction** with screenshots, taps, decision points, and
   failure cases.
3. **Implement the smallest coherent change.**
4. **Test the full journey**, not only the changed component.
5. **Compare before and after** at compact/mobile/desktop widths and sparse,
   normal, long-history, loading, empty, offline, and error states.
6. **Keep, adjust, or revert** based on evidence.
7. **Record the result** in the session log.

Use a small set of representative profiles:

- new user with no data;
- beginner following a simple plan;
- experienced strength-focused user;
- running-focused user;
- balanced hybrid user;
- sparse recovery permissions;
- long-history user;
- offline/local-only user;
- signed-in multi-device user;
- user returning after missed weeks.

### Local browser-check timings are not authoritative — CI is

`scripts/running-analytics-check.mjs` budgets the open of a 23-month /
1,000-activity running detail at 5s. In a Claude Code container it measures
**~15.2s and fails**; on CI it **passes**. Both are true, and CI is the one that
counts: `.github/workflows/verify.yml` runs `npm ci` + `npx playwright install`
and then `npm run browser:verify` as a required step with no
`continue-on-error`, and it has been green throughout (runs 31152008876 /
31159641519). The container is simply ~3× slower than the budget assumes.

Resolved, and recorded because it cost a false alarm: a timing failure seen
only in a container is **not** evidence of an app regression. Confirm against CI
(or a second commit) before acting. It is also not evidence the gate is broken —
the same session wrongly suspected CI of running the browser suite vacuously,
which the workflow file disproves.

The genuinely useful finding underneath it: a Claude Code container starts with
**no `node_modules`**, so every browser check exits `SKIP: Playwright is not
installed` with status 0 and the runner counts 28 skips as 28 passes. Run
`npm install` at the start of any session that intends to trust
`npm run browser:verify` locally.

### The weekday-dependence class — GUARDED 2026-08-08 (was fixed one at a time, three times)

`main` went red a third time, on a **Sunday**: `train-landing-browser-check` and
`active-run-browser-check` both failed because `hybrid_engine` rests on Sunday, so
the Train landing offers "Log wellness check-in" instead of a workout and the
workout picker lists no Sunday session. Nothing was wrong with the app.

That is the same defect that produced `no prescribed lift for sat` and the
jt-shed silent skip. **Fixing instances did not stop it — I fixed two and never
swept for the rest.** `tests/browser_check_clock_guard.test.js` now guards the
class:

- a check that reads a weekday (`getDay`/`getUTCDay`) from the **wall clock**
  must also `pinClock`;
- no check may gate its main assertion on today's weekday (the silent-skip shape);
- an `UNPINNED_BACKLOG` list records the checks that still read the clock and may
  only ever SHRINK — a companion test fails if a name stays on it after the check
  is pinned. It stops the class growing while the backlog is worked off; it does
  not bless it.

Backlog, classified 2026-08-08 — the ten were NOT equally risky, and the guard's
regex is deliberately broader than the real hazard:

- **Genuinely fragile (3) — PINNED 2026-08-09.** These used the weekday as a
  PROGRAM DAY KEY, so they assumed the programme had a session today. All three
  now pin to Monday 2026-08-03 in `Australia/Sydney` and were each run
  individually to a pass:
  - `home-today` — also declared **no** `timezoneId`, so node and the page could
    disagree about the calendar day, and a run crossing midnight built the
    fixture for one day and asserted against another.
  - `active-program-edit` — Scenario C activates the real `stronglifts_5x5`,
    whose rest days move with the weekday.
  - `jt-shed` — the worst of the three, and **not** safe by construction as the
    2026-08-08 classification guessed. Its `isJtTrainingDay` / `isMainLiftDay`
    branches SKIPPED scenarios B, C and D on the days that did not suit them, so
    on Wednesday and Sunday it asserted almost nothing and still reported a pass
    — the same silent-skip shape as `jt-shed-simplified`, which the guard's regex
    did not match because it wore a different spelling. The branches are gone;
    the pinned date is asserted to be a main-lift day at load, so a future edit to
    the date fails loudly instead of quietly reducing coverage.
  - Also fixed in all three: `new Date(\`${iso}T12:00:00\`)` parses as LOCAL time,
    so `.getUTCDay()` could return the previous day on a host east of UTC. Now
    `T12:00:00Z`, matching `js/dates.js`.
- **Arithmetic only (7 → 6) — and one of the seven was MISCLASSIFIED.**
  `home-attribution-check` failed on **Monday 2026-08-10** having passed all
  week, and it was in this bucket because I read its `getUTCDay()` as week-start
  arithmetic. It is not: it derives a comparison WINDOW and an "alternate day"
  from the weekday. On a Monday "this calendar week" is one day long, so
  Scenario 2 — which dates its this-week session as `curMon` — had no elapsed
  span to compare against last week and the named same-exercise delta it exists
  to assert simply was not there. **PINNED 2026-08-10** to Thursday 2026-08-06.
  - Pinning to Wednesday first made it WORSE (three failures instead of one),
    because the check picks an "alternate day" of wed-or-fri and Wednesday
    collided with it. The node-side `new Date().getDay()` at that selection also
    had to move to the pinned date, or node and the page disagree about the day.
  - The remaining six were then RUN on that same Monday rather than reasoned
    about: `gym-performance`, `progress-hub`, `run-performance`,
    `strength-volume` and `volume-guide` all passed, so for them the
    classification holds. `running-analytics-check` failed on its own
    environment-sensitive performance threshold (26.5s in this container against
    ~2s in CI), which is the documented flake above, not a weekday issue.
  - Lesson for the classification itself: "reads a weekday" is not one defect.
    Computing a week START from it is harmless; deriving a comparison WINDOW or a
    day CHOICE from it is not. `UNPINNED_BACKLOG` is now six.

### A silent skip is not a pass — FIXED 2026-08-07

`jt-shed-simplified-browser-check.mjs` keyed its cockpit assertion by weekday and
guarded it with `if (expectedByDay[todayKey])`. J&T rests on Wednesday and Sunday,
so **two days in seven the check ran, printed nothing, and passed** without
asserting the thing it exists to assert. Same fragility as the finish-review
failure below, wearing a skip instead of a crash — which is worse, because a
crash gets fixed.

Now pinned to a Monday with `pinClock`, and the guard is an assertion: a missing
expectation means the programme changed, which is a real signal.

### A check must not depend on the day of the week — FIXED 2026-08-07

`finish-review-browser-check.mjs` derived its workout day from the wall clock in
`Australia/Sydney` and required the active program to prescribe a lift there.
`hybrid_engine` has **no lifts on Saturday or Sunday**, so the check threw
`no prescribed lift for sat` and turned `main` red — in both *Deploy Pages* and
*Release (AAB + APK)*, which share the `verify / Web verification` job — for a
commit whose earlier run that same UTC day had been green. Nothing was wrong
with the app; the check was only runnable Mon–Fri Sydney time.

`pinClock` (`scripts/browser-runtime.mjs`) is now the shared way to fix a page's
wall clock, and the finish-review fixture is pinned to Monday 2026-08-03. Also
noted, not yet fixed: `jt-shed-simplified-browser-check.mjs` guards its cockpit
assertion with `if (expectedByDay[todayKey])`, so on a Wednesday or Sunday it
silently stops asserting instead of failing — the same fragility, wearing a
skip instead of a crash.

## 8. Definition of done for a product slice

A slice is complete only when:

- the primary user job is easier or clearer;
- the common path has fewer or better decisions;
- loading, empty, offline, error, and recovery states are covered;
- mobile, text scaling, keyboard, and accessibility behaviour are verified;
- existing user work and historical data remain intact;
- unit, typecheck, smoke, precache, and relevant browser checks pass;
- the roadmap status and session log are updated;
- the change is committed as one understandable unit.

### Quality gate for the current overhaul programme

The overhaul is measured against a product bar, not a feature checklist:
**openHybrid must be a tier above openGym and on par with Hevy** in workout
logging, programmes, and the overall Home → Train → Progress → History →
Settings journey. A phase is not mergeable when it only adds code while leaving
a parity gap that the phase was supposed to close.

Every product PR therefore states the gap-matrix rows it closes, the parity
claim, and the evidence: browser checks plus a before/after interaction trace or
screenshots, a tap-count comparison for the common path, empty/error/loading/
offline states, 320/390/412 px and light/dark checks, 44 px targets, settings-
driven units, correct calendar/program attribution, and no history rewrite or
new network surface. Tests and browser checks are added or strengthened, never
weakened to pass. Work is clean-room: no copied Hevy/openGym code, assets,
media or visual identity.

Hard reject: a slower logging path, unexplained extra taps, hidden settings,
duplicated surfaces, wrong attribution, unreachable controls, missing empty
states, hard-coded units, or no offline/data-safety coverage. If a phase is
functionally complete but UX-below-bar, leave the PR open and report the exact
gaps instead of merging. `.github/PULL_REQUEST_TEMPLATE.md` carries the
checklist.

## 9. Explicitly parked

These are valid future concerns but are not active priorities:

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

## 10. Delivered foundations

| Area | Current capability |
| --- | --- |
| Navigation | Four intent-led destinations — Home, Train, Progress, Plans — with stable legacy route IDs and origin-aware drilldown Back behaviour |
| Home/coaching | One state-aware Today card followed by retained Strength/Running In Focus cards; repeated At-a-Glance tiles are removed |
| Training | Planned/one-off strength, running, set logging, timers, swaps, supersets, bodyweight modes, session completion, focused live-run surface |
| Plans | 58-program catalogue, an active-plan lead that agrees with Home about the next session, fit-based recommendations with stated reasons, comparison, details, timeline, editable personal copies, builder |
| Exercises | 157 canonical exercises, 66 with reviewed instructions/difficulty/safety notes, aliases, equipment/muscle data, filters and details |
| Progress | Calendar-week strength/running, exact evidence, load/readiness, weekly/monthly review, Gym/Run/Recovery detail |
| History/data | Activity history, exact deletion/undo, activation isolation, export/restore, backups, Android state mirror |
| Quality | 1,800 tests, typecheck, smoke, precache/workflow gates, 32 responsive/accessibility browser checks |

## 11. Immediate execution queue

Work in this order unless user evidence changes it:

1. **DONE — Complete the Phase 0 experience inventory and journey map.**
2. **DONE — Prototype Home / Train / Progress / Plans navigation without
   changing stored data.**
3. **DONE — Establish Home hierarchy with one Today decision card, retain the
   owner-preferred In Focus cards, and remove the repeated At-a-Glance grid.**
4. **DONE — Simplified the common strength set-row interaction.** Persistent
   previous values, inline entry validation, completion as the strongest row
   action, a pausable rest timer attached to the card, and the session outline.
   One 2A item remains: making add/swap/reorder/superset/plate-math contextual
   rather than equally prominent (only `+ Warmup` was done).
5. **DONE — Create the new Progress landing hierarchy.** Metric classification
   (3B) and the Volume Guide / MEV rebuild remain.
5a. **DONE — Rebuilt the Volume Guide (MEV) presentation.** Unified onto the
   existing `classifyVolume` classifier, full MV→MEV→MAV→MRV scale with
   labelled landmarks, factual statuses, attention-ordered focus list and
   priorities moved to their own tab.
5b. **DONE 2026-08-04 — Phase 3B metric classification.**
   `js/analytics/metric-tiers.js` classifies every metric, and Gym Performance /
   Weekly Volume merged into one Volume destination. (This entry read ACTIVE for
   two days after it shipped; the audit caught the drift.)
5c. **DONE 2026-08-06 — Mobile viewport correctness + cache busting.** Safe-area
   tokens across every surface, and a content-hashed `CACHE_NAME` so a CSS-only
   fix actually reaches installed PWA clients.
5d. **DONE 2026-08-06 — Imported-activity identity.** FIT files are dated from
   the activity's own start and a re-import is refused rather than
   double-counted.
6. **DONE 2026-08-06 — Phase 2B session completion.** Review rather than form,
   notable progress, optional effort/notes on the cockpit's own store,
   adherence-aware explanation, a discard that names its exact scope and can be
   undone, and a completed state that links onward.
7. **DONE 2026-08-07 — Phase 2C running, and with it all of Phase 2.** The
   focused live-run surface (athlete's own distance unit, live GPS signal state,
   focus mode over setup/import/manual entry, a live run a re-render cannot
   collapse), then the state copy: permission denial, background tracking,
   replay and partial-route conditions became persistent notices instead of
   toasts — which uncovered and fixed a blank-screen dead end on a denied
   permission.
8. **DONE 2026-08-07 — Plans discovery reworked around recommendations before
   Browse all.** All of 4A: the recommendation engine, the active-plan lead, the
   chip/collection reduction (36 default chip controls → 15, recommendations from
   y651 → y327, the editorial carousel moved below everything personal) and
   compare stating its numbers. 4B (detail decision order + "Who it's for") and
   4C (Simple | Advanced progression, one editor undo) followed the same day.
   **Next: 4D — exercise metadata in reviewed batches.**
   **Correction:** this entry claimed the landing "renders 25 of 58 programmes,
   so a new programme is findable only by search". That was never true and was
   repeated twice without being checked. Measured against the real catalogue,
   the category chips reach **58 of 58** — every programme, including newly
   added ones. Discovery needed better *leading*, not rescuing from
   unreachability.
9. **NEXT — 4D: exercise metadata and shared visual-system cleanup in bounded
   batches.** 157 canonical exercises, 66 fully reviewed. Also add primary-muscle
   and equipment browsing without anatomical clutter.

Avoid parallel redesign of every screen. Each step should be usable and
testable on its own.

## 12. Session log

- **2026-11-21 — Share any workout.**
  - A session can be shared as an image from the finished recap and from
    History's detail menu, not only when a PR happens. The card is built from
    the same `buildSessionRecap` model both surfaces render, so it cannot claim
    a volume, set count, distance or PR the app does not show.
  - Strength cards carry volume, working sets, time and the top three lifts
    (with holds shown as time and carries as metres); run cards carry distance
    and pace in the athlete's unit; mixed days name both.
  - The navigator.share → download fallback now lives in one helper
    (`shareImageCanvas`), and run display formatting moved into
    `js/workout/run-units.js` so the recap and the card cannot drift.
  - Validation: 6 summary/caption tests, 4 formatter tests, and the History
    browser check stubs `navigator.share` to prove a real PNG with the session
    title and caption is handed to the OS.

- **2026-11-21 — Body measurements.**
  - The bodyweight view now carries a Measurements card: waist, chest, hips,
    arm, thigh and neck, stored canonically in centimetres with one record per
    date and any site optional. It shows each site's latest reading, the change
    since that site was last measured, and the last four dates.
  - A cm/in toggle changes the reading only — stored values are never rewritten.
    `settings.measurementUnit` is seeded from the athlete's kg/lb choice by
    v12→v13, and the raw centimetres export as their own CSV.
  - The sheet prefills an existing date exactly; a different date starts blank
    with the last reading as a placeholder, because copying today's numbers to
    yesterday would record a measurement that was never taken.
  - Validation: 10 new measurement/CSV tests, a v13 migration test, and the
    bodyweight browser check now logs, edits, unit-toggles and deletes
    measurements in the real app.
  - The CSV export now round-trips: `import-measurements-csv.js` reads the same
    shape (cm or inch columns), merges same-date rows, skips implausible
    readings and never overwrites an existing date. Settings → Data auto-detects
    it beside the bodyweight reader.
  - Next: progress photos, which need a storage decision.

- **2026-11-21 — Adaptive warm-up ramp.**
  - The auto ramp now covers dumbbells, which the settings copy has promised all
    along: there is no bar to subtract, so each rung rounds DOWN to the heaviest
    bell in the active profile's ladder. `each`/`per-side` weights ramp per bell;
    a `total`/Both weight ramps in pair space and doubles back. An unconfigured
    ladder produces no ramp (and no `autoRamp` stamp) instead of inventing a bar.
  - `rampSetsFor` adapts the ladder to the movement: compound lifts keep
    40/60/80 (5/3/2 reps), single-joint work gets 50/75 (5/3), and bodyweight-only
    movements never ramp.
  - Validation: 6 new ramp tests (snap-down, pair space, empty ladder, rung
    selection, insert/stamp), the full node suite (2,005), typecheck, smoke and
    the live cockpit check.

- **2026-11-21 — `+ Drop` shortcut.**
  - A drop set is now one tap: the cockpit appends a `type:'D'` row seeded from the
    last filled non-warm-up set at 80% load, rounded to 2.5 kg / 5 lb, copying the
    set's shape (reps/time/distance) and its basis/load mode. Nothing is inferred at
    completion time — the athlete can edit or delete it like any other row.
  - The shortcut appears only after a working set is logged (the same
    `.has-logged-work` state that hides `+ Warmup`), sits after the prescribed rows,
    and keeps bodyweight/band/assisted loads as-is rather than discounting them.
  - Validation: 3 new row-mutation tests (kg, lb + warm-up skipping, no-source),
    the browser check at 320/390/412 px asserts visibility, 44px target, seeded
    weight lighter than the source and the `Drop set` pill, plus the full node suite.
  - Next: adaptive warm-up rounding or the Android device checklist.

- **2026-11-21 — Rest timer survives reload and backgrounding.**
  - The countdown is persisted to `localStorage` (`hybrid_restTimer_v1`) as an
    absolute end time, written only on state transitions — never on the 250 ms
    tick. A reload or a WebView killed in the background resumes the same rest
    with the time spent away already deducted.
  - A paused rest restores paused with its held remaining; adjusting ±30 s
    rewrites the snapshot. Expired rests are discarded rather than resurrected
    at 0:00, stale snapshots (>2 h) are ignored, and Reset all data clears it.
  - Validation: 7 new persistence unit tests, rest-timer browser check now
    reloads mid-rest at 320/390/412 px and proves the clock resumes, plus the
    full node suite (1,996), typecheck and smoke.
  - Next: the `+ Drop` shortcut or the Android device checklist.

- **2026-11-21 — Overhaul verification complete.**
  - All major Home/Train/History/Progress/Logger gaps identified in the audits
    are implemented across #259–#279. The Current status section records the
    shipped shape and the deliberate follow-ups.
  - Preflight passed on `main`: typecheck, precache check, workflow check,
    **1,989 node tests**, smoke, and **all 43 required browser checks**
    (374.5s, concurrency 3, two timeout retries).
  - Remaining items are explicit follow-ups, not unfinished audit work:
    readiness history components, per-muscle corridor charts, `+ Drop`, timer
    persistence, adaptive warm-up rounding, Android landscape/device checks and
    exercise-metadata batches.

- **2026-11-20 — P0 data correctness: every surface reads the real date.**
  - Week in Review totals, sessions, distance and PRs come from the calendar-week
    engine. Imported/archived `arch:*` weeks count on their stamped date; a frozen
    program week can no longer stand in for this calendar week.
  - Home's rail and Today card use `indexSlotsByDate`. Imported archived work
    today is the completed card; a frozen week cannot fake today; work in the
    active slot keeps Start/Resume (an off-plan lift there must not read as an
    imported completion). Run-only days open a recap and distance uses the
    athlete's unit.
  - Activities no longer invents a strength row from a cardio-only import's note;
    FIT strength keeps duration/HR/calories with no exercise names; provenance and
    kg/lbs/km/mi agree with the rest of the app.
  - Training load falls back to per-set RPE/RIR at read time and never writes
    derived effort; the memo signature includes set effort. Hybrid Score no longer
    scores imported-only history as 1.
  - Week in Review adherence is session-based, the same unit as the Progress hub,
    so it can no longer show "6% · 5/81" beside "4 of 4 planned".
  - Release review additionally made the score arc follow the reviewed day (a
    date-dependent test would have expired on 2026-11-22) and restored Start/
    Resume for work in the active slot; both were caught before merge.
  - Verified: 1,918 tests, typecheck, smoke, full 42-check browser suite, and a
    seeded real-UI trace with archived imports in mi/lbs.
  - Next: the data-safety "protect the bytes" PR 0, then Phase B History
    (calendar-first, delete/restore clearing `sessionStatus`/`sessionSummary`),
    then the audit's P1 list.
- **2026-11-20 — Release quality gate and PR template.**
  - Every product PR now states the gap-matrix rows it closes and a parity claim
    against the bar (a tier above openGym, on par with Hevy) for logging,
    programmes and the affected UI journey.
  - Merge requires evidence: browser checks plus a before/after interaction
    trace, tap-count comparison, empty/error/loading/offline coverage,
    320/390/412px + light/dark, 44px targets, settings-driven units, correct
    calendar/program attribution, no history rewrite and no new network surface.
  - `.github/PULL_REQUEST_TEMPLATE.md` carries the checklist. A phase that is
    functionally complete but UX-below-bar stays open with its exact gaps.
  - Baseline: 1,898 tests, typecheck, smoke, and all 42 real-browser checks pass
    on `main` `6b1abf7` (one local timeout retry).
- **2026-11-20 — Home date cells show recaps in place; no Activities detour.**
  - Clicking today always stays on Home: a ready day toggles its details, while
    completed/in-progress/rest days scroll to the Today decision or summary.
  - Clicking a completed date in the current or a previous week selects it and
    renders a day recap with duration, volume, sets, PRs, the muscle heat map
    and the stored program-day title. Back returns to the week recap or Today.
  - No date cell dispatches `app:open-activities`; the recap's explicit "Open
    full activity" is now the only route to the Activities page. Rest and
    planned dates are not links.
- **2026-11-20 — Active cockpit gets a compact, sticky header.**
  - Starting a session hides the full landing-style header, day selector,
    "Exercises" heading and vertical outline. A sticky block keeps Back, volume,
    sets, Finish, the session clock and a numbered exercise rail on screen.
  - The active card scrolls into view with a 245px offset so its first working
    set sits below the sticky block. Logging a set updates volume, set count and
    the rail in place, without a cockpit re-render.
- **2026-11-20 — Train is a session preview, not a second Home.**
  - The landing now shows the week rail and today's card with the actual
    exercises and `liftTarget` targets, then one Start/Resume. The card is the
    preview; Start opens the cockpit directly, with no extra route.
  - Quick start is only Run / Walk / Fast. The duplicate "Workout" entry is
    gone; a different or empty workout is "Choose another workout".
  - Recent is one row (hidden when empty); the four-card "Start something else"
    grid is gone.
  - The train-landing browser check now asserts the exercise preview, targets,
    seven-day rail, no duplicate Workout quick start, and the Resume state.
- **2026-11-20 — Logger L0: the prescription stopped impersonating history.**
  - A first-ever set row showed `Last 112.5kg × 6` whenever a coaching/target
    ghost existed, while the card said "First time logging this". `buildSetRow`
    defaulted `previousSetData` to the ghost target; only a real prior set now
    renders the Last line.
  - The logger upgrade plan (2D) is written: load basis, failure/timed/distance
    set shapes, rest resolution/persistence, plate lines and warm-up rounding,
    each additive and migration-free.
- **2026-11-20 — Completed session summary and the anatomical heat map.**
  - A completed Today card now carries duration, volume, working sets, PRs,
    today's weigh-in and a front/back muscle heat map instead of only a review
    action.
  - 89-region static path geometry is vendored from the Apache-2.0 Body Muscles
    project (`js/home/body-paths.js`, `NOTICE.md`, `LICENSES/Apache-2.0.txt`).
    openHybrid supplies the credit-weighted model, palette, layout and copy; no
    openGym or Gym-visual media is used.
  - `js/home/session-muscles.js` sums the catalogue's per-muscle credits across
    completed working sets (warm-ups and unticked rows excluded), normalises to
    the hardest-trained muscle and maps it onto the body regions. The chips are
    the accessible text equivalent.
- **2026-11-20 — Logger parity: visible logging settings and set feedback.**
  - Settings → Training now has a real **Logging** group: rest tiers,
    Efficient/Standard/Strength presets, reset remembered rests, progression
    step, auto rest/warm-up, and previous-values scope. The old hidden markup is
    no longer a dead power-user knob.
  - `settings.previousValuesScope` (`all` default, or `program`) scopes the Last
    performed panel and Use previous values; PR detection deliberately stays
    all-time so switching scope never hides a genuine record.
  - Each completed set now compares against the SAME set index last session
    (`↑` / `=` / `↓`) in place on tick, quick-log and log-all. Quick-log and
    log-all now run the same PR detection as a manual tick (they previously
    skipped it entirely).
  - Added an independent `set.failure` flag with a row control. `type: 'F'`
    remains AMRAP; failure is not a set type and survives into the recap.
    Draft/prescription predicates recognise it.
  - Added `set.basis`: `each` doubles a dumbbell pair's volume, `per-side`
    counts the working side once, and legacy/`total` sets keep the old number.
    e1RM stays per-implement. Blank dumbbell rows default to Each (Per side for
    unilateral movements); the row chip cycles the basis and the value is
    stamped only once real user data exists. All volume readers now go through
    `setVolume`, so Strength, History, Home and Progress agree.
  - Added per-set **rest** and **note**. Rest precedence is explicit set value
    (0 = no timer) → plan prescription → remembered per-exercise override →
    exercise tier; note is a 140-character cue shown in the logger and recap.
    Both are additive fields and are recognised by the draft predicates.
  - Added a per-set **plate line** for barbell lifts, using the entered/ghost
    weight and the active equipment profile, plus the load change since the
    previous set. It updates live while typing and respects `showPlateHints`.
  - Rest settings now include a configurable warm-up tier (0 disables it), an
    alert sound on/off switch and a volume control. Presets update all four
    tiers.
  - The session recap now closes the loop per lift: **Last time** (the previous
    working sets) and **Next time** (the progression suggestion with its
    rationale). The next line is omitted when the session carries no prescribed
    rep target, instead of inventing a load.
  - Validation: node tests, typecheck, smoke, settings-nav browser check
    (visible Logging controls/preset/scope), set-row and quick-log tests.
  - Next: timed/distance sets and the per-exercise config sheet.
- **2026-11-20 — Per-exercise preferences: rest, warm-up and note.**
  - Each cockpit exercise card now has a 44px settings button opening a sheet
    for **rest** (Default / custom seconds / No timer), **warm-up** (Use global
    / Always / Never) and a durable 140-character **exercise note**.
  - Rest reuses the existing name-keyed `settings.restOverrides`, so plans,
    per-set rest and the timer engine keep one precedence chain; a remembered
    `0` is now an explicit no-timer and is honoured by the engine.
  - Warm-up mode and the note live in additive `settings.exercisePrefs`, keyed
    by canonical exercise id (name fallback), so alias spellings share one
    preference. A per-exercise mode overrides `autoWarmupRamp`; nothing stored
    is rewritten.
  - The note renders on the card during the session. Validation: node tests,
    typecheck, smoke, set-row browser check writes and re-reads all three
    controls through localStorage.
  - Next: timed/distance set shapes.
- **2026-11-21 — Timed holds and carries are real set shapes.**
  - `js/set-utils.js` now owns the shape model: legacy reps, `mode:'time'`
    with `sec`, and `mode:'distance'` with `dist` (metres). Validation accepts
    `M:SS`/seconds or metres and refuses impossible values inline.
  - The cockpit renders a time or distance field in place of reps; the row’s
    `⋯` sheet cycles Reps → Time → Distance, and the per-exercise sheet adds a
    **Set shape** default. Selection comes from catalogue metadata (carry →
    distance, plank/hold → time) or the athlete’s override; a stored set’s own
    shape always wins.
  - Holds and carries count as working sets for frequency, muscle load, History
    and recap, but `setVolume` returns 0: tonnage is weight × reps, and
    inventing reps for a 45-second plank would inflate every volume total.
    e1RM and PR detection stay rep-only. Comparison, previous values, quick-log,
    inheritance and the recap all use the set’s own shape.
  - CSV import stores holds/carries as time/distance sets instead of skipping
    them; carries keep their metres and never become runs.
  - Validation: 1,974 node tests, typecheck, smoke, set-row browser check
    (Time → 1:30 and Distance → 20 m saved through the live cockpit).
  - Next: per-exercise load default / weight meaning, then the `+ Drop` link.
- **2026-11-21 — Per-exercise load defaults and weight meaning.**
  - The exercise settings sheet now owns **Load default** (Weighted /
    Bodyweight / Assisted / Band) and **Weight meaning** (Each / Both / Per
    side for dumbbells), alongside Set shape, rest, warm-up and note.
  - Defaults shape a BLANK row on a display copy, so opening a workout never
    writes preferences into the program scaffold. Completion stamps the load
    mode (and `bw`/`band`) and basis actually used; stored sets are unchanged.
  - Band defaults use the exercise's band ROLE, so a banded pull-up is
    assistance and a banded pushdown is resistance.
  - Validation: node tests, typecheck, smoke, set-row browser check proves a
    Band default shows the 20 kg band on the next blank row.
- **2026-11-21 — Exercise drilldown: real chart, bests and session evidence.**
  - `js/analytics/exercise-detail.js` is now the pure model behind the view.
    It keeps each set's shape, reports the all-time best set (e1RM for reps,
    longest time for holds, longest distance for carries) and marks a PR only
    when a session beats every earlier one — the selected range filters the
    chart/session list but never the PR baseline.
  - The view leads with the latest set and its change, four summary cards, a
    dependency-free SVG trend with PR dots and axis labels, then exact session
    evidence. Bodyweight reps no longer disappear just because no load was
    recorded.
  - Validation: node tests (rep/hold/carry, out-of-range PR baseline), typecheck,
    smoke, progress-hub browser check (chart points, four cards, session rows,
    range switch, no overflow at 320/390/412px).
  - Next: History copy/repeat and full exercise editing.
- **2026-11-21 — History calendar day sheet.**
  - Tapping a calendar day now opens a managed bottom sheet with that day's
    sessions instead of jumping straight to a filtered list. It respects the
    active type/source/activation filters, closes through the shared modal stack
    (Escape/backdrop/X), and **View full day** switches to the filtered list.
  - Opening a session from the sheet dismisses it first; an empty day shows an
    honest empty state and hides the full-day action.
  - Validation: typecheck, smoke, History browser check (two same-day sessions,
    close keeps the calendar, View full day shows both rows).
  - Next: final Home/Progress polish and preflight.
- **2026-11-21 — History source filter.**
  - Activity rows now carry a coarse `origin` (`app` or `imported`) derived from
    the stored source, not from display copy. Runs whose week was imported but
    whose session came from GPS remain app-tracked.
  - History gains an explicit **Source** selector (All / Logged in app /
    Imported). It filters the list, the calendar dots and the same-day list,
    with an honest no-results state.
  - Validation: activities model tests (imported strength + FIT run vs app runs),
    typecheck, smoke, History browser check (3 imported / 1 app / 4 all).
  - Next: final Home/Progress polish and preflight.
- **2026-11-21 — Edit a saved session's exercises, not just its numbers.**
  - `edit-saved.js` now works on a cloned draft. Add exercise (catalogue search
    or custom name), add/remove set, remove exercise and edit notes/weights/
    reps/holds/carries, then Save once. Cancel is genuinely lossless.
  - Committing preserves session id, date and route, stamps filled new sets as
    completed, drops empty additions, keeps existing set metadata and refreshes
    `sessionSummary.completedSets`/adherence. Later programme scaffolding on the
    same day is preserved but not reordered or shown as history.
  - New set rows are shape-aware (Plank opens Time, Farmer Carry opens Distance).
  - Validation: 1,988 node tests, typecheck, smoke, edit-saved browser check
    (Cancel untouched, add Back Squat, remove one set, summary, recap).
  - Next: final Home/Progress polish and preflight.
- **2026-11-21 — Repeat a strength workout from History.**
  - The strength detail now leads with **Repeat this workout**. It force-closes
    History and creates a fresh one-off session from the source sets through the
    existing `createOneOffStrengthSession` copy path: exercises, loads, reps,
    rests and notes carry over, completion and PR flags do not.
  - The same action is still reachable from Choose workout → Copy past workout.
  - Validation: typecheck, smoke, History browser check (copy is created, title
    kept, two sets, none completed, History dismissed).
  - Next: final Home/Progress polish and preflight.
- **2026-11-21 — Training Report: real session counts, 30 days or 12 months.**
  - `forEachLoggedDay` now exposes `sessionCount` (one strength session + every
    run in the slot). The Training Report sums sessions, not unique dates, so a
    strength+run day no longer reports one session.
  - `buildPeriodReport` drives both windows; the Review Stats toggle switches
    between the rolling 30-day report and a 12-month report, each compared with
    its own prior window. The card states its exact date range and active days.
  - The section is titled **Training Report** rather than “Monthly Report”.
  - Validation: node tests (same-day strength+2 runs = 3 sessions; year window),
    typecheck, smoke, progress-hub browser check (toggle + range + stats).
  - Next: History copy/repeat and full exercise editing.
- **2026-11-20 — Progress overview: week hero, recent weeks, calendar heatmaps.**
  - The hub now leads with a this-week summary (sessions / planned, volume,
    distance, PRs, adherence bar) and a 12-week session strip, then the four
    domain cards. Both read the same date-strict index as History.
  - `loggedSessionsByDate` now counts sessions inside a slot (strength + each
    run), not slots. A strength+run day no longer showed “2 of 6” in the
    Consistency card while the hero showed 3.
  - Training Calendar in both Strength Stats and Review Stats is calendar-week
    based (`buildCalendarTrainingWeeks`), so imported/archived weeks appear in
    the weeks they happened. The Review Consistency Log is a 12-week calendar
    table (Sessions / Volume / Distance), not a program-week W1..Wn log.
  - Muscle Load no longer says “0 of 0 focus muscles in range” when no focus
    muscles are chosen; Bodyweight distinguishes “no recent weigh-ins” from
    “no weigh-ins at all”.
  - Projections now read dated calendar weeks for strength and running, so
    imported/archived sessions produce real ETAs. Legacy undated states still
    fall back to the program-week series instead of losing their projection.
  - Current Recovery/Strength load (ATL/CTL/ACWR, monotony, strain,
    consistency and progression) uses the same dated timeline as Home whenever
    real dates exist; undated legacy states keep the program-week reading. The
    program-week series remain for the trend charts and are labelled as such.
  - Validation: 1,936 node tests, typecheck, smoke, progress-hub browser check
    (hero, 12 bars, Review Stats calendar/log), strength-volume check.
  - Next: History copy/repeat and full exercise editing.
- **2026-11-20 — History overhaul: calendar-first imported history.**
  - Activities is presented as **History** and now has List | Calendar views.
    Calendar cells group the same row model History renders, so a day with two
    sessions shows both and opens a day-filtered list. The list has sticky month
    headers, instant search, type filters and imported/GPS provenance badges.
  - Imported strength titles resolve the program-day title Home uses. Cardio-only
    imports no longer create a phantom strength row, FIT strength keeps its
    duration/HR detail, and an imported run without GPS says so instead of
    rendering an empty map.
  - Deleting strength now clears `sessionStatus`/`sessionSummary` and Undo
    restores them; the delete-cancel path closes its action menu.
  - Removed the duplicate Progress activity calendar; Train and Progress link to
    History instead. The old `home/activity-calendar.js` map is deleted.
  - Week in Review adherence now compares sessions (same unit as the Progress
    hub) instead of prescribed-vs-completed sets. Swap keeps its position even
    without a stored `liftOrder`; hip-thrust substitutions stay glute-dominant.
  - Validation: 1,932 node tests, typecheck, smoke, and the new
    `scripts/history-browser-check.mjs` (imported titles, provenance, search,
    Calendar | List, same-day sessions, no-route state).
  - Next: Progress IA and the remaining program-week-only charts (Training
    Calendar, Consistency Log, load-model split).
- **2026-11-20 — Home week history, bounded to four previous weeks.**
  - The week header now pages back through four calendar weeks. A past week
    renders a recap (sessions, volume, sets, PRs and the same heat map) instead
    of a Today decision, and offers only "Back to this week".
  - `js/home/week-view.js` reads `indexSlotsByDate`, not `state.currentWeek`, so
    archived activations and same-date sessions are attributed by real calendar
    date. No future weeks and no infinite history.
  - The rail keeps its 44px cells; hiding "This week" in Customize resets to the
    current week and leaves Today pinned.
- **2026-11-20 — Home: Today folded into the week surface.**
  - `#homeTodayCard` now lives inside `#homeWeekStrip`: the seven-day rail is the
    header and Today is the decision body, not a second card.
  - A fresh `ready` day collapses to one compact row with the primary action
    still visible. Tapping today's date cell or the row expands the guidance,
    secondary action and offline status; tapping again collapses it.
  - In-progress, completed, rest, no-plan and unresolved states stay fully open,
    so a warning or a result can never hide behind a chevron.
  - `data-home-card="weekStrip"` moved onto the rail. Hiding "This week" in
    Customize removes only the seven cells; Today remains pinned.
  - The home-today browser check now covers collapse/expand, the 44px Start
    target while collapsed, and the hidden-rail case.
- **2026-11-20 — Catalogue is metadata-only; imported form text removed.**
  - Kept all 5,555 usable openGym/ExerciseDB catalogue names, ids, muscles and
    equipment for search and plan import, but stopped shipping the 5,400
    unreviewed instruction/description sets (about half the catalogue payload).
  - Form guidance now comes only from the reviewed 157-entry core catalogue;
    imported exercises say "Form guide not reviewed yet."
  - Removed the in-app openGym/ExerciseDB licence disclosure; the legal
    attribution remains in NOTICE.md and the source link.
- **2026-11-20 — Complete openGym catalogue text and plan ID map.**
  - Imported all 5,555 usable openGym catalogue entries: 4,282 openGym-authored
    (AGPL-3.0) plus 1,273 ExerciseDB v1 entries openGym distributes under MIT.
  - Added `OPENGYM_ID_NAMES`, so openGym plan files can resolve exercisedb-era
    exercise IDs such as `0289` → Dumbbell Bench Press.
  - Added an openGym plan importer: weekdays map to program days, and each
    exercise keeps its sets, reps, starting weight and rest in a `prescriptions`
    sidecar. The cockpit target/ghost weight and rest timer read it.
  - Media remains excluded; NOTICE.md now carries the ExerciseDB MIT notice.
- **2026-11-20 — Settings sub-pages, saved-workout edits, simpler Plans and JSON plans.**
  - Settings is split into Profile / Training / Health / Appearance / Data with a
    global search and no-results state.
  - History now edits a finished strength session or run in place (weights, reps,
    distance, time, HR, notes) without changing its identity, date or route.
  - Plans is two surfaces: one searchable Discover list and My Plans (saved,
    completed, custom and imported). The category/difficulty chip walls and the
    multi-rail discovery stack are gone.
  - Plans export/import as portable `openhybrid-plan` JSON. Import always creates
    a fresh custom program; nothing shared is overwritten.
  - Plans chrome uses the shared icon set instead of emoji bookmarks/filter chips.
- **2026-11-20 — Home/Progress customization and Hybrid Score removal.**
  - `settings.ui` now stores hidden optional cards for Home and Progress. A
    shared Customize sheet on both surfaces persists changes, applies them live
    and resets to default; v12 seeds the empty preference. Pinned: safety flags,
    Today, quick actions and navigation.
  - Removed Hybrid Score from the Progress secondary destinations, the weekly
    review hero/arc/share card and the onboarding finale. The computation and
    recorded history remain available for the morning briefing/notifications
    during the one-release compatibility window.
- **2026-11-20 — Midnight theme, Home bodyweight card, In Focus removed.**
  - `js/theme.js` adds the icon palette (Midnight: navy, steel, cyan, lime) as
    the default for dark/system profiles, with Slate/Forest/Ember alternatives
    in Settings → Appearance. Schema v10 seeds the palette; Light is untouched.
  - Home now includes a compact bodyweight card: latest value, 30-day line with
    goal, weekly trend and a Log button that opens the prefilled sheet. The full
    graph remains in Progress.
  - Removed the In Focus carousel and its DOM chart module; Home is a decision
    surface, Progress owns deep charts. The Run quick action keeps the old
    `log-run-fab` affordance.
- **2026-11-20 — Reliable CSV and batch FIT import.**
  - The OpenGym/Strong/Hevy CSV reader now accepts semicolon and tab exports,
    UTF-16 Excel files, unit-suffixed headers, and imports cardio rows as
    archived runs instead of silently skipping them. Strength and cardio sharing
    one workout stay in one archived week.
  - Settings gains a multi-file Garmin/Wahoo/Coros FIT importer. Dated runs keep
    distance, time, pace, HR, splits and GPS; strength FIT files import time and
    heart rate only rather than guessing exercise names.
  - Re-importing the same CSV or FIT activity is refused by its stable identity.
- **2026-11-20 — Extended exercise catalogue text.**
  - Imported 4,282 openGym-authored exercises with instructions
    (`textSource: "opengym"`, AGPL-3.0) into the searchable/picker catalogue.
    `exercisedb` rows and all media are excluded; attribution is in NOTICE.md.
  - Mapping normalises names, equipment, muscles, movement and category into the
    existing openHybrid contract; imported entries remain unreviewed (no invented
    difficulty or safety notes).
  - Added attribution/provenance docs and a catalogue contract test.
- **2026-11-20 — Warm-up ramp, muscle load and bodyweight export.**
  - Optional warm-up ramp: editable 40/60/80% rows above the bar, rounded to
    the active profile's plates/pair counts, inserted once after the first
    working weight. `settings.autoWarmupRamp` is opt-in; schema v9 seeds false.
  - Progress → Muscle Load: per-muscle weekly credits/status from the Volume
    Guide plus a simple last-trained recovery label, summary and recovery-first
    ordering.
  - Bodyweight CSV export: every weigh-in, sorted and deduped, alongside the
    existing full training CSV.
  - Added `docs/UI_REFRESH_PLAN.md`: tokens/themes/accents, customizable Home
    and Progress data, openGym-inspired visual batches, and the Hybrid Score
    removal recommendation.
- **2026-11-20 — Bodyweight graph and weekly rate.**
  - Progress → Body weight now has a real chart with labelled axes, daily
    weigh-ins, a 7-day average and an optional goal line, plus 30-day/90-day/all
    ranges and a weekly-averages list.
  - `js/metrics/bodyweight.js` computes weekly means and a least-squares
    21-day rate (minimum six weigh-ins across ten days), with lose/gain/hold
    corridors and an on-pace verdict. `settings.targetWeight`/`rateGoal` are
    optional and seeded by schema v8.
  - Logging opens a prefilled sheet (last weight, today's date) with ±0.1/±0.5/±1
    steppers, a date picker, recent weigh-ins with edit/delete, and a primary
    Save. Selecting a past date updates that day instead of duplicating it.
  - A new bodyweight browser check covers the graph, goal line, rate status,
    range switch, stepper entry, recent list and goal editor.
- **2026-11-19 — Equipment inventory accuracy.**
  - Optional pairs per plate size (`plateSetup[unit].counts`): a target the rack
    cannot build now says how much is short instead of implying plates the
    lifter does not own. Blank counts keep the historical unlimited behaviour.
  - Per-profile dumbbell ladders and per-exercise machine stacks. Suggested
    loads snap to the nearest owned rung when a ladder is configured; without
    one, the existing increment-based suggestion is unchanged.
  - Schema v7 seeds the optional shape without changing existing plate math,
    bars or denominations. Settings gains count fields, a dumbbell ladder input
    and a machine-stack editor.
  - New openHybrid icon: two lanes forming an H (steel + cyan) joined by a lime
    running lane. Generated from `assets/brand/icon.svg` by
    `scripts/generate-icons.mjs` into square PWA 192/512/maskable assets and
    every Android legacy, round and adaptive-foreground size.

- **2026-11-19 — Renamed Helyx to openHybrid.**
  - Full identity rename: UI, docs, notifications, share/export filenames,
    service-worker cache prefix, Sentry release and release artifacts.
  - Android application ID and namespace moved to `com.mjb96.openhybrid`; the
    Kotlin source/test packages moved with them. This is a new app identity, so
    the README documents export/restore for existing installs.
  - Repository links point at `mjb96/openHybrid`; the GitHub repository is
    renamed to that canonical casing. The AGPL grant is unchanged.
- **2026-11-19 — Relicensed to AGPL-3.0 and opened the source.**
  - Replaced the all-rights-reserved `LICENSE` with the verbatim GNU Affero
    General Public License v3 text; `package.json` now declares
    `AGPL-3.0-only`.
  - Added `NOTICE.md` for Leaflet (BSD-2-Clause), Sentry (MIT), the bundled FIT
    parser/Buffer (MIT) and Plus Jakarta Sans (OFL-1.1).
  - Settings → App links to the corresponding source, and
    `tests/license.test.js` ratchets the licence text, package metadata, README
    grant, third-party notices and the in-app source link.
- **2026-11-19 — Parallel browser verification.**
  - `scripts/run-browser-checks.mjs` now runs the 34 independent checks through
    a worker pool instead of one blocking `spawnSync` at a time. Each check
    already binds port 0 and launches its own Playwright context, so isolation
    is unchanged; output is buffered and printed as one labelled block per
    check.
  - Default concurrency is 3 workers (2 on a 2-core machine, 1 on a single
    core) after four simultaneous Chromium launches produced rare launch
    deadlocks; `--serial` restores the old loop and `--concurrency=N` pins
    workers. Invalid values fail instead of silently going serial.
  - The measured CI browser phase was ~423 s across 34 checks, dominated by
    per-check Chromium startup. Pooled runs cut wall time to roughly a third.
  - Each check now has a 180 s watchdog that kills its whole process group
    (Chromium included) and fails as `exit 124`, so a Playwright deadlock cannot
    hold CI open until the job limit; `--timeout=N` overrides it, and Ctrl-C
    tears down every active check.
  - A timed-out check is retried once (`--retries=N`, 0 disables) after the
    process group is killed, because a hung Playwright launch is transient.
    Non-timeout failures are never retried. The success line only prints when
    the run actually passed; the earlier version could time out checks and still
    end with "All 34 passed".
- **2026-11-19 — Program-level progression styles.**
  - Added `js/programs/progression-style.js` with Double (default), Linear and
    Rep-first rules, surfaced in the custom program editor's Progression tab and
    stored as `program.progressionStyle`.
  - `suggestProgression` keeps the existing RPE/fatigue/cut/stall safeguards:
    Linear holds on a missed top set; Rep-first builds to target + 2 reps before
    adding load; Double remains the current behaviour.
  - `computeDiagnosticForLift` accepts the program style and the workout coach
    target follows it. The program-editor browser check covers selection and
    persistence.
- **2026-11-19 — Equipment profiles for different gyms.**
  - Added `js/equipment-profiles.js` (pure model) and a v5→v6 migration that
    seeds one profile from the existing kit; the legacy `settings.equipment` /
    `settings.bandWeights` fields stay as the active profile's projection so
    program fit, swaps and plate paths keep working unchanged.
  - Settings → Equipment now has a profile selector, editable name, and
    add/delete actions. Deleting the last profile is refused; deleting the
    active one falls back to the first.
  - Each profile also carries its own kg/lb bar weight and plate denominations;
    `plateHint` uses the active profile. The per-side line in the workout logger
    is opt-in (`settings.showPlateHints`, default off) so the earlier
    target-line simplification stays intact by default.
  - The browser check seeds a commercial gym and a home profile, switches
    between them, edits plates, toggles hints, renames, adds, deletes and
    verifies persistence.
- **2026-11-19 — Modules: hide Running, Fasting, Health and Recovery.**
  - Added Settings → Modules switches persisted in `settings.modules`, default on.
  - Home hides the run quick action, run trend card, active fast pill and fasting
    insight; Train filters run/walk quick starts and recent runs; Progress drops
    running/recovery domains and fasting/projection destinations; Settings hides
    Fasting and Health Connect sections.
  - Data is never deleted. Hidden analytics sections carry `data-module` hooks,
    so a deep link cannot reopen a disabled module; stored history stays intact.
  - Dummy run data covers the module gate in `tests/module_gates.test.js`.
- **2026-11-19 — Home rebuilt as a decision surface.**
  - Home now reads: greeting/date → Today card → safety flags → seven-day week
    strip → one coach insight → quick actions. The In Focus charts remain as a
    secondary section below the fold for their existing attribution and deep-link
    contracts.
  - The week strip is a pure model (`js/home/week-strip.js`) with done / today /
    missed / planned / rest states and opens Activities for a recorded date.
  - Quick actions cover bodyweight, quick workout, run logging and Activities.
  - Tests cover week-strip states, week-start rotation, run completion and a
    rest-only week. Existing Home Today, attribution, running and touch-target
    browser contracts are preserved.
- **2026-11-19 — OpenGym/Strong/Hevy workout CSV import.**
  - Added a clean-room CSV reader (`js/portability/import-workout-csv.js`) for
    the public one-row-per-set export shape used by OpenGym, Strong and Hevy.
    No OpenGym code is copied.
  - Imports strength sets into archived `arch:import:<id>` weeks with stable
    session IDs, preserving warm-ups, RPE/RIR, workout notes, dates and duration.
    Re-importing the same file is idempotent and the active program is untouched.
  - Added **Settings → Data & backup → Import Workout History (CSV)** with a
    preview and confirmation. Cardio rows are counted and skipped in this pass.
  - Tests cover quoted CSV, OpenGym/Strong/Hevy headers, unit conversion,
    warm-ups, archived-week mapping and idempotency.
  - Bodyweight CSV import followed: `import-body-csv.js` reads the
    `date,weight_kg` export, keeps the last reading per day, converts units and
    never overwrites an existing date. Settings auto-detects workout vs body file.
  - Run/cardio import is deferred: the owner's export has no cardio rows, so
    strength + bodyweight is the import scope for now.
- **2026-11-19 — Supabase removed; the app is local-only.**
  - Deleted the Supabase client, auth/sync/conflict modules, cloud recovery
    snapshots, account UI, edge function and RLS SQL. `package.json` no longer
    carries `@supabase/supabase-js`; the vendored runtime is Sentry only.
  - `/api`-free: onboarding now offers only a JSON backup restore; Settings has
    no account/cloud section; the state mirror and JSON/CSV export/backup are
    the persistence story.
  - Privacy policy, Play Data Safety guide, store listing, threat model and
    versioning docs updated for the local-only posture.
  - Verification: 1,771 tests, typecheck, precache, smoke; browser 32/32;
    Android test/lint/assemble pass.
  - Next: OpenGym history import.

- **2026-11-19 — Android state mirror for offline durability.**
  - Added `StateMirrorBridge` and `StateMirrorSafe`: the Android shell now
    keeps an app-private copy of the serialized app state, written atomically
    (temp file → fsync → rename) with a `.bak` of the previous good copy.
  - `js/state/mirror.js` restores the mirror only when localStorage is missing,
    corrupt or older; it writes after every local save and coalesces bursts.
    A localStorage quota failure now says whether the change reached the private
    mirror or was not saved, instead of claiming success.
  - Import rewrites the mirror; reset and account deletion clear it. The
    threat model, ADR-002 and the bridge list were updated for the sixth native
    bridge.
  - Verification: 1,808 JS tests, typecheck, precache and smoke; Android
    `testDebugUnitTest`, `lintDebug` and `assembleDebug` pass (5 new JVM tests).
  - Next: verify mirror recovery on a physical device, then decide whether the
    full native rewrite is still wanted now that the WebView shell has durable
    local storage.
- **2026-08-13 (later) — Shed PPLUL replaced its fixed wave with the owner’s
  performance-based ongoing block.**
  - The five lifting days now match the supplied plan exercise-for-exercise and
    set-for-set: reduced low-fatigue back/rear-delt/single-leg volume, Friday
    paused bench instead of close-grip bench, Saturday paused conventional
    deadlift, and the optional farmer carry reduced to two sets. Thursday is
    explicitly 45–60 minutes of conversational-pace walking; it remains an
    optional recovery day rather than becoming a mandatory Run Day.
  - Removed the 8/6/4 calendar, automatic Weeks 4/8 deloads and Week 12 rep-PR
    assessment. Every week now keeps the authored rep ranges; repetitions, load,
    RIR and execution determine progression. Weeks 4, 8 and 12 are review
    checkpoints only, with a 30–50% volume reduction suggested only when fatigue
    evidence supports it.
  - Retained a renewable 12-week app window instead of shortening the catalogue
    entry to four weeks, so an active run already past Week 4 is not invalidated.
    `ongoing:true` and `reviewEveryWeeks:4` state the real intent. No workout or
    history data is migrated or rewritten.
  - Added `Paused Barbell Bench Press` and `Paused Conventional Deadlift` as
    distinct reviewed exercise identities, so their history and PRs never merge
    with the standard variations. The supplied performance baselines remain
    reference metadata, never auto-filled prescriptions.
  - Shed’s authored programme/week/exercise guidance now renders on the real
    detail page rather than sitting unused in catalogue metadata. A Chromium
    guard proves the new brief, paused lifts and active-recovery day are visible,
    the retired wave is absent, and the page has no 320–412px overflow.
  - Verified 1,800 unit tests after merging the browser-network guard from main,
    plus typecheck, smoke, regenerated precache, and the
    programme-detail browser check. Next: extract supersets from `workout.js`;
    event routers remain last.

- **2026-08-13 (later) — post-merge release/deploy browser flake removed at the
  network boundary.**
  - PR #213's exact Git tree passed both required Web checks, then the two
    `main` publication workflows failed in different random subsets of the same
    32 checks. A rerun failed in three different checks again. Every functional
    assertion passed; each failure was only Chromium's anonymous "Failed to
    load resource: 404" console line.
  - A request probe showed the only normal boot-time external resources are the
    Google Fonts stylesheet and font file. Browser product checks now create
    contexts through `createBrowserContext`, which permits their local fixture
    servers and deterministically blocks every external HTTP(S) host. A missing
    local module, stylesheet, icon or manifest still reaches the page as a real
    404 and fails loudly.
  - `tests/browser_check_network_guard.test.js` prevents a future product check
    from bypassing the isolated context. The performance baseline is an explicit
    exception: it retains direct contexts and its own online/offline scenarios,
    so the font-loading performance contract is still measured rather than
    hidden.
  - Verified 1,800 unit tests, typecheck, smoke, precache, and all 32 required
    browser checks. Next: push the fix PR, confirm both Web checks are stable,
    then return to the supersets extraction; routers remain last.

- **2026-08-13 — PR #213 reconciled with the run-unit extraction already on
  main.**
  - Merged main's `run-units.js` and its 10 tests without duplicating the pure
    conversion helpers: `run-logging.js` imports them and owns when the UI
    boundary is applied; `workout.js` remains the 1,837-line facade.
  - Combined the working brief and roadmap histories, renumbered the completed
    seams in landing order, and regenerated one precache containing
    `run-units.js`, `run-logging.js`, and `set-mutations.js`.
  - Verified 1,797 unit tests, typecheck, smoke, precache, and all 32 required
    browser checks. The safe-area check that produced the old push-run's
    anonymous 404 passed first time. Next: extract supersets; routers remain
    last.

- **2026-08-11 — fifth workout seam: set mutations extracted.**
  - `js/workout/set-mutations.js` now owns adding and removing set rows,
    removal Undo, warm-up/type/RIR edits, bodyweight prompting, and direct/band
    load selection. `js/workout.js` fell from 2,130 to 1,837 lines while keeping
    its public handler surface and all four event routers stable.
  - A focused browser/unit run exposed the renderer's shared bodyweight lookup;
    it is now an explicit import from the new module rather than duplicated.
    The split guard also refuses to let the new module become orphaned or import
    workout.js back.
  - Verified 1,787 unit tests, typecheck, smoke, precache, and the relevant
    browser contracts. Next: extract supersets; routers remain last.

- **2026-08-11 — fourth workout seam: cockpit run logging extracted.**
  - `js/workout/run-logging.js` now owns the run card's render/persist boundary,
    unit-boundary integration, imported detail/map rendering, safe live-card
    positioning, and manual pace/time derivation. Pure conversion stays in
    `run-units.js`. `js/workout.js` fell from 2,334 to 2,130 lines without moving
    the event routers or changing its public surface.
  - Added regression coverage for manual pace/time derivation and a miles edit
    updating one canonical-km run session without dropping FIT cadence data.
    The live-run source assertions now follow the implementation into the new
    module, and the split guard refuses to let that module become orphaned.
  - Verified 1,787 unit tests, typecheck, smoke, regenerated precache, and all
    32 required browser checks. Next: extract set mutations; supersets follow,
    and the routers still move last.

- **2026-08-10 (third) — run-unit conversion extracted, and tested for the first
  time.** `js/workout/run-units.js`; workout.js 2,379 → 2,334.
  - Line count is the least interesting part. These were PRIVATE helpers, so the
    mile conversion path — every athlete using `distanceUnit:'mi'` — had never
    been tested by anything. Extraction made them reachable and they now have 10
    cases, including that a pace is never invented from a distance with no time.
  - Two of my own mistakes, both caught by running rather than reading: I asserted
    a number where the functions return strings, and my browser verification used
    `distance:` where the state field is `dist:` — which produced an empty input
    and would have passed as "verified" while proving nothing. The second is the
    more dangerous kind, and it is the third time this session a fixture field
    name has quietly falsified a check.
  - Proven end to end afterwards: 10 km stored renders `10 @ 5:00/km` and
    `6.21 @ 8:03/mi`.
  - Not run: `running-analytics-check`, whose container threshold (26s vs ~2s in
    CI) exceeds a sane local timeout. It is analytics, not the cockpit run panel,
    and CI covers it.

- **2026-08-10 (later) — export audit said "do nothing", and the next cut found a
  bug I had shipped the day before.**
  - The audit disproved my own note. **Zero of workout.js's 44 exports are dead**;
    the 23 that app.js does not import are the event routers' call surface.
    Un-exporting them would have broken the very next step.
  - It also reversed the plan: the routers are 81 lines dispatching to 27 local
    functions, so they must move LAST, after the handlers they call. I had
    proposed them next. Recorded so the order is not re-derived wrongly.
  - `js/workout/clear-log.js` extracted instead (2,492 → 2,379 lines) — and doing
    it surfaced that my `switchTab` context wrapper **dropped its second
    argument**, so discarding a workout committed UI state for the discarded
    workout. Shipped in #209, invisible: no types, no error, no failing test.
    Fixed with `...args` on every wrapper plus a regression test verified against
    the broken form.
  - Both of this session's real defects came from the type-checker or from
    extraction forcing me to read call sites — not from reasoning about the code.
    That is now twice that `@ts-check` on a newly extracted file paid for itself.


- **2026-08-10 — `main` red on a Monday, and the cause was a check I had
  classified as safe.** `home-attribution-check` failed in CI on PR #210.
  - **First: it was not the refactor.** The same check fails on clean
    `origin/main`, verified by checking main out and running it. Worth doing
    deliberately — earlier in this work I blamed my own diff for a flake that was
    not mine, and the reflex is easy to repeat.
  - The real cause is the weekday-dependence class again, from the "arithmetic
    only (7)" bucket I had judged harmless. It was not: this check derives a
    comparison WINDOW and a wed/fri "alternate day" from the weekday, not just a
    week start. On a Monday "this calendar week" is one day long and the
    same-exercise delta it asserts cannot exist.
  - Pinned to Thursday. Wednesday was the obvious pin and was WRONG — it collided
    with the check's own alternate-day choice and turned one failure into three.
  - **The other six were then run, not reasoned about.** Five pass on that
    Monday; the sixth fails on the documented container-speed threshold. So the
    classification held for them, and was wrong only where a weekday read meant
    more than week-start arithmetic — which is the distinction the roadmap now
    records.
  - `UNPINNED_BACKLOG`: 10 → 7 → 6 across the two sessions.


- **2026-08-09 (ninth) — first real cut of workout.js: exercise selection
  extracted. 2,670 → 2,492 lines.**
  - Two dependencies pointed backwards. `_unitOf` was read on both sides, so it
    became `js/workout/units.js`; `renderWorkout` is now registered with the
    context, so the picker requests a redraw instead of importing workout.js.
    Both resolutions keep the graph a tree, which is the property everything else
    depends on.
  - **The type-checker found two things a grep would not.** The extracted block
    referenced `browseExercises`, `equipmentLabel` and `EXERCISE_CATEGORY_LABELS`
    that I had not carried over, and `workout-order.js` is at `js/`, not
    `js/workout/`. Adding `@ts-check` to the new file — which the original never
    had — is what surfaced them.
  - **Verified by driving it.** This code is DOM-heavy and near-untestable in
    isolation, so a scripted swap and add proved the new redraw hook end to end:
    the cockpit redrew, the modal closed, state persisted.
  - `tests/workout_split_guard.test.js` guards the shape (no back-imports,
    dependency-free context, no orphans, public surface intact). Each of the four
    was verified to fail when violated — and the guard's own first run reported
    `devWarn } from './debug.js'` as a missing export, because a lazy regex
    spanned several import statements. A guard that has never failed has not been
    tested either.
  - Found in passing: **app.js imports 21 of workout.js's 44 exports.** Half the
    public surface is internal-only or dead. Recorded for audit before the next
    seam rather than acted on here.


- **2026-08-09 (eighth) — workout.js split unblocked: the injected context is its
  own module.** `js/workout.js` is 2,670 lines with 44 exports and exactly one
  consumer (`js/app.js`), which makes it safe to carve up — except that every
  candidate module needed the six app accessors the file held as module locals,
  and could only reach them by importing the file back.
  - `js/workout/context.js` now owns them. Pure move, no behaviour change, and
    the enabling step rather than the improvement.
  - **It nearly was not a pure move.** Two readiness guards tested whether the
    accessor FUNCTIONS existed. Wrapping them made those tests permanently true,
    so two render paths would have run before the app wired anything. Caught by
    reading the call sites rather than trusting the description of the change.
  - The precache root guard shipped earlier today caught the new module
    immediately — the first thing it protected was a file added hours later.
  - Next seam scoped and recorded rather than half-started: exercise selection
    shares several private helpers with the rest of the file, so it is a wider
    cut than its export list implies and deserves its own verified slice.


- **2026-08-09 (seventh) — Progress detail screens audited; NO change warranted,
  and the audit exists so this is not re-litigated.**
  - I proposed a redesign of the Strength detail on the basis that it renders
    ~867 nodes, opens on ten metrics and shows four `--` tiles above the per-lift
    progression. **That measurement was wrong.** It came from clicking the first
    `[data-action="open-analytics"]` in document order — a hidden control in an
    unrelated section — rather than the hub's Strength card, and from a fixture
    with no RPE logged, which is why load metrics read `--`.
  - Rendering every context deliberately gives the real picture. All eight are
    lean and none shows a single `--`:

    | context | nodes | height |
    |---|---:|---:|
    | strength | 37 | 601px |
    | strength-volume | 92 | 900px |
    | muscle | 76 | 842px |
    | weekly-review | 22 | 406px |
    | running | 25 | 469px |
    | recovery | 38 | 842px |
    | hybrid-score | 108 | 565px |
    | projections | 43 | 570px |

  - The dense load-model dashboard is real but lives behind an **Overview | Stats**
    tab the athlete opts into — which is exactly what 3B asks for ("keep CTL/ATL/
    TSB and formula-level values behind explanations"). It was already right.
  - **Phase 3 needs no presentation work.** The remaining item is still readiness
    COMPONENTS, still blocked on a persisted readiness series, still deliberately
    deferred. Do not re-open the detail screens on the strength of a screenshot;
    render the context and count.
  - Method note worth keeping: two of my measurements this session were wrong in
    the same way — a selector that matched something other than what I believed
    it matched, reported with confidence. The touch-target and performance checks
    both survived because I verified them by making them FAIL. This audit did not
    have that property until I rendered each context by name.


- **2026-08-09 (sixth) — a personal copy silently lost its programme's
  progression, reported from real use.** Shed PPLUL showed **4 × 8 for every
  lift on every day**, deadlift included, where the spec has six distinct
  accessory prescriptions and a separate deadlift wave.
  - **The catalog programme was fine.** Driving every training day across weeks
    1, 4, 5, 9 and 12 reproduced nothing — all correct. The bug was in the
    athlete's COPY: `duplicateCustomProgram` deep-clones, so a copy made before
    its source gained `progressionModel` has no hook, `isShedPplulProgram`
    returns false, and every lift collapses to the single shared week modifier.
    Because the copy lives in the athlete's own state, shipping a corrected
    catalog never reaches it.
  - Fix is READ-TIME: `liftTarget` resolves the model from `sourceProgramId`
    when the programme itself has none (`withInheritedProgressionModel`,
    `js/engine.js`, WeakMap-cached per programme object). Nothing stored is
    rewritten — no migration, sync or export surface, and the Phase 4C ADR gate
    is untouched. Copies repair themselves on the next render.
  - **Edits survive.** A swapped-in exercise is simply unauthored by the model,
    so the resolver returns null and the normal fallback applies — the same
    boundary that already protects an exercise added mid-session. Guarded by a
    test, along with "no source ⇒ no inheritance" so a self-built programme can
    never acquire a progression it was not given.
  - Already-materialised weeks self-correct: unlogged accessories reconcile to
    the right set counts and a logged set keeps its row. Verified in the browser
    against a week materialised under the broken prescription.
  - This is a CLASS, not one programme — any copy of any programme whose
    progression model landed later had the same silent failure.
  - Verified: 1,780 unit tests (+4, each verified to fail without the fix),
    typecheck, smoke, precache regenerated, workflow gates, and the J&T,
    preview-consistency and copy-program browser checks.


- **2026-08-09 (fifth) — performance baselines, and the first run found a
  12-second first paint.** `scripts/performance-baseline.mjs`.
  - `index.html` loaded the Google Fonts stylesheet as a plain render-blocking
    `<link>`, under a comment asserting `display=swap` kept first paint fast.
    That comment was wrong: `display=swap` governs the font FILE, not the
    stylesheet, which blocks rendering until it loads or fails. On a network that
    cannot reach `fonts.googleapis.com` — every offline start of this PWA —
    **FCP was 12,656ms, and 12,530ms of it was that one request**. Now 280ms.
  - **I introduced a second bug fixing the first, and the gates caught it.**
    `js/font-css.js` is a classic `<script>`, so nothing imports it, so the
    precache generator's walk from `js/app.js` never saw it. Offline it would
    404, the stylesheet would stay `media="print"`, and the brand font would
    never apply — on precisely the start the precache exists for. Fixed at the
    generator; the test now derives script roots from `index.html` instead of
    keeping a second hand-written list that could drift the same way.
  - **Twice this session a "60-second hang" was my own fixture** — first week 1
    dated five years ago, then every day marked `finished` so Home offered
    "Review workout" and the cockpit never opened. Both are written into the
    generator as comments. Neither was an app defect and both would have been
    embarrassing to report as one.
  - Deliberate restraint on budgets: only three things are asserted, all
    structural. Wall-clock is reported, never asserted — this container is ~3×
    slower than CI and neither is a phone, so a millisecond budget would be
    flaky or vacuous. Every asserted budget was verified to FAIL by restoring
    the defect it guards.
  - Verified: 1,776 unit tests (+2), typecheck, smoke, precache regenerated,
    workflow gates.
  - Next: run the harness against a deployed build on a real device (`[You]`);
    Phase 6 maintainability (splitting `js/workout.js` and `js/app.js`).


- **2026-08-09 (fourth) — live-run and onboarding walked; 875 controls across 12
  surfaces.** This closes the touch-target sweep.
  - **The only real defect was third-party.** Leaflet ships its map zoom buttons
    at 30×30 and injects them at runtime, so they exist in no markup in this repo
    — invisible to every static test by construction, on the one surface an
    athlete operates while moving. Now 44×44. Leaflet's credit link is exempt
    with arithmetic; the zoom buttons in the same map are not.
  - **A COVERED control is not that surface's control.** Onboarding exposed this:
    Home stays `.view-container.active` underneath the overlay, so its week
    arrows were measured and correctly found unreachable — a true measurement of
    a non-problem. The fix (skip anything whose own centre resolves to a
    different element) also stopped every modal double-counting the cockpit
    behind it, dropping add-exercise from 383 to 359 controls. The totals got
    smaller and more honest at the same time, which is the right direction.
  - Verified: 1,774 unit tests, typecheck, smoke, precache regenerated, workflow
    gates, active-run and safe-area checks, and the check verified to FAIL on a
    Leaflet-control regression.

- **2026-08-09 (third) — the touch-target walk extended to the cockpit and its
  modals: 145 controls measured → 895.** The four nav destinations are where the
  app STARTS; the cockpit is where a session is actually spent.
  - **Both naming defects were in the set row** — the single most-used control in
    the app. The weight input carried `aria-label="Effective load for set N"`;
    the reps input beside it carried nothing. Someone labelled one and missed the
    other, and nothing was watching. The completion checkbox's only name was a
    `✓` glyph from its wrapping label, which is a name a resolver accepts and a
    human cannot use.
  - Six undersized cockpit controls, the worst a 21px pace input. All are reached
    mid-workout and one-handed.
  - Every modal opener is ASSERTED, not best-effort: a selector that stops
    matching fails the check instead of quietly measuring nothing. Verified by
    introducing a typo. This is the same silent-skip failure the `jt-shed` check
    shipped for months, and it would have been very easy to reproduce here.
  - Verified: 1,774 unit tests, typecheck, smoke, precache regenerated, workflow
    gates, the five cockpit browser checks re-run individually, and the extended
    check verified to FAIL on both a naming regression and an unopenable modal.
  - Next: the live-run surface (`run-session-active`) and onboarding.

- **2026-08-09 (later) — Phase 6 accessibility: touch targets measured in the
  real app.** Phase 6 is `CONTINUOUS`, not queued behind Phase 4, so it needed no
  wait. Started with touch targets because the evidence was already in hand from
  driving the app in earlier sessions.
  - **The static a11y test could not have found any of this.** It greps
    `index.html`; every offender was rendered from a JS template literal. The
    worst was a **5×5px** carousel dot with no accessible name — 1/77th of the
    required area, in the app for as long as the Plans hero has existed.
  - Measuring honestly took three iterations, and the first two would have
    shipped false results. Naive `querySelectorAll` reported 373 controls and 83
    failures — but every view stays in the DOM, so the Settings panel's inputs
    were counted on all four destinations; 235 of those controls were not on
    screen. Then "unnamed" flagged every correctly-labelled checkbox, because it
    checked `aria-label` and ignored `<label for>`. Real numbers: 145 visible
    controls, 23 under 44px, 3 unnamed.
  - Fixed to 2 and 0. The 2 are geometric floors with the arithmetic recorded,
    not preferences — notably the carousel dots, where a nominal 44×44 would
    have made two of the three dots unreachable behind their neighbour's hit
    area. A reachable 10×44 beats an unreachable 44×44.
  - `.hit-target` (`css/styles.css`) is the new mechanism for controls whose
    small visual size is deliberate: the paint is unchanged, only the hit area
    grows. Written down with it: never expand past half the gap to the next
    control, or overlapping targets make the earlier one unhittable.
  - The check was verified to FAIL twice, by reverting a fix and by breaking
    `.hit-target`'s positioning context — a check that cannot fail is a file,
    not a guard.
  - **One hypothesis I recorded was wrong, and measuring is what caught it.** I
    reasoned that `.hero-banner`'s `overflow: hidden` must crop the dots' 44px
    hit area to ~34px and was about to move the dots up to "fix" it. Probing
    outward from the dot centre returned a reachable 44px tall × 10px wide,
    exactly as designed. The clipping never happened. Worth remembering: the
    reachability probe exists precisely so this class of reasoning gets checked
    instead of acted on.
  - Verified: 1,774 unit tests (+5), typecheck, smoke, precache regenerated via
    `npm run precache:gen` (CSS changed, so `CACHE_NAME` had to move or installed
    PWA clients would never receive the fix), workflow gates, full browser suite.
  - Next: extend the walk to modal/sheet surfaces and the in-session cockpit,
    which the four-destination walk does not reach.

- **2026-08-09 — the three fragile clock-dependent checks pinned; one of them was
  not asserting what its name claims.** `home-today`, `active-program-edit` and
  `jt-shed` now pin to Monday 2026-08-03 in `Australia/Sydney`. Each was run
  individually to a pass rather than swept.
  - **`jt-shed` was worse than the 2026-08-08 classification guessed.** That entry
    reasoned it "already branches on `isJtTrainingDay`, so it may be safe by
    construction". The branching WAS the defect: scenarios B, C and D were skipped
    whole on the weekdays that did not suit them, so on Wednesday and Sunday the
    check ran, printed a handful of `ok` lines and passed without exercising the
    cockpit, the switch-away-and-back guarantee, or the Block-2 back-off model at
    all. Guarding against a red `main` had quietly become a hole in coverage.
    Removing the branches restored 25 assertions that only ran four days in seven.
  - The guard test's silent-skip regex matches `if (expectedByDay[todayKey])` and
    did not see `if (isJtTrainingDay)`. A regex over shapes catches the shape it
    was written for; it is a ratchet against regression, not a search for
    instances. The remaining seven were re-read rather than trusted to it.
  - Also fixed in all three: `new Date(\`${iso}T12:00:00\`)` parses as LOCAL time,
    so `.getUTCDay()` could name the previous day on a host east of UTC. CI runs
    in UTC, so this was invisible there. Now `T12:00:00Z`.
  - `UNPINNED_BACKLOG` is down from ten to seven — all arithmetic-only
    (week-start maths), none of which uses the weekday as a program day key.
  - Verified: 1,769 unit tests, typecheck, smoke, precache manifest, and all three
    edited checks re-run individually.
  - Next: the Phase 6 accessibility sweep (44px targets, keyboard reachability,
    labels on icon controls and charts) — Phase 6 is `CONTINUOUS`, not queued
    behind Phase 4, and this session's browser work surfaced concrete offenders.

- **2026-08-08 — `main` red on a Sunday, and the fix is a guard rather than a
  third patch.** `train-landing` and `active-run` both failed because
  `hybrid_engine` rests on Sunday: the landing offers a wellness check-in instead
  of a workout, and the picker lists no Sunday session. Nothing wrong with the app
  — the same weekday dependence as the Saturday `no prescribed lift` failure and
  the jt-shed silent skip.
  - **The real finding is about me, not the checks.** I had already fixed this
    twice and had the evidence in hand — a grep listing a dozen clock-reading
    scripts — and fixed only the two that were failing at the time. Fixing
    instances of a class you have already named twice is how it comes back a
    third time.
  - Both checks pinned. `tests/browser_check_clock_guard.test.js` now enforces the
    class: read a weekday from the wall clock ⇒ pin the clock; never gate the main
    assertion on today's weekday; and an `UNPINNED_BACKLOG` of the remaining ten
    that may only shrink, with a companion test that fails if a name lingers after
    its check is pinned.
  - Those ten all pass on a Sunday (CI's Sunday run failed exactly 2 of 30), so
    they are latent rather than broken — each waiting for the weekday its own
    fixture programme rests.
  - Verified: 1,769 unit tests (+4), typecheck, smoke, precache, workflow gates,
    and train-landing / active-run / jt-shed-simplified re-run on the Sunday that
    broke them.

- **2026-08-07 — 4D batch 3: 32 → 48 of 155, and a flake diagnosed rather than
  blamed.** Next 16 by programme usage — Plank, Rear-Delt Fly, Face Pull, DB
  Shoulder Press, Lat Pulldown, Front Squat, Band Face Pull, Push-Up, Dip,
  Incline DB Curl, Hanging Leg Raise, Close-Grip Bench, One-Arm DB Row, DB Lying
  Leg Curl, Leg Curl, SkiErg. The shape guard from batch 2 caught nothing, which
  is what it is for.
  - **`exercise-picker-browser-check` failed once, and it was NOT the change.**
    First reaction was to treat a red check on my own diff as my regression;
    running the same code again passed, and clean `main` passed too. The real
    cause was a fixed `waitForTimeout(300)` before a click, racing the Plans
    render in a container ~3× slower than CI. Replaced with a `waitForSelector`,
    then run twice more to confirm. Recorded because a timing flake that looks
    exactly like a regression costs more than the second it saves — and because
    "verify before concluding" applies to blaming yourself as much as to blaming
    the code.
  - Verified: 1,765 unit tests, typecheck, smoke, precache, workflow gates, and
    exercise-picker (×3).

- **2026-08-07 — 4D batch 2: the 16 most-programmed lifts got their instructions,
  difficulty and safety notes.** 16 of 155 reviewed → 32 of 155.
  - Batch chosen by **measured usage across the programme catalogue**, not
    alphabetically: Back Squat appears in 41 programme days, Barbell Bench Press
    31, then Row / Lateral Raise / Conventional Deadlift / Romanian Deadlift at 26
    each. Reviewing the lifts an athlete actually meets beats reviewing the
    lifts that sort first.
  - A **shape guard** now backs the content: an entry with instructions must carry
    a difficulty from `EXERCISE_DIFFICULTIES` and at least one safety note, and
    every line must read as a sentence. An exercise that says how to do it and not
    what to watch for fails the suite — which is the failure mode that matters
    here, and the one a later batch is most likely to reintroduce.
  - `EZ()` renamed `REVIEWED()`: it was never EZ-bar-specific, only first used
    there, and the name would have misled the next batch.
  - **Said plainly: this content is offered for review, not as expert
    instruction.** It is conservative, standard gym guidance; safety notes are a
    claim shown to someone loading a barbell, so batches stay small enough to
    actually read in a PR. 123 entries remain.
  - Verified: 1,765 unit tests (+4), typecheck, smoke, precache, workflow gates,
    exercise-picker and program-editor browser checks.

- **2026-08-07 — 4D opened with muscle browsing, and the oldest deferred item
  finally done.**
  - **`jt-shed-simplified` stopped lying by omission.** Its cockpit assertion was
    keyed by weekday behind `if (expectedByDay[todayKey])`, and J&T rests on
    Wednesday and Sunday — so two days in seven it ran, printed nothing, and
    passed without asserting anything. Pinned to a Monday with the `pinClock`
    helper built for the finish-review fix, and the guard is now an assertion.
    This had been deferred four sessions running; it went first this time.
  - **Primary-muscle browsing.** `MUSCLES` has 19 anatomical keys — exactly the
    "anatomical clutter" 4D says not to expose. Six training words instead
    (Chest / Back / Shoulders / Arms / Legs / Core), covering every anatomical key
    exactly once, filtering on FULL credit only: any-involvement returns 21
    exercises for glutes against the 8 that actually train them, and a glutes list
    containing Bench Press is not a filter. Both pickers, composing with search
    and equipment.
  - **A control that lied about itself:** the filter beside it read "Filter by
    muscle group" / "All muscle groups" while filtering
    push/pull/legs/core/conditioning. It says "All movements" now — the muscle
    filter it claimed to be is the one that just got built.
  - **Honest edges:** conditioning movements with no single primary muscle
    (Burpee, Kettlebell Swing, Rowing, SkiErg) are not forced into a group, and
    custom exercises — which carry no catalogue muscle data — are withheld while a
    muscle filter is active, exactly as the existing filters already behave.
  - **Measured for the metadata half of 4D:** all 80 entries carry the fields, but
    only 13 of 80 have real `instructions`; `safetyNotes` and `difficulty` are
    empty on most. `muscles` / `movement` / `equipment` are complete on all 80,
    which is what made this browsing work possible at all. The remaining ~67 need
    authored content, and safety notes are a claim shown to athletes — batched
    with review rather than bulk-generated.
  - `tests/exercise_catalog.test.js` +8. `exercise-picker-browser-check` gained a
    4D section, including that three selects fit one row at 320px and none falls
    under 44px. Verified: 1,761 unit tests, typecheck, smoke, precache, workflow
    gates, and the exercise-picker / program-editor / jt-shed-simplified /
    core-ergonomics browser checks.

- **2026-08-07 — Phase 4C finished: one undo, three dialogs gone, and a button
  that had never worked.** Interaction principle 5 prefers Undo over repeated
  confirmation; the builder had the dialogs *without* the Undo, so removing an
  exercise or wiping a day to rest cost a modal and was still permanent.
  - `captureProgramDraft` / `restoreProgramDraft` snapshot the whole editable plan
    rather than the one field an action touches — one shape that cannot be got
    subtly wrong per action. **Plan only:** logged workouts live in `state.weeks`
    and are never captured, so an undo cannot rewrite training history. A test
    asserts the snapshot's keys are exactly `days` / `weeklyVolModifiers` / `label`.
  - One strip above the section body, naming the edit, covering remove / add /
    replace / reorder / rest-day / copy-day / progression. The progression-only
    undo shipped earlier the same day was folded into it rather than left as a
    second mechanism.
  - **A dead control, found only by driving it:** the day card's "Make rest day" /
    "Add training" toggle carried no `data-day`, and both handlers are guarded by
    `&& day`. That button had never done anything since it was written. The browser
    check now clicks it, and the reason is a comment above `renderSchedule` so it
    cannot quietly regress.
  - **Repeated my own mistake:** a backtick inside an HTML comment terminated a JS
    template literal again — the same defect from earlier in this session. Caught
    by the browser check (`days=0 focusedCards=0`), not by review. The note now
    lives in a JS comment outside the template. Prose containing code punctuation
    does not belong inside a template literal.
  - `tests/program_editor.test.js` +6. `program-editor-browser-check` gained an
    undo section driving remove → undo → rest-day → undo. Verified: 1,753 unit
    tests, typecheck, smoke, precache, workflow gates, and the program-editor /
    active-program-edit / modal-accessibility / core-ergonomics browser checks.

- **2026-08-07 — Phase 4C: the builder can be asked one question instead of 36.**
  Name, days and exercises were already Simple editing; "broad progression" was
  the gap, and the only way to say *make this get harder* was a per-week grid of
  three inputs times every week — 36 fields on a 12-week plan, before the
  programme exists. Progression now opens on **Simple**: three shapes plus a
  deload cadence, writing the same `weeklyVolModifiers` the grid writes, so no new
  stored field exists and the 4C ADR gate on normalised per-lift prescription
  DATA is not approached.
  - Choosing a shape only PLANS. The block is described in a sentence first
    ("3 sets · 8-10 reps across 3 training weeks · 1 deload week (4)") and nothing
    is written until Apply — rewriting every week at once is not something to do
    to someone silently. Apply returns a deep snapshot, so Undo restores exactly
    what was there, including hand-tuned weeks.
  - Shapes ramp from the athlete's own week-1 values rather than fixed constants,
    and a deload never consumes a step of the ramp it exists to recover from.
  - **Found by driving it, not by reading:** the Advanced week rows had a 36px
    "Copy W-1" and a 40px deload toggle against the app's 44px standard. They had
    never been measured because the editor check only ever looked at the Schedule
    tab; it now visits Advanced, and both use `--touch-target`.
  - `tests/builder_progression_shapes.test.js` (13 cases, including that planning
    is pure, that undo is a snapshot rather than a live reference, and that a
    stored rep RANGE like "8-10" survives a steady block intact).
    `program-editor-browser-check` gained a 4C section driving
    choose → preview → apply → undo → Advanced. Verified: 1,747 unit tests,
    typecheck, smoke, precache, workflow gates, and the program-editor /
    active-program-edit / program-detail-viewport / core-ergonomics browser checks.
  - **Left undone and stated:** day reorder/replace/copy/rest-day conversion are
    direct but not undoable. Only progression is. A shared editor undo is the next
    slice, not something this change quietly claims.

- **2026-08-07 — Phase 4B: programme detail answers "who is this for".** It could
  not answer it at all before — a tagline and an achievements list, neither aware
  of the athlete. `detail-fit.js` reuses the recommendation engine's own
  `programFit`, so the two surfaces cannot describe the same programme
  differently, and adds the one thing the recommendations row must never show:
  the **cautions**. The row drops an unfitting programme rather than caption it;
  someone who opened the detail page has already chosen to look and needs the
  cost. An intermediate athlete on StrongLifts now reads "Fits, with caveats …
  ! Easier than your intermediate level" instead of a page that implied it was
  simply a good idea. An athlete who answered nothing still gets no verdict.
  - Equipment moved out of the Overview tab and became a FIT statement: missing
    items marked, count stated in words so colour is not the only signal.
  - The decorative tag row lost the difficulty tag and the equipment-tier tag —
    both restated a neighbour. Measured to zero in the browser.
  - **Start/Customise deliberately not moved last**, though 4B lists it seventh:
    the page is 2,547px and burying the primary action would be a worse trade. It
    sits after the three fit answers and before the deep material. Stated as a
    decision, not left as a silent gap.
  - `tests/detail_fit.test.js` (7 cases, incl. one asserting detail and the
    recommendations row cannot disagree). `program-detail-viewport-check` gained a
    4B section asserting the section ORDER and zero repeated tags. Verified: 1,734
    unit tests, typecheck, smoke, precache, workflow gates, and the
    program-detail-viewport / preview-viewport / program-preview-consistency /
    copy-program / plan-recommendations / active-program-edit / core-ergonomics
    browser checks — the preview-parity ones because 4B must not change what the
    page promises the cockpit will deliver.

- **2026-08-07 — Phase 4A finished: Discover recommends before it asks you to
  browse.** Measured the surface first rather than trusting the description of it:
  36 chip controls (the 15 categories drawn twice, once at the top and once in the
  Browse-all grid), a 220px editorial carousel at y415, and the personal
  recommendation row not starting until y651. Filters now render only while
  browsing, the carousel sits below everything personal, and recommendations lead
  at y327 — 15 default chips, each category drawn once. The last-used filter still
  persists across reloads: existing intended behaviour, and reversing it is its own
  decision. Compare already met its bullet (two programmes, seven consistent
  fields) so nothing was rebuilt there, but its training-focus bars stated no
  values and carried no accessible name — the only chart in the comparison, and
  unreadable. Both values now printed, each row summarised, and the compare modal
  has browser coverage for the first time.

- **2026-08-07 — The two-workouts-in-one-day fix was INCOMPLETE, and a second
  defect was hiding behind it.** Reported back from real use: "I completed two
  sessions yesterday and the In Focus tile is showing only 17 sets when it should
  be over 30 … the app is saying I've only completed 4 of 5 workouts this week
  when in fact I've done 5." Both true. Two separate causes.
  - **A — the dedup discarded a whole session before any merging could run.**
    `indexSlotsByDate`'s identity was
    `slot.sessionId ? candidate.sessionId === slot.sessionId : !candidate.sessionId`.
    Only ONE-OFF sessions carry a session id, so every PROGRAMMED slot on a date
    formed one "duplicate family": completing Monday's Push (17 sets) and
    Tuesday's Pull (16) on the same day made the smaller a duplicate of the
    larger and threw it away. Reproduced exactly — **17 sets for a 33-set day.**
    The identity now includes the program day: two different program days are
    different sessions and can never be duplicates, while the collision the
    dedup actually exists for — the SAME program day under two week keys, from a
    cloud copy or a re-activation that reused week numbers — still collapses to
    one. A test asserts that duplicate does not become 10 sets.
  - **Why the first fix missed it, plainly:** the earlier fixture gave its second
    session a `sessionId`, which took the other branch of that very condition. It
    passed while the reported case failed. The merge work was real and necessary,
    but the test was not representative of two programmed workouts.
  - **B — Consistency counted dates and labelled them sessions.** Separate bug,
    separate file. `consistencyDomain` compared `trainedDaysIn` (distinct
    calendar dates) against `plannedTrainingDays` under the unit "of N planned",
    so five sessions across four days read **"4 of 5 planned"**. It now counts
    SESSIONS via `loggedSessionsByDate` (dedup-aware, one source shared with In
    Focus), and the trend beside it still counts training days and says so on its
    own label. Five sessions across four days now read "5 of 5 planned" with the
    trend point still 4 — both true, each labelled.
  - `tests/week_chart_model.test.js` +3, `tests/progress_landing.test.js` +3.
    Verified: 1,727 unit tests, typecheck, smoke, precache, workflow gates, and
    the plan-recommendations / progress-hub / home-attribution / home-today /
    strength-volume / gym-performance / run-performance / volume-guide /
    core-ergonomics browser checks.

- **2026-08-07 — Bug from real use: "the In Focus tiles do not handle 2 workouts
  in one day properly." They did not, and it was losing data, not just
  mis-drawing.**
  - `collectCalendarWeek` merged a calendar day's `lifts` across stored slots but
    **assigned** `runs[day]` and `gymStats[day]`. Several slots can own one date —
    a programmed workout plus a one-off later that day, or a tracked run plus an
    imported one — so the last slot won and everything the earlier session
    recorded was discarded. Measured before changing anything:

    | Metric | Two sessions | Was | Now |
    | --- | --- | --- | --- |
    | Strength sets | 2 + 3 | 5 ✓ | 5 |
    | Strength volume | 800 + 600 | 1400 ✓ | 1400 |
    | Strength Time | 45:00 + 20:00 | **20:00** | 65:00 |
    | Running distance | 5 + 10 km | **10 km** | 15 km |
    | Running time | 25:00 + 50:00 | **50:00** | 75:00 |

    Sets and volume being right is what made this look like a display quirk. A
    morning run simply vanished behind an evening one, in the day bar and in the
    week total.
  - Two runs stored inside ONE slot always worked (`runDaySummary` sums them), so
    the fix is scoped to assembly across slots, and a test keeps the
    single-slot case honest so nothing is now counted twice.
  - The merged run summary is recomputed by `runDaySummary` over the **combined**
    session list rather than by adding two summaries, so duration-weighted RPE and
    HR stay weighted. `mergeGymStats` merges each field by what it means:
    durations and calories add, peak HR takes the max, average HR is weighted by
    session duration, and `time` is written back in the storable `M:SS` shape
    (never a display string, which would parse as zero).
  - `activityCount` was hardcoded to `hasData ? 1 : 0`, so a day with two sessions
    always reported one. `collectCalendarWeek` now counts them while assembling —
    only it can see that two slots landed on one date — and the chart falls back
    to the old behaviour for a caller passing a raw `state.weeks[N]`.
  - `tests/week_chart_model.test.js` +6. Verified: 1,721 unit tests, typecheck,
    smoke, precache, workflow gates, and the home-today / home-attribution /
    strength-volume / progress-hub / gym-performance / run-performance browser
    checks — every surface that reads this assembly.

- **2026-08-07 — Phase 4A continued: Plans leads with the plan you are actually
  in, and a red `main` was diagnosed.**
  - **The leading card described a template, not a training week.** The Plans
    banner read `program.days` and nothing else, so it advertised "Today: Push A"
    over a finished session — verified by running the old helper against real
    state rather than by reading it. Home's Today card had been carefully built
    not to trust stale days; Plans then contradicted it on the same screen the
    athlete uses to decide. `js/programs/active-plan-banner.js` reads the same
    primitives in the same precedence order, so the disagreement is now
    structurally impossible, and a test asserts the two states track each other.
  - **Two defects the rewrite exposed.** "Continue" was a bare tab switch, so it
    opened the cockpit on whatever day was last selected there — the exact
    stale-day class Phase 1B fixed on Home. And the forward scan for "next
    session" wrapped past Sunday, so on a Saturday an unlogged Monday from the
    SAME program week was presented as upcoming. The wrap was caught by a test
    failing, not by review.
  - **One number, once.** The plan percentage appeared three times on one card
    and moves only when the program week does. Stated once now, with its basis on
    the ring's (previously absent) accessible label, beside the count that does
    move — sessions done this week. The card also became keyboard-operable and its
    action grew from 31px to the app's own 44px target.
  - **`todayProgramDay` had three inline implementations**, only one of them
    timezone-aware. It now lives with the other date primitives in `js/dates.js`;
    `today-card.js` and `app.js` consume it. `js/workout.js` still has its own
    copy — left alone deliberately, it belongs with the cockpit split.
  - **`main` was red, and not because of the app.** Both *Deploy Pages* and
    *Release (AAB + APK)* failed on the PR #192 merge. One root cause, in the
    shared `verify / Web verification` job: `finish-review-browser-check.mjs`
    derived its workout day from the wall clock and `hybrid_engine` prescribes no
    lifts at the weekend, so at 16:33 UTC — already Saturday in the check's pinned
    Sydney timezone — it threw `no prescribed lift for sat`. The same commit had
    passed hours earlier. Fixed with a shared `pinClock` helper rather than by
    making the fixture cleverer; `jt-shed-simplified` has the same fragility
    hiding behind a silent skip and is recorded above, not fixed here.
  - Verified: 1,715 unit tests (+12), typecheck, smoke, precache regenerated,
    workflow gates, and the full 30-check browser suite including the new
    `plans-active-banner-browser-check.mjs`.

- **2026-08-07 — Bug from real use: "if I'm doing tricep pushdowns with bands
  why does bodyweight come into it".** Reported as a band-weight bug (light 10 /
  medium 20 / heavy 30). Those values were already correct everywhere — defaults,
  the v5 migration that force-canonicalises every account, and a validator that
  throws otherwise — so nothing was changed there. The follow-up question found
  the actual defect.
  - **A band does two opposite jobs and only one was implemented.** On a pull-up
    a band ASSISTS: load = bodyweight − band. On a pushdown the band IS the
    load. Every banded set went through `applyBandAssistance`, so a
    `Band Triceps Pushdown` with a Medium (20 kg) band on an 80 kg athlete
    logged **60 kg and 720 volume credits** instead of 20 kg and 240 — body mass
    leaking into an exercise that never lifts it, at roughly triple the volume.
    Reachable with real catalogue exercises (`Band Triceps Pushdown`,
    `Band Leg Curl` in JT Shed).
  - `bandRole(exerciseName)` decides from the existing `isBodyweightExercise`
    predicate, and `applyBandLoad` is now the single entry point the cockpit
    uses — picking assistance vs resistance is a property of the exercise, not
    something a caller should have to remember. New `loadMode: 'banded'`.
  - **History is re-read, never rewritten.** Sets logged before the fix keep the
    exact `w` they were logged with; `resolvedLoadMode` just stops calling a
    banded pushdown "assisted". Retroactively rewriting logged loads would be a
    data-loss change and is deliberately NOT done — past volume for band
    accessories stays as recorded. A corrective migration would need its own
    decision and a backup.
  - **Both adjacent findings fixed in the follow-up commit.**
    - **The band weights are visible again.** The settings block was
      `display:none` ("retired as a power-user knob"), so an athlete could
      neither verify L=10/M=20/H=30 nor correct them if their bands differ —
      almost certainly why this was reported as a band-weight bug. Restored with
      a hint explaining that the value is the load on band work and the
      assistance on pull-ups. Settings number inputs also rendered at 36px and
      now meet the 44px target.
    - **Nothing invents a body weight any more.** `_currentBodyweight` returned
      a hardcoded 75 kg, which then became the LOGGED load on every bodyweight
      and band-assisted set and flowed into volume, PRs and the Hybrid Score as
      if measured; `buildSetRow` printed it in the weight field as the
      athlete's own. It now returns null, and the athlete is asked once at the
      moment the number is needed (`numberPromptModal`, stored to
      `defaultBodyWeight` + today's `bodyWeightLog` entry, exactly as the
      profile does). A dismissed prompt cancels the change rather than logging a
      zero, and a band RESISTANCE set never triggers it — it never needed body
      mass.
    - `core-ergonomics-check` had been passing *because of* the fabrication: its
      fixture carried no body weight and relied on the 75 kg stand-in. It now
      supplies a real one.
  - `tests/workout_load_mode.test.js` +15 (23 total), including that changing
    bodyweight cannot move a pushdown's load by a kilo, that every non-weight
    body weight is treated as unknown, and that the set row never prints a body
    weight the athlete never gave. `workout_logging` gained the banded-accessory
    case and awaits the now-async load-mode entry points. Verified: 1703 unit
    tests, typecheck, smoke, precache, workflow gates, and the core-ergonomics /
    set-row / session-outline / finish-review / modal-accessibility browser
    checks.

- **2026-08-07 — Phase 4A opened: recommendations that are actually
  recommendations.**
  - **The row was a popularity chart wearing a personalisation label.**
    `scoreForUser` scored on popularity, completionRate, rating, `featured` and
    `author.type` — every one a catalogue constant, identical for all athletes —
    plus the active program id and a beginner boost for new accounts. It never
    read `fitnessGoal`, `fitnessLevel`, `equipmentTier`, `equipment` or
    `weightGoal`, all of which onboarding collects and stores. Proven before
    changing anything: a dedicated advanced runner with no equipment and a
    beginner with a full gym got **byte-identical** suggestions, under the
    heading "Recommended For You · Based on your training".
  - **The reasons were badges.** "Staff Pick" and "openHybrid Certified" describe the
    programme, not the fit; the fallback was a spec ("4 days/week · 12 weeks").
    Neither answers "why am I being shown this?".
  - `js/programs/recommendation-fit.js` scores goal, experience level,
    equipment (reusing `compare.js`'s `equipmentFit` rather than a second
    matcher), weight goal, and **actual recent training frequency** — the part
    that earns the words "based on your training". Editorial signal is kept as a
    small tiebreaker held OUT of the personal score, so it can order two equal
    fits but can never promote an unfitting programme, and it never appears as a
    reason.
  - **No reason, no recommendation.** `eligible` requires at least one true
    personal reason; `getRecommendations` returns nothing for an athlete who has
    told the app nothing, and the row simply does not render. An empty row is
    honest; an invented one is not.
  - **Mismatches are stated, not buried.** Missing equipment is named
    ("Needs barbell, rack"), and the easier-than-you penalty SCALES with the
    gap — one rung down is a legitimate lighter option, but Couch to 5K was
    still ranking second for an advanced runner until it did.
  - **`renderProgramCard`'s third parameter was dead.** It took `showBadge` and
    never read it, so the recommendations row passed `true` and rendered
    nothing — the reasons existed and were dropped on the floor. It now takes
    the reason string and renders it.
  - **The headline reason is chosen across the row, not per card**
    (`distinguishingReasons`): taking `reasons[0]` gave all five cards the same
    line. Where every programme genuinely matches on every known axis they still
    share one — that is the honest answer, and the card's existing meta line
    differentiates on duration and days/week.
  - **Corrected a false premise this roadmap had repeated twice:** the Plans
    landing was said to render "25 of 58 programmes, so a new programme is
    findable only by search". Measured against the real catalogue, the category
    chips reach **58 of 58**. Discovery needed better leading, not rescuing.
  - **Second slice — the row states its basis.** "Ask only for missing
    information" proved unreachable: `settings` seeds hybrid/intermediate/gym,
    and `shouldShowOnboarding` auto-completes onboarding for anyone with stored
    data without asking a single question. So nothing is ever missing, and an
    upgrading athlete is told the row was built on *their* goal when it was
    built on three assumptions — nothing in state tells the two apart. An inline
    "what's missing?" prompt was built, proven dead by driving it, and replaced
    with a collapsed basis strip that names the values used and corrects them in
    one tap, writing the same settings fields the Settings screen owns.
  - **Also confirmed already done:** "lead with the active plan, current week,
    next session, and progress" — `renderActiveProgramBanner` renders above the
    tabs with programme name, Week N of M, the next session and a progress ring.
    No change needed.
  - `tests/recommendation_fit.test.js` (28) and
    `scripts/plan-recommendations-browser-check.mjs`, which drives the real
    Discover surface for two different athletes and asserts they are shown
    different programmes with visible, non-badge reasons. Verified: 1683 unit
    tests, typecheck, smoke, precache, workflow gates, and the five existing
    programme browser checks. Second slice verified at 1687 tests.

- **2026-08-07 — Phase 2C finished, and with it Phase 2: the states that are
  not the run.** `js/gps/run-notices.js` is the copy model, built on one rule —
  a toast is for something that HAPPENED and is over; every state here is a
  CONDITION still true after the message fades. A denied permission does not
  un-deny itself, and an athlete who looks down mid-warm-up has already missed
  the toast.
  - **A blank screen on a denied permission.** Reproduced before fixing: Home
    Quick Start → Run with location denied opened a full-screen Activity view
    containing nothing but "← CANCEL / Run". The web error path called
    `showPanel('start')` and the Quick Activity scope has no start panel, so
    there was literally nothing to show. `startTracking` now returns
    `{ ok, reason }` — it returned a bare boolean that BOTH callers ignored —
    and the notice is that screen's content, with a Try again that repeats the
    same activity (a blocked walk must not come back as a run).
  - **Three failures had become one message.** `locationErrorNotice` separates
    the `GeolocationPositionError` codes again: only the athlete can lift a
    denied permission (so it names settings), and only the sky fixes a lost fix
    (so it offers manual entry instead).
  - **Background tracking is stated, not discovered.** The web build genuinely
    stops when the app leaves the foreground; it now says so before the phone
    goes in a pocket. Android says it keeps recording. An unknown platform
    defaults to the weaker claim rather than promising background recording it
    may not have.
  - **A recovered run says whether anything is MISSING** — native's `restored`
    flag means it fell back to the last durably-journalled point, and that is
    the fact an athlete needs when the run disagrees with their watch. Rendered
    through `showInfoNotice`, which deliberately does NOT call `showPanel`: a
    recovered session is still live and must not be sent back to the start panel.
  - **A mid-run dropout no longer risks the run.** `onPositionError` while
    tracking now returns after refreshing the signal chip. The recorded distance
    is real work; the chip already reports the dropout on its own.
  - **Partial saves name what survived.** "Saved without its map" instead of a
    vanished toast, and a run that never had a route is not reported as having
    lost one. An unsaved run on Android says the run is *not lost* — the journal
    still holds it, which is the only distinction that matters there.
  - `tests/run_notices.test.js` (20) + 6 more surface-wiring tests, and the
    browser check gained the denied-permission and mid-run-dropout scenarios —
    the blank screen is now one assertion ("the screen must say more than its
    chrome"). Verified: 1659 unit tests, typecheck, smoke, precache, workflow
    gates, active-run browser check.

- **2026-08-07 — Phase 2C: the live run becomes its own session surface.**
  - **The tracker was the one surface still showing raw kilometres.** Everything
    else in the app converts km to the configured unit at the display boundary;
    `tickStats` wrote `_distKm.toFixed(2)` under a hardcoded `DIST (KM)` label.
    Worse, `stopTracking` DOES convert when it fills the cockpit input — so a
    miles athlete watched one number for the whole run and saw a different one
    the instant they finished. `js/gps/active-run-display.js` is now the shared
    model for both surfaces (cockpit + Quick Activity), and the browser check
    asserts the live figure and the value Stop writes are the same string.
  - **"Is it tracking me right now?" had no answer on screen.**
    `summarizeGpsQuality` grades a FINISHED run; mid-run the athlete needs the
    current state. `gpsSignalPresentation` grades the LAST ACCEPTED fix, so a
    run that was clean for twenty minutes and has had no fix for two reads as
    "No signal", not "strong". Accuracy tiers moved to an exported
    `GPS_ACCURACY_TIERS` in `route-quality.js` so the live grade and the saved
    grade cannot drift apart. A paused run reports **paused**, never signal
    loss — fixes are deliberately not ingested while paused, so the growing
    staleness there is the app working correctly.
  - **Focus mode.** While a session is live the cockpit run card hides setup,
    manual entry, notes and the watch import (`run-session-active`). CSS, not
    removal: `stopTracking` fills those inputs, so they come back holding the
    run for review.
  - **A live run could be collapsed out of view by an unrelated re-render.**
    `.run-collapsed` hides `.run-body-content` wholesale, and `renderWorkout`
    applies it on any day with no scheduled run — exactly the case when an
    unscheduled run is being tracked. The reorder is skipped while live for the
    same reason: moving the node detaches the live Leaflet map.
  - **Found by driving it, not reading it:** Pause and Finish rendered at 38px,
    under the app's own 44px touch target — the two controls a run is steered
    with, out of breath. Also removed a `qsStartPanel` scope entry pointing at
    an element that has never existed in the markup.
  - `scripts/active-run-browser-check.mjs` (registered in the runner) drives a
    real GPS session with injected fixes — exact accuracy and spacing, because
    the tiers being asserted are accuracy thresholds. Plus
    `tests/active_run_display.test.js` (17) and `tests/active_run_surface.test.js`
    (7). Verified: 1632 unit tests, typecheck, smoke, workflow gates, precache
    regenerated, and the active-run browser check green.
  - **Container note:** `node_modules` was absent, which is why
    `tests/route_db_migration.test.js` was recorded as a "pre-existing failure"
    yesterday and why all 27 browser checks were silently skipping. `npm
    install` fixed both — the suite is 1632/1632 with no exclusions.
  - **Full browser suite: 27 of 28 pass.** `safe-area` and
    `program-preview-consistency` failed inside the 28-check serial run and both
    pass in isolation — contention flakes, not regressions.
    `running-analytics-check` misses a 5s budget at ~15.2s — but only in the
    container: it reproduced identically on the parent commit AND passes on CI,
    which runs the full browser suite as a required step. Not an app regression
    and not a broken gate; the container is ~3× slower than the budget assumes.
    Recorded under §7 so the next session does not re-raise it.

- **2026-08-07 — Bug: a deleted set came back, and the review kept calling the
  session incomplete.** Reported from real use ("if I delete a set when I'm
  doing a workout, it keeps coming back saying it's not complete"). Both halves
  reproduced against the real modules before any fix.
  - **The row came back.** `verifyWeekStorageSchema` re-materialises the
    prescribed row count into every day of the current week, and it runs
    constantly — boot, week nav, run logging, GPS finish.
    `reconcilePrescribedSets` never REMOVES a touched row but does PAD a short
    array back up to the prescription, so deleting the 4th set of a 4×5 mid-
    session put a blank row back moments later. Removing an exercise's last set
    — the only way to drop an exercise from today — resurrected the whole
    exercise the same way.
  - **The missing fact was intent.** A short array can mean "not materialised
    yet" (pad it) or "the athlete removed that set" (leave it), and nothing
    recorded which. `js/workout/set-plan.js` is that record: deleting a row
    stamps the athlete's own working-set count into
    `liftMeta[day][lift].plannedSets`. Per week+day (as liftMeta is), working
    sets only, and 0 is a real value meaning "removed from this session" — it
    is what keeps the exercise gone.
  - **The review counted the set anyway.** `evaluateSessionCompletion` took its
    denominator straight from the plan, so even with the row gone it read
    "3 of 4 planned sets" for a session finished exactly as intended.
    `plannedWorkingSets` now returns `prescribed` AND `session`: completion is
    judged against the session, `modified` still against the plan — removing a
    set is precisely the deviation that flag exists to record. The cockpit's
    "Target: N × R" label reads the same session plan, so it cannot promise a
    set the session no longer has.
  - **Deliberate rebuilds hand the count back**: `reseedActiveProgramIntoWeek`
    clears the stamp for any lift it re-prescribes, and
    `reconcileActiveProgramEdits` clears the day it rebuilds wholesale.
  - **Undo restores the stamp too**, not just the row — otherwise undoing a
    deletion would leave the session's set count frozen at the reduced number.
    The removal/restore pair is pure (`applySetRemoval`/`restoreSetRemoval`) so
    the cockpit's ✕ is a thin wrapper and the data contract is DOM-free
    testable, matching `applyExerciseSwap`.
  - `tests/workout_set_plan.test.js` (14), including the regression that an
    untouched short day is STILL padded — the repair path this fix must not
    disable. Verified: 1598 unit tests, typecheck, smoke, precache regenerated.
    (`tests/route_db_migration.test.js` fails in this container for want of the
    `fake-indexeddb` dev dependency — pre-existing, unrelated.)

- **2026-08-06 — Phase 2B complete: finishing a workout is a review, not a form.**
  Finished the four remaining bullets after the notable-progress slice below.
  - **A form became a review.** Duration stays visible; gym effort, run effort
    and notes moved behind one optional disclosure. It **auto-opens when any of
    them already holds a value** — a collapsed field containing real data reads
    as "not recorded", which is worse than showing it. Finish is the one filled
    button, Keep Training is quiet, and Discard sits below a divider so it
    cannot be hit while reaching for Keep Training.
  - **Notes are remembered where they were entered.** The sheet reads and writes
    `week.notes[day]` — the SAME store the cockpit's notes field uses — rather
    than being a second place to type. Whichever surface the athlete used, the
    other shows what they already wrote.
  - **Low adherence now explains itself.** `completionPresentation` returned one
    generic body for every finishable session, so a session that completed
    everything was still warned that unfinished work "will be treated as
    skipped". A warning that fires every time is one nobody reads when it
    finally matters. Adherence selects the explanation (complete /
    strength-complete / run-complete / partial) and never the availability of
    Finish. Two existing assertions pinned the old wording and were changed
    deliberately and annotated.
  - **The discard confirmation was wrong, not just vague.** It said "Clear
    today's log?" whatever day was selected — at the one moment a destructive
    confirmation must be exact. It now names the workout ("Discard Friday's
    Pull B + Easy Run workout?") and states what is and is not affected.
    "Clear" is reserved by the shared vocabulary precisely because it states no
    scope.
  - **And it is now reversible.** `snapshotDayWorkoutData` /
    `restoreDayWorkoutData` live beside the clear in `delete-day.js`, so a field
    cannot be cleared without also being captured — a field cleared but not
    snapshotted would be silently unrecoverable, the worst way for an Undo to
    fail because it looks like it worked. The stored GPS route is deferred to
    the undo window's `finalize`: deleting it immediately would let Undo restore
    a run whose route had already been destroyed.
  - **Extracted `js/ui/undo-bar.js` while doing it.** Activities and the cockpit
    share one undo DOM element, so two independent implementations would not
    merely duplicate ~20 lines — they would race for the same timer and strand
    each other's `finalize()`, orphaning a route in IndexedDB. One owner;
    `finalize` runs exactly once (on timeout, on displacement, never after an
    undo). Each caller owns its own post-undo message, so a restored workout
    does not announce "Activity restored".
  - **A finished workout no longer dead-ends** on "Done": the recap links to the
    exact record in history and to Progress, closing the recap first because it
    is a full-screen surface.
  - `tests/discard_undo.test.js` (11) and the completion-policy additions, plus
    `scripts/finish-review-browser-check.mjs`, which drives the real cockpit
    through finish → discard → undo and asserts the restored loads and notes.
    Proven non-vacuous by restoring the old "Clear today's log?" copy and
    confirming exit 1.
  - **Found by driving it:** the undo-bar module touched `document` at import,
    which made the finalize-exactly-once contract untestable outside a browser —
    exactly the contract where a mistake orphans a route. Now DOM-guarded.
  - Verified: 1594 unit tests, typecheck, precache, workflow gates, smoke and
    the browser suite.

- **2026-08-06 — Finish review: notable progress (Phase 2B) + agent-brief and
  tooling cleanup.**
  - **The finish sheet could not have shown an achievement.** It rendered Total
    Volume and Sets Completed and asked for duration and two RPEs — two numbers
    and three inputs, which reads as a form. And `updateExercisePRs()` runs
    inside the finish HANDLER, after the sheet is populated and as it closes, so
    the one moment the athlete is looking at the screen and cares most was the
    one moment the app had nothing to say.
  - `js/workout/session-review.js` is a pure model computing the session's
    completed work and any lift that beat its previous best. It reuses the
    canonical primitives rather than recomputing: `isValidWorkingSet` (warm-ups
    and zero-rep rows are not training), `estimatedE1rmForSet` (refuses
    bodyweight/assisted/band work instead of fabricating a load) and
    `isE1rmPr`/`E1RM_PR_EPSILON` (one shared 0.5 threshold; a first-ever log is
    a BASELINE, not a record). A "new best" the Strength screen did not also
    show would be worse than showing nothing.
  - The previous best is scoped ALL and spans archived `arch:` runs on purpose:
    a personal best is a fact about the athlete, not the program, so switching
    programs must not hand out fresh records for lifts already beaten.
  - **Hidden entirely when nothing was beaten.** Most good sessions are not PR
    sessions; praise on every finish is a line nobody reads. Verified in the
    real cockpit both ways — a PR session renders "Barbell Bent-Over Row 122.5
    kg est. 1RM · +5.8", a normal session renders nothing at all.
  - Labelled as an estimate at the point of display ("Estimated from your best
    set — not a tested max"), per the cross-cutting rule.
  - **Still outstanding in 2B:** duration and the two RPE inputs still read as a
    form; discard scope wording; the completed-state links.
  - **Cleanup bundle, committed separately.** (1) CLAUDE.md and AGENTS.md are
    the same brief for two tools and had drifted — CLAUDE.md still named the
    PARKED Play-Store goal as active and denied the exercise alias layer that
    exists. Both auto-load at session start, so an agent reading the stale copy
    began from wrong facts. Kept as two full copies (a pointer would leave an
    agent with no brief if unexpanded) and pinned identical below the title by
    `tests/agent_brief_sync.test.js`. (2) `run-browser-checks.mjs` exited on the
    first failure, so one environment-sensitive check hid the ~14 behind it; it
    now runs everything and fails at the end, with `--bail` for the old loop and
    counts that describe what actually ran. (3) Roadmap §11 listed Phase 3B as
    ACTIVE two days after it shipped.
  - Verified: 1582 unit tests, typecheck, precache, workflow gates, smoke, and
    the cockpit browser checks.

- **2026-08-06 — FIT import: real dates and duplicate detection.** Two defects
  found in the repository audit. Neither had a roadmap entry, and both quietly
  corrupted the date-strict analytics the app has invested most heavily in.
  - **The importer never read the activity's start time.** `extractSessionStats`
    mapped distance, duration, HR, elevation, cadence, training effect, zones and
    laps — but not `start_time` or `timestamp`. The handler then stamped the run
    with `weeks[currentWeek].dates[selectedDay] || today`, i.e. whichever day the
    cockpit happened to be showing. Import last Tuesday's run today and it was
    logged as today, and since every weekly aggregate, streak, calendar week and
    load model attributes by the stamped date, all of them followed it.
  - **Nothing identified an activity**, so every import minted a fresh
    `newRunSessionId()` and appended. Re-importing the same file created a second
    identical run, double-counting distance and load in every total built on it.
  - Fixed by reading the activity's own start: `sessionStartTs` prefers
    `start_time` and falls back to the session `timestamp` **minus the duration**,
    because FIT writes `timestamp` at the END of a session — using it raw would
    push a late-evening run into the next day. Implausible values (pre-2000, more
    than two days ahead) are refused rather than dating an import to 1989.
  - The stored date needed no relocation work: `running-detail.js` and
    `activities/model.js` already resolve `run.localDate || week.dates[day]`, so
    stamping the session's own `localDate` is sufficient and nothing has to move
    between week/day slots — which also means an import can never re-date the
    strength work sharing that slot.
  - Dedup keys on the activity start timestamp (two activities cannot begin in
    the same millisecond), scoped to `source: 'fit'` so a live-tracked GPS run
    can never block a file import. It scans **archived `arch:<id>:<n>` weeks
    too** — a program switch moves weeks there, and without that a switch would
    silently re-enable duplicate imports of everything already logged. Proven by
    planting the naive numeric-keys-only version and watching the test fail.
  - A refused re-import is **not** reported as a failure. `extractData` gained a
    `{ handled: true }` return so the destination's specific message ("Already
    imported — logged on 2026-07-14") is not overwritten by a generic "Import
    failed", which would have been both wrong and alarming.
  - The gym import got the same date correction, but no dedup: it writes into a
    slot-scoped `gymStats[day]` object that overwrites rather than appending, so
    it never had the duplication defect.
  - **Deliberately NOT done:** no fuzzy matching between a live-tracked run and a
    later file import of the same session. That is a genuinely different and
    much less certain problem, and a false positive there would refuse a real
    import.
  - `tests/fit_import_identity.test.js` (15 tests) covers extraction from Date /
    ISO / epoch inputs, end-timestamp fallback, implausible-value rejection,
    duplicate detection across archived weeks, source scoping, malformed state,
    and all three destination outcomes.
  - Verified: 1562 unit tests, typecheck, precache, workflow gates, smoke.

- **2026-08-06 — Added Shed PPLUL (Push/Pull/Legs/Upper/Lower).** A 12-week,
  five-day intermediate program authored by the owner.
  - **Why it needed more than a catalog entry.** A program is a one-week
    `days{}` template plus `weeklyVolModifiers`, and `getWeekModifier` returns
    ONE modifier per week shared by every day. This program runs two main-lift
    progressions simultaneously — bench/squat/press on 4×8→4×6→5×4 and the
    deadlift on 3×6→3×5→4×3 — which one shared modifier cannot express.
  - Resolved with `js/programs/shed-pplul-model.js` + `progressionModel:
    'shed-pplul'`, consulted by `liftTarget` (`js/engine.js`) through the same
    declarative hook Jacked & Tan already uses. Four added lines in the engine,
    gated on a field no other program sets; a test asserts every other catalog
    program is refused by the new resolver.
  - **Not shared with J&T, deliberately.** The Simplified table is close but
    wrong here: its deadlift is 2×6 in week 4 and 3×4 in weeks 5–7 where this
    spec calls for 2×5 and 3×5, its week 12 is a single set rather than an
    assessment plus two back-offs, and it anchors main lifts on mon/tue/thu/fri
    rather than mon/wed/fri/sat. Sharing one table would also have meant a
    future edit to either program silently changing the other.
  - **No stored-shape change.** `day.lifts` stay bare strings and nothing
    per-set is persisted, so this adds no migration, sync or export surface. The
    Phase 4C ADR gate concerns *normalised per-lift prescription data*, which is
    untouched — this is a pure read-time resolver.
  - `days` and `dayExercises` are BUILT from one `DAY_PLAN` in the model, so the
    Structure preview, day-preview sheet and cockpit cannot drift apart. Verified
    in a real browser: the week-1 detail view renders 4×8 for the primaries and
    3×6 for the deadlift, both resolved through `liftTarget` — the same call the
    logger makes.
  - Accessories hold their rep range across the block (double progression adds
    reps, then load) and halve their sets only in weeks 4 and 8. Week 12 keeps
    accessories at full volume, which differs from the J&T table on purpose.
  - Added one exercise the catalogue lacked, `Band Kneeling Crunch`. The other
    28 already resolved — `Dumbbell Farmer Carry` and `Dumbbell Reverse Lunge`
    via existing aliases/canonical names.
  - ~~**Observation, not a defect:** the Plans landing renders 25 of the now 58
    programs, so a new entry is reachable via search but not by browsing.~~
    **Wrong — corrected 2026-08-07.** Measured: the category chips reach 58 of
    58. A new programme is reachable by browsing, not only by search.
  - `tests/shed_pplul_program.test.js` (20 tests) pins both progression tables
    week by week, the divergence between them in all 12 weeks, deload accessory
    scaling, per-day prescriptions for a lift appearing on two days (Pull-Up,
    EZ-Bar Curl), and that an unauthored lift falls through instead of
    inheriting a main-lift prescription.
  - Verified: 1547 unit tests, typecheck, precache, workflow gates, smoke, and
    8 browser checks including preview/logger parity and the J&T check.

- **2026-08-06 — Safe-area system + content-hashed cache name.** Two coupled
  defects found by a full-repository audit. Neither was a new regression; both
  had been shipping for months, and each was hiding the other.
  - **The status-bar bug was diagnosed correctly a year ago and fixed on ONE
    element.** `--app-safe-top` (published by `MainActivity` from the real
    window insets) existed precisely because Android only reports
    `env(safe-area-inset-top)` for a DISPLAY CUTOUT — on a notchless phone
    `env()` is 0px, so `env()` alone silently does nothing. That mechanism was
    wired to `.settings-header` and nowhere else. `.view-container` — the
    wrapper for Home, Train, Progress, Plans and Profile — consulted `env()`
    only. Measured before the fix at 390×844 with a 48px inset published:
    `.settings-header` padding-top 20px → 68px, `.view-container` 20px → **20px**,
    and the first control on Home stuck at y=26px.
  - **The occluded control was the avatar button** — `aria-label="Open your
    profile"`, the only route to Profile and Settings. So the one screen whose
    header had been fixed had become the one screen you could not reach. That is
    the detail that turned this from a polish item into the audit's P1.
  - Fixed as `--safe-top` / `--safe-bottom` tokens beside `--touch-target`,
    consumed by `.view-container`, `.modal-overlay`, `.ob-step` (first run),
    `.migration-recovery` (the route out of a failed
    migration), `.week-nav-bar`, and bottom clearance on `.bottom-sheet`,
    `.profile-customiser-sheet` and `.fasting-sheet`. Every site keeps its
    pre-token declaration FIRST as a fallback, so an engine that cannot resolve
    the token keeps today's clearance rather than collapsing to none.
    `.sheet-backdrop`, `.fasting-sheet-backdrop` and `.settings-overlay` were
    deliberately NOT padded: they render no content, so the content surfaces
    behind them are what had to change.
  - **Why no test ever caught it:** every browser check runs desktop Chromium,
    where BOTH inset sources are 0px, so the entire defect class was
    structurally invisible. `scripts/safe-area-browser-check.mjs` is the first
    check to publish a non-zero inset. It asserts nothing interactive lands
    above the inset across Home/Train/Progress/Plans/Profile, onboarding and
    migration-recovery at 320/360/390/412px in both themes, AND that the
    zero-inset case is unchanged so the tokens can never quietly reflow desktop.
    Proven non-vacuous by deleting the `.view-container` line and confirming
    exit 1 on all four widths.
  - **The second defect is why the first one may never have reached you.**
    Non-JS assets are cache-first and a browser only reinstalls a service worker
    whose BYTES changed, so a commit touching only CSS left `sw.js` identical:
    no reinstall, no re-`addAll`, and installed clients kept serving the old
    stylesheet indefinitely while network-first JS moved on. **Ten of the last
    twenty-three CSS/HTML commits shipped that way — including both Android
    status-bar fixes (`57d2b1e`, `7728951`).** `CACHE_NAME` now carries a
    12-hex content hash generated by `gen-precache.mjs`; `precache:check` fails
    when it is stale. This also explains the long-standing impression that the
    APK is more reliable than the PWA: the APK re-copies its bundled assets on
    every build and never consults the service-worker cache.
  - **A mistake worth recording:** while proving the cache guard bites I
    appended a probe line to `css/styles.css` and reverted it with
    `git checkout css/styles.css` — which discarded every uncommitted safe-area
    edit in that file along with the probe. Caught immediately by `git status`
    and reapplied. Subsequent revert-and-restore cycles used a file copy, not
    git. The guard itself worked correctly both times.
  - `tests/settings_safe_area_guard.test.js` → `tests/safe_area_guard.test.js`,
    widened from one element to the token contract, every consuming surface, the
    dvh caps, the native half, and a check that the browser check stays
    registered. Also added `dvh` fallbacks to `.program-workout-picker` and
    `.profile-customiser-sheet`, which had kept `vh`-only caps the
    `.bottom-sheet` comment already explains are wrong on Android.
  - Verified: 1527 unit tests, typecheck, precache, workflow gates, smoke, and
    24 browser checks (every check except `running-analytics-check.mjs`, which
    fails locally on a hardware-dependent performance threshold — 15.3s vs
    ~2.2s in CI — and was deliberately not weakened).
  - **Deliberately NOT done:** no `--app-safe-bottom` publisher in
    `MainActivity` (the CSS consumes it, but nothing reports it yet, so bottom
    clearance still comes from `env()`); no landscape or keyboard-open coverage
    in the safe-area check; no visual/spacing changes of any kind.

- **2026-08-05 — Estimated 1RM audit + correctness fixes.** Traced e1RM end to
  end (set entry → live state → completion → storage → sync → history → PR
  detection → analytics → Hybrid Brain → UI) before changing anything.
  - **Good news first, because it shaped the fix:** there is exactly ONE formula
    and one implementation (`js/strength/e1rm.js`, Epley, capped at 12 reps).
    Eleven modules import it; none reimplement it (`engine.epley1RM` is a thin
    alias). Set eligibility, exercise identity, same-date dedup, program-run
    archiving and prescription-vs-performance separation were all already sound.
    So this is a set of targeted corrections, not a rebuild — and **Epley is
    kept**, because swapping formulas would rewrite every historical chart and PR
    for a metric that is directional by design.
  - **D1 (high) — `exerciseStats.allTimeMax` only ever ROSE.** Documented as
    deliberate, but it made the field permanently wrong the first time anyone
    mistyped a load. Logging 500 for 50 and correcting it immediately pinned the
    baseline at 583 kg; deleting the workout did not help. The field is persisted
    AND synced, so the bad number followed the athlete to every device, and the
    cockpit's PR gate reads it — so no genuine PR for that lift could fire again.
    Now DERIVED from the logged sets on every call, and rebuilt on state load so
    a deletion propagates without waiting for the next logged set.
    A **legacy floor** (`legacyMax`) preserves any pre-existing max the stored
    sets cannot account for — real history for anyone whose early sessions
    predate reliable set storage — gated on an explicit `derived: true` marker.
    My first attempt inferred legacy from "old value exceeds new", which cannot
    distinguish genuine legacy from a value derived moments ago whose set was
    then deleted: it laundered every typo straight back into a permanent floor.
    Two tests caught that before it shipped.
  - **D2 (medium) — a tested single was inflated 3.3%.** Epley's algebraic form
    gives w × 31/30 at one rep, so a 100 kg single reported as 103.3 kg. The
    app's most reliable data point was its most distorted, and an actual max
    could never report as the weight actually lifted. One rep now returns the
    load itself. Recalculated dynamically — nothing stored, nothing migrated;
    single-rep points on existing charts drop 3.3% and nothing else moves.
  - **D3 (medium) — five PR sites, four different rules.** Two counted an exact
    TIE as a record (so a lift matched every week reported a PR every week), two
    required +0.5, one +0.01. All now share `isE1rmPr` / `E1RM_PR_EPSILON`.
    0.5 is chosen as a meaningfulness threshold, not a float epsilon: the
    displayed value is rounded to whole units, so a difference too small to see
    must not fire a trophy.
  - **D4 (medium) — hardcoded `kg` on PR display.** The exercise-picker chips
    rendered "225kg PR" whatever the athlete's unit. The existing guard missed
    them twice over: it did not cover `js/workout.js`, AND its pattern required a
    SPACE before `kg` so the glued `}kg` form was invisible. Widening the pattern
    also exposed three more sites in `js/brain/hybrid-score/pillars.js` that were
    already in scope. Guard verified non-vacuous by planting an offender.
  - **Deliberately NOT done:** no persisted per-estimate metadata (formula,
    version, confidence, source-set IDs). Everything is deterministically
    recalculable from the sets, so storing it would add sync surface for no gain.
    Calculation versioning only earns its place if the formula changes again.
  - **Conventions now documented in tests:** `w` is the number the athlete typed
    and is never multiplied or divided, so dumbbell/unilateral loads mean
    whatever they mean to the athlete — and the logger, the estimate and the
    display all agree. Barbell and dumbbell variants keep separate identities.
    Bodyweight/assisted/band work is refused rather than fabricated.
  - **A false alarm worth recording:** mid-verification a logged set appeared to
    vanish on reload — apparent catastrophic data loss. It reproduced on
    unmodified `main`, then turned out to be my harness: Playwright's
    `addInitScript` re-runs on EVERY navigation, so the fixture re-seeded blank
    weeks on each reload. Real persistence is fine, confirmed with a seed-once
    fixture. Checked before reporting it.
  - `tests/e1rm_correctness.test.js` (39 tests) covers the brief's rep ranges,
    eligibility rules, identity, conventions, PR detection, edit/delete
    propagation, program-switch isolation, and empty/single/malformed history.
    One assertion in `tests/engine.test.js` was changed deliberately and
    annotated: it pinned `epley1RM(60, 1) === 62`, i.e. the D2 defect itself.

- **2026-08-05 — Rest timer pause + row action prominence (Phase 2A).**
  - **A control that looked real and did nothing.** The rest bar rendered a
    decorative `⏸ REST` label with no pause behind it, beside working −30s,
    +30s and Done buttons. That is worse than having no pause: you press it,
    nothing happens, and you stop trusting the whole bar. `toggleRestPause`
    makes the label the control it appeared to be. Rest is not always
    uninterrupted — a machine is taken, someone talks to you — and the only
    options before were to watch it run out or dismiss it and lose the
    prescription.
  - The state machine's real risk is leakage, so that is what the tests pin: a
    hold carried into the next set would mean that set's rest never counts down
    at all. Cleared on both `triggerRestTimerEngine` and `dismissRestTimer`.
    Adjusting while paused deliberately stays paused — ±30s corrects the
    prescription, it is not a request to start counting.
  - **Completion is now the strongest row action.** Quick-log and the tick both
    complete a set and quick-log was the loud one — a filled blue button next to
    a plain grey square. Reversed: quick-log is a quiet outline, the tick is
    drawn as primary even unticked. Targets stay 44px; this de-emphasises rather
    than shrinks, and the browser check asserts both halves.
  - **`+ Warmup` is contextual.** It steps aside once a working set is logged.
    The capability is not lost — any row can still be re-typed to a warm-up from
    its ⋯ menu.
  - **Ticking a set keeps opening the rest timer** rather than advancing focus.
    Settled and recorded rather than left implicit: rest is what actually
    happens next, the timer no longer takes the screen away now that it is
    attached to the card and pausable, and advancing focus would fight the
    auto-flow accordion that already moves on when an exercise finishes.
  - **Two mistakes worth recording.**
    1. I first made `+ Warmup` a template branch on a `hasLoggedWork` flag. It
       worked at render and was wrong from the first tick, because ticking
       updates the DOM *without* re-rendering the card — the third time this
       session that same path has caught a change. It is now one CSS-driven
       class kept current by `refreshContextualRowActions()`, beside
       `refreshSessionOutline()`.
    2. A backtick inside an HTML comment **inside a JS template literal** closed
       the string early and killed the whole exercise-card render. Unit tests
       and typecheck both passed; only the browser check saw it, and only after
       I fixed that check to print console errors before bailing out — it was
       reporting a dozen confusing assertion failures while swallowing the one
       line that explained them.
  - `tests/rest_timer_pause.test.js` (7 tests, verified non-vacuous by planting
    the pause-leak regression) and `scripts/rest-timer-browser-check.mjs`, which
    drives the real timer: pause it, prove the clock is frozen across 1.8s,
    resume it, prove it moves again.

- **2026-08-05 — Set row: previous values and inline validation (Phase 2A).**
  Two of the set-row contract's five requirements.
  - **A data-integrity defect, not a UX one.** Completing a set only ever asked
    "is this field non-empty?", so `-50` kg and `0` reps both logged. `setVolume`
    is `parseFloat(w) * parseInt(r)`, so a negative weight **subtracts** from
    tonnage, weekly volume, muscle set credits and every MV/MEV/MAV/MRV
    comparison built on them — one mistyped minus quietly corrupting the
    analytics the app exists to provide. A zero-rep set was worse in a different
    way: it read as done in the cockpit while `isValidWorkingSet` dropped it
    from analytics, so the screen and the numbers disagreed.
  - `js/workout/set-entry.js` (pure) draws the line deliberately asymmetrically.
    Impossible values are **errors** and block the tick; merely surprising ones
    (>100 reps, >1500 load) are **warnings** that inform and get out of the way.
    An athlete really can rep 120 bodyweight squats, and a logger that argues
    with them is a logger they stop using. The weight bound is set at the loose
    (lbs) end because the app never converts units — a missed warning costs far
    less than refusing a real lift.
  - Blank weight is exempt on **bodyweight/assisted** rows, which derive their
    load from body mass and band assistance. Where the load mode is unreadable
    it defaults to `weighted` — the strict mode — so the fallback can only
    over-require, never under-require.
  - **Previous values visible.** `buildSetRow` was already being *handed*
    `previousSetData` — real work at the call site, from
    `priorPerformance.workingSets` — and threw it away. Each row now shows a
    persistent `Last 62.5kg × 8`, which stays put while typing rather than
    living in a placeholder that clears on the first keystroke. No prior set
    renders nothing at all: `-- × --` reads as data that failed to load.
  - The message renders **on the row**, replacing the old toast — a toast
    appears away from the offending field and is gone before you look up.
  - **Found by driving it, not by a test:** clearing the error was wired to
    `change`, which only fires on blur, so the complaint sat there through the
    entire retype. Moved to an `input` listener that only *clears* — re-validating
    per keystroke would flag `-` and `1.` as the number is still being typed.
  - `tests/set_entry.test.js` (25 tests) and
    `scripts/set-row-browser-check.mjs`, which drives the real cockpit and
    asserts the refused set never reaches `localStorage` — the tick bouncing
    visually would be worth little if the value were stored anyway.
  - **Still outstanding in 2A:** completion as the strongest row action (the
    blue `Log Sn` quick-log button still competes with the checkbox), the
    tick-advances-focus vs opens-rest-timer question, and making
    add/swap/reorder/superset contextual rather than equally prominent.

- **2026-08-05 — Session outline (Phase 2A).** The cockpit already collapsed
  completed and inactive exercises, but answering "how much is left?" still
  meant scrolling the accordion and counting sets by eye. Added a compact index
  above the exercise list.
  - `js/workout/session-outline.js` is a pure model (`buildSessionOutline`,
    `outlineSummaryLine`) — no DOM, no state. Its counting rules are the
    logger's own: warm-ups are not working sets and `isCompletedSet` decides
    done, so the outline and the card below it can never disagree. 15 tests pin
    that, including the degenerate cases: an empty session and a
    warm-ups-only session are NOT "complete" — congratulating someone for an
    empty workout is the failure mode worth guarding.
  - The summary states remaining work, not a percentage. "3 sets left" is
    actionable; "62%" is not.
  - Tapping a row opens that exercise, reusing the accordion's existing
    single-open invariant rather than adding a second one.
  - **Bug the browser check found, not the unit tests:** ticking a set uses a
    DOM-only update path, so the outline went stale the moment anyone logged
    anything — a wrong index being worse than none. Fixed with
    `refreshSessionOutline()` called at the top of
    `evaluateAccordionAutoFlowTransitions()`, ahead of its early return.
  - `scripts/session-outline-browser-check.mjs` drives the real cockpit and
    asserts the outline mirrors the accordion exactly (same names, same order,
    same counts), updates after a logged set, and keeps 44px rows at 320/390/412px.
    Registered in `run-browser-checks.mjs`.
  - **Still outstanding in 2A:** the set-row interaction redesign itself, the
    tick-advances-focus vs opens-rest-timer question, and making
    add/swap/reorder/superset contextual rather than equally prominent.

- **2026-08-04 — Phase 3D completion + branch consolidation.** Folded the
  recovery-details and projection-confidence branches into one and finished the
  phase's remaining model work.
  **Calendar audit.** Swept every analytics module for program-week/calendar
  conflation. Clean where it matters: `running-detail`, `strength-detail` and
  `strength-volume-detail` have no genuine `state.currentWeek` reads. Extended
  `analytics_calendar_guard` from 4 modules to 9 and proved the extension bites
  by planting a violation.
  **Propagation.** `tests/analytics_propagation.test.js` mutates state IN PLACE
  — the same object identity the app mutates, so anything memoising on identity
  rather than content would return stale data — and asserts every model
  recomputes across delete, edit, re-date, run import, wellness import and
  coaching projections.
  **Steps** added to the recovery details, completing that 3D bullet.
  **Readiness components deliberately NOT done:** readiness is computed on
  demand with no persisted history, so a component detail would have no series.
  Adding one means persisting a readiness history — a data-model change with
  sync and migration consequences that does not belong in a presentation phase.
  Verified: 1431 unit tests, typecheck, precache, workflow gates, smoke, and
  every browser gate.

- **2026-08-04 — Recovery metric details (3D).** Recovery was the only domain
  with NO inspectable metrics: Running had 30 detail screens, Strength 3,
  Recovery zero — every recovery number was `static` or `domain-only` in the
  inventory, so the new Progress hub's Recovery card drilled into a screen
  where nothing could be examined.
  `js/analytics/recovery-detail.js` registers sleep, HRV, resting heart rate,
  soreness and mood with dated series, honest period comparisons, exact
  contributing readings and stated confidence; `views/view-recovery-metric.js`
  renders them on the shared Phase 3C contract footer rather than a fourth
  hand-rolled copy. Recovery Stats gained a "Recovery signals" card row so they
  are reachable.
  Two obligations unique to this domain, both enforced by tests AND a browser
  assertion in the same fixture: **lower is better** for resting HR and
  soreness (a fall reads green there and amber on sleep — tone comes from the
  metric, never the arrow), and **self-reported vs device-measured** readings
  state different confidence instead of being presented as equally objective.
  Missing days are skipped rather than counted as zero; future-dated and
  implausible readings are excluded and counted in the footer.
  Two further fixes found by looking at the rendered screen:
  1. `.metric-range` buttons had `min-height: 36px` — below the 44px target.
     That rule is SHARED, so every range selector in Running, Strength and
     Recovery details was undersized. Raised at source.
  2. The headline showed "55 bpm" while the sentence beneath said "54.6 bpm" —
     one number, two answers. The interpretation now quotes the same formatted
     value the headline renders.
  Verified: 1409 unit tests, typecheck, precache, workflow gates, smoke, and
  `scripts/recovery-metric-browser-check.mjs` across both themes at
  320/390/412px including an empty profile.
- **2026-08-04 — Projection confidence (3D).** Projections promised ETAs with
  no statement of how much data stood behind them. Worse, the trend maths made
  the LEAST trustworthy input the most optimistic: a noisy three-week series
  (100 → 150 → 110) produced "+5/week", a faster promise than a clean six-week
  100 → 110 progression at "+2/week", and both rendered identically.
  `trailingTrend` now also computes the fit (R²) alongside the sample count,
  and `trendQuality` grades a projection high / moderate / low. The horizon a
  projection may claim is capped by that grade — 78 weeks at high confidence,
  26 at moderate, 8 at low — so a weak trend that arithmetically "reaches" a
  distant target returns no ETA rather than a guess dressed as a plan. Every
  projection carries its grade and a plain note ("Based on only 3 weeks of
  inconsistent data — a rough indication, not a forecast"), rendered as a chip
  on the Projections screen.
  Also fixed three more hardcoded `kg` sites, all in coaching text —
  `predictions.js`'s briefing line, plus the weekly and monthly review copy.
  These survived the earlier unit sweep because that guard only swept
  `js/analytics`. The guard now also covers `js/brain` **recursively**
  (`js/brain/hybrid-score/` would otherwise have stayed invisible), and was
  verified by planting a temporary offender in that subdirectory to prove it
  fails rather than passing vacuously.
  Verified: 1396 unit tests, typecheck, precache, workflow gates, smoke.

- **2026-08-04 — CI fix: the Volume merge broke a check I could not see fail.**
  `gym-performance-browser-check.mjs` waited on `#analytics-gym-performance`,
  the section Phase 3B deleted when it merged Gym Performance into the Volume
  screen. CI caught it; local runs did not, because that check was among the
  only TWO browser checks lacking the `net::ERR_` console filter every other
  check has — so behind a restrictive egress proxy it died on third-party font
  and Sentry fetches long before reaching its assertions. It had been dismissed
  as an environmental failure, which is exactly when it stopped being one.
  Fixes, in order of importance:
  1. **Root cause** — added the standard `net::ERR_` filter to
     `gym-performance`, `run-performance` and `running-analytics`, so every
     browser check is now runnable locally and this class of regression is
     catchable before CI. (running-analytics still fails locally on a genuine
     PERFORMANCE threshold — 15.3s vs CI's 2.2s on this hardware. That
     threshold was deliberately NOT weakened.)
  2. **A real product bug the check exposed** — the Home gym card, which is
     about gym activity over time, was landing on the current week's tonnage
     breakdown after the merge. Added an explicit `strength-volume-trends`
     deep link so it opens on Trends, and the check now asserts that landing
     tab rather than only the controls.
  3. The gym check keeps its unique assertions (per-range bin counts, exact
     evidence rows) and drives the merged screen the way a user does.

- **2026-08-04 — Train landing (Phase 0/2).** Train opened straight into the
  workout cockpit: a day-selector bar and an exercise list, with no answer to
  "what am I doing today, and what else could I start?". Quick start hid behind
  a sheet and recent activity was not on the screen at all.
  Train now opens on a **landing** — one dominant Today card with a single
  primary action, the four quick starts inline, and recent activity. The
  cockpit sits behind an explicit action and keeps a Back control; entering
  Train from the nav always returns to the landing, the same rule Progress
  follows. Today comes from `buildTodayCardModel`, the SAME model Home renders,
  so Train and Home can never disagree about today's session or whether it is
  finished.
  Safety: an unfinished session is never buried — the landing surfaces it as
  "In progress · Resume workout" with a visual marker, and both faces stay
  rendered so switching never tears down the cockpit's state machine mid-session.
  This changed the app's most-used path, so six existing browser checks needed
  updating to step into the cockpit rather than assume it is the tab's first
  face (core-ergonomics, modal-accessibility, workout-history, exercise-picker,
  active-program-edit, program-preview-consistency). Their assertions were kept
  intact, and core-ergonomics now additionally asserts the LANDING at 200% text.
  Verified: 1389 unit tests, typecheck, precache, workflow gates, smoke, and
  every runnable browser gate including the new
  `scripts/train-landing-browser-check.mjs`.

- **2026-08-04 — Phase 3C: one detail-screen contract.** Every detail screen
  must answer the same five questions, but Running and Strength each
  hand-rolled the "How this is calculated" footer — which is precisely how they
  drifted: Running stated Confidence, Strength did not, and neither said how
  much interpretive weight a metric deserved.
  `views/metric-contract.js` now owns that footer, so the contract is
  implemented once and enforced by a test rather than by a reviewer noticing a
  missing `<dt>`. Required rows: Source, Confidence, **How to read it** (the
  Phase 3B tier, in plain words), Included history, Excluded. A caller that
  cannot supply a field gets an honest statement ("No explicit confidence
  treatment for this metric") rather than a silently omitted row, which had
  read as "this metric has no such concern" instead of "unknown".
  Care taken not to regress on the way: running's `paceIneligible` exclusion
  category is passed through rather than dropped by the shared shape, and the
  footer takes an explicit plural because naive `+ 's'` produced "independent
  activitys". Verified: 1389 unit tests, typecheck, precache, workflow gates
  and smoke, including a test that drives BOTH real detail screens and asserts
  every contract row survives.

- **2026-08-04 — Phase 3B: metric hierarchy + merged the Volume destination.**
  Two parts.
  **(1) Classification.** `js/analytics/metric-tiers.js` classifies every metric
  as headline / supporting / advanced / diagnostic, and declares which surfaces
  each tier may appear on. An UNCLASSIFIED metric defaults to `advanced`, so a
  new metric has to earn promotion by being named rather than defaulting onto a
  primary screen. Headline is deliberately scarce — exactly four, one per
  Progress-landing domain, and a test fails if a fifth appears. Hybrid Score is
  `supporting`, not headline: a composite summarises the domains, it does not
  replace them.
  **(2) The merge.** Weekly Volume and Gym Performance were two screens
  answering "how much have I lifted" at different scopes, with no route between
  them — Gym Performance was reachable ONLY from a Home carousel card. They are
  now one **Volume** destination (`view-strength-volume.js`) with "This week"
  (day/workouts/exercises/muscles depth) and "Trends" (7D/4W/1Y across time,
  sessions, sets and volume). Both old views became body renderers that take a
  container, so no functionality was rewritten or lost. The `weekly-volume` and
  `gym-performance` contexts both resolve to the merged screen and choose the
  opening tab, so every existing entry point, Back destination and saved deep
  link keeps working. Verified: 1379 unit tests, typecheck, precache, workflow
  gates, smoke, plus `scripts/strength-volume-browser-check.mjs` proving both
  legacy deep links land on the right tab, every control from BOTH old screens
  survives, and the merged screen has one title rather than two stacked headers.

- **2026-08-04 — Progress hub trends (finishes Phase 3A).** Added a labelled
  sparkline to each domain card that has an honest series behind it:
  Consistency draws training days over 8 weeks from the same date-strict set
  as its headline, Strength follows the exact lift the headline names (12
  weeks, same-exercise — never a cross-lift line), and Running reuses the
  metric engine's own weekly points rather than computing distance a second
  way. Recovery deliberately has no trend: readiness keeps no history, and a
  flat fabricated line would imply stability nobody measured.
  Found and fixed a flaw in the shared `spark()` helper while verifying: a
  constant series has zero span, so every point was pinned to the baseline and
  a steady 3-sessions-a-week trend rendered identically to a series of zeros.
  Constant series now draw through the middle; genuine zeros still sit on the
  floor. Also replaced the Running card's empty-state copy, which was echoing
  the metric engine's internal phrasing ("0 contributing activities in the
  current scope") onto a default screen. 1366 unit tests, typecheck, precache,
  workflow gates, smoke and the browser gates all pass.

- **2026-08-04 — Analytics correctness pass.** Three defects where the app
  contradicted itself, each with a regression test.
  **(1) Two streak numbers.** Home used the date-strict `computeStreak` while
  Progress → Review → Stats rebuilt its own trained-date set by approximating
  each slot from `weekStartedAt ± currentWeek` arithmetic — so the two screens
  disagreed whenever a session moved, logging had gaps, or an activation was
  archived. Progress now consumes the canonical `computeStreak` /
  `activeTrainingDates`, which are date-strict and honour streak freezes.
  **(2) NaN heatmap cells.** Both training calendars are PROGRAM-week indexed
  but ran `parseInt` over every week key, including an archived activation's
  `arch:<id>:<n>`. That yields NaN, which slipped past the renderers' range
  guards — every NaN comparison is false — and emitted `<rect x="NaN">`.
  Builders now skip non-numeric keys via the existing `isNumericWeekKey`, and
  both renderers reject non-finite coordinates as defence in depth.
  **(3) Mislabelled weights.** Weight display had no owner, so a single screen
  could read `settings.weightUnit` for one figure and hardcode "kg" for the
  next; an lbs athlete saw both labels at once. Added `weightUnitOf` /
  `formatWeight` to `analytics/utils.js` (labelling only — the app has no
  weight conversion by design, since a set is stored in the unit it was
  entered in) and threaded the unit through the strength view, charts,
  insights, weekly review, monthly report, projections, body weight and the
  timeline table. A source guard over `analytics/views`, `analytics/charts`
  and `analytics/insights` now fails the build on a hardcoded kg suffix; it
  deliberately permits `'kg'` as a fallback *value*. Verified with an
  lbs-profile browser pass: zero stray kg across Strength overview/stats,
  Review and Projections. 1358 unit tests, typecheck, precache, workflow
  gates, smoke and the browser gates all pass.

- **2026-08-04 — Volume Guide (MEV) rebuilt on the single classifier.** The
  guide had been running its own weaker thresholds while
  `calculations/volume-landmarks.js` already owned a five-zone `classifyVolume`
  — two classification systems, with the richer one unused, so the guide and
  the landmark report could describe the same volume differently. Unified onto
  the shared classifier and kept the full MV/MEV/MAV/MRV scale in the model
  instead of collapsing it to a min–max band, which had been discarding the MRV
  ceiling entirely: 30 credits against a ceiling of 26 rendered exactly like a
  merely productive week. Rows now draw against a labelled axis running to that
  ceiling, lead with "12 of 10–20 typical", and state distances as facts —
  "4 credits below the 8–18 typical range" — instead of "Below general
  reference"/"Covered". Scheduled work that will reach the band reads as "On
  plan" rather than a shortfall. Focus sorts by what needs attention; the 19
  per-row priority selects moved to their own Priorities tab; the summary splits
  into in-range/below/above-ceiling/not-started buckets that always sum to the
  focus count. Guidance is held to description, not prescription, by both a unit
  test and a browser assertion. Verified: 1349 unit tests, typecheck, precache,
  workflow gates, smoke, and a new `scripts/volume-guide-browser-check.mjs`
  across both themes at 320/390/412px. Next: Phase 3B metric classification and
  merging the overlapping Gym Performance / Strength Stats / Weekly Volume
  destinations.
- **2026-08-04 — Progress landing hierarchy (Phase 3A).** Replaced the static
  eight-link Progress index with four live domain cards — Consistency,
  Strength, Running, Recovery & Load — each answering what changed, how it
  compares, what it means and where the evidence is, before the user taps
  anything. Split as a pure model (`analytics/progress-landing.js`) plus
  presentation (`views/view-progress-hub.js`), with readiness injected from the
  shared dashboard model so Progress and Home can never disagree about it.
  Consistency became a first-class domain for the first time, built from real
  stamped dates via `loggedDateSet`, so archived activations count and nothing
  lands on a guessed date. Hybrid Score dropped to a secondary destination,
  Fasting now appears only for profiles that actually fast, and Review's
  duplicate secondary entry was removed so the Consistency card owns it.
  **Bug found and fixed while verifying:** the DEFAULT programme's Sunday
  (`js/constants.js`) was titled "Full Rest" with desc "No lifting. No running."
  but carried `runs: "Rest execution criteria verified."`, which matched none of
  `scheduledRun`'s rest patterns — so the canonical `classifyPlannedSession`
  returned **"Run Day"** for the rest day of the programme every new user gets,
  misleading the Today card, coach and morning briefing. Set to the `"Rest"`
  convention every other programme uses, with a regression test.
  `plannedTrainingDays` now calls that canonical classifier rather than a second
  reading of `day.runs`. Verified: 1340 unit tests, typecheck, precache,
  workflow gates, smoke, plus a new `scripts/progress-hub-browser-check.mjs`
  covering both themes at 320/390/412px, 44px targets, no overflow, the empty
  profile and domain routing. Next: the Volume Guide / MEV surface — unify it
  onto the single `classifyVolume` landmark classifier it already owns but does
  not use, show the full MV→MEV→MAV→MRV scale, and replace vocabulary statuses
  with actionable ones.
- **2026-08-03 — Home Today timezone CI correction.** Made the pure Today-card
  model accept an optional display timezone so calendar-day fixtures are
  deterministic without changing the runtime default of the user's device
  timezone. Added a same-instant UTC/Sydney regression and verified every
  Today state in both process timezones. The full Node 20 verification and
  browser suites pass, including mobile layouts and preservation of both In
  Focus cards. Next: simplify the common strength set-row interaction.
- **2026-08-03 — Home analytics hierarchy, corrected by owner direction.**
  Preserved the full Strength and Running In Focus cards, including historical
  week navigation, exact-day activity taps, and Progress detail routes. Removed
  only the repeated four-card At-a-Glance grid, whose Readiness, Weekly Volume,
  Top Lifts, and Average Pace duplicated Today, In Focus, or Progress. Recorded
  In Focus as a deliberate product preference so future density work polishes
  rather than replaces it. Verified calendar attribution, exact activity
  routing, dark/light responsive layouts, and Home overflow. Next: simplify the
  common strength set-row interaction.
- **2026-08-03 — State-aware Home Today card.** Replaced the competing Home
  score, briefing, and standalone actions with one calendar-day-aware decision
  card. Added Start, Resume, Review, rest, unresolved-session, offline, and
  sparse-data behaviour; kept missing plans on the safer Plans recovery route;
  made Hybrid Score supporting only at meaningful confidence; and fixed Home
  opening a stale day last selected in Train. The browser flow also exposed and
  fixed blank one-off workouts remaining unresolved after Discard, including a
  two-dialog history race that could navigate to a blank page. Verified state
  routing, summary review, safe one-off cleanup, dark/light layouts, 44px
  targets, first-viewport fit, and no overflow at 320/390/412px. Next: replace
  the two full Home charts and repeated metric tiles with a compact weekly strip
  and one or two highlights.
- **2026-08-03 — Experience map and four-destination shell.** Completed the
  screen/modal inventory, journey baselines, action ownership, shared vocabulary
  and route-compatibility contract. Replaced the competing Workout + Start
  navigation with Home / Train / Progress / Plans, moved Quick Start into Train,
  and kept the existing internal targets so deep links and historical state were
  untouched. Verified 44px controls, no horizontal overflow from 320–412px,
  200% text, modal focus return and Progress back routing. Next: Phase 1B, a
  single Today card for Home's first viewport.
- **2026-08-03 — New-program logger progression isolation.** Traced the stale
  target to the diagnostic engine querying all exercise history and reusing the
  newest global set as a target/quick-log ghost. Scoped progression to the
  active program activation and workout day, kept global history in a quieter
  expandable Last performed panel, removed implicit history prefills, and kept
  the explicit Use previous values action. Next: continue the broader strength
  set-row simplification with this prescription/history boundary preserved.
- **2026-08-03 — Roadmap refocused on product experience.** Release readiness
  moved to the parked list. Reorganised the work around Home, Train, Progress,
  Plans, natural workout controls, understandable analytics, guided programme
  discovery, coaching, accessibility, performance, and evidence-based product
  iteration. Next: inventory all screens/actions/states and prototype the
  proposed four-destination information architecture.
- **2026-08-03 — Repository/UI/exercise review.** Reconciled implementation and
  documentation, expanded the catalogue to 16 reviewed EZ-bar variations,
  added shared exercise filtering/details, fixed obsolete service-worker CDN
  behaviour, and completed unit/browser verification.
- **2026-08-03 — Simplified Jacked & Tan option.** Added a lower-complexity
  programme while retaining the advanced version.
- **2026-07-24 — Programme editor and exercise discovery.** Added mobile
  keyboard-safe selection, preview/logger parity, active-program edit
  reconciliation, and home-gym catalogue coverage.

## Session log archive (moved from the live roadmap, 24 November 2026)

> Verbatim entries from the pre-v2 session log. They record what was done and
> why; the live plan is `docs/IMPROVEMENT_ROADMAP.md`.

- **2026-11-23 — Measures: the photo gets the numbers it belongs to, and four defects the browser found.**
  - **A progress photo on its own is a picture.** Weight, body fat, tape and a photo
    were split across three surfaces (a photo strip, a measurements card, a weigh-in
    sheet), so the before/after story had no single home. **Progress → Measures** is
    now one dated entry composed from the three stores that already own the pieces
    (`js/metrics/measures.js`): every field optional, nothing re-derived, photos
    untouched by the save so a cancelled sheet cannot orphan a blob.
  - **The photo surface was built by driving it, and it was broken.** A 44px delete
    button covered the 64px tile, so tapping a photo asked "delete?" and there was
    **no way to see it at all**. Deleting from that viewer **navigated the app to
    `about:blank`** — closing the viewer popped a history marker while the confirm
    pushed another, and the later pops landed past the app entry. And the file input
    used `hidden`, which removes it from the tab order, so the picker was
    unreachable by keyboard. Tiles now open a real viewer (compare, replace, edit,
    delete), the confirm stacks OVER the viewer, and the visible control is always a
    button with the input `hidden`.
  - **Measures was unreachable on a fresh profile.** The Body band is range-scoped
    and only renders with data, so a new athlete — the one who most needs to record
    a first entry — had no route in. It now has a quiet footer destination, and the
    browser check starts from an empty profile specifically to keep that honest.
  - Three check failures on the way were the CHECK's fault, not the app's: a seeded
    weigh-in made "empty" non-empty, and the compare picker's placeholder
    `<option value="">` was being selected as if it were a photo. Both are the kind
    of thing that reads green for months.
  - Two new browser contracts, both clock-pinned: `measures-browser-check.mjs`
    (empty → + → real file chooser → weight/waist/fat → entry → second date →
    See All → compare → replace → delete, asserting records **and** blobs at
    390/320) and an extended `photo-browser-check.mjs` that now adds a photo through
    the button's real chooser instead of writing `input.files` behind its back.
  - `npm run verify` green (2,614 tests) and **all 48 browser checks** passed, with
    the hub check now proving both routes into Measures.

- **2026-11-23 — Progress: second audit. Two fixes were incomplete, and three buttons were dead.**
  - **Share, Export photos and Delete photo did nothing.** The delegated handler
    resolved a range/focus control first and bailed when it found none; those three
    buttons carry none of those attributes. That also made the only backup path for
    photo bytes unreachable. The dispatch is now a pure, tested function
    (`progressControlTarget`) whose ORDER is asserted, so the regression cannot recur
    silently.
  - **The exercises band labelled pounds as kilograms.** The composer defaulted the
    unit to `kg` and neither caller passed the athlete's; it now defaults from state.
  - **A capped chart dropped the NEWEST buckets** (104 weeks / 60 months started at
    the earliest date), so a five-year athlete saw old training and not current
    training, while the headline counted everything.
  - **Balance still said "no strength work"** about a session with sets but no
    duration or RPE: "was this modality trained?" now comes from the slot index, not
    from the split's currency.
  - **A warm-up-only day with a saved duration counted as a session.** `gymTimeIsSession`
    distinguishes preparation (sets exist, none valid) from an imported FIT gym file
    (no sets at all, duration is the only evidence).
  - Also: the empty state now distinguishes "all cards hidden" from "nothing for this
    range"; Reports stops advertising Year in Review outside December/January; the
    body band labels all-time values "Latest · <date>"; running evidence rows and
    pace formatting respect the athlete's unit and can no longer print `5:60`; the
    Muscles headline is the sum of the rows it shows; the method disclosure describes
    the range rather than a week.
  - The audit also found tests that could not fail (a tautological share sum, a `/in/`
    regex that matched "weigh-in", a 0.6-point tolerance on a rule that says exactly
    100). Those now assert the real values, and six new regression tests cover the
    findings. `npm run verify` green (2,578 tests).

- **2026-11-23 — Progress: independent rules audit, and the fixes it forced.**
  - An adversarial audit of all 13 rule families found six failures. The worst:
    the **Fasting band never rendered**, because the model read `entry.hours` while
    the only writer stores `durationHours` — and the test fixture used the fictional
    shape, so the suite was green while the feature was dead. The band now reads the
    real field and judges each fast against the goal that applied TO IT, not today's.
  - **Balance could claim "no strength work" about a lifter who trained twice**
    without rating the sets: the currency was chosen from whichever modality had RPE.
    The split now requires a currency BOTH sides can use (sRPE only when both rated,
    otherwise minutes for both, labelled), and "was this modality trained?" is
    answered independently of the currency.
  - **Pulse's adherence compared sessions with days** ("10 of 4"); it now compares
    planned DAYS with trained days and caps at 100. The at-risk streak, which could
    never reach the screen, is stated in the empty state.
  - **The Muscles "All" range charted one bucket** (it fell back to today instead of
    the earliest session); the composer's `visibleCount` counted sub-cards and could
    hide the last remaining band; two screen-reader strings and the share card
    hardcoded `km`; a body-weight "0 kg best" reached the accessible name and table.
    All fixed, with regression tests built from the real writer (`stopFastAtTime`)
    rather than a shape nothing persists.
  - The audit also validated ranges, exercises PR semantics, endurance logic, photo
    idempotency and a real zip round trip, calendar discipline, and the warm-up rule.
  - `npm run verify` green (2,569 tests); the full browser suite is re-run on every
    fix.

- **2026-11-23 — Progress: one time control, and the defects a real screenshot found.**
  - The shared **week navigator is gone from Progress**. It was a leftover from the
    week-scoped hub: a second, contradictory answer to "which period am I looking
    at" beside the range bar, and it only ever governed Pulse. Pulse is now always
    the current calendar week; the navigator stays on the screens that really are
    one calendar week. The browser check now asserts it is ABSENT on the hub and
    that changing the range changes the Endurance band.
  - Three defects only a rendered screenshot could show: the shared body map is
    sized for Home's day recap and rendered ~800px tall inside a band; the band
    action row sat between the headline and the chart; and the fixed bottom nav
    covered the last band's footer. The map is capped at 156px, actions render
    after the evidence, and the hub carries its own bottom breathing room.
  - Evidence: `docs/mockups/live-progress-*.png` are screenshots of the real app.

- **2026-11-23 — Progress finished: photos, customization, share.**
  - **Photos** ship with their backup path: metadata in `appState` (v16), bytes in
    IndexedDB (DB v3), one photo per date, downscaled before storage, exported as a
    hand-written store-only zip and re-imported idempotently.
  - **Customization** gained per-band detail switches (`bodyPhotos` for privacy,
    `musclesBody` for preference) and keyboard reorder — up/down buttons rather than
    a drag-only gesture, because a pointer-only control would have excluded the
    users the switch row already served.
  - **Share** draws one canvas summary from the same band models the screen renders,
    so the image cannot disagree with the page.
  - `npm run verify` green (2,555 tests); all 46 browser checks pass.
  - The Progress programme is complete: eight bands, one dashboard, one range
    control, no paywall possible (guard test), and every surface answering one of
    the three product questions.

- **2026-11-23 — Progress P6b: progress photos, with their backup path.**
  - Photos are the only user data here with no platform backup (Android sets
    `allowBackup="false"`, so IndexedDB is device-local). They ship **with** their
    export or not at all.
  - Storage: metadata in `appState` (**v15 → v16**, additive and validated), JPEG
    bytes in a new IndexedDB `photos` store (**DB v2 → v3**). One photo per date —
    the id IS the date, so adding a second replaces instead of orphaning a blob and
    a re-import is idempotent. Deleting a record deletes its blob, and a delete asks
    first because a photo has no Undo.
  - Capture downscales before storage (longest edge 1200, JPEG q 0.82 ≈ 200 KB):
    a 4 MB camera photo per entry would eat a phone's quota. `fitWithin` is pure and
    tested without a canvas.
  - Export is a **store-only zip written by hand** (`js/portability/zip.js`) rather
    than a dependency — JPEGs are already compressed. The writer and reader are one
    module, so the round-trip test proves both, and an archive without a manifest is
    refused instead of half-imported.
  - The calendar guard caught `toISOString().slice(0,10)` in the export filename;
    it lands on the wrong day near midnight and now uses `localDayKey`.
  - `npm run verify` green (2,548 tests) and **all 46 browser checks pass**.
  - Remaining: customize reorder UI + the `bodyPhotos`/`musclesBody` sub-toggles,
    and share-any-band. The catalogue already supports `order`/`moveCard`.

- **2026-11-23 — Progress P8a: one dashboard, and a no-paywall ratchet.**
  - The four legacy Consistency/Strength/Running/Recovery domain cards are
    **retired**. They were a second dashboard on the same tab; the bands ARE
    Progress now, with the footer keeping the quiet destinations, History and
    Week in Review.
  - Retiring them exposed a real gap: Review had no entry point once its card was
    gone. It has a footer link that preserves the selected week, found by the
    browser check failing its historical-week assertions.
  - `progress-hub-browser-check.mjs` was **rewritten for the surface that exists**
    rather than patched around: band order with Pulse first, four range chips with
    one selected, no band without a headline, an empty profile that leads with an
    empty state and invents nothing, and a Muscles row that opens a detail screen.
    The stepped-back week now proves the Endurance band reads the selected week.
  - `tests/progress_no_paywall.test.js` is a permanent ratchet: the build fails if
    any Progress source gains a gating or monetisation term, if `ranges.js` exposes
    a cap, or if the stylesheet defines a locked/blurred state. `unlock` is
    excluded on purpose — Health Connect permissions are not payments.
  - `npm run verify` green (2,530 tests); hub browser contract passes.
  - Remaining: progress photos (own session: v16 + IDB v3 + zip export) and the
    customize reorder UI / sub-toggles from P8b.

- **2026-11-23 — Progress P7: Fasting band.**
  - `Fasting` answers "is my fasting on plan?" from completed fasts in the selected
    window: average duration, percentage that met the goal, current streak and the
    longest fast, with recent fasts as discrete bars against a goal line — fourteen
    points do not support a smooth trend line.
  - The band owns one rule: **elapsed time against a self-set target.** No
    autophagy, fat-loss, hormone or metabolic claim, and no stage interpretation. A
    test greps the rendered output for those words so a future edit cannot slip one
    in unnoticed.
  - A window with no completed fasts renders nothing; the module switch removes the
    band entirely.
  - All eight bands are now built and wired. `npm run verify` green (2,527 tests);
    hub browser contract passes.
  - Next: P6b photos (v16 + IDB v3 + zip export) and P8 (share, customize reorder,
    and retiring the legacy domain cards — which means rewriting, not extending,
    the four-domain assertions in the hub browser check).

- **2026-11-23 — Progress P6a: Body band.**
  - `Body` composes what already exists — `buildBodyweightModel` for weight and its
    change over the selected window, `buildMeasurementModel` for the tape sites and
    any entered body fat. Nothing re-derived, nothing estimated.
  - The chart IS `bodyWeightChartSVG`, the same one Home and Progress already draw,
    so there is no second sparkline. It renders only from two points: a single
    weigh-in cannot imply a trend, and it also produces no change line.
  - Body fat reads as a percentage with its own point delta, and as absent rather
    than zero when nothing was measured. Both units come from state.
  - A defect worth recording: body-fat points carry `value`, not `cm`, so the first
    model read silently dropped every reading. The test caught it.
  - **Progress photos are deliberately not in this slice.** They live outside
    `appState`, Android's `allowBackup` is false, and a photo store without the zip
    export would be the only user data in the app with no backup path. They ship
    with their export or not at all.
  - `npm run verify` green (2,520 tests); hub browser contract passes.
  - Next: P6b photos (v16 + IDB v3 + zip export) as its own session, then P7 fasting.

- **2026-11-23 — Progress P5: Endurance band, and running metrics become run-only.**
  - `Endurance` answers "is my running improving?" from the same canonical
    collector the Running screen uses, so the band cannot disagree with the screen
    it links to: run and walk distance as grouped bars, pace as a stat with a
    delta (never a second axis), a 12-week run/walk-day strip, and "not in run
    totals" stated in words.
  - **Behaviour change:** every `running.*` metric is now run-only. Weekly,
    4-week and lifetime distance, run count and longest run exclude walks; the
    filter sits at the aggregation boundary **and** in `evidenceFor`, so a walk can
    never be offered as evidence for a number it is not part of. Metric copy says
    "walks are counted separately"; "Weekly Activity Count" / "Total Activities"
    became "Weekly Run Count" / "Total Runs".
  - FIT imports now carry the sport: `isWalkingSport` maps walking/hiking files to
    `type: 'walk'`, so an imported walk cannot become a run.
  - This was safe to do directly because the project has a single user — no
    migration note was needed for a community, and the numbers changing is the
    point rather than a regression.
  - `npm run verify` green (2,512 tests); hub browser contract passes.
  - Next: P6 Body and progress photos — the only phase that adds storage.

- **2026-11-23 — Progress P4: main exercises and set records.**
  - `Main exercises` ranks the lifts trained most in the selected window by
    sessions, with best e1RM, the change across the window and a PR flag. The flag
    compares the window's best against the **all-time** best for the same exercise,
    so a lift that peaked two months ago cannot look like a record, and aliases
    collapse through `resolveExercise` so two stored names are one row. Every row
    links into the existing drilldown (`data-entity` / `data-entity-name`).
  - `Set records` ("heaviest working set at or above each rep target") moved into
    its own module, `js/strength/set-records.js`, rather than a second rule inside
    `exercise-detail.js`. Holds and carries report their own best; bodyweight
    history reports most reps in a set and session instead of inventing a weight
    record; warm-ups never count. The drilldown prints the definition, because a
    records table without its rule is a rumour.
  - The "no hardcoded kg" guard caught the first version of that table. The unit
    now comes from the model.
  - `npm run verify` green (2,493 tests); hub browser contract passes.
  - Next: P5 Endurance and the run/walk metric re-pointing.

- **2026-11-23 — Progress P3: Muscles, with credited sets and a grouping switch.**
  - `Muscles` answers "is the volume where I need it?": credited sets per muscle
    over the selected window, bucketed week/month/year, with each muscle's share
    and its change against the equal-length previous window.
  - Credits stay owned by `muscleCreditsForExercise` (1 / 0.5 / 0.25), so a
    compound set is one set for the chest and half for the triceps and the shares
    sum to 100. Warm-ups contribute nothing; holds and carries count as sets with
    zero tonnage.
  - Colour carries the six GROUP hues; the legend is capped at six series plus
    Other, because 19 distinguishable hues do not exist on a 390 px screen. Every
    bucket states its total in text and every number reappears in the rows and
    the data table.
  - Deleted the dead `renderWeeklyVolumeDetail`, which summed `setVolume` over
    `isCompletedSet` sets and therefore counted warm-up tonnage. Nothing imported
    it; it was a future bug, not a screen.
  - No new metric ids were needed — `strength.muscle-set-credits`,
    `strength.per-muscle-volume` and `strength.weekly-volume` already classify and
    inventory these numbers.
  - `npm run verify` green (2,461 tests); hub browser contract passes.
  - Next: P4 main exercises, the exercise metric switcher and set records.

- **2026-11-23 — Progress P2: Balance, plus the range and focus controls.**
  - `Balance` answers "is the mix right?" over the selected window, in sRPE when
    the athlete rates effort and training minutes when they do not, saying which.
  - **Walks are excluded from the split** (D1): on the minutes fallback an
    unrated walk would count like a hard session and outvote real training.
    `dailyLoadBreakdownTimeline` reports `walkLoad`/`walkMin` additively and Home's
    hybrid card subtracts them too, so the mix has one definition everywhere. The
    excluded time is still shown — hidden from the share, not from the user.
  - A one-modality window is an explanation, never a 100 % bar. The composer
    gained `alwaysShow`, so only Pulse and Reports render without data.
  - The **range bar** (30D/3M/1Y/All) and the **All/Strength/Endurance filter**
    land with it: 44 px `aria-pressed` chips, one delegated listener, ephemeral
    state so a remembered mode cannot silently hide half the dashboard.
  - `npm run verify` green (2,440 tests) and the hub browser contract passes at
    320/390/412 in both themes.
  - Next: P3 Muscles (sets per muscle, distribution, body split).

- **2026-11-23 — Progress P1: Pulse band, one range vocabulary, eight-band catalogue.**
  - The Progress hub now opens on **Pulse** — the selected calendar week, its
    streak and its run/walk split — instead of the old week hero. It follows the
    shared week navigator, so the band and the navigator can never name different
    weeks. A warm-up-only day reads as rest; an untrained current week keeps the
    streak alive and labels it at risk rather than resetting it.
  - `analytics/ranges.js` is the one time-window contract: trailing windows end
    today (so a comparison is elapsed-matched by construction) and `all` never
    invents a start date. Labels state real dates.
  - `analytics/views/band-kit.js` implements the five required states, the
    text-alternative table, legend and ranked rows once for every future band.
  - `Customize Progress` moves from six legacy cards to the eight bands.
    `PROGRESS_CARD_ALIASES` maps old ids onto their successors so saved choices
    survive the rename; nothing is pinned, but the last visible card cannot be
    hidden.
  - `progress-dashboard.js` composes bands and keeps "hidden by the athlete",
    "module off" and "no data yet" as three distinct answers. A throwing band
    renders an error rather than blanking the tab.
  - **Fixed a silent offline gap:** stylesheets are hand-listed in
    `gen-precache.mjs` but were not covered by `precache_manifest.test.js`, so a
    new `<link>` could ship uncached and render the tab unstyled offline. The
    test now scans stylesheet links the way it scans `<script src>`.
  - Design + work order live in `docs/progress-tab-plan.md` and
    `docs/progress-tab-execution.md`; mockups in `docs/mockups/`.
  - Next: P2 Balance, then P3 Muscles.

- **2026-11-23 — Hybrid week on Home, a Hybrid training switch, and the shared
  bodyweight chart.**
  - Home gains one hybrid section below the week surface: a calendar-week
    strength/endurance sRPE split with a pace-matched 5-week trend, this week's
    tonnage/e1RM/PRs, and distance/pace. Each card is hideable and links to the
    owning Progress surface; the endurance card respects the Running module and
    shows aerobic fitness from `effectiveVdot`, labelled `(est.)` because the app
    has no measured VO₂ max source.
  - `dailyLoadBreakdownTimeline` makes the split and rolling ATL/CTL one formula;
    sets without a session duration report `unmeasured-strength` rather than a
    fabricated endurance-only week.
  - Settings → Modules gains a Hybrid training switch (`settings.hybridTraining`,
    v14→v15). It hides only hybrid cards and never rewrites the four module
    switches, so strength-only is a dashboard choice, not a data decision.
  - The weigh-in sheet no longer autofocuses the weight field (the keyboard used
    to cover the steppers), and Home draws the same bodyweight chart as Progress
    beneath the compact summary row.
  - Fixed while wiring it: quick-start Run/Walk/Fast had no module hooks, a
    duplicated `#dashboardQuickActions` block, a direct `settings.modules` read in
    the Home insight, and the floating rest pill's missing CSS (21px pause target).
  - Verified: node tests, typecheck, smoke, precache, and the new
    `hybrid-dashboard-browser-check` plus home-today, customize, module-toggles,
    bodyweight, rest-timer and touch-target checks.
  - Next: return to the gated backlog at Phase 0 → Phase 1.

- **2026-11-23 — Owner review follow-ups: recap order, exercise rest, live ghosts,
  a balance split that survives a missing RPE.**
  - `buildSessionRecap` sorted lifts by tonnage, so the finish recap, History
    detail and share card opened with the heaviest lift instead of the one the
    athlete actually started with. It now orders by `week.liftOrder[day]` — the
    cockpit's own order and the only stable record of sequence, since sets carry
    no completion timestamp — with stored insertion order after the known lifts.
  - Rest chosen in the set sheet is now an EXERCISE preference: it writes
    `settings.restOverrides`, clears the row's own `restSec`, and every set of
    the lift (and the next session) resolves it. A `restSec` already stored on
    another set still outranks it, so nothing logged is rewritten.
  - The ghost on a blank row follows the athlete: `ghostForRow` copies the
    nearest earlier non-warm-up set's entered weight/reps and the next row
    updates live as you type. The coach's target stays on the row as
    `data-prescribed`, so true-adherence is still measured against the
    prescription rather than the athlete's own last set.
  - **The reported defect — "Training balance says no load logged though I have
    logged sessions" — was the currency, not the card.** Strength sRPE needs an
    RPE, and logging never forces one, so a normal lifter's sessions produced
    zero load. The split now uses sRPE when RPE exists and TRAINING MINUTES
    (`gymStats.time` + run durations) when it does not, with `basis` shown on the
    card ("Split by training time"). Working sets with neither RPE nor a duration
    report `unmeasured-strength` instead of `no-data`.
  - Tests: recap ordering (3 cases), `ghostForRow`, `data-prescribed`, exercise
    rest persistence, the minutes fallback, and unmeasured-vs-no-data.
  - Next: notification copy — a day that is already trained still reads
    "Today: <session>" because `briefingToText` (js/brain/morning-briefing.js)
    never consults `session.done`; `composeMorningReminder` composes the briefing
    at fire time on web, but Android's native alarm fires outside JS. Decide
    whether a completed day suppresses the reminder or rewords it to
    "Done today", and cancel the OS alarm on finish if suppression is chosen.

- **2026-11-23 — 14-site review fixes: display units, disclosure, trend labels.**
  - The per-site chart now receives DISPLAY values: `measurementTrendData`
    converts stored centimetres with `cmToDisplay` before `renderSiteTrend`, and
    the chart never converts. A cm→in toggle repaints the open trend at 13.0 in
    / 13.4 in (fixture) instead of relabelling centimetres as inches. The site
    delta uses the same boundary, so Arm L reads `+0.4` in inch mode, not `+1`.
    The SVG `role="img"` label is now
    `Arm L trend (in): 13.0 in on 10/11, 13.4 in on 19/11, +0.4 in` — unit,
    first/latest and change — and the one-reading note uses the active unit too.
  - Tape placeholders now follow the body-fat rule: each site suggests its
    latest reading ON OR BEFORE the chosen date, so back-dating the 12th shows
    the 10th's tape rather than the 19th's.
  - Editing a date with bilateral readings opens the “Arms, thighs and calves”
    disclosure and echoes `N recorded` in the summary; a new or legacy-only date
    keeps it closed. The hint now states that a wrong legacy Arm/Thigh can only
    be removed by deleting the whole date (no half-wired destructive action).
  - Light mode's existing `#155e75` trend stroke/dot override is measured in the
    real light card: both 5.76:1 against the composited surface.
  - Validation: 1 new node test plus the updated chart contract (2,319
    combined), typecheck, smoke, precache/workflow gates. The bodyweight browser
    check now covers forearm_l/r render, the `+9 more` recent cap, the
    one-reading note, cm→in chart + delta conversion, back-dated tape
    placeholders, disclosure auto-open/count, and light stroke/dot contrast,
    then the full 45-check browser suite. Screenshots remain untracked:
    `shots/measurements-14-sites.png`, `shots/measurements-14-sites-sheet.png`,
    `shots/measurements-trend.png`.
  - Next: Progress photos (P8), the only remaining body-composition row.

- **2026-11-23 — Year in Review (P12).**
  - Review → Stats now leads with a seasonal calendar-year recap. In December it
    recaps the current (partial) year; in January it recaps the year that just
    ended; in every other month the section is absent. The `<h2>` lives inside
    `#yearReviewContainer`, because `.analytics-section h2.section-header` is
    `display:flex !important` and a `hidden` attribute on the heading alone did
    nothing. A pinned June 2027 context proves the container and heading are
    both gone while the rest of Stats still renders.
  - `js/brain/year-review.js` is the pure builder, mounted by
    `js/analytics/views/view-year-review.js`: a year hero (sessions and the
    explicit date range), Lifted / Run / Working sets / e1RM PRs, the busiest
    month, the in-year longest CONSECUTIVE run (worded so it cannot be confused
    with the freeze-aware Streak card), up to five top exercises and the top
    five annual PR events.
  - Sessions are counted by DISTINCT identity on the real stamped date through
    `indexSlotsByDate(state).allByDate`: one strength session plus every run is
    two on a strength+run day, two runs are two, a copied slot is one, and two
    different programmed days completed on one date are two. The best month is
    chosen by sessions, then volume, then the earlier month. The consecutive run
    never reaches back before 1 January.
  - Annual e1RM PRs are now PER-DATE events, not calendar-week events. Every
    valid set from every deduplicated slot on a date contributes to that date's
    best for its canonical lift; dates are scanned in order and `isE1rmPr`
    compares against every earlier date. This is safe at the Dec/Jan boundary (a
    30 Dec PR and a higher 2 Jan set count in their own years), never emits two
    PRs from two same-date sessions, and still treats a first-ever lift as a
    baseline and a tie as no record. The builder returns every event; the view
    caps the list at five and labels a capped list "Biggest e1RM PRs".
  - Volume is formatted by the shared `formatVolume` in
    `js/analytics/utils.js`: kg keeps the existing `14.1t` / `550 kg` output
    byte-for-byte, while lbs is grouped and labelled `14,050 lb` — never
    converted, because stored weights are already in the athlete's entered unit.
    Weekly Review and the Training Report now use the same helper. Top exercises
    resolve aliases to canonical names, count holds/carries as working sets with
    zero tonnage, and an unbroken 50-character custom name wraps at 320/412.
  - Bodyweight is deliberately omitted — a weigh-in is stored in the unit the
    athlete was using then. No share card, no new route, no schema change, no
    network surface.
  - `scripts/progress-hub-browser-check.mjs` gained clock-pinned December
    contexts over 12 monthly weeks in real numeric/`arch:*` keys: 390 kg, 390
    light lbs (Lifted/Run asserted in both units), and 320/412 light contexts
    with the long custom name (no document or container overflow). A pinned
    June 2027 context proves the off-season section is hidden. The existing
    three-width and empty-profile assertions are untouched.
  - Clock guard: the five existing width contexts still derive `today`/`MON`
    from the wall clock; the new pinned block covers only its own context. The
    file therefore remains a FILE-LEVEL exemption in
    `tests/browser_check_clock_guard.test.js` — its `UNPINNED_BACKLOG` entry was
    removed because the shrink-only rule rejects a check that now contains
    `pinClock`. The residual risk is recorded here rather than blessing the
    whole file as fixed.
  - Validation: 2,309 node tests, typecheck, smoke, precache/workflow gates,
    progress-hub and all 45 real-browser checks. The 390×844 visual check is
    reproduced from the pinned December block in
    `scripts/progress-hub-browser-check.mjs`
    (`node scripts/progress-hub-browser-check.mjs`); no PNG is committed.
  - Next: the monthly-report share card, then a Year in Review share image built
    from the values this screen shows.

- **2026-11-23 — Per-site measurement trend (P7 complete).**
  - Every measured cell on the Measurements card is now a 44px button
    (`data-action="measurement-site"`). One tap opens `#bwMsTrend` below the
    grid, a second tap on the same site collapses it, `aria-pressed` reports the
    choice, and no analytics re-render or scroll call runs.
  - `renderSiteTrend` (`js/analytics/charts.js`) is a dependency-free SVG line:
    readings sort oldest → newest, y labels show the min/mid/max, x labels show
    the dates, and under two readings it states what is missing instead of
    drawing a line. Body fat renders on a percentage scale; tape sites use the
    athlete's chosen unit.
  - The chart is painted from the last rendered model (`showMeasurementTrend`),
    so a cm/in toggle keeps the open site open in the new unit. The app router
    maps `measurement-site` to that function; the card itself does not change.
  - Validation: 3 new node tests (2,318 combined), typecheck, smoke, precache
    and workflow gates. The extended bodyweight browser check taps Arm L (SVG
    with both dots, 390px fit), taps again (collapsed), checks the body-fat
    percentage scale, measures 44px controls and the trend at 320px, then ran
    the full 45-check browser suite. Screenshot: `shots/measurements-trend.png`.
  - Next: Progress photos (P8), the only remaining body-composition row.


- **2026-11-23 — Fourteen measurement sites, legacy readings preserved.**
  - The measurements record now tracks 14 canonical length sites: neck,
    shoulders, chest, waist, hips, glutes, arm_l/r, forearm_l/r, thigh_l/r and
    calf_l/r (`MEASUREMENT_SITES`). Left and right are independent readings;
    nothing derives one side from the other.
  - The sheet keeps six primary fields visible and puts the eight bilateral
    fields behind an “Arms, thighs and calves” disclosure, with a hint that
    earlier single Arm/Thigh readings are preserved and exported. Body fat stays
    a full-width percentage field.
  - The old single `arm`/`thigh` keys are `LEGACY_MEASUREMENT_SITES`
    (“Arm (old)”/“Thigh (old)”). Normalization keeps them, `measurementSiteTrends`
    returns them only with `{ includeLegacy: true }`, and the card asks for
    them so no historical reading disappears. `buildMeasurementRecord` is
    canonical only, and `preserveLegacySites` carries an existing Arm/Thigh into
    the replacement record, so editing a waist cannot drop them.
  - CSV columns are the 14 canonical labels, then `Arm (cm)`/`Thigh (cm)`, then
    `Body fat (%)`. The reader resolves all 16 length keys with `_cm`/`_in`
    suffixes; old six-site files still import into the legacy keys, and a new
    export round-trips canonical + legacy + body fat.
  - Validation: 6 new node tests (2,286 combined), typecheck, smoke, precache
    and workflow gates. The extended bodyweight browser check seeds a legacy
    `{2026-11-05, arm 36, thigh 58}`, edits that date (waist 81) and asserts the
    legacy pair survives, fills shoulders/glutes/arm_l/arm_r/thigh_l/thigh_r/
    calf_l/calf_r on 2026-11-19 behind the disclosure, and covers stored values,
    the card, legacy deletion and 320px fit. 390×844 screenshots:
    `shots/measurements-14-sites.png` (card) and
    `shots/measurements-14-sites-sheet.png` (details open).
  - Next: the P7 per-site graph.

- **2026-11-23 — Body fat as an entered reading.**
  - Body fat joins the body-measurements record as an additive `bodyFat`
    percentage (2–70, one decimal). There is no height, sex or age in state, so
    no formula is offered: a scale, caliper or DEXA value is typed in. It is NOT
    a `MEASUREMENT_SITES` entry, because that set is centimetre-validated, and
    the cm/in toggle never touches the percentage.
  - The measurements sheet gains a full-width Body fat (%) field with its own
    divider and the honest hint "entered, not estimated". An existing date
    prefills it exactly; a new date starts blank with the last reading only as a
    placeholder. Save replaces the whole record, so editing another site cannot
    drop the stored percentage. A body-fat-only record counts as a real entry.
  - The Measurements card renders a distinct Body fat cell only when measured,
    with a first-reading state and a delta in PERCENTAGE POINTS (`pp`), never
    percent-of-percent. A body-fat-only log still renders the card.
  - CSV: the measurements export gains a `Body fat (%)` column. Imports accept
    `body_fat`, `bodyfat`, `body_fat_pct` and `body_fat_percent` as percentages,
    merge same-date rows and still never overwrite an existing date; a
    body-fat-only file is detected and semicolon files accept a decimal comma.
    Known limitation: a combined weigh-in + body-fat CSV belongs to the
    bodyweight reader, so its body fat is not imported (documented in the module
    header); the weigh-in confirm now says so explicitly.
  - Review fixes: light mode replaces the cyan body-fat accent and delta with
    `#155e75` — measured 5.76:1 on the card and 6.58:1 on the sheet in a real
    390px light context. (The suggested `#0e7490` measured only 4.25:1 on the
    card's composited surface, so it was darkened.) The "nothing added" import
    toast now says existing dates are never overwritten instead of claiming the
    measurements are already logged. Body-fat placeholders use the latest
    reading ON OR BEFORE the chosen date, never a future one.
  - Validation: 13 new node tests across the slice (2,280 combined), typecheck,
    smoke, precache/workflow gates, the extended bodyweight browser check
    (stored 18.4 and 19.0, `-0.6 pp` with its percentage-point title, exact
    prefill, blank+on-or-before placeholder, tape edit preserving body fat,
    unit-toggle isolation, delete, 320px fit, 390px light contrast) and the
    full 45-check browser suite.
  - Next: the remaining P7 scope — the 14-site catalogue and per-site graph.

- **2026-11-23 — Shape-aware PRs: one rule, one count.**
  - `js/strength/records.js` is now the one record model: e1RM (shared
    eligibility + `E1RM_PR_EPSILON`), hold (`sec`), carry (`dist`) and rep
    records at the same stored load and load mode. Bodyweight/assisted/banded
    sets are silent because `w` is mass or assistance, not a comparable load.
    The rep fallback is also closed to a bodyweight NAME: an imported
    "Pull Up 80 kg" with no `bw`/`loadMode` is refused instead of becoming a
    Rep PR, while loaded conditioning work (Sled Push) keeps its rep buckets.
    `bestRecordBefore` scans every activation including `arch:*` and requires
    prior history, so a first-ever log stays a baseline.
  - Rep records are bucketed by `(load, loadMode)` — the shape
    `bestRecordBefore` already stored. `bestRecordForSession` exposes every
    bucket (`reps: []`), `recordCandidates` flattens them, and the recap, finish
    review, exercise drilldown and cockpit detection iterate all of them, so a
    60×20 record is not hidden by 80×15 in the same session. The recap still
    shows ONE Rep PR badge (the heaviest earned bucket) and the delta/previous
    best come from the matched bucket, never `0`.
  - The cockpit detects every shape at tick, quick-log and completed-row edits
    (`change`/blur, not per keystroke), persists `prKind`, and synchronises both
    ways: a corrected-down set or an unticked one loses its class, badge and
    stored stamp. The baseline toast fires only on the unticked→ticked
    transition. Untick resolves the week and day as one pair, so it withdraws the
    stamp the tick wrote even in a one-off session. The recap compares each kind
    with the all-time prior best derived from its ONE history scan (shared with
    "Last time"); the share card stays e1RM-only. Holds and carries show their
    time/distance instead of `0 kg × 0`, and the badge sits left of the ✓ at
    320/390/412 (measured in the set-row browser check). That check also pins
    the 54px VALUE track's content box: Linux Chromium exposed the global 12px
    inline input padding as a zero-width content box, so `.input-set-value-node`
    now pads 4px and the set-row number spinners are hidden.
  - PR COUNT POPULATION — Home and Progress agree on **e1RM PR lifts**. Home's
    session/day recap counts `prKind: 'e1rm'` (a legacy stamp with no `prKind`
    was always an e1RM and still counts), and Progress counts the same e1RM lifts
    through `calendarStrengthSummary`. Hold/carry/rep records keep their recap
    badges but are not counted; the labels say `e1RM PR lifts` / `e1RM PRs` so
    the population is explicit. The Week in Review uses the same e1RM count and
    label. A saved edit re-derives the day's stamps against the baseline
    excluding that week/day, refuses an UNDATED day rather than comparing it with
    itself, and rebuilds `exerciseStats`.
  - `PR_KIND_LABELS` moved to the leaf `js/strength/pr-labels.js`, so the set-row
    template no longer pulls exercise history and the catalogue. The dead
    `priorBestMax` in `js/analytics.js` was removed; the live baseline is
    `computeStrengthAnalytics().liftProgression[lift].priorBestMax`.
  - Validation: 2,247 node tests, typecheck, smoke, precache, finish-review,
    edit-saved, set-row, workout-history, touch-target and all 45 browser checks.
    The recap's Hold PR + Carry PR was inspected in a local 390×844 screenshot
    under the untracked `hevy-audit/shots/pr-types.png` — an inspection artifact,
    not a committed asset or product dependency.
  - The superset browser check's fixture is now clock-pinned. Its programme week
    is anchored at `weekStartedAt: '2026-11-16'`; with an unpinned clock the
    week-old programme offered "Time to Advance?", whose sheet covered the app
    and made the nav inert on 2026-11-23. Reproduced on `origin/main`; pinning a
    time inside that anchored week makes the check assert the circuit, not the
    date.
  - Next: Android device checklist and the remaining capability-backlog rows.

- **2026-11-23 — Settings consolidation: one Logging card, honest search, no dead toggles.**
  - `js/settings/nav.js` now owns the five fixed destinations, the card-label
    map and search matching; an unknown card label falls back to Training rather
    than disappearing. `tests/settings_nav.test.js` parses `index.html`, so a new
    top-level card cannot ship without a group or an unknown tab.
  - Logging graduated from a buried sub-block to its own card (rest
    tiers/presets/alert, progression step, previous values, warm-up, plate
    hints). Training order is Training → Logging → Program Week → Equipment →
    Modules; every existing control id is unchanged.
  - Search is honest: it matches visible text, `aria-label`, `title` and option
    text; resets the panel scroll; announces no-results with `role="status"`;
    ignores cards hidden by a module switch; and clears on open/close. The
    filters are buttons with `aria-pressed` in a `role="group"` — the old
    `role="tab"` claimed tabpanels that never existed.
  - `.settings-switch` gained a 44px hit area around the unchanged 42×24 track,
    every switch input has an accessible name, and `.settings-body` now pads
    with `--safe-bottom` after its env() fallback.
  - One owner for defaults: `DEFAULT_REST_TIERS` replaced four hardcoded copies;
    `restPresetFor` derives the active preset from stored tiers (custom values
    show none); the duplicate Settings `saveThresholdPace` is gone — the field
    uses the analytics implementation, which parses `mm:ss` strictly (60–3600 s)
    and rejects empty, `4.30`, `0` or out-of-range input without overwriting the
    stored baseline. The toast distinguishes "saved" from "Enter pace as mm:ss".
  - Fasting stage nudges are a persisted toggle under Notifications → Fasting
    (default on), and the delivery path refuses to fire while the Fasting module
    is hidden or the toggle is off. The write-less `settings.fastingEnabled`
    read was deleted: module visibility plus real session history is the honest
    signal.
  - `tests/settings_wiring.test.js` ratchets the STATIC settings
    input/select/textarea ids to an app/settings handler (not buttons or
    JS-rendered controls), matching exact quoted ids rather than substrings. The
    four attribute-wired Health Connect toggles are the documented exceptions,
    each asserted to carry `data-hc-field`; the cap is six and the list may only
    shrink.
  - Every `.settings-switch` input has an accessible name, `.hc-data-toggle` is
    a 44px row with centred content, and the Settings body's bottom padding is
    asserted statically and in the browser at 40px + the published inset.
  - Validation: 2,267 node tests, typecheck, smoke, precache, settings-nav,
    module-toggles, equipment profiles, core ergonomics at 320/360/390/412 and
    200% text, safe area, touch target, and all 45 browser checks. The 390×844
    Training/Logging screenshots under the untracked
    `hevy-audit/shots/settings-logging*.png` (or the local capture command) are
    inspection artifacts, not committed assets.
  - Next: keep-awake and an explicit live-PR switch are the only S1 parity
    toggles still missing; add them only if real use asks. Otherwise continue
    the capability backlog (Phase 4 plans/routines).


- **2026-11-22 — Half-step effort ratings: review fixes.**
  - Per-set effort is now RIR 0–4 in half steps (0 … 4+, with 4+ stored as 4)
    beside Failure in a 5×2 grid. `js/workout/effort.js` is the one reader:
    `normalizeEffortRir` rejects blanks, arrays and out-of-range values,
    `effortForSet` turns `rir` or a legacy `rpe` into both numbers, and a failed
    set with no rating counts as RPE 10 without claiming to be rated.
  - The load-memo signature now hashes `failure` as well as `rpe`/`rir`, so
    toggling Failure on a completed unrated set invalidates the cache and ATL/CTL
    refresh immediately instead of waiting for an unrelated save.
  - Session RPE inputs accept half steps with `step="0.5"`/`inputmode="decimal"`;
    Dashboard Stress Balance keeps half-step session/run RPE, and the engine
    fatigue fallback and weekly performance average read RIR-only imports
    instead of ignoring them. The previous-workout panel and sheet share
    `effortForSet`.
  - The effort grid keeps 44px cells at 320/390/412; at 280px the cells hold
    their 44px minimum (the sheet can scroll horizontally below that) instead of
    shrinking below the touch target.
  - Validation: 2,201 node tests, typecheck, smoke, precache, set-row at
    320/dark + 390/light + 412/dark (including legacy `{rpe:8}` active state and
    `aria-pressed`), touch-target and all 45 browser checks.
  - Next: Android device checklist and the remaining capability-backlog rows.

- **2026-11-22 — Plate calculator review fixes.**
  - **Use this weight refuses what the sheet calls unbuildable.** 101 kg now
    disables it with `1 kg short — closest 100 kg`, so the one total it cannot
    load is never written; 100 kg stays enabled and persists.
  - The solver is an exact bounded search over the active pairs, not greedy:
    `[25, 20]` with two pairs of each builds 100 as 2×20 a side and 150 as
    25 + 20 + 20. Greedy is only the display fallback. The inline `plateHint`
    shares the solver and the bar/plates/counts fallback.
  - `nearestBuildableTotal` now searches BOTH directions from real reachable
    sums (`bar + 2 × per-side load`), never from a rounded leftover and never
    below the bar: 21.5 → 22.5, 48 lb → 50, ties go down.
  - `limited` is set only when exhausted/zero pair counts are what force the
    gap; the read-only kit names owned pairs including `×0`. The target ceiling
    is unit-aware (1500 kg / 3307 lb), and the shortfall/warning ink darkens to
    `#b45309` in light theme (measured 4.54:1 on the light card).
  - The target input describes only the headline result; the nested-modal
    parent `aria-hidden` residual risk is documented in the sheet module.
  - Validation: 2,180 node tests, typecheck, smoke, precache, set-row at
    320/dark + 390/light + 412/dark (including the 101 write gate and measured
    light-theme contrast), touch-target, modal accessibility, equipment
    profiles and all 45 browser checks (197.4 s, clean run).

- **2026-11-22 — Plate calculator sheet.**
  - The per-set sheet gains one full-width **Plate calculator**. It opens with
    the row's typed weight or ghost target and reads the ACTIVE equipment
    profile, so it can never show a plate the athlete does not own. The result
    leads with the per-side load, then per-side chips, the pairs off the rack,
    the total shortfall and the nearest buildable total.
  - Unreachable and impossible targets are explained instead of rounded away:
    101 kg on a standard rack reads `25 + 15 · 1 kg short` and names 100 kg; a
    rack limited to one 25 reports its 40 kg total shortfall; below the bar
    shows the delta to the empty bar.
  - **Use this weight** is the only write, and only on a barbell, weighted,
    unfinished set with a target at or above the bar. It types through the
    row's existing input/change/blur path (never state directly) and closes the
    calculator and set sheet; every other set disables it with the reason.
  - Pure additions: `plateShortfallTotal`, `nearestBuildableTotal` and
    `platePairs` in `workout/plates.js`, plus `workout/plate-sheet-model.js`.
    The calculator stacks above the set sheet, returns there on Escape, and is
    reachable only from the set sheet (no sixth row column, inline plate line
    unchanged).
  - Validation: 2,175 node tests (26 plate math/model), typecheck, smoke,
    precache, set-row at 320/dark + 412/dark with real-profile plate
    assertions, touch-target (set sheet and plate sheet now measured), modal
    accessibility, equipment profiles, and all 45 browser checks (245.7 s, one
    timeout retry).

- **2026-11-22 — Note scopes close the review gaps (`ed459ee`, `78526dc`, `7b3c353`).**
  - The workout note (`week.notes[day]`) now reaches the finish recap and
    History detail as text. It is strength-only: a run detail on a mixed date
    cannot borrow it (`activityKind !== 'run'`), and run notes stay on
    `runs[].notes`.
  - Exercise notes and private reference links live in
    `settings.exercisePrefs` keyed by canonical exercise id. Links pass
    `safeExternalHttpUrl` (http/https only), are built as real anchors with
    `noopener noreferrer`, and are never fetched. The cockpit, builder row and
    Train/plan previews show the note; only the cockpit/builder open settings.
  - Routine notes (`routine.note`, ≤500) are read by reference through
    `week.sourceRoutineId`, so edits update the live banner and deletion removes
    it. Import clones prefs on a null prototype and repairs invalid links/notes
    instead of dropping the routine.
  - The CSV `Notes` column remains the workout note only; routine notes,
    exercise notes and reference links are private scopes and never exported.
  - Light theme now darkens the cyan link and violet note labels to ≥4.5:1;
    the builder gained Exercise settings, and the multiline note dialog has a
    character counter, `aria-describedby` and Enter/Cmd+Enter semantics.
  - Validation: 2,161 node tests (including a jsdom prompt test), typecheck,
    smoke, routines, set-row at 390/light + 412/dark with measured contrast,
    touch-target, core-ergonomics and all 45 browser checks.

- **2026-11-22 — Supersets become circuits (`84aa2d0`, `4e4e723`).**
  - **The old path was pair-only and lost work.** `pairAsSuperset` always minted
    a new letter, so adding a third exercise re-lettered the original pair and
    stranded the previous partner under a dead id; members rendered in
    object-key order, colours stopped at F, the 27th circuit became `[`, and
    rest fired after every member instead of after the group. Rest also asked
    only the ticked member, so a Bench/Curl pair rested 180 s or 90 s depending
    on tick order.
  - `js/workout/superset.js` is the pure group model (no DOM, no
    `../workout.js` import): same-day lifts sharing a non-empty `groupId`,
    `membersInOrder`, derived `roundState`, join/remove/unlink and the group
    rest decision. Adding a third JOINS the existing letter; a cross-group merge
    is refused with an explanation rather than re-lettering either side.
    Members render in `liftOrder`; the in-place panel adds, removes one member
    (clearing a lone surviving tag) and unlinks all, with 44px controls.
  - **One rest per group.** `shouldRestAfterSet` counts only working, non-drop
    rows and rests only after every other member has done
    `min(done_ticked, its available rows)`, so an uneven circuit rests once the
    shorter member catches up. Warm-up ticks keep the warm-up tier; drop ticks
    never rest, complete a round or change the denominator. Both the manual tick
    and one-tap quick log gate through it.
  - `js/workout/rest-duration.js` owns the pure precedence (per-set > warm-up
    tier > AMRAP > plan > override > tier + RPE), extracted from the timer.
    `groupRestDuration` resolves every member through that same precedence and
    takes the longest, so a Bench/Curl pair rests 180 s in both tick orders; a
    per-set rest on the ticked row still wins outright, including `0`.
  - **Stable identity.** A–F keep their historic colours and the palette
    continues beyond F; ids run A…Z then AA…ZZ, so the 27th group is no longer
    `[` and invalid legacy tags render as `SS+`. The header reads
    `SS A · 3 exercises · rest after the last`, each member's SS button carries
    the count, and connectors use `2 of 3` ordinals. Completion adds a wider
    border and badge tick, never a text dim that breaks AA contrast.
  - **Routine/copy persistence.** `prescriptions[day][lift].groupId` survives
    save-as-routine and routine start; `createOneOffStrengthSession` carries
    only `{groupId}` from live source lifts, and both paths prune a
    single-member tag. Import drops a malformed optional `groupId` rather than
    the whole routine. Deleting a partner's last set prunes the survivor's tag;
    the Undo snapshot carries `liftMeta`, so both tags return. No schema
    migration: values live in existing `liftMeta`/`prescriptions` fields.
  - `tests/superset_circuit.test.js` (22) plus 2 logging contracts cover
    join-not-split, cross-group refusal, remove-one, stable colours, AA ids,
    uneven/warm-up/drop rounds, both rest orders, routine restore and
    Copy/Repeat. `scripts/superset-browser-check.mjs` drives the real cockpit at
    390px (pair → add third → liftOrder → no rest after A1/B1 → rest after C1 →
    remove one → unlink all) and asserts the same 180 s duration in both tick
    orders; the rest-timer check covers drop suppression and touch-target
    measures the SS panel.
  - Validation: 2,128 node tests, typecheck, smoke, precache and workflow gates,
    and 45/45 real-Chromium checks. Screenshot:
    `node scripts/superset-browser-check.mjs --screenshot=shots/superset-circuit.png`.
  - Next: exercise-level circuit behaviour after a mid-session swap and a
    second-pass UI review of the panel on a long day.

- **2026-11-22 — Routines: save, start and organise reusable workouts (six
  commits).**
  - `8652ec7` **save** — History's action menu saves a finished strength session
    as a routine: exercises in order, completed working sets, heaviest working
    load, rep target, set shape and rest. Completion flags, PR badges, warm-ups,
    role stamps, effort, notes and gym stats are deliberately dropped. Routines
    live in root `state.routines` / `state.libraryFolders` (schema v14) and are
    never programmes: they do not enter `customPrograms`, resolve through
    `getProgramById`, render as `.prog-card` or write a week/activation field.
  - `a9ae2e9` **load identity + import validation** — a bodyweight or assisted
    set keeps no derived weight (`bw`/`band`/`loadMode` survive), a banded set
    keeps the band as its load, and a legacy dumbbell set records its pair basis
    so the pair is not re-read as one bell. Export/import validates, bounds and
    repairs routines and folders; the import preview counts them.
  - `f1e9505` **list and start** — Plans → My Plans leads with routines; Start
    copies `routineSourceWeek` into a one-off `session:` week without touching
    `activeProgramId`, `currentWeek` or the logged program week. Rename and
    Delete (+ Undo) live in the `•••` menu.
  - `ee0b5be` **one-tap start** — the one-off is stamped `in_progress`, the
    session clock is bound and running, and the cockpit opens in active mode
    through `beginActiveWorkoutSession`; there is no second start path.
  - `b99875e` **folders** — ordered folder sections plus an Unfiled bucket with
    one-way membership on `routine.folderId`; create, rename, delete, Move
    up/down and Move to folder, with Undo that restores the folder and every
    member's membership.
  - `2f1f0bc` **review fixes** — display-order normalisation, a 60-lift /
    500-routine bound that import can keep, required prescriptions per listed
    lift, rep-target/anchor pairing, and a Start guard that refuses while another
    workout is open and offers Resume instead.
  - Activation isolation holds throughout: no routine action calls
    `startProgramActivation` or `reseedActiveProgramIntoWeek`, and logged program
    weeks stay byte-identical after saving, listing, starting and filing.
  - Validation: 2,104 node tests, typecheck, smoke, precache and workflow gates,
    and 44/44 real-Chromium checks. Screenshots come from
    `scripts/routines-browser-check.mjs --screenshots=<dir>`: `routine-card.png`,
    `routine-start-active.png`, `routine-folders.png`.
  - Next: routine-library categories and filters (Phase 4, item 4).

- **2026-11-22 — Folder order, bounds and the active-session guard.**
  - Folder order is now display order everywhere: `normaliseFolderOrder` sorts by
    `sortOrder` then name before renumbering, `deleteFolder` snapshots the
    display index, and `restoreFolder` inserts into the display list at that
    index and renumbers positionally. Undo restores the exact section order (the
    browser check asserts the DOM order, not just the count).
  - A new folder normalises an imported `10,20` library first, so it appends last
    with the next dense number. The builder clamps to 60 lifts and the save path
    refuses a 501st routine, so the app cannot write a record its own import
    drops; the rep target now pairs with its anchor set (`tr` then `r`, then any
    `tr`, then any `r`); imported routines must have a prescription for every
    listed lift and at least one lift overall; the move sheet files an unknown
    `folderId` under Unfiled with the same count/current marker as the library.
  - Start now refuses while another workout is open and offers Resume instead of
    replacing the clock or orphaning the one-off. The unused `routine.sortOrder`
    field is dropped (folder membership is the only grouping this slice needs).
  - Validation: three-folder reorder/delete/Undo tests, the lift/library bounds
    round-trip, rep-precedence and import-repair tests, and a 98-assertion browser
    check covering two routines, folder Undo order, orphaned membership, the
    active-session guard and the unchanged program weeks.

- **2026-11-22 — Routine folders.**
  - My Plans groups routines into folders ordered by `sortOrder`, then an
    **Unfiled** bucket for routines with no folder; empty folders stay visible
    with a quiet "No routines yet" so they can be filled. With no folders the
    flat Routines list is unchanged.
  - A folder is `{ id, name, sortOrder, createdAt }` and membership is ONE-WAY on
    `routine.folderId` — a folder never stores a member list. Create, rename,
    delete, Move up/down and the bottom-sheet Move to folder (folders + Unfiled)
    reuse the existing app action pattern and never touch `state.weeks`,
    `activeProgramId` or `currentWeek`.
  - Deleting a folder moves its routines to Unfiled and never deletes one; Undo
    restores the folder at its position AND every member's `folderId`.
  - Validation: store-helper tests (create/rename/delete/restore/move/reorder,
    phantom folder refused), the routines browser check (create → move → reload →
    reorder → delete → Undo at 390×844), plus typecheck, smoke, precache and the
    Plans / touch-target / ergonomics gates.

- **2026-11-22 — Routine Start is a real start.**
  - Plans → My Plans → Start now opens the cockpit already in session: the
    one-off is stamped `in_progress`, the session clock is bound and running, the
    sticky active header replaces the big Start CTA, and the first exercise is
    scrolled into view. It reuses the cockpit Start button's own sequence
    (`beginActiveWorkoutSession`) — there is no second start path.
  - `renderWorkout` treated a timer as running only once a whole second had
    elapsed, so the first render after Start (at 0s) put the Start CTA straight
    back. A bound timer is now a running session.
  - Validation: the routines browser check asserts no Start CTA, the active clock
    bar, an in-progress one-off, a clock bound to that session's key, and a set
    ticked immediately after Start.

- **2026-11-22 — Routines slice 2: list and start them from Plans.**
  - My Plans now leads with a **Routines** section (Your plans follows). Each
    `routine-card` shows the name and `N exercises · M working sets`, plus
    `~N min` only when every prescription's rest is known — never an invented
    estimate. Start is a 44px target; the quiet `•••` menu renames or deletes,
    and the My Plans badge counts routines alongside plans.
  - Start copies `routineSourceWeek` into an ordinary one-off `session:` week and
    opens the cockpit with the routine's exercises, loads and rep targets. It
    never activates or reseeds a program: `activeProgramId`, `currentWeek` and
    the logged program week stay byte-identical.
  - Delete asks once, then offers Undo that restores the record at its position;
    rename updates the routine name, its day title and `updatedAt` without
    rewriting the saved prescriptions. A routine never renders as `.prog-card`
    and never enters `customPrograms`.
  - Empty My Plans keeps "Nothing here yet" and now names saving a routine from
    History; the Routines section itself is hidden when there are none.
  - Validation: 2,099 node tests (routine summary), typecheck, smoke, the routines
    browser check (save → list → start → rename → delete/Undo at 390×844) and the
    plans-json / plans-active-banner / touch-target / core-ergonomics checks.

- **2026-11-22 — Routines slice 1: save a workout as a routine.**
  - A finished strength session can now be saved as a reusable routine from
    History's action menu. It keeps the session's exercises in order, the count
    of completed working sets, the heaviest working load, the rep target, the
    shape (reps / hold / carry) and the rest — and deliberately drops completion
    flags, PR badges, warm-ups, role stamps, effort, notes and gym stats.
  - Routines live in new root `routines`/`libraryFolders` arrays (schema v14)
    and are not programs: they never enter `customPrograms`, never resolve
    through `getProgramById`, and write no week slot, so saving one cannot touch
    logged training or the active program. `routineSourceWeek` turns a routine
    back into the copy shape `createOneOffStrengthSession` already consumes.
  - The action suggests the program day's name, saves immediately and offers
    Undo. There is no Plans routine surface yet.
  - Validation: 11 routine-model tests (exercise order, working-set count,
    tr→r fallback, rest precedence, shape round-trip, exclusions, zero-set
    refusal, one-off copy, store repair, full export/import round-trip), a v14
    migration test, the full node suite, typecheck, smoke, precache and workflow
    gates.
  - Review follow-up: load identity now survives the round trip (bodyweight and
    assisted sets store no derived weight and keep their `bw`/`band` flag; a
    banded set keeps the band as its load), a legacy dumbbell set keeps its pair
    basis (Both), the copy source returns its day with the week, records carry
    `kind:'routine'`, and imported routines/folders are validated, bounded and
    counted in the import preview. A real-browser check covers the History
    action, persistence, Undo and run-detail isolation.
  - Next: a routine list and "Start routine", then folders.

- **2026-11-22 — Plans hierarchy: active plan first, one search, real card art.**
  - One session, four commits: the search-heading security fix, the active-plan
    hierarchy, the quiet utility/tab chrome, and the three-up recommendation
    row. Plans now reads top to bottom as active plan → plan utilities →
    Discover | My Plans → search → content.
  - **Security:** the results heading is pure `searchResultsHeading(query,
    count)` in `js/programs/search.js`, which entity-escapes the query once and
    normalises the count. Typing `<img src=x onerror="alert(1)">` into
    `#progSearchInput` renders as text (`&lt;img`) instead of executing, while
    `3 results for "bench"` still reads naturally; a hostile-query test locks
    both.
  - The running plan's Start/Resume is the only primary action, and its badge
    reads `ACTIVE PLAN` (was `NOW TRAINING`; copy only — no state, attribute or
    action changed). Beneath the card sits one quiet 44px utility row:
    `+ New plan`, `Import plan (.json)` and — only while a plan is actually
    running — `Manage plan`.
  - Manage only VIEWS the active plan: it dispatches `library:view-active` and
    never activates, switches or restarts anything. Activation remains the
    plan's own confirmed action and the banner's Continue is untouched.
  - One search: the field is visible on both tabs with placeholder/accessible
    name "Search plans", a query is checked before the tab, and its order is
    tabs above search, so the whole order is Discover | My Plans → search →
    content. My Plans no longer hides search or loses catalogue search.
  - The utility row is inline text — no border, fill or shadow, 44px targets,
    2px side padding, muted `.74rem`/700; only Manage carries accent text, so
    New plan is no longer a competing filled primary. The library tabs are a
    text bar: transparent, no segmented card, 22px gap, a 2px cyan underline on
    the active tab, `--text-primary` against muted and a quiet grey count pill.
  - Vertical stack: utility margin 4px; tabs 44px plus a 1px subtle rule with
    4px below; search margin 8px; the recommendation section's outer gaps
    collapse (header 0, basis 0, 2px before All programs) because its heading,
    44px basis summary and cards carry their own internal padding. All programs
    moved 711px → 639px at 390×844 against the 640px target; cards, art and the
    44px controls are untouched. The three-up row below then took it to 605px.
  - "Recommended For You" is one 3-up tile grid (request 3) instead of a
    horizontal rail, so all three cards sit fully inside 390px at rest —
    16–130 / 138–252 / 260–374, with no clipped third card. New `tile` size in
    `program-card.js` (and its DOM mirror): accent-tinted gradient from
    `accentColor`/`coverGradient[1]`, 1:1 cover, 44px glyph bottom-left, 44px
    bookmark top-right, name + reason only. `small` and `large` are untouched,
    so detail Similar programs keeps its rail card.
  - Cover glyphs stop treating every athletic category as the flame:
    hyrox→trophy, functional→activity, tactical→gauge, conditioning→flame,
    triathlon→activity; hybrid keeps bolt. Search's popularity tiebreaker now
    reads `Number(program.popularity) || 0`, so a custom/imported plan without
    that catalogue field cannot score NaN and disappear from results.
  - 390×844 audit (same seed/clock as the quiet-row shot): All programs is
    605px, inside the 620px target and down from 639px; the recommendation
    check's own fixture measures 598px. Screenshots `shots/plans-after-quiet.png`
    and `shots/plans-after-art.png`.
  - Validation: 2,081 node tests (hostile-query heading, tile glyph/markup and
    no-popularity search probes added), typecheck, smoke, precache/workflow, and
    the Plans active-banner, Plans JSON, plan-recommendations,
    program-detail-viewport, core-ergonomics and touch-target browser checks.
  - Next: Progress domain detail hierarchy. The recommendation reasons are
    still identical for athletes who share a goal ("Matches your strength goal"
    three times) and should name level or equipment next.

- **2026-11-22 — Home hierarchy: date headline, week chip, one Start; compact
  rail; one-line bodyweight; insight inside Today.**
  - Home's `h1` is the real calendar day ("Mon 3 Aug"), not the program week, so
    a cold boot can never flash "Week 1" as the screen's name. The week moved to
    the compact chip beneath it: "Week 1 of 4 · Working Sets".
  - The chip only claims a range when the active plan has a `totalWeeks` and the
    current week is inside it — a legacy or unknown plan renders "Week N"
    instead of inventing "of 4". With no active program the phase is omitted
    rather than falling back to the resolver's "Training" placeholder.
  - Removed the duplicate Home "Workout" quick action. Start on the Today
    decision is the only strength start; the secondary row keeps Weight, Run and
    History, and the Today card's meta no longer repeats the week a third time.
  - Header CSS: the meta column gets `min-width: 0`, the headline uses
    `clamp(1.15rem, 5.2vw, 1.5rem)` with `overflow-wrap: anywhere`, and the
    phase label is a compact single-line pill (bordered, 999px radius,
    ellipsis). No brand-token changes; the palette and type scale are untouched.
  - Week rail: every cell is a 48px target (was 66px) with tighter padding,
    gaps and type. Done, today, planned, missed and rest all keep their own
    label, dot and colour — the states are compressed, not removed.
  - Bodyweight: one 44px row (measured 64px card) with the latest value, a
    one-line meta and a 28px 30-day spark. The whole row opens the prefilled
    weigh-in sheet, so the card no longer carries a separate chart button and a
    separate Log button.
  - Coach insight moved from a standalone card below the week surface into
    Today's own surface, rendered after the Today mount so it always describes
    the settled day. It hides on a past-week recap or a picked day, and
    Customize still controls it as `data-home-card="insight"`.
  - Validation: 2,074 node tests, typecheck, smoke, precache/workflow, 43/43
    real-browser checks, and the 2,240-control touch-target check. Two browser
    contracts were adjusted to the new intent: the bodyweight check asserts one
    ≤100px row with a single opener and a 24–32px spark rather than the old
    chart/Log split, and the Home Today check asserts the coach line sits inside
    `#homeWeekStrip` after `#homeTodayCard`, is at least 44px tall, and is
    hidden on a past week or picked day.
  - Next: Progress domain detail hierarchy.

- **2026-11-22 — Progress hub: calendar-week control and honest empty states.**
  - The hub now shows the shared calendar-week navigator and rebuilds the hero,
    all four domain cards and the 12-week strip for the selected Monday–Sunday
    week. It still never reads `state.currentWeek`.
  - Dates are human ("This week", "Previous week", "2 weeks ago"; "23–29 Nov"),
    never ISO keys. The weekday navigator uses the same day-first format.
  - The 12-week strip encodes **sessions** (its label) instead of volume, so a
    running-only week is no longer drawn as an empty dash. It names the oldest
    and selected week and carries a range tooltip per bar.
  - Empty domain headlines say "No sets", "No runs" and "No signal" instead of a
    lone em dash; a brand-new profile leads with one honest empty state and a
    Start action rather than four dashes.
  - The Running card now anchors on the selected week's Sunday (the live week
    keeps today, so its comparison stays elapsed-matched). A historical week is
    never scored against the active programme's plan: it reports the sessions
    that were logged instead of inventing "0 of 6 planned" for an old
    programme. Review and Strength follow the same navigator, and the metric
    detail screens use human dates instead of raw ISO keys.
  - Accessibility: the light-mode empty-state CTA measures 5.46:1 (was 1.49:1),
    and "Return to this week" keeps its 28px pill with a 44px hit area.
  - Validation: 2,045 node tests, typecheck, smoke, precache/workflow, the
    320/390/412 px Progress hub contract (including two step-backs and the
    Running-card value), the Strength Volume contract and the 2,242-control
    touch-target check.
  - Next: Progress domain detail hierarchy, then the Home hierarchy (demote the
    program week, one Start, collapse bodyweight).

- **2026-11-22 — Logger overhaul, Phase A: one line per set.**
  - The strength row is now the five-column contract — SET | PREVIOUS | WEIGHT
    | VALUE | ✓. The wide `Log S1` button is gone (it overflowed its 28px track
    and squeezed the weight/reps fields), so the tick is the only completion
    action and the set number is a quiet 44px sheet opener.
  - PREVIOUS is a real column showing the same-index set from last time
    (`60×8`), or an em dash when there is no honest prior. Comparison glyphs
    come from one `compareWithPrevious` helper shared by the template and the
    in-place refresh after a tick, so `↑` appears without a full re-render.
  - The inline `⋯` panel (eight equally-loud pills) moved to a managed per-set
    bottom sheet: set type, value shape, load, weight meaning, rest, effort,
    note and remove. It opens from the set number or the PREVIOUS column and
    closes cleanly (the sheet's `.active` class is cleared on close — leaving it
    made the modal stack re-open the sheet on the next mutation).
  - The append row is one filled `+ Add set` plus quiet warm-up / drop / swap
    links. The value column says REPS, TIME, DISTANCE or VALUE so a plank card
    never claims reps.
  - Fixed a stale CSS override that silently restated the old column template
    and squeezed the reps field to 44px, and the row's rest label now updates
    from `set-mutations` instead of a button that no longer exists.
  - Validation: 2,031 node tests, typecheck, smoke, and the set-row,
    rest-timer and core-ergonomics browser checks (the last now selects Dips on
    Thursday — Pull-Ups live on Tuesday, so the old assertion depended on a
    "first card with a load choice" shortcut).
  - Next: Phase B, a compact sticky session header (stats + clock + day rail in
    one band), then the floating rest pill with −15/+15/pause/skip.

- **2026-11-22 — Roadmap restructured into a gated capability backlog.**
  - This file now carries the active plan, the rules and the last ten entries.
    Everything older moved verbatim to `docs/ROADMAP_ARCHIVE.md`, which is
    explicitly historical and closed.
  - Added the 36-feature non-social matrix (12 progress, 14 logging, 10
    settings/extra) with an owner, target behaviour, verified status and phase
    per row, plus Phases 0–7 with data rules, reuse notes and acceptance.
  - Framing resolved: coherence is the gate, capability is the work. Each phase
    must pass §10 before the next starts, so the backlog cannot turn the app
    back into a feature list.
  - Deferred with reasons: social graph, Coach, Strength Level percentiles (no
    licensed dataset), Pro gating, cloud sync, iOS, public release.
  - Next: Phase 0 — verify every matrix row against code, freeze the shared
    vocabulary, and name one owner per metric.

- **2026-11-21 — Share any workout.**
  - A session can be shared as an image from the finished recap and from
    History's detail menu, not only when a PR happens. The card is built from
    the same `buildSessionRecap` model both surfaces render, so it cannot claim
    a volume, set count, distance or PR the app does not show.
  - Strength cards carry volume, working sets, time and the top three lifts
    (with holds shown as time and carries as metres); run cards carry distance
    and pace in the athlete's unit; mixed days name both.
  - The navigator.share → download fallback now lives in one helper
    (`shareImageCanvas`), and run display formatting moved into
    `js/workout/run-units.js` so the recap and the card cannot drift.
  - Validation: 6 summary/caption tests, 4 formatter tests, and the History
    browser check stubs `navigator.share` to prove a real PNG with the session
    title and caption is handed to the OS.

- **2026-11-21 — Body measurements.**
  - The bodyweight view now carries a Measurements card: waist, chest, hips,
    arm, thigh and neck, stored canonically in centimetres with one record per
    date and any site optional. It shows each site's latest reading, the change
    since that site was last measured, and the last four dates.
  - A cm/in toggle changes the reading only — stored values are never rewritten.
    `settings.measurementUnit` is seeded from the athlete's kg/lb choice by
    v12→v13, and the raw centimetres export as their own CSV.
  - The sheet prefills an existing date exactly; a different date starts blank
    with the last reading as a placeholder, because copying today's numbers to
    yesterday would record a measurement that was never taken.
  - Validation: 10 new measurement/CSV tests, a v13 migration test, and the
    bodyweight browser check now logs, edits, unit-toggles and deletes
    measurements in the real app.
  - The CSV export now round-trips: `import-measurements-csv.js` reads the same
    shape (cm or inch columns), merges same-date rows, skips implausible
    readings and never overwrites an existing date. Settings → Data auto-detects
    it beside the bodyweight reader.
  - Next: progress photos, which need a storage decision.

- **2026-11-21 — Adaptive warm-up ramp.**
  - The auto ramp now covers dumbbells, which the settings copy has promised all
    along: there is no bar to subtract, so each rung rounds DOWN to the heaviest
    bell in the active profile's ladder. `each`/`per-side` weights ramp per bell;
    a `total`/Both weight ramps in pair space and doubles back. An unconfigured
    ladder produces no ramp (and no `autoRamp` stamp) instead of inventing a bar.
  - `rampSetsFor` adapts the ladder to the movement: compound lifts keep
    40/60/80 (5/3/2 reps), single-joint work gets 50/75 (5/3), and bodyweight-only
    movements never ramp.
  - Validation: 6 new ramp tests (snap-down, pair space, empty ladder, rung
    selection, insert/stamp), the full node suite (2,005), typecheck, smoke and
    the live cockpit check.

- **2026-11-21 — `+ Drop` shortcut.**
  - A drop set is now one tap: the cockpit appends a `type:'D'` row seeded from the
    last filled non-warm-up set at 80% load, rounded to 2.5 kg / 5 lb, copying the
    set's shape (reps/time/distance) and its basis/load mode. Nothing is inferred at
    completion time — the athlete can edit or delete it like any other row.
  - The shortcut appears only after a working set is logged (the same
    `.has-logged-work` state that hides `+ Warmup`), sits after the prescribed rows,
    and keeps bodyweight/band/assisted loads as-is rather than discounting them.
  - Validation: 3 new row-mutation tests (kg, lb + warm-up skipping, no-source),
    the browser check at 320/390/412 px asserts visibility, 44px target, seeded
    weight lighter than the source and the `Drop set` pill, plus the full node suite.
  - Next: adaptive warm-up rounding or the Android device checklist.

- **2026-11-21 — Rest timer survives reload and backgrounding.**
  - The countdown is persisted to `localStorage` (`hybrid_restTimer_v1`) as an
    absolute end time, written only on state transitions — never on the 250 ms
    tick. A reload or a WebView killed in the background resumes the same rest
    with the time spent away already deducted.
  - A paused rest restores paused with its held remaining; adjusting ±30 s
    rewrites the snapshot. Expired rests are discarded rather than resurrected
    at 0:00, stale snapshots (>2 h) are ignored, and Reset all data clears it.
  - Validation: 7 new persistence unit tests, rest-timer browser check now
    reloads mid-rest at 320/390/412 px and proves the clock resumes, plus the
    full node suite (1,996), typecheck and smoke.
  - Next: the `+ Drop` shortcut or the Android device checklist.

- **2026-11-21 — Overhaul verification complete.**
  - All major Home/Train/History/Progress/Logger gaps identified in the audits
    are implemented across #259–#279. The Current status section records the
    shipped shape and the deliberate follow-ups.
  - Preflight passed on `main`: typecheck, precache check, workflow check,
    **1,989 node tests**, smoke, and **all 43 required browser checks**
    (374.5s, concurrency 3, two timeout retries).
  - Remaining items are explicit follow-ups, not unfinished audit work:
    readiness history components, per-muscle corridor charts, `+ Drop`, timer
    persistence, adaptive warm-up rounding, Android landscape/device checks and
    exercise-metadata batches.

- **2026-11-20 — P0 data correctness: every surface reads the real date.**
  - Week in Review totals, sessions, distance and PRs come from the calendar-week
    engine. Imported/archived `arch:*` weeks count on their stamped date; a frozen
    program week can no longer stand in for this calendar week.
  - Home's rail and Today card use `indexSlotsByDate`. Imported archived work
    today is the completed card; a frozen week cannot fake today; work in the
    active slot keeps Start/Resume (an off-plan lift there must not read as an
    imported completion). Run-only days open a recap and distance uses the
    athlete's unit.
  - Activities no longer invents a strength row from a cardio-only import's note;
    FIT strength keeps duration/HR/calories with no exercise names; provenance and
    kg/lbs/km/mi agree with the rest of the app.
  - Training load falls back to per-set RPE/RIR at read time and never writes
    derived effort; the memo signature includes set effort. Hybrid Score no longer
    scores imported-only history as 1.
  - Week in Review adherence is session-based, the same unit as the Progress hub,
    so it can no longer show "6% · 5/81" beside "4 of 4 planned".
  - Release review additionally made the score arc follow the reviewed day (a
    date-dependent test would have expired on 2026-11-22) and restored Start/
    Resume for work in the active slot; both were caught before merge.
  - Verified: 1,918 tests, typecheck, smoke, full 42-check browser suite, and a
    seeded real-UI trace with archived imports in mi/lbs.
  - Next: the data-safety "protect the bytes" PR 0, then Phase B History
    (calendar-first, delete/restore clearing `sessionStatus`/`sessionSummary`),
    then the audit's P1 list.

- **2026-11-20 — Release quality gate and PR template.**
  - Every product PR now states the gap-matrix rows it closes and a parity claim
    against the bar (a tier above openGym, on par with Hevy) for logging,
    programmes and the affected UI journey.
  - Merge requires evidence: browser checks plus a before/after interaction
    trace, tap-count comparison, empty/error/loading/offline coverage,
    320/390/412px + light/dark, 44px targets, settings-driven units, correct
    calendar/program attribution, no history rewrite and no new network surface.
  - `.github/PULL_REQUEST_TEMPLATE.md` carries the checklist. A phase that is
    functionally complete but UX-below-bar stays open with its exact gaps.
  - Baseline: 1,898 tests, typecheck, smoke, and all 42 real-browser checks pass
    on `main` `6b1abf7` (one local timeout retry).

- **2026-11-20 — Home date cells show recaps in place; no Activities detour.**
  - Clicking today always stays on Home: a ready day toggles its details, while
    completed/in-progress/rest days scroll to the Today decision or summary.
  - Clicking a completed date in the current or a previous week selects it and
    renders a day recap with duration, volume, sets, PRs, the muscle heat map
    and the stored program-day title. Back returns to the week recap or Today.
  - No date cell dispatches `app:open-activities`; the recap's explicit "Open
    full activity" is now the only route to the Activities page. Rest and
    planned dates are not links.

- **2026-11-20 — Active cockpit gets a compact, sticky header.**
  - Starting a session hides the full landing-style header, day selector,
    "Exercises" heading and vertical outline. A sticky block keeps Back, volume,
    sets, Finish, the session clock and a numbered exercise rail on screen.
  - The active card scrolls into view with a 245px offset so its first working
    set sits below the sticky block. Logging a set updates volume, set count and
    the rail in place, without a cockpit re-render.

Older entries: `docs/ROADMAP_ARCHIVE.md`.

- **2026-11-23 — Measures: adversarial audit, and the eight things green did not mean.**
  - **A duplicated date silently discarded the athlete's correction.** The readers
    keep the LAST row for a date (`normalizeWeighIns`/`normalizeMeasurements`), and a
    JSON restore can create that duplicate, but the writer touched only the FIRST —
    so a corrected weight was saved where nothing read it, and clearing every field
    left the date populated. The writer now replaces/removes every row for the date.
  - **The photo backup had no reachable restore and no reliable export.** `Export
    photos` sat on a range-scoped band that can be absent, `importPhotosZip` had **no
    caller at all**, and Settings → Data never had a photo control — so the "only
    backup path for photo bytes" could be unreachable and could never be restored.
    Both buttons now live beside the library, and the browser check exports a real
    zip, deletes a photo, and imports it back.
  - **A failed blob delete reported success.** `deletePhotoBlob` resolves false and
    never rejects, so metadata went and the bytes stayed, invisibly. `removePhoto`
    now throws and keeps BOTH; `deleteMeasureEntry` deletes bytes **before** rows so
    a throw changes nothing at all instead of half-deleting an entry.
  - **Edit entry raced the history marker**, the same class that blanked the page on
    Delete: the viewer closed (queueing `history.back()`) and then opened the sheet
    (`pushState`). It now hands the dialog over with `replaceManagedModal` — and the
    check caught the hand-off being wired to a missing import.
  - **The same tile did two different things.** The Body band's `+` opened the
    camera directly while Measures' `+` opened the entry — so one tap produced a
    photo with no context, the exact split this screen exists to close. Both now
    open the dated entry, and the band's bare file input is gone.
  - Also: `listPhotos`/import now reject a record whose id disagrees with its date
    (it could be neither viewed nor deleted, yet the confirm said "deleted"); the
    `bodyPhotos` privacy switch is honoured on Measures; "Delete measurements" in the
    sheet now says it is tape-only (it never removed the weigh-in or photo).
  - **Four tests/checks could not fail** — the audit's most useful finding. The 44px
    walk skipped any missing control; the replace step asserted `updatedAt > 0`, true
    before the action; `hasAnything` was a constant; the photo check collected a tile
    count and never asserted it. All four now assert the real value (the replace
    compares a SHA-256 of the stored bytes, since the clock is pinned).
  - Docs corrected where they described features that do not exist (a `mime` field, a
    `rollupMeta` store, photo share, quota warnings, `js/photos/store.js`).
  - `npm run verify` green (2,619 tests); all 48 browser checks green (one
    progress-hub attempt crossed the 180s kill under 3-way load and passed on the
    built-in retry — that check is 119s on its own, the suite's longest).

- **2026-11-24 — Body measurements: the read path, and the 0.1 cm edit that made it untrustworthy.**
  - **Measurements were already captured; they were hard to READ.** The Body band
    summarised four sites and Measures listed dates, but the only per-site chart
    lived inside the Bodyweight card — a different destination. Measures now leads
    with a **single-site explorer**: choose any measured site or body fat, switch
    30D / 3M / 1Y / All, and see the latest value, its change since the previous
    reading, the shared SVG trend and the exact readings table. The Body band's four
    site cells are 44px buttons that open Measures on that site.
  - **Editing at inches rewrote untouched stored centimetres.** 76.0 cm displayed as
    29.9 in, and Save converted the display value back to 75.9 cm for every site the
    athlete never touched (audit AUD-R6-1, previously deferred). `saveMeasureEntry`
    now accepts `unchangedSites` — the original canonical cm for fields whose
    prefilled display value was not edited — and the sheet passes them. A regression
    test and a browser assertion cover the round trip.
  - **Tape deltas now state their baseline.** They were "since the previous reading"
    but the band's sublabel named the selected range, so a 30D card could show a
    change measured months earlier. The card says so in one line, the body-fat line
    names the previous date, and the data table's columns are "Change since
    previous" / "Previous reading".
  - **One chart, two surfaces.** `renderSiteTrend` became a DOM wrapper around the
    pure `siteTrendHTML`, so the Bodyweight card and Measures cannot draw different
    trends. The explorer is a leaf: its range is `data-ms-range`, defaults to All,
    never rewrites the hub's `_progressRangeId`, and a range with no readings says
    so and offers Show all instead of inventing a point.
  - Also corrected the roadmap's own stale claims: Body composition was marked
    `LATER` with six sites and no body fat, and P8 photos was still `○`.
  - `npm test` green (2,640 tests), typecheck + smoke + precache green, and the
    Measures and Progress-hub browser checks pass at 390/320. Live captures:
    `docs/mockups/measures-trend-390.png` and `measures-trend-320.png`.
  - Next: the gated queue — Phase 0 truth pass then Phase 1 live-PR/keep-awake.

- **2026-11-24 — Phase 0 truth pass, then the last Phase 1 switches.**
  - **The matrix is now verified rather than assumed.** Every row was checked
    against its owning module and tests. Owners that had moved were corrected
    (P1 → the band composer, PR → `strength/records.js`, active day →
    `analytics/logged-days.js`, streak week → `analytics/pulse.js`), and every
    `◐`/`○` row now names its gap in a new Gap column. Phase 0 is DONE; no
    product code changed for it.
  - **A workout keeps the screen awake.** `js/workout/keep-awake.js` requests the
    Screen Wake Lock only while the workout tab is visible and the session is
    running. Leaving the tab, finishing, discarding, or turning the new
    `settings.keepAwake` switch off releases it; an unsupported/denied platform
    is silent. A held lock is never requested twice, and a late request after
    the tab closed is released immediately.
  - **Live PR now has an explicit preference.** `settings.livePR` (default on)
    silences the banner and haptic only: `detectSetPR` still shows the badge and
    persists `isPR`/`prKind`, so history is identical with the switch off.
  - **Phase 1 is DONE.** Volume is deliberately not a separate trophy: set
    volume is weight × reps and is already represented by the load/rep records,
    while a volume badge would reward adding sets rather than better
    performance. Detection covers e1RM, holds (duration), carries and reps.
  - Tests: `tests/keep_awake.test.js` (unsupported/off/active/idempotent) and
    the new `pr_surfaces` case (banner off, record still written); settings
    wiring is green because both switches have real handlers.
  - Next: Phase 2.

- **2026-11-24 — Phase 1 closed by decision; Phase 2 starts with one-muscle focus.**
  - **Phase 1 is DONE.** Volume is deliberately not a separate trophy: set
    volume is weight × reps and is already represented by the load/rep records,
    while a volume badge would reward adding sets rather than better
    performance. Detection covers e1RM, holds (duration), carries and reps.
  - **The Muscles band can focus one muscle.** A native 19-option select (44px,
    no chip wall) filters the chart, headline, legend and text table to that
    muscle while keeping its rank and share of credited sets in view. Grouping
    Week/Month/Year still applies; All muscles restores the six-group + Other
    stack. The focus is ephemeral and resets on hub entry, like the range.
  - `tests/muscles_view.test.js` covers the focused chart, rank context, exact
    table and unknown-key fallback. The Progress-hub browser check now selects a
    muscle, asserts the focus sticks and resets, at 320/390/412.
  - Next: P3 (calendar-month wording), P6 (distribution currency) or P10 (year
    zoom) in Phase 2.

- **2026-11-24 — Phase 2 finished: calendar month, best weekly streak, and three honest decisions.**
  - **The Training Report is now the current calendar month.** `buildCalendarMonthReport`
    compares 1–N of this month with 1–N of the prior month (full prior month when
    this month is complete), so a partial month is never measured against a full
    one. The toolbar reads “This month” / “12 months”; the 28-day rolling builder
    remains exported for its own regression tests and a future trailing preset.
  - **Pulse reports the best weekly streak beside the current one.**
    `streakWeeks` now scans all trained Monday-weeks once, returning current,
    at-risk and historical best; the band only prints “best N” when it is
    genuinely higher, so a current record is not duplicated.
  - **P2, P6 and P10 closed by decision, with reasons in the matrix:**
    gym performance is answered across Pulse/Muscles/Main exercises rather than a
    duplicate screen; muscle distribution stays in credited sets because
    sessions/duration double-count a compound set across muscles; the training
    calendar stays at 12 weeks because 52 columns cannot fit a phone, with Year in
    Review owning the year. P10’s other half — best weekly streak — is implemented.
  - Tests: calendar-month partial/complete/empty cases and the best-weekly-streak
    gap case. Hub browser contract re-run after the UI changes.
  - **Phase 2 is DONE.** Next: Phase 4 — the routine library’s categories and
    filters (Phase 3 was already complete).

- **2026-11-24 — Phase 4 finished: the routine library gets categories and a filter.**
  - **Routines can be filed by context.** A fixed vocabulary — at home, travel,
    dumbbells, band, cardio/HIIT, gym, bodyweight, suspension, other — is optional
    metadata. The `•••` menu opens a 44px category sheet; the card shows a small
    category chip; an unknown imported category is stripped without dropping the
    routine.
  - **The routine list can be filtered without hiding the library.** A native
    44px select shows only categories that actually contain routines, filters the
    flat list and the folder sections, hides folders with no matches while a
    filter is active, and offers Show all routines when nothing matches. The
    filter is ephemeral and resets on tab entry.
  - **It is organisation only.** Categories and filtering never rewrite
    `state.weeks`, the active program, the program week, folders or logged
    training. The category sheet and filter are covered by the real routines
    browser check (set → chip → filter → All) plus store/import tests.
  - **Phase 4 is DONE.** Next: Phase 5 — the monthly report share card and the
    Year in Review share image.

- **2026-11-24 — Phase 5 finished: the month and year share the same evidence.**
  - **Training Report → PNG card.** The existing Share action now draws the
    sessions/volume/distance/score/fitness/adherence figures from the SAME
    `buildCalendarMonthReport`/`buildYearReport` model the screen renders, and
    attaches the report text as the caption. No figures are re-derived.
  - **Year in Review → Share year.** A trained year offers an image card built
    from `buildYearInReview` totals, best month and PR count, with the same
    seasonal boundaries and honest partial-year range.
  - **Both use one image pipeline.** `shareImageCanvas` now saves through
    `saveBinaryExport`: the old `data:` anchor was blocked by the app's CSP, so a
    Share tap silently did nothing in the installed PWA. Android uses the native
    binary bridge; the browser downloads a real PNG.
  - The browser contract now forces the Web Share fallback, downloads the
    Training Report and Year in Review PNGs, and asserts their filenames at
    320/390/412.
  - **Phase 5 is DONE.** Next: Phase 6 — platform and intelligence.

- **2026-11-24 — Phase 6 starts: a compact training context, not a connector.**
  - **Settings → Data → Export Training Context (JSON).** The file carries the
    athlete's stated goals/settings, the active plan at its current week (using
    the same `liftTarget` as the cockpit), the last eight weeks of weekly totals
    and up to 24 dated training days with exact completed sets/runs. It has a
    format and version, and is deliberately not a backup.
  - **Privacy is the shape of the file.** No name, session/exercise notes,
    links, GPS routes, photos, body tape/body fat or Health Connect records are
    read into it. The unit is labelled; a bodyweight read is included only as
    the latest weigh-in.
  - **The return path already exists.** Plans → Import plan (.json) accepts a
    plan produced externally; no OAuth, hosted service, connector or new network
    surface was added. S3/S4 are DONE.
  - Tests: goals/plan week, exact sets/runs, notes/routes/photos/health absent,
    24-session cap with an honest omission count, undated/out-of-window sessions
    excluded, filename date.
  - **Phase 6 remains ACTIVE for L14 (Android live activity), S10 (widgets) and
    S2 (adaptive trainer).**

- **2026-11-24 — Phase 6: S2 adaptive trainer landed; only native surfaces remain.**
  - **Onboarding now asks for a typical session length** (30/45/60/75+ min). The
    starter recommender uses it and the existing weekly-frequency answer, so a
    6-day 75-minute block cannot lead for a 3–4 day 30-minute athlete. The
    category filter still comes from the goal, so time cannot hand an endurance
    athlete a powerlifting plan.
  - **Adaptation stays explicit.** Working loads adjust through the cockpit's
    per-lift diagnostics; deloads and progression shapes are visible edits with
    Undo. Nothing silently rewrites the plan or logged training. S2 is DONE.
  - **Phase 6 remains ACTIVE only for L14 (Android live activity) and S10
    (widgets)** — both native, device-checklist work.
  - Tests: the recommender's frequency/session-length ranking; existing engine,
    progression, deload and Undo coverage remains green; browser suite unchanged.

- **2026-11-24 — Phase 7 starts: the Week in Review shares a real PNG card.**
  - Overview and Stats both offer **Share week**, drawn by the one share
    pipeline (`drawProgressCard` → `shareImageCanvas`) from
    `weeklyReviewShareRows`. The rows are the week's own totals; a historical
    week omits plan adherence and next-week focus, and a week with no training
    has no share action at all rather than a card full of zeros.
  - The browser check opens Review from the Progress footer, switches to
    Overview and asserts a real `openhybrid-week-YYYY-MM-DD.png` download.
  - The offline path got two guards after an unresolved-merge-marker `sw.js`
    (from branch resolution, not product code) made `navigator.serviceWorker.ready`
    hang until the per-check kill: a precache test now rejects conflict markers
    in `sw.js`, and the Running check races `.ready` against a 15s failure so a
    broken worker reports its cause instead of timing out.
  - Next Phase 7 slices: calendar share card, reduced motion/text scaling,
    export/import for routine and measurement metadata, large-library checks.

- **2026-11-24 — Roadmap v2 adopted: Settings/Profile first, strength-first.**
  - Owner priorities, the H0–H4 phase queue, Settings/Profile IA, Home,
    Progress restructure, logging/strength analytics, queued H5–H8, the Part H
    flow measures and the working rules are merged as §13–§21.
  - Part A hygiene: the stale baseline is replaced by current gaps; DONE phases
    carry gate-evidence lines (tap counts are explicitly pending); CP/EP phases
    are renamed; the feature matrix gains a Decision column and `◑ reframed`;
    CP6's native leftovers move to H8.
  - No product code changed. **H0 — verify and audit** is next.

- **2026-11-24 — H4 PG4 fix: Year in Review opens the tab that owns it.**
  - The Reports band sent the row to `weekly-review`, which forces Review's
    Overview tab; the year section lives on Stats. A new `year-review` route
    selects Stats, and the Progress-hub browser check now opens the row and
    asserts both the active tab and the visible year container.
  - PG4 stays PARTIAL: Review is still Overview|Stats, not Week|Month|Year, and
    the Reports band still duplicates the screen.

- **2026-11-24 — H1 ST3: settings search opens the row, not just the card.**
  - `firstMatchingRow` finds the exact `.settings-row`, band grid or hint that
    matched, and the Settings filter highlights it and scrolls the panel to it.
    The highlight clears with the query.
  - The settings browser check searches by an accessible name only ("light band
    weight"), asserts one marked row containing the light-band control, and
    asserts it is inside the panel viewport.
  - Still PARTIAL: registry keywords are not wired and Settings is still 2 taps
    deep, so the 2-tap acceptance is unmet.

- **2026-11-24 — H1 ST9: the JSON export says what it does not carry.**
  - The Data & Backups card now states that progress photos stay on the device
    and are not inside the JSON file, with the separate Measures → Export photos
    path named in the same hint.
  - The settings browser check asserts the exclusion and the named backup path.
  - Still PARTIAL: there is no manual-export "last backup" timestamp.

- **2026-11-24 — H2 HM7: the plan-done copy counts sessions, not set rows.**
  - The week rail said "1/5 done" while the coach line said "100% of this
    week's plan done" from completed stored set rows. The coach line now uses
    `planDone`/`planTotal` from the program's planned days, the same unit as the
    rail; the Hybrid Score keeps the set-based consistency value it needs.
  - `tests/dashboard_model.test.js` pins a one-of-two-sessions fixture where the
    set percentage is 100 but the plan line says "1 of 2 planned sessions done".
  - Still PARTIAL: readiness and weekly volume have duplicate surfaces and there
    is no duplicate-metric guard. origin/theme-system-audit
- **2026-11-24 — H2 HM3: Strength this week states every figure.**
  - The Home strength card now shows sessions and working sets together, the
    same-weekday volume delta, the top e1RM change and this week's PR count.
    Previously sets and PRs were mutually exclusive and sessions were absent.
  - Still PARTIAL: the card links to the legacy Strength screen until the
    Progress restructure (PG3/PG5) owns that evidence.

- **2026-11-24 — H2 HM1: Home's Today card previews the work, not just the title.**
  - `workout/session-preview.js` is now the one resolver shared by Train and
    Home: it reads the same `liftTarget` and dated history the cockpit uses.
  - The ready card shows up to three lifts with target and last-time numbers;
    the collapsed row carries a compact `Lift 2×8 · last 100 kg × 5` line.
  - `home-today-browser-check` covers 320/390/412 px light/dark, the compact
    and expanded preview, and keeps the one-primary-action contract.
  - Remaining H-F2: moving a planned day (HM2).

- **2026-11-24 — H0 verified: three audits, two inventories, and the P0 findings.**
  - All 47 C/D/D.2/E rows resolved to DONE/PARTIAL/MISSING with owners and
    evidence. ST1 is recorded in §14.7 and PG1's 22-entry destination map in
    §16.7; the Part H baseline table is in §19.1 with device numbers `[You]`.
  - P0 findings: S-F1 (onboarding equipment answer destroyed at boot), S-F2
    (back-dated weigh-in wins and loads stale bodyweight), S-F4 (weight-unit
    switch relabels history), L-F4 (strength analytics orphaned behind the
    legacy screen) and L-F5 (backdated strength schema/date risk). H1 starts
    with these before the registry.
  - No product code changed in H0. The audit found no untested metric
    calculation; the gaps are missing features, dead surfaces and navigation.

- **2026-11-26 — H6a: running completeness, read-only.**
  - Audited R1–R10 against the current app (R1/R4/R8/R10 verified), then added
    **R5 best efforts** (fastest 1 km, 1 mi, 5 km, 10 km from recorded splits)
    and **R6 race estimates** (Riegel, always `(est.)`, basis named, hidden
    without a measured effort of 3 km+). Walks never contribute; a run without
    splits says so instead of guessing.
  - Live GPS splits are km, FIT laps are metres — the model normalises by
    source; best efforts are lap-aligned and interpolate the final partial lap.
  - The running Overview owns the block (read-only); R2/R3/R7/R9 stay deferred
    until running resumes.
  - Tests: `best_efforts` (normalisation, windows, walk exclusion, all-time
    best, Riegel math, sparse/empty) and `best_efforts_view`; the running
    browser check asserts the real block at 360/390/412.

- **2026-11-26 — H5 slice 2: the evidence-gated deload.**
  - On `stalled` evidence (two or more engine progress checks), the Block Review
    offers **Deload week N** for the next program week: `markWeekDeload` halves
    its sets and labels it, the plan is snapshotted with `captureProgramDraft`,
    and the shared Undo bar restores it exactly.
  - Only a personal plan (`state.customPrograms`) gets the write; a shared
    catalogue plan offers “Customize to deload” and opens Plans. The repaint is
    scoped to the block so the Month tab is not lost.
  - Tests: `block_deload` (apply/undo exactness, planned deloads are never
    halved twice, invalid weeks), the model's eligibility cases, the three view
    states, a static wiring guard, and a real browser flow in
    `all-lifts-browser-check` (custom plan, two stalls, week 6 halves to 2 sets,
    Undo restores 4/Week 6).

- **2026-11-26 — ST8: text size + haptics.**
  - Look & Home gains **Text size** (Default / Large / Extra large) and
    **Haptics**. Text size is one root CSS hook (`html[data-text-size]` scaling
    the root font) applied at boot and on change; haptics gates the set/PR
    feedback without touching logging, timers or PR detection.
  - Sounds stay with the rest timers they belong to; demo size (G8) is not
    built, so the row stays PARTIAL rather than claiming otherwise.
  - Tests: `text_size` + a static wiring guard; the Settings browser check
    toggles Extra large and asserts the root font grows to 20px.

- **2026-11-26 — ST9: backup trust.**
  - Settings → Data states the **last manual backup** ("Today / Yesterday / N
    days ago") with one calm warning at 7+ days or when none exists.
  - The timestamp is root metadata (`lastBackupAt`), written only when the
    platform confirms a saved/started export — never a cancel or failure — and
    it is not a setting (no registry row). Automatic backup keeps its own
    status; photos remain device-local with the Measures zip.
  - Tests: `backup_status` plus a static wiring guard. Verify: 2,886 tests.

- **2026-11-26 — H3 HM5 + G2: Home shortcuts and the per-side split.**
  - Home's three shortcuts are **Empty workout · Weight · History**; Run moved
    to Train's Quick start, which is the surface that owns starting an activity.
    The module switches still hide the Train Run/Walk offers.
  - Unilateral rows state the per-side split as the total is typed
    (`8 → 4 per side`; an odd total shows `4.5 per side` rather than being
    rounded). The stored value, history and 1RM keep the TOTAL — display only,
    no schema change and no second truth.
  - Tests: `per_side_row` and `load_basis`; the module-toggle check drives the
    Train quick-start Run/Walk visibility instead of the old Home Run shortcut.
> Entries before the last ten are kept verbatim in `docs/ROADMAP_ARCHIVE.md`.

- **2026-11-26 — ST8: text size + haptics.**
  - Look & Home gains **Text size** (Default / Large / Extra large) and
    **Haptics**. Text size is one root CSS hook (`html[data-text-size]` scaling
    the root font) applied at boot and on change; haptics gates the set/PR
    feedback without touching logging, timers or PR detection.
  - Sounds stay with the rest timers they belong to; demo size (G8) is not
    built, so the row stays PARTIAL rather than claiming otherwise.
  - Tests: `text_size` + a static wiring guard; the Settings browser check
    toggles Extra large and asserts the root font grows to 20px.

- **2026-11-26 — ST9: backup trust.**
  - Settings → Data states the **last manual backup** ("Today / Yesterday / N
    days ago") with one calm warning at 7+ days or when none exists.
  - The timestamp is root metadata (`lastBackupAt`), written only when the
    platform confirms a saved/started export — never a cancel or failure — and
    it is not a setting (no registry row). Automatic backup keeps its own
    status; photos remain device-local with the Measures zip.
  - Tests: `backup_status` plus a static wiring guard. Verify: 2,886 tests.

- **2026-11-26 — H3 HM5 + G2: Home shortcuts and the per-side split.**
  - Home's three shortcuts are **Empty workout · Weight · History**; Run moved
    to Train's Quick start, which is the surface that owns starting an activity.
    The module switches still hide the Train Run/Walk offers.
  - Unilateral rows state the per-side split as the total is typed
    (`8 → 4 per side`; an odd total shows `4.5 per side` rather than being
    rounded). The stored value, history and 1RM keep the TOTAL — display only,
    no schema change and no second truth.
  - Tests: `per_side_row` and `load_basis`; the module-toggle check drives the
    Train quick-start Run/Walk visibility instead of the old Home Run shortcut.
> Entries before the last ten are kept verbatim in `docs/ROADMAP_ARCHIVE.md`.

- **2026-11-24 — H4 PG4 fix: Year in Review opens the tab that owns it.**
  - The Reports band sent the row to `weekly-review`, which forces Review's
    Overview tab; the year section lives on Stats. A new `year-review` route
    selects Stats, and the Progress-hub browser check now opens the row and
    asserts both the active tab and the visible year container.
  - PG4 stays PARTIAL: Review is still Overview|Stats, not Week|Month|Year, and
    the Reports band still duplicates the screen. origin/theme-system-audit

- **2026-11-24 — H4 A1: the stall evidence is no longer dead code.**
  - `buildExerciseCard` now renders `diagnostic.message` under the target, so a
    PROGRESS CHECK badge states the 3-session span, the missed target and the
    hold/recovery action instead of leaving the athlete to guess.
  - Tests pin the stalled line and the empty-message case.
  - Still PARTIAL: no analytics surface lists stalled lifts.

- **2026-11-24 — H1 ST10: destructive reset gets a second gate.**
  - Reset now asks twice, with the second dialog naming exactly what is deleted
    and that a JSON backup is the only restore path. Cancelling the second gate
    leaves the saved state untouched; the settings browser check proves it.
  - Still PARTIAL: reset and delete-all are one action with no per-domain choice.

- **2026-11-24 — H1 ST8: an explicit reduced-motion preference.**
  - Appearance now offers System / Reduce / Full. `ui/motion.js` publishes
    `data-reduced-motion` on `<html>`; the CSS hook collapses animation and
    transition durations, and System follows the OS (including live changes).
  - The settings browser check clicks Reduce, asserts the hook and the stored
    preference, then restores System.
  - Still PARTIAL: no text size, haptics, demo size or sounds group.

- **2026-11-24 — H1 P0 closed: #319 and #321 merged.**
  - Onboarding equipment now survives boot; back-dated weigh-ins no longer
    become current; the notification master switch persists.
  - The kg↔lb switch converts stored sets, bodyweight, goals, PR targets and
    prescriptions after a confirmation and a localStorage recovery copy.
  - S-F1, S-F2, S-F4 and S-F5 are Resolved. ST5/ST6/ST11 remain PARTIAL for the
    wider Profile and Units work, not these defects.

- **2026-11-25 — H4 PG2/PG3/PG7/PG9 slice 1: Progress navigation rebuilt.**
  - One registry (`js/analytics/progress-sections.js`) now declares every
    section and detail: id, label, subtitle, module gate, default order and
    visibility, route id and children. The composer, the Customize sheet, the
    band headers and `tests/progress_registry_guard.test.js` all read it.
  - The trailing “More detail” heading and all footer links are gone. History is
    the header icon; “How this page is calculated” is the header info control.
    The reports band became ONE Reviews row (Week | Month | Year) with the
    legacy route ids (`weekly-review`, `monthly-report`, `year-review`).
  - Every data band header is a 44px “Details ›” control (Fasting → Fasting,
    Body → Measures, Muscles → Muscle load, Main exercises → All lifts,
    Endurance → Running). The detail shows the inherited `Progress · <range>`
    chip and Back scrolls to the originating band. “Records” is a labelled
    shortcut to Strength’s Stats tab.
  - Customize Progress is strength-first (Pulse, Main exercises, Muscles, Body,
    Reviews, then Balance/Endurance/Fasting), with indented detail switches, a
    fixed reorder column, an Open chevron per row and “module off” rows disabled.
    Pulse’s subtitle names the real current calendar week.
  - Legacy ids survive: `reports` → `reviews` in both hidden and order
    preferences; an existing saved order keeps its positions.
  - Evidence: `npm test` 2,692 pass, typecheck, smoke, and the rewritten
    `progress-hub-browser-check` at 320/390/412 px light/dark plus 200% text and
    a hidden-section case. Part H flows 6–9 are 3→2, 2→2, 1→1, 2→2 taps
    (agent-traced; device timings remain `[You]`). Screenshots:
    `docs/screenshots/{before,after}-{hub,customize}-*.png`.
  - Still open: PG4’s screen is still Overview | Stats; PG5 all-lifts
    search/stall; PG6 a real Records table/feed; PG9’s remaining overview
    concision and scannability test.

- **2026-11-25 — Theme A1/A2: semantic token layer and Midnight baseline.**
  - Added `css/tokens.css` with primitives, the full semantic set, data/tile
    scales and personality tokens (radius, borders, elevation, bg-image, label
    style, fonts, density, motion scale), plus a light semantic block.
  - Added `js/theme/tokens.js` with `resolveThemeTokens`, `applyThemeTokens` and
    `useThemeTokens` (redraw hook on `theme:changed`); palette application keeps
    the semantic layer in sync and system-theme changes re-apply it.
  - Removed the Slate card gradient/border/glow `!important` pins and the
    body-wide glow; Home alone carries `--bg-image`. Set meta/manifest/Android
    status colours to `#070B14`.
  - Tests: `tests/theme_tokens.test.js` pins the Midnight values, CSS/JS token
    coverage, both theme vocabularies and the apply/subscribe path.
  - Next A3: migrate the remaining audited literals (especially charts/canvas),
    add the contrast matrix and all-theme screenshots. origin/theme-system-audit

- **2026-11-25 — H1 Settings/Profile rebuild: Phase 0 audit, awaiting approval.**
  - Inventoried all 48 `settings.*` keys, 3 settings-like root values and the
    Profile page's stored/derived fields with defaults, readers, current UI and
    proposed page.
  - Audited every entry point: Home avatar → Profile → Settings modal; the Home
    sliders control is Customize Home; no URL route, PWA shortcut, cockpit gear
    or browser-back path through Profile.
  - Flagged dead stores (`recoveryFeel`, `profileSections`, `dashboardTiles`,
    `weeklyFrequency`/`sessionMinutes`), duplicates (`defaultBodyWeight` vs the
    weigh-in log, two fasting lengths, projected equipment fields) and missing
    IA fields (height/DOB/sex/training start, formats, backup timestamp,
    Watches/AI Coach/Strava).
  - Full matrix and 13-row mapping:
    `docs/audit/settings-profile-rebuild-audit.md`. No UI, CSS, route or store
    changed. Next: approval, then Phase 1 navigation.

- **2026-11-25 — H1 Settings/Profile Phase 1: route shell and Home gear.**
  - Home header now has a 48px gear that opens a full-screen `#/settings`
    route; the sliders button remains Customize Home.
  - Added `#/settings/profile`, reached only from the profile card; legacy
    `open-profile` and `#profile` redirect there. The bottom tab bar is hidden
    inside the route and restored on Home.
  - Back works at both levels, browser/system Back pops the route, and Home's
    scroll position is restored. Profile renders the existing athlete page
    into the Settings sub-page, so no data or feature was duplicated.
  - `js/settings/route.js` is the pure route model; a new
    `settings-navigation-browser-check` covers 320/390/412, the redirects and
    the scroll restore. Settings cards remain unchanged pending Phase 4.
  - Decision: `/settings` is implemented as `#/settings` because the hosted PWA
    and Android asset origin have no refresh rewrite. Approve the hash or add a
    server fallback before individual setting deep links (Phase 6).

- **2026-11-25 — H1 Settings/Profile Phase 2: registry, store and migration snapshot.**
  - Expanded `js/settings/registry.js` to 57 descriptors with section/page,
    validators, keywords, visibility/enablement rules and summary formatters.
    Root settings and deprecated legacy stores are registered rather than hidden.
  - Added `js/settings/store.js`: validated atomic writes, selector
    subscriptions, page reset with undo data, snapshots and cross-tab setting
    sync that never touches training history.
  - Added `snapshotBeforeMigration`, called before ordered migrations; import
    already keeps its pre-import backup.
  - Tests: 2,709 pass, including new store tests and default/summary registry
    gates. Existing cards still write directly until Phase 4.

- **2026-11-25 — Progress: every enabled band renders (toggle contract).**
  - A Customize switch looked broken: the composer only pushed a band when its
    model had data (except Pulse/Reviews), so enabling Fasting or Endurance
    showed nothing until that band happened to have a value in the selected range.
  - The composer now builds every model and decides in a second pass. Once the
    athlete has logged anything, every enabled and visible band renders; a band
    with nothing in THIS range states it in place (`No fasts`, `No runs`,
    `No sets`, `No split`, `No lifts`, `No entries`). A completely empty profile
    keeps the single honest empty lead plus Pulse/Reviews, never eight cards.
  - The share card skips data-less bands (it could have shared “undefined %
    strength”) and the Share button only appears when something is shareable.
  - Evidence: 2,741 tests (the composer contract test was updated, not deleted),
    typecheck, smoke and `progress-hub-browser-check` at 320/390/412 px plus the
    empty-profile case.
  - Same branch: every Settings detail page was frozen because `.s-page__body`
    declared `overflow-y:auto` + `overscroll-behavior:contain` with no overflow
    of its own. `.settings-body` is the one scroller now, and
    `scripts/settings-scroll-browser-check.mjs` drives a REAL wheel at 390/320.

- **2026-11-25 — H1 Settings/Profile Phase 3: shared component system.**
  - Added `js/settings/components.js` (page/group/row, toggle, segmented,
    stepper, slider, time, text, select list, picker and danger) and
    `css/settings.css` using existing semantic tokens only.
  - Rows are 64px, icon tiles 36px, toggle hit areas 48px, segmented 44px,
    inputs/steppers/back controls 48px; summaries truncate and disabled rows
    state a reason.
  - Added unit tests plus a real-browser component probe at 320/390/412 in
    light/dark, including the collapsing title. No page has been switched to the
    components yet; Phase 4 does that.
  - 2,718 tests pass; the browser suite grows to 50 checks.

- **2026-11-25 — Theme A3: semantic colour applied, contrast and screenshot matrix.**
  - Replaced literal surfaces/text/borders/accents/overlays across the CSS with
    semantic tokens or `color-mix` over them, removed 415 colour fallbacks, and
    migrated the old indigo brand accent to the approved cyan/teal one (strength
    labels keep `--domain-strength`).
  - Removed every colour literal from the chart modules: series, grids, axes,
    goal lines, dot rings and legends now read CSS tokens, so charts follow the
    active theme. The celebration overlay/confetti read `resolveThemeTokens`.
  - Fixed real light-mode defects: the `--text-inverse` alias collision (white
    titles on white sheets), missing `color-scheme: light`, the UA button face
    behind the nav, light gradients/nav, and `theme-color` now syncs from the
    resolved token (the meta cannot read a variable).
  - Fixed the latent safe-area bug: `--safe-top/-bottom` referenced undefined
    `--app-safe-*`, which pushed the fixed bottom nav 225px off-screen.
  - Owner review: dark surfaces are now neutral ink greys (bg `#060606`,
    surface-1 `#111111`) instead of navy; the body glows, navy card/sheet
    gradients and the remaining cobalt uses are gone. Light mode is unchanged.
    The owner approved this pair as the default (25 Nov 2026).
  - Added `tests/theme_contrast.test.js` (AA pairs in both modes),
    `scripts/theme-literal-check.mjs` as a `verify` ratchet (3,590 → 1,750
    literals, no file above its ceiling) and `scripts/theme-screenshots.mjs`
    with the 27-image matrix. `core-ergonomics-check` now reads the token
    constants instead of scraping `styles.css`, and the new
    `theme-visibility-browser-check` fails on rendered text that matches its
    surface (it caught the programme-card category label on a white card).
  - Verify: 2,729 tests, typecheck, precache, workflow and theme guards, smoke;
    51/51 existing browser checks plus the new visibility check.

- **2026-11-25 — Settings fix: anchor lookup without selector interpolation.**
  - CodeQL flagged `js/incomplete-sanitization` (quotes escaped, backslashes
    not) when a `#/settings/<anchor>` deep link built a `querySelector`. It now
    reads `data-setting-key` and compares the dataset value, so no user string
    reaches a selector.

- **2026-11-25 — Theme Part B: Slate, Forest and Ember palettes.**
  - Each palette is a full semantic block in `css/tokens.css` plus an identical
    `PALETTE_TOKENS` map in `js/theme/tokens.js`; `activePalette` /
    `resolveThemeTokens` read `data-palette`. Only surfaces, text and accent
    change — status and data colours are shared.
  - The brand layer now derives every dark palette from the semantic accent
    (`--brand-cobalt-rgb` comes from `--accent-rgb`); Midnight keeps its pastel
    nav ink and lime "today" accent. The duplicate palette overrides in
    `styles.css` were removed so there is one source.
  - Light ignores the palette (pinned by a test) and the choice is remembered
    for dark; Settings → Look & Home selects it and applies immediately.
  - Guards: palette vocabulary/CSS-block test, AA contrast for all five modes,
    and the visibility check now audits light, Midnight and every palette.
    36 screenshots include per-palette Home/Train/Settings and Look & Home.
  - Verify: node tests, typecheck, precache/workflow/theme guards, smoke.

- **2026-11-25 — H2 HM4: Home's one insight is strength-derived and safety-aware.**
  - `js/home/strength-insight.js` picks exactly one line: a planned deload
    week, else the first stalled lift planned today (the engine's
    `computeDiagnosticForLift` owns the stall decision, so Home and the cockpit
    badge cannot disagree), else the existing dashboard insight.
  - Precedence is explicit: a warning/caution line is never replaced, and the
    line is suppressed entirely while the overtraining escalation is on screen.
  - Tests: 8 new unit tests for the deload matcher (a conditional "Deload if
    stalling" is not a deload week), the day selector, precedence, the build
    guards and the engine-driven stall. Verified in the real app that a stalled
    Back Squat surfaces on Home and links to Progress.

- **2026-11-25 — H2 HM2: move a planned day to a free date this week.**
  - `js/schedule/week.js` adds the one missing model: `state.weekSchedule`
    (calendar week → day → date). It decides which program day owns a date,
    which dates are free, and validates/undoes a move without re-deriving
    history.
  - Home's week rail, Today card, Train landing and cockpit resolve the
    scheduled day for a date, so a moved workout appears on its new date and the
    old weekday reads rest. Logged work keeps its stamped date; analytics are
    untouched.
  - Free dates only: occupied and past dates are disabled with a reason, the
    source date is marked, and nothing is overwritten. Undo is the shared bar.
  - Tests: `tests/week_schedule.test.js` (resolution, free dates, validation,
    undo, attribution), a sanitizer test for imports, and
    `scripts/move-day-browser-check.mjs` (move, rail, Undo, 320px).

- **2026-11-25 — H2 HM7: one owner per Home metric, with a guard.**
  - Audited Home: the coach line was restating readiness, bodyweight delta,
    weekly-volume delta, planned-session progress and working sets that other
    cards already show. It is now advisory only — fasting, load/ACWR and streak
    — and hides while the overtraining escalation owns the message.
  - Readiness has one surface (Today guidance); bodyweight owns its delta; the
    Strength week card owns volume/sessions/sets; the week rail owns plan
    progress.
  - `tests/home_metric_ownership.test.js` fails if the coach repeats any of
    those figures; the Home Today browser check still passes.

- **2026-11-25 — H2 HM6: honest first-session, offline and partial-data states.**
  - A brand-new athlete (no completed work anywhere) gets a `First session`
    eyebrow and a baseline-setting line; one completed set removes it.
  - The offline reassurance moved from the collapsed detail into the card head,
    so it is visible on the compact row.
  - A one-signal readiness score reads as `limited signal — add a check-in for a
    sharper read` rather than a settled number. Rest / no plan / unresolved /
    completed / past-week states were already distinct.
  - Tests: four new `home_today_card` cases; Home Today browser check passes.

- **2026-11-25 — H3 G10: the cockpit explains today's target.**
  - `js/workout/target-why.js` turns the engine's existing evidence into one
    line under `Target: …`: the diagnostic message (stall/fatigue), the
    progression rationale, a baseline line for a first performance, or the
    program prescription when no progression applies.
  - The card renders it once and never repeats the diagnostic message; the
    engine remains the only owner of the reason.
  - Tests: `tests/target_why.test.js` (message, rationale, baseline, program
    fallback, render/dedup); verified in the real cockpit.

- **2026-11-26 — H3 LG2: logging fields clear the on-screen keyboard.**
  - The visible viewport is tracked once for the app lifetime; the per-set
    sheet is capped by `min(88vh, var(--visible-viewport-height) - 24px)`.
  - A delegated focus handler sets `enterkeyhint="done"` on numeric fields and
    scrolls the focused field above the keyboard, preferring the nearest
    scrollable ancestor so a sheet's own scroll is not stolen.
  - Tests: `revealDelta` maths and the enterkeyhint hook in
    `visible_viewport.test.js`; `lg2-keyboard-browser-check` shrinks a real
    Chromium viewport and proves the field and sheet stay visible.

- **2026-11-26 — H4 PG5: the searchable all-lifts index.**
  - The Main exercises band's “All N lifts” now opens a searchable sheet built
    from the SAME rows the band already produced (no metric re-derived): name,
    sessions, best e1RM, window change, last performed, PR and a flat flag.
  - The flat flag is a window fact — three or more sessions with no e1RM
    improvement in the selected range — and is deliberately distinct from the
    engine's per-program PROGRESS CHECK stall.
  - Search filters live with an honest `N of M` count; a row opens the existing
    exercise drilldown. PG5 unblocks HM3's link target.
  - Tests: `tests/all_lifts.test.js`; `scripts/all-lifts-browser-check.mjs`
    (55 checks).

- **2026-11-26 — H4 HM3: the Strength card links to its Progress home.**
  - The Home Strength card no longer routes to the legacy Strength screen: it
    opens the Progress hub and scrolls to the Main exercises band, whose
    all-lifts sheet is the PG5 index. Bands gained stable `id="band-*"` anchors
    and `open-analytics` accepts a `data-scroll-target`.
  - The hybrid-dashboard browser check asserts the landing (band visible in the
    viewport) in addition to the existing card metrics.

- **2026-11-26 — H4 PG6/A6: one Records table and dated PR feed.**
  - The Main exercises band's “Records →” now opens a dedicated sheet: all-time
    best e1RM per lift (date + PR count) and a newest-first dated feed.
  - `js/strength/pr-index.js` is the ONE date-strict e1RM PR collector; Year in
    Review was refactored onto it, so the recap and Records cannot disagree.
    First date is a baseline, ties do not fire, same-date sessions merge to the
    best, aliases collapse and `isE1rmPr` owns the epsilon.
  - Search filters table and feed; rows open the exercise drilldown.
  - Tests: `tests/pr_index.test.js` (baseline/tie/beat, same-date, aliases,
    year baseline, table/feed, sheet filter) and
    `scripts/records-browser-check.mjs` (56 checks).

- **2026-11-26 — H4 A3: complete the e1RM trend ranges and rate.**
  - The exercise drilldown now offers 4 weeks, 12 weeks, 6 months, 1 year and
    all time (the old control stopped at 12w/6m/all and normalized anything else
    back to 12 weeks).
  - A weekly **rate of change** is stated for e1RM trends: first→latest over the
    selected span, withheld for a single point and for holds/carries so no
    precision is invented.
  - Tests: range boundaries and rate direction/withholding in
    `exercise_detail.test.js`; the all-lifts browser check asserts the five
    ranges and the rate line.

- **2026-11-26 — H4 A5: the recap compares the session with last time.**
  - `js/workout/session-comparison.js` finds the last completed session of the
    SAME workout — the routine when the session came from the library, otherwise
    the same programmed day — and compares volume (with %), sets, best e1RM and
    the current PR count.
  - The recap Summary shows one “vs last time” block with an up/down tone;
    per-lift Last time/Next time stays unchanged. Only completed working sets
    count; a future or empty session is never the baseline; runs are excluded.
  - Tests: `tests/session_comparison.test.js` and the recap render test; checked
    in the History detail.

- **2026-11-26 — H4 A8: relative strength is explicit and recent.**
  - The big-three exercise drilldown states `X.XX× bodyweight`, marked `est.`
    and naming the weigh-in date; Profile's ratio tiles carry the same `est.`
    and a note. Both use `_recentBodyWeight` (latest DATED weigh-in ≤30 days).
  - Removed `_latestBodyWeight`'s undated per-session fallback: an old session
    weight is not current bodyweight and made the ratio a false claim.
  - Tests: `tests/relative_strength.test.js`, exercise-detail cases, and the
    all-lifts browser check's relative-strength assertion.

- **2026-11-26 — H4 A7: muscle frequency per bucket.**
  - `buildMuscleModel` now counts distinct training DATES per muscle (a session),
    per bucket and for the range, plus the same comparison against the previous
    window that sets already had. One compound day credits each involved muscle
    once, never once per lift or set.
  - The focused muscle headline states `N sessions (+/− vs previous)` and both
    the focused table and the all-muscles table carry a Sessions column.
  - Tests: `muscles_model` frequency and previous-window cases; the Progress-hub
    browser check now requires the focused session count.

- **2026-11-26 — H4 A2: volume against the typical band in the range view.**
  - The focused muscle states its **weekly average** over the selected range and
    the typical `MEV–MAV` band, classified by the shared `classifyVolume`; the
    current-week Volume Guide keeps its own week view.
  - One action: **Review volume guide**. Copy stays factual — the population
    band is a reference, never an instruction to add sets.
  - Tests: `muscles_model` weekly average/landmarks and `muscles_view` focused
    block; the Progress-hub browser check asserts the reference and action.

- **2026-11-26 — H4 A1: the Progress checks list.**
  - Main exercises now lists the engine's PROGRESS CHECKs for the active
    programme: `buildStallList` calls `computeDiagnosticForLift` for each
    programmed lift, so the analytics list and the cockpit badge cannot
    disagree. Each entry names the lift, its target and the engine's evidence
    sentence; tapping it opens the exercise drilldown.
  - No programme means no list, and more than four entries show an honest
    “+N more” rather than an endless band.
  - Tests: `tests/stall_list.test.js` (flat/improving/no-programme) and the
    exercises view; the all-lifts browser check asserts the rendered block.

- **2026-11-26 — H4 A4: rep-range and effort mix.**
  - New `analytics/intensity-mix.js` reports the share of completed working sets
    by rep range (1–3 / 4–6 / 7–12 / 13+) and by recorded RIR (0–1 / 2–3 / 4+,
    with unrated counted separately). Holds and carries are not rep sets but
    keep their effort rating; warm-ups never count.
  - The exercises band shows both stacked bars with exact shares and a factual
    goal line (strength / hybrid / endurance) — the observed mix, never a
    prescription. Under five rep sets the mix is withheld.
  - Tests: `tests/intensity_mix.test.js` and the exercises view; the all-lifts
    browser check asserts the rendered block.

- **2026-11-26 — H4 A9: the Progress range carries into the lift.**
  - The hub's 30D/3M/1Y/All bar now hands its window to the exercise drilldown
    (`30d→4w`, `3m→12w`, `1y→1y`, `all→all`), so a one-year question opens on a
    year instead of the leaf's remembered 12 weeks. Unknown ids leave the leaf's
    own choice alone.
  - Week questions stay on Pulse, the selected-week Strength screen and the
    Volume Guide; all-time lives in Records and the drilldown's All. Every
    strength metric detail already spans 4 weeks to All time.
  - Tests: `tests/exercise_range_handoff.test.js`; `all-lifts-browser-check`
    proves the inherited range in the real drilldown.

- **2026-11-26 — H4 G4: the always-available year heatmap.**
  - Review → Stats ends with **Year at a glance**: twelve month grids over the
    rolling year, shaded by measured training time (strength gym time + run
    time). A training day with no recorded duration is outlined as “logged,
    time not recorded”; nothing is estimated. A run-only day counts as one
    session.
  - Every past day is a 44px button that opens History filtered to that date;
    future days are inert. It is independent of the seasonal Year in Review, so
    the year is available in every month.
  - Tests: `tests/year_heatmap.test.js` (shade bands, mixed/run-only/unmeasured
    days, archived weeks, window edges, week start) and
    `tests/year_heatmap_view.test.js`; the Progress-hub browser check asserts the
    rendered year, no 320/390/412 overflow and a real day tap into History.

- **2026-11-26 — H4 PG9: the hub is an overview again.**
  - Secondary evidence moved to its detail: the rep-range/effort mix to the
    Strength detail, the ranked muscle rows + period body map to the Muscle load
    detail (range-labelled above the weekly recovery list), the body site strip
    and photo library to Measures, and the Endurance day grid/table to the
    running detail/year heatmap. The bands keep their headline, one visual and
    one action; the duplicated `Show data` tables went with them.
  - Measured at 390px: 2,365px (2.80 screens, was 3,541 / 4.2), tallest band
    409px; 320px: 2,450px (2.90 screens). The Progress-hub browser check ratchets
    the total and the tallest band, so a wall cannot come back unnoticed.
  - Tests updated to the new contract (`body_metrics`, `endurance_view`,
    `exercises_view`, `muscles_view`) plus `strength_mix_view`; the photo browser
    check now drives the real photo flow from Measures.

- **2026-11-26 — H4 PG4: one Week | Month | Year Review surface.**
  - The Review screen stopped speaking Overview | Stats while the hub row speaks
    Week | Month | Year. Week = weekly story + streak + goal progress; Month =
    Training Report + consistency log; Year = Year in Review + the year
    calendar. The duplicated Overview block is gone; the weekly share is the
    story's own button.
  - Legacy contexts open the period they name, and only Week follows the shared
    week navigator. Tests: `tests/review_tabs.test.js` (three periods,
    aria-pressed, legacy names land on Week) plus the Week render guard; the
    Progress-hub browser check drives all three tabs.

- **2026-11-26 — H3 G7: favourite exercises.**
  - Every picker row has a 44px star with `aria-pressed` and an Add/Remove
    name; the unfiltered library leads with ONE Favourites section (catalogue +
    custom, never duplicated) and a filtered list sorts favourites first.
  - One owner: `js/exercises/favourites.js` over the id-keyed
    `settings.favouriteExercises` map (canonical id, so an alias shares one
    star; bounded at 120; import keeps only `key: true` on a null-prototype
    object). The Settings registry entry is read-only.
  - Tests: `tests/favourites.test.js` plus the real picker check.
  - Data note: additive settings key with a `{}` default — no schema version
    bump; the JSON import sanitizer bounds it.

- **2026-11-26 — H1 ST4: contextual Settings shortcuts.**
  - The router now forwards `data-page`/`data-anchor` to `openSettings`, and
    Progress, Measures and Plans link to the page that owns the value they show:
    Units (Progress, Measures) and Equipment (Plans). The logger keeps its
    registry-driven workout settings sheet.
  - Shortcuts only — every control reads/writes the same registered setting.
  - Tests: `tests/contextual_settings_links.test.js` plus real clicks in the
    Progress-hub, Measures and Plans browser checks.


- **2026-11-26 — H5 slice 1: the block review.**
  - Review → Month now leads with **Block Review**: the last four completed
    calendar weeks (sessions, tonnage, per-lift best e1RM and all-time PRs vs
    the previous block) plus the engine's own progress checks. Status is
    descriptive — insufficient / on track / mixed / needs a look — with one
    action to review the plan. No deload write yet.
  - The window is calendar-based (four completed weeks ending the Sunday before
    the current week); tonnage and e1RM use the same canonical models as the
    rest of Progress.
  - Tests: `block_review` (window, tonnage/e1RM deltas, PRs, warm-ups, status,
    sparse/empty) and `block_review_view`; the Progress-hub browser check
    asserts the Month block.
  - Also in this PR: the README refresh (removed Quick start/renaming, updated
    what it does, added what's next).

- **2026-11-26 — G9 complete: 157/157 core exercises reviewed.**
  - Finished the remaining 66 in three reviewed batches of 25/25/16:
    band/bodyweight push work, kettlebell and band rows/curls, the squat and
    hinge variants (tempo, paused, pin, deficit, rack pull, RDLs, good mornings,
    hip thrusts, calves), core (planks, dead bug, bird dog, carries, crunches,
    TGU) and conditioning (swings, clean, snatch, windmill, rowing, sled).
  - Every core entry now has instructions + difficulty + safety notes; the
    reviewed ratchet is 157 and the shape guards still pass. The core stays at
    157 — no catalogue promotion.

- **2026-11-26 — G3: log a past strength session.**
  - History gains **Log past**: a date prompt (never a future date), then the
    normal cockpit as a one-off `session:` week stamped with the chosen date at
    noon. The plan, current week and activation are untouched, and History
    closes when the session opens.
  - An occupied day offers **Keep both / Cancel** and names the day. Replace is
    deliberately not offered for programmed or finished history; it needs its
    own Undo before it can exist.
  - Tests: `backdated_session` (date validation, day occupancy, noon stamp), a
    static wiring guard, and the History browser check (past session + collision
    Cancel changes nothing).

- **2026-11-27 — No third-party crash reporting and no webfont.**
  - Removed Sentry entirely: the vendored SDK, its config, the init call, the
    `@sentry/browser` devDependency, `scripts/vendor-runtime.mjs`, the CSP hosts
    and the licence notice. `reportHandledError` keeps its console output and
    test hook; there is no analytics SDK.
  - Typography now uses the platform system stack (`system-ui`; SF Pro / Roboto
    / Segoe UI). The Google Fonts request, both preconnects, the non-blocking
    `js/font-css.js` loader and the OFL notice are gone; canvas share cards name
    the same stack explicitly.
  - `connect-src` is now `'self'`; the only third-party request left is the
    map-tile `<img>`. The privacy policy and Play Data Safety report no
    crash/diagnostic collection.
  - Ratchets: `typography.test.js` (no font host, system stack, CSP) and
    `csp_vendored_runtime.test.js` (no crash reporter, Leaflet vendored).

- **2026-11-26 — G9 scope decision: the core stays at 157.**
  - The owner chose not to promote catalogue entries into the curated core;
    the 300–500 line is superseded. Work is now bounded to finishing the
    remaining **66 of 157** reviewed entries in batches of 25 (91 complete).
  - No code change beyond the roadmap/brief record.

- **2026-11-26 — G9: reviewed-exercise batch (25), 66 → 91.**
  - Added instructions, difficulty and safety notes for 25 core lifts picked by
    real programme usage: dumbbell/cable/machine chest and fly work, overhead
    press and push press, Pendlay/inverted/renegade/band/kettlebell rows, band
    lat pulldown, pullover, pull-apart, shrugs, cable curls, goblet squat, walking
    lunge, leg extension, sumo deadlift and barbell hip thrust.
  - Copy stays conservative and specific (a claim about loading a barbell, not
    generic advice); every line passes the sentence/length guard.
  - Ratchet: the reviewed-count guard is now 91 of 157. The 300–500 target needs
    a CORE-SELECTION decision (which catalogue entries are promoted), so the
    remaining work stays in human-reviewed batches of 25.


- **2026-11-27 — Audit slice 1: imports, archives and backups fail safe.**
  - Import now writes storage BEFORE adopting memory (`commitImportedState`), so a
    quota failure leaves the live state and the saved copy untouched. The same path
    rejects `__proto__`/`constructor`/`prototype` keys, and migration steps write
    own properties, so a hostile backup cannot pollute a prototype.
  - Program switching no longer deletes a week whose only content is a workout
    note, session RPE, day bodyweight, session status or gym HR/calories.
  - GPS-route reads for backup reject on error/abort instead of producing a
    partial archive; `buildCompleteBackup` refuses a non-array read.
  - A weigh-in edit rewrites every duplicate row for that date (`upsertWeighIn`),
    matching the reader's last-row-wins rule.
  - Photo archives are validated before anything is written (entry count,
    per-entry/total size, safe relative names, duplicate names, CRC, JPEG magic),
    and `addPhoto` removes the blob when its state write fails. Oversized
    JSON/FIT/photo files are refused before they are read into memory.
  - CSV/FIT imports report an honest failure when the device refuses the save.
  - Tests: import atomicity/prototype cases, note/RPE archive cases, duplicate
    weigh-in, and zip truncation/CRC/traversal/duplicate cases (3,004 total).
    `npm run verify` green; import, photo and measures browser checks pass.

- **2026-11-27 — The notices ship in the app; the map loses its credit line.**
  - `NOTICE.md` reproduces the upstream Body Muscles NOTICE verbatim
    (Apache-2.0 §4(d)), and both `NOTICE.md` and `LICENSES/Apache-2.0.txt` now
    ship in the PWA precache and the Android www assets.
  - Settings → About → Licences opens an in-app sheet (fetch + escaped `<pre>`,
    repository fallback) instead of sending the reader to GitHub.
  - The per-card credit is gone from the heat map and the Pulse band;
    attribution lives in the sheet, so the map no longer opens an external tab.
  - Guards: `licenses_sheet.test.js` (escaping, fallback), the licence test
    checks the upstream NOTICE text and both shipped files, and the settings
    browser check opens the sheet, verifies one dialog and returns focus.

- **2026-11-27 — Plans visual pass: no cover art, one reason, one job per row.**
  - Owner feedback: the plan "thumbnails" were the weak part. Removed the
    gradient/glyph hero from the plan page and the cover tiles from the
    recommendations and similar plans.
  - The plan page opens with a typographic header: category · level eyebrow with
    a category dot, the title, the focus/tagline, `8 weeks · 2×/week`, then the
    fit verdict (only when there is one) and real attribution only ("Inspired by
    You" is suppressed). Primary + Edit share one row; the rest is in `⋯`.
  - Recommendations and similar plans are `.rec-row` text rows with an accent
    bar, name, facts, chevron. A why-line appears per row only when the reasons
    DIFFER; three identical sentences become one shared line.
  - Dead hero/tile CSS removed (17 blocks). `plan-recommendations` checks the new
    row language at 320/390/412 and accepts a shared reason as stated evidence.
- **2026-11-27 — Plans (PL7/PL8): cleanup, and the gate closed.**
  - PL7 removed `js/programs/collections.js` (no importers) and **196 dead CSS
    blocks (~1,300 lines)**: the old active-plan view, hero carousel, utility
    row, editor tabs and day strip, landing search/popular searches, the retired
    day-sheet grid and the sample/commitment/day-split blocks. The brand test now
    ratchets `.plan-row` instead of the deleted search bar. The stylesheet SPLIT
    is deliberately deferred (cascade-order risk, no product gain) and is the one
    remaining PL7 item.
  - PL8: `npm run preflight` (verify + all 59 browser checks) green; the §22.4
    table is filled. The phone pass stays `[You]`.
- **2026-11-27 — Plans (PL6): the editor is Plan → Week → Day, and a plan day is a routine.**
  - The editor opens on the **plan**: identity, seven day rows with their real
    exercise/set counts, and Progression/Checks as disclosures (kept open across
    edits). Tapping a day pushes the day editor; `‹ Week` returns. The three
    content tabs are gone. Plan screen 1,596 → **1,233 px**, 25 controls.
  - **New plan** now asks where to start — blank, from a template (forked
    recommendation), copy one of mine, or import `.json` — instead of a
    name/focus/weeks form before anything is visible. The old modal is deleted;
    the name is edited inline.
  - **Save this day as a routine** on the plan page copies the day, its order and
    its per-exercise targets into the routine library
    (`buildRoutineFromPlanDay`), ready to start as a one-off session.
  - Checks: `program-editor` covers the week list, the pushed day, the target
    round-trip and the starting sheet; `plans-json` proves a plan day saves as a
    routine; `active-program-edit`, `copy-program` and
    `program-preview-consistency` follow the new navigation. New unit tests for
    the routine-from-plan shape.
- **2026-11-27 — Plans (PL0–PL2): one home and a real Browse.**
  - Measured before: the Plans landing was 3,216 px with four stacked control
    rows, no filter entry at all (the chips only rendered while a filter was
    already active, and the only triggers were dead code), and search in My Plans
    hid your plans and searched the catalogue only.
  - One home now: active plan → recommendations → your plans as rows with a
    `•••` → routines → Browse. 844 px, content at 31 px, 17 controls.
  - Browse is pushed: one search over catalogue + your plans + routines, a
    Filters sheet (goal/level/days/length/equipment, equipment opt-in), a
    plan/workout switch and four sorts. `plans-browse-browser-check` covers
    facets (59 → 9 → 6 → 3), clear-all, own-plan search, the empty state and
    Back-with-filters. `npm run plans:audit` is the repeatable measurement.
  - `Discover | My Plans`, the utility row, the landing search and ~700 lines of
    unreachable collection/hero code are gone.

- **2026-11-27 — Plans (PL3–PL5): archive, one plan page, per-exercise targets.**
  - **PL3:** a plan with any activation or completion can no longer be deleted —
    activations store only `programId`, so deleting one made History lose its
    name. The row offers Archive (keeps history); an Archived list restores it.
  - **PL4:** the plan page is one surface with one week control: identity/facts →
    one primary action (the same `buildActivePlanBanner` model as Home) → the
    week, each day expanding inline to the exact targets the cockpit uses →
    progression → fit/equipment → goals/notes → past runs. `#progActivePlanView`,
    the `Overview | Structure | Plan` tabs and the day sheet are deleted.
    2,036 → 1,840 px, 25 → 14 controls, CTA 504 → 314 px.
  - **PL5:** the editor writes `prescriptions[day][lift]`; each row is
    name · target · `•••` (3 controls, was 8). A derived deload halves a
    prescribed lift, structural edits carry the target, and `program-json`
    round-trips it. 1,770 → 1,596 px, 50 → 38 controls.
  - Checks: 49/49 browser checks; new `plans-archive`, `plans-browse`,
    `plans-surface-audit`; `program-editor` proves 3×12 survives reload and the
    deload preview reads 2×12.


- **2026-11-27 — H1 ST6: canonical weight storage (units are display-only).**
  - `state` now stores **kilograms** everywhere and `settings.weightUnit` is a
    display preference. The v17→v18 migration converts an existing lbs state
    once, exactly (no rounding), and stamps `state.unitBasis='kg'`, so a
    restored older backup upgrades safely and the step is idempotent.
  - `setWeightUnit` is display-only: no confirmation, no rewrite, no recovery
    copy. Every boundary goes through one module
    (`js/metrics/weight-unit.js` for data, `js/workout/units.js` for the
    logger); `progressionIncrement` and a weight-based `rateGoal` are canonical
    too, and the engine returns display suggestions because the cockpit puts
    them straight in the weight field.
  - Fixed the read/write surfaces that assumed stored == displayed: the set row
    (value, ghost, prescription, PREVIOUS column), the stored `tw` adherence
    target, bodyweight and Measures sheets, Settings profile steppers, warm-up
    ramp, drop sets, engine suggestions, recap/History/share, Profile stats,
    Year/Week/Month reviews, Progress body/exercise/block views, session
    previews, and the training-context/CSV exports.
  - **Export fix (part of this):** the training CSV writes `WeightKg` /
    `BodyWeightKg` and the bodyweight CSV `Date,WeightKg`; the importers accept
    both spellings and convert everything into kilograms. Before this, a lb
    export re-imported into a kg app was silently read as kg.
  - Tests: `canonical_weight` (helpers, migration incl. archived weeks and
    routines, idempotence, render/write boundaries, engine copy, CSV round trip)
    plus updates to the volume/recap/activity/bodyweight expectations.
    `scripts/weight-unit-browser-check.mjs` drives the real cockpit: 225 lb
    typed stores 102.06 kg, and 90.72 kg reads as 200 lb on Home and in the
    weigh-in sheet. A static guard fails the suite if a module uses a
    weight-unit boundary helper without importing it — the failure mode that a
    `checkJs:false` typecheck cannot see.

- **2026-11-27 — H1 ST7: week start (G6) now governs every calendar surface.**
  - One calendar-week rule: `calendarWeekStart(date, weekStartDay)` in
    `js/dates.js`; `weekStartOf`/`weekKeyOf` in `weekly-aggregate.js` resolve
    it through ONE projection that the app applies from
    `settings.weekStartDay` on every `app:storage-loaded` (boot, import/restore
    and the Settings change itself). The setting stays the owner; no analytics
    module keeps its own Monday assumption.
  - **Program weeks deliberately do NOT move.** `startOfProgramWeek` stays
    Monday because a program week is a plan index over Monday-indexed slots
    (and `weekSchedule` moves are keyed by that Monday). "Week 2 of 8" cannot
    depend on a display preference.
  - Fixed the surfaces that were only half-right: Home's rail now anchors its
    seven dates on the real week start (it used to reorder labels over a Monday
    week, so a Sunday-start rail began on the *next* Sunday); Pulse, the week
    chart, strength-volume detail, the past-week recap and Strength's session
    chips derive weekday NAMES from the date, since calendar-week records are
    keyed by POSITION in the athlete's week.
  - S-F3 closed: choosing Sunday now repaints the visible surface immediately
    instead of at the next navigation, and the weekly-summary notification fires
    at 18:00 on the LAST day of the athlete's week (Sunday, or Saturday for a
    Sunday-start athlete).
  - No data migration: dates are already stamped real calendar days, so the
    setting only changes bucketing; switching back restores the Monday view
    exactly. No stored field is rewritten.
  - Tests: `week_start` (both starts, Sunday/Monday attribution, program anchor,
    labels, wiring), `notifications` (next week-end instant), and the Progress
    hub browser check now drives the REAL Settings control and asserts the Home
    rail and Pulse range change without a reload.

- **2026-11-27 — UI contrast audit: measured AA, and the dark surface ladder.**
  - Built `scripts/contrast-audit.mjs` (+ `scripts/lib/contrast.mjs`): real
    Chromium, text-node walk, alpha compositing, gradient worst-stop, optional
    pixel confirmation that can only clear an over-estimate, real font-size
    thresholds, JSON ratchet and `--md`. Phase 0 proves it against nine known-bad
    shipped rows before its silence is believed.
  - Found 63 failing runs (P0 13 · P1 48 · P2 2). Root causes, not screens:
    invalid `color-mix(… 6200%)` fills (SVG text fell back to black, 1.11:1),
    `--text-white` as filled-button ink (1.81:1 Midnight, 2.73:1 light), status
    hues as text on their own tint (1.65:1), alpha text in light overrides
    (1.96:1), UA placeholder grey, `opacity` dimming whole day cells and badges,
    and a blanket analytics SVG `fill` override.
  - Fixed all of them colour-only: four status **text** tokens (light values are
    genuinely darker), `--on-accent` on filled buttons, one placeholder rule,
    dimming moved to the dot/icon/swatch, day cells and locked badges keep their
    labels at full contrast.
  - B2 for all four dark palettes: surfaces `#1b1b1b/#252525/#2d2d2d` (Midnight),
    `#162033/#1c2941/#21314d` (Slate), `#0f2319/#132d20/#173626` (Forest),
    `#291b15/#34231b/#3e2a20` (Ember) — a 1.17–1.18:1 card/page step, borderless
    cards, `--divider` for inner rows only, `--text-3` lifted with the surfaces.
  - Guards: `theme_contrast.test.js` 13 → 45 pairs across `bg`/`surface-1..3` and
    five palettes; `light_override_guard.test.js` ratchets raw colours inside
    light rules; the audit runs in `browser:verify` behind an empty baseline and
    was verified to exit 1 on an injected regression.
  - First CI run failed on the audit itself: the pinned clock is an instant and
    the app derives the day in LOCAL time, so a UTC runner rendered the previous,
    finished day and measured 45 more text runs. That unrendered state held four
    real defects (heat-map credit at 3.06:1 light / 3.12-3.19 dark, PR pill
    4.10:1, primary-muscle chip 3.72:1, cockpit "Today" badge 3.25:1) — all
    fixed. The audit now pins `timezoneId` and the fixture marks the audited day
    finished, so the summary is always covered.
  - Gates: `npm run verify` green (2,975 tests), browser audit 0 findings on
    1,080 text runs across all five modes at 390, clean at 320 (1,075) and with
    `--full` (1,090), and all 60 browser checks pass.

- **2026-11-27 — Audit slice 2: one number, one owner.**
  - e1RM/PR analytics now read EVERY deduplicated session on a date
    (`allByDate`), so a second same-date strength session is no longer invisible
    to the week's best e1RM, PR detection or the review.
  - Runs and walks never merge: `splitEnduranceSessions` feeds Home's endurance
    card, the day recap, the week rail and Year in Review; a walk-only day says
    Walk and a walk's pace is never a running pace.
  - Week in Review adherence compares completed planned DAYS with planned days
    elapsed (Pulse's rule). A run on a weekday the plan does not train no longer
    satisfies a planned day, and "8 of 4" cannot recur.
  - Canonical kilograms are converted at the display boundary in Weekly Volume,
    the Strength metric detail/evidence and the Progress share card, which had
    printed kilograms beside an `lb` label.
  - A duration-only FIT gym import counts as a session in `forEachLoggedDay`, so
    the Training Report no longer reports a month of imported gym work as zero.
  - The annual consecutive-day figure is labelled a training streak, not a run.
  - Tests: same-date e1RM (two days counted, a copied day deduped), walk/run
    splits on Home and Year in Review, planned-day adherence, FIT gym sessions,
    walk-only recap. `npm run verify` green (3,011 tests).


- **2026-11-27 — Audit slice 3: the plan and the log agree with the screen.**
  - A deload now halves an inline `5×5` lift as well as a per-exercise sidecar
    target, so the catalogue's deload week is a lighter week for every lift.
  - Editor Undo snapshots and restores the per-lift `prescriptions` sidecar:
    removing a lift and taking it back no longer returns it with the wrong target.
  - A schedule move is current-week only; `movableDay` reads the week that owns
    the planned date instead of `state.currentWeek`.
  - An untouched weight field is never re-parsed through the display unit
    (`shouldCommitEnteredWeight`), in the cockpit or the saved-session editor;
    the weight-unit browser check now proves a blur leaves 102.06 kg unchanged.
  - Retyping a PR row as a warm-up/drop clears its PR flag and badge; discarding
    a workout re-prescribes with the same `getWeekModifier` the cockpit renders;
    a duration with seconds or a malformed `1:75` normalises honestly; a plan
    rest above the timer's 600 s maximum is clamped instead of vanishing on reload.
  - Tests: `workout_correctness`, deload-inline, undo-sidecar and past-week
    schedule cases; program-editor browser check asserts the restored target.
    `npm run verify` green (3,018 tests); set-row, rest-timer, weight-unit,
    move-day, edit-saved and program-editor checks pass.

### Session log (moved from the live roadmap, 29 November 2026)

- **2026-11-28 — Audit slice 10: the retired landing model and verified dead CSS.**
  - `js/analytics/progress-landing.js` is down to its live contract:
    `plannedTrainingDays`, `buildRecentWeekSeries` and `buildProgressLanding` →
    `{ allEmpty }`. The four domain cards' duplicate models (including the old
    sessions-vs-planned-days adherence) and the secondary-link list are deleted;
    the hub already renders bands, and the hub no longer computes a running
    metric for a card that does not exist.
  - Removed 11 verified-dead CSS rules/features (`text-truncate`,
    `badge-count-pill`, `alert-red`, `rest-decompression-banner`, the
    `an-chart__legend` family and `an-kpi__value`), which also lowered the theme
    literal count.
  - Tests were reduced to the retained contract (`progress_landing`, module gate
    now asserts the dashboard composer) rather than deleted silently.
  - `npm run verify` green (2,990 tests); full browser suite re-run for the CSS.

- **2026-11-28 — Audit slice 9: mobile time entry, corrected sets, cross-tab.
  - Every MM:SS field (cockpit hold, saved-session time, run duration, gym
    session, summary duration, rest tiers) uses a keyboard that can type a colon
    instead of a numeric pad with none.
  - Editing a COMPLETED set now re-runs the tick verdict on change/blur: 0 reps,
    a blank hold/carry or a negative weight unticks the row and shows the same
    inline message, so the screen cannot disagree with analytics.
  - Cross-tab settings sync no longer resets every key a partial payload omits,
    and theme/palette/text-size/reduced-motion changes repaint the other tab.
  - Tests: partial-payload store case, completed-edit browser case, two-tab
    theme-repaint browser case. `npm run verify` green.

- **2026-11-28 — Audit slice 8: pinned CI, bounded cache, one radius owner.**
  - Every external GitHub Action is pinned to a commit SHA (tag in the trailing
    comment), ratcheted by `supply_chain_and_cache.test.js`.
  - The service worker caps runtime cache entries at 100, never stores a
    query-string variant, and gives network fetches a 4 s deadline so a stalled
    connection falls back to cache.
  - `CHECK_TIMEOUT_SECONDS` gives the two slow browser checks a 300 s ceiling;
    the default stays 180 s, so other failures are not delayed.
  - Removed the duplicate `--radius-sm..xl` declarations from `styles.css`
    (`tokens.css` is the owner) and the unused `--tile-*` tokens.
  - `npm run verify` green; offline/performance and precache checks cover the SW.

- **2026-11-28 — Audit slice 7: no fabricated weight, no phantom photo.**
  - A fresh weigh-in sheet opens **blank** with a unit-aware placeholder instead
    of the fabricated `70`; the steppers do nothing until the athlete types a
    number. The browser check proves the blank field and that +0.5 cannot invent
    a starting weight.
  - A photo export's manifest now lists only photos whose bytes are in the zip.
    A record whose blob went missing is no longer promised to a restore.
  - Tests: manifest-with-missing-blob and the fresh-sheet browser scenario.
    `npm run verify` green.

- **2026-11-27 — Audit slice 6: the export keeps the set, and dead code goes.**
  - The training CSV now carries each set's shape (`SetMode`, `HoldSec`,
    `CarryDist`), `SetType`, `RIR`, `SetNote`, `SetBasis` and `Failed`. A hold or
    carry is no longer exported as a blank weight x reps row, and a per-set note,
    RIR or warm-up/drop/failure type survives the spreadsheet.
  - A photo restore whose state write fails now throws an honest error instead of
    reporting "Restored N photos" for records a reload would lose.
  - Deleted four modules with no importer: `analytics/charts/running-charts.js`,
    `analytics/charts/load-charts.js`, `home/tile-renderers.js` and
    `home/morning-briefing-card.js` (~700 lines of retired UI).
  - Tests: CSV shape/type/effort/note columns and the photo save-failure path.
    `npm run verify` green.

- **2026-11-27 — Audit slice 5: the docs match the product.**
  - `NOTICE.md` now attributes the 284 Free Exercise DB stills (Unlicense) and
    no longer claims no exercise media ships; `license.test.js` asserts both.
  - README, SECURITY, the store listing and the legal drafts stop describing a
    crash reporter, a Supabase backend, accounts or cross-device sync. Placeholder
    legal review remains `[You]`.
  - AGENTS stale lines corrected: the removed plan tabs, the Home Run action, the
    workout.js size and the catalogue arithmetic. Historical audits carry a
    "superseded" banner so a fixed finding is not read as current.
  - Android local builds stage `assets/**` and both launcher icons — the prebuild
    `copyWebAssets` omitted them, so `assembleDebug` shipped a service worker
    whose `cache.addAll` rejects. `BootReceiver` is no longer exported.
  - Tests: Free Exercise DB attribution, outward-facing no-crash/no-backend copy,
    Android staging and receiver export (3,023 total). `npm run verify` green.

- **2026-11-27 — Audit slice 4: Settings stays put, and untrusted text is text.**
  - Changing a control no longer re-renders the page at the top: scroll position
    and focus return to the same row (`_showSettings` preservePosition).
  - A deep link or search result resolves its anchor slug through
    `settingsEntryByAnchor` to the registry key, so it scrolls to and pulses the
    exact row instead of opening the page only.
  - Enter now submits a prompt only from its field or the OK button; on Cancel it
    cancels. The reset flow is covered end to end (typed DELETE + Enter on Cancel
    leaves storage untouched).
  - Imported session titles are escaped in the History action menu, and the
    profile avatar renders only a safe raster data URL.
  - The closed Settings route is `inert`; Volume Guide chips are a `role="group"`
    of pressed buttons rather than a fake tablist; the Customize sheet focuses its
    close button and its switches show a focus ring.
  - `rateGoal` is canonical kilograms like the other weight settings.
  - New `settings-interaction-browser-check` (61st check) covers scroll/focus,
    deep links, Enter-on-Cancel, inert and 320px control overlap.
  - `npm run verify` green (3,020 tests); full browser suite 61/61.

<!-- Moved from the ten-entry session log on 29 Nov 2026. -->

- **2026-11-28 — H3 LG1: the logging flows are measured, and the dead ends closed.**
  - `scripts/tap-audit-browser-check.mjs` counts trusted `pointerdown` taps,
    asserts a budget per flow and reports reach + ms: **log 1 · add 2 ·
    duplicate add 2 · swap 2 · swap via the library 3 · delete 2 · undo 1**.
    Every flow is at its floor, so nothing got slower; ms is reported, never
    asserted, and the device timings stay `[You]`.
  - **L-F6:** the swap sheet promised a "full list below" it did not have.
    **Browse all exercises** opens the SAME library modal in `swap` mode
    (search, filters, favourites — one owner), so a custom lift has a real
    replacement path. The close→open hand-off uses `replaceManagedModal`: two
    separate managed modals raced `history.back()` against `pushState()` and
    popped the app to `about:blank`.
  - **Honesty:** adding a lift already in the day says so instead of toasting
    "Added"; a no-op/duplicate swap names the problem instead of closing
    silently; a typed catalogue name is canonicalised instead of saved as a
    custom duplicate. A second toast now cancels the previous timer — the old
    one hid the new message early.
  - **Reach:** `+ Add Unplanned Exercise` sat **3.67 screens** down; a 44px
    `+ Add` with the Exercises heading puts it at **0.50 screens** and on screen.
    An added or swapped lift is expanded and scrolled into view through
    `focusExerciseCard` (the accordion keeps one owner).
  - A borderline light-mode AA row found by the CI contrast audit
    (`#band-muscles .pg-segment__chip.is-selected`, 4.42:1 on its gradient) now
    uses the project's `#155e75` light accent (~6:1).
  - Two timing-sensitive checks were hardened for loaded runners: the rest
    check measures the reload instead of assuming 6 s, and the gym check waits
    60 s for the one Progress navigation that timed out.
  - `npm run verify` green; the tap audit, set-row, picker, modal, outline and
    ergonomics browser checks pass.

- **2026-11-28 — Security: a typed exercise name cannot become markup.**
  - CodeQL's `js/xss-through-dom` followed a custom-exercise name from the
    picker input into `state.customExercises` and then into twelve `innerHTML`
    builds. The root cause was ONE boundary: a raw `input.value` was stored.
  - A typed name the catalogue does not know now goes through
    `sanitizeExerciseName` before it can enter state (strips `<>`, the quotes
    and `&`, collapses whitespace, caps at 80 characters). Catalogue names
    resolve first, so identity is unchanged; only new custom names are affected.
  - The audit also found raw sinks that imported state could reach: the wellness
    form's sleep value, the plan page's equipment fallback, the recap's invalid
    date and unknown type, and the profile hero subtitle. All escape now.
  - `.github/codeql/extensions/openhybrid-js-models` models both
    `sanitizeExerciseName` and `escapeHtml` as `html-injection` barriers, so the
    query stays live for any genuinely unescaped path.
    `tests/codeql_model_pack.test.js` pins the pack and the escapers;
    `tests/exercise_name_sanitize.test.js` pins the sanitiser.
  - `npm run verify` green (3,001 tests).

### Session log (moved from the live roadmap, 30 November 2026)

- **2026-11-29 — H4 PG15: the body map tells the truth and travels with the share.**
  - **Honesty:** the shade was relative but the legend said Light/Moderate/
    Heavy/Primary. Every site now passes a caption naming its reference
    (session/week/period) and the legend reads **Less · Some · More · Most**.
  - **Accessibility:** the two inner silhouettes are `aria-hidden`; the group
    label names the top muscles once, and each region carries a `<title>` with
    the strongest muscle.
  - **Theme:** the heat ramp moved to `--heat-0..4` tokens (the canvas fallback
    lives in `js/theme/tokens.js`), removing the raw `#ff7a1a` fills.
  - **Share image:** the workout card draws the same front/back map with the same
    classifier (`Path2D`; omitted when unsupported). The summary carries the map,
    so the image cannot disagree with the recap.
  - Evidence: `npm test` 3,075 · `typecheck` · `smoke` · theme guard (literals
    down) · Progress-hub and Home Today browser checks.
  - Next: final docs/cleanup pass.

- **2026-11-29 — H4 PG14: the previous period becomes a shape, and consistency gets one too.**
  - **Ghost comparison:** Endurance draws the equal-length previous window as a
    muted bar per bucket; Muscles draws a dashed previous-**total** reference line
    behind the stack (a 19-muscle ghost stack would invent detail). Both
    `previousBuckets` align by position from the end, share the bucketing, and are
    named in the aria label; `previousRange` is the only window comparison.
  - **Consistency:** Review → Month adds a 12-week sessions bar chart above the
    Consistency Log. It counts sessions per calendar week and never scores a
    historical week against today's plan; the exact table remains below it.
  - **Tests:** endurance and muscles model/view ghost cases, the pure
    `consistencyChartHTML`, and browser assertions for the ghost bars, the dashed
    reference note and 12 chart bars.
  - Evidence: `npm test` 3,072 · `typecheck` · `smoke` · precache/theme guards ·
    Progress-hub browser check at 320/390/412 (unchanged height/overflow budgets).
  - Next: PG15 heatmap legend/caption, per-region labels, tokens and the share image.

- **2026-11-29 — H4 PG13: period totals, and the drilldown can finally answer back.**
  - **Added the row the plan specified but never shipped:** one four-cell
    summary under the range bar (Sessions · Time · Volume · Sets) from one pure
    `range-summary` model. Walks count as sessions (as elsewhere) and are named
    in the accessible label; a session without a recorded time is called out
    instead of counted as zero; an empty period shows no row. Volume opens the
    tonnage screen.
  - **Exercise drilldown:** a metric switcher (e1RM · Top load · Volume · Reps;
    Time/Weight for holds, Distance/Weight for carries) selects an existing
    per-session field, never a second calculation. Top load is the heaviest
    working set. Set records now carry `activityId`, so a record row opens the
    workout that set it.
  - **Main exercises:** the weekly sparkline exists, but it is anchored to the
    lift's all-time best with `data-peak`, not its own min/max — the previous
    "no self-scaled line" decision was right, and this keeps it honest.
  - **Body:** the band opens the entered body-fat trend in Measures.
  - Evidence: `npm test` 3,064 · `typecheck` · `smoke` · precache/theme guards ·
    Progress-hub browser check (summary row, metric switch, body-fat link,
    unchanged height/overflow budgets).
  - Next: PG14 previous-period ghost and the 12-week sessions chart.

- **2026-11-29 — H4 PG12: the body map has one owner and appears where sessions are reviewed.**
  - **The defect:** `session-recap.js` kept its own muscle-credit loop, so the
    Home body map and the recap's muscle bars could disagree; they used different
    set predicates. The finish recap and History detail showed only the bar list.
  - **One owner:** `buildSessionMuscles` is now the only reducer and uses
    `isValidWorkingSet` (warm-ups and invalid completed rows excluded). The recap
    consumes it; the map, bars and analytics cannot drift.
  - **Presence:** the recap/History Summary tab renders the same front/back body
    map on the finish recap and every saved History detail; Breakdown keeps the
    exact bar list as the text alternative.
  - **Tests:** `session_recap` (recap credits byte-match the map; strength Summary
    has a map; run-only does not) and `session_summary` stay green.
  - Evidence: `npm test` 3,049 · `typecheck` · `smoke` · workout-history browser
    check. The legend/caption honesty, per-region labels, tokens and the share
    image are PG15.
  - Next: PG13 period totals and the exercise drilldown controls.

- **2026-11-29 — H4 PG11: the Progress controls stop lying, and the share card cannot drift.**
  - **The bug:** the All / Strength / Endurance filter computed `collapsed` but the
    hub never rendered it — pressing “Strength” changed only `aria-pressed`. A
    keyboard user also lost focus on every range change, and a weigh-in-only
    athlete saw “Nothing is logged yet” above a filled Body band.
  - **Filter:** the other modality now renders as one 44px headline row
    (`collapsedBandRow`) and `expand-band` returns to All; the row keeps the
    number filtering would otherwise hide.
  - **A11y:** range/focus/grouping re-renders restore focus to the pressed chip and
    announce the change from a persistent live region outside the re-rendered hub.
  - **Honesty/cleanup:** the empty lead is gated on the composer's `hasAnyData`;
    share rows moved into `progressShareRows`/`NO_SHARE_BANDS` with a coverage
    guard (Readiness is a today read, not a ranged image); the dead
    `muscleLoadDetail` Customize switch and unused `progressSectionVisible`/
    `showRunning` were removed.
  - Evidence: `npm test` 3,046 · `typecheck` · `smoke` · precache/theme guards ·
    progress-hub browser check (collapse/expand, focus retention, announcement,
    empty lead) at 320/390/412.
  - Next: PG12 period totals and the exercise drilldown controls.

- **2026-11-29 — H4 PG10: readiness has a home, and one owner.**
  - **The bug:** clicking Check-in (or the readiness row) on Home opened the
    Recovery screen, which had no Progress path at all — it was never added as a
    band. `recovery.readiness` is classified `headline` in the tier inventory but
    was missing from the landing.
  - **Added:** a today-scoped **Readiness** band after Pulse (score, confidence,
    limiting signal, the signals that scored, the check-in action when missing,
    header → Recovery & load, `Progress · Today` detail chip). It is
    module-gated on Recovery and honours Customize (`recovery` → `readiness`
    alias preserves an old hidden choice).
  - **One owner:** `buildReadinessSnapshot` replaced Home's inline block and the
    Recovery Stats recomputation (which used week-old sleep and a different load
    source). Home, Progress and Recovery now report the same score, status and
    limiting signal; `readiness_single_owner.test.js` is the ratchet. The
    wellness-only chart is renamed **Check-in score trend**.
  - **Browser check repairs:** it hard-coded eight bands, and its Sunday-week
    expectation subtracted a day from Monday-of-week — both broke the suite on a
    Sunday, not because of this change.
  - Evidence: `npm test` 3,037 · `typecheck` · `smoke` · precache/theme guards ·
    progress-hub browser check (320/390/412, empty check-in, module off) ·
    Home Today browser check.
  - Next: PG11 focus-filter honesty and the a11y controls.

- **2026-11-28 — H2 Home: the audit, and what was actually missing.**
  - **Audit first.** Verified what Home renders, then found the gaps: the
    readiness score lived inside a detail block the collapsed (default) card
    hides; the coach line never disappeared and printed a platitude; the
    delivered ask-the-coach feature had no host element in the DOM;
    `card.score` and two `style.display='none'` lookups targeted surfaces that
    no longer existed; the dormant At-a-Glance tile registry (557 lines) was
    still shipping; the Weight quick action duplicated the bodyweight card
    while the daily check-in had no entry point on a training day.
  - **Removed:** `js/dashboard.js` + its two test files (the deprecated
    `appState.dashboardTiles` store stays for migration/compat), `card.score`,
    the dead element lookups, and the `#qaCheckin`/`#coachAnswer` orphans.
  - **Added (HM8–HM15):** readiness row on the collapsed Today card; an honest
    coach line with two working chips; Check-in quick action; session size and
    "Next up"; bodyweight corridor verdict + stale-weigh-in age (words owned by
    `metrics/bodyweight.js`); a true first-run start card (`hasAnyStoredTraining`
    is now the one owner); a rest pill that survives the tab switch from a pure
    snapshot read; and a rare, dismissible backup nudge for browser/PWA only.
  - **One owner per metric held:** guidance is advice only (the score moved to
    its row), the bodyweight verdict reuses the Progress wording, and the
    coach's new lines are words (streak-at-risk/memory), not figures.
  - **CI reliability:** `rest-timer-browser-check` judged the restored clock
    against a wall-clock allowance and failed by one display second on loaded
    runners; it now checks the persisted absolute `endsAt`. The tap audit waited
    a flat 500 ms for a custom lift; it now waits for the card.
  - Evidence: `npm test` 3,024 · `typecheck` · `smoke`; `browser:verify` at
    320/390/412 light+dark for every UI slice (each PR green before merge).
    Matrix rows HM8–HM16 carry their own evidence lines.

- **2026-11-29 — H4 close-out: docs and decisions match the product.**
  - **Corrected stale claims:** PG5 (all-lifts) and PG6 (Records) are shipped and
    P-F3 is resolved; A4's rep-range/effort mix lives in the Strength detail
    (`#strengthMixSection`), not the Main exercises band.
  - **Recorded superseded decisions:** the old plan's “Recovery keeps its footer
    link” is impossible without the footer, so it is now the today-scoped
    Readiness band (PG10); the Measures footer note is replaced by the Body band +
    Customize routes and the body-fat trend link.
  - **Ratchets:** the no-paywall scan now covers `analytics/range-summary.js`.
  - Evidence: `npm run verify` green; the browser suite covers the new surfaces.
  - Next: H4 is feature-complete for this audit; H5 strength coaching is queued.

- **2026-11-29 — H4 PG16: Recovery & Load on the design system.**
  - **The screen was legacy:** 662 lines of inline styles and raw hex per card,
    and the check-in's selected rating was read back by parsing an inline
    `style` colour.
  - **Rebuilt as a presenter:** `rec-*` components in `css/recovery.css` use
    semantic tokens only; tone classes carry ink and border
    (`--success-text`/`--warning-text`/`--danger-text`). The Overview hero is the
    same readiness snapshot Home shows; Stats reuses it. Every previous number,
    chart and section ID is preserved.
  - **Check-in:** the selected rating is `aria-pressed` markup, the sleep field
    is a labelled input, Save reads the pressed buttons, and the whole control
    set is 44px. The shared `screenTabBar` tabs now meet 44px for every screen.
  - **Evidence:** `npm run verify` green; Progress-hub browser check asserts the
    hero/ring, zero raw inline colours, 44px controls and a persisted mood value
    at 390 and 320; both recovery sub-screen checks pass. Theme literals dropped
    from 1,520 to 1,439.
  - Next: the audit programme’s remaining queued work (H5 strength coaching).

- **2026-11-29 — H3 reminders: planned-day only, two slots, and an honest streak.**
  - **Reported defects:** a rest day was announced as training (the daily path
    returned from the briefing before its rest branch, the projection line was
    rest-agnostic, and Android posted a hardcoded daily "Time to train"), while a
    missed check that ignored the master switch plus an evening streak alert that
    fired on rest days produced several prompts a day.
  - **One decision:** `js/notifications/reminder-plan.js` reads the same
    `buildTodayCardModel` Home renders, so rest / done / in-progress / no-plan are
    silent and a moved day is prompted on its real date with its own title.
    `briefingToText` no longer prints the training projection on a rest day or
    after the session is done.
  - **Two slots, one owner:** `js/notifications/budget.js` gives the morning
    reminder and the missed-session catch-up ONE morning slot and the streak alert
    its own evening slot; the Android delivered date merges into the morning slot
    and `noteMorningPrompt` tells the OS alarm to skip. The duplicate
    `checkMissedWorkout()` boot call is gone (source-guarded), and the master
    switch now gates the missed check.
  - **Android:** one OS alarm per planned date (`syncTrainingReminders`,
    `ReminderPlan.kt`), scheduled from the 14-day lookahead, cancelled on
    finish/discard/move and re-armed after boot; the fixed daily repeating alarm
    is cancelled. Re-sync fires on `app:training-changed`, `session:finished` and
    resume.
  - **Streak:** `computeStreak` counts sessions — a planned rest day is neutral,
    today is pending until logged, and rest dates resolve through the activation
    timeline + `scheduledDayForDate`; unknown history stays conservative. The
    freeze reconciler spends no freeze on a rest day and reads the one rule.
    `resolveProgramForState` moved to a leaf module so the pure streak model can
    resolve a historical program.
  - **Evidence:** `npm test` 3,115 · `typecheck` · `smoke`; Android unit tests via
    `gradle testDebugUnitTest` (CI) for the date parser/trigger/request codes.
    The on-device checklist (rest day silent, one alarm, finish-before-time cancel,
    move, reboot, master off) remains `[You]`.
  - **Next:** the closed-app rest-timer alert (G5/L-F1 device half).

- **2026-11-29 — N0a: every tap intent now has an owner.**
  - **The gap:** 100 destination states and 367 tap intents with no single
    declaration of where a tap goes. A Home insight silently jumped to
    Recovery → Stats; 11 screens were reachable by no control; the retired
    Hybrid Score screen still linked to itself.
  - **One registry:** `js/navigation/destinations.js` declares every screen and
    overlay (id, label, owner module, Back target, module gate, alias) and every
    tap intent by category — navigate (31 fixed + 4 attribute-driven), sheet
    (47), dismiss (46), destructive (15), external (29), mutate (195).
  - **The ratchet:** `tests/destination_registry.test.js` reads source in both
    directions (no undeclared control, no stale declaration), resolves every
    observed `data-context`/`data-target`/`data-page`, checks parents, owners and
    routes, and pins the 11 orphans in `DECLARED_ORPHANS` so the debt can only
    shrink. A screen linking to itself is not an entry.
  - **Evidence:** `npm run verify` green · 3,126 tests (+11).
  - Next: N0b (the crawler) then N0c (the baseline), then EX0/EX1.

- **2026-11-29 — N0b/N0c: the app is crawled, and the crawl agrees with the map.**
  - **The harness:** `scripts/tap-map-browser-check.mjs` drives Chromium from the
    four tab origins, snapshots every visible control, and taps only what leaves
    the screen (navigate / sheet / dismiss). Mutation, destructive, outbound and
    dismiss-with-no-sheet controls are inventoried with the reason — a probe that
    deletes a session tests the harness, not the app. `--surface=` bounds it.
  - **The rules:** `js/navigation/tap-map.js` is pure and unit-tested: a tab is
    judged against the face it lands on (`train/landing`, not `train`), an alias
    redirect is not a "wrong destination", a sheet must hand back the screen it
    covered (the `about:blank` dead end is a real defect class), and a control
    with no accessible name is its own finding (D8).
  - **Two registry corrections the crawl proved:** `open-activities-day` and
    `history-calendar-day` open the **day sheet**, not a new screen; and a
    settings row carries its page in `data-context`, not `data-page`, so
    `open-settings-page` resolves both.
  - **Baseline:** 35 origins · 103 taps probed · **0 defects**. Limitations are
    recorded in §24.4 rather than smoothed over (sheet identity unmapped,
    settings rows unclickable under the harness, the `training-status` load case
    absent from the fixture).
  - **Evidence:** `npm run tap:map` green · 3,141 tests (+14) · typecheck · smoke.
  - Next: N1 (the screen contract) and EX0/EX1 (the exercise library, and the
    "500 exercises" cap that claims a 5,712-entry catalogue).

- **2026-11-29 — EX0: the library stops claiming to be 500 exercises.**
  - **The defect:** the in-workout picker asked for 500 rows and printed
    **"500 exercises"** as if that were the catalogue, over 5,712 entries, with no
    way to reach the rest except guessing a filter. That is D9 (silent
    truncation) in the §24.3 taxonomy.
  - **One count:** `filterExercises` is the unsliced source; `countExercises` and
    `browseExercises` both read it, so the number printed and the rows rendered
    cannot disagree. `tests/exercise_library.test.js` pins the 5,712 total and
    the page/total relationship.
  - **Paging, not a cap:** 40 rows a page, the summary reads
    **"40 of 5712 exercises"**, and a **Show more of 5712** control adds a page. A
    search or filter resets the page, so a narrowed list never inherits the old
    depth.
  - **Evidence:** `scripts/library-browser-check.mjs` drives the real modal
    (40 → 80 → search reset → 320px no overflow) and is in `browser:verify`;
    `npm run verify` green · 3,147 tests.
  - Next: EX1 builds the standalone library screen on the same model.

- **2026-11-29 — EX1/EX3: second attempt, still blocked on CodeQL.**
  - **Hypothesis tested:** that the static import in `app.js` put the screen on the
    boot graph and caused the eight findings. The screen now loads through a
    dynamic `import()` (cached module, async handlers), the boot graph is
    unchanged, and `scripts/module-graph.mjs` still precaches it.
  - **Result:** CodeQL reports the **same eight** alerts. The hypothesis was
    wrong; the trigger is not the import mechanism.
  - **Not merged.** PR #435 is closed; the branch `ex1/library-lazy` keeps the
    work. `main` stays green.
  - **What must happen first:** a baseline decision — extend
    `.github/codeql/extensions/openhybrid-js-models` to cover the trusted HTML
    builders those five files use (`statCard`, `renderInsightsHTML`, the profile
    hero), or dismiss the eight as false positives in the security UI with a
    written justification. Both are owner decisions; neither is a line-level
    suppression in unrelated files.
  - **Tap map, still worth keeping:** 35 origins / 153 taps and two real findings
    recorded in §24.4 (a dead day cell in Year review; a History row that opens
    the list instead of the activity).

- **2026-11-29 — #430 reverted: a merged PR may not carry a failing check.**
  - **What happened:** EX1/EX3 merged while the CodeQL check was red. Every other
    check was green, and the 8 findings are in files the PR did not touch, but
    the rule is not "merge when the failure looks unrelated" — it is *never merge
    on a failing check*. The merge was the mistake, not the diagnosis.
  - **Reverted:** `2bc526b` is reverted on `main`, so `main` is green again. The
    library code survives in that commit and in PR #430 (closed).
  - **Trigger evidence:** a docs-only probe passed CodeQL, the two new exercise
    files alone passed, and the `app.js` wiring reproduced the 8 pre-existing
    findings (probes #431–#433, closed).
  - **Re-entry condition:** land EX1/EX3 only with CodeQL green on the head —
    by removing the trigger from the `app.js` wiring, or by fixing the baseline
    in a dedicated PR that changes no product code.
  - Next: the CodeQL baseline, then EX1/EX3, EX2, EX4/N7, N1 and the fix batches.

- **2026-11-30 — H1 text fit: Settings stops clipping itself (UI review Slice 1).**
  - **The defect class:** a row could hide its own content without any document
    overflow, so every existing check passed. Labels beside a segmented control
    were clamped to one line ("Previous…", "Measurem…", "Week start…"), values
    were `nowrap` + ellipsis ("No manual backup yet —…"), 3–4 option segments
    wrapped to a second line (112px Palette/Motion/Text-size rows, "Ember" on a
    third), and at 320px the back label painted over the page title. The
    component probe only rendered a 2-option segment and measured document
    overflow, so none of it was visible.
  - **The guard (written first, confirmed red):**
    `settings-components-browser-check` now renders 4-option segments, a long
    label and a long value; asserts no label/value is clipped on either axis,
    segments stay on one line at default text and inside their control at 200%,
    the control stays inside its row, and back/title never intersect. It also
    walks **every real Settings page from the registry plus the profile panel**
    at 320 and 390, default and 200% text. Before the fix it failed on 13 pages
    with 100+ clipped labels/values and 16 wrapped segments.
  - **The layout:** below 480px a wide control (segmented/stepper/slider/time/
    text/select/actions) takes its own full-width line; a summary sits under its
    label; a compact 48px toggle keeps the inline row (moving it to a second line
    made every switch a 93px form field for no gain). Labels/values wrap instead
    of clamping, and the header becomes a flex row with the back label hidden
    when the header is narrower than 22em (320px, or 200% text) and a 380px
    fallback. `tests/settings_text_fit.test.js` ratchets the declarations.
  - **Evidence:** `npm run verify` green (3,158 tests, +4); the component check
    passes at 320/390/412 on the probe and at 320/390 × default/200% ×
    dark/light across all 13 pages + profile; before/after screenshots at every
    pass are recorded in the PR. `running-analytics-check` was made
    deterministic (its 10 km fixture was future-dated on a real Monday; the
    clock is now pinned to a Wednesday so the past evidence it asserts always
    exists).
  - Next: Slice 2 (copy/format quick wins).

*(Numbered 23 but kept last: §21 was retired and §24 was appended before it. Do
not renumber — this heading is referenced across `AGENTS.md` and the log itself.)*

- **2026-11-30 — Copy truth: units, plurals and one estimate label (UI review Slice 2).**
  - **The defects were all one class:** a number reached the screen without
    the context a person needs. The Home strength card printed a raw float
    (`+5.833333333343 kg`), Measures showed `82.0` with no unit and an axis with
    no unit, History printed `1 sets / 525 kg / 58`, Review → Month printed
    `BLOCK REVIEW` twice, Pulse said "1 of 1 planned days", Integrations showed
    `10000 steps`, and VDOT was stated as a measurement on the Running hero
    while Home labelled the same figure `(est.)`.
  - **One formatter per fact:** `plural` and `formatCount` live in `js/util.js`;
    strength duration prose (`58 min`, `1 hr 30 min`) lives beside the parser in
    `js/strength/duration.js` and is used by History rows, the session recap,
    the share card and the Home week recap. VDOT's metric label is
    **`VDOT (est.)`**, so the hero, Stats card, projections heading, Hybrid Score
    signal and Home endurance card cannot disagree; a threshold-derived value is
    an estimate too (the old test that expected no label was corrected).
  - **The sweep:** every dynamic `sets`/`reps`/`lifts`/`weeks`/`muscles`/
    `sessions`/`runs` string that can be 1 now uses `plural` (History, Home,
    cockpit summary, plan schedule/progression/builder, review, share card,
    strength entity, exercise detail, profile completion). `Block Review` is one
    `<h2>` inside the card instead of an outer heading plus an eyebrow. The step
    goal is a grouped text field (`10,000`) whose save path strips separators,
    rejects <1,000 or >50,000 and reverts the field.
  - **Tests:** `tests/display_format.test.js` (plural 0/1/many/NaN, grouping,
    weight delta in kg/lbs), duration prose/parse cases, the Home fractional
    e1RM in kg and lbs, the threshold estimate label, the axis units, the
    History `1 set`/`58 min` metrics, the VDOT definition label and the real
    Settings step-goal save/revert browser flow. `npm run verify` green (3,165
    tests) and all 63 browser checks pass.
  - Next: Slice 3 (rest timer vs toast).

- **2026-11-30 — Rest timer vs toast: no message covers the countdown (UI review Slice 3).**
  - **The defect:** a first-ever set fired `Baseline set — <lift> ✓` at the
    exact moment rest started. The fixed toast (bottom 108px) sat on top of
    `#cockpitTimerBar` (bottom 100px, 70px tall), covering the clock and Skip.
    It was a congratulation for a non-record, and it taught people to ignore the
    toast channel.
  - **Removed:** the baseline toast and its `noPrior` branch; the only other
    decorative in-rest toast (`Exercise Complete! ✓`) also went — the card
    already shows DONE and the tick is the feedback. Record PR toasts remain.
  - **Measured, not magical:** `showToast()` now reads the visible rest surface
    (`#cockpitTimerBar.active`, `#homeRestPill`) and publishes
    `--toast-bottom = viewport - bar.top + 10`, so the toast sits above the pill
    at any height. CSS falls back to the old placement elsewhere; a hidden view
    or an inactive bar leaves the toast where it was.
  - **Guard:** `rest-timer-browser-check` now drives the real `showToast()` in
    the normal rest, at 200% text (a wrapped, taller pill) and in a **group
    rest**, at 320/390/412, and asserts the toast rect never intersects the bar,
    clears it by 2px and stays inside the viewport. It also asserts no baseline
    toast text appears. `tests/toast_rest_guard.test.js` is the static ratchet.
  - **Audit:** every `showToast` call in the workout flow is an action, record,
    undo or error message; the only two decorative ones were removed. PR
    announcements stay gated by `settings.livePR`.
  - **Evidence:** `npm run verify` green (3,168 tests) and all 63 browser checks
    pass (320.9s). Before/after captures at 320/390 and 390/200%.
  - Next: Slice 4 (Home safety card + Today card).
- **2026-11-30 — Home safety banner + Today fit (UI review Slice 4).**
  - **The defect:** the overtraining card measured 342px at 390×844, pushing
    the week strip to 459px and Today to 603px; the Today card's two-column
    collapsed grid then ellipsised "Monday · Hybrid Session · …" and "Bench
    Press 4×5 · Standin…" even though the card had room below. The card also
    repeated the medical disclaimer twice and presented two near-equal filled
    actions.
  - **One-row escalation:** `<details>` summary (icon, headline, "Tap for the
    signals and what to do", chevron) with the advice, signal chips and actions
    inside. One filled action (`Apply deload week`); `I understand` is a quiet
    44px text action. The advice keeps the single "This isn't a medical
    diagnosis." line; the duplicate footer is gone. Signal chips use
    `--danger-text`/`--warning-text`, not raw light-red literals.
  - **Today below 430px** is a single column: head → action → readiness, with
    title/meta/compact preview wrapping instead of ellipsising. At 390 with a
    warning, Today's bottom is **539px** against a nav at 754px.
  - **Guard:** `home-today-browser-check` gained a deterministic warning fixture
    (weekend load feeds the EWMAs, no session today so the state stays ready),
    asserts the banner is one row, the disclosure starts closed, exactly one
    filled action, both actions 44px, the disclaimer once, no clipped banner or
    Today text, and Today fully above the nav at 390/320; 200% text has no
    clipping. Ready/rest/in-progress/completed/no-plan/first-run text fit is
    asserted too.
  - **Evidence:** `npm run verify` green (3,168 tests) and all 63 browser checks
    pass (373.7s). Before/after at 390 dark/light, 320 dark, 390/200%.
  - **Discovered:** at 200% text the seven-day rail's date labels collide, the
    week range truncates and the four bottom-nav labels overlap — recorded for
    the type-scale slice, not fixed here.
  - Next: Slice 5 (one definition of "done this week").
- **2026-11-30 — One definition of "done this week" (UI review Slice 5).**
  - **The defect:** the same moment read three ways. The review caught Home at
    "1 / 6 done", Plans at "0 of 6 sessions done this week" and Pulse at "1 of 1
    planned days" for one state. In the cross-surface fixture (Monday ticked but
    not Finished, a Tuesday walk, a Wednesday run on a lifting day, Friday
    Finished) Home said **"4 / 5 done"** because any slot counted the walk and
    the run, Plans said **"1 of 5 sessions done this week"** because only Finish
    counted, and Pulse said **"4 of 4 planned days"** because any session
    counted — and the singular read "1 of 1 planned days". A planned lifting day
    with a walk was green on Home and red nowhere; Week in Review scored the run
    as the planned lift.
  - **One owner:** `js/analytics/plan-progress.js` (`plannedDayProgress`) is the
    modality-aware rule. A planned lifting day needs strength work, a run day
    needs a non-walk run, a hybrid day needs either required component. Walks
    never satisfy a run; a run never satisfies a lifting day. `logged` is
    required work; `finished` is the explicit Finish lifecycle (a run-only day is
    finished by its saved run). `evaluateSessionCompletion` now returns
    `requiredLogged` beside `anyLogged`, and `isRunWork` is the one run/walk
    predicate.
  - **Copy, each naming its basis:** Home's rail shows **"2 of 5 logged"** and
    **"1 of 5 finished"** (the second line quiet); below 360px the badges stack
    under the nav so the week range no longer truncates. Plans says **"1 of 5
    sessions finished this week"**. Pulse says **"2 of 4 planned days logged"**
    (planned days elapsed; singular fixed) and resolves moved days through
    `scheduledDayForDate`. Week in Review's bar is **Planned days logged**, with
    its fraction and percentage on the same elapsed denominator — a Wednesday no
    longer prints "33% · 1 of 5".
  - **Also routed:** `home/dashboard-model.js` `planDone` now uses
    `requiredLogged`, so a walk on a lifting day no longer suppresses the
    coach's "log a few sessions" prompt. Home's Today card no longer marks a
    planned run day completed by a walk (or a lifting day by a run): the planned
    session stays startable and the meta names the banked work.
  - **One classifier:** `classifyPlannedSession` moved to the dependency-free
    `js/workout/planned-session.js`, and `schedule/week.js` `hasPlan` now reads
    it. The old local regex called "No structured run" a training day and
    "Recovery walk" a Run Day; both now read rest, while "Recovery run" and
    "Run/walk intervals" stay run days.
  - **Guards:** `tests/cross_surface_weekly_progress.test.js` renders Home, Plans,
    Pulse and History from one fixture covering ticked-not-finished, a walk on a
    run day, a run on a lifting day, a missed day, a finished session, a saved
    run, a hybrid day, a moved day, and 0/1/many planned days;
    `tests/weekly_review.test.js` pins the midweek/empty denominators,
    `tests/dashboard_model.test.js` the walk rule, `tests/home_today_card.test.js`
    the four Today-card modalities, `tests/week_view.test.js` the Home recap
    title and `tests/week_schedule.test.js` the shared classifier. `home-today-browser-check` asserts both Home bases and that the
    range is not clipped at 320/390/412;
    `plans-active-banner-browser-check` asserts the finished sentence.
  - **Evidence:** `npm run verify` green (3,184 tests) and all 63 browser checks
    pass; before/after at 390 dark/light and 320 dark/light, plus 200% and the
    empty state.
  - **Discovered:** the Plans ring shows **0% of the plan complete** immediately
    beside "1 of 5 sessions finished this week"; the scope is only in its
    `aria-label`, so the two percentages can be misread as one. Recorded in
    `docs/UI_REVIEW.md`, not fixed here.
  - Next: Slice 6 (History hierarchy + hybrid titles).

<!-- Moved from the ten-entry session log on 2 Dec 2026. -->
- **2026-11-30 — History reads in the right order, and a strength-only day stops claiming its run (UI review Slice 6).**
  - **The defect:** opening a finished workout put a full-width filled
    **"Repeat this workout"** above the date; the back control was an uppercase
    blue pill; at 320 the session title ran under the `•••` menu; the 326px body
    map pushed LIFTS below the fold; and a strength-only record of a hybrid day
    was titled **"Push A + Easy Run"** with no run. The list's metrics were
    already labelled and plural ("1 set · 525 kg · 58 min") by Slice 2, but at
    320 the wrapped row read "1 set 525 kg 58 min" with no separators.
  - **Hierarchy:** the sticky bar now names the destination (History) with a
    44px chevron; the session title is the first content heading, followed by the
    date, type badge, exercise summary, a quiet **Repeat · Share · Edit** action
    row, the tabs, stats, LIFTS and a folded muscle map. `•••` keeps Save as
    routine and Delete only. Repeat is still one tap.
  - **Hybrid titles:** `strengthSessionTitle` drops only run-shaped segments
    ("Intervals + Arms" → "Arms", "Lower A + Cardio" → "Lower A") when the
    blueprint prescribes a run that the record did not log; a logged run keeps
    the hybrid title, and a heavy-day "+" title ("Chest + Back") is untouched.
  - **Layout:** at ≤380px the wrapped metric row gets `·` separators; the hero's
    List | Calendar toggle wraps instead of escaping the card at 200%; recap stat
    tiles use a `rem` minimum so 200% text yields fewer, wider tiles; a long
    imported name lives in the content, never in the sticky bar.
  - **Guards:** `tests/activities.test.js` pins the title rule (including a walk
    that must not count as the run), `tests/session_recap.test.js` pins the
    History options (title/actions/subtitle/folded map vs the finish recap), and
    `history-browser-check` drives 390/320/200%, the long imported title, the
    collapsed map, the action row and the metric separators; the share/edit/
    repeat paths moved to the action row in `edit-saved-browser-check`.
  - **Evidence:** `npm run verify` green (3,189 tests) and all 63 browser checks
    pass; each local run had one 180 s timeout retry under the 3-worker pool (a
    different check each time — finish-review, then theme-visibility). Both run
    in ~18 s standalone and pass on retry: container contention, not a product
    failure. Before/after at 390 dark/light, 320 dark, 200% and a long title.
  - **Discovered:** at 200% the History search placeholder ellipsises (a hint,
    not a value) and a very long session name occupies most of the first screen
    in the content; both are honest and scroll, recorded for the type-scale
    slice.
  - Next: Slice 7 (cockpit noise).
- **2026-11-30 — The cockpit stops repeating itself (UI review Slice 7).**
  - **The defects:** the first-time baseline sentence appeared as both the why
    line and the history line (the dedupe compared the why line only with the
    diagnostic message); the day strip clipped its edge chips without a fade;
    the gear and Quick start stacked as separate right-aligned rows; the move
    context and live score were two blue notice cards; the ungrouped superset
    control read "SS+"; and `LOG` wore a button background.
  - **One sentence, once:** `buildExerciseCard` compares the history line with
    every explanation line actually shown, punctuation- and case-insensitively,
    and drops the duplicate. Distinct why/history lines still both render.
  - **One header row:** the day badge, gear and Quick start are one row that
    wraps as a unit below a wide title. The day strip fades only an edge that
    hides more days (`is-scroll-left/right` from scroll position, updated by a
    passive listener), so a centred day no longer looks broken either way.
  - **One notice card:** `#cockpitNoticeCard` holds the move context and the live
    score as stacked lines (a divider only when both exist); the active-session
    CSS hides the card as a whole.
  - **Plain status:** `LOG` is 0.64rem uppercase text with no background, border
    or radius; the tick is still the only completion action. The ungrouped
    superset button is a 44px chain-link icon (`icon('link')`) with the existing
    "Add this exercise to a superset circuit" name; a grouped circuit keeps its
    letter/count.
  - **Guards:** `train-landing-browser-check` asserts the one row, one notice
    card, plain LOG, icon-only superset control, the start fade and both scroll
    ends, plus a non-today day that merges both notice lines; template tests
    pin the dedupe (once / distinct lines / SS+ gone).
  - **Evidence:** `npm run verify` green (3,192 tests) and all 63 browser checks
    pass. The local 3-worker run hit two 180 s retries (safe-area,
    theme-visibility) and passed on retry — container contention, not a product
    failure. Before/after at 390 dark/light, 320 dark, 200%, a non-today merged
    notice and a first-time card.
  - Next: Slice 8 (one visual language).
- **2026-11-30 — One visual language, and the dead settings rows go (UI review Slice 8).**
  - **The defects:** History rows, Home quick actions, the quick-start sheet,
    onboarding choices and the plan week used emoji beside the app's stroke
    icons; Customize rendered a green switch while Settings rendered a cyan one;
    the Progress gear opened Units; Settings advertised Changelog, Feedback and
    Strava rows that only said "Not available yet"; Health Connect data toggles
    stayed live while "Not connected"; resets all wore danger red; the workout
    picker's full weekday collided with the title; and the reminders permission
    message was a grey footnote.
  - **One icon set:** History (run/dumbbell), Home quick actions
    (heart/dumbbell/history), quick start (dumbbell/run/walk/clock), onboarding
    goals (dumbbell/bolt/run/seed/trophy), plan day types
    (dumbbell/run/shuffle/moon), the running timeline and the run card all use
    `icon()`/`data-icon`. `walk`, `moon`, `shuffle`, `seed`, `link`, `copy`,
    `folder` and `tag` joined the set. A run copy's leading emoji is stripped by
    `stripLeadingEmoji`, so the plan shows one icon, not two.
  - **One switch:** the Customize sheet now renders `.s-switch`, the same cyan
    control as Settings; the old `.settings-switch` CSS was removed rather than
    aliased.
  - **One meaning for a gear:** the Progress shortcut is now a scale icon; it
    still opens Units (ST4), and the gear convention is intact.
  - **Honest settings:** the dead About/Strava rows are gone; the Watches page
    carries the FIT import itself; the step goal reads `10,000`; Health Connect
    data toggles are disabled with "Connect Health Connect first." until
    connected (in place after connect/disconnect); permission-blocked reminders
    render a warning row with an **Allow notifications** action; and page resets
    are neutral because they are undoable — red stays for delete-all.
  - **Picker:** three-letter weekday labels replace full names, so the column
    no longer collides with the session title; the icon-only weekdays are
    `minmax`-safe.
  - **Re-measured, already fixed:** the Measures headline/axis unit, the
    `10,000` grouping (Slice 2), the VDOT `(est.)` (Slice 2) and the day-strip
    fade (Slice 7) needed no change; the Block Review card renders one heading in
    the current code.
  - **Guards:** `settings-nav-browser-check` pins the disabled Health Connect
    toggles + reasons, the Watches import, no dead rows, the step goal grouping
    and the permission warning; `customize-browser-check`, `history-browser-check`,
    `progress-hub-browser-check`, `core-ergonomics-check` and
    `train-landing-browser-check` cover the switch, icons, scale shortcut and
    picker; template/unit tests pin the dedupe, emoji strip and permission state.
  - **Evidence:** `npm run verify` green (3,195 tests) and all 63 browser checks
    pass. The local 3-worker run hit two 180 s retries (settings-navigation,
    active-program-edit) and passed on retry — container contention, not a
    product failure. Before/after at 390 dark/light and 320, plus Settings pages
    and the onboarding goal step.
  - Next: Slice 9 (honest analytics + light body map).
- **2026-11-30 — Analytics stops speaking in acronyms and the light map becomes visible (UI review Slice 9).**
  - **The defects:** derived running scores (VDOT was fixed earlier; threshold
    HR, economy, endurance score and race projections were not) read as measured;
    Recovery led with **Form (TSB)** / **Load ratio (ACWR)** and repeated the
    readiness status as a 28px headline under a ring that already said it; muscle
    volume read **"30.7 credited sets"** and **"4.0 credits"**; tonnage compacted
    to **"3.4t"**; and the light body map was pale blue on white with white
    seams.
  - **Labels:** every derived running metric label ends `(est.)` (one test pins
    the five). Recovery's cards are **Training stress balance** and **Recent
    load ratio**, with `TSB · …` / `ACWR · …` as the sub-labels. The duplicate
    status headline is gone; the ring carries `role="img"` and an
    "Readiness N out of 100 · status" label, and its SVG is aria-hidden.
  - **Units:** `formatVolume` now always returns grouped kilograms
    (`14,650 kg`), never `t`; the tests and browser checks that pinned `14.7t` /
    `1.0t` were updated. Muscle volume displays rounded **weighted sets**, and
    the Progress info disclosure explains the 1.0 / 0.5 / 0.25 credits.
  - **Light map:** the light heat ramp is a solid `#fdba74 → #c2410c` ramp on a
    `#bfcad8` base (1.54:1 on surface-2) with a `#334155` seam; the dark ramp is
    unchanged. `theme_contrast` checks the token contrast and ramp direction,
    and `progress-hub-browser-check` reads the real computed fill/stroke in light
    mode.
  - **Guards:** `recovery-metric-browser-check` asserts the plain labels, the
    abbreviation sub-labels, exactly zero duplicate status headlines and the
    ring's accessible label; `running_metric_detail` pins the five `(est.)`
    labels; `muscles_view` pins weighted sets; `volume_format`, `pulse_view`,
    `weekly_review_view`, `progress_share_card` and the Progress hub carry the
    kilogram values.
  - **Evidence:** `npm run verify` green (3,197 tests) and all 63 browser checks
    pass; before/after at 390 dark, Recovery/VDOT/Muscles/Muscle-load, the light
    body map and tonnage tiles.
  - Next: Slice 10 (type scale floor).
- **2026-11-30 — The type scale gets a floor, and 200% text stops colliding (UI review Slice 10).**
  - **The defects:** the app's reading text bottomed at 9.6–12.2px. The Home
    greeting was 10.6px, Progress band eyebrows 9.9px, range chips 10.9px,
    Settings values 12.2px and History dates 10.6px. At 200% text the seven rail
    dates collided, the range truncated and the four bottom-nav labels
    overlapped.
  - **Floor:** `--text-xxs`/`--text-xs` are 12px and `--text-sm` 13px. The named
    surfaces now use the floor: Home greeting/rail/Today/quick actions, Progress
    band eyebrow/sub/range/legend/summary, Settings group labels/values/
    footnotes, History rows/metrics/dates, cockpit target/status/column headers.
    Uppercase tracking on small labels dropped from 0.09–0.11em to 0.06em.
  - **200% layout:** the four nav labels are fixed at 12px (a 4-up tab bar cannot
    carry 24px labels without overlap); page text and controls still scale. The
    Home rail is an `em` container query: at large text the head wraps its
    badges over the range, the seven cells become a horizontal scroller with
    4.5rem cells and an edge fade, and `ResizeObserver` re-centres today when
    the text size changes. The range no longer truncates.
  - **Guards:** `tests/type_scale.test.js` pins the named selectors and the three
    type tokens; `home-today-browser-check` adds a real 200% Home pass (rail
    scrolls, no cell overlap, today visible, range unclipped, nav labels ≥12px
    and non-overlapping, no horizontal overflow). Settings/History/Progress
    200% checks still pass.
  - **Evidence:** `npm run verify` green (3,199 tests) and all 63 browser checks
    pass (one 180 s retry on theme-visibility, container contention). Before/
    after at 390/320 and 200%, plus 390 light.
  - **Discovered:** the remaining ~500 badge/chart-tick declarations at 10–12px
    are the review's explicit exemption; plan-card metadata should migrate to
    `--text-xs`/`--text-sm` in a later pass.
  - Next: Slice 11 (logging speed).
- **2026-11-30 — Logging gets its speed back: the next field is already focused (UI review Slice 11).**
  - **The defect:** P2's real cost is keystrokes and focus, not taps. After a
    tick the caret stayed on the checkbox, so every set needed a reach back to
    the weight field; the numeric keyboard's action did nothing.
  - **Tick advance:** `focusNextSetRow` focuses the next unticked weight field in
    the same exercise. It takes the IMMEDIATE next unticked row, so a row with
    typed numbers but no tick is never skipped; ticked rows are skipped. The
    completed card stays expanded for the per-set RPE pad, so the advance is
    deliberately exercise-local.
  - **Keyboard next:** every weight/value input declares
    `enterkeyhint="next"`; Enter walks weight → value → the next unticked set,
    and the last value lands on the tick. No new persisted state.
  - **Measured:** `tap-audit-browser-check` reports `characters typed` and
    `fields auto-advanced` for the log flow (3 chars, 1 advance, next row 1) and
    still holds the 1-tap budget. `lg2-keyboard-browser-check` asserts the next
    hint and the real weight → value → next-row focus sequence.
  - **Evidence:** `npm run verify` green (3,199 tests) and all 63 browser checks
    pass (one 180 s contrast-audit retry, container contention).
  - **Discovered:** cross-exercise auto-advance is not done; it would need the
    completed card's RPE pad to move or a separate "next exercise" action.
  - Next: Slice 12 (plate math in the weight field).
- **2026-11-30 — Plate math answers at the weight field (UI review Slice 12).**
  - **The defect:** the per-side build existed only as an optional line
    (`showPlateHints`, default off) and the plate sheet, so the common question
    ("I want 100 total — what goes on each side?") required leaving the field.
  - **One line, two modes:** typing a total now fills the row's `.set-plate-line`
    immediately. `settings.showPlateHints` keeps that same one line visible on
    every set (ghost targets included) instead of being the only way to see it.
    `plateLineVisible` owns the matrix: an entered total answers until the set is
    ticked, a ghost target answers on focus, and a completed set is history
    unless the persistent setting is on. A focus move within the row
    (weight → reps) keeps the answer; leaving the row hides the transient one.
  - **Honest scope:** only a standard barbell carrying a weighted load. EZ-bar,
    dumbbell, machine and custom lifts are excluded by the catalogue equipment,
    and a bodyweight/assisted/banded row is excluded by `data-load-mode`, so a
    banded set never borrows bar math. The active profile's bar/plates/counts
    are the only source; a capped rack still reports its shortfall.
  - **Readable at 320:** the line starts under the WEIGHT track and runs to the
    end of the row, wraps (`overflow-wrap: anywhere`) and is 12px (the old
    0.64rem clip is gone). `.set-entry small` (back-off and per-side hints) now
    wraps too instead of ellipsizing its tail.
  - **Evidence:** `npm run verify` green (3,204 tests) and the full 63-check
    browser suite; `set-row-browser-check` drives real typed/ghost/ticked states
    at 320/390 and measures font size, clipping and row overflow. Visual pass at
    320/390, default/200% text, dark/light, idle/typed/shortfall/ghost/persistent.
  - **Discovered:** the cockpit's 5-column header labels run together at 320
    ("PREVIOUSWEIGHTVALUE") and collide at 200% text; the PREVIOUS value also
    clips at 200%. That is a row-wide text-scaling defect, not plate math, and is
    recorded in `docs/UI_REVIEW.md` for a later slice.
  - Next: the UI review's twelve slices are complete; the remaining P-items are
    recorded in `docs/UI_REVIEW.md`.

- **2026-12-01 — The cockpit set table breathes at 320 and 200% text (Slice 12 discovered fix).**
  - **The defect:** the five-column header labels ran together at 320
    ("PREVIOUSWEIGHTVALUE") and collided at 200%, and "62.5×8" clipped in the
    60px PREVIOUS track.
  - **The shape:** `.set-rows` is one container; at ≤18em (320, or any 200% text)
    the same five cells stack into SET + PREV + DONE / WEIGHT + VALUE, with the
    tick in the one DONE column. 390/412 default keep the single-line table. The
    caption is a fixed 12px legend (`PREV`, `DIST`) while the inputs scale; a role
    chip gets its own line only when present.
  - **Why stacking:** the weight track was 48px at 320, and a 200% PREVIOUS value
    needs ~90px. The two-line shape gives the weight 132px at 320 and 158px at
    390 (200%) without adding a sixth column.
  - **The 200% pass also exposed three adjacent overflows, now fixed:** the idle
    cockpit's Back to Train pill (324px under wide Linux metrics) caps at 100%
    and wraps its label; the run card's title/type badge wraps; and the exercise
    card header lets its name/status wrap via a `cockpitCard` query (≤14em) so
    the link/gear stay inside the clipped card. The 320/200 page is 320px wide
    under DejaVu metrics (was 340).
  - **Evidence:** 3,205 tests and all 63 browser checks; `set-row-browser-check`
    now drives 320/390/412 at default and 320/390/768 at 200% and asserts no caption
    collision or clipping, no row overflow, an unclipped PREVIOUS/weight/value,
    the stacked/single-line `grid-template-areas`, and 27.2px data under a 12px
    caption. Visual pass at 320/390, dark/light, default/200%, and
    empty/filled/PR/error/role/distance states.
  - **Discovered:** an invalid typed weight (e.g. -50) is copied into the next
    row's ghost because `syncNextRowGhost` accepts any truthy value; the tick
    correctly refuses it, but the suggestion is wrong. Recorded in
    `docs/UI_REVIEW.md`, not fixed here.
  - Next: the remaining P-items recorded in `docs/UI_REVIEW.md`.

- **2026-12-01 — Backup import: preview it, merge it, and let the picker see it (Section 0).**
  - **Diagnosis:** the web chain was not broken — driving the real file input in
    Chromium showed preview → confirm → write → reload working for a current
    envelope, a legacy raw state and an old schema. The defect was the PICKER:
    `accept=".json"` reached Android as `application/json` only, so OEM document
    providers that label a backup `application/octet-stream` or `text/plain`
    greyed out the one file a user cannot afford to be unable to open. Replace-only,
    a 25 MB wall whose message never named the size, and a snapshot that could
    not leave the device were the rest of the gap.
  - **Picker:** `.json` now offers `application/json`, `text/plain` and
    `application/octet-stream` in `render.js`, `index.html` (onboarding and plan
    import) and Android `FileChooserTypes.kt`; the parser decides what a file is,
    never the MIME. `MAX_IMPORT_BYTES` is 60 MB and the refusal names the real size.
  - **Merge:** `js/state/import-merge.js` (pure): logged working sets are never
    replaced by fewer, a date is an identity (an existing weigh-in/measurement/
    photo date wins, exactly like the CSV importers), an id is an identity with
    newest-timestamp-wins and **current-wins on a tie**, settings fill only where
    the current value is empty (a fresh device adopts the file; a chosen value
    stands), and a numeric week from another `activationId` is filed as
    `arch:merge:<tag>:<key>` — deterministic, so a repeated import is a no-op and
    another run never leaks into today's cockpit. The active week/program/
    activation are never moved; Health Connect stays a device grant.
  - **UI:** `js/settings/import-sheet.js` is one managed modal — preview facts,
    Merge / Replace (typed `REPLACE`), a locked busy state, then added/updated/
    skipped/failed with a downloadable error log and the downloadable pre-import
    snapshot. Settings → Data gains **Download previous import backup**. The
    envelope carries `schemaVersion` beside its own `version`, and a legacy state
    with `currentWeek: 0` is no longer refused (presence, not truthiness).
  - **Evidence:** `npm run verify` green (new tests: merge semantics, round-trip
    and re-export stability, the sample fixture, extended validate/route cases)
    and all 64 browser checks pass, including the new
    `backup-import-browser-check` (real file input; merge, no-op re-import,
    replace, cancel-writes-nothing, corrupt refusal, 44px and 320px light).
    Visual pass at 390/320, dark/light, default and 200% text.
  - **Device step `[You]`:** import `tests/fixtures/openhybrid-sample-backup.json`
    on the phone (and in the installed PWA). Section 1 starts only after it lands.
  - Next: IM1 Body band (EMA trend line, All weigh-ins, Structural balance,
    Journal, Tools) — §17.4.

- **2026-12-01 — The backup that said "failed validation" now imports, and says why when it cannot.**
  - **Report:** a real device import ended in "File structure failed validation."
    — the refusal path in `validateImport`, before anything was written.
  - **Cause:** the validator refused the WHOLE file for any record-level shape
    problem (`bad-week`, `bad-program`, `bad-bodyweight`, `bad-routines`,
    `bad-settings`, `empty-weeks`), and `importReasonMessage` named none of them.
    A legitimate older backup was therefore both rejected and undiagnosable —
    the opposite of §0's "map missing fields to sensible defaults rather than
    rejecting the file".
  - **Fix:** the two jobs are now separate. REFUSE only what cannot be a backup
    or must never be adopted — non-object, reserved `__proto__` key, no
    `currentWeek`, no `weeks` map, newer schema, oversize. REPAIR everything
    else record by record (`repairImportedState`): a non-object week, a day that
    is not a lift map, a lift whose sets are not a list, a non-object set, a
    non-list `runSessions` day, a notes/gymStats map written as a string, a
    program with no days, a collection written as an object, an undated
    weigh-in, `settings` as an array. Every drop is counted as `failed`, listed
    in the downloadable error log, and the readable rest imports.
  - **Also:** an empty `weeks` map is a valid state (a fresh device's export) and
    is no longer "unrecognised"; `importReasonMessage` names each remaining
    refusal in plain English instead of one generic sentence.
  - **Evidence:** `npm run verify` green (3,250 tests); the import browser check
    gained a legacy-shape case — a string-set lift, string `notes`, string
    `runSessions`, an undated weigh-in and non-list collections — proving the
    readable records import while the unreadable ones are reported. Full browser
    suite green (64/64).

- **2026-12-02 — Local integration: safety, polish, hybrid balance and the Exercise Library.**
  - **Backup safety:** reserved object keys are refused at any nesting depth;
    newer export-envelope versions are refused before preview; malformed GPS
    routes are repaired with bounded issue details visible in the preview,
    result and error log.
  - **Workout polish:** History's search hint fits at 200% text; next-set ghosts
    follow set validation; the Plans ring visibly labels its whole-plan scope.
  - **Hybrid balance:** any timed non-walk session without RPE switches the
    comparison window to measured minutes. The 58-minute lift and 40-minute run
    display Balanced, 59%/41%, by time; walks stay outside the split.
  - **EX1/EX3:** the pushed Train library, search/count, filters, favourites,
    custom exercises, 40-row paging, near matches, and both Train/picker entry
    points are shipped in the local integration branch. Custom exercise imports
    are repaired and merged by name.
  - **CodeQL:** the eight XSS-through-DOM findings were real. Their rendering
    sinks now escape text and attributes and validate colours; local CodeQL
    reports zero findings for that query.
  - **Combined-branch verification:** `npm run verify` passed, including
    typecheck, precache, workflow and theme guards, all 3,287 tests, and smoke.
    `npm run browser:verify` passed all 64 real-Chromium checks in 480.9s; one
    Settings check passed on its automatic retry.
  - Next: EX2 (per-exercise detail), EX4 closeout, regenerate the complete
    tap-map audit, then run the Android/device check.

- **2026-12-02 — EX2: a library row opens the lift’s own best, last performed and the route to Progress.**
  - **The screen:** a library row now opens `#trainExerciseScreen`
    (`train/exercise`, parent `train/library`), a pushed face reached by the new
    `open-exercise-detail` intent. Back to Exercises repaints the list with its
    search, filters and page intact and returns focus to the row that was
    opened. The detail shows the all-time best working set and last performed
    session from `buildExerciseDetailModel(..., { range: 'all' })` — the
    Progress model, not a second PR rule — then a single **Open in Progress**
    action into the existing `progress/exercise` drilldown.
  - **Honest edges:** a rescued pre-catalogue `exerciseStatForName` maximum is
    **Best estimated 1RM**, says its individual sets are not stored, and gets no
    invented last date or dead Progress link. No history says "No completed sets
    yet" (no `0 kg` best, no PR). An unreviewed catalogue entry says its form
    guide is not reviewed yet and offers none; a custom name is sanitised, says
    it has no catalogue guide, and still uses its exact-name history.
  - **One badge, one boundary:** `js/exercises/pr-label.js` is now the only PR
    badge for the library and the picker. It converts canonical kilograms before
    naming the unit (a 100 kg maximum read "100lbs" at 2.2 lb/kg). The Progress
    drilldown's top-set text is rounded at the display boundary, so a 100 kg set
    reads `220.5lbs × 5`, not `220.46226218487757lbs × 5`.
  - **Evidence:** `tests/exercise_library_detail_model.test.js` (best/last,
    aliases, hold/carry, rescued best, lbs, custom, unreviewed),
    `tests/exercise_library_detail_view.test.js` (empty/legacy/unreviewed
    honesty, escaping, units, no duplicate facts), `tests/exercise_pr_label.test.js`
    (one converted badge) and `scripts/exercise-detail-browser-check.mjs`
    (stored history → Progress, Back + focus, empty/legacy/unreviewed states,
    guide over detail, 320/390, 200% text, light/dark, 44px). `npm run verify`
    passed and all 65 real-Chromium checks passed; two checks (home-today and
    move-day) hit the 180 s ceiling and passed on retry — container contention,
    not a product failure. Visual review covered the detail at 390 dark, 390/320
    light, empty, legacy and 320 at 200%.
  - Next: EX4 (closeout ratchets), regenerate the tap-map audit (its script now
    recognises `train/exercise`), then the Android/device check.

- **2026-12-02 — CI sharding (Phase 1), PR #459.**
  - `scripts/lib/browser-check-inventory.mjs` owns the 65 browser checks,
    their measured duration weights and timeout ceilings. Three independent
    runners receive deterministic, balanced shards (797.6s / 790.9s / 796.9s
    predicted check work). Static checks run once; the aggregate `Web verification`
    gate validates coverage exactly once and requires every shard and static check to pass.
  - **Measured on GitHub Actions:** PR #458's single web job (run `46809854915`)
    was 18m 46s including setup. PR #459's run `46815079775` spans 7m 30s from
    the first web job to aggregate completion (60% less elapsed time, 2.50× speedup).
    Browser-only shard elapsed times: 396.7s (22 checks), 299.7s (21), and
    334.4s (22); all passed at concurrency 2 with no timeout retry. The sum is
    1,030.8s of browser runner time (not elapsed parallel wall clock).
  - **Runner-time tradeoff:** the three browser jobs used 7m 16s, 5m 32s and
    6m 7s including setup; static used 1m 37s and aggregate 11s. Their summed web
    job time is 20m 43s, up 1m 57s (10.4%) from the former 18m 46s web job.
    Adding Android gives 22m 39s versus the former 20m 50s for required
    verification. These are measured job durations, not rounded billing data.
  - The disabled GitHub Pages workflow is retired; Cloudflare still deploys the
    staged web root. Android, Semgrep and signed release verification remain gated.
    The private Semgrep scan and Cloudflare preview passed on the measured PR head.
  - The final PR head (`be13018`, run `46816400319`) passed all required checks
    again in 6m 34s web elapsed time. Squash-merged as `6c0a9d7`.
  - Next: EX4 closeout and the complete tap-map audit.

- **2026-12-02 — EX4 closeout and an honest navigation audit.**
  - Confirmed catalogue count/paging, custom-name and view escaping, detail
    and media provenance coverage in the existing owners. Added a regression
    for more than 40 custom exercises and a guard requiring the picker,
    library and detail browser checks exactly once in the shared inventory.
  - The crawler now recognises History detail separately from its list,
    resolves the canonical Bench Press exercise name, closes History before
    opening another origin, and distinguishes reached from attempted origins.
    The registry records the existing date-filtered History and Edit sheet
    behaviour accurately. No athlete-facing behaviour or media was changed.
  - **Evidence:** `npm run verify` green; the refreshed 390px tap map reached
    28/39 attempted origins and classified zero defects across 181 actual
    probes (the original count of 223 included non-probe outcomes);
    68 controls were declared but not probed. Both exercise-library faces
    were reached. The 11 unreached origins and other limitations remain
    explicit N1 backlog, not claimed coverage.
  - Next: navigation coverage/fixes, then dead code and documentation hygiene
    as its own gated pass, followed by real Android device testing.

- **2026-12-02 — Navigation and repository consolidation.**
  - The full crawl now reconstructs all 47 live origins via the actual
    navigation controls, distinguishes Strength Stats and muscle/exercise
    detail, maps managed sheet roots, and does not count disabled/unreachable
    controls as successful taps. Required browser verification includes the
    bounded origin check; it reached all 47 in 36.4s locally. The complete
    local crawl returned 348 actual taps, zero classified defects, zero
    unclickable controls and zero origin failures; 102 declared controls and
    two disabled controls were not probed.
  - Confirmed and fixed: the Home load-warning destination is named and gated;
    Settings Back names the real previous page and uses per-document history
    (fresh links return to Settings); Plans tab always returns to its index
    while detail Back preserves Browse filters; successful import leaves
    Settings closed over History. Browser checks cover the changed paths.
  - **Hygiene:** removed the unreachable Plans cover-card and retired Hybrid
    Score hero renderers, their unused CSS, stale Plans intents, one obsolete
    touch-target exemption and unused helpers. The live text-first row carries
    the escaping/facts tests; the score's compatibility detail and calculations
    are retained. The first-party runtime graph has an explicit build/test-only
    allowlist; no persistence, migration, Android bridge or legacy route
    was deleted. Reconciled the entry docs instead of rewriting historical
    audits, tightened theme ceilings and linked the existing device checklists.
  - **Evidence:** `npm run verify` green on the consolidated tree; all 66
    required browser checks passed in 687.5s at concurrency 2 (the existing
    volume-guide check timed out once and passed on retry). The new required
    origin gate passed in 44.5s within that run. The final CSS contrast rerun
    measured 1,127 text runs across five themes with no findings; the offline
    performance and tap-budget checks passed. Android hardware still requires
    the device owner; no hardware result is claimed. Next: review/merge this
    local branch and run the linked real-device gate before expanding features.

- **2026-12-03 — Experience-first UX0/UX1: the active workout leads with the current lift.**
  - **Direction:** feature expansion pauses; the active strength workout is the
    first experience slice. The openGym demo was observed as a behavioural
    benchmark only — no code, assets or media copied.
  - **UX0:** `scripts/lib/synthetic-athlete.mjs` builds a deterministic, entirely
    fictional athlete: four progressive weeks with captured rep targets, a
    current week of blank rows, a dated PR, six weigh-ins and hybrid lift+run
    days. The real engine reads it and returns a genuine load-up suggestion;
    `tests/synthetic_athlete.test.js` pins all of it. Real storage is untouched.
  - **UX1:** the open card gains a focus block — reviewed form still (where one
    exists), the engine's next-load suggestion and rationale, last performance,
    one **Use** action that fills blank rows without completing them, the
    existing **Log all**, a card/session progress bar, a next-set cue, and a
    named exercise rail. All advanced controls stay in the set/options sheets.
    `js/workout/exercise-focus.js` is presentation over the existing engine,
    history and prescription owners.
  - **Fixed while driving it:** Start/re-render opened two exercise cards at
    once; the previously-open card now owns the accordion. The active card is
    scrolled under the measured sticky band, so its name survives at 412px.
  - **Evidence:** `npm run preflight` passed on the final tree — `npm run verify`
    green (3,361 tests) and all 67 required browser checks passed in 693.3 s
    (4 timeout retries, no failures). The new `ux-active-workout-browser-check`
    passed in 47.6 s within that run at 320/390/412 dark, 390 light, 320 at
    200% text, covering form guide, suggestion → explicit fill, tick/next
    focus/rest/rail/progress, named navigation, options, resume, offline
    precache and a hybrid day. Before/after screenshots are in
    `docs/screenshots/ux1-*`.
  - Next: owner review of UX1, then the real-device gym pass. UX2 only on the
    owner's direction.

- **2026-12-03 — UX1 corrective pass: the six owner-review findings are closed.**
  - **F1 — suggestion persistence:** `apply-suggested-load` now writes the
    accepted draft through the existing `commitWorkoutUIState` path. An
    immediate reload restores the values in both kg and lb, with no completion,
    PR claim or rest timer started.
  - **F2 — exactly one open exercise:** `renderWorkout` chooses `openLiftName`
    before it builds any card. Jump, append-set, options and tick can no longer
    open a second card or desynchronise the numbered rail.
  - **F3 — progress truth:** correcting a completed set to an invalid value now
    withdraws its tick, comparison, PR badge, card count, session count, rail
    count, next-set cue and stored completion. `setSetType` also keeps the row's
    `data-set-type` in step, so an AMRAP row is never treated as ordinary work.
  - **F4 — row-specific eligibility:** `suggestionRowPolicy` writes only
    eligible blank rows. Warm-ups, drop sets, AMRAP/failure rows, role-specific
    rows, holds/carries and completed rows keep their own targets; a
    non-weighted row receives reps only and keeps its load identity.
  - **F5 — plan precedence:** the focus is engine progression → the current
    plan's starting load → history as a copy-only fallback, so an explicit plan
    target is no longer overridden by an older performance.
  - **F6 — truthful next-set copy:** the focus is exercise-wide
    (`Suggested load` / `Plan target` / `Last time`), while the row's own ghost
    is the next-set truth. A withdrawn source restores the next row's rendered
    ghost instead of leaving a stale copied target.
  - **Visual correction:** one compact focus row, the previous-session
    disclosure below the set rows, no card/session progress bars, no duplicate
    focus plate line, and `Log all at target` moved below the sets as a
    secondary action. At 390×844 the first set starts at 393 px (pre-UX1
    baseline 522.5 px; initial UX1 615.9 px) and four complete working-set rows
    fit above the nav.
  - **Evidence:** `npm run preflight` passed on the final tree: `npm run
    verify` green (3,366 tests) and all 67 required browser checks passed in
    431.6 s (concurrency 3, no retries, no failures). The UX1 browser check
    covers the new kg/lb persistence, single-open, withdrawn-set, eligibility,
    precedence, ghost and 390-geometry passes.
  - **Independent follow-up review:** reproduced weight-only range drafts lost
    on reload, false bulk success/rest with no load, and heading/rail drift.
    The draft writer now distinguishes an edited load from an untouched
    display prefill; bulk quick-log validates and reports actual accepted sets;
    headings and rail share one selection path. The same browser gate exercises
    these cases in both units, with no change to the approved layout. The
    follow-up `npm run preflight` passed (3,366 tests; all 67 browser checks in
    444.3 s, without retries). The expanded UX1 check passed in 92.3 s.
  - Next: merge the verified corrective PR on owner direction; real Android
    device testing remains outstanding, and UX2 requires its own direction.

### Session log (moved from the live roadmap, 5 December 2026)

- **2026-12-04 — Installed PWA launch fails while the web root works.**
  - Reproduced production's exact install URL failure on Chromium, both online
    and offline. Cloudflare redirects `/index.html` to `/`; the precache held
    a followed redirect that a navigation cannot replay.
  - New manifest launch is `./`; the explicit `/index.html` ID preserves the
    previously computed app identity. Only the redirected legacy response is
    repaired by the worker; direct asset hosts keep their path.
  - The performance gate now tests both launches with a production-like
    redirect, online and offline, and direct-file hosting. An isolated old-to-new
    worker upgrade reproduced the original failure, updated from the web root,
    and repaired the existing shortcut without changing saved training.
  - Full local `npm run preflight` passed (all 67 browser checks in 475.8s;
    one successful timeout retry).


- **2026-12-04 — Studio: carry the selected reference into the actual app.**
  - A shared appearance layer and semantic action pair replace visual gradients,
    heavy cards and legacy chrome. Home leads with the workout, a single Start,
    numbered preview rows, readiness, calendar and secondary actions. Progress,
    Train, Plans, Settings and the cockpit share the same material and type.
  - Preserve the existing persistence, workout, module and routing contracts.
    Full local preflight and contrast audit passed. Owner review before publication.
  - PR #465's first Linux browser run failed two gates. The 320px/200% Progress
    focus row let `Endurance` leave the viewport under wider system-font
    metrics; the row now wraps (`gap: 6px 18px`) and the gate forces a narrow
    width as well as measuring the real platform. That pass also exposed the
    period-totals values/labels overlapping the next cell at 200%; the grid
    now sizes its tracks in `em`, so four cells become two wider pairs, and the
    gate asserts each value sits inside its own cell. The History gate now waits
    for the rendered Home decision and boot marker before its one real tap
    instead of clicking while hydration was still running. A later Linux shard
    tapped Progress during bootstrap and timed out, so the theme-visibility gate
    now waits for the same boot marker before driving the tab bar.


- **2026-12-04 — UX2: Today leads Home and a planned strength start is one tap.**
  - The decision precedes the calendar; safety and live rest keep priority.
    Quick actions appear before secondary metrics and empty comparisons are
    honest. Run-only tracking is not auto-started; saved data is not rewritten.
  - Before/after at 390×844: Start 347px → 205px; quick actions 1063px →
    598px; fresh strength Start 2 → 1 tap. Focused Home browser gate passes.
  - Wider preflight exposed the Train/shared-model regression; preserved the
    Train preview and put a workout-wide Settings entry beside the active rail.
    Final `npm run preflight` passed, including all 67 browser checks (two
    successful timeout retries). Next: integration, owner review and the
    real-device gate before UX3.


### Session log (moved from the live roadmap, 7 December 2026)

- **2026-12-05 — UX3: a Studio workout receipt and retirement of old exercise media.**
  - Actual Finish shows the saved workout's name, record values, performed
    sets, previous work, prescribed next-time target, and next scheduled day.
  - The exact History record remains editable; run-only receipts on mixed days
    no longer claim strength metrics. A single run's route is never attributed
    to a multi-run total. Display units convert canonical loads consistently.
  - The 284 old exercise photos and the two-frame animation renderer are gone
    from both the web root and the offline cache; written technique and safety
    are accessible at a 44px action after the set table.

- **2026-12-05 — Prepare an agent-ready repository for Codex lead / OpenCode implementation.**
  - Consolidate the identical long agent briefs: the short `AGENTS.md` is the
    sole entrypoint, with the detailed module/behaviour contracts in
    `docs/ENGINEERING_CONTRACTS.md` and a mandatory-read Claude shim.
  - Root `PRODUCT.md`, `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `ROADMAP.md`,
    `HANDOFF.md` and `ACCEPTANCE_CRITERIA.md` pin approved product decisions,
    concrete Studio tokens/components, state and module boundaries, the
    exact merged/deployed baseline and a bounded specification/review format.
    The existing GitHub PR template now requests that same evidence.
  - Refresh active-workout screenshots after removing photo animations;
    link actual existing Studio and saved-receipt references. Preserve the
    full delivery ledger and archived evidence. No runtime or UI changes in
    this separate documentation slice.
  - New doc guards verify the mandatory reading order and links; next task is
    the bounded PWA diagnostic or the owner-approved slice, with hardware
    tests still a human gate. The documentation branch remains local.

- **2026-12-05 — Verify the agent-ready documentation slice on the supported toolchain.**
  - The workstation now selects Node 22.23.5 (`node@22` keg-only, npm 10.9.9,
    `npm ci` clean); the pre-existing system Node 24.16.0 stays installed and
    untouched, and `engines` is unchanged.
  - Static gate on this docs-only branch: `npm run verify` green (3,375 tests,
    typecheck, generated precache up to date, workflow/theme guards, smoke). No
    runtime, UI, schema or precache content changed relative to `e125ed8`.
  - `npm run preflight` ran the complete 67-check inventory and **failed one**:
    `scripts/performance-baseline.mjs`, "legacy launch (offline)" 30 s wait, in
    665.7 s at concurrency 3. Isolated reruns of the unchanged gate failed 2 of
    3. Manifest launch online/offline, legacy launch online and the direct
    `index.html` host offline pass in every run.
  - This is the UX3 intermittent, now frequent enough to block a green local
    gate. The slice did not cause it (zero shipped-file changes) and no fix is
    claimed. Two 180 s browser timeouts passed on automatic retry; treat them as
    machine contention, not defects.
  - Next: R-PWA-DIAG on `opencode/r-pwa-diag`; the documentation PR must state
    the red local preflight rather than claim a green one.
  - Superseded: the runtime fix merged in PR #468 (`4886f8b`); the rebased branch now runs the full green gate.

- **2026-12-05 — R-PWA-DIAG: the legacy offline launch is a real module-graph failure.**
  - Reproduced at ~31–37% on the unchanged harness; the failing page is the
    unhydrated static shell, not merely a missing boot marker.
  - The worker serves every module from cache (348/348 hits) while the renderer
    cancels one module with `net::ERR_ABORTED`; the whole graph then fails.
  - Cache-first module delivery removes it (0/14); network-first reproduces it.
    Proposed remediation is stale-while-revalidate for `/js/`; no fix is
    shipped and no threshold was changed.
  - `performance-baseline.mjs` gains a repeated installed-launch guard when the
    fix is approved; HANDOFF and the delivery view record the open decision.

- **2026-12-05 — R-PWA-FIX-1: versioned modules are served from their own release.**
  - Regression test first: the legacy offline launch is repeated five times and
    must expose both hydration markers; the same gate drives a blocked update,
    an interrupted install and a completed upgrade. It failed in every pre-fix
    run, including the mixed-release assertion.
  - The worker served every module from cache (348/348) while the renderer
    cancelled one, and it could also serve the next release's module beside the
    cached shell. Precached modules now come from their own versioned cache;
    runtime-only modules keep network-first.
  - Rejected: an isolated network-first request, stale-while-revalidate and a
    `navigator.onLine` short-circuit, all for release-consistency or measured
    reliability reasons.
  - Evidence: 40/40 launches and 8/8 update lifecycles green; full preflight
    green (67 checks, 496.2 s); no dependency, schema, UI or startup regression.

- **2026-12-05 — APK release build blocked by a flaky upgrade assertion.**
  - The post-merge release run never reached `build`: browser shard 2's
    `performance-baseline` upgrade assertion timed out after an interrupted
    install, so `verify` failed and the `build` job was skipped. The signed
    APK/AAB then built on the next commit with the same runtime code, so this was
    a test-timing defect, not a product or signing failure.
  - The harness now retries the worker update check on the same bounded budget a
    relaunching client would get, refuses to let the fixture's refusal be cached,
    and reports the observed cache/controller state when it fails. 8/8 local runs
    and the full gate are green.
  - Lesson: PR verification builds `assembleDebug`; the release build (R8 +
    signing) only runs after a fully green verify on `main`.
  - **Verification budget:** the upgrade wait is a retry window raised from 60 s
    (one wait) to 90 s (repeated triggers), because a real client re-checks on
    every launch. It is not a longer per-attempt timeout.
  - **Confirmed vs unconfirmed:** the confirmed failure point is that single
    update request producing no activation inside the budget. Whether it was
    rejected while the offline emulation settled, or an install stalled, cannot
    be proven from the old log, which discarded the rejection; the harness now
    reports the cache set, controller state and `sw.js` serve count on failure.
  - **No coverage lost:** the repeat count (5 launches), both hydration markers,
    cache retirement, module-release, data-integrity and blocked/interrupted
    update assertions are unchanged; the old worker still fails the harness.
  - **Second gate flake, same run of work:** `home-today-browser-check` was killed
    at 180 s after reaching **416 of its 432 assertions** (its measured CI weight
    is 151.2 s), twice. It was progressing, not hung, so it now has the same
    bounded 300 s ceiling as the other slow checks — no assertion, retry or
    coverage change.
  - **Third gate flake, found while verifying:** `navigation-origins` reported
    46/47 (also `progress/muscle` and/or `history/detail`). The crawl judged the
    first stable location within 900 ms, but those screens are recognised by
    content that lands just after the route, so it invented unreachable origins.
    It now settles on the destination the tapped control declares (bounded
    1.8 s); the 47/47 requirement and every assertion are unchanged. 8/8 local.
  - `ACCEPTANCE_CRITERIA.md` now states done separately for PR verification,
    production web deployment, Android APK/AAB generation and physical devices.

- **2026-12-05 — Studio athlete review and OpenCode design handoff.**
  - Walked a synthetic Saturday session through nine sets, rest, receipt and exact History, then exercised Progress, Plans creation/edit, Exercise Library, Measures and Settings. Reviewed Light and Studio dark at 320/390/412px.
  - Recorded reproducible timer overlap, Light editor contrast and analytics scope friction. Saved four independent proposed specifications with design comparisons, exact copy and implementation acceptance in §26.9.
  - Owner accepted the design direction in principle and set the sequence UX4 → G5 → PL9 → IM3 → IM2. Saved the UX4/G5 boundary and the local OpenCode handoff in §26.9. Implementation and Android evidence remain to follow.

- **2026-12-06 — UX4: keep the next set clear during rest.**
  - Merged the design handoff as `332f51c` (PR #471), then merged the approved first slice as `c9129d9` (PR #472) at approved head `3058fe9`. The dock uses the 16px content gutter, clears the nav by 8px, reserves its measured height in the workout scroller and reveals the focused next row with at most one immediate correction.
  - Kept the five set columns, row-anchored kind-aware PR badge, timer duration/precedence, pause/resume/±15/Skip, reload persistence and workout data. Live PRs now use one polite per-exercise/kind announcement instead of the floating toast; Settings says **Live PR alerts** while the `livePR` key and legacy search terms remain.
  - Real-browser evidence covers 320/390/412 in Light and Studio dark, 200% text, a 48px bottom inset, paused/complete states, zero horizontal overflow and four 44px controls. Screenshots and the Codex proposal comparison are in [docs/screenshots/ux4-workout-rest](screenshots/ux4-workout-rest/README.md).
  - Post-merge run `47561686516` passed all required jobs and built signed **versionCode 1530 / versionName 1.0.1530**. Signing continuity holds (certificate SHA-256 `170ad09e…8a7af0`), packaged `assets/www` matches the merged staged root, and production serves matching `sw.js`, `js/timers.js`, `js/workout.js` and `css/styles.css` hashes. G5 and all later slices remain unstarted.

- **2026-12-06 — G5: closed-app rest alerts delivered.**
  - Squash-merged PR #476 as `2908479` from approved head `d44900d`; the merged tree matches the approved head. The rest timer mirrors one validated snapshot to one native `AlarmManager` alarm (`SCHEDULE_EXACT_ALARM`, inexact fallback), suppresses the system notification while the app is resumed, keeps a stable rest identity, cancels on every transition and drops delivery after 120 seconds late.
  - Notification permission and the Rest Timer channel are both reported in one Settings row; boot resumes a future rest, foreground expiry leaves the UX4 dock as the only surface, and no service, wakelock, polling, dependency or network surface was added.
  - All required PR checks green, including 3,379 Node tests, 67 real-browser checks, Android verification and the signed release run `47590658869`: versionCode 1534, same certificate SHA-256 `170ad09e…8a7af0`, APK/AAB `assets/www` matching the staged root, production serving the merged `sw.js` digest.
  - **Physical Android verification is NOT RUN.** The owner deferred it after merge; the [device matrix](design/g5-android-device-matrix.md) remains the release gate and CI is not device evidence.

- **2026-12-06 — Studio cycle complete: UX4 → G5 → PL9 → IM3 → IM2.**
  - Merged and release-built each approved slice: UX4 `c9129d9` (1530), G5 `2908479` (1534), PL9 `87b9167` (1536), IM3 `d63c680` (1537) and IM2 `4a9b187` (1538). The signed APKs/AABs kept the same certificate and packaged the merged staged web roots; production serves the matching roots.
  - IM3 made recorded effort coverage-first with an inclusive RIR split, provenance, lower-bound 4+ mean, calendar trend and explicit empty/error states. IM2 made selected-period credited sets the Muscle load answer, with six rows + Show more, a lazy same-period body diagram, a separate current-week guide, hub/detail total agreement and explicit no-work/no-mapping/mixed states.
  - **G5 physical Android delivery is still NOT RUN** and remains the one release gate. The docs-only G5 aggregation failure/stale shard artifact remains deferred technical debt. No later product slice is authorised; Codex will set the next design assignment.

- **2026-12-07 — Training intelligence direction accepted in principle.**
  - The owner set the order **TI1 → TI2 → TI3 → TI4 → TI5**. The five specs, visual comparisons and approved principles are in the [design review](design/training-intelligence-review.md). The thresholds and per-slice scope still require owner approval.
  - The documentation package stays local on `codex/training-intelligence-design`. OpenCode starts TI1 after specification approval. The runtime and deployment are unchanged.

- **2026-12-07 — TI1 implemented on a stacked branch; training-intelligence design handoff in PR #482.**
  - The design package was pushed as PR #482 (docs, five specs, contract, review, prototype and 48 screenshots), including one test-only gate repair because the Progress hub fixture placed a Tuesday session in the future on Mondays. It is awaiting owner merge approval.
  - The product owner approved TI1's barbell scope, 21-day cutoff, complete matching prescription, same activation/planned-slot comparison, eligible-lift body-goal removal and one shared Train/receipt decision. TI1 is implemented on `codex/ti1-explain-next-target`, stacked on the design handoff; **TI2–TI5 are not started**.
  - The scoped engine decision requires an explicit finished lifecycle, complete matching row count, uniform weighted load/basis and the same stamped rep ceiling. A return beyond 21 local days suppresses advice. Double, Linear and Rep-first retain their miss rules; repeated miss and validated failure/RIR evidence hold; equipment must offer a real plate rung. Train and the saved receipt share the decision; the receipt projects only the next verified slot and cuts evidence off at the described workout.
  - Evidence: 38 focused model/receipt cases, extended finish/active-workout Chromium checks, before/after 320/390/412 Light and Studio dark, 200% text, pre-start, partial, returning, hard-effort and receipt states at [docs/screenshots/ti1-next-target](screenshots/ti1-next-target/README.md). No schema, dependency, network, permission or programme write. Local gates: `npm run verify` green (3,425 tests); `npm run preflight` green, 67/67 required browser checks in 583.0 s (two automatic timeout retries passed). The G5 physical-device gate and deferred CI debt are unchanged.

- **2026-12-07 — TI1 delivered: next-session target merged and released.**
  - Design handoff PR #482 squash-merged as `864b088`; TI1 PR #484 merged as `49f53f9` from approved head `f835824`. The merged tree matches `f835824` and the preserved implementation head `726464c`; no design commits were duplicated.
  - Release run `47721436144` built signed versionCode 1541 / versionName 1.0.1541 with the unchanged certificate SHA-256 `170ad09e…8a7af0`. Production returns 200 and serves `sw.js` cache `openhybrid-v122-ha65a1a060d79` with matching module/CSS hashes.
  - Local `npm run verify` passed 3,425 tests and `npm run preflight` passed 67/67 checks in 583.0 s (two automatic timeout retries); exact-head required run `47719530980`, CodeQL run `47719530912` and push run `47719527098` passed. The documented `performance-baseline` flake recurred on earlier attempts; no TI1-specific check failed. G5 physical-device verification and deferred CI debt remain unchanged. TI2–TI5 remain proposed.

- **2026-12-07 — TI2 delivered: one coaching action merged, released and verified.**
  - PR [#486](https://github.com/mjb96/openHybrid/pull/486) squash-merged as `6e648d6` from approved head `42d0bfd`; the merged tree matches the approved head. The owner accepted the Home placement deviation: advice keeps its established place after Today and the quick actions, and the TI2 specification records the superseded wording.
  - Release run [47737824342](https://github.com/mjb96/openHybrid/actions/runs/47737824342) built signed versionCode 1543 / versionName 1.0.1543 with the unchanged certificate SHA-256 `170ad09e…8a7af0`; APK/AAB artifacts are on that run. Production returns 200 and serves `sw.js` cache `openhybrid-v122-h0cf441c453a5` with matching index, strength-insight, styles, weekly-review, share-card and app hashes. Security run [47737824329](https://github.com/mjb96/openHybrid/actions/runs/47737824329) passed.
  - Local `npm run verify` and 67/67 `npm run preflight` passed; exact-head required run [47734682062](https://github.com/mjb96/openHybrid/actions/runs/47734682062) passed after rerunning the documented `performance-baseline` flake, and push run [47734664786](https://github.com/mjb96/openHybrid/actions/runs/47734664786) passed. G5 physical-device verification and deferred CI debt remain unchanged.

### Session log (moved from the live roadmap, 14 December 2026)

- **2026-12-07 — INF1 merged: verification reliability.**
  - PR [#488](https://github.com/mjb96/openHybrid/pull/488) squash-merged as `0ee735b` from approved head `f971c6d`; the merged tree `34698f86…` matches the approved tree. Shard reports carry run/attempt/head/inventory provenance and the aggregate selects the latest attempt; `sw.js` deletes only a positively incomplete cache and keeps complete or uninspectable caches; every browser attempt carries an exact cleanup token swept by the runner; measured ceilings are 240–300 s.
  - Evidence: `npm run verify` 3,457 Node tests; `npm run preflight` 67/67 in 444.1 s with no retries; five consecutive performance baselines; zero Playwright processes after each run. Exact-head PR and push runs [47754780119](https://github.com/mjb96/openHybrid/actions/runs/47754780119) / [47754774355](https://github.com/mjb96/openHybrid/actions/runs/47754774355) green; the aggregate validated all 67 checks exactly once.
  - Post-merge: CodeQL run [47756155942](https://github.com/mjb96/openHybrid/actions/runs/47756155942) passed (the repository is public, so Semgrep is skipped by its existing condition); release run [47756155999](https://github.com/mjb96/openHybrid/actions/runs/47756155999) built signed versionCode 1544 / versionName 1.0.1544 with the unchanged certificate `170ad09e…8a7af0`, APK `16032069656` and AAB `16033095482`; production serves the merged `sw.js` (`72e02af3…`) and `index.html` (`f00b168b…`) bytes.
  - Residual: every code-branch push still ran a second full verification beside its PR (two runs, 12 jobs, ~5m15s each) until INF2; local preflight wall-clock still varies with desktop load under the single bounded timeout retry. TI3 remains paused at `d6e93b2`; G5 physical Android is still NOT RUN.

- **2026-12-07 — INF2 merged: one exact-head run and a fail-closed docs-only path.**
  - PR [#489](https://github.com/mjb96/openHybrid/pull/489) squash-merged as `39ddb13` from approved head `2b3be9f`; the merged tree matches. One PR run (7 jobs, 6 m 04 s), no branch-push duplicate; a superseded PR run and its CodeQL run were cancelled. The separate installed-upgrade harness fix merged as `6ea5273`.
  - The aggregate recomputes the docs-only classification, requires the exact PR head in every report and fails closed on missing, stale, cancelled or misclassified evidence. 3,479 Node tests; preflight 67/67 in 535.3 s (one bounded retry); exact-head run 47770261854 with all seven jobs green.
  - Residual: local preflight wall-clock still varies with desktop load; exact-head CI is the authority. The TI2 closeout PR is the first live docs-only demonstration.

- **2026-12-07 — INF3 merged: milestone Android releases.**
  - PR [#491](https://github.com/mjb96/openHybrid/pull/491) squash-merged as `e6a8d492` from approved head `01df934`; the merged tree matches. The merge triggered only Security scanning — **no automatic signed Android build** — and created no tag or GitHub Release; `v0.2.0` is not published.
  - Signed builds are tag/manual-only; versionName is semantic, versionCode is the commit count above the last distributed build (1547) and the previous release; APK/AAB identity, signature and certificate are enforced (bundletool/jarsigner); pre-1.0.0 tags are pre-releases; build-only main/tag runs publish nothing; publication is serialized by `refs/openhybrid/release-lock`. 3,495 Node tests; preflight 67/67 in 789.8 s (two retries); exact-head run 47788245145.
  - The highest distributed versionCode (1547, automatic 1.0.1547) is recorded in `docs/RELEASES.md`; future build-only distributions must be added there so milestones use a later commit and higher versionCode.

- **2026-12-08 — TI3 delivered: programme block review merged and production-verified.**
  - PR [#493](https://github.com/mjb96/openHybrid/pull/493) squash-merged as `0ce4d1e` from approved head `a161533`. The TI3 change set is byte-identical to the approved tree (34 files, patch SHA-256 `91753c4407fab26d7273288f66a1f8943ca2348f919fe1ef10075db4bfee351a`); #492's docs were already on main.
  - Block Review now reports planned attendance, saved set targets and comparable lifts as separate stories; the calendar report's average-adherence claim is removed. No schema, history mutation or new store. Local `npm run verify` passed 3,512 Node tests; focused `progress-hub`, `all-lifts` and `navigation-origins` checks passed 48/48; `npm run preflight` passed 67/67 in 556.8 s with one successful retry. Exact-head CI run `47799841204` was green.
  - Production build `c09ef271-5663-4bcf-83ed-1b3587012730` serves the merged `sw.js` (`openhybrid-v122-h96ebbf4edb3b`); security scan `47894483492` passed. No signed Android build, tag or GitHub Release was created. Highest distributed versionCode remains **1547** (`docs/RELEASES.md`).
  - **Residual:** the 320px/200% text audit exposed a 7px whole-page horizontal overflow from chrome outside Block Review. The Block Review host and descendants pass their scoped check; the whole-page audit is assigned to Cycle 3. Do not claim whole-page overflow is resolved.

- **2026-12-08 — TI4 implemented: review a lighter week awaiting exact-head approval.**
  - On `codex/ti4-lighter-week` from `0ce4d1e`, Block Review now offers an evidence-gated **Review a lighter week** preview. Eligibility uses the four completed calendar weeks, six distinct finished activities across three weeks, 75% logged coverage, latest-four lift cohorts with a 14–27 day span, a 5% (minimum 1 kg) decline, repeated ≤1 RIR evidence and at least two lifts. The target is the upcoming `currentWeek + 1`, untouched, on the current personal activation.
  - Apply re-resolves the activation, evidence and every effective target, writes only the target modifier's `intensityLabel`, and offers exact Undo. The Home advisory deload card and the warning's direct current-week mutation are retired; the warning evidence/dismiss and the editor's manual deload remain. No schema key, history mutation, signed build or tag.
  - Review corrections enforce the real nested `week.lifts[day][exercise]` target check (completed, incomplete, drafted, override and blank-scaffolding cases), explicit finishes with matching planned exercises/prescriptions/set counts, the shared effort validator, and independent TI4 cohort evaluation with TI3's display selection untouched. TI3 keeps its historical inferred-finish reporting; an inferred legacy finish or explicit in-progress status cannot supply TI4 attendance or lift evidence.
  - Local evidence after corrections: `npm run verify` 3,535 Node tests; `npm run preflight` 67/67 in 597.4 s (two bounded retries). `all-lifts` covers zero writes, Escape/focus, stale preview, touched week, save failure, one-label write, exact/failed Undo and 320/200% geometry; `home-today` covers the retained warning and absent advisory; `program-preview-consistency` proves the saved label is `2 × 5` in plan detail and cockpit.

### Session log (moved from the live roadmap, 16 December 2026)

- **2026-12-08 — APK1 delivered: Android navigation inset correction merged.**
  - PR [#496](https://github.com/mjb96/openHybrid/pull/496) squash-merged as `952c398` from approved head `782c4f3`; merged tree matches. The native shell publishes the real bottom inset from navigation bars + mandatory gestures, and the Studio nav/rest timer/body clearance consume it.
  - Exact-head CI run `47963273285` green; post-merge security run `47965280137` passed; production serves `sw.js` cache `openhybrid-v122-hc19d33030512`. No signed build/tag/release; highest distributed versionCode remains **1547**. Physical navigation remains **NOT RUN**.

- **2026-12-08 — REL1 delivered and build-only APK 1554 distributed.**
  - PR [#497](https://github.com/mjb96/openHybrid/pull/497) squash-merged as `c6e6756` from approved head `d1c8b27`; merged tree matches. The earlier build-only failure in run `47965626689` was a build-tools 37 output-format change, not a signing failure: `V2 Signer: certificate SHA-256 digest:` and `V3.0 Signer:` instead of the older `Signer #1 certificate ...`. The parser accepts both; a successful no-fingerprint parse prints only a safe shape diagnostic and remains fail-closed.
  - Exact-head CI run `47969394976` and post-merge security run `47970501215` passed. Regression tests cover the old format, actual v37 V2/V3 output, multi-signer output and empty/unreadable output. No Gradle signing change, re-sign, key rotation or identity relaxation. Failed build-only 1553 was never distributed and is not in the ledger.
  - Fresh build-only run [47970576855](https://github.com/mjb96/openHybrid/actions/runs/47970576855) built from `c6e6756` with `publish=false` and succeeded: `com.mjb96.openhybrid 0.0.0-main.1554 (1554)`, certificate `170ad09e…8a7af0`, matching APK/AAB SHA-256 sums and a valid `jarsigner` AAB signature. The signed APK/AAB are in artifact `openhybrid-0.0.0-main.1554-47970576855` ([artifact page](https://github.com/mjb96/openHybrid/actions/runs/47970576855/artifacts/16127583351)); no GitHub Release or tag was created. Recorded in `docs/RELEASES.md` as the highest distributed versionCode **1554**; `v0.2.0` must use a later commit and a higher versionCode. Physical navigation and G5 remain **NOT RUN**.

- **2026-12-08 — APK1 implemented: Android navigation inset correction awaiting exact-head approval.**
  - The native shell now publishes `--app-safe-bottom` from the real `navigationBars()`/`mandatorySystemGestures()` union, alongside the existing status/cutout top inset. The Studio bottom bar, rest timer, sheets and body clearance consume the shared safe-area token; a full-width fill extends the navigation background through the inset. Ordinary browsers see 0px and installed PWAs use `max()` to avoid double padding.
  - Focused safe-area coverage exercises 24px gesture and 48px three-button insets, zero-inset parity, content clearance and the inset background. Native insets re-fire on rotation; IME is deliberately excluded from the bottom token because `adjustResize` already handles the keyboard. `npm run verify` 3,565 Node tests; `npm run preflight` 67/67 in 779.1 s (three bounded retries); UX1 active-workout and focused safe-area checks pass. No schema, signed build, tag or release; physical Android navigation verification remains **NOT RUN**.

- **2026-12-08 — TI4 delivered: review a lighter week merged and production-verified.**
  - PR [#494](https://github.com/mjb96/openHybrid/pull/494) squash-merged as `a8c0933` from approved head `11ffdc7`; the merged tree matches the approved tree (`587df0c8…`). The independent review corrections are included: real nested target-week protection, attributable planned/full-set occurrences, shared effort validation, independent TI4 cohort selection with TI3 display selection untouched, and explicit finishes for TI4 evidence while TI3 keeps its inferred-completion reporting.
  - Exact-head CI run [47923972471](https://github.com/mjb96/openHybrid/actions/runs/47923972471) passed all browser shards, Android, web static, Required verification and CodeQL. Local `npm run verify` 3,535 tests; `npm run preflight` 67/67 in 597.4 s (two bounded retries).
  - Post-merge security run [47927033186](https://github.com/mjb96/openHybrid/actions/runs/47927033186) passed. Production serves the merged `sw.js` (`openhybrid-v122-hf6dc282988d7`) and key module/CSS/index bytes. No signed Android build, tag or GitHub Release; highest distributed versionCode remains **1547**. G5 physical Android remains **NOT RUN**. TI3's 7px whole-page 320/200% residual remains assigned to Cycle 3.

- Older entries are in `docs/ROADMAP_ARCHIVE.md` (last moved 15 December 2026).

- **2026-12-08 — TI5 delivered: bodyweight alongside strength merged and production-verified.**
  - On `codex/ti5-bodyweight-strength` from `a8c0933`, the existing Weight trend gains a flat **Bodyweight and strength** section for the same 21-day window. The shared fitted rate, weigh-in count, up to two dated comparable-lift rows, exact History links and insufficient/error states are owned by `js/analytics/bodyweight-strength.js`; bodyweight, e1RM, history and date owners are reused.
  - Strength evidence requires explicit finishes, the current activation or routine-provenanced one-offs, matching weekday/prescription/basis, and at least three dates across both halves. No schema, goal/programme write or causal/body-composition claim; no signed build or tag.
  - Codex review follow-up uses the shared valid log for the seven-day average, validates saved finish snapshots and compares recorded equipment and prescription evidence. It keeps one unambiguous workout per exercise and date. Exact History checks real activity rows for collisions, including two strength days in one restored week. Logged load precision, AA copy, the inclusive DST-safe window and high-rep isolation are covered.
  - Focused Chromium evidence covers TI5 and Strength links, History list return, Escape and native Back, restored collisions and delete/Undo. It checks Light and Studio dark, 320 px and 200% text, and read-only return from History. Delivery remains subject to required verification and approval of the exact PR head.
  - Takeover preflight passed 3,564 Node tests and 67/67 browser checks in 538.4 seconds after restoring Running evidence's two-step History return. The settings navigation check passed on its one timeout retry. Progress and History tap maps reported zero defects, and an offline Chromium probe reopened the TI5 comparison and source workout without changing storage.
  - Merged as `49b8947` from approved head `97e9b94`; post-merge security run `47956027563` passed. Production serves `sw.js` cache `openhybrid-v122-h4791450a9705`. No signed Android build, tag or GitHub Release; highest distributed versionCode remains **1547**. G5 physical Android remains **NOT RUN**.

- **2026-12-14 — V2 Studio shell and exact return delivered.**
  - [PR #515](https://github.com/mjb96/openHybrid/pull/515) squash-merged as `ca44ffb69ee07ba5bef39e1869fa7484c9622738` from approved head `8e96dd4b48291f9515ee444f78135d422049c227`. Both commits have tree `44437ec995da00edc403761ac36086f12f5cc3ce`.
  - [Required verification](https://github.com/mjb96/openHybrid/actions/runs/49206476793) passed static, 69 browser checks and Android CI on the approved head. The Progress check now clicks at the measured viewport position after entry motion and keeps the two-pixel and focus requirements. [Post-merge CodeQL](https://github.com/mjb96/openHybrid/actions/runs/49208731164) passed.
  - [Production](https://openhybrid.app/) serves `openhybrid-v122-h288575d2445e`. All 20 compared files, including the index, manifest, worker and changed shipped assets, match the 414-file staged root. Fresh Chromium verified canonical and legacy launches online and offline, including five offline legacy launches with training preserved. The live Progress 3M → Month → exact History round trip restored the row, scroll, focus and range.
  - Physical Android and owner-installed PWA acceptance remain open. No signed build, tag or release was created. [Flash owns the follow-on implementation](design/cycle-3/flash-next-ui.md).


### Session log (moved from the live roadmap, 17 December 2026)
- **2026-12-15 — V7 design merged, implementation held for owner approval.**
  - [PR #517](https://github.com/mjb96/openHybrid/pull/517) squash-merged at `415d7822` from approved head `f7fbb136`. The trees match. The production runtime allowlist is unchanged, and the index, manifest, worker and five other deployed files match both commits. [Required verification](https://github.com/mjb96/openHybrid/actions/runs/49416563104) · [Main security scan](https://github.com/mjb96/openHybrid/actions/runs/49417640557).
  - [PR #518](https://github.com/mjb96/openHybrid/pull/518) preserves Flash's shared session sheet, week panel and one-tap workout entry. The review pass restores the Studio surface and reflow, corrects dated recaps and guarded Train previews, and preserves sibling preferences through density saves, Reset and backup transfer. Codex's rebased candidate `d249f5ba` passed exact-head Required verification, CodeQL and the Workers preview. The takeover review corrected Customize Home preview reflow at 320/390 with 200% text, hid the empty Recovery group on rest days without readiness, and suppressed the duplicate week-end next-session line; local `npm run verify` and the full 70-check preflight passed. [Production-bundle screenshots](screenshots/v7-home-train/implementation/README.md) and [handoff](../HANDOFF.md). Exact-head CI is recorded on the PR.
  - Physical Android and owner-installed PWA remain outstanding. The implementation still requires exact-head owner approval.

---

## Archived session-log entries (moved 19 December 2026)

> Moved verbatim from `docs/IMPROVEMENT_ROADMAP.md` so the live session log stays at ten entries. Dated evidence; not current status.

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
  - PR [#521](https://github.com/mjb96/openHybrid/pull/521) squash-merged as `a51e5be7` from approved head `a9a87b17`; merged tree `aae8f1b1` matches the approved tree. The six-category Studio directory, search and single Profile entry are delivered; V8/UX3 saved-receipt work subsequently merged (`#525`/`#467`).
- **2026-12-15 — V3 Settings directory implementation evidence (pre-merge record; delivered in PR #521).**
  - On `opencode/v3-settings-redesign` from main `3061273c`, Settings now opens the approved six-category Studio directory with one local search, one Athlete → Profile entry and one quiet Your data panel. Existing leaf routes, page IDs, aliases, store paths/defaults and contextual owners are unchanged; six presentation category routes are declared in `js/navigation/destinations.js`.
  - Search finds leaves and visible settings, omits module-hidden entries, scores within one field/word (`thm` → Theme; `backup` → Data & backup) and restores query/focus on Back. Shared leaf/Profile visual polish keeps 64 px rows, 36 px icon tiles, 48 px controls and Light/Studio dark parity.
  - Deferred separately: V6 Profile/Goals, Running leaf, week-start/rest-alert moves, V5b Data centre, V15a updates, V14 offline/help/privacy, Android permission diagnostics, new preferences and storage-quota UI rollback. Specification: [V3 visual spec](design/cycle-3/settings-v3-visual-spec.md); captures: [V3 gallery](screenshots/v3-settings/README.md).
  - Evidence: `npm run verify` passed; full `npm run preflight` passed 70/70 browser checks in 852.6 s (three timeout retries, all passed on retry); `contrast-audit` 0 P0/P1/P2 across five modes; Settings surface checks and `tap-map --surface=settings` (21/21 origins, 0 defects) passed; full tap-map 54/54 origins with only the pre-existing Progress exercise Back expected-destination row.
  - Exact-head Required verification was recorded on the PR. Delivered in PR #521; no signed build, tag or release.

- **2026-12-18 — Adaptive Strength Coaching (Training Intelligence 2.0) (`0.18.0`, merged in [#538](https://github.com/mjb96/openHybrid/pull/538)).**
  - Merged as `2662ec82` from the owner-verified final head `f2c4c3e0`; merged tree matches approved tree, and production `https://openhybrid.app` serves all **439** staged files byte-for-byte (cache `openhybrid-v122-hd37d0d7d5048`, version `0.18.0`, build `bd882a977698a`) with a production browser smoke verifying the active worker, cached adaptive module and offline launches.
  - On `opencode/training-intelligence-2` reconciled onto merged `main` `2f5dc09a` (`0.17.1`, after #535/#536/#537), the unified read-only adaptive evaluator handles weighted non-barbell, bodyweight, added-resistance, assisted (numeric/band tiers), banded, fixed/range reps, timed holds and distance work with Double/Linear/Rep-first/Autoregulated strategies, Strength/Hypertrophy/Endurance focus, equipment-step bounds/owned-rung reductions, optional prescribed RIR/RPE ranges, strict invalid/contradictory/unrated effort handling (never zero RIR), comparable-history stall detection (rising reps inside a range are progress), and planned-deload/warm-up/incomplete guards. Prescribed effort ranges integrate into strict TI1 barbell progression while J&T/Shed models remain authored. Logger focus, saved recap, Progress stall list and Home repeated-miss action share the engine decision; Program Editor target sheet/styles, plan JSON, routine copies/validation, training context and Settings Progression controls persist the additive fields/settings without changing schema v20 or legacy records.
  - Independent release review corrections: archived adaptive receipts carry their programme/activation identity; autoregulated copy states effort once and band reductions name the next tier; previous-session source evidence uses a pure shape-aware formatter without invented `0 kg`/`0 reps`; bodyweight/band/assisted rep increases offer reps-only `Use N reps` apply with suggested placeholders while timed/distance/assistance changes stay display-only; Home defers its effort prompt when both latest performances are within/easier than a prescribed effort range and names timed/distance units in repeated-miss evidence; malformed band tiers reject; lb display formatting matches the app formatter; backup import sanitises progression preferences; unfinished J&T/Shed receipts do not project a next load.
  - Evidence: `npm run verify` passed **3,869 Node tests** and static gates; full local `npm run preflight` passed **74/74 required browser checks in 906.1 s** (concurrency 3; `contrast-audit` and `performance-baseline` each timed out once and passed on their allowed retry); exact-head CI on `f2c4c3e0` passed Required verification, all three browser shards, Web static verification, Android verification, Analyze JavaScript, CodeQL and Workers preview. Rendered captures inspected: [adaptive coaching gallery](screenshots/adaptive-strength-coaching/README.md); ledger, literature limits and ASC-01..08 (ASC-07/08 proposed): [Adaptive Strength Coaching](design/adaptive-strength-coaching/README.md). Physical Android remains **NOT RUN**; the optional recovery-signal hook is tested but not yet wired into a production surface.

- **2026-12-18 — Personalised Training Intelligence final review candidate (`0.19.0`, ASC-07a/ASC-08a, PR [#540](https://github.com/mjb96/openHybrid/pull/540)).**
  - On `opencode/personalised-training-intelligence` from released `main` `4de32632` (`0.18.1`), per-exercise progression preferences (Inherit/Double/Linear/Rep-first/Autoregulated, effective source + reset) and an optional preferred RIR range resolve through the source-aware precedence owner (authored J&T/Shed → explicit prescription/call override → plan style → exercise preference → global default → Double); effort resolves independently, plan prescription wins without mutating stored targets, and Program Editor adds scope copy + `Use app default instead` reset. Optional setup profiles on `settings.exercisePrefs` (create/rename/select/soft-archive/remove/`Removed setups` restore, setup increment + per-unit ladder, 8 active separate from 32 stored definitions, opaque collision-resistant `exs_<time>_<random>` ids, bounded names) stamp newly completed sets with `setupId` (never overwriting existing stamps; un-tick/invalid correction/shape uncomplete/copied workout withdraw or omit; swap clears unstarted row's `setupId`; legacy unstamped sets = null bucket; mixed sessions fail closed), isolate logger/recap/Home/Progress history per setup, never transfer load recommendations across setups, and stay out of routines/plan JSON/training context. Import validation/repair/merge round-trip the additive fields and stamps; schema v20 and legacy records are unchanged.
  - Consistency/recovery review and independent acceptance corrections: Progress stall list routes every lift through the engine/TI1 path (no legacy barbell divergence); Rep-first/focus extra reps cap at an explicit range top; graduated return replaces the 21→22-day cliff with ≤14 normal / 15–41 ease-back / 42+ restart across adaptive, TI1 and Home; owned ladders remain authoritative for feasibility but pass `assessEquipmentLoadStep`/`EQUIPMENT_STEP_POLICY` proportionality (ACSM/NASM-anchored 10% compound / 5% isolation reference bands, 20% / 10% bounded ceilings, surplus-evidence gate, absolute+relative copy and keep/consolidate or smaller-step alternatives; configured step without ladder unchanged; assisted/bodyweight/timed/TI1 snapping excluded); partial effort needs ≥2 (or 1 of 1) sufficient rated sets while failures remain direct evidence; `js/workout/recovery-context.js` maps existing readiness/risk owners to `high`/`watch`/`null`, excludes `highRpeStreak`/`scoreSlide` feedback signals from progression caution (Home risk card retained), matches sleep freshness to readiness (latest ≤2 local days), and honours new `Recovery-aware progression` setting (default On; non-boolean imports repaired) while leaving ordinary Home readiness/risk information untouched; logger/Home/Progress hold under genuine caution (`consider-recovery` on high-risk miss) with the coaching note and no duplicate score/state mutation/auto plan change; saved receipts stay historical. The review also audited the three older browser fixtures (`all-lifts` genuine finished TI1 repeated-miss stall; `home-today` 35-day ease-back copy; `ux-active-workout` reverted the candidate's improper fixture `gymRpe` clearing and added no-load-increase ease-back assertions) and assessed per-exercise vs workout/location-wide setup switching (kept per-exercise; no new subsystem). ASC-07b role targets, ASC-08b volume/transfer and physical Android remain deferred/NOT RUN.
  - Evidence: `npm run verify` passed typecheck, `0.19.0` version mirrors, build-id `b4bac58589dff`/precache checks, workflow/theme guards, **3,902 Node tests** and smoke. Review regression coverage (`exercise_setups`, `progression_preferences`, `progression_consistency`, `risk` plus updated adaptive/engine/Home/stall/evidence/recap/import/routine suites) covers restore/collision/caps/swap, equipment proportionality matrix, stale sleep/opt-out, near-failure plans, conflicts, returns/deloads, repeated holds and no mutation. New real-Chromium `personalised-training-browser-check` (inventory **75**) covers inheritance/reset/setup CRUD/restore/stamping/untick-re-stamp/switch/Cancel, equipment-limit focus, recovery setting toggle/persistence, Program Editor reset, and 390 Light, 412 Light + 390/320 Studio dark 200% overflow/44px measurements. Full local `npm run preflight` passed **75/75 required browser checks in 712.6 s** (`concurrency 3, no timeout retries; personalised-training-browser-check 27.5 s`). Android: local Gradle `testDebugUnitTest lintDebug assembleDebug` completed `BUILD SUCCESSFUL` with Temurin JDK 17, cached Gradle 9.1.0 and Android SDK 36 (`testDebugUnitTest` up-to-date; lint/package executed), merged debug manifest `versionName="0.19.0"`, APK assets `APP_VERSION='0.19.0'` and build id `b4bac58589dff`. Inspected ten rendered captures: [PTI gallery](screenshots/personalised-training-intelligence/README.md); decisions, review findings, worked examples, acceptance matrix and limits: [Personalised Training Intelligence ledger](design/personalised-training-intelligence/README.md). PR #540 carries the final review head; exact-head CI is authoritative; merge/deploy only after that exact head is green and owner-authorised (none recorded in this candidate note); physical Android **NOT RUN**.
- **2026-12-18 — Home planned-workout disclosure consistency (`0.18.1`, reconciled release candidate).**
  - Reconciled onto merged `main` `2662ec82` (`0.18.0`, after merged #535–#538), preserving Training Intelligence 2.0. The Home planned-workout card's `Show all / Show fewer exercises` and `Workout options` controls share one full-width disclosure pattern (48px minimum row at default text, `10px 4px 10px 0` padding, 14px/1.3 type, 16px chevrons right-aligned on one vertical axis, matching expanded/collapsed colour and 180° rotation, whole row tappable). The shared `todayCardHTML()` component means the Train Today card uses the same pattern. Related disclosures were audited; no paired control needed unrelated redesign.
  - Evidence: `npm run verify` passed **3,869 Node tests** and static gates on reconciled `0.18.1` (build `bcc2673f73a79`); full local `npm run preflight` passed **74/74 required browser checks in 732.5 s** (concurrency 3; `contrast-audit` timed out once and passed on its allowed retry), including reconciled `home-today-browser-check` (92.4 s) and `v7-home-train-browser-check` (106.9 s). Measured 390px Light rows are all `324 × 48px` with 16px chevrons aligned at `353px` (`0px` delta), Home rows are both `346 × 48px` at 412 Studio dark with aligned chevrons, and 320px Studio dark 200% wraps labels without overflow. Inspected before/after Home and Train renders: [Home disclosure gallery](screenshots/home-disclosure-consistency/README.md). Exact-head CI is authoritative; physical Android remains **NOT RUN**.

- **2026-12-18 — Progress & Analytics 2.0 review candidate (`0.20.0`, draft PR [#541](https://github.com/mjb96/openHybrid/pull/541) on `opencode/progress-analytics-2`).**
  - On `opencode/progress-analytics-2` from merged `main` `9cb72183` (`0.19.0`), the coordinated Progress & Analytics 2.0 refinement was implemented without a schema migration (v20), new dependency, backend/network call, new favourites/photo store or Training Intelligence rewrite. Requirements ledger, research, calculation matrix, implementation ownership and acceptance matrix: [Progress & Analytics 2.0 ledger](design/progress-analytics-2/README.md); final before/after + directions gallery: [Progress 2.0 gallery](screenshots/progress-analytics-2/README.md). Three directions (Momentum chosen/refined, Performance Console, Training Atlas) were rendered from realistic synthetic data and inspected.
  - Delivered: (1) **Ranges** — `7D 30D 3M 1Y All` with 30D default, rolling 7-day/previous-7-day windows, discreet custom date panel with inline validation and equal previous window, daily weekday buckets for 7D/short customs, range propagation across dashboard/hub/Set effort/Muscle load/Strength drilldown, additive validated/merged `settings.ui.progress.range` persistence surviving reload. (2) **Momentum hub** — refined hero with four-cell summary inside it omitting the active headline metric, persisted Volume/Sets/Sessions chips, `Pinned exercises` cards reading existing `favouriteExercises` + canonical `buildExerciseDetailModel` (sparkline/latest/change, same drilldown, no duplicate meta, no new store), featured + supporting Record book with gain pills/collapsed method and distinct kind labels. (3) **Original anatomy & muscle depth** — original inline SVG front/back artwork in `js/analytics/anatomy.js` (19 canonical keys, mirrored paths, pointer-addressable regions with hover titles/selected state and decorative mode; SVG is `role="img"` and the 44px native 19-muscle select/filter chips are the keyboard/screen-reader equivalent) shared by rewritten `body-heatmap.js`; large interactive Training map with All/Direct/Assisting filter, 19-muscle select, direct vs assisting split, previous-period sentence, 8-week trend, contributing exercises and exact contributing workouts; `muscles.js` adds credits/contributors/activity ids/weekly history; earlier vendored SVG-path module removed, `NOTICE.md` historical attribution retained. (4) **Reusable interactive charting** — `charts/chart-geometry.js` + `charts/interactive-chart.js` with previous overlay, PR markers, pointer/touch scrub (`touch-action: pan-y`, no scroll hijack), keyboard arrows/Home/End/Enter, `ResizeObserver` tooltip clamp, data table, full-screen dialog with Escape/focus restore/backdrop, reduced-motion CSS. (5) **Records & exercise analytics** — records sheet summary/featured/gain/method/estimate-direct/unit conversion/wrapped names; chart-led exercise analytics with new range vocabulary + custom label, hero latest session/e1RM change/relative-strength estimate, metric switch, previous-best line/PR markers, scrub/fullscreen/data table, 44px latest-session jump, Performance read coaching context, Direct set records, Pin to Progress and Share chart (`drawExerciseProgressCard`, existing `CARD_*` constants). (6) **Compare periods** — pure `period-compare.js` + managed `compare-sheet.js` (`sheet/progress-compare`) with selected/previous/preset/activation/custom options, equal/unequal window normalisation, totals/per-week rates/average session/active days/volume/run distance, activation adherence projected from the current schedule with explicit unavailable reason, matched same-exercise median e1RM only with ≥2 dated sessions each, muscle share deltas, PRs and method notes; focus-preserving repaint, inline validation, Escape/backdrop/Close focus return. (7) **Consistency, photos & cohesion** — year heatmap compact 53-week annual strip + active weeks/longest streak + quarter tabs (3 visible, all 12 grids/day buttons retained, measured time only); photo viewer Side-by-side/Split comparison with 44px reveal range and dated badges while staying IndexedDB-local; token-only studio cohesion layer in `css/brand-consistency.css`/appended `css/progress.css` across every Progress section/detail screen; destination registry intents now **406** with AGENTS count updated; build-id `b078542ad4564` and `sw.js` regenerated.
  - Evidence: full Node suite passed via `npm test` (3,933 tests, 3,933 pass; includes new 17-test `tests/progress_analytics_2.test.js` covering 7D DST/buckets/propagation, custom validation/previous/persistence/import-merge, chart geometry/keyboard/data/expansion, original anatomy addressing, muscle credits/contributors/history, map filters/drilldowns, pins, records, equal/unequal/activation comparisons, share paint and year heatmap strip/tabs/all months; updated `tests/exercise_range_handoff.test.js`); `npm run typecheck`, `npm run version:check`, `npm run build-id:gen`, `npm run precache:gen` and `npm run verify` passed. Extended real-Chromium contracts passed: `progress-hub-browser-check` (131.1 s in preflight; 7D persistence/reload, custom validation/six-day buckets, keyboard + pointer chart scrub/fullscreen, records, 19-key anatomy map tap/filter/select, pin→Progress→unpin, compare sheet options/switch/activation/custom/fit/focus return), `records-browser-check`, `measures-browser-check` (five explorer ranges + Split photo comparison) and `all-lifts-browser-check` (new range list + Performance read trend). Full local `npm run preflight` result: passed **75/75 required browser checks in 721.7 s** (concurrency 3, no timeout retries; progress-hub 131.1 s, touch-target 20.6 s, navigation-origins 49.9 s). An earlier full-preflight run exposed one touch-target failure on sub-44px SVG muscle polygons — fixed by making the SVG `role="img"` with pointer-addressable regions and the 44px native 19-muscle selector as the keyboard/screen-reader equivalent, so `touch-target-browser-check` now measures 2,064 controls with 1 documented geometric floor — and a transient navigation-origins timeout that passed standalone in 50.6 s before the final green run. After that green local run, exact-head CI surfaced two portability issues — missing-file doc links and Linux-font wrapping of the 320px Endurance band actions (487px tall vs the 470px budget) — fixed with backtick-free removed-module wording in entry docs and narrow-band padding/action compaction in `css/progress.css`; the affected `progress-hub-browser-check`, `doc_links` and `doc_facts` suites passed locally on the follow-up tree, and the final exact-head CI run is authoritative. Android: local Gradle `testDebugUnitTest lintDebug assembleDebug` `BUILD SUCCESSFUL` with Temurin JDK 17/Gradle 9.1.0/SDK 36 (52 tasks, 8 executed/44 up-to-date), merged manifest `versionName="0.20.0"`, APK `APP_VERSION="0.20.0"` and build id `b078542ad4564` (8.2 MiB debug APK). Captures: seven hub/detail modes (`390-light`, `390-dark`, `320-light`, `412-light`, `412-dark`, `390-light-200`, `320-dark-200`) plus photo split at three modes; `geometry.json` reports zero overflow, zero undersized hub buttons, five range chips/30D default, four summary cells, 19 anatomy keys, compare table fit with 12 metric rows, 7D seven weekday rows, year 53 weeks/4 tabs/3 visible of 12 months, photo split 72% with 44px range, zero page errors; representative renders inspected. Exact-head PR CI is authoritative; no merge/deploy/tag/publish and physical Android **NOT RUN**. Deferred: slice 5 external strength-import richness/portability (owner-scoped).
