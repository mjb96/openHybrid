# Garmin integration architecture

## Decision summary

The integration is a **local transport + durable sync ledger**, not a second
training app. OpenHybrid's existing owners remain authoritative:

| Concern | Owner |
|---|---|
| Session identity, programme weeks, planned sets, set slots | `js/weeks.js`, `js/schema.js`, `js/garmin/cache.js` snapshots |
| Set validation, units, RIR, bodyweight/time/distance, load basis | `js/workout/set-entry.js`, `js/metrics/weight-unit.js`, `js/workout/effort.js`, `js/workout/load-basis.js`, `js/workout/load-mode.js` |
| Rest duration/preferences | `js/workout/rest-duration.js`, settings registry |
| Session finish/completion | `js/workout/completion-policy.js`, `js/workout/session-status.js` |
| History rows/date attribution | `js/activities/model.js`, one-off session owner |
| Garmin durable state | `appState.garmin` via `js/garmin/state.js` |
| Settings/preferences | settings registry keys `garmin*` + `weightUnit` |
| Android transport | official Garmin Connect IQ Companion App SDK 2.4.0 behind `HybridGarminBridge` |
| Watch UI/logging/FIT | `garmin/connectiq/` watch app |

The browser PWA has no Garmin bridge and never pretends to connect; FIT import
is unchanged and remains available on the same Settings page.

## Watch app model

`garmin/connectiq/` targets only `fr255m` and declares only `Communications`
and `Fit` permissions. `App.mc` registers for phone messages and a 1 s timer;
`View.mc` draws a 260 × 260 Studio-dark circular UI; `Controller.mc` owns the
persisted state machine; `Protocol.mc` validates every incoming dictionary;
`Recorder.mc` wraps `ActivityRecording`, heart rate and feedback.

State persists as a single bounded `Application.Storage` value
(`oh_garmin_state_v2`) with schema `2`:

- `phase`: `welcome | home | ready | active | resting | paused | review | finished`
- committed `cache`: `{ rev, plans, order, today, exercises }`
- staged `cacheStage` for all-or-nothing cache transfers
- `active`: `{ wid, pid, title, kind, unit, plan, log, rev, finalRev, acked, cursor, timestamps, restEndsAt, pausedRest, HR accumulators, activity status, ... }`
- UI modal state (`menu | edit | rir | logged | picker | overview | confirm_discard`) and selection indices
- monotonic cache rev candidate / next workout id counters

Key behaviours:

- **One-press logging**: SELECT in active calls `logCurrentSet()`, increments
  `rev` and any rest timer state, writes `active`, queues `progress`, and starts
  rest. A failed transmit never rolls back logging.
- **Rest timing**: `restEndsAt` is an absolute epoch-seconds deadline, persisted
  before transmit; resume recomputes from the deadline, not from a decrementing
  in-memory counter. UI/notes only observe it.
- **RIR**: `null`/missing = unrated; explicit `0` is stored and transmitted as
  `0`, with `rir: 0` and `fail` preserved separately.
- **Weights**: plan/weight values cross the wire in the declared display unit;
  OpenHybrid converts once with `toCanonicalWeight` on import. Watch stores and
  displays the plan's unit; bodyweight sets omit `w` rather than inventing zero
  or body mass.
- **Finish/discard**: review shows completed/pending; finish sets `finished`
  and transmits `done` until an `ack` for the final `wid/rev` arrives. Restart
  of a pending finished workout re-sends `done` on connect/hello. Discard has a
  separate confirm overlay; BACK keeps the workout.
- **Activity/HR**: optional; `ActivityRecording.createSession` uses
  `SPORT_TRAINING` + `SUB_SPORT_STRENGTH_TRAINING`; a lap is recorded per logged
  set; save status is reported honestly. If the app dies mid-workout, the log
  resumes but the dead FIT session cannot be reattached; a new segment is
  started and only one save is attempted at finish (documented hardware risk).
- **Simulator-only fixtures** (`Demo.mc`, compiled only by demo manifests) drive
  deterministic captures and the phone-demo round trip; the production manifest
  entry is `OpenHybridApp` and excludes demo flows.

## Protocol v2

All messages are plain Connect IQ dictionaries with `v: 2`; strict validators
exist on both ends (`js/garmin/protocol.js`, `garmin/connectiq/source/Protocol.mc`).
Unknown/malformed messages are rejected without mutating state. Limits:
6 plans, 10 exercises/plan, 20 sets/exercise, 100 sets/workout, 24 cached
exercises, plan chunk estimate ≤ 3000 bytes, phone wire estimate ≤ 6000 bytes.
The cache builder also enforces a conservative **10,000-character JSON budget**
across plans (always keeping the highest-priority plan) so the watch's single
persisted state value — committed cache, staged replacement and an active log —
stays comfortably under the target device's 32 KB per-value
`Application.Storage` ceiling.

