# OpenHybrid × Garmin connection design (review request)

*Prototype date: 17 December 2026. Status: design evaluation complete; no production change made.*

## Recommendation in one sentence

Use the **documented Connect IQ Android companion SDK inside the existing OpenHybrid Android app**
as the production route, with the browser PWA remaining local-only; evolve the v1 session protocol
with stable per-set IDs and an acknowledged outbox before production. The local simulator tethered
mock phone proves the watch/protocol half today; physical watch + Android companion integration is
the next approval and hardware gate.

## Routes evaluated

| Route | Status | Evidence / reason |
| --- | --- | --- |
| **Connect IQ Android companion SDK** in existing OpenHybrid Android app | **Recommended for production review; not implemented** | Garmin documents `com.garmin.connectiq:ciq-companion-app-sdk` on Maven Central (latest 2.4.0) and a sample Android companion (`garmin/connectiq-android-sdk`). It uses Garmin Connect Mobile on the phone (`ConnectIQ.getInstance(this, IQConnectType.WIRELESS)`, `initialize`, `registerForDeviceEvents`, `registerForAppEvents`, `sendMessage`). Requires Garmin Connect Mobile installed and running and the watch paired there. |
| **Browser-installed PWA** | **No direct route** | No documented Connect IQ web/JavaScript SDK. Connect IQ Mobile SDK is native Android/iOS only. The browser PWA has no native bridge and cannot receive `Communications` messages or use Garmin Connect Mobile. Only a native companion bridge or manual file exchange can connect it; a backend/relay would violate local-only/privacy direction. Tested in Chromium: `HybridGarminBridge` absent, no native bridge objects. |
| **Existing OpenHybrid Android app as-is** | **No route today** | Thin WebView shell serving the same assets from `https://appassets.androidplatform.net`; current bridges are Health, GPS, Notify, FileExport, AutoBackup, StateMirror only. Gradle has no Garmin dependency; manifest has no Garmin/BLE permission. Adding the companion SDK and a narrow trusted-origin bridge is a production decision. |
| **Simulator tethered mock phone (`127.0.0.1:7381`)** | **Worked locally (test path)** | Simulator menu `adb Connection > Start` connects to a listener on `127.0.0.1:7381` (normally `adb forward` to a phone). Our desktop mock phone sent a plan and received `progress`/`done` via `Communications` on SDK 9.3.1; ack returned; `done` imported into OpenHybrid History once. Not Garmin Connect Mobile or the Android SDK; valuable deterministic local proof. |
| **Physical Forerunner 255 + Garmin Connect Mobile + Android companion** | **Pending hardware / production bridge** | Needs owner approval of the Android dependency/bridge design, then physical device testing. Sideloading the watch-only `.prg` over USB is the shortest local watch test. |
| **Watch HTTPS web request to backend** | **Rejected for now** | Watch `Communications.makeWebRequest` can reach HTTPS via Garmin Connect Mobile, but OpenHybrid has no backend, is local-first and requires explicit product/security approval for any remote service. |
| **Garmin Connect Developer Program Activity/Health APIs** | **Rejected** | Server-to-server company APIs/approval; receive activities after Garmin sync, not a live phone↔watch link; adds a third-party service in the middle. |

## Protocol v1 (smallest versioned message for the first slice)

All messages are plain Connect IQ dictionaries (no JSON parser needed on-watch). Envelope fields:
`v` = `1`; `t` = message type; `sid` = OpenHybrid session id; `rev` = monotonic revision; `ts` =
Unix seconds. All set weights use the declared `unit` (`kg` or `lb`); OpenHybrid converts once at
its boundary with existing `toCanonicalWeight()`/`fromCanonicalWeight()`.

### Phone/OpenHybrid → watch: `plan`

```json
{
  "v": 1, "t": "plan", "sid": "str_...", "rev": 1, "ts": 1797482603,
  "unit": "kg", "title": "Upper A",
  "ex": [
    { "n": "Bench Press", "rest": 90, "s": [ { "r": 8, "w": 60 }, { "r": 8, "w": 60 } ] },
    { "n": "Dumbbell Row", "rest": 60, "s": [ { "r": 10, "w": 24 }, { "r": 10, "w": 24 } ] }
  ]
}
```

