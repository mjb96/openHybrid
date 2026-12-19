# FIT field support matrix (v0.21.0)

The engine processes `.fit` activity files locally in the app. Raw messages are
produced by the vendored `fit-file-parser` (MIT, patched reproducibly by
`scripts/vendor-fit.mjs` with `set` message 225 and repeated
`set`/`workout_step`/`workout` preservation) and normalised into canonical SI
summaries/streams. Claims below describe what OpenHybrid **interprets**; unknown
messages and vendor developer fields stay stored only where the bounded
developer-field path allows, never guessed into training meaning.

## Supported messages and fields

| FIT message / field | Stored where | Interpretation |
| --- | --- | --- |
| `file_id` (`type`, `manufacturer`, `product`, `serial_number`, `time_created`) | summary device metadata / deterministic hash input | `serial_number` is hashed into the deterministic id and **never** stored in appState, stream JSON or shares. Sample/lap/set counts are deliberately excluded from the identity seed so a re-encoded export of the same workout keeps one id; alternate exports with different creation/device metadata are detected as potential saved-recording matches (`findAlternateRecordingMatches`) and default to skip instead of silently duplicating or merging. |
| `device_info` | summary `device` + `sensors` | Manufacturer/product/model/software/sensor source/position/battery; no serial exposure. |
| `sport` / `session.sport` / `session.sub_sport` / repeated `sport` messages | summary `recordedSport`/`recordedSubSport`; multisport session legs | Classify into canonical types; a recorded sport stays preserved when the athlete overrides type. |
| `activity` (`timestamp`, `local_timestamp`, `num_sessions`, `type`) | summary time-zone offset / local date / session count | Local start/end date and timezone offset; no raw device dump. |
| `session` (`start_time`, `timestamp`, `total_elapsed_time`, `total_timer_time`, `total_moving_time`, `total_distance`, `total_calories`, `active_calories`, avg/max/min HR, speed, cadence, power, normalized power, ascent/descent, altitude, temperature, TE, anaerobic TE, training load/TSS/IF, recovery advisor, primary benefit, laps, avg running mechanics) | compact `recording` summary | Canonical units; last-resort summary values derived from explicit samples only when session fields are absent. |
| `lap` / `length` | IndexedDB `stream.laps` / `stream.lengths`; summary counts | Laps/splits/interval reps, distance/time/HR/cadence/power/ascent/altitude/temp; swimming lengths strokes/stroke type/cadence. |
| `record` (timestamp, elapsed/timer time, HR, GPS lat/long semicircles, enhanced/base altitude, enhanced/base speed, distance, cadence, power, temperature, respiration, vertical oscillation, stance time/percent/balance, step length, vertical ratio, left/right balance, grade, vertical speed, grit/flow/stamina, motor power, battery, performance condition) | Full samples only in IndexedDB `stream.samples` (capped 250,000); compact `streamSummary` in appState | Timestamp-accurate charts/detail; missing HR/gaps are preserved as absent fields, not zero. GPS semicircles convert to degrees; canonical m/m/s/°C. |
| `set` (message 225, repeated) | IndexedDB `stream.sets`; summary `recordedSetCount`/gym sets | Active/rest sets, repetitions, weight (profile-scaled to kg), duration, category/subtype codes. Exercise names are **never** guessed from categories; real exercise names stay owned by OpenHybrid's logger. |
| `hr_zone` / `time_in_zone` / `session.time_in_hr_zone` | summary `hrZones` + stream | Recorded time-in-zone or zone-boundary-derived zones from measured samples. No personal zones → `null`, never 220−age invention. |
| `event` (`timer` start/stop) | IndexedDB `stream.events`, `stream.pauses`; summary elapsed/paused seconds | Pause intervals; sample timer time recomputed from timer stop/start events rather than naive parser opportunism. |
| `workout` / `workout_step` | IndexedDB `stream.workouts` / `stream.workoutSteps`; summary step count | Structure names/durations/target/intensity where present (e.g. F45/functional/HIIT steps). |
| `field_description` / developer data on `record` | IndexedDB `stream.developerFields` and whitelisted sample `developer` values | Bounded named developer-field metadata and values for known allow-listed keys; unknown vendor fields are not interpreted or allowed to balloon state. |
| `activity_metrics` | summary fallbacks | Aerobic/anaerobic TE, recovery time, VO₂ max, primary benefit only when explicitly present. |

