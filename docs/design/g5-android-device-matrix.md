# G5 — Physical Android verification matrix

**Status** NOT RUN — OWNER/DEVICE · **Build** `2908479` / versionCode 1534 · **Date** 6 December 2026

Use the signed APK from run
[47590658869](https://github.com/mjb96/openHybrid/actions/runs/47590658869/artifacts/15962757311)
(`openhybrid-release-apk`, retained 30 days). Record the device, Android build,
app `versionCode`, permission state and evidence for every row. Automated CI
cannot satisfy this matrix.

## Device under test

| Field | Value |
| --- | --- |
| Device / model | |
| Android version / API | |
| OEM build / battery mode | |
| App versionCode / versionName | |
| Install path (upgrade / fresh) | |
| Test date / tester | |

## Permission states

| ID | State | Expected |
| --- | --- | --- |
| P1 | Notifications allowed; Rest Timer channel allowed; exact alarms allowed | Native alert is scheduled exactly; Timer alerts says **On** |
| P2 | Notifications denied | No system alert; foreground timer unaffected; Timer alerts says blocked |
| P3 | App notifications allowed but Rest Timer channel blocked | No system alert; Timer alerts names the blocked channel |
| P4 | Exact alarms denied or revoked | Inexact fallback; Timer alerts says approximate; no crash |
| P5 | Permission restored while a rest is live | Returning to app re-arms the current rest; status updates |
| P6 | Notification permission and exact access revoked after a successful run | Next rest degrades safely; no stale alarm or notification |

## Delivery and transition matrix

| ID | Scenario | Steps | Expected | Evidence |
| --- | --- | --- | --- | --- |
| D1 | Foreground expiry | Start 60 s rest; keep app visible past zero | UX4 dock shows **Rest complete** at `0:00`; no system notification | |
| D2 | Background expiry | Start 60 s; press Home; wait past zero | Exactly one **Rest complete** notification; tap opens app | |
| D3 | Screen locked | Start 90 s; lock screen; wait | Same as D2; no training detail on lock screen | |
| D4 | Short consecutive rests | Start 30 s; expire; immediately start another 30 s; repeat 3–5 times while backgrounded | Each rest is independently identified; no duplicate; no stale notification; note any exact-alarm throttling | |
| D5 | Pause / resume | Pause, background, wait past original end; resume | No notification while paused; new end time after resume | |
| D6 | ±15 adjustments | Adjust both ways, background, wait | Alarm follows the adjusted remaining; old end time never fires | |
| D7 | Skip / finish / discard / reset | Run each while backgrounded | No later notification; pending alarm removed | |
| D8 | Rest timer off | Disable Rest timer, start a set | No native alarm; foreground behavior unchanged | |
| D9 | Process death / swipe recents | Start rest; swipe app away; wait | Alarm fires once; reopening restores or completes correctly | |
| D10 | Reboot during rest | Start 5 min rest; reboot; wait | Future rest re-arms after boot; expired reboot does not notify | |
| D11 | Force-stop | Force-stop app during rest | OS cancels alarm; document the limitation, no false success claim | |
| D12 | Doze / battery saver | Start 5 min rest; screen off; leave idle | Note delivery time; exact may be rate-limited; late >2 min is suppressed by design | |
| D13 | OEM battery restriction | Same on Samsung/Xiaomi/etc. if available | Record delay or suppression; no guarantee claimed | |
| D14 | Competing cancel/delivery | Trigger Skip as expiry is due; repeat | At most one notification; no resurrection after Skip | |
| D15 | Restored identity | Start rest, reload app while active, then background | Same rest identity continues; no duplicate notification | |

## Evidence to capture

- Notification timestamp versus intended `endsAt`; note exact or approximate.
- `adb shell dumpsys alarm` before/after transitions (one pending rest alarm only).
- `adb shell dumpsys notification` or notification screenshot for generic copy.
- Logcat around `RestAlertReceiver` for validation/dedupe; no crash or
  `SecurityException` escaping.
- Screen recording for D4/D9/D10 if practical.

## Acceptance boundary

Automated tests prove parsing, transition payloads, dedupe helpers, build/lint
and web regressions. They do **not** prove OEM battery behavior, real Doze,
lock-screen delivery or reboot scheduling. Those remain device evidence.
