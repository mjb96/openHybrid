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
- committed `cache`: `{ rev, key, plans, order, today, exercises }` where each
  plan carries content hash `ph` (and snapshot version metadata)
- `config`: display unit, rest vibration/warning, HR display, activity
  recording, upcoming-cache preference, revision and content key `ck`
- staged `cacheStage` for all-or-nothing cache transfers (`rev`, `key`, `count`,
  plans/order/exercises/chunks)
- `active`: `{ wid, pid, title, kind, unit, plan, log, rev, finalRev, acked,
  cursor, timestamps, restEndsAt, pausedRest, HR accumulators, activity status,
  ... }`; the plan snapshot stored with the active workout remains immutable
  for the life of that workout even if a newer cache is committed
- UI modal state (`menu | edit | rir | logged | picker | overview | settype |
  settings | confirm_discard`) and selection indices
- monotonic cache/config revision candidates and next workout id counters

Key behaviours:

- **One-press logging**: SELECT in active calls `logCurrentSet()`, increments
  `rev` and any rest timer state, writes `active`, queues `progress`, and starts
  rest. A failed transmit never rolls back logging. Every critical mutation
  (log, finish, ack, edit, rest, undo, restore, cache/config stage) uses a
  cloned-before snapshot and commits only after `saveState()` succeeds; on save
  failure the before-state is restored and the UI shows `Storage full - retry`
  or `Not synced - retry`. A failed transmit never claims synced.
- **Rest timing**: `restEndsAt` is an absolute epoch-seconds deadline, persisted
  before transmit; resume recomputes from the deadline, not from a decrementing
  in-memory counter. UI/notes only observe it. Undo last set and restore skipped
  set are transactional; BACK opens options.
- **RIR**: `null`/missing = unrated; explicit `0` is stored and transmitted as
  `0`, with `rir: 0` and `fail` preserved separately. The picker presents ten
  stops (Unrated, 0 … 4+) on a scale line and keeps Unrated distinct from 0.
- **Correction**: Rest/Review Menu → Correct logged set opens the bounded
  logged-sets list scrolled to and focused on the last logged set (position
  count `LOGGED n/total`); Edit header shows the actual edited exercise/set
  (not the current cursor); BACK cancels without changing the saved set.
- **Ready overview**: plan preview shows three exercises per page with
  aligned name/set rows; UP/DOWN pages through up to ten cached exercises
  (`READY n/pages`) and SELECT always starts the plan.
- **Weights**: plan/weight values cross the wire in the declared display unit;
  OpenHybrid converts once with `toCanonicalWeight` on import. Watch stores and
  displays the plan's unit; bodyweight sets omit `w` rather than inventing zero
  or body mass.
- **Finish/discard**: review shows completed/pending; finish sets `finished` and
  sends the completed result as bounded `doneChunk` messages (see Protocol v2)
  until an `ack` for the final `wid/rev` arrives. The watch marks synced only
  after the ack itself is persisted. Restart of a pending finished workout
  re-sends `doneChunk` on connect/hello/ping. Discard has a separate confirm
  overlay; BACK keeps the workout.
- **Limits/identities**: the watch enforces the same plan/result limits as the
  phone and keeps set IDs globally unique across the active workout; duplicate
  substitution identities are rejected. Added sets use stable IDs and map to
  the same slots on import.
- **Cache/config keys**: `hello` reports committed `cacheRev/cacheKey` and
  `configRev/configKey/timerRev`; on mismatch the phone bumps its counter above
  what the watch reports and resends. Cache commit never mutates an active or
  pending workout.
- **Activity/HR**: optional; `ActivityRecording.createSession` uses
  `SPORT_TRAINING` + `SUB_SPORT_STRENGTH_TRAINING`; a lap is recorded per logged
  set; save status is reported honestly. If the app dies mid-workout, the log
  resumes but the dead FIT session cannot be reattached; a new segment is
  started and only one save is attempted at finish (documented hardware risk).
- **Studio watch UI**: `View.mc` renders a 260 × 260 round MIP layout with
  typography-led hierarchy, chord-safe rounded selection bars (computed from
  the circular display chord so corners never clip into the bezel), aligned
  label/value pair rows, divider-separated content, large hero values, bright
  rest progress ring with LAST/NEXT rows and HR, RIR 10-stop scale with a
  large selected value, dedicated set-type picker, read-only watch settings
  as label/value rows, two-line long-name wrapping, scrolling option lists
  and plan exercise paging (`READY n/pages`, 3 exercises per page). Warning
  (storage/sync/validation), success (undo/restore/kept) and info (skip/sync)
  notices render as compact pills with semantic colours. BACK/UP/DOWN/SELECT/
  hold-UP follow [`BUTTON_MODEL.md`](BUTTON_MODEL.md) and the physical map in
  `HARDWARE_TESTING.md`.
