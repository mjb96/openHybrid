# Competitive review — public evidence, 19 December 2026

*Scope: current official/public product pages, help centres, store listings and
public repository documentation, accessed **19 December 2026**. No competitor
accounts were created, no apps were installed or tested hands-on, no source
code, media, copy or UI was copied, and no capability or price is invented.
Official vendor pages are marketing material and prices vary by region, store
and promotions; treat exact prices as dated US list observations and re-check
checkout before outward-facing claims. "Unknown" means not verified from a
credible public source in this pass, not "absent".*

## 1. Market frame

OpenHybrid is a **local-first, offline PWA + bundled Android app** focused on
strength and hybrid training, with its own programme/routine editor, active
logger, progress analytics, saved receipt/Share Studio and local FIT activity
import/detail (added in `0.21.0`). It has **no account, cloud sync, social
feed, subscription, ads or runtime AI**. Its strongest direct reference set
splits into four groups:

1. **Mainstream strength loggers** — Hevy, Strong, Liftin’, FitNotes, Boostcamp,
   Alpha Progression.
2. **Algorithmic adaptive programming** — MacroFactor Workouts, Alpha
   Progression, Boostcamp Pro, Liftin’ automatic progression.
3. **First-party wearable ecosystem** — Garmin Connect + native Strength /
   Garmin Coach.
4. **Open-source watch companion** — openGym (Connect IQ watch app plus phone).

## 2. Capability comparison matrix

Legend: **Ahead** = OpenHybrid materially stronger than the named product in
this public evidence; **Comparable** = broadly similar capability at this
level; **Behind** = competitor publicly offers materially more; **Missing** =
OpenHybrid lacks it; **Unknown** = public evidence not clear enough to score.
Rows are evaluated for a **strength-first hybrid athlete who values local data
ownership**; they are not a universal ranking.

