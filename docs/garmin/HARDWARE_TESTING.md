# Hardware testing procedure — Pixel 8 Pro + Forerunner 255 Music

**Status: NOT RUN.** No physical Pixel 8 Pro or Forerunner 255 Music was
available in the implementation environment. Everything below is the owner/device
gate; automated and simulator evidence is in
[`evidence/README.md`](evidence/README.md). Do not mark this milestone as
device-verified until Scenarios A–F are executed and recorded.

Use **fictional/test workout data or low-stakes loads** for verification. Do not
send credentials, account passwords, or unredacted personal health data to an
agent or commit them to the repository.

## Package contents (built locally, outside git)

The hardware test package is produced locally from the reviewed commit:

- `OpenHybrid-0.0.0-main.1556-hardwaretest-debug.apk` — Android hardware-test
  debug build (`assembleDebug` with `OPENHYBRID_HARDWARE_TEST=1`,
  `VERSION_CODE=1556`, `VERSION_NAME=0.0.0-main.1556-hardwaretest`) with the
  bundled production web assets (public version 0.15.0), `HybridGarminBridge`,
  and official Garmin Connect IQ Companion App SDK 2.4.0. It uses the separate
  application id **`com.mjb96.openhybrid.hardwaretest`** (`.hardwaretest`
  suffix), so it installs **beside** a production OpenHybrid app and never
  shares or clears the production app's local data. Debug-signed for
  sideloading only; not a production release and not recorded as a distributed
  APK in `docs/RELEASES.md`.
- `OpenHybrid-0.15.0-fr255m.prg` — refined Connect IQ watch app built for
  `fr255m` with `monkey.jungle` and a developer key. This is the build with the
  button-model and round-display visual refinement (see SHA256SUMS and
  [`BUTTON_MODEL.md`](BUTTON_MODEL.md)). Local sideload/test build only; not
  uploaded to the Connect IQ Store.
- `SHA256SUMS.txt` — checksums of the two artifacts.
- A copy of this procedure and `NOTICE.md`.

Exact paths and checksums are reported in the handoff for the built commit.
These artifacts are intentionally **not committed** (large binaries / local
signing key).

## One-time prerequisites

1. **Phone:** Pixel 8 Pro with Android 8.0+ (API 26+), USB debugging enabled,
   `adb` available. Install **Garmin Connect Mobile** from Google Play, sign in,
   and pair the Forerunner 255 Music there. Open Garmin Connect once so its
   Connect IQ service is running. Keep Bluetooth on.
2. **Watch:** Forerunner 255 Music (`fr255m`), firmware updated via Garmin
   Connect; Bluetooth paired with the phone; battery above 50% or charging.
3. **Install the watch app:**
   - Connect the watch by USB. It mounts as `GARMIN`.
   - **Protect existing watch data first:** if an earlier OpenHybrid/OH
     Strength build is already installed, open it and make sure any pending
     workout has synced/acked to the phone and any active workout is finished or
     discarded deliberately. The watch app has no export feature; replacing
     the `.prg` can replace the app build, so do not overwrite it while it
     holds the only copy of a workout. Do **not** factory-reset the watch or
     wipe GARMIN storage.
   - Copy `OpenHybrid-0.15.0-fr255m.prg` to `GARMIN/APPS/OpenHybridV2.prg`.
   - Eject/unmount safely. On the watch open the app list and launch **OH
     Strength** once. It should show the welcome/guide screen with no crash.
   - (Alternative for developers: `monkeydo OpenHybridV2.prg fr255m` over the
     tethered connection, or an approved Connect IQ developer build.)
