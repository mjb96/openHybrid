# OpenHybrid × Garmin Forerunner 255 Music

Production implementation of phone-optional Garmin strength workouts for
OpenHybrid's Android app, with the Connect IQ watch app in `garmin/connectiq/`
and the durable sync engine in `js/garmin/`. The preserved v1 prototype lives
on draft PR #533; this is the production protocol-v2 implementation on the
current `main` architecture, hardened for crash/storage/reinstall/revision
failure modes and refined for the 260 × 260 round MIP display and physical
buttons.

> **Status (17 December 2026):** hardened, button-model refined and
> simulator-verified on the 260 × 260 round MIP display; Node-tested,
> installed-test-compiled and verified in the real-browser Settings check and
> Android JVM/APK build. **Physical Pixel 8 Pro + Forerunner 255 Music
> validation is still a hardware gate** — see
> [`HARDWARE_TESTING.md`](HARDWARE_TESTING.md) and
> [`BUTTON_MODEL.md`](BUTTON_MODEL.md). No production release, tag, merge or
> Connect IQ Store submission has been made or authorised.

## What is delivered

| Area | Implementation |
|---|---|
| Watch app | `garmin/connectiq/` — `fr255m` target, Communications + Fit permissions, refined Studio watch UI (260×260, 5 physical buttons, chord-safe rounded selection, bright rest ring, semantic notice pills, aligned pair rows, ready paging), full button model, persisted active workout, offline cache, rest timer, optional ActivityRecording and heart rate. |
| Protocol | `js/garmin/protocol.js` + `garmin/connectiq/source/Protocol.mc` — protocol v2 with hello/config/cache/start/timer/progress/doneChunk/ack, chunked plans, bounded chunks for completed workouts, stable plan/added set IDs, plan content hashes and cache/config identity keys. |
| Phone sync | `js/garmin/sync.js` — durable `appState.garmin` outbox/receipts/conflicts, persistence-gated ack/rollback, durable partial-completion staging, cache/config reconciliation across reinstall/replacement/divergence, plan-snapshot attribution, exactly-once History import, separate conflict resolution. |
| Android transport | `android/.../GarminBridge.kt` + `GarminSafe.kt` — official Garmin Connect IQ Companion App SDK 2.4.0 behind a fixed-method, trusted-origin `HybridGarminBridge`; no new Bluetooth permission, backend, account or foreground service. |
| Settings | Existing Settings → Notifications & integrations → **Watches** page (`js/garmin/settings-ui.js`): connection state, device selection, cached plans, Start on watch, live rest controls with current exercise, conflicts, preferences, FIT import kept beside it. |
| Evidence | `docs/garmin/evidence/` — 44 watch-state simulator captures, 11 long-content/superset/paging stress captures, 16 physical-button journey captures + delegate log, before/after galleries (`ux-before/` and `ux-before-refinement/`), real-browser Settings captures, failure-injection/regression/button-model tests, and the tethered phone chunked round-trip with exactly-once import proof. |
| Product/research docs | [`REQUIREMENTS.md`](REQUIREMENTS.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`BUTTON_MODEL.md`](BUTTON_MODEL.md), [`RESEARCH_MATRIX.md`](RESEARCH_MATRIX.md), [`SCORECARD.md`](SCORECARD.md), [`HARDWARE_TESTING.md`](HARDWARE_TESTING.md). |

## Hardening delivered on this slice

- **Durable acknowledgement gate.** The service never queues/sends an `ack` when
  the local save returns false, throws, is suspended or is otherwise
  unconfirmed. It snapshots affected state (`garmin`, and `weeks` /
  `activeStrengthSessionKey` for completions), rolls back on failure, leaves
  the message/transfer retryable and reports a storage error. Outbox flushes
  are gated on the confirmed save and restore sent messages if removal cannot
  be persisted. Regression coverage includes failure injection for direct
  done, chunked final chunk, conflict resolution and action messages.
- **Bounded completed-workout transfer.** Every watch completion is sent as
  `doneChunk` messages (`cid = wid:rev`, max 12 chunks, ≤ 2 exercise slices /
  ≤ 12 sets per chunk, deterministic repeated metadata). The phone stages
  partial chunks durably in `appState.garmin.doneTransfers`, accepts duplicates
  and out-of-order chunks, ignores stale/interrupted leftovers, and reassembles
  all-or-nothing. A single legacy `done` is still accepted. Shared limits cover
  plan cache (6 plans / 10 exercises / 20 sets per exercise / 100 sets / 24
  exercises / 10,000 JSON chars) and completed results (12 exercises / 120
  sets / ≤120 skipped, globally unique set IDs), so every legitimate watch
  workout is importable. The watch enforces the same limits and rejects
  duplicate substitution identities.
- **Plan revision honesty.** Plans carry a content hash `ph` and snapshot
  version `pv`; `appState.garmin.planHistory` keeps bounded recent snapshots.
  A watch workout started from an older cached plan matches that exact snapshot
  and is attributed to it (or, if the older plan is no longer available,
  imported as an honest `fallbackPlan` one-off). It is never attributed to a
  newer plan revision; conflicts with newer phone scaffolding resolve safely.
