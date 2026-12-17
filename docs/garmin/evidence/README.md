# Garmin milestone evidence index

All evidence here was produced on 17 December 2026 from the production branch
`opencode/garmin-wearable-milestone` after the hardening and Studio UX pass. It
is development evidence, **not** physical-device proof. The physical gate is
tracked in [`../HARDWARE_TESTING.md`](../HARDWARE_TESTING.md).

**Evidence honesty:** simulator HR 80, Garmin activity-saved state and injected
storage failures are synthetic/simulator fixtures, not real sensor, Garmin
Connect or device storage output. Browser `android-mock/*` captures use a
test-only bridge mock and are not proof of the Garmin Companion SDK runtime.
No physical Pixel 8 Pro or Forerunner 255 Music evidence exists yet.

## Simulator screenshots — `simulator/`

Produced by the Connect IQ simulator (`fr255m`, Connect IQ SDK 9.3.1) using the
demo-only manifest (`garmin/connectiq/monkey.demo.jungle`) and synthetic fixture
`OHDemoData`. The final scripted run produced **41 states**, all opened and
visually inspected as contact sheets. Issues found during inspection (label
clipping, long exercise names, unit/kind wrapping, rest next-set labels, note
grammar, pluralisation) were fixed and recaptured before final evidence.

| File | State |
|---|---|
| `01-welcome-setup.png` | First-run guide (watch works phone-optional) |
| `02-cached-workout-selection.png` | Studio selection bar over cached plans/routine/Start unplanned |
| `03-ready.png` | Ready summary for cached Upper A plan |
| `04-active-barbell.png` | Active bench press, hero target/log values, one-press SELECT log |
| `05-weight-changed.png` | Active weight adjusted with UP/DOWN (+HR) |
| `06-set-options.png` | Options menu over active set |
| `07-edit-weight.png` | Edit weight field |
| `08-weight-editing.png` | Adjusting weight value |
| `09-edit-reps.png` | Moving to reps field |
| `10-reps-changed.png` | Editing reps |
| `11-edit-saved.png` | Active screen after saving edited set |
| `12-rest-timer.png` | Rest progress ring with last set, next set, HR and controls |
| `13-rest-adjusted.png` | Rest adjusted +15 s via UP/DOWN |
| `14-rest-options.png` | Scrolling rest options (Rate set RIR, ±15 s, Undo last set, Correct logged set) |
| `15-rir-picker.png` | RIR 10-stop dots, Unrated vs RIR 0 distinct |
| `16-exercise-overview.png` | Exercise overview/jump list with selection bar |
| `17-active-unilateral-dumbbell.png` | Per-side dumbbell loading |
| `18-active-bodyweight.png` | Bodyweight Pull-Up (no invented weight) |
| `19-paused.png` | Paused workout saved on watch |
| `20-restored-paused.png` | Paused workout restored after app+simulator restart |
| `21-review-summary.png` | Finish review summary (open sets shown) |
| `22-pending-sync.png` | Finished, pending phone sync/ack (`Not synced - retry`) |
| `23-restored-pending.png` | Pending-sync restored after restart |
| `24-synced-summary.png` | Synced completion summary |
| `25-error-recovery.png` | Malformed plan rejected with visible note, UI intact |
| `26-watch-settings.png` | Read-only watch settings/sync info screen |
| `27-set-type-picker.png` | Dedicated set-type picker |
| `28-substitute-picker.png` | Cached exercise substitute picker |
| `29-add-picker.png` | Add-exercise picker |
| `30-discard-confirm.png` | Explicit discard confirmation (BACK keeps) |
| `31-storage-log-rejected.png` | Storage failure injection rejects logging with `Storage full - retry`; set not committed |
| `32-storage-log-recovered.png` | Retry succeeds; rest/log committed and progress sent |
| `33-cache-refreshed-active.png` | New cache revision committed during active rest without disturbing the active workout/timer |
| `34-undo-last-set.png` | Undo last set recovery |
| `35-skipped-set.png` | Skipped-set / next-active state |
| `36-skipped-set-restored.png` | Restore skipped set confirmation |
| `37-storage-review.png` | Review screen before storage-failure finish |
| `38-storage-finish-rejected.png` | Finish save rejected by injected storage failure; still review/unfinished |
| `39-storage-finish-recovered.png` | Retry finish persists and sends chunked completion |
| `40-storage-ack-rejected.png` | Ack persistence rejected; watch stays pending/not falsely synced |
| `41-storage-ack-recovered.png` | Retry ack persists; watch shows synced |

