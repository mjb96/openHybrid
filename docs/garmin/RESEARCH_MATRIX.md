# Garmin strength-training research matrix

Research date: **17 December 2026**. This is a product/engineering research note,
not a claim of complete or current feature parity. Store listings and manuals
change; verify any competitor detail before using it in outward-facing copy.
No code, images, copy, exercise media or visual design was copied from any
reviewed product.

## Sources reviewed

1. **openGym** — project README and `GARMIN.md` (architecture/notes on its
   Garmin workflow) and public issue/design discussion around watch logging.
2. **Garmin Forerunner 255 series owner manual — Strength activity / Garmin
   Connect strength features** (native watch Strength app, set/rep/rest flow,
   Garmin Connect activity delivery).
3. **Hevy** — Apple Watch and Wear OS product pages/help centre articles on
   live watch workouts, set logging, rest timers and syncing.
4. **Strong** — Apple Watch and Live Sync help/product pages on tracking sets
   on watch and syncing sessions with the phone.
5. **Connect IQ Store strength apps** (store listings/screenshots inspected as
   public research): *Strength & Workout Gym Tracker*, *Gym*, *Gym Tracker*,
   *Gym Workout Tracker*, *GymRun*, *IronLog*, *StrengthFlow*.
6. **Garmin Connect IQ developer documentation** — ActivityRecording, Storage,
   Communications, design guidelines, and the official Android Companion App SDK
   documentation/Maven Central artifact.
7. **Garmin Forerunner 255 Series Owner's Manual** — Overview/physical buttons,
   Recording a Strength Training Activity, Tips for Recording Strength Training
   Activities, Activities and Apps settings (Edit Weight, Lap Key) and controls
   menu (reviewed 17 December 2026).
8. **Garmin Connect IQ UX Guidelines and API docs** — Designing Workflows and
   Interactions (five-button behavior table), Views/interaction hints,
   BehaviorDelegate, InputDelegate and KeyEvent (reviewed 17 December 2026).

## Comparative observations