- **Cache/config reconciliation.** Cache and config content hashes (`key`/`ck`)
  plus committed revisions are echoed by `hello` (`cacheKey`, `cacheRev`,
  `configRev`, `configKey`, `timerRev`). On mismatch (phone reinstall, older
  backup restore, watch replacement or diverged counters), the phone bumps
  its revision above the watch's and resends; on exact match it sends neither.
  Cache refresh never touches an active or pending watch workout.
- **Watch persistence truthfulness.** Critical watch mutations (logging,
  finishing, ack, edits, rest, undo/restore, cache/config staging) are
  transactional: a deep-cloned rollback restores state when `Application.Storage`
  save fails, and the UI shows `Storage full - retry` / `Not synced - retry`
  rather than claiming success. The watch marks a completion synced only after
  the ack itself is persisted. A simulator-only failure hook
  (`failNextStorageWritesForTest`) exercises rejected/recovered flows.
- **Watch UX redesign.** Studio typography-led hierarchy on the round MIP
  display: selection bars, divider-separated content, large hero targets/log
  values, rest progress ring with last set + next set + HR, 10-stop RIR dots
  with a large selected value, dedicated set-type picker, read-only watch
  settings/sync info, undo last set, restore skipped set, pluralised summaries,
  two-line long-name wrapping and scrolling/fast-hold option lists.
- **Android Watches settings refinement.** Friendlier watch-app status labels
  (`Watch app ready` / `Watch app not installed`), latest sync receipt title,
  and current exercise name in the live rest card; the page remains Studio/Light
  accessible at 320/390 and 200% text.

## Button model and premium watch refinement

The follow-up pass audited every screen against the Forerunner 255 manual and
Connect IQ behavior docs; the full matrix lives in
[`BUTTON_MODEL.md`](BUTTON_MODEL.md).

- **Five buttons:** LIGHT is never intercepted (backlight/controls stay
  system-owned). SELECT is the primary confirm/log/finish action. BACK closes
  overlays, opens Menu on workout screens, resumes logging from Review when
  sets are pending, and never logs or discards by itself. On primary screens
  hold-UP opens Menu after 520 ms without changing weight, rest or selection
  first (450 ms toggle debounce); UP/DOWN short presses navigate/increment
  and DOWN repeats scrolling on Home/Ready. In edit/list overlays UP/DOWN
  repeat, with ×2/×4 acceleration only in edit fields; BACK cancels edits
  without touching the saved set.
- **Ready overview paging:** READY shows 3 exercises per page with aligned
  name/set rows and `READY n/pages`; UP/DOWN pages through up to ten cached
  exercises before starting.
- **Chord-safe round layout:** selection bars use a computed chord width and
  rounded corners so they no longer clip at the top of the 260 × 260 display.
  Settings/overview/logged/review/ready rows align label↔value and
  exercise↔count; logged-set correction focuses the last logged set and
  displays weight × reps.
- **Rest ring & notice semantics:** the rest ring is bright accent (amber
  ≤10 s) with header/time/footer safely inside the ring; LAST/NEXT rows are
  explicit. Warning (storage/sync/validation), success (undo/restore/kept) and
  info (skip/sync) notices use distinct amber/green/mint pills; long notes
  were shortened so they never truncate.
- **Menu and correction fixes:** common actions moved to the top of Active/Rest
  menus; Rest/Review offer Correct logged set (focused last set); Review's
  “Back to workout” now resumes logging and BACK resumes when pending; failure
  toggle targets the last logged set; Edit header shows the edited exercise;
  skipped-set/skip-exercise states show feedback.
- **Accurate interaction evidence:** `ButtonDemoApp` drives real constructed
  `WatchUi.KeyEvent` press/release/hold events through `OHDelegate` in the
  simulator; `button-log.txt` records hold-UP preserving selection/weight/rest,
  edit hold acceleration, logged focus/navigation, cancel preserving saved
  weight, skip/restore counts, review BACK resume, discard cancel and
  `light-handled=false/false`.

## Source layout