| Direction | Type | Purpose |
|---|---|---|
| Watch → Phone | `hello` | App version, protocol/capabilities, state (`idle|active|finished`), committed `cacheRev`, optional pending `wid/pid`. |
| Phone → Watch | `ping` | Tiny prompt for a running watch app to answer `hello`; avoids unsolicited big transfers. |
| Phone → Watch | `config` | Display unit, rest vibration/warning, HR display, activity recording, upcoming-cache preference; revisioned. |
| Phone → Watch | `cacheStart` / `plan` or `planChunk` / `exercises` / `cacheEnd` | All-or-nothing staged cache snapshot. `pid` is the cached template identity; plan/chunk metadata must match before commit. `cacheEnd` carries count and optional `today` pid. |
| Phone → Watch | `start` | Start cached plan `pid` as workout `wid` (revision 1). |
| Phone → Watch | `timer` | Phone-side rest adjustment (`extend|shorten|skip|set`) for active `wid`, monotonic `rev`. |
| Watch → Phone | `progress` | Live state/log/cursor/HR/rest snapshot with monotonic `wid/rev`; used for Settings live card and timer controls, never a second timer. |
| Watch → Phone | `done` | Final completed workout with stable set IDs, RIR, types, modes, load metadata, HR summary, activity status. |
| Phone → Watch | `ack` | Confirms OpenHybrid durably saved (or safely recognised a duplicate) `wid/rev`; queued idempotently. |

Set IDs are stable: planned slots `e{exerciseIndex}s{setIndex}`; added sets use
`a{n}`; corrections keep the same ID with updated values. Plans are hashed
(content-addressed excluding volatile `ts`) then sent with monotonic phone
`cacheRev`, so changing the clock alone never triggers transfers and a delayed
older transfer cannot replace a newer one.

## Phone sync engine (`js/garmin/sync.js`)

`appState.garmin` shape (`v: 1`, normalised/clamped):

```
deviceId, lastSyncAt, lastCacheAt, cacheRev, cacheHash, configRev, configHash,
timerRev, plans{pid -> {pid, rev, ts, title, kind, target, plan, cachedAt}},
exercises[], todayPid, active|null, receipts{wid -> ledger}, outbox[], conflicts[], lastError
```

Bounds: 6 plans, 24 exercises, 60 receipts, 40 outbox messages, 5 conflicts.
Outbox messages carry id/kind/payload/createdAt/attempts/nextAttemptAt; failed
sends use bounded exponential backoff (15 s base, capped 300 s).

Flow:

1. **Connect**: Android bridge emits status; when the selected watch app is
   connected the service queues a fresh `config` and a tiny `ping` (not a full
   cache). `sendConfigAndCache({forceCache})` and explicit Resend plans can force
   a cache transfer.
2. **Hello**: phone always ensures `config`; sends cache only if the watch's
   committed revision differs from the phone's current revision. Unresolved
   pending watch `wid` with a receipt re-queues the ack; unresolved conflict
   surfaces an error while keeping the conflict. A watch reporting idle/finished
   clears stale phone live snapshots.
3. **Progress**: rejected if `wid` already has a receipt (`stale-completed`) or
   if the revision is not newer than current active (`stale-rev`); accepted
   messages update `garmin.active`, including a rest snapshot with `observedAt`
   for the Settings live card.
4. **Done**: ledger-first. If a receipt for `wid` matches the fingerprint it
   queues an idempotent ack and returns duplicate without touching History. If
   the fingerprint differs for a saved `wid`, reject
   `conflict-with-saved-session`. Otherwise call
   `applyDoneToOpenHybridState`:
   - Existing scheduled/programme target with no completed work and a pristine
     scaffold → writes actual sets into existing rows through `validateSetEntry`,
     updates stats/HR, finishes the session, creates exactly one History row.
     Typed-ahead edits make it non-pristine → conflict, never overwritten.
   - Existing completed session → identical replay is duplicate; different
     result becomes a `conflict` preserving both copies.
   - Routine/unplanned recipe → creates a one-off strength session dated from
     the watch `startedAt` (not phone reconnect time), fills planned slots and
     added exercises, finishes it, and produces one History row.
   - After success, write receipt and queue `ack`; only a receipt or duplicate
     produces an ack.
5. **Conflict resolution**: `resolveWatchConflict(state, wid)` only supports
   explicit `separate`: it leaves existing phone work untouched, imports the
   watch done as a new one-off session, records a separate receipt, removes the
   conflict and queues an ack. Nothing is discarded automatically.
6. **Cache changes**: settings (`weightUnit`, `garminCacheUpcoming`, config
   toggles) recalculate config/cache and queue replacement messages; unsent
   cache sequences (`cacheStart`..`cacheEnd`) are replaced atomically so the
   watch never receives a mixed revision.