4. **Install the Android hardware-test app safely (protects existing data):**
   ```sh
   # Optional extra safety: export a backup from your production OpenHybrid app first.
   adb install -r OpenHybrid-0.0.0-main.1556-hardwaretest-debug.apk
   ```
   This installs/updates `com.mjb96.openhybrid.hardwaretest` beside production
   `com.mjb96.openhybrid`. **Never** run `adb uninstall com.mjb96.openhybrid`,
   `adb shell pm clear com.mjb96.openhybrid`, or clear production OpenHybrid
   storage during testing. The hardware-test app has its own local data; open
   **openHybrid** (the new test install) and complete onboarding (including
   explicit **Sex** selection) or import a test OpenHybrid export. Do not import
   real personal health data into the test app unless you have a current backup
   and accept that it is a debug-signed test build.
5. **Enable Garmin sync in OpenHybrid:**
   - Open **Settings → Notifications & integrations → Watches**.
   - Turn on **Garmin watch sync**. Grant/acknowledge Garmin Connect prompts if
     Android/Garmin Connect shows them.
   - Tap **Connect**; choose **Forerunner 255 Music**; confirm the status card
     shows the watch connected and the OpenHybrid watch app installed (it may
     take a few seconds for app-installation status to resolve).
   - Tap **Resend plans** if needed. Confirm the cached plan list contains
     today's/planned sessions, and the watch home screen shows cached plans.
6. **Prepare test data:** create or use a scheduled OpenHybrid strength session
   with a few exercises/sets (e.g. Bench Press 2×8, a dumbbell row 2×10, a
   bodyweight set such as Pull-Up 2×6). For Scenario E, prepare a second
   identical scheduled session on another day or accept that Scenario E uses the
   same day.

## Physical button map (Forerunner 255 Music)

Full research, rationale and state-by-state matrix: [`BUTTON_MODEL.md`](BUTTON_MODEL.md).

| Control | Primary screens (Welcome/Home/Ready/Active/Rest/Paused/Review/Finished) | Edit / list overlays (Edit, RIR, Set Type, Menu, Logged, Picker, Overview, Settings) |
|---|---|---|
| **UP (middle-left)** | Short: move/increase/page previous (Active weight +step; Rest +15 s; Ready previous page). **Hold (~0.5 s): open Menu without changing the value/selection first.** | Short: move up / increase value. **Hold: repeat up**, accelerating ×2/×4 in numeric Edit fields (no nested menu). |
| **DOWN (bottom-left)** | Short: move/decrease/page next (Active weight −step; Rest −15 s). Short DOWN moves list selection and repeats while held on Home/Ready. | Short: move down / decrease value. **Hold: repeat down**, accelerating ×2/×4 in numeric Edit. |
| **SELECT / START · STOP (top-right)** | Confirm/primary action: start plan, log set (one press), skip rest, resume, finish from Review, retry sync, home/new workout; start watch app from app list. | Confirm/choose; in Edit: next field, save on last field; in dialogs: explicit discard. |
| **BACK / LAP (bottom-right)** | Close overlay/cancel; on Active/Rest/Paused/Finished-pending opens Menu; on Review with pending sets resumes logging; on Ready returns to plans; on synced Finished returns Home. Never logs a set or discards by itself. In root Home/Welcome exits to watch face (state saved). | Close/cancel: Edit/RIR/Set Type/Picker/Overview cancel; Menu/Logged/Settings close; Discard confirmation BACK = Keep workout. |
| **LIGHT (top-left)** | **Never intercepted by the app** — press toggles backlight, hold opens system controls menu. | Same (system-owned). |

Long-press timing notes: hold-UP Menu opens after ~520 ms and the app debounces
the menu toggle by 450 ms; edit hold-repeat begins after ~460 ms (120 ms ticks,
×2 after 5 repeats, ×4 after 8). On Rest/Active a held DOWN is a single step so
rest time/load cannot run away. Exact button labels are printed on the FR255M;
if a hold/repeat/BACK action behaves differently on hardware, record the step,
measured timing and screenshot rather than working around it silently.

## Scenario A — Fresh link, cached plan selection, fully offline start

**Purpose:** prove phone-optional cached plan selection and offline start.