Additional demo log proof (same run): `OH|demo-chunk-builder|n=12|sets=120`
confirms the simulation-only max-result builder emits 12 legal chunks covering
120 sets.

### Before/after gallery — `ux-before/` → `simulator/`

`ux-before/` preserves the 30 pre-hardening/UX screenshot states verbatim from
commit `220e74f7`; `simulator/` holds the redesigned 41-state set. Key
side-by-side comparisons:

| State | Before (`ux-before/`) | After (`simulator/`) |
|---|---|---|
| Ready summary | ![before ready](ux-before/03-ready.png) | ![after ready](simulator/03-ready.png) |
| Active logging | ![before active](ux-before/04-active-barbell.png) | ![after active](simulator/04-active-barbell.png) |
| Rest timer | ![before rest](ux-before/12-rest-timer.png) | ![after rest](simulator/12-rest-timer.png) |
| RIR picker | ![before RIR](ux-before/14-rir-picker.png) | ![after RIR](simulator/15-rir-picker.png) |
| Review & finish | ![before review](ux-before/20-review-summary.png) | ![after review](simulator/21-review-summary.png) |
| Discard confirm | ![before discard](ux-before/29-discard-confirm.png) | ![after discard](simulator/30-discard-confirm.png) |

The redesigned set also adds states that did not exist before the pass: read-only
watch settings (`26`), dedicated set-type picker (`27`), storage failure
rejection/recovery (`31`, `32`, `38`–`41`), cache refresh during active rest
(`33`), and undo/restore (`34`–`36`).

### Long-content stress captures — `simulator-stress/`

Produced by the simulator-only `manifest-stress-demo.xml` /
`monkey.stress-demo.jungle` fixture (`StressDemoApp` in `Demo.mc`, not in the
production watch app). It exercises long exercise/plan names, 325 kg × 25,
time (`2:00`), distance (`40kg 40m`), bodyweight and edit fields:

`01-stress-welcome.png`, `02-stress-home.png`, `03-stress-ready.png`,
`04-stress-long-name-active.png`, `05-stress-heavy-active.png`,
`06-stress-time-active.png`, `07-stress-distance-active.png`,
`08-stress-rest-long-name.png`, `09-stress-edit-weight.png`.

Inspection confirmed long names wrap to two lines at the regular body weight,
large values fit the hero band, and controls remain legible without clipping.

Reproduce (local macOS simulator tooling used for this branch): compile
`monkey.demo.jungle` (or `monkey.stress-demo.jungle`) to a `.prg`, launch the
simulator + `monkeydo`, and capture each scripted `OH|demo-*` / `OH|stress-*`
log boundary. The demo flow is in `garmin/connectiq/source/Demo.mc`; the
production manifest entry remains `OpenHybridApp` and excludes all demo/stress
classes.

## Tethered phone round-trip — `tethered/`

Uses the protocol-v2 test harness (`garmin/harness/tethered_phone.py`) on the
Connect IQ simulator's tethered socket with synthetic-athlete OpenHybrid data.
It is a **test harness**, not Garmin Connect Mobile or the Android SDK.

- `bundle.json` / `bundle-meta.json` — generated v2 config/cache/start bundle
  including cache/config keys (`cacheKey`, `ck`) and plan content hash `ph`.
- `phone-log.txt` — config/cache/start sent, hello/progress/doneChunk received,
  harness reassembled `DONE_REASSEMBLED wid=gw_tether_01 rev=8 chunks=1 sets=2`,
  ack + duplicate ack sent.
- `progress.json`, `done.json`, `received.json` — transmitted watch messages;
  progress includes `cur.n` current exercise name.
