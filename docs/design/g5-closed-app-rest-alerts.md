# G5 — Closed-app rest alerts

**Status** MERGED — AUTOMATED VERIFIED · PHYSICAL DEVICE PENDING · **Merged** main `2908479` (PR [#476](https://github.com/mjb96/openHybrid/pull/476)) · **Base** `2c4ea0a` · **Date** 6 December 2026 (Sydney)
**Owner** OpenCode · **Reviewer** Codex and product owner · **Roadmap** §17.1 G5, §26.9  
**Scope** Android native rest-timer alerts only. No new training data, network surface,
analytics or background service.

## Objective

When a rest period is running and the openHybrid Android app is backgrounded or the
screen is locked, the athlete must receive exactly one notification when that rest
ends, and opening it must return to the live workout. While the app is visible, the
delivered UX4 rest dock remains the only rest surface and no system notification is
shown.

The web timer remains the source of truth for duration, pause, resume, ±15 seconds,
Skip, expiry and the `Rest complete` state. Android mirrors that state and schedules
one OS alarm. Native code never re-resolves a rest prescription.

## Current evidence and gap

- `js/timers.js` owns the rest state machine and persists an absolute end time in
  `hybrid_restTimer_v1`.
- Its expiry branch calls `HybridHealthBridge.notifyRestComplete()` only when
  `document.hidden` is true. That call sits inside the JavaScript interval.
- Android pauses WebView timers when the app is backgrounded (`onPause` →
  `pauseTimers`), so the interval cannot reliably reach expiry while the app is
  closed or the screen is off.
- `HybridHealthBridge` already owns the `rest_timer` high-importance channel and
  notification id `1001`; `NotifyBridge` already owns Android 13 notification
  permission and the `reminders` channel.
- `ReminderScheduler` already proves the OS-alarm pattern for planned training
  reminders: one pending intent, explicit cancellation, boot re-arm and delivery
  dedupe. G5 should reuse that pattern, not add a second scheduler architecture.
- There is no `SCHEDULE_EXACT_ALARM` permission or rest-alert receiver today.

## In scope

- One native snapshot for the active rest and one exact-alarm pending intent.
- Android 13+ `POST_NOTIFICATIONS` handling, plus Android 12+ exact-alarm access.
- Start, pause, resume, ±15, Skip, finish/discard/reset and cold-start restoration.
- One notification at expiry only when the app is not resumed; generic, lock-screen
  safe copy.
- Boot re-arm and stale/cancelled alarm rejection.
- JVM tests, JavaScript bridge tests, browser regressions, and a physical-device
  checklist.

## Out of scope

- Foreground timer layout, controls, colours, copy or UX4 clearance. No cockpit changes.
- Planned-day reminders (already delivered) or their channels/settings.
- WorkManager polling, a foreground service, a wakelock, a repeating alarm or any
  per-second native countdown.
- Pause/±15 actions from the notification. The athlete returns to the app.
- iOS/web background notifications, cloud push, accounts or analytics.
- New training data, metrics, schema, export/import fields or dependencies.

## Behaviour contract

| Event | Foreground / web | Native Android |
| --- | --- | --- |
| Rest starts | Existing UX4 dock starts; persist absolute end time | Replace any prior rest alarm; schedule one alarm from the JS end time; no notification yet |
| Rest paused | Dock shows **Paused**, clock held | Cancel the pending alarm; store `paused=true` and remaining seconds |
| Rest resumed | Countdown resumes from held remaining | Schedule a new alarm for `now + remaining` |
| ±15 seconds | Existing dock and progress update | Cancel old alarm; schedule from the new remaining/end time |
| Rest expires, app visible | Dock shows **Rest complete**, `0:00` | Receiver sees the app resumed, posts nothing, clears the native snapshot |
| Rest expires, app background/locked | JS may be suspended; native receiver owns delivery | Receiver validates the snapshot and posts exactly one notification on `rest_timer` |
| Notification tapped | App opens/reopens | MainActivity cancels the notification; JS rest state decides dock vs completed |
| Skip / dismiss | Existing foreground timer ends | Cancel alarm, clear snapshot and any rest notification |
| Finish / discard / reset / rest off | Existing lifecycle clears rest | Same native cancellation; no delayed notification |
| Cold start with live rest | Restore from `hybrid_restTimer_v1` | Re-sync native end time; if restore rejects the rest, cancel native |
| Reboot | JS restores on next open; native alarm was lost | Boot receiver re-arms only a still-future, unpaused rest; clears an expired snapshot |
| Process death / swipe from recents | JS restores on next open | Alarm survives and fires; snapshot validates it |
| Force-stop | No JS or native process | OS cancels all alarms; documented Android limitation, no workaround claimed |

## Native model and scheduling

### One snapshot, one alarm

Use a small `RestAlertScheduler` (Kotlin object) and `RestAlertReceiver`
(`BroadcastReceiver`) beside the existing reminder scheduler. Add one
`SharedPreferences` file `openhybrid_rest_alert`:

```
v: 1
id: <rest identity string>
endsAt: <epoch millis>
totalSec: <30..600>
remainingSec: <0..600>
paused: boolean
silent: boolean
```

`id` is an in-memory rest identity generated by the web timer when a rest starts.
It is not persisted in training state and is not a new workout/record field.

`RestAlertScheduler.sync(context, payloadJson)`:

1. Parse and validate the payload defensively. Reject unknown version, non-finite
   or out-of-range values, a total outside 30–600 seconds, or an end time outside
   1 second–10 minutes from now plus a small clock tolerance. A restored,
   resumed or adjusted rest may legitimately have fewer than 30 seconds left.
2. Cancel the previous pending intent and replace the stored snapshot atomically.
3. If paused, remaining ≤ 0 or end time is already past, clear the pending alarm
   and post nothing.
4. Otherwise schedule **one** `AlarmManager.RTC_WAKEUP` alarm with
   `setExactAndAllowWhileIdle` when `canScheduleExactAlarms()` is true. On older
   APIs use `setExactAndAllowWhileIdle` directly. If exact access is unavailable,
   use `setAndAllowWhileIdle` and record `approximate=true` for the Settings
   status; do not claim exact delivery.
5. Use one fixed request code (`4101`) and one immutable `PendingIntent` broadcast
   action (`com.mjb96.openhybrid.rest.FIRE`), so every update replaces the same
   alarm and duplicate alarms are structurally impossible.

`RestAlertScheduler.cancel(context)` cancels the pending intent, clears the
snapshot and removes the rest notification. Call it from Skip, finish, discard,
reset, turning the rest timer off, and a failed restore.

`RestAlertScheduler.rescheduleFromPrefs(context)` is the boot path: only a
future, unpaused snapshot is re-armed; an expired snapshot is cleared silently.
Extend the existing `BootReceiver` to call it after the reminder re-arm.

### Receiver and delivery dedupe

`RestAlertReceiver.onReceive`:

1. Read the snapshot. If absent, paused, already delivered, or the intent does not
   match the stored `id`/`endsAt`, return without notifying.
2. If the app is resumed, clear the snapshot and return. The UX4 dock is the
   owner while visible.
3. Apply a small early-delivery guard: if `endsAt` is more than 1.5 seconds in
   the future, re-arm once for the remaining time rather than notifying early.
   Suppress stale delivery once `now - endsAt` exceeds **120 seconds**; a late
   alarm must not interrupt a rest that ended substantially earlier.
4. Remove the snapshot before posting, then post one notification on the existing
   `rest_timer` channel/id `1001`. The notification id is stable, so a duplicate
   receiver invocation cannot notify twice or stack.
5. Notification content is generic and lock-screen safe:
   - Title: **Rest complete**
   - Body: **Time for your next set.**
   - Category: alarm/timer; tap opens `MainActivity` single-top.
   - No exercise name, workout title, load, PR or other training detail.
6. `MainActivity.onResume` cancels the rest notification; `onPause`/`onStop` marks
   the app not resumed. Use a process-level `AppVisibility` flag, not a new
   dependency or service.

## Web/native bridge

Extend the existing `HybridNotifyBridge` (no second bridge object) with a narrow
contract:

```
supportsRestAlerts()                 → Boolean
syncRestAlert(payloadJson)           → void
cancelRestAlert()                    → void
restAlertPermissionState()           → { notifications: String, exact: String, approximate: Boolean }
requestRestAlertPermissions()        → void  // notification permission and/or exact-alarm settings
```

`js/timers.js` remains authoritative:

- After `_persistRestTimer()` on start, pause, resume and adjust, call
  `syncRestAlert()` when the capability exists.
- On `_clearRestTimerPersistence()`/dismiss, call `cancelRestAlert()`.
- On `restoreRestTimer()` success, sync; on failure/expiry, cancel.
- At expiry, call the legacy `notifyRestComplete()` only when
  `supportsRestAlerts()` is false. When native scheduling exists, the receiver
  owns the background notification. This prevents the current direct call from
  duplicating a scheduled alert.
- No new persisted training field. The native snapshot is an implementation
  mirror, not an analytics or export source.

## Permissions and Settings

**Owner decision (approved 6 December 2026):** use the `SCHEDULE_EXACT_ALARM`
special access with an explicit Timer alerts status/action row and inexact
fallback. Do not use the Play-restricted `USE_EXACT_ALARM`.

- Add `<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />`.
- `POST_NOTIFICATIONS` already exists. On Android 13+, request it once when the
  athlete first starts a rest with the native bridge present. Record the attempt
  in native preferences, do not repeat the prompt after a denial, and keep the
  foreground timer fully usable; the Settings row remains the recovery path.
- Exact-alarm access cannot be granted by a normal runtime dialog. Add **one**
  status/action row to the existing Settings → Timer alerts page:
  - **Background rest alerts** — **On** when both permissions are available;
    **Needs notification permission** with **Allow**; **Approximate timing** with
    **Allow exact timing** (opens the system special-access screen).
  - This is a status row, not a new persisted toggle. The existing **Rest timer**
    switch remains the only on/off preference.
- If either permission is unavailable, the foreground timer, sound, haptics and
  dock remain fully functional. The app must state that closed-app delivery is
  approximate or unavailable rather than silently promising it.
- On returning from system settings, re-read permission state and re-arm the
  current rest if its end time is still ahead.

## Battery, security and privacy

- One `AlarmManager` alarm per active rest; no repeating alarm, polling,
  foreground service, wakelock, network request or background worker.
- The receiver does no more than read one validated snapshot and post/replace one
  notification. Boot work re-arms at most one future rest.
- Exact alarms are used only while a user-started rest is active. Every pause,
  skip, finish, discard, reset and stale snapshot cancels immediately.
- Notification text is generic; no workout or health detail appears on the lock
  screen. The notification opens the existing app origin; no new deep-link or
  bridge surface.
- The native snapshot contains only timer timing and an opaque rest id. It is
  excluded from exports and the training state mirror.

## Source owners and likely files

| Owner | Change |
| --- | --- |
| `js/timers.js` | Sync/cancel native rest alert on every existing transition; gate legacy notification |
| `js/notifications.js` | Permission/status plumbing if it owns the bridge helper; no reminder behaviour change |
| `js/settings/render.js` + registry | One Timer alerts status/action row; no new setting key |
| `android/.../NotifyBridge.kt` | Extend bridge with the rest-alert contract |
| `android/.../RestAlertPlan.kt` | Pure payload validation, bounded late/early policy |
| `android/.../RestAlertScheduler.kt` | Snapshot, alarm, cancel, boot re-arm |
| `android/.../AppVisibility.kt` | Process-local foreground state for duplicate suppression |
| `android/.../RestAlertReceiver.kt` | Validate, dedupe, foreground check, notification |
| `android/.../HybridHealthBridge.kt` | Share the existing `rest_timer` channel/id or move the poster without changing its identity |
| `android/.../MainActivity.kt` | App visibility flag; cancel notification on resume; permission result path |
| `android/.../AndroidManifest.xml` | Exact-alarm permission and receiver registration; extend boot receiver |
| Tests | JVM `RestAlertPlanTest`; JS `rest_alert_bridge`; rest-timer browser regression; [device matrix](g5-android-device-matrix.md) |

No schema migration, dependency, remote service or new app-storage key.

## Acceptance criteria

| Criterion | Given / when / then | Evidence |
| --- | --- | --- |
| AC1 — background delivery | Start a 60 s rest, background the app, lock the screen, wait past expiry. Exactly one **Rest complete** notification appears; tapping opens the live workout. | Physical Android; notification log and timestamp |
| AC2 — foreground preservation | Keep the app visible through expiry. UX4 shows `Rest complete` at `0:00`; no system notification is posted; pause/±15/Skip remain unchanged. | Browser check + physical Android |
| AC3 — state transitions | Pause, resume, ±15, Skip, finish, discard, reset and turning rest off produce no early/stale notification and leave no pending alarm. | JVM transition tests + device |
| AC4 — duplicate prevention | Repeating start/adjust, duplicate receiver delivery, or a second rest cannot stack notifications or leave two alarms. | JVM id/request-code tests + device |
| AC5 — restoration | Swipe the app away during rest; alarm still fires. Reboot during rest; a future rest re-arms. Reopen after expiry; no resurrection at `0:00`. | Physical device; boot test |
| AC6 — permission honesty | Notification denied, exact alarm denied, both granted, and revoked-after-grant each behave as documented; Timer alerts shows the real state. | Device matrix + Settings browser check |
| AC7 — battery/privacy | No foreground service, wakelock, polling or network; notification contains no training detail; only one pending alarm exists. | `adb shell dumpsys alarm`, notification inspection |

## Verification plan

1. JVM pure tests for snapshot parsing, range validation, paused/expired cancel,
   request-code identity, dedupe, boot filtering and notification text.
2. JS unit tests with a stub native bridge: every rest transition syncs/cancels
   exactly once; no native bridge keeps the existing foreground fallback; expired
   restore cancels native.
3. `rest-timer-browser-check`, `ux-active-workout-browser-check`, and the full
   `npm run preflight` must remain green. No DOM/layout change is expected.
4. Physical Android (owner; hardware gate):
   - API 31/32 and 33+; notification granted, denied and revoked.
   - Exact-alarm access granted, denied and revoked; Doze/battery saver.
   - 30 s, 90 s and 300 s rests; screen off, lock screen, Home, app switch.
   - Pause/resume, ±15, Skip, finish/discard/reset, second rest, notification tap.
   - Swipe from recents, reboot during rest, expired reboot, force-stop limitation.
   - Samsung/Xiaomi-style aggressive OEM battery management if available.
5. Record device model, Android build, app `versionCode`, exact timestamps and
   notification/alarm dumps in the implementation report. Do not claim device
   success from CI. Use the [physical device matrix](g5-android-device-matrix.md).

## Implementation evidence

- Squash-merged as `2908479` (PR #476) from approved head `d44900d`; the merged
  tree is identical to the approved head.
- `npm run verify`: PASS — 3,379 Node tests, typecheck, precache/workflow/theme
  guards and smoke. `npm run preflight`: PASS — all 67 real-browser checks.
- Android local `testDebugUnitTest lintDebug assembleDebug`: PASS; PR Android
  verification, Web static, all three browser shards, CodeQL and Cloudflare
  preview green.
- Post-merge run `47590658869` passed verify and built signed
  **versionCode 1534 / versionName 1.0.1534** with the same certificate SHA-256
  `170ad09e…8a7af0` as versionCode 1530. Both APK and AAB `assets/www` match
  the merged staged root byte-for-byte outside host-only `.nojekyll`/`.DS_Store`.
  Production `openhybrid.app` serves `sw.js` SHA-256
  `a33d79cd…b262956c` and matching `js/timers.js`, `js/notifications.js` and
  `js/settings/render.js`.
- **Physical Android verification is NOT RUN.** The owner deferred it until
  after merge using the signed APK; CI is not device evidence. Use the
  [physical device matrix](g5-android-device-matrix.md) and record the exact
  build before claiming release verification.

## Rollout and rollback

- Native scheduling is additive and capability-gated. If the bridge or permission
  is unavailable, the existing foreground timer and legacy hidden-notification
  path remain.
- Rollback is removing the capability call and native alarm registration; no
  stored training data or schema is involved.
- The owner approved the exact-alarm permission decision and explicitly deferred
  the physical-device matrix until after merge; that matrix remains the release
  gate.

## Owner decision approved

`SCHEDULE_EXACT_ALARM` and the single Timer alerts status row are approved, with
inexact fallback when the special access is denied. `USE_EXACT_ALARM` is not
used.