| Capability | OpenHybrid `0.21.0` | Hevy | Strong | FitNotes | Liftin’ | Boostcamp | Alpha Progression | MacroFactor Workouts | Garmin Connect / native watch | OpenGym Garmin |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fast strength set logging (weight/reps/rest/previous) | **Comparable** — 3 taps to first completed set in journey B; exercise rail/sticky stats/suggestion; PWA + Android | **Comparable** — one-tap/prev performance, rest timers, RPE, set types | **Comparable** — simple 2-tap logging, rest timers, RPE | **Comparable** — clean Android logging, rest timer, routines, PRs | **Comparable/Ahead** — next-set dominant screen, one-tap logging, Live Activity | **Comparable** — full tracker, RPE, rest timer, PRs | **Comparable** — per-set targets, rest alarm, supersets/drop sets | **Comparable** — detailed tracker, RIR/failure/drop/partials, right/left side tracking | **Comparable** native watch; phone editing of weight/reps/rest after activity | **Comparable** phone-driven watch logging; button/touch UIs; watch offline queue |
| Rich set semantics (RIR 0 vs unrated, effort settings, bodyweight/assisted/banded, load modes, holds/carries) | **Ahead** — explicit RIR/RPE inline effort, distinct unrated/0, bodyweight/assisted/banded, time/distance holds/carries, v2 calculation snapshots | **Comparable** — RPE, warm-up/drop/failure, supersets; bodyweight/assisted support not all verified | **Comparable** — RPE, supersets, drop sets, warm-up calc; semantics less explicit | **Comparable** — weight/reps/time/distance, set types/comments, 1RM; RIR/band semantics unknown | **Comparable** — RPE, progression rules, warm-ups, plate calc; full bodyweight/band semantics unknown | **Comparable** — RPE 6–10, supersets/drop sets/warm-up templates; bodyweight nuances unknown | **Comparable** — RIR, periodization, deloads, plate/warm-up calc; bodyweight modes unknown | **Ahead/Comparable** — RIR, failure, drop, partials, myoreps, right/left side tracking; explicit load-mode semantics unknown | **Behind/Unknown** — native sets/reps/weight/rest; RIR/band/assisted semantics not documented | **Unknown** — watch logging, RIR 0–4, weight/reps/duration/distance and user notes; smaller ecosystem |
| Programme/routine building and library | **Comparable/Behind** — strong editor (targets/RIR/progression style/week modifiers, custom plans, routines); small built-in catalogue vs massive libraries | **Comparable** — 4 routines free/unlimited Pro, 26+ splits/templates, 7 custom exercises free | **Comparable** — unlimited templates Pro, routine builder, scheduling | **Comparable** — routines/supersets, copy/move workouts, calendar | **Ahead** built-in PPL/5×5/5-3-1/nSuns/GZCLP etc + custom; **Comparable** on progression | **Ahead** — 14,000+ programs, 130+ coach-designed, uncapped multi-week builder (RPE/%1RM/supersets/phases) | **Ahead** — personalized plan generator, built-in plans, multiple gyms | **Ahead** — personalized program generation, custom builder, periodization, select Jeff Nippard imports | **Comparable/Ahead** — Garmin Coach/Fitness Coach adaptive plans, custom workouts sync to watch | **Comparable** — phone routines/watch; imports Strong/Hevy/FitNotes per GitHub notes |
| Automatic progression / adaptive programming | **Comparable** — evidence-gated adaptive engine (double/linear/rep-first/autoregulated, focus, prescribed RIR/RPE, setups, return-age, deload preview); conservative and inspectable; not auto-generating whole plans | **Comparable** — Hevy Trainer in Pro provides personalized programs, overload suggestions, progress reports | **Comparable/Behind** — routine templates/progression, less algorithmic coaching publicly documented | **Comparable/Behind** — progression rules/goals/charts; adaptive coaching not documented | **Ahead** — per-exercise automatic progression (linear, 5/3/1 TM, double, deloads) built in | **Comparable/Ahead** — Auto Progression Pro (linear/double/missed-rep), Personalized Programs Pro | **Ahead** — per-set weight/rep recommendations from history; periodization/deloads | **Ahead** — rule-based Smart Progression auto-adjusts targets session-to-session | **Comparable** — Garmin Coach adaptive running/strength/fitness plans; strength plan 4–5 weeks | **Unknown** — phone-side progression? not verified from primary docs |
| Exercise library and technique media | **Behind** — 5,712 entries = 157 reviewed core + 5,555 metadata-only; written guidance only, no motion/video media (deliberate licensing boundary) | **Ahead** — large library with demonstrations/media + custom | **Comparable/Behind** — exercise library with custom exercises; media limited | **Comparable** — Android library/categories/custom exercises; no rich video ecosystem | **Comparable/Ahead** — 300+ exercises and technique content; no video claim verified | **Comparable** — exercise demos + custom exercises | **Ahead** — 795 exercises with demonstration videos/setup instructions | **Ahead** — 900+ exercises, technique videos by Jeff Nippard, custom exercises | **Comparable** — Garmin exercise catalogue on watch/Connect; video not native strength core | **Behind** — text/numbers on watch; openGym phone catalogue outside this review |
| Progress analytics, charts, muscle/records | **Comparable/Ahead** — ranges 7D/30D/3M/1Y/All + custom, interactive charts, 19-muscle anatomical map, block/period comparisons, records book, PR history, setup/convention isolation, consistency heatmap, bodyweight/measurements, Share Studio | **Comparable** — PRs/e1RM, volume, charts, muscle distribution/heatmap; 3 months free, all-time Pro | **Comparable** — PRs/charts/history/body measurements (payment gated charts per help) | **Comparable** — graphs, PRs, statistics, goals, body tracker, calendar | **Comparable** — charts, e1RM, volume, measurements, photos, calendar | **Ahead** — Strength Score views, Muscle Tracker body heatmap/radar, exercise analytics/records/charts (Pro) | **Comparable/Ahead** — exercise/muscle/training/measurements charts + correlations | **Comparable** — charts, volume, PRs, photos/body metrics, customizable dashboard | **Comparable** — rich Garmin Connect health/training dashboards, strength activity metrics; Connect+ adds premium insights | **Behind** — watch summary/HR; phone app depends on own ecosystem |
| Strength + cardio/hybrid in one product | **Ahead** — strength sessions + running planning/logging + FIT import/detail for running/cycling/functional/etc + hybrid Progress; running expansion kept deferred | **Comparable** — strength logger + Strava sync; cardio logging less rich | **Behind** — strength-first; cardio not core | **Comparable/Behind** — strength primarily; some distance/time exercise types; no rich FIT detail | **Comparable** — strength-first, Apple Health/Strava integrations | **Comparable** — strength programs + Health integration; cardio analytics less visible | **Behind** — strength/hypertrophy focus; cardio not primary | **Behind** — strength/hypertrophy focus; no FIT engine publicly documented | **Ahead** ecosystem — Garmin multi-sport activities, strength, running, cycling, health, Body Battery, etc. | **Behind** — strength-focused watch companion |
| Wearable/watch + multi-platform apps | **Missing/Behind** — PWA + Android WebView; no native watch app shipped (Garmin PR `#534` draft only); no iOS app | **Ahead** — iOS/Android/web/Apple Watch/Wear OS | **Ahead/Comparable** — iOS/Android/Apple Watch/Live Sync | **Behind** — Android only (official site says only Android) | **Ahead platform** — iPhone/iPad/Mac/Apple Watch; Apple Health, Siri, Live Activity, MCP AI | **Comparable** — iOS/Android, Health/Health Connect, Live Activity; no watch app publicly verified | **Comparable** — iOS/Android, Health/Health Connect, Live Activity, widgets | **Comparable** — iOS/Android; Health/Health Connect? not verified in this pass | **Ahead** — first-party Garmin watches/Connect ecosystem | **Comparable** — Garmin Connect IQ watch app + iOS/Android companion (GitHub says 130 target devices documented; store listing live) |
| Garmin/device integration | **Missing shipped** — FIT file import/detail works; no live Garmin bridge or native Garmin activity sync; draft PR `#534` exists | **Missing** — Hevy public help says Garmin API access rejected; no integration | **Unknown/Behind** — Apple-centric; Garmin not documented | **Behind** — Android standalone; no Garmin Connect integration documented | **Comparable** — Apple Watch/Health/Strava; Garmin not primary | **Comparable** — Health/Health Connect; Garmin not verified | **Comparable** — Health/Health Connect; Garmin not verified | **Unknown** — Health integrations not verified in this pass | **Ahead** — native Garmin Strength/activity/HR/Coach sync | **Ahead (open-source)** — direct Connect IQ watch sync via Garmin Connect Mobile; records Garmin activity/heart rate |
| Offline operation / local-first ownership | **Ahead** — installable PWA + bundled Android; all data on device, no account/cloud; offline logging verified; Android atomic mirror | **Behind** — online accounts/cloud sync; offline cache/limited offline use | **Behind** — Strong accounts/cloud sync; offline behavior not primary | **Ahead** — Android local database, free, no ads; optional Google Drive auto-backup (user-controlled) | **Comparable** — iCloud sync means user-owned Apple cloud, no vendor account; offline likely | **Behind** — account/cloud sync, iCloud/Google sign-in; offline once loaded | **Behind** — cross-device sync/cloud; no-account claim listed for free app — verify | **Behind** — accounts/subscription/cloud | **Behind** — require Garmin Connect account/cloud for sync | **Comparable/Ahead** — phone is source of truth, watch local; optional Health export; Garmin app account/Connect required for CIQ link |
| Data export / backup / portability | **Ahead core, partial richness** — complete JSON backup envelope v4 with streams + merge/replace + previous snapshot + corrupt protection; CSV/context/plan JSON; **own 500-FIT backup can exceed own restore cap (P0)**; CSV lacks convention/side richness | **Comparable** — CSV export + import from Strong; routine/data portability via cloud account | **Comparable** — CSV export, account sync; import paths limited | **Comparable/Ahead** — `.fitnotes` full backup/restore + Google Drive auto-backup, CSV export; CSV not restorable | **Comparable** — iCloud sync, Hevy import, CSV export | **Comparable/Behind** — program sharing/cloud; data export/import less documented | **Comparable** — CSV export, sharing, sync; import format not verified | **Behind** — export data any time; no import of past workout data from other apps (explicit FAQ) | **Comparable** — Garmin Connect data export; FIT files; no third-party workout import richness | **Comparable** — imports Strong/Hevy/FitNotes per repo docs; Garmin account/Connect ecosystem |
| Pricing model (dated US observations) | **Free, open source (AGPL-3.0-only)** — no paywall/subscription; user supplies device/storage; no APK public release yet | Freemium: Free tier; Pro **$2.99/mo, $23.99/yr, $74.99 lifetime** per Hevy pricing comparison (14 Oct 2026) | Freemium: Free tier; Pro **$4.99/mo, $29.99/yr, $99.99 lifetime** per Hevy comparison/support context; verify store | **Free, no ads** (official); optional Supporter app for exercise-specific units | Free up to 5 workouts/mo; Unlimited **$2.99/mo, $24.99/yr, $99.99 once** (US) | Free robust tier; Pro **$4.99/mo billed $59.99/yr** with 7-day trial or **$14.99/mo** | Free tier; Pro **$12.99/mo or $79.99/yr** (US), 14-day yearly trial | Premium only, 7-day trial; **$11.99/mo, $47.99/6mo, $71.99/yr**; bundle $89.99/yr | Garmin Connect app free with device; **Connect+ $6.99/mo or $69.99/yr** optional (Garmin press release) | Free open-source app (store listing); Garmin hardware + Garmin Connect account |
| Privacy/account model | **Ahead** — no account/ads/telemetry/network runtime; strict CSP; local-only; data leaves only on explicit export/share | Account + social/cloud; privacy policy governs cloud data | Account + cloud sync | Local Android + optional Google Drive backup; free no ads | iCloud (user account), no vendor account | Account/cloud + social/program community | Account/cross-device sync | Account/cloud, premium | Garmin account/cloud required; health ecosystem | Local phone + watch via Garmin Connect; open source |