- `rev` is the plan revision for `sid`. Same `sid` with `rev <= current` is ignored (stale).
- A differing `sid` replaces only when idle / ready / finished-acked; while active, resting, review
  or finished-pending, plan updates are rejected (`busy` / `pending-sync`) so watch edits never
  overwrite the original plan or logged work.
- `ts` older than 6 hours sets the `STALE PLAN` display warning but does not hide logging; a fresh
  higher `rev` replaces a stale ready plan.
- **Bundled fixture** (used for watch-only demos): `sid=str_fixture_fr255_upper_a`, `rev=1`,
  `unit=kg`, `Upper A`, 2 exercises × 2 sets (Bench Press 8×60 kg rest 90 s; Dumbbell Row 10×24 kg
  rest 60 s). `make-plan.mjs` instead creates a real OpenHybrid one-off session via
  `createOneOffStrengthSession()` and uses its generated `sessionId` as `sid`.

### Watch → OpenHybrid: `progress`

```json
{
  "v": 1, "t": "progress", "sid": "str_...", "rev": 4, "ts": 1797482618,
  "unit": "kg", "title": "Upper A",
  "cur": { "ex": 1, "set": 2, "rest": 90 },
  "ex": [ { "n": "Bench Press", "s": [ { "r": 9, "w": 62.5 } ] } ]
}
```

Only completed actual sets are included; skipped/pending sets are omitted. `cur` is the next
pending cursor and remaining rest (0 if none). Sent after set log/correction/add/skip; host ignores
stale `rev <= lastSeen`.

### Watch → OpenHybrid: `done`

```json
{
  "v": 1, "t": "done", "sid": "str_...", "rev": 7, "ts": 1797482626,
  "unit": "kg", "title": "Upper A",
  "startedAt": 1797482612, "endedAt": 1797482626,
  "ex": [
    { "n": "Bench Press", "s": [ { "r": 9, "w": 62.5 } ] },
    { "n": "Dumbbell Row", "s": [ { "r": 10, "w": 24 } ] }
  ]
}
```

`rev` is the final state revision; `ts`/`endedAt` and payload are stable across retries. Finished
sessions are locked on-watch and kept locally until ack; retry is explicit (SELECT) and periodic
(every 15 s while pending). Replaying the same payload is idempotent (same ack, no second History
entry); replaying conflicting data for an already saved `sid` is refused.

### OpenHybrid → watch: `ack`

```json
{ "v": 1, "t": "ack", "sid": "str_...", "rev": 7, "ts": 1797482626, "ok": true }
```

Watch marks `acked=yes` only for its current finished `sid` with `rev >= finalRev`; stale/mismatched
acks are ignored (`ack-rejected-stale-rev` / `ack-rejected-mismatch`). Duplicate acks are harmless.
`transmit.onComplete` is not treated as save confirmation; only this explicit ack is.

## OpenHybrid source-of-truth boundaries

- **Plan/identity/order/units/rest:** OpenHybrid produces the plan from its session identity; watch
  keeps `plan` immutable and mutates only its copied `log` records (actual weight/reps, done/skip,
  added rows). Session edits on watch never alter the original plan blueprint/routine/program.
- **Validation:** host applies each actual set through existing `js/workout/set-entry.js`
  `validateSetEntry`; invalid data stops before any state mutation.
- **Units:** protocol weights are display-unit values; host converts once with
  `js/metrics/weight-unit.js` `toCanonicalWeight`; History renders through existing
  `fromCanonicalWeight`/formatting. `kg` and `lb` tested (watch edge log + protocol tests).
- **Identity/lifecycle/History:** host finds the existing OpenHybrid session by `sid` (one-off
  session key or state session id), writes actual sets into that session's day rows, computes
  completion with `js/workout/completion-policy.js` `evaluateSessionCompletion`, finishes with
  `js/workout/session-status.js` `finishSession`, and History reads via
  `js/activities/model.js` `buildActivityHistory`. One test asserts exactly one row and reload still
  shows one.
- **Durability:** watch persists plan/log/cursor/rest end/rev/finalRev/acked in
  `Application.Storage` under `oh_garmin_state_v1`; restart during rest resumes countdown; restart
  while finished-pending keeps unsaved completion. Corrupt stored data is preserved to a backup key
  and the app starts waiting rather than crashing.
- **Idempotency:** `CompletionLedger` + existing state check. Duplicate final returns same ack; a
  conflicting payload for the same `sid` returns `conflict-with-saved-session`.

## Production Android companion design (for review only)

