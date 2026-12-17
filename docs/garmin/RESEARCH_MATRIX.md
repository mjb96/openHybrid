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

## Comparative observations

| Area | Observed approach in reviewed products | What OpenHybrid adopted | What we deliberately did not copy |
|---|---|---|---|
| Watch-first logging | Native Garmin Strength and watch-first gym apps let the athlete log sets with physical buttons and show the current/next set without reaching for the phone. | Current exercise/next set dominate the active screen; one-press SELECT logs; UP/DOWN adjust load; BACK opens options. | Layouts, icons, wording, animations, colour systems and any proprietary screenshots. |
| Phone optionality | Apple Watch/Wear OS apps and several CIQ gym apps can run a workout on the watch while the phone is away, syncing later. Some depend on the phone for plan browsing or setup. | Cached tomorrow/upcoming/routines + recent/favourite exercises live on the watch; logging offline is first-class. | Account/cloud login, social feeds, subscription paywalls, remote media. |
| Plan fidelity and set identity | Strong/Hevy-style trackers map sets to exercises and keep completed work when sets are edited or added. | Stable planned IDs `e{ex}s{set}`, added IDs `a{n}`, idempotent import, existing OpenHybrid template/routine/one-off owners. | Closed-source database schema, exercise catalogue data, videos/GIFs, branded plan content. |
| RIR/effort | Hevy/Strong and gym loggers distinguish effort ratings; an unrated set is not the same as failure/RIR 0. | Explicit `null` unrated vs `0` RIR 0, 0.5-step RIR 0–4, optional set-failure flag; imported to existing RIR/RPE fields. | Any proprietary scoring/readiness algorithm or renamed scales. |
| Rest timing | Watch apps generally keep rest counting while the screen is off/reopened; some allow phone-side timer controls. | Absolute persisted `restEndsAt` on watch, vibrate/ending-warning preferences, BACK to rate while resting; phone can send ±15 s/skip but never runs a duplicate countdown. | Fake countdowns that drift with app lifecycle, or watch UI templates. |
| Corrections and navigation | Mature trackers let users fix a logged set, skip/add sets, and jump between exercises without losing history. | Edit weight/reps/duration/distance, logged-set correction, cycle set type, add/skip set/exercise, add/substitute exercise, overview jump; BACK keeps the workout. | Any copy of competitor menu hierarchy, wording or art. |
| Garmin activity delivery | Native Strength records a Garmin activity and sends it through Garmin Connect; third-party CIQ apps often use Fit/ActivityRecording similarly. | Optional `ActivityRecording` Strength Training session (lap per logged set), saved only on completion and reported honestly if off/failed. | Claiming Garmin Connect display/calorie/load metrics before physical validation. |
| Sync durability | openGym's Garmin notes and production watch/phone systems need queueing/retries and idempotent acknowledgement; a watch workout cannot vanish on disconnect. | Durable phone outbox/receipt ledger, watch pending `done` until `ack`, monotonic revisions, duplicate/stale rejection, conflict preservation + explicit separate resolution. | openGym source, protocol implementation, assets, or its Garmin documentation text. |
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