### Reading the matrix honestly

- OpenHybrid is **ahead** where it deliberately invested: local-first privacy
  and ownership; explicit set semantics/validation; robust local backup/merge
  (with the P0 size-limit exception); inspectable progression/recovery systems;
  and hybrid strength + FIT activity detail in one local app.
- OpenHybrid is **behind** on ecosystem breadth that competitors spent years
  building: native multi-platform/watch apps, cloud sync/social/community,
  huge curated programme libraries, exercise demonstration media, and
  auto-generated personalized programming. Some of these are explicit
  non-goals; others (Garmin, portability, richer programme/routine sharing)
  are planned candidates.
- **No capability or price above is inferred from marketing copy beyond the
  cited page.** Where a feature is not documented in an official/credible
  public source it is marked Unknown/Behind rather than Missing.

## 3. Product notes and sources (accessed 2026-12-19)

### Hevy

- Free/unlimited logging with limits: 4 routines, 7 custom exercises, 3 months
  history; Pro unlimited routines/custom exercises, all-time stats, advanced
  stats, warm-up calculator, Hevy Trainer personalized programs/progression
  recommendations/reports. iPhone/Android/web/Apple Watch/Wear OS; RPE,
  warm-up/drop/failure, supersets, rest timers, plate calculators, PRs/e1RM,
  muscle distribution, body measurements, social feed, Strava sync, CSV export
  and Strong import.