**Steps**
1. Complete pairing/prerequisites above. On the phone Watches page confirm
   **Watch connected**, **OH Strength installed**, and cached plans listed.
2. Put the phone in airplane mode (or walk out of Bluetooth range with the
   phone left behind). Confirm the watch shows `OFFLINE` (or stops showing
   `LINKED`) on the OH Strength home screen.
3. Open OH Strength on the watch. Use UP/DOWN to select a cached plan and
   SELECT to open Ready. Confirm title, exercise count, set count, estimated
   time and exercise names; for a plan with more than three exercises confirm
   `READY n/pages` pages with UP/DOWN; for a stale plan confirm the clear
   stale warning. On Home/Ready hold UP (~0.5 s) and confirm Menu opens without
   moving the plan selection/page first. Tap LIGHT and hold LIGHT to confirm
   backlight/controls still work (the app must not intercept LIGHT).
4. Start the workout (SELECT on Ready). Confirm the active screen appears with
   exercise 1, set 1 target, last performance if available, and `HR --` until a
   fresh sensor reading exists (never a fake value).
5. Press BACK to check the plan list/options still work; press SELECT to log
   one low-stakes set with the phone still offline.

**Pass criteria**
- Watch opens plans and starts a plan with phone offline/airplane mode.
- No crash, no blocking spinner, no invented HR/calories/PR/Garmin activity
  data.
- Logging works offline; rest starts; watch notes/saves state.
- Restarting the watch app briefly (not required here) still shows the logged
  set; this is exercised in Scenario D.

**Evidence to capture:** watch photo/screenshot of offline home, Ready, active
screen, logged set + rest; phone Settings screenshot showing connected/cached
plans before airplane mode.

---

## Scenario B — Full offline strength session, RIR/rest/navigation, Garmin activity

**Purpose:** validate the complete logging experience and optional Garmin
activity/HR on real hardware.

**Steps**
1. With watch connected and **Record Garmin activity** enabled in OpenHybrid
   Settings → Watches → Watch behaviour, start a cached plan on the watch while
   phone is offline.
2. Log set 1 with SELECT. While resting verify:
   - countdown matches wall-clock and survives screen-off/wake;
   - vibration at end and short warning ~10 s before end (if enabled);
   - UP/DOWN changes rest by ±15 s;
   - BACK from rest opens options; choose Rate last set (RIR) and save a rating
     including **RIR 0** on one set and leave another **Unrated**; confirm they
     display as different values/states.
3. During rest press SELECT to skip rest, then test:
   - hold UP on Active: confirm Menu opens and the current weight is unchanged;
     short UP/DOWN changes weight by one step (2.5 kg / 5 lb); hold DOWN on
     Active is one step only;
   - options → Edit weight / Edit reps (or duration/distance for a
     time/distance exercise): in Edit hold UP/DOWN and confirm acceleration,
     BACK cancels leaving the saved set unchanged, SELECT on the last field
     saves;
   - log a set → rest: hold UP and confirm Menu opens without changing the
     rest deadline; short UP/DOWN adjusts rest by ±15 s; phone timer set to
     ≤10 s shows amber ring/time warning;
   - options → Exercise overview → jump to another exercise; NEXT/PREVIOUS
     exercise via menu;
   - options → Set type (Normal/Warm-up/Drop set/Failure) on a set; add a set;
     skip a set/exercise (confirm `Set skipped` / `Exercise skipped` notice);
     restore skipped set (confirm green notice); add an exercise from cached
     exercises; substitute an exercise;
   - options → Mark set failure toggle on the last logged max-effort set;
   - options → Correct logged set: confirm list focuses the last logged set
     with set number, exercise, weight × reps; UP/DOWN moves; SELECT opens
     Edit with the correct exercise/set header; BACK cancels without changing
     the saved value;
   - bodyweight exercise shows no invented weight; a per-side/each basis label
     appears where applicable.