- **Button model**: `OHDelegate` handles only UP/DOWN at the low level via
  `onKeyPressed`/`onKeyReleased` and lets BehaviorDelegate map SELECT/BACK/
  MENU. LIGHT is never intercepted. On primary screens a short UP applies on
  release and a 520 ms hold opens Menu without changing selection/weight/rest
  first (450 ms menu-toggle debounce); DOWN repeats in Home/Ready lists. In
  edit/list overlays UP/DOWN repeat with acceleration in numeric edit fields;
  hold UP does not open a nested menu there. BACK closes overlays/cancels edit
  without touching saved values, resumes logging from Review when pending,
  and opens Menu during workout screens. Context menus put common actions
  first and hide inapplicable entries; failure toggle targets the last logged
  set. `ButtonDemoApp` drives constructed `WatchUi.KeyEvent`s through the
  real delegate in the simulator to verify the matrix.
- **Persistence failure injection**: `Controller.failNextStorageWritesForTest(n)`
  exists only in the simulator/demo build; it forces the next write to fail so
  the simulator evidence proves rejection, rollback and retry recovery. It is
  never called by production flows.
- **Simulator-only fixtures** (`Demo.mc`, compiled only by demo manifests) drive
  deterministic captures, the phone-demo round trip and the long-name/high-value
  stress fixture; the production manifest entry is `OpenHybridApp` and excludes
  demo flows.

## Protocol v2

All messages are plain Connect IQ dictionaries with `v: 2`; strict validators
exist on both ends (`js/garmin/protocol.js`, `garmin/connectiq/source/Protocol.mc`).
Unknown/malformed messages are rejected without mutating state. Limits are
declared once per runtime and reconciled by tests (`js/garmin/constants.js` and
`garmin/connectiq/source/Protocol.mc`):

- **Plan cache:** 6 plans, 10 exercises/plan, 20 sets/exercise, 100 sets/workout,
  24 cached exercises; plan chunk estimate ≤ 3000 bytes, phone wire estimate
  ≤ 6000 bytes.
- **Completed result:** 12 exercises, 120 sets total, ≤ 120 skipped, globally
  unique set IDs; `doneChunk` max 12 chunks with ≤ 2 exercise slices / ≤ 12 sets
  per chunk. Every legitimate watch workout is therefore representable and
  importable by the phone.
- **Transfers:** `doneChunk` uses `cid = wid:rev`, integer `i < n`, deterministic
  repeated `meta` (`unit/title/kind/startedAt/endedAt/skipped/hr/act/ph/pv`).
  Chunks may be reordered, duplicated or interrupted; the phone stages them
  durably and reassembles all-or-nothing. Single legacy `done` remains valid.

The cache builder also enforces a conservative **10,000-character JSON budget**
across plans (always keeping the highest-priority plan) so the watch's single
persisted state value — committed cache, staged replacement and an active log —
stays comfortably under the target device's 32 KB per-value
`Application.Storage` ceiling. Staged `doneTransfers` on the phone are bounded
to 2 transfers.

| Direction | Type | Purpose |
|---|---|---|
| Watch → Phone | `hello` | App version, protocol/capabilities (`v2`, `rir`, `hr`, `activity`, `chunk`, `doneChunk`), state (`idle|active|finished`), committed `cacheRev`/`cacheKey`, `configRev`/`configKey`, `timerRev`, optional pending `wid/pid`. |
| Phone → Watch | `ping` | Tiny prompt for a running watch app to answer `hello`; avoids unsolicited big transfers and re-sends pending completions on connect. |
| Phone → Watch | `config` | Display unit, rest vibration/warning, HR display, activity recording, upcoming-cache preference, content key `ck`; revisioned. |
| Phone → Watch | `cacheStart` / `plan` or `planChunk` / `exercises` / `cacheEnd` | All-or-nothing staged cache snapshot carrying `key`/`rev` and plan `ph`. `pid` is the cached template identity; plan/chunk metadata must match before commit. `cacheEnd` carries count, key and optional `today` pid. |
| Phone → Watch | `start` | Start cached plan `pid` as workout `wid` (revision 1). |
| Phone → Watch | `timer` | Phone-side rest adjustment (`extend|shorten|skip|set`) for active `wid`, monotonic `rev`. |
| Watch → Phone | `progress` | Live state/log/cursor/current exercise name (`cur.n`)/HR/rest snapshot with monotonic `wid/rev`; used for Settings live card and timer controls, never a second timer. |
| Watch → Phone | `doneChunk` | Bounded completed-workout chunk with stable set IDs, RIR, types, modes, load metadata and repeated `meta` (`ph`/`pv` plan identity, HR summary, activity status). |
| Watch → Phone | `done` | Legacy single-message final completed workout (still accepted). |
| Phone → Watch | `ack` | Confirms OpenHybrid durably saved (or safely recognised a duplicate) `wid/rev`; queued idempotently and only after confirmed local persistence. |