- Pricing comparison page (updated 14 Oct 2026) lists Pro $2.99/mo, $23.99/yr,
  $74.99 lifetime; store regional pricing varies.
- Garmin: official Hevy help article says Garmin rejected API access and Hevy
  is not integrating at this time (alternatives rejected as not meeting
  standards).
- Sources: `https://help.hevyapp.com/hc/en-us/articles/33106320824727-Everything-You-Need-to-Know-About-the-Hevy-App-2026-Features-Guide`,
  `https://help.hevyapp.com/hc/en-us/articles/35119778922263-Hevy-Pro-Subscription-How-to-get-Pro-and-What-Does-It-Include`,
  `https://hevyapp.com/hevy-pricing-comparison`,
  `https://help.hevyapp.com/hc/en-us/articles/35361029194647-Hevy-and-Garmin-Integration-Update-Why-It-s-Not-Possible-Yet`
  (all fetched 2026-12-19).

### Strong

- Help centre: free max 3 workout templates (article 105), PRO adds unlimited
  templates, body-part measurements, all charts, plate/warm-up calculators,
  custom icons/themes; Strong accounts free; data exportable/not locked out.
- Official site: iPhone/Android/Apple Watch; Strong Cloud; supersets, custom
  exercises, CSV export, Apple Health, RPE, advanced charts, muscle heat map,
  workout sharing, workout scheduling, custom timers; 3M+ users/30M+ workouts
  (site shows both 3M+/5M+ variants in different sections, so treat counts as
  marketing claims).