4. For the final exercise, finish through **Finish & review → SELECT Finish &
   save**. On the completion screen confirm saved status and whether Garmin
   activity was saved. Then re-enable the phone, reconnect in OpenHybrid
   Settings → Watches, and confirm the workout imports.

**Pass criteria**
- All set modifications, RIR values, types and skipped/added work appear in
  OpenHybrid History/recap with correct exercise names and values (kg/lb as per
  settings).
- Rest timing is accurate after screen off/wake; adjust/extend/skip behave as
  labelled; no second phone timer runs; amber ≤10 s warning is legible.
- Hold-UP Menu never changes weight/rest/selection; edit hold-repeat works;
  BACK on Edit/Discard keeps saved work; correction list focuses last set.
- Garmin Connect shows one Strength Training activity matching the session
  duration/laps when recording is on (exact Garmin Connect summary layout may
  vary); with recording off, no OpenHybrid-created activity appears. Watch
  reports `Garmin activity saved` only when actually saved.
- HR shows plausible live sensor values when fresh; if unavailable it shows
  `HR --` and never blocks logging.
- No log corruption or false PR.

**Evidence to capture:** photos/screenshots of active set, RIR picker (RIR 0 vs
Unrated), rest, overview, finish review, completion synced; Garmin Connect
activity screenshot; OpenHybrid History/Settings after import.

---

## Scenario C — Disconnect, interrupted transfer, reconnect, exactly-once import

**Purpose:** prove offline durability, pending `done` retention, retry and
duplicate-acceptance behaviour.

**Steps**
1. Start a workout on the watch, log 1–2 sets with phone nearby, then turn the
   phone off or disable Bluetooth / force-stop Garmin Connect Mobile.
2. Log remaining sets and finish/save the workout on the watch while the phone
   is unavailable. Confirm completion shows **PENDING SYNC** and a saved-on-watch
   message, not synced.
3. Reopen the watch app and verify PENDING SYNC persists. If practical, select
   **Retry sync** once while still disconnected; confirm nothing is lost.
4. Reconnect the phone/Garmin Connect and open OpenHybrid Settings → Watches.
   Let the service connect and send the pending ack. Watch should move to
   **SYNCED**.
5. Retry the completion path once more (or tap Retry sync if still offered)
   and exercise a second delivery/reconnect if reproducible. Confirm OpenHybrid
   History has exactly **one** entry for the workout.
6. Check the Settings page: Last sync timestamp updated, Pending transfers back
   to None/0 after ack, cached plans still available.

**Pass criteria**
- The completed workout survives phone disconnect, Garmin Connect stop, and
  watch app reopen.
- Exactly one History row is created across reconnects/duplicate retries;
  duplicate acks do not duplicate History.
- Watch shows synced only after phone ack; phone does not ack while offline.
- No lost sets or silent overwrite.

**Evidence to capture:** watch PENDING SYNC and SYNCED screens; OpenHybrid
Watches page before/after reconnect; History list showing exactly one workout.

---

## Scenario D — Restart both devices mid-workout

**Purpose:** validate persisted active/rest/pending state and restart honesty.

**Steps**
1. Start a workout; log two sets, let rest start, then force-stop the OH Strength
   app on the watch (or power-cycle the watch) during rest. Reopen OH Strength.
   Confirm the workout resumes with the same set positions/logged counts and
   the rest countdown reflects real elapsed wall time (or is paused/ready as
   appropriate), not a reset timer. Record exactly what happens to FIT recording.
2. Log another set; while the phone is unavailable finish/save so the watch is
   PENDING SYNC. Force-stop OpenHybrid on the Pixel (or reboot the phone).
3. Reopen OpenHybrid and Garmin Connect Mobile. Confirm the phone still has its
   cached plans/outbox/receipts (no data reset), reconnects, receives the pending
   done once, creates one History entry, and sends ack.
