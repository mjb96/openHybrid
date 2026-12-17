# Garmin milestone evidence index

All evidence here was produced on 17 December 2026 from the production branch
`opencode/garmin-wearable-milestone` after the hardening, button-model and
Studio watch refinement pass. It is development evidence, **not**
physical-device proof. The physical gate is tracked in
[`../HARDWARE_TESTING.md`](../HARDWARE_TESTING.md).

**Evidence honesty:** simulator HR 80, Garmin activity-saved state and injected
storage failures are synthetic/simulator fixtures, not real sensor, Garmin
Connect or device storage output. Browser `android-mock/*` captures use a
test-only bridge mock and are not proof of the Garmin Companion SDK runtime.
Button press/release journeys use constructed `WatchUi.KeyEvent` objects in
the simulator's `ButtonDemoApp`; physical button feel/wet-hand testing remains
an owner/device gate. No physical Pixel 8 Pro or Forerunner 255 Music evidence
exists yet.

## Simulator screenshots — `simulator/`

Produced by the Connect IQ simulator (`fr255m`, Connect IQ SDK 9.3.1) using the
demo-only manifest (`garmin/connectiq/monkey.demo.jungle`) and synthetic fixture
`OHDemoData`. The final scripted run produced **44 states**, all opened and
visually inspected as contact sheets. Issues found during inspection were fixed
and recaptured before final evidence (chord-clipped selection bars, menu hint
truncation, rest-ring/header collision, edit-target label, logged-list
truncation, note colour semantics, action/hint collisions).

| File | State |
|---|---|
| `01-welcome-setup.png` | First-run guide (watch works phone-optional) |
| `02-cached-workout-selection.png` | Rounded selection bar over cached plans/routine/Start unplanned |
| `03-ready.png` | Ready plan overview with aligned exercise/set rows |
| `04-active-barbell.png` | Active bench press: target, last, hero log values, one-press SELECT log |
| `05-weight-changed.png` | Weight adjusted with UP/DOWN (+HR) |
| `06-set-options.png` | Reordered Menu (common actions first, rounded bar, chord-safe width) |
| `07-edit-weight.png` | Edit weight with `EDIT SET 1/2`, step hint, `HOLD FAST`, `BACK CANCEL` |
| `08-weight-editing.png` | Adjusting weight value |
| `09-edit-reps.png` | Editing reps (`EDIT SET 2/2`) |
| `10-reps-changed.png` | Reps changed; reps hero with weight context |
| `11-edit-saved.png` | Active screen after saving edited set |
| `12-rest-timer.png` | Rest progress ring with LAST/NEXT rows and bright ring |
| `13-rest-adjusted.png` | Rest adjusted +15 s via UP |
| `14-rest-options.png` | Rest Menu (Rate set, Correct logged set, Undo, Failure, rest ±, …) |
| `15-rir-picker.png` | RIR 10-stop scale with baseline, Unrated vs RIR 0 distinct |
| `16-exercise-overview.png` | Exercise overview with aligned state values and position count |
| `17-active-unilateral-dumbbell.png` | Active Dumbbell Row per-side target (`24kg/side`, `24kg x 10`) |
| `18-active-bodyweight.png` | Active Pull-Up bodyweight target (`6 reps`, no invented weight) |
| `19-bodyweight-logged-rest.png` | Rest after bodyweight set: LAST `6 reps`, NEXT Pull-Up 2/2 |
| `20-paused.png` | Paused during rest (`Rest paused at 1:13`) |
| `21-restored-paused.png` | Paused workout restored after app+simulator restart |
| `22-review-summary.png` | Review summary with aligned exercise counts, OPEN status and hints |
| `23-pending-sync.png` | Finished, pending phone sync/ack with `HOLD UP MENU` |
| `24-restored-pending.png` | Pending-sync restored after restart |
| `25-synced-summary.png` | Synced completion summary |
| `26-error-recovery.png` | Malformed plan rejected with warning notice pill, UI intact |
| `27-watch-settings.png` | Read-only watch settings as aligned label/value rows |
| `28-logged-sets-list.png` | Logged sets list (`LOGGED 2/2`) focused on last logged set |
| `29-logged-set-edit.png` | Editing last logged set; correct exercise/set header |
| `30-set-type-picker.png` | Dedicated set-type picker |
| `31-substitute-picker.png` | Cached exercise substitute picker with position count |
| `32-add-picker.png` | Add-exercise picker |
| `33-discard-confirm.png` | Explicit discard confirmation (BACK keeps) |
| `34-storage-log-rejected.png` | Storage failure rejects logging with amber `Storage full - retry` pill |
| `35-storage-log-recovered.png` | Retry succeeds; rest/log committed and progress sent |
| `36-cache-refreshed-active.png` | Cache revision committed during rest without disturbing workout/timer |
| `37-undo-last-set.png` | Undo last set recovery with green confirmation pill |
| `38-skipped-set.png` | Skipped set/next exercise with mint `Set skipped` notice |
| `39-skipped-set-restored.png` | Restore skipped set with green confirmation pill |
| `40-storage-review.png` | Review before storage-failure finish |
| `41-storage-finish-rejected.png` | Finish save rejected by injected failure; still review/unfinished |
| `42-storage-finish-recovered.png` | Retry finish persists and sends chunked completion |
| `43-storage-ack-rejected.png` | Ack persistence rejected; stays pending with amber `Not synced - retry` |
| `44-storage-ack-recovered.png` | Retry ack persists; watch shows synced |