- Pricing: Hevy comparison lists Strong $4.99/mo, $29.99/yr, $99.99 lifetime
  (verify current store before citing); helper article predates current pricing.
- Sources: `https://www.strong.app/`, `https://help.strongapp.io/article/105-about-templates`,
  `https://help.strongapp.io/article/132-strong-pro`, `https://hevyapp.com/hevy-pricing-comparison`.

### FitNotes

- Official site: "A clean, simple, powerful workout tracking app only available
  on Android. Free to use and no ads — ever!" Links only Google Play. (Do not
  attribute separate iOS listings to this product without verification.)
- Official docs: workout tracking (sets/types/notes/supersets/copy/move),
  rest timer, 1RM/set/plate calculators, routines, calendar filters, body
  tracker (custom measurements/goals), progress graphs/PRs/statistics/goals,
  light/dark themes, metric/imperial units (per-exercise units Supporter on
  Google Play), `.fitnotes` backup/restore (overwrites current data),
  automatic Google Drive backup (5 recent), CSV export for workout/body data
  (CSV cannot restore data), PR recalculation and selective history deletion.
- Sources: `https://www.fitnotesapp.com/`, `https://www.fitnotesapp.com/help_overview/`,
  `https://www.fitnotesapp.com/settings/`.

### Liftin’

- Official press kit (updated Oct 2026): iPhone/iPad/Mac/Apple Watch; free to
  download with Unlimited $2.99/mo or $24.99/yr (free trial) or $99.99 once
  (US); automatic progression per exercise (linear, 5/3/1 training-max cycles,
  double progression, deloads); built-in PPL, 5×5, Wendler 5/3/1, nSuns, GZCLP,
  PHUL, Upper/Lower, Full Body; one-tap set logging, warm-ups, plate
  calculator, rest timers, supersets, Live Activity; Apple Watch standalone or
  mirror; Apple Health, Strava, Siri/Shortcuts, widgets, Hevy import, CSV
  export; iCloud sync with no Liftin’ account; AI program/routine generation
  via Apple Intelligence and ChatGPT/Claude/MCP connector. 300+ exercises
  claim from press/listing context; media not independently verified.
- Source: `https://liftinapp.co/press/`.

### Boostcamp

- Official features page (updated Oct 2026): 14,000+ programs (130+ coach
  designed); free tracker with RPE 6–10, rest timers, live PR badges, weekly
  report, Strength Score (0–100 DOTS-based across 13 lifts) view, 10 plate
  calculator uses, uncapped custom multi-week builder, supersets/drop
  sets/warm-ups, swap exercise, 3 custom exercises; Pro adds 20+ exclusive
  coach programs, Strength Score Level/Max/Balance, Muscle Tracker body
  heatmap/radar/table, Personalized Programs, Auto Progression (linear/double/
  missed-rep), exercise analytics/records/charts, unlimited plate/warm-up/
  custom exercises. iOS/Android; offline once a program is loaded; cloud sync
  next online; iCloud/Google sign-in; Apple Health/Health Connect; social feed.
- Pro pricing: **$4.99/mo billed $59.99 yearly** with 7-day trial, or
  **$14.99/mo** monthly.
