# OpenHybrid × Garmin Forerunner 255 Music

Production implementation of phone-optional Garmin strength workouts for
OpenHybrid's Android app, with the Connect IQ watch app in `garmin/connectiq/`
and the durable sync engine in `js/garmin/`. The preserved v1 prototype lives
on draft PR #533; this is the production protocol-v2 implementation on the
current `main` architecture.

> **Status (17 December 2026):** implemented, Node-tested, installed-test-compiled
> and verified in the Connect IQ simulator, the real-browser Settings check, and
> the Android JVM/APK build. **Physical Pixel 8 Pro + Forerunner 255 Music
> validation is still a hardware gate** — see
> [`HARDWARE_TESTING.md`](HARDWARE_TESTING.md). No production release or Connect IQ
> Store submission has been made or authorised.

## What is delivered

| Area | Implementation |
|---|---|
| Watch app | `garmin/connectiq/` — `fr255m` target, Communications + Fit permissions, Studio watch UI, physical-button controls, persisted active workout, offline cache, rest timer, optional ActivityRecording and heart rate. |
| Protocol | `js/garmin/protocol.js` + `garmin/connectiq/source/Protocol.mc` — protocol v2 with hello/config/cache/start/timer/progress/done/ack, chunked plans, stable planned set IDs and added-set IDs. |
| Phone sync | `js/garmin/sync.js` — durable `appState.garmin` outbox/receipts/conflicts, monotonic cache/config revisions, cache negotiation by committed revision, exactly-once History import, separate conflict resolution. |
| Android transport | `android/.../GarminBridge.kt` + `GarminSafe.kt` — official Garmin Connect IQ Companion App SDK 2.4.0 behind a fixed-method, trusted-origin `HybridGarminBridge`; no new Bluetooth permission, backend, account or foreground service. |
| Settings | Existing Settings → Notifications & integrations → **Watches** page (`js/garmin/settings-ui.js`): connection state, device selection, cached plans, Start on watch, live rest controls, conflicts, preferences, FIT import kept beside it. |
| Evidence | `docs/garmin/evidence/` — watch-state captures from the simulator, real-browser Settings captures (browser-unsupported and Android-bridge mock), and the tethered phone round-trip with exactly-once import proof. |
| Product/research docs | [`REQUIREMENTS.md`](REQUIREMENTS.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`RESEARCH_MATRIX.md`](RESEARCH_MATRIX.md), [`SCORECARD.md`](SCORECARD.md), [`HARDWARE_TESTING.md`](HARDWARE_TESTING.md). |

## Source layout

```
garmin/connectiq/source/    App.mc, Controller.mc, View.mc, Protocol.mc, Recorder.mc, Demo.mc
garmin/connectiq/resources/ Watch fonts, drawables, strings
garmin/harness/             Simulator tethered-phone harness + v2 import verification
js/garmin/                  constants, state, protocol, cache, sync, bridge, status, settings-ui
tests/garmin_protocol.test.js
tests/garmin_sync.test.js
android/app/src/main/java/com/mjb96/openhybrid/GarminBridge.kt
android/app/src/main/java/com/mjb96/openhybrid/GarminSafe.kt
android/app/src/test/java/com/mjb96/openhybrid/GarminSafeTest.kt
scripts/garmin-watches-browser-check.mjs
docs/garmin/                This documentation and evidence
```

## Design highlights

- **One owner per concern.** OpenHybrid remains the source of truth for plans,
  stable set slots, set validation, units, RIR, rest durations, progression,
  History and exercise semantics. The watch receives snapshots and writes
  through the existing `validateSetEntry` / `finishSession` / History owners;
  the Android layer owns no workout data.
- **Phone optional.** A cached plan and the recent/favourite exercise list live
  on the watch. Logging, RIR, set corrections, add/skip/substitute, rest countdown
  and explicit finish/discard never wait for the phone, HR or Garmin Connect.
- **Honest sync.** `done` is saved on the watch until an `ack` confirms the phone
  has a durable receipt. Late or duplicate deliveries are idempotent; an older
  revision cannot overwrite a saved session; conflicting phone work is preserved
  in `garmin.conflicts` and resolved only by an explicit "Import as separate".
- **Small, checked transport.** Native JSON outbound is limited to the ten
  phone→watch protocol types with bounded depth/size/strings; inbound watch
  payloads must be one plain dictionary and are bounded/escaped through
  `BridgeSafe`. Every bridge method re-checks the exact trusted origin.