Set IDs are global across the workout and stable: planned slots
`e{exerciseIndex}s{setIndex}`; added sets use `a{n}`; corrections keep the same
ID with updated values. Plans are content-addressed (`ph`, 8 hex chars excluding
volatile `ts`) then sent with monotonic phone `cacheRev`, so changing the clock
alone never triggers transfers and a delayed older transfer cannot replace a
newer one. The watch stores the plan snapshot used to start a workout and sends
`ph`/`pv` with the completion, allowing the phone to attribute it to that exact
snapshot (current or historical) rather than a newer plan revision.

## Phone sync engine (`js/garmin/sync.js`)

`appState.garmin` shape (`v: 1`, normalised/clamped):

```
deviceId, lastSyncAt, lastCacheAt, cacheRev, cacheHash, configRev, configHash,
timerRev, plans{pid -> {pid, rev, ts, title, kind, target, plan, cachedAt}},
planHistory{pid -> [bounded prior snapshots with ph/pv]},
exercises[], todayPid, active|null, receipts{wid -> ledger}, outbox[],
doneTransfers{wid -> {cid, rev, n, chunks, meta}}, conflicts[], lastError
```

Bounds: 6 plans, 24 exercises, 12 plan-history snapshots, 2 in-flight done
transfers (≤ 12 chunks each), 60 receipts, 40 outbox messages, 5 conflicts.
Outbox messages carry id/kind/payload/createdAt/attempts/nextAttemptAt; failed
sends use bounded exponential backoff (15 s base, capped 300 s).

Flow:

1. **Connect**: Android bridge emits status; when the selected watch app is
   connected the service queues a fresh `config` and a tiny `ping` (not a full
   cache). `sendConfigAndCache({forceCache})` and explicit Resend plans can force
   a cache transfer.
2. **Hello / cache-config reconciliation**: phone compares the watch's
   `configRev/configKey` and `cacheRev/cacheKey` with `configHash/cacheHash`.
   On mismatch (including a watch that reports a higher counter after reinstall,
   older backup restore or divergence), the phone bumps its stored revision
   above the watch's before queuing config/cache, so the watch accepts the new
   transfer; on exact match it sends neither. If config matches but cache is
   missing/stale, only cache is sent. Any pending watch `wid` with a receipt
   re-queues the ack; unresolved conflicts surface while remaining stored; a
   watch reporting idle/finished clears stale phone live snapshots. A cache
   refresh never mutates `active` or a pending completion.
3. **Progress**: rejected if `wid` already has a receipt (`stale-completed`) or
   if the revision is not newer than current active (`stale-rev`); accepted
   messages update `garmin.active`, including current exercise name and rest
   snapshot with `observedAt` for the Settings live card.
4. **Done / doneChunk**: chunked messages validate and stage into the bounded
   durable `doneTransfers` ledger; duplicates/reordering are accepted by index,
   incomplete transfers are ignored/retained for retry, and stale/interrupted
   transfers do not import. Once all indices are present (or on a legacy
   `done`), the reassembled done enters the ledger-first path:
   - If a receipt for `wid` matches the fingerprint it queues an idempotent ack
     and returns duplicate without touching History. If the fingerprint differs
     for a saved `wid`, reject `conflict-with-saved-session`.
   - Plan attribution looks up the exact snapshot matching the completion's
     `ph/pv` in current plans or bounded `planHistory`; an older snapshot imports
     against that snapshot, while an unknown/mismatched hash imports performed
     data honestly as a one-off (`fallbackPlan: true`, `forceNewSession`) and
     never attributes it to a newer phone plan.
   - Otherwise `applyDoneToOpenHybridState`: existing scheduled/programme target
     with no completed work and a pristine scaffold → writes actual sets into
     existing rows through `validateSetEntry`, updates stats/HR, finishes the
     session, creates exactly one History row. Typed-ahead edits make it
     non-pristine → conflict, never overwritten. Existing completed session →
     identical replay is duplicate; a different result becomes a `conflict`
     preserving both copies. Routine/unplanned recipe → creates a one-off
     strength session dated from the watch `startedAt` (not phone reconnect
     time), fills planned slots and added exercises, finishes it, produces one
     History row.
   - After success, write the receipt, remove the transfer and queue `ack` in
     one state snapshot; only a receipt or duplicate produces an ack.