## Interpretation rules

- **Units:** parser runs with `speedUnit: 'm/s'`, `lengthUnit: 'm'`,
  `temperatureUnit: '°C'`; canonical storage is metres, metres/second, °C. UI
  converts to the athlete's configured distance/weight units for display/shares.
- **Derivation honesty:** missing session summary derives only defensible
  values from valid samples; the summary records `provenance` (`fit-session` vs
  `fit-records`) and warnings (`No FIT session summary…`, capped samples,
  skipped invalid samples, merged duplicate timestamps, missing personal HR
  zones, paused time). Values with no evidence stay `null`, not fake zero.
- **Classification:** F45 metadata resolves to functional conditioning; HIIT
  sub-sports -> `hiit`; strength training/sub-sport or recorded sets/reps ->
  `strength`; running/walking/cycling/swimming/rowing/elliptical/mobility/yoga/
  pilates/indoor cycling/MTB/trail/treadmill are sport/sub-sport driven (never
  distance-only); motorised motocross/enduro/motorcycling stay motorised and
  excluded from human-powered run totals; multiple sessions or multisport sport
  -> `multisport`; unknown/generic stays `other` until corrected by the athlete.
- **Limits:** file ≤ 20 MB (introspected before read), 250,000 samples,
  10,000 laps/sets, 20,000 events/lengths, 500 workout steps, 64 sessions,
  128 developer fields, 200,000 route points; bounded strings/numeric ranges;
  header/declared data length rejection for corrupt/truncated input.
- **Not interpreted:** arbitrary unknown FIT messages, proprietary
  Garmin-firstbeat physiology, unlisted third-party developer fields, serial
  numbers as visible metadata, raw parser dumps, remote map tiles as part of
  shares, or FIT files without a usable timestamp.

## Real Garmin validation vs synthetic coverage

All automated fixtures in `scripts/lib/fit-fixture.mjs` are **synthetic binary
FIT files generated locally** (fictional athletes/workouts; no real health data
is committed). They exercise the vendored parser, engine, persistence,
reconciliation, detail renderer and share privacy deterministically, but they are
**not** a claim of genuine Garmin hardware/export compatibility or physical-device
acceptance. Physical Android/Garmin device acceptance remains **NOT RUN**
(human/device gate).

Before relying on a real Garmin/Wahoo/Coro/Zwift export, run the local-only
diagnostic on your own device file:

```bash
npm run fit:diagnose -- /path/to/real-activity.fit
npm run fit:diagnose -- /path/to/real-activity.fit --json
```

`scripts/diagnose-fit.mjs` + `scripts/lib/fit-diagnostic.mjs` read the file
locally, run the real parser/engine and the same detail model/HTML renderer in
memory without writing state/IndexedDB, and print a privacy-safe coverage
report:

- recorded sport/sub-sport and canonical classification;
- supported vs unsupported/uninterpreted FIT messages and record channels;
- available metric families/counts (duration, distance, HR, TE, power, speed,
  cadence, elevation, temperature, running form, laps, sets, steps, sessions,
  HR zones, developer fields, route points) — presence/counts only, no values;
- parsed vs persisted sample/channel counts, merged duplicates, skipped records
  and gaps;
- chart coverage per field (points/raw points/gaps/downsampled/config ready),
  rendered-chart status, unplotted persisted sample fields;
- HR zones/TE presence and parsed zone evidence, pause/timer/interval/step/set/
  lap evidence;
- persistence/render section coverage and an explicit `losses` list for any
  supported data lost between parse → persist → render.

**Privacy contract:** the command never prints or returns file paths/file names,
titles, notes, device serials, raw GPS coordinates, raw parser dumps or health
values; only schema names, booleans, counts and recorded sport/sub-sport are
emitted. `tests/fit_diagnostic.test.js` asserts serials/titles/file names/
lat/lng values never appear in JSON or CLI text, and covers unsupported
monitoring messages, corrupt files and missing-file errors without path leaks.
Never commit a real private FIT file to the repository; diagnostic output is
local evidence only.

## Reimport reconciliation and classification contract (owner-review pass)