Demo log proof (same run): `OH|demo-chunk-builder|n=12|sets=120` confirms the
simulator-only max-result builder emits 12 legal chunks covering 120 sets.

### Before/after gallery — refinement baseline (`ux-before-refinement/` → `simulator/`)

`ux-before-refinement/` preserves 12 key states made from commit `b914e9d0`
(before this refinement pass) for direct comparison with the final 44-state
`simulator/` set. `ux-before/` separately preserves the 30 older
pre-hardening screenshots from `220e74f7`.

| State | Before (`ux-before-refinement/`) | After (`simulator/`) |
|---|---|---|
| Home plan selection | ![before home](ux-before-refinement/02-cached-workout-selection.png) | ![after home](simulator/02-cached-workout-selection.png) |
| Ready overview | ![before ready](ux-before-refinement/03-ready.png) | ![after ready](simulator/03-ready.png) |
| Active logging | ![before active](ux-before-refinement/04-active-barbell.png) | ![after active](simulator/04-active-barbell.png) |
| Menu | ![before menu](ux-before-refinement/06-set-options.png) | ![after menu](simulator/06-set-options.png) |
| Edit weight | ![before edit](ux-before-refinement/07-edit-weight.png) | ![after edit](simulator/07-edit-weight.png) |
| Rest timer | ![before rest](ux-before-refinement/12-rest-timer.png) | ![after rest](simulator/12-rest-timer.png) |
| RIR picker | ![before RIR](ux-before-refinement/15-rir-picker.png) | ![after RIR](simulator/15-rir-picker.png) |
| Exercise overview | ![before overview](ux-before-refinement/16-exercise-overview.png) | ![after overview](simulator/16-exercise-overview.png) |
| Review | ![before review](ux-before-refinement/21-review-summary.png) | ![after review](simulator/22-review-summary.png) |
| Watch settings | ![before settings](ux-before-refinement/26-watch-settings.png) | ![after settings](simulator/27-watch-settings.png) |
| Storage failure | ![before storage error](ux-before-refinement/31-storage-log-rejected.png) | ![after storage error](simulator/34-storage-log-rejected.png) |
| Pending sync error | ![before sync error](ux-before-refinement/40-storage-ack-rejected.png) | ![after sync error](simulator/43-storage-ack-rejected.png) |

Material changes visible in the comparisons: chord-safe rounded selection bars
instead of clipped rectangles; bright rest ring with header/footer safely
inside the ring; aligned label/value and exercise/count rows; last-set-focused
logged-list correction; `EDIT SET n/m` field progress and `+/-step HOLD FAST`
hints; note pills with semantic warning/ok/info colours; reordered context
menus; no truncated action/footer hints. New states also cover actual active
unilateral/bodyweight screens, rest after bodyweight, logged sets, and
skip/restore confirmation.

### Long-content stress captures — `simulator-stress/`

Produced by the simulator-only `manifest-stress-demo.xml` /
`monkey.stress-demo.jungle` fixture (`StressDemoApp` in `Demo.mc`, not in the
production watch app). It exercises long exercise/plan names, 325 kg × 25,
time (`2:00`), distance (`40kg 40m`), superset grouping, six-exercise plan
paging and edit fields:

`01-stress-welcome.png`, `02-stress-home.png`, `03-stress-ready.png`,
`04-stress-ready-page2.png`, `05-stress-long-name-active.png`,
`06-stress-heavy-active.png`, `07-stress-time-active.png`,
`08-stress-distance-active.png`, `09-stress-superset-active.png`,
`10-stress-rest-long-name.png`, `11-stress-edit-weight.png`.

Inspection confirmed long active names wrap to two lines at regular body
weight, 325 kg × 25 / 2:00 / 40 kg 40 m fit the hero band, `READY 1/2` /
`READY 2/2` paging shows all six exercises with `UP/DN PAGE`, `SUPERSET`
appears in the accent meta line for grouped exercises, and the rest ring
truncates the next long name gracefully without collision.

### Button journey — `buttons/`

Produced by `ButtonDemoApp` (`garmin/connectiq/manifest-button-demo.xml` /
`monkey.button-demo.jungle`, simulator-only). Unlike the demo flow that calls
behavior methods directly, this fixture constructs real `WatchUi.KeyEvent`
press/release events and drives the production `OHDelegate` key listeners,
including hold timers.