5. **Durable service guard**: `receiveWatchMessage` and conflict resolution run
   inside a state snapshot/transaction. Message handling is wrapped so an
   exception rolls back and reports a storage error. After `handleWatchMessage`
   or `resolveWatchConflict` mutates state, the service awaits a confirmed local
   save (`saveStateToLocalStorageNow(..., {requireLocal: true})`). If it returns
   false, throws, is suspended or the promise is unconfirmed, the snapshot is
   restored, no ack is queued/sent, outbox flush is skipped, and a storage error
   is surfaced. Every queue/send action persists-confirm before flushing; a
   failed outbox send restores the sent message when removal cannot persist.
6. **Conflict resolution**: `resolveWatchConflict(state, wid)` only supports
   explicit `separate`: it leaves existing phone work untouched, imports the
   watch done as a new one-off session, records a separate receipt, removes the
   conflict and queues ack, all commit-gated by the durable service guard.
   Nothing is discarded automatically.
7. **Cache changes**: settings (`weightUnit`, `garminCacheUpcoming`, config
   toggles) recalculate config/cache and queue replacement messages; unsent
   cache sequences (`cacheStart`..`cacheEnd`) are replaced atomically so the
   watch never receives a mixed revision. Plan history keeps prior snapshots
   bounded so an in-flight older watch workout can still be attributed.

### Import/backup/merge contract

- `js/state.js` initialises `garmin: defaultGarminState()`.
- `js/state.js` exposes synchronous confirmed persistence
  `saveStateToLocalStorageNow(suppress, { requireLocal: true })` for the Garmin
  service so ack/flush decisions depend on known local durability.
- `js/state/import-validate.js` sanitises an imported `garmin` slice with
  `sanitizeGarminStateForImport` (bounds all collections/shapes, including
  `planHistory`, `doneTransfers`, cache/config keys and plan hashes).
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

- **Unit/protocol/hardening**: `tests/garmin_protocol.test.js`,
  `tests/garmin_sync.test.js` and `tests/garmin_hardening.test.js` exercise pure
  models with synthetic fixtures. The hardening suite covers reconciled
  limits, maximum completed-workout validation/chunking, reordered/duplicate/
  interrupted chunk reassembly across state reload, bounded transfer storage
  and sanitisation, cache/config reconciliation across reinstall/backup/watch
  replacement/diverged counters, old-plan snapshot attribution, stable added-set
  mapping, persistence-gated ack/rollback (including final chunk, conflict and
  actions) and the private `mkdtemp` temp-dir regression. Service tests use a
  fake window/native bridge implementing the same callback contract; Android
  JVM tests cover `GarminSafe`, `BridgeSafe` and existing bridge/security tests
  (including bounded incoming `doneChunk` and new wire keys).
- **Browser**: `scripts/garmin-watches-browser-check.mjs` runs real Chromium
  against the actual app and sync service, including a contract-accurate mock
  bridge for Android-like flow (browser-only mock; not the Garmin SDK). It
  asserts the live rest card shows the current exercise name.
- **Watch simulator**: demo manifests drive 44 UI/state captures; the stress
  manifest drives 11 long-name/high-value/superset/paging captures; the
  button manifest (`ButtonDemoApp`) drives 16 captures through constructed
  `KeyEvent` press/release/hold events and logs delegate assertions
  (`light-handled=false/false`, hold preserves selection/weight/rest, edit
  repeat acceleration, logged focus/navigation, cancel preserves saved
  weight); the scripted max builder logs `n=12` chunks / `120` sets.
  `tests/garmin_button_model.test.js` guards the matrix/doc implementation
  contract. Tethered `garmin/harness/tethered_phone.py` implements the v2
  companion socket, reassembles `doneChunk`, and `verify-tethered-import.mjs`
  verifies done→History once/retry/stale behavior. `make-tethered-bundle.mjs`
  uses a private `mkdtemp` directory (mode 0700) unless an explicit output
  directory is passed, resolving the CodeQL insecure-temp-file finding.
- **Hardware**: procedure in `HARDWARE_TESTING.md`; must be run by the owner on
  the physical Pixel 8 Pro + Forerunner 255 Music. No real health data is
  requested or committed.