- **Identity:** `fit_<16hex>` id derives from serial + file creation time +
  start/end + recorded sport/sub-sport + session count. Sample, lap and set
  counts are excluded, so shorter/richer re-exports of the same source keep one
  id. Alternate exports with different creation/serial metadata produce a
  distinct id and are offered as potential matches (same start window, sport
  compatibility, duration tolerance, device product match); unrelated start
  windows/devices/sports do not match.
- **Non-destructive merge:** `js/activities/recording-reconcile.js` compares and
  merges metadata and IndexedDB streams. Saved values/channels/laps/sets/events/
  route/metadata win on overlap or conflict; incoming-only data/channels/samples
  enrich the saved recording. Stream samples merge by timestamp; differing
  overlapping values keep the saved sample and are reported as conflicts. Route
  coordinates derive from the merged sample GPS channel; arrays merge by stable
  keys (existing entries preserved; incoming-only entries added). Empty incoming
  fields never erase existing evidence.
- **Explicit destructive choice:** the preview compares incoming vs saved
  summaries. Conflicts add a destructive `Replace` option only when offered and
  never select it by default; alternate exports default to `skip` with explicit
  update/replace/import-as-new choices. Both merge and replace preserve custom
  titles, recorded notes, user classification/recorded sport, attachment/link
  identity and logged workout/run/exercise evidence.
- **Honest failures:** a failed stream write or state save restores prior state
  and stream bytes; any failed restore/delete is reported through
  `rollbackFailed`, `rollbackErrors` and an explicit error message instead of
  being hidden. Orphan cleanup failures report `cleanupFailed`/`cleanupErrors`.
- **Classification reconciliation:** `reconcileRecordingType` is shared by the
  editor's Change activity type action and FIT preview/update: standalone IDs
  move between `run:`/`strength:`/`activity:` with custom titles, owned run
  sessions are created/updated/removed so no stale running total remains, week
  class/gymStats stay consistent, and attached recordings never delete logged
  workout/run evidence or duplicate History rows.

## Required 25-scenario binary test matrix

All scenarios are fabricated in `scripts/lib/fit-fixture.mjs` (no real health
data) and parsed from real FIT binary bytes in
`tests/fit_activity_engine.test.js` / `tests/activity_import_flow.test.js`.