| Area | Observed approach in reviewed products | What OpenHybrid adopted | What we deliberately did not copy |
|---|---|---|---|
| Watch-first logging | Native Garmin Strength and watch-first gym apps let the athlete log sets with physical buttons and show the current/next set without reaching for the phone; Garmin uses START/SELECT as primary confirm and BACK/LAP as lap/rest. | Studio typography-led active/rest screens: chord-safe rounded selection bars, aligned pair rows, large target/log hero values, a bright rest ring with LAST/NEXT/HR, one-press SELECT logging, UP/DOWN weight/rest adjust, hold-UP Menu on primary screens, hold-repeat in edit/list overlays and BACK as safe Menu/back. | Layouts, icons, wording, animations, colour systems and any proprietary screenshots. |
| Phone optionality | Apple Watch/Wear OS apps and several CIQ gym apps can run a workout on the watch while the phone is away, syncing later. Some depend on the phone for plan browsing or setup. | Cached tomorrow/upcoming/routines + recent/favourite exercises live on the watch; logging offline is first-class. | Account/cloud login, social feeds, subscription paywalls, remote media. |
| Plan fidelity and set identity | Strong/Hevy-style trackers map sets to exercises and keep completed work when sets are edited or added. | Global stable planned IDs `e{ex}s{set}`, added IDs `a{n}`, plan content hashes `ph`/snapshot version `pv` + bounded plan history so an older cached plan is never attributed to a newer plan revision, idempotent import through existing template/routine/one-off owners. | Closed-source database schema, exercise catalogue data, videos/GIFs, branded plan content. |
| RIR/effort | Hevy/Strong and gym loggers distinguish effort ratings; an unrated set is not the same as failure/RIR 0. | Explicit `null` unrated vs `0` RIR 0, 0.5-step RIR 0–4, optional set-failure flag; imported to existing RIR/RPE fields. | Any proprietary scoring/readiness algorithm or renamed scales. |
| Rest timing | Watch apps generally keep rest counting while the screen is off/reopened; some allow phone-side timer controls. | Absolute persisted `restEndsAt` on watch, vibrate/ending-warning preferences, BACK to rate while resting; phone can send ±15 s/skip but never runs a duplicate countdown. | Fake countdowns that drift with app lifecycle, or watch UI templates. |
| Corrections and navigation | Mature trackers let users fix a logged set, skip/add sets, and jump between exercises without losing history. | Edit weight/reps/duration/distance, logged-set correction, cycle set type, add/skip set/exercise, add/substitute exercise, overview jump; BACK keeps the workout. | Any copy of competitor menu hierarchy, wording or art. |
| Garmin activity delivery | Native Strength records a Garmin activity and sends it through Garmin Connect; third-party CIQ apps often use Fit/ActivityRecording similarly. | Optional `ActivityRecording` Strength Training session (lap per logged set), saved only on completion and reported honestly if off/failed. | Claiming Garmin Connect display/calorie/load metrics before physical validation. |
| Sync durability | openGym's Garmin notes and production watch/phone systems need queueing/retries and idempotent acknowledgement; a watch workout cannot vanish on disconnect or storage failure. | Durable phone outbox/receipt ledger, persistence-gated `ack` with rollback, durable partial-completion staging, bounded `doneChunk` transfer for every legitimate workout, watch transactional persistence, cache/config identity keys for reinstall/backup/replacement recovery, monotonic revisions, duplicate/stale rejection, conflict preservation + explicit separate resolution. | openGym source, protocol implementation, assets, or its Garmin documentation text. |
| Setup and privacy | Garmin Connect Mobile + CIQ app install is common friction; many products require accounts/cloud sync. | Official Garmin Connect Android SDK behind a narrow trusted bridge; no new account/backend/Bluetooth permission; Settings setup/troubleshooting; browser clearly unsupported. | Garmin Connect UI imitation, Garmin logos beyond nominative references, store upload automation. |

## Adoption record (openGym review)

The earlier openGym review (captured in the draft prototype branch history)
informed three engineering patterns:

1. **Outbox + acknowledgement** — never treat “transmit returned” as “phone
   saved”; retain the watch result until a durable ack.
2. **Stable set IDs** — corrections/imports must be idempotent and map back to
   the exact planned/added slot.
3. **BACK safety** — destructive or context-losing actions need confirmation or
   an options menu rather than silent discard.

These are architectural lessons only. No openGym source code, wire format,
screenshots, exercise media or copy was reused; OpenHybrid's protocol, UI,
sync engine and watch app were authored for this repository's existing owners.

## Button interaction and refinement review (17 December 2026)

Following the hardening pass, the watch app was reviewed as a five-button,
round-MIP product rather than a small screen:

- **Native conventions confirmed** from the Forerunner 255 manual and Connect
  IQ docs: LIGHT toggles backlight / holds controls; UP/DOWN navigate and
  increase/decrease; hold UP opens Menu; START/SELECT chooses/confirms; BACK
  returns / records lap-rest in native activities. Five-button devices use
  `onPreviousPage`, `onNextPage`, `onSelect`, `onBack` and `onMenu`, with raw
  `onKeyPressed`/`onKeyReleased` for duration/repeat tracking.
- **Design judgement:** OpenHybrid keeps SELECT as the explicit one-press set
  log (safer than native BACK/LAP when a user expects BACK to close layers),
  makes BACK non-destructive (Menu/back/resume/cancel), and preserves hold-UP
  Menu on primary screens without altering the focused value. Value/list
  overlays use hold-repeat, with acceleration only in numeric edits.