If approved, the smallest production change:

1. **Dependency:** add `implementation("com.garmin.connectiq:ciq-companion-app-sdk:2.4.0@aar")`
   (Garmin proprietary licence; Play/APK build only; keep F-Droid/non-GMS variants free of it if
   ever added). No production Gradle change was made here.
2. **Native link module:** initialize `ConnectIQ.getInstance(context, IQConnectType.WIRELESS)` only
   after explicit user opt-in in Settings (e.g. Notifications & integrations → Watches/Garmin);
   register device/app events; report states: Garmin Connect Mobile not installed / stopped / link
   unavailable / watch unreachable / app not installed / connected; reviving SDK after
   `onSdkShutDown`/GCM update; keep one process-wide instance; send from a background thread/looper
   to avoid `NetworkOnMainThreadException` in SDK paths.
3. **Trusted-origin JS bridge only:** expose a narrow native bridge (e.g. `HybridGarminBridge`) only
   on `https://appassets.androidplatform.net` like existing bridges. It should exchange the
   versioned protocol dictionaries, not arbitrary code/URLs. The PWA receives only status + messages
   after user opt-in; browser builds report unavailable, never fake connected.
4. **Data flow:** PWA still owns OpenHybrid state/History; native side queues/forwards
   plan/progress/done/ack; no cloud/backend. Watch keeps outbox until ack; Android queues incoming
   events if WebView/process is alive; same-session idempotency protects replay.
5. **Permissions/manifest:** Garmin's sample companion manifest declares only `INTERNET` (Garmin
   Connect Mobile owns Bluetooth/pairing); confirm exact needs with official SDK documentation and a
   device test before adding any manifest entry. Existing OpenHybrid permissions stay unchanged in
   this prototype.
6. **Device tests:** physical Android phone with Garmin Connect Mobile + paired Forerunner 255:
   opt-in, pairing states, watch unreachable/reconnect, phone app killed, GCM updated/stopped,
   offline finish then reconnect, exactly one History row, no duplicate set after retry, battery
   impact, Garmin Connect activity/Health Connect double-counting decision.

## Known gaps to address before production

- **Stable per-set identity:** current completed sets are ordered within an exercise name. If a
  planned set is skipped and a later set logged, the importer compacts completed sets into the next
  available session rows, which preserves actual work but loses the planned slot index. Add
  OpenHybrid exercise/set IDs to `plan` and echo them in `progress`/`done`/corrections.
- **Outbox granularity:** session-level `done` retry is sufficient for offline finish, but per-set
  events/outbox with ack of individual IDs would support live phone progress and phone-side
  corrections; `openGym`'s published Garmin notes are a useful independent validation of the
  outbox/ack/idempotency pattern (no code copied).
- **Clock skew:** watch uses epoch seconds from `Time.now()`; production should reconcile phone/watch
  offsets if phone-driven rest timing is added. Current rest is watch-local after the plan's rest
  value; no phone rest control exists.
- **Heart rate API:** prototype uses documented `ActivityMonitor.getHeartRateHistory` (works in
  simulator, reported 80 bpm); physical sensor and comparison with `Activity.Info`/`Sensor` while
  activity recording is enabled remain hardware tests. Unavailable HR shows `HR --` and logging
  stays usable (code path; simulator always supplies sample so real unavailable state is hardware
  gate).
- **No Android runtime proof:** we evaluated/compiled nothing against Garmin's AAR; the tethered
  mock-phone route worked and is the supported local substitute until a physical phone+watch is
  available and the production bridge is approved.

## Reference links (official documentation evaluated)

- Connect IQ SDK download / device files / Android companion SDK: https://developer.garmin.com/connect-iq/sdk/
- Connect IQ Communications API (`registerForPhoneAppMessages`, `transmit`): https://developer.garmin.com/connect-iq/api-docs/Toybox/Communications.html
- Garmin Android companion SDK sample: https://github.com/garmin/connectiq-android-sdk
- Maven Central artifact: https://central.sonatype.com/artifact/com.garmin.connectiq/ciq-companion-app-sdk
- Connect IQ ActivityMonitor HR API: https://developer.garmin.com/connect-iq/api-docs/Toybox/ActivityMonitor.html
- Independent openGym Garmin notes (evaluation reference only; no code/assets copied): https://github.com/DuarteSantos8/openGym/blob/main/docs/GARMIN.md