- `watch-stdout.log` — watch app state transitions: cache commit, workout
  started, `rec|start`, two sets logged with `rec|lap`, rest/progress, review,
  finish, `rec|save|ok=yes`, `done-payload ... chunks=1`, `acked`,
  `ack-duplicate`.
- `import-summary.json` / `imported-state.json` — result of
  `garmin/harness/verify-tethered-import.mjs`: historyBefore 12 → historyAfter
  13 (exactly one imported strength row), duplicate retry `ok`/`duplicate:true`
  with same receipt/history id, stale lower-revision done rejected as
  `conflict-with-saved-session`, stale progress rejected `stale-completed` and
  live snapshot not reopened. Receipt fingerprint includes `ph`/`pv`.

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

`tests/garmin_hardening.test.js` (11 tests, run by `npm run verify`) covers:

1. Reconciled JS/Monkey C plan/result limits.
2. Maximum completed workout validates and chunks within wire bounds; duplicate
   or reordered inputs fail closed where invalid.
3. Chunked maximum workout survives reordered/duplicate/interrupted delivery
   across state reload and imports once.
4. `doneTransfers` storage bounds and import sanitisation stay durable/bounded.
5. Cache/config reconciliation across phone reinstall, backup restore, watch
   replacement and diverged counters.
6. Workouts started from an older cached plan are attributed to that snapshot,
   never a newer revision.
7. Added sets map by stable ID even when earlier planned sets were skipped.
8. Service never acknowledges when persistence fails, is suspended or
   unconfirmed; retry stays exactly-once.
9. Chunked completion with final-chunk persistence failure rolls back and
   retries exactly once.
10. Conflict resolution and watch actions do not send acks/commands when
    persistence fails.
11. Tethered bundle helper uses a private `mkdtemp` directory, never a
    predictable temp path (CodeQL insecure temporary-file regression).

## Real-browser Settings captures — `browser/`

Produced by `scripts/garmin-watches-browser-check.mjs` in real Chromium against
the actual OpenHybrid app at 390 px Studio dark and 320 px Light, plus 320 px at
200% text. Each directory contains full/settings screenshots; refreshed after
the current-exercise live card and friendlier watch status copy changes. The
check asserts all controls/labels fit without horizontal overflow, no page or
console errors, real localStorage `appState.garmin` receipts/cache/conflict
state, the live rest card shows the current exercise name, and the actual sync
service's outbox transmissions through the mock bridge.

| Scenario | Meaning |
|---|---|
| `garmin-browser-unsupported-390-dark`, `-320-light`, `-390-light` | Browser PWA: clear "OpenHybrid for Android required", disabled Garmin toggle, FIT import retained, no fake watch actions. |
| `garmin-browser-unsupported-320-200pct` | 200% text reflow at 320 px. |
| `garmin-android-choose-device-390-dark`, `-320-light` | Mock connected host discovers Forerunner 255 Music; user chooses device. |
| `garmin-android-connected-cached-390-dark`, `-320-light` | Selected watch connected; config + ping sent; friendly `Watch app ready` status; Open on watch/Sync now shown; no cache transfer until hello. |
| `garmin-android-plans-390-dark`, `-320-light` | Cached plans with Start on watch. |
| `garmin-android-live-rest-390-dark`, `-320-light` | Live watch rest card with current exercise, -15s / +15s / Skip rest. |
| `garmin-android-conflict-390-dark`, `-320-light` | Conflict card preserving both copies with Import as separate. |
| `garmin-android-synced-390-dark`, `-320-light` | After done receipt/ack and explicit conflict resolution. |

All refreshed captures were opened/inspected (live-rest 390 dark and 320 Light,
connected 390 dark/320 Light, browser-unsupported 200% and Light) with no
clipping or overflow found.

## Not included (hardware blocker)

No real Pixel 8 Pro screen recording, Garmin Connect Mobile runtime log, live
sensor HR proof, physical watch ActivityRecording/FIT activity screenshot, real
device storage-pressure behavior, or Scenarios A–F evidence exists yet. Do not
infer those from simulator/browser-mock artifacts.