### Import/backup/merge contract

- `js/state.js` initialises `garmin: defaultGarminState()`.
- `js/state/import-validate.js` sanitises an imported `garmin` slice with
  `sanitizeGarminStateForImport` (bounds all collections and shapes).
- `js/state/import-merge.js` keeps the current device's `garmin` slice on merge,
  because the bridge/outbox/receipt ledger is device-local; a replace restore
  may adopt sanitized ledger data. No schema version bump is needed for this
  optional, normalised slice; existing round-trip tests cover replace/merge.

## Android bridge and SDK boundary

`GarminBridge.kt` wraps the official `ConnectIQ` SDK (`WIRELESS` connection).
The WebView sees a fixed-object JS interface `window.HybridGarminBridge` with
exactly seven methods:

```
status(cb) connect(deviceId, cb) disconnect(cb) refresh(cb)
selectDevice(deviceId, cb) openApp(cb) send(payloadJson, cb)
```

Lifecycle: `connect` lazily calls `ConnectIQ.getInstance(activity, WIRELESS)` and
`initialize(activity, true, listener)`; `onSdkReady` loads known devices, reads
status/part number, registers device/app events for the selected device, and
queries app installation. `disconnect` unregisters/shushes down and clears
native selection; JS keeps persisted `deviceId` and passes it on next connect.
Callbacks are resolved only on the Android main thread through `WebView.post`.

Security controls:

- **Trusted origin**: every method and every async callback/event re-checks
  `TrustedOrigin.isTrusted(webView.url)` before calling `evaluateJavascript`.
  The WebView client already keeps untrusted URLs outside the bridged page.
- **Fixed app id / message permits**: `GarminSafe.APP_ID` matches
  `js/garmin/constants.js` and the manifest. Only phone→watch protocol v2 types
  (`config`, `ping`, `cacheStart`, `plan`, `planChunk`, `exercises`, `cacheEnd`,
  `start`, `timer`, `ack`) are accepted; `hello/progress/done` from JS are
  rejected.
- **Bounded plain data**: outbound JSON ≤ 12,000 chars, ≤ 8 depth, ≤ 8,000
  nodes, ≤ 512 array/map items, keys `[A-Za-z0-9_]` ≤ 40, strings ≤ 600 with no
  control chars, finite numbers bounded to ±10¹²; converts only JSON primitives,
  never arbitrary objects. Inbound watch messages must be one Dictionary and are
  encoded with explicit escaping/limits; arbitrary objects, non-finite numbers
  and jagged shapes are rejected.
- **Escaping**: callbacks use `BridgeSafe.callbackScript('__openhybridGarminCB',
  id, json)`; events use `BridgeSafe.eventScript('__openhybridGarminEvent',
  json)`; both validate the fixed registry and escape the whole payload as a JS
  string literal. No payload data is logged or put into error messages.
- **Selected watch only**: inbound messages require the matching OpenHybrid app
  id and the selected device id. Device ids are canonical unsigned digits.
- **No extra capability**: no new Android permission is added by the integration
  (Garmin SDK AAR manifest only adds its required Garmin Connect package query,
  binding service and internal dialog activity; existing INTERNET permission is
  already present). No foreground service, wakelock, backend, account or remote
  service was added. Native transport keeps no workout data; JS outbox/receipts
  own retries and survive process kills.

## Browser/PWA

`js/garmin/bridge.js` returns no bridge in the browser; `initGarminSyncService`
reports `unsupported`; `js/garmin/status.js` explains Android + Garmin Connect
Mobile are required. The Watches page disables Garmin toggles, hides fake watch
actions, retains FIT import and renders in Studio dark/Light at 320/390 and
200% text without horizontal overflow.

## Verification harness

- **Unit/protocol**: `tests/garmin_protocol.test.js` and
  `tests/garmin_sync.test.js` exercise pure models with synthetic
  fixtures; service tests use a fake window/native bridge implementing the same
  callback contract; Android JVM tests cover `GarminSafe` and `BridgeSafe`.
- **Browser**: `scripts/garmin-watches-browser-check.mjs` runs real Chromium
  against the actual app and sync service, including a contract-accurate mock
  bridge for Android-like flow (browser-only mock; not the Garmin SDK).
- **Watch simulator**: `connectiq` demo build drives 30 UI states; tethered
  `garmin/harness/tethered_phone.py` implements the v2 companion socket and
  `verify-tethered-import.mjs` verifies done→History once/retry/stale behavior.
- **Hardware**: procedure in `HARDWARE_TESTING.md`; must be run by the owner on
  the physical Pixel 8 Pro + Forerunner 255 Music. No real health data is
  requested or committed.
