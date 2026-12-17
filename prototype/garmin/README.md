# Garmin Connect IQ prototype — Forerunner 255 Music

Local-only prototype of an OpenHybrid strength workout app for **Garmin Forerunner 255 Music**
(`fr255m`, 260×260 round MIP, physical buttons only). It lives entirely under
`prototype/garmin/`; no production PWA/Android/schema/service-worker/version files were changed.

## What is here

| Path | Purpose |
| --- | --- |
| `connectiq/` | Monkey C watch app: view, input delegate, local state, protocol, storage, demo builds. |
| `connectiq/source/Controller.mc` | Session model: plan acceptance, logging, corrections, add/skip set, rest timer, persistence, finish/ack. |
| `connectiq/source/View.mc` | Studio-styled 260×260 screen (waiting, ready/stale, active, rest countdown, review, pending/synced, menu, edit set, logged sets). |
| `connectiq/source/Protocol.mc` | Validation and acceptance rules for versioned v1 dictionaries. |
| `connectiq/resources/fonts/` | Generated Roboto bitmap fonts from open Roboto TTFs (Apache-2.0, licence included). Needed because this environment did not have Garmin's simulator font pack. |
| `protocol/protocol.mjs` | Host side of protocol v1, OpenHybrid boundary adapter, completion ledger and stale gate. |
| `protocol/protocol.test.mjs` | 10 Node tests covering validation, stale revisions, unit conversion, History import, idempotent retry and conflicts. |
| `harness/` | Local fixture/plan generator, tethered mock phone, import CLI, OpenHybrid History browser check, connection-target check. |
| `harness/third_party/ciq_rig/` | Test-only Connect IQ wire codec (Apache-2.0; see its `LICENSE`/`NOTICE` and `THIRD_PARTY_NOTICES.md`). Not a runtime dependency. |
| `evidence/` | Simulator screenshots, tethered round-trip capture, import/History verification, connection-target results, edge-flow log. |
| `CONNECTION_DESIGN.md` | Connection route evaluation and production decision request. |

## Verified on this Mac

- Compiles with **Connect IQ SDK 9.3.1** (`monkeyc`) for `fr255m`, including strict-ish type
  checking and warnings enabled.
- Runs in Garmin's **Forerunner 255 Music simulator**; simulator captures were taken from the real
  simulator window. The simulator provides `HR 80` through `ActivityMonitor.getHeartRateHistory` —
  that is simulator data, not a physical sensor.
- **Watch flow exercised in the simulator** (scripted `DemoApp`, three launches):
  waiting → stale plan warning → fresh plan → start → active 8×60 kg → weight 62.5 kg → edit reps
  8→9 → SELECT log set → rest countdown → kill/relaunch restores session and countdown → skip rest →
  move to Dumbbell Row → log set → review → finish offline (`PENDING SYNC`) → kill/relaunch keeps
  pending → stale ack rejected → synthetic ack shows `SYNCED`.
- **Edge flow exercised in the simulator** (`EdgeDemoApp`): `lb` plan, weight 135→140 lb, log set,
  correct logged set to 145 lb × 9, skip set, add set on Dumbbell Row, log added set, finish.
  Evidence: `evidence/edge/watch-edge.log`.