| File | Verification |
|---|---|
| `01-home-down.png` | Short DOWN selects next plan through `onKeyPressed`/`onKeyReleased` |
| `02-home-hold-menu.png` | Hold UP opens Menu without moving selection first |
| `03-active.png` | Plan started; ready baseline |
| `04-active-hold-menu.png` | Hold UP on Active opens Menu with weight unchanged (`60`) |
| `05-weight-changed.png` | Short DOWN decrements weight to `57.5 kg` |
| `06-rest-timer.png` | Log set → rest |
| `07-rest-warning.png` | Phone timer set to 9 s: amber ring/time warning legibility |
| `08-edit-hold.png` | Holding UP in Edit repeats/accelerates reps without opening Menu |
| `09-edit-saved.png` | SELECT saves edited reps |
| `10-logged-list.png` | Correct logged set → list focuses last set (`LOGGED 2/2`) |
| `11-logged-edit-draft.png` | Draft weight changed to 57.5 kg in Edit |
| `12-paused.png` | Paused state via Menu; resume path |
| `13-skipped-exercise.png` | Skip exercise → mint `Exercise skipped` notice |
| `14-restored-exercise.png` | Restore skipped sets → green `Skipped set restored` notice |
| `15-review.png` | Review screen |
| `16-review-back.png` | BACK on Review resumes logging (no discard) |
| `button-log.txt` | Delegate assertions: selections, menu/weight/rest preservation, hold-reps, logged focus/navigation, cancel-preserves-weight (`60`), skip/restore counts, review-back active, discard-cancel active, `light-handled=false/false` |

## Tethered phone round-trip — `tethered/`

Uses the protocol-v2 test harness (`garmin/harness/tethered_phone.py`) on the
Connect IQ simulator's tethered socket with synthetic-athlete OpenHybrid data.
It is a **test harness**, not Garmin Connect Mobile or the Android SDK. The
final run used the refined `monkey.phone-demo.jungle` build.

- `bundle.json` / `bundle-meta.json` — generated v2 config/cache/start bundle
  including cache/config keys (`cacheKey`, `ck`) and plan content hash `ph`.
- `phone-log.txt` — config/cache/start sent, hello/progress/doneChunk received,
  harness reassembled `DONE_REASSEMBLED wid=gw_tether_01 rev=8 chunks=1 sets=2`,
  ack + duplicate ack sent.
- `progress.json`, `done.json`, `received.json` — transmitted watch messages;
  progress includes `cur.n` current exercise name.
- `watch-stdout.log` — watch state transitions: cache commit, workout started,
  `rec|start`, two sets logged with `rec|lap`, rest/progress, review, finish,
  `rec|save|ok=yes`, `done-payload ... chunks=1`, `acked`, `ack-duplicate`.
- `import-summary.json` / `imported-state.json` — `verify-tethered-import.mjs`
  proof: historyBefore 12 → historyAfter 13 (one imported strength row),
  duplicate retry `ok`/`duplicate:true` with same receipt, stale done rejected
  `conflict-with-saved-session`, stale progress rejected `stale-completed`
  and live snapshot not reopened. Receipt fingerprint includes `ph`/`pv`.

Reproduce:

```sh
node garmin/harness/make-tethered-bundle.mjs docs/garmin/evidence/tethered
python3 garmin/harness/tethered_phone.py --bundle docs/garmin/evidence/tethered/bundle.json \
  --outdir docs/garmin/evidence/tethered --duplicate-ack &
# compile monkey.phone-demo.jungle, start simulator + `adb Connection > Start`,
# launch monkeydo, wait for done.json + duplicate ack, then:
node garmin/harness/verify-tethered-import.mjs docs/garmin/evidence/tethered/done.json \
  docs/garmin/evidence/tethered
```

## Failure-injection and regression proof (code/tests)

`tests/garmin_hardening.test.js` (11 tests) covers reconciled limits, max
chunked workout, reordered/duplicate/interrupted delivery across reload,
transfer bounds/sanitisation, cache/config reconciliation across reinstall/
backup/watch replacement/divergence, old-plan snapshot attribution, stable
added-set IDs, persistence-gated ack/rollback (done, final chunk, conflict,
actions), and the private `mkdtemp` temp-dir regression (CodeQL fix).

`tests/garmin_button_model.test.js` (5 tests) protects the button-model
document and implementation contract: all five buttons/states documented,
press/release + hold timers + menu debounce + no LIGHT interception, repeat
policy/ready paging/logged focus/review resume/targeted failure toggle,
chord-safe rounded UI/note tones/edit-target label, and simulator-only button
fixture isolation.

## Real-browser Settings captures — `browser/`

Produced by `scripts/garmin-watches-browser-check.mjs` in real Chromium against
the actual OpenHybrid app at 390 px Studio dark and 320 px Light, plus 320 px at
200% text. The browser/Android Settings code was unchanged in this watch-only
refinement pass; the check is rerun in verification to prove no regression.
Captures cover browser-unsupported clarity (390/320 Light+dark+200%),
Android-bridge mock choose-device, connect/config+ping, cached plans/Start,
live rest with current exercise name, done/ack, conflict and explicit separate
resolution.

## Not included (hardware blocker)

No real Pixel 8 Pro screen recording, Garmin Connect Mobile runtime log, live
sensor HR proof, physical watch ActivityRecording/FIT activity screenshot, real
device storage-pressure behavior, physical button feel/long-press timing, or
Scenarios A–F evidence exists yet. Do not infer those from simulator/browser-
mock artifacts.