| # | Scenario | Fixture / test | Key assertions |
| --- | --- | --- | --- |
| 1 | F45 / functional HIIT with realistic interval HR, dropouts, zones, TE, laps | `f45` / test 01 | `hiit`, zones seconds `[180,300,420,540,300]`, TE 4.1/3.2, **356 samples / 343 HR** (2 dropout windows + missing-record gap), repeated peaks >160/recoveries <140, avg 146/max 177/min 92, 5 laps, 4 steps, local date/timezone offset |
| 2 | Functional training without distance with realistic circuit HR/dropouts | `functionalNoDistance` / 02 | `functional`, distance null, pace null, honest HR-zone warning, **88 samples / 83 HR** (dropout + missing-record gap), repeated peaks/recoveries, avg 130/max 154 |
| 3 | HIIT intervals / repetition laps | `hiitIntervals` / 03 | `hiit`, 16 laps with repetition nums, anaerobic TE |
| 4 | Strength with no exercise/set evidence | `strengthNoEvidence` / 04 | `strength`, 0 recorded sets, no invented lifts, duration vs elapsed |
| 5 | Recorded strength sets | `strengthSets` / 05 | reps/duration/rest/active, kg weights 80 & 32.5, categories, `exerciseName: null` |
| 6 | Running with GPS, pace, HR, TE, power, cadence, ascent/altitude/temp/mechanics | `running` / 06 | `running`, 6 km, 1800s, 5:00/km, TE 3.4/0.8, ascent 24/descent 18, altitude 28–46, temp, cadence, power, vertical osc/stance/step, route points/bounds |
| 7 | Walking whose source title says Run | `walking` / 07 | `walking`/run-kind walk, title preserved as `Evening Recovery Run`, distance 1600 |
| 8 | Cycling with speed/power/laps | `cycling` / 08 | `cycling` activity (not run), power avg/max/NP, cadence, ascent/descent, altitude range, 2 laps |
| 9 | Motocross | `motocross` / 09 | `motocross` motorised, distance/HR/laps/temp preserved |
| 10 | Enduro distinct from motocross | `enduro` / 10 | `enduro`, motorised, title preserved |
| 11 | Multisport triathlon brick | `multisport` / 11 | `multisport`, 3 sessions swim/cycle/run, elapsed 3900s |
| 12 | Missing HR samples | `missingHr` / 12 | 200 samples, 40 missing HR, hrSampleCount 160, session HR kept |
| 13 | Smart / irregular recording trail | `smartRecording` / 13 | `trail_running`, 14 samples, `smartRecordingSuspected`, raw timestamp spacing, altitude |
| 14 | Paused run | `paused` / 14 | timer 900 / elapsed 1200 / moving 870, paused 300, one pause interval, event stop/start, sample timer freezes |
| 15 | Cross-midnight | `crossMidnight` / 15 | explicit west/east offsets choose Dec 5 vs Dec 6; device-local fallback; duration preserved |
| 16 | DST boundary walk | `dstBoundary` / 16 | timezone offset 660 → 2026-10-05, stays walking, 1800s/2520m |
| 17 | Missing session summary | `missingSession` / 17 | `fit-records` provenance, derived 600s/1860m/HR 145, warning, sessionCount 1 |
| 18 | Developer fields | `developerFields` / 18 | named metadata scale 10, sample values 123.4/125, stream-only developer values |
| 19 | Unknown/generic sport + override | `unknownSport` / 19 | `other`/recorded generic; meta override `rowing` source `user`, same id |
| 20 | No personal HR zones | `noHrZones` / 20 | `hrZones` null, warning, session avg/max HR |
| 21 | Corrupt binary | `corruptFitBuffer()` / 21 | rejected before parse with clear reason |
| 22 | Truncated / empty / malformed header | `truncatedFitBuffer()` + validation / 21 | rejected with truncated/invalid reason; empty/header checks fail |
| 23 | Very large 3-hour 1 Hz recording | `veryLargeFitBuffer()` / 22 | 10,800 samples imported, 10800s, 81000m, cycling, bounded stream, display downsampling |
| 24 | Deterministic identity & presentation metadata | repeated `running` / 23 | same `fit_<16hex>` id across renamed file/title; source title override; no id change from classification meta |
| 25 | Privacy & raw parser safety | `f45` / 25 | serial `44025501` absent from recording+stream JSON, no `serial`/raw dump, device model/file/hash bounded |
| Extra | Duplicate timestamp merge, invalid override fallback | custom builder / 24 | two same-timestamp samples merge to 2 with warning; input bytes unchanged; unknown override falls back to detected sport |
| Extra | Catalog distance/sport independence + options | classification / 26 | distance never overrides sport; F45 alias functional; conditioning flag; options list ≥24 |
| Extra | Identity count insensitivity; alternate export potential match; unrelated no match | `tests/activity_import_flow.test.js` | differing sample/lap/set counts keep one id; distinct creation/serial metadata yields different id with default-skip alternate match and explicit update/replace/new options; shifted start window never matches |
| Extra | Reimport integrity: equal counts/different channels, richer↔poorer, truncated poor stream, conflicts, explicit replace, titles/notes/classification/links/logged sets preserved | `tests/activity_import_flow.test.js` | safe Update keeps saved channels/samples/laps/route/summary; richer file enriches poorer saved recording; conflict preview options `skip/update/replace`; default skip no-op; explicit Replace replaces sensor data only; attached strength keeps logged sets/volume/notes/link/title |
| Extra | Storage failure/rollback honesty | `tests/activity_import_flow.test.js` | failed stream write aborts before state; failed rollback delete/restore sets `rollbackFailed`/`rollbackErrors` and explicit message; failed state save restores appState |
| Extra | Classification reconciliation editor + preview | `tests/activity_import_flow.test.js` + browser check | run→functional→trail run→motocross, cycling→motorcycling; IDs/titles/run sessions/analytics consistent; preview update path matches; browser Change activity type UI removes and restores single run projection |
| Extra | Real-FIT local diagnostic privacy/coverage | `tests/fit_diagnostic.test.js` + CLI | JSON/text never contain paths/file names/titles/serials/coordinates; reports sport/messages/metrics/samples/charts/zones/TE/pauses/render/losses; unsupported `monitors` message and corrupt/missing errors handled without leaks |

Migration and backup behaviour: see [migration-and-backup.md](migration-and-backup.md).