4. Repeat a brief force-stop during an **active** (not rest) watch workout and
   confirm logged sets/cursor persist.

**Pass criteria**
- Active/paused/finished-pending state persists across watch app restart and
  phone restart.
- Rest deadline is not restarted from zero on watch app reopen; note any
  firmware limitation precisely.
- Pending done remains on watch until ack after phone restart; one History row
  after reconnect.
- Document the FIT activity behaviour across a mid-workout app kill: the known
  implementation caveat is that the old session cannot be reattached, so a new
  recording segment starts and only one activity is saved at finish. Verify
  whether Garmin Connect shows the saved activity/segment and record it clearly.

**Evidence to capture:** before/after watch screens (active/rest/pending),
phone History, Garmin Connect activity list after restart, exact timing notes.

---

## Scenario E — Phone/watch conflict preserved and resolved explicitly

**Purpose:** verify no automatic data loss when both devices recorded different
work for the same planned session.

**Steps**
1. Prepare a planned strength session on the phone (e.g. today's scheduled day).
2. Start that cached plan on the watch while the phone is disconnected; log a
   clearly different result (different weights/reps at least one set) and finish
   on the watch (PENDING SYNC).
3. While the watch is still unacknowledged, open OpenHybrid on the phone and
   log/finish **different** work for the same session (or let an existing
   completed session be the phone copy). Do not discard either copy.
4. Reconnect and let the watch deliver `done`. Open Settings → Watches.
5. Confirm a **Sync conflicts — action needed** card appears with the watch copy
   summary. Confirm the existing phone session remains intact in History/recap.
6. Tap **Import as separate**. Confirm:
   - the conflict card disappears;
   - the watch receives ack and shows **SYNCED**;
   - History now contains the original phone session unchanged plus a distinct
     separate watch entry with the watch values/date/title;
   - tapping retry/duplicate delivery does not create a third entry.

**Pass criteria**
- Watch done never silently overwrites the existing phone session.
- Both copies remain accessible; explicit Import as separate creates one new
  History entry and leaves the original untouched.
- Watch stays pending until explicit resolution produces ack.
- No automatic discard occurs in any path.

**Evidence to capture:** watch PENDING SYNC; phone conflict card; History before
resolution; History after resolution showing both; watch SYNCED.

---

## Scenario F — Unplanned/routine, duplicate delivery, HR/activity settings, discard

**Purpose:** cover remaining watch-first flows and honest optional settings.

**Steps**
1. On the watch with phone offline, start **Start unplanned** (home list last
   row) or a cached routine. Add/choose exercises from cached recent/favourite
   exercises; log at least one weighted and one bodyweight/time/distance set if
   available. Finish and save while offline.
2. Reconnect; confirm a one-off History session is created (not overwriting a
   programme week), dated to when the workout started on the watch, with the
   unplanned/routine title and actual values. Deliver/retry a duplicate
   completion if possible; confirm still one entry.
3. Toggle **Record Garmin activity** off in OpenHybrid Settings → Watches,
   resend config/sync, and start/finish a short watch workout. Confirm no
   OpenHybrid-created Garmin activity appears and the watch completion does not
   claim one. Toggle it back on, repeat a short test, and confirm settings take
   effect after config delivery.
4. Toggle **Show heart rate** off; confirm watch active/rest screens omit HR
   (or show no live HR) while logging still works. Toggle rest vibration/warning
   and confirm behaviour changes after config update.
5. Start a workout on watch, log one set, open options → Discard workout. Confirm
   confirmation screen appears; press BACK and verify workout is kept. Then
   choose Discard → SELECT Discard and confirm the workout is removed, nothing
   is saved/acked, and no History entry appears. Restart watch app to confirm
   discarded workout does not reappear.
6. From the phone Watches page, test **Start on watch** for a cached plan, and
   during a watch rest test **−15s / +15s / Skip rest**; confirm the watch timer
   changes accordingly, the live card shows the current exercise name, and the
   phone never runs an independent countdown.
7. **Plan preview and button slice:** choose a cached plan with more than three
   exercises and confirm READY pages (`UP/DN PAGE`), then verify hold-UP Menu
   on Home/Ready; on Review with pending sets confirm BACK resumes logging;
   on Discard confirm BACK keeps the workout; verify LIGHT still controls
   backlight/system controls.
8. **Cache/reinstall reconciliation (recommended, protects real data):** start a
   cached watch workout and log one set. On the phone, force-stop or clear
   **only** the hardware-test package (`adb shell pm clear
   com.mjb96.openhybrid.hardwaretest` — never `com.mjb96.openhybrid`), reopen
   the test app and reconnect/sync. The phone must bump cache/config revisions
   and resend plans without altering the active watch workout or its timer.
9. **Undo/restore and completion recovery:** after logging a set, open options
   and confirm **Undo last set** removes that set and returns to the active
   screen; skip a set and confirm **Restore skipped set** restores it. Confirm
   the watch never shows `SYNCED` before the phone's persisted ack; if the
   phone is killed while a completion is pending, reopen it and verify exactly
   one History entry is created.

**Pass criteria**
- Routine/unplanned imports once as a dated one-off History session.
- Duplicate delivery remains idempotent.
- Activity/HR toggles are reflected after config delivery; failures never block
  logging; recording off creates no OpenHybrid activity.
- Discard confirmation protects against accidental loss; cancelled discard keeps
  sets; confirmed discard leaves no history.
- Phone start/timer controls reach the watch and watch-owned countdown remains
  authoritative; live rest card shows the current exercise.
- Clearing/reinstalling only the hardware-test Android app resends cache/config
  safely without disturbing an active watch workout; production OpenHybrid data
  is untouched.
- Undo/restore works; sync status is truthful through phone kill/retry;
  READY paging, hold-UP Menu, Review BACK resume, Discard BACK keep and LIGHT
  behavior match [`BUTTON_MODEL.md`](BUTTON_MODEL.md).

**Evidence to capture:** unplanned picker/active/completion screens; History
entry; Watches preferences; watch HR on/off; discard confirm/cancel/discard;
Garmin Connect activity list; phone live rest controls and watch timer.

## Result record (owner fills in)

| Scenario | Date | Device/build | Result (PASS/FAIL/BLOCKED) | Evidence files | Notes |
|---|---|---|---|---|---|
| A — Fresh link/offline cached plan | | | | | |
| B — Full session/RIR/rest/activity/HR | | | | | |
| C — Disconnect/interrupted/exactly-once | | | | | |
| D — Restart watch/phone mid-workout | | | | | |
| E — Conflict preserve/separate resolve | | | | | |
| F — Unplanned/routine/duplicates/settings/discard | | | | | |

## Known hardware test cautions

- Garmin Connect Mobile must be installed and signed in; the official SDK's
  wireless connection goes through it. If the system dialog offers to install or
  update Garmin Connect, follow it and retry Connect.
- Sideloaded `.prg` is only for test distribution; production/store distribution
  needs a signed Connect IQ build under owner authorisation.
- Do not reset Android `versionCode` or create release tags from this local
  package. Report any failure with exact timestamp, scenario step, watch
  screen/log, phone Settings screenshot and whether Garmin Connect was running.
- Button timing is approximate in the simulator; record real hold-to-menu and
  edit hold-repeat latency/feel on hardware. Report any menu opening after a
  value changed, or any LIGHT interception, immediately.
- Existing OpenHybrid data protection: keep production `com.mjb96.openhybrid`
  installed; only install/clear/update `com.mjb96.openhybrid.hardwaretest`.
  Before replacing the watch `.prg`, sync/ack any pending watch workout. Never
  factory-reset the watch, wipe GARMIN storage or clear production app data to
  make a test pass.