- Sources: `https://boostcamp.app/features`, `https://boostcamp.app/pro`.

### Alpha Progression

- Official fact sheet (info current Sept 2026): plan generator, per-set
  progression recommendations, 795 exercises with demonstration videos, manual
  plans/standalone workouts, unlimited logging free, RIR/periodization/deloads
  Pro, rest timer with alarm, supersets, drop sets, estimated 10RM/1RM, notes,
  offline logging, plan/workout sharing, CSV export, multiple gyms Pro,
  custom exercises/images, charts Pro, PRs, streaks, achievements, training
  reports, body measurements, 13 languages, cross-device sync, Apple Health/
  Health Connect, Live Activity/Android notifications, light/dark, no account
  required, free tier no ads, Pro trial. Pro $79.99/yr or $12.99/mo (US), 14-day
  trial on yearly.
- Sources: `https://alphaprogression.com/en/fact-sheet`,
  `https://alphaprogression.com/en/subscribe`.

### MacroFactor Workouts

- Official workouts page: personalized workout plan, data-driven progressive
  overload (rule-based, not generative AI), intuitive tracker with rest time,
  drop sets, RIR, failure, partials, myoreps, right/left side tracking, 900+
  exercises with Jeff Nippard technique videos, custom builder/import select
  Jeff Nippard programs, progress photos/body metrics, charts by muscle,
  equipment/gym profiles, smart swaps/warm-ups, plate calculator, no ads,
  privacy-first, export data any time; no import of past workout data from
  other apps (FAQ), only strict-format program spreadsheet imports.
- Pricing: $11.99/mo, $47.99/half-year, $71.99/yr (USD), bundle with
  MacroFactor Nutrition $89.99/yr; 7-day trial; no free tier.
- Sources: `https://macrofactor.com/workouts/`, `https://macrofactor.com/workouts/price/`.

### Garmin Connect / Garmin Strength ecosystem

- Official Garmin support: Strength Training on a Garmin device records sets
  and reps with rest periods; custom strength workouts can be created and
  synced directly to the device; weight limits and editing during activity
  documented; Garmin Connect Workouts builder (Training & Planning > Workouts >
  Create a Workout). Garmin Strength Coach/Fitness Plans support customizable
  plans, 4–5 week plans, optional de-load week, rescheduling (support page).
- Garmin Connect+ optional subscription: $6.99/month or $69.99/year after
  30-day trial per Garmin press release (Connect app itself free with device).
- Strengths: first-party watch setup, native activity/HR/health metrics,
  guaranteed Garmin Connect integration, multi-sport ecosystem. Limits for
  OpenHybrid comparison: closed ecosystem/account, not local-only, not a
  strength-first logger with OpenHybrid's explicit set semantics or local
  backup/merge model.
- Sources: `https://support.garmin.com/en-US/?faq=LcYGZd4EOZ9PkTY5YRvin5`,
  `https://support.garmin.com/en-US/?faq=nmscDSgbdL5UiBBsV4IHBA`,
  `https://support.garmin.com/en-US/?faq=wZ52AaLbLG2GC1Lxu2l4k7`,
  `https://support.garmin.com/en-US/?faq=pVtmVTZz7C97GZHxtMWgs8`,
  `https://garmin.com/newsroom/press-release/wearables-health/elevate-your-health-and-fitness-goals-with-garmin-connect`,
  `https://www.garmin.com/en-US/p/1565777`.

### OpenGym on Garmin (open source)

- Public GitHub `DuarteSantos8/openGym` and `docs/GARMIN.md` (fetched
  2026-12-19): Connect IQ watch app in Monkey C; phone stays source of truth,
  watch follows workout/logs sets and can start today's routine; **v1.4.5**
  phone bridge via Garmin Connect IQ Companion SDK on Android and iOS;
  Connect IQ Store listing since November 2026; documented 130 target devices
  in `manifest.xml`, simulator-tested (no real watch met per doc), includes
  button/touch layouts, e.g. fr255/fr55 buttons-only MIP; phone runs
  workout during watch-only logging, outbox/ack protocol, rest sync, heart
  rate per set; imports Strong/Hevy/FitNotes per repository notes; open
  source project with its own AGPL/licence boundaries and Garmin SDK terms.
