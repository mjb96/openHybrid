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
| `file_id` (`type`, `manufacturer`, `product`, `serial_number`, `time_created`) | summary device metadata / deterministic hash input | `serial_number` is hashed into the deterministic id and **never** stored in appState, stream JSON or shares. |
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

## Required 25-scenario binary test matrix

All scenarios are fabricated in `scripts/lib/fit-fixture.mjs` (no real health
data) and parsed from real FIT binary bytes in
`tests/fit_activity_engine.test.js` / `tests/activity_import_flow.test.js`.

| # | Scenario | Fixture / test | Key assertions |
| --- | --- | --- | --- |
| 1 | F45 / functional HIIT with HR zones, TE, laps, samples | `f45` / test 01 | `hiit`, zones seconds `[180,300,420,540,300]`, TE 4.1/3.2, 361 samples, 5 laps, 4 steps, local date/timezone offset |
| 2 | Functional training without distance | `functionalNoDistance` / 02 | `functional`, distance null, pace null, honest HR-zone warning |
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

Migration and backup behaviour: see [migration-and-backup.md](migration-and-backup.md).