- **No fabricated data.** The watch shows `--` when HR is unavailable and never
  claims a PR or a Garmin activity that was not saved. Simulator HR values are
  synthetic and labelled as simulator evidence.

## Verification commands and results

Run locally from the repository root:

| Check | Result on this slice |
|---|---|
| `node --test tests/garmin_protocol.test.js tests/garmin_sync.test.js` | **Pass** — validation, chunking, RIR 0 vs unrated, bodyweight/time/distance, pounds, cache negotiation, outbox/backoff, exactly-once/duplicate ack, conflict resolution, fake Android bridge service, unsupported browser classification. |
| `node scripts/garmin-watches-browser-check.mjs --required` | **Pass** — browser-unsupported clarity at 390/320 + Light/Studio, 200% text reflow, Android-bridge contract through Settings for choose-device, connect/config+ping, hello/cache, start, live rest controls, done/ack, conflict and explicit separate resolution at 390 dark and 320 light. |
| Android `:app:testDebugUnitTest` | **Pass** — includes `GarminSafeTest` + `BridgeSafeTest` + existing bridge/security tests; APK also compiles with the official `com.garmin.connectiq:ciq-companion-app-sdk:2.4.0@aar`. |
| Connect IQ builds (`monkey.jungle`, `monkey.demo.jungle`, `monkey.phone-demo.jungle`) | **BUILD SUCCESSFUL** for `fr255m` with Connect IQ SDK 9.3.1. |
| Simulator scripted capture | **30 states captured and inspected** in `docs/garmin/evidence/simulator/` including welcome, plan list, ready, active barbell/unilateral/bodyweight, edit/RIR, rest, overview, pickers, paused/restored, pending/restored/synced, error recovery, discard confirmation. |
| Tethered phone simulator round-trip | **Pass** — `garmin/harness/` sends real v2 config/cache/start, receives hello/progress/done, returns ack including duplicate ack, and verifies one History row, idempotent retry, stale-revision rejection. Evidence in `docs/garmin/evidence/tethered/`. |
| `npm run verify` | **Pass** — typecheck, version/build-id/precache/workflow/theme guards, all Node tests and smoke on the final local run. |
| `npm run preflight` | **Pass** — all 74 required browser checks in 889.0 s (concurrency 3; `library-browser-check` timed out once and passed unchanged on its single retry). |
| Physical Scenarios A–F | **NOT RUN — hardware unavailable.** Procedure and pass criteria are ready in [`HARDWARE_TESTING.md`](HARDWARE_TESTING.md). |

## Building locally (developer machine)

Watch app (Garmin Connect IQ SDK for macOS/Linux, target `fr255m`):

```sh
cd garmin/connectiq
monkeyc -d fr255m -f monkey.jungle \
  -o /tmp/ciq/build/OpenHybridV2.prg \
  -y /path/to/developer_key.der
```

Android app (JDK 17, Android SDK platform 36):

```sh
cd android
./gradlew :app:testDebugUnitTest :app:assembleDebug
```

The debug APK is a local hardware-test build. A signed production APK, release
tag, Connect IQ Store upload or merge requires explicit owner authorisation.

## Residual gates and limitations

1. Physical Pixel 8 Pro + Forerunner 255 Music testing (pairing, Garmin Connect
   Mobile permission prompts, real HR sensor, ActivityRecording/FIT delivery to
   Garmin Connect, button feel, battery/memory, restart during a real activity,
   all Scenarios A–F). See the hardware checklist.
2. Connect IQ Store signing/submission is not performed. The watch app targets
   `fr255m` only; other devices are not claimed.
3. Garmin's Companion App SDK requires Garmin Connect Mobile and is governed by
   Garmin's licence; see [`NOTICE.md`](../../NOTICE.md).
4. After a mid-workout app kill on the watch, the watch resumes the persisted
   workout log, but the active FIT recording cannot be reattached to the dead
   session; a new recording segment is started and at most one activity is saved
   at finish. This must be confirmed on hardware (Scenario D).
5. Browser PWA is fully functional and deliberately cannot pair with Garmin; it
   shows a clear Android requirement and keeps FIT import.
6. The watch bitmap fonts are generated from **Roboto** (Apache-2.0); the
   preserved licence text is at
   `garmin/connectiq/resources/fonts/ROBOTO-LICENSE.txt`. No competitor assets,
   exercise media, screenshots or UI designs are used.