- Relevant lesson: an open-source Garmin companion is feasible and already
  distributed; OpenHybrid's draft PR `#534` is intentionally narrower
  (`fr255m` only, no store submission) and still hardware-gated.
- Sources: `https://github.com/DuarteSantos8/openGym`,
  `https://raw.githubusercontent.com/DuarteSantos8/openGym/main/docs/GARMIN.md`.

### Other adjacent products (not scored in depth)

RP Hypertrophy, Jefit, Fitbod, StrengthLog, Lyfta, Liftosaur, SetGraph,
RepCount, Caliber, Gravl and others appear in public comparison tables (e.g.
Hevy pricing comparison) with dated prices, but were not individually verified
against official sources in this pass. They are marked **unknown / out of
scope** rather than scored from third-party summaries. Prior external audit
(`docs/research/external-fitness-app-audit/`) covers additional open-source
projects and licensing boundaries.

## 4. Clean-room and licensing lessons

- **No copying:** the prior external audit's licensing assessment still
  applies (`docs/research/external-fitness-app-audit/LICENSING.md`): proprietary
  apps (Hevy, Strong, FitNotes, Liftin’, Boostcamp, Alpha Progression,
  MacroFactor, Garmin ecosystem) are behavioural research only; do not copy
  code, UI, copy, screenshots, exercise media or proprietary data formats.
- OpenGym's existing catalogue metadata attribution is already recorded in
  `NOTICE.md`; no additional openGym source, Garmin sample code, media or
  protocol implementation was copied into OpenHybrid or this review. Garmin
  PR `#534` uses original Connect IQ code, Garmin's official Companion SDK
  under Garmin licence, Roboto-derived Apache-2.0 bitmap fonts and an
  Apache-2.0 test-only interoperability codec; those obligations remain under
  owner/legal review before any merge/distribution.
- **Concepts worth adapting independently (not copied)**:
  1. A normalized, explicit import-validation report with original vs adjusted
     values and duplicate fingerprints for programme/routine exchange
     (addresses OpenHybrid's silent plan-JSON clamping; see [PORTABILITY.md](PORTABILITY.md)).
  2. Clear "building your baseline" handling before readiness/overtraining
     verdicts (protects beginners from the F-profile false escalation).
  3. Watch interactions that keep logging phone-optional and sync durable;
     already explored in draft PR `#534`, pending hardware evidence and a
     duplicate-activity policy with FIT import.
  4. Honest export/backup sizing and stream controls (e.g. explicit
     "streams/route media excluded" or split archives) — a general lesson from
     reviewing own backup limits rather than copying a competitor.
- **Deliberately not adopted:** cloud/account/social dependencies, paywalls,
  ad/telemetry SDKs, remote AI calls, runtime media CDNs, auto-generated
  daily workouts and auto-altering plans without preview/Undo, or broad
  feature cloning. OpenHybrid's advantage is trust and focus, not feature
  count parity.

## 5. Competitive conclusions for v1.0 positioning

1. **Do not compete on library/program volume or social/cloud.** Hevy,
   Boostcamp, Liftin’, Alpha Progression and MacroFactor already exceed
   OpenHybrid on media, built-in programmes or auto-programming; copying them
   would violate product boundaries and dilute the local-first differentiator.
2. **Defend the differentiated core:** offline/local ownership, explicit set
   semantics, inspectable adaptive coaching, hybrid strength + FIT detail,
   Share Studio, and robust backup/recovery. Fix the backup self-restore P0
   and first-week escalation P1 before marketing reliability/trust.
3. **Close discoverable gaps with high value/effort ratio:** improve
   programme/routine portability/validation (deferred §18.7), make first-weeks
   onboarding/readiness honest, and decide Garmin scope. Native iOS/watch
   expansion remains a product/scope decision, not a review recommendation.