- **Full tethered round trip worked locally** with `PhoneDemoApp`:
  1. Local mock phone (`harness/tethered_phone.py`) listens on `127.0.0.1:7381` (same socket the
     simulator's documented `adb Connection > Start` connects to).
  2. Phone sends a versioned `plan` dictionary; watch receives it through
     `Communications.registerForPhoneAppMessages`.
  3. Watch drives the same delegate/controller path: active edits, rest, exercise move, finish.
  4. Watch sends `progress` and `done` via `Communications.transmit`; phone receives both and sends
     `ack`; watch logs `acked=yes`. SDK 9.3.1 did **not** crash on transmit over tether here (older
     SDKs had a simulator segfault).
  5. Received `done` imports into OpenHybrid through existing `validateSetEntry`,
     `evaluateSessionCompletion`, `finishSession`, `buildActivityHistory` and weight conversion;
     History shows **one** row `Upper A — 2 sets — 803 kg` with both exercises. A duplicate retry
     returns the same ack and does not add a row. Replaying conflicting data is refused.
  Exact artifacts: `evidence/tethered/` (plan, received progress/done, watch/phone logs, import
  summaries, imported state) and `evidence/openhybrid-history.png` (actual OpenHybrid History page
  in Chromium).
- **Protocol tests:** `node --test prototype/garmin/protocol/protocol.test.mjs` — 10/10 passing.
- **Production verification in the worktree:** `npm run verify` passed (3,766 Node tests, smoke,
  typecheck and guards; no production files changed).
- **Browser History check:** `node prototype/garmin/harness/verify-history-browser.mjs` — passed
  (one imported row, expected metrics/subtitle, reload still one row, no page errors).
- **Distinct connection-target check:** `node prototype/garmin/harness/check-connection-targets.mjs`
  — passed; sees no Garmin bridge in the browser PWA and no Garmin SDK/bridge/permission in the
  current production Android shell. Result: `evidence/connection-targets.json`.

### Not verified / intentionally out of scope

- **No physical watch or phone testing.** Real optical HR sensor, buttons on hardware, USB sideload,
  Garmin Connect Mobile pairing, BLE/background behaviour and real battery use are **pending hardware
  gates**.
- **No production Android companion SDK integration, bridge, permission, backend or store release.**
  The tethered result used a desktop mock phone on the simulator route; it is proof of the watch
  protocol and local OpenHybrid import, not proof of the Android companion SDK runtime.
- No watch-side Garmin Connect activity recording / Health Connect write (avoids double counting
  decisions for later).
- Per-set protocol identity is currently exercise name + ordered completed sets. Add stable planned
  set IDs before production (see `CONNECTION_DESIGN.md`).
- Watch UI strings are English only; `kg` and `lb` are supported. No touch controls (FR255 target is
  buttons only).

## Build and run the watch app

Prerequisites on a fresh machine:
- Java 17+ and the **Connect IQ SDK** (tested 9.3.1; download from Garmin's SDK page).
- A developer key kept outside the repo (never commit signing keys):
  ```sh
  openssl genrsa -out developer_key.pem 4096
  openssl pkcs8 -topk8 -inform PEM -outform DER -in developer_key.pem -out developer_key.der -nocrypt
  ```
- The `fr255m` device profile. Normally install **Forerunner 255 Music** from Garmin SDK Manager
  (requires a free Garmin account login). Device files normally live under macOS
  `~/Library/Application Support/Garmin/ConnectIQ/Devices/fr255m/`.
  *Local environment note:* SDK Manager login was unavailable here, so `fr255m` device files were
  taken from the public `piccobit/docker-connectiq` SDK 4.1.7 image and installed locally; custom
  app fonts remove the need for Garmin's font pack. Replace with SDK Manager device files for an
  official local setup.

```sh
cd prototype/garmin/connectiq
SDK="$HOME/Library/Application Support/Garmin/ConnectIQ/Sdks/connectiq-sdk-mac-9.3.1-2026-12-07-7ab200325"
"$SDK/bin/monkeyc" -d fr255m -f monkey.jungle -w \
  -o build/OpenHybrid.prg -y /path/to/developer_key.der
```

Start the Connect IQ simulator (`ConnectIQ.app` in the SDK `bin/`), then:

```sh
"$SDK/bin/monkeydo" build/OpenHybrid.prg fr255m
```

The normal app opens on **Waiting for workout**:

- `SELECT` (right upper / start-stop) loads the bundled two-exercise fixture (`Upper A`, 2×2 sets,
  kg, rests 90 s / 60 s) and shows **Workout ready**; press `SELECT` again to start. If a valid phone
  plan is received it replaces the waiting screen with that plan (fresh revisions only).
- **Active set**: `UP`/`DOWN` adjust weight by the exercise unit step (2.5 kg / 5 lb); `SELECT` logs
  the set with one action; `MENU` (hold `UP`) opens options.
- **Options**: Edit reps, Edit weight, Previous/Next exercise, Add set, Skip set, Correct logged set,
  Finish & review, Exit to watch.
- **Edit screen**: `UP`/`DOWN` adjust the selected field; `SELECT` moves to the next field / saves;
  `BACK` cancels.
- **Rest**: big countdown, `SELECT` skips rest, `MENU` options. Rest end is persisted using epoch
  seconds so app restart resumes the countdown.
- **Review**: `SELECT` finishes and saves locally; `BACK` resumes if sets are still pending
  (otherwise opens options, never silently exits); `MENU` has Back to logging, Correct logged
  set, Finish & save, Exit.
- **Finished**: `PENDING SYNC` keeps the completed session locally and retries `done` every 15 s;
  `SELECT` retries immediately; `MENU` options. Once a matching `ack` arrives it shows `SYNCED`.
- **Hardware BACK safety**: on active/resting/review/finished-pending, `BACK` stays in the
  workout (resume, or open options) rather than leaving it; Exit to watch is explicit in the
  menu. Waiting/ready/acked-finished allow normal app exit.
- **Stale plan**: a plan whose `ts` is older than 6 hours is still accepted when idle but shows
  `STALE PLAN`; same-session `rev <= current` is ignored (`plan-rejected-stale-rev`); plan updates
  while active/resting/review/pending-sync are rejected (`busy`/`pending-sync`) so the original plan
  and logged work stay intact.

### Simulator evidence apps (not store builds)

- `monkey.demo.jungle` → `OpenHybridDemo.prg`: scripted walkthrough across three launches using the
  actual `OHDelegate` methods and view. State persists between launches. To rerun from scratch,
  delete the simulator's `.../T/com.garmin.connectiq/GARMIN/APPS/DATA/OPENHYBRIDDEMO.*` or reset the
  simulator app data. Logs are `OH|...` lines on the `monkeydo` console.
- `monkey.edge.jungle` → `OpenHybridEdgeDemo.prg`: `lb`, correction, skip set, add set flow.
- `monkey.phone-demo.jungle` → `OpenHybridPhoneDemo.prg`: waits for a phone `plan`, runs the flow,
  then relies on `Communications.transmit` + a phone ack (used for the tethered test). It uses a
  separate app id/storage.

## Local host harness

All host commands run from the repository root (the worktree in this prototype). The Node tests
only need built-in Node APIs; Playwright checks need the repository `node_modules` (a local symlink
was used in the worktree; not committed).

```sh
# 1. Protocol unit tests
node --test prototype/garmin/protocol/protocol.test.mjs

# 2. Make a real OpenHybrid fixture session + versioned plan
node prototype/garmin/harness/make-plan.mjs \
  --state-out /tmp/garmin-fixture-state.json --plan-out /tmp/garmin-plan.json

# 3. Tethered simulator round trip (separate terminals)
#    a) start the mock phone first (it listens on 127.0.0.1:7381)
python3 prototype/garmin/harness/tethered_phone.py \
  --plan /tmp/garmin-plan.json --outdir /tmp/garmin-phone
#    b) start Connect IQ simulator, launch OpenHybridPhoneDemo.prg:
#       monkeydo build/OpenHybridPhoneDemo.prg fr255m
#    c) in simulator menu choose "adb Connection > Start"
#       Wait for /tmp/garmin-phone/done.json and ack in the watch log.
#    d) import the completed session and verify one OpenHybrid History row
node prototype/garmin/harness/import-completed.mjs \
  --done /tmp/garmin-phone/done.json \
  --state-in /tmp/garmin-fixture-state.json \
  --state-out /tmp/garmin-imported-state.json \
  --ledger-out /tmp/garmin-ledger.json \
  --summary-out /tmp/garmin-import-summary.json
node prototype/garmin/harness/import-completed.mjs \
  --done /tmp/garmin-phone/done.json \
  --state-in /tmp/garmin-imported-state.json \
  --state-out /tmp/garmin-imported-state.json \
  --ledger-out /tmp/garmin-ledger.json \
  --summary-out /tmp/garmin-import-retry.json
#    retry summary must say duplicate=true, historyCountForSession=1

# 4. Real OpenHybrid PWA History page in Chromium with the imported state
node prototype/garmin/harness/verify-history-browser.mjs \
  --state /tmp/garmin-imported-state.json

# 5. Connection targets (browser PWA vs Android shell)
node prototype/garmin/harness/check-connection-targets.mjs
```

## Interface screenshots

`evidence/screens/` contains 15 captures from the Forerunner 255 Music simulator:
waiting, stale plan, ready, active, weight changed, options menu, edit reps, reps changed, edit
saved, rest countdown, restored resting after restart, review, pending sync, restored pending,
synced. `index.html` is a local gallery (open directly or with any static file server). Screenshot
capture used a local test-only hook to the simulator window; it is not part of the app.

## Evidence index

- `evidence/tethered/plan.json` — generated from an OpenHybrid one-off session (`make-plan.mjs`).
- `evidence/tethered/watch-stdout.log`, `phone-log.txt`, `received.json`, `progress.json`,
  `done.json` — phone↔watch tethered exchange, including watch `tx-ok` and `acked=yes`.
- `evidence/tethered/import-summary.json`, `import-summary-retry.json`, `imported-state.json` —
  one History row, duplicate retry idempotent.
- `evidence/openhybrid-history.png` — actual OpenHybrid History page with the imported session.
- `evidence/edge/watch-edge.log` — lb/correct/skip/add simulator flow.
- `evidence/connection-targets.json` — browser PWA vs Android shell vs simulator vs hardware status.
- `evidence/screens/` — 15 simulator screenshots and gallery.

## Hardware-pending checklist

- [ ] Confirm this is the owner's actual watch model (Garmin Express on this Mac lists Forerunner 255
      Music; assumed `fr255m`).
- [ ] Sideload `OpenHybrid.prg` via USB (`GARMIN/APPS/`), verify app appears and launches.
- [ ] Physical buttons: UP/DOWN/SELECT/BACK/MENU on hardware, including accidental-exit behavior.
- [ ] Real optical HR sensor: verify live bpm and unavailable state; compare `ActivityMonitor`
      source with `Activity.Info.currentHeartRate` while recording for production choice.
- [ ] Real rest countdown across screen-off, app background/restart and watch reboot.
- [ ] Android phone with Garmin Connect Mobile + Forerunner 255 if the proposed native companion
      route is approved; verify pairing, out-of-reach, reconnect and ack idempotency.
- [ ] Confirm no duplicate Garmin Connect strength activity / Health Connect double counting.

## Production review

See `CONNECTION_DESIGN.md` for the connection design and open owner decisions. No production SDK
dependency, permission, bridge, backend, signing key or production code was added.