- **Independent review findings fixed:** earlier selection rectangles could
  clip at circular edges and several hints truncated; the rest ring crossed
  the header at full brightness; edit headers showed the cursor exercise
  rather than the edited logged set; the logged list started at the first set
  and omitted weight; "Back to workout" in Review called the paused-only
  resume; failure toggle targeted a pending set; skip/undo/restore/error notes
  all used warning amber; Ready only showed three exercises with no paging;
  Welcome advertised BACK Options though BACK exited; mode menus buried Finish
  and correction actions. Each is now corrected and covered by the 44-state
  simulator set, 11 stress captures, 16 button-journey screenshots/log and the
  `garmin_button_model` contract test. The shared [`BUTTON_MODEL.md`](BUTTON_MODEL.md)
  matrix is the reference for hardware verification.

## Hardening and UX review follow-up (17 December 2026)

Before hardware testing, the implementation was reviewed against its own
protocol, storage and visual goals rather than competitor screens:

- **Durability review:** the watch→phone completion path previously assumed a
  single `done` payload fit the native message limit and the phone outbox ack
  did not depend on a confirmed synchronous local save. The hardening pass
  reconciled limits on both runtimes, added bounded `doneChunk` transfer with
  durable all-or-nothing reassembly, guarded ack/flush/rollback on confirmed
  phone persistence, made watch critical writes transactional with visible
  retry notes, and added simulator-only storage failure injection plus 11
  regression tests.
- **Identity review:** cache/config revisions could collide after a phone
  reinstall, older backup restore, watch replacement or diverged counters, and
  a completion from an older cached plan could be matched to a newer plan.
  Content keys (`ck`, cache `key`), echo fields in `hello`, revision bumping
  and bounded plan snapshot history now make those cases explicit and safe.
- **Watch UX review:** 260 × 260 round MIP screenshots were inspected for
  truncation and hierarchy. The pass moved to a consistent Studio layout
  (selection bars, dividers, hero values, rest ring, RIR dots, pluralised
  counts, two-line long-name wrapping), added dedicated set-type/settings
  views and undo/restore recovery, and stress-tested long names, 325 kg × 25,
  time/distance targets and edit fields. Before/after captures are preserved in
  `docs/garmin/evidence/ux-before/` and `docs/garmin/evidence/simulator/`.
- **No competitor copying:** these changes derive from OpenHybrid's own Studio
  design system and usability defects found in rendered captures.

## Garmin platform constraints confirmed from official documentation

- `Storage.Application` values have a 32 KB per-value ceiling on the target
  device; the watch stores one bounded state dictionary and stages cache
  transfers before commit.
- Phone messaging requires the `Communications` permission and the official
  Android Companion App SDK requires Garmin Connect Mobile installed and
  running. The SDK's AAR manifest adds its package query, binding service and
  internal dialog activity; the integration adds no Bluetooth permission.
- `ActivityRecording` requires the `Fit` permission and an explicit `:name`,
  `:sport` and `:subSport` session dictionary. Simulator ActivityRecording/HR
  output is synthetic, not sensor or hardware proof.
- `Math.abs` / `String.split` are not available on the target device; the watch
  code uses explicit helpers. This was caught and fixed during simulator runs.

## Open questions reserved for hardware testing

- Real HR sensor freshness/accuracy and display behavior during rests/sets.
- Garmin Connect Mobile binding/permission prompts and reconnection timing on
  Pixel 8 Pro.
- Whether saved Strength Training activities appear with expected name, laps
  and timing in Garmin Connect after Bluetooth sync.
- Real button feel, hold-repeat timing, screen readability in daylight, battery
  cost over a 60–90 minute session, and memory behavior with multiple cached
  plans.
- Mid-workout app kill behavior and FIT segment caveat (see
  [`HARDWARE_TESTING.md`](HARDWARE_TESTING.md)).
- Real device storage exhaustion/OS suspension timing and recovery, since the
  automated proof uses injected save failures and simulator storage.
- Daylight legibility and button feel of the refined Studio watch screens —
  including hold-UP Menu timing and edit hold-repeat feel — per
  [`BUTTON_MODEL.md`](BUTTON_MODEL.md) and Scenario notes.