```
garmin/connectiq/source/    App.mc, Controller.mc, View.mc, Protocol.mc, Recorder.mc, Demo.mc
garmin/connectiq/resources/ Watch fonts (Roboto-derived), drawables, strings
garmin/harness/             Simulator tethered-phone harness + v2 import verification
garmin/connectiq/manifest-stress-demo.xml / monkey.stress-demo.jungle
                            Simulator-only long-name/edge-value visual fixture
garmin/connectiq/manifest-button-demo.xml / monkey.button-demo.jungle
                            Simulator-only physical-button delegate journey (ButtonDemoApp)
js/garmin/                  constants, state, protocol, cache, sync, bridge, status, settings-ui
tests/garmin_protocol.test.js
tests/garmin_sync.test.js
tests/garmin_hardening.test.js
tests/garmin_button_model.test.js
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
  on the watch. Logging, RIR, set corrections, add/skip/substitute, undo/restore,
  rest countdown and explicit finish/discard never wait for the phone, HR or
  Garmin Connect.
- **Honest sync.** A completion stays saved on the watch until an `ack` confirms
  the phone has a durable receipt; the phone acknowledges only after its own
  local save is confirmed. Late, duplicate or reordered deliveries are
  idempotent; an older revision cannot overwrite a saved session; conflicting
  phone work is preserved in `garmin.conflicts` and resolved only by an explicit
  "Import as separate".
- **Small, checked transport.** Native JSON outbound is limited to the ten
  phone→watch protocol types with bounded depth/size/strings; inbound watch
  payloads must be one plain dictionary and are bounded/escaped through
  `BridgeSafe`. Every bridge method re-checks the exact trusted origin. The
  tethered bundle helper creates a private `mkdtemp` directory (0700) instead of
  a predictable shared temporary path.
- **No fabricated data.** The watch shows `--` when HR is unavailable and never
  claims a PR or a Garmin activity that was not saved. Simulator HR values are
  synthetic and labelled as simulator evidence.
- **Original visual language.** The watch UI uses OpenHybrid's Studio palette
  and typography-led hierarchy. Watch fonts are generated from Roboto
  (Apache-2.0; licence preserved beside the resources and noted in `NOTICE.md`).
  No competitor code, fonts, imagery, layouts or UI designs were copied.

## Verification commands and results

Run locally from the repository root:

| Check | Result on this slice |
|---|---|
| `npm run verify` | **Pass** — typecheck, version/build-id/precache/workflow/theme guards, all 3,831 Node tests and smoke on the final local run; internal build `b8943f005f350`. |
| `npm run preflight` | **Pass** — all 74 required Chromium browser checks in 810.7 s on the final local run (1 retry). |
| `node --test tests/garmin_protocol.test.js tests/garmin_sync.test.js tests/garmin_hardening.test.js tests/garmin_button_model.test.js` | **Pass** — 37 tests covering validation, chunking, RIR 0 vs unrated, bodyweight/time/distance, pounds, cache negotiation, outbox/backoff, exactly-once/duplicate ack, conflicts, limits, max chunked result, reordered/duplicate/interrupted chunks, plan-snapshot attribution, cache/config reconciliation, persistence-gated ack/rollback, failure injection, CodeQL temp-dir regression, and the button-model/doc/implementation contract. |
| `node scripts/garmin-watches-browser-check.mjs --required` | **Pass** — browser-unsupported clarity at 390/320 + Light/Studio, 200% text reflow, Android-bridge contract through Settings for choose-device, connect/config+ping, hello/cache, start, live rest controls with current exercise name, done/ack, conflict and explicit separate resolution at 390 dark and 320 light. |
| Android `:app:testDebugUnitTest` / `:app:assembleDebug` | **Pass** — 65 JVM tests across 11 suites (including `GarminSafeTest` wire-field cases for `ck`/`key`/`ph` and bounded incoming `doneChunk`, `BridgeSafeTest`, bridge/security tests); APK compiles with the official `com.garmin.connectiq:ciq-companion-app-sdk:2.4.0@aar`. Local hardware-test variant installs beside production via applicationId suffix `.hardwaretest`. |
| Connect IQ builds (`monkey.jungle`, `monkey.demo.jungle`, `monkey.phone-demo.jungle`, `monkey.stress-demo.jungle`, `monkey.button-demo.jungle`) | **BUILD SUCCESSFUL** for `fr255m` with Connect IQ SDK 9.3.1. |
| Simulator scripted capture | **44 states captured and inspected** in `docs/garmin/evidence/simulator/`, **11 stress states** (long names, 325 kg × 25, 2:00, 40 kg 40 m, superset, READY 1/2→2/2 paging, edit) in `simulator-stress/`, and **16 button-journey captures + log** in `buttons/`; before/after galleries `ux-before-refinement/` (b914e9d0 baseline) and `ux-before/` (pre-hardening) vs `simulator/`; max-result builder log `n=12 chunks, 120 sets`. |
| Tethered phone simulator round-trip | **Pass** — `garmin/harness/` sends real v2 config/cache/start, watch sends hello/progress/chunked `doneChunk` (reassembled by harness), returns ack including duplicate ack; `verify-tethered-import.mjs` proves one History row, idempotent retry, stale-revision rejection. Evidence in `docs/garmin/evidence/tethered/`. |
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

The debug APK is a local hardware-test build. With
`OPENHYBRID_HARDWARE_TEST=1` (or `-PopenhybridHardwareTest=true`) the debug
variant uses the `.hardwaretest` applicationId suffix so it installs beside a
production OpenHybrid app without touching its data. A signed production APK,
release tag, Connect IQ Store upload or merge requires explicit owner
authorisation.

## Residual gates and limitations

1. Physical Pixel 8 Pro + Forerunner 255 Music testing (pairing, Garmin Connect
   Mobile permission prompts, real HR sensor, ActivityRecording/FIT delivery to
   Garmin Connect, button feel, battery/memory, restart during a real activity,
   storage-pressure behaviour, all Scenarios A–F). See the hardware checklist.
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
6. Storage failure handling is verified via injected failures/simulator; real
   device storage exhaustion and OS-level app suspension timing must be
   confirmed in hardware Scenario F/notes.
