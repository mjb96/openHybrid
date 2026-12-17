# Garmin milestone evidence index

All evidence here was produced on 17 December 2026 from the production branch
`opencode/garmin-wearable-milestone`. It is development evidence, **not**
physical-device proof. The physical gate is tracked in
[`../HARDWARE_TESTING.md`](../HARDWARE_TESTING.md).

## Simulator screenshots — `simulator/`

Produced by the Connect IQ simulator (`fr255m`, Connect IQ SDK 9.3.1) using the
demo-only manifest (`garmin/connectiq/monkey.demo.jungle`) and synthetic fixture
`OHDemoData`. **HR 80 and the Garmin activity-saved state are simulator data**,
not real sensor or Garmin Connect output. Screenshots were rendered in the
simulator and visually inspected for clipping/fit; later captures fixed
truncated labels found during inspection.

| File | State |
|---|---|
| `01-welcome-setup.png` | First-run guide (watch works phone-optional) |
| `02-cached-workout-selection.png` | Cached plans/routine/Start unplanned with linked phone status |
| `03-ready.png` | Ready summary for cached Upper A plan |
| `04-active-barbell.png` | Active bench press, one-press SELECT log |
| `05-weight-changed.png` | Active weight adjusted with UP/DOWN (+HR) |
| `06-set-options.png` | Options menu over active set |
| `07-edit-weight.png` | Edit weight field |
| `08-weight-editing.png` | Adjusting weight value |
| `09-edit-reps.png` | Moving to reps field |
| `10-reps-changed.png` | Editing reps |
| `11-edit-saved.png` | Active screen after saving edited set |
| `12-rest-timer.png` | Persisted rest countdown |
| `13-rest-adjusted.png` | Rest adjusted +15 s via UP/DOWN |
| `14-rir-picker.png` | RIR picker with Unrated vs RIR 0 distinct |
| `15-exercise-overview.png` | Exercise overview/jump list |
| `16-active-unilateral-dumbbell.png` | Per-side dumbbell loading |
| `17-active-bodyweight.png` | Bodyweight Pull-Up (no invented weight) |
| `18-paused.png` | Paused workout saved on watch |
| `19-restored-paused.png` | Paused workout restored after app+simulator restart |
| `20-review-summary.png` | Finish review summary (open sets shown) |
| `21-pending-sync.png` | Finished, pending phone sync/ack |
| `22-restored-pending.png` | Pending-sync restored after restart |
| `23-synced-summary.png` | Synced completion summary |
| `24-error-recovery.png` | Malformed plan rejected with visible note, UI intact |
| `25-ready-again.png` | Ready after starting a fresh session post-sync |
| `26-active-again.png` | New active workout |
| `27-substitute-picker.png` | Cached exercise substitute picker |
| `28-add-picker.png` | Add-exercise picker |
| `29-discard-confirm.png` | Explicit discard confirmation (BACK keeps) |
| `30-discard-cancelled.png` | Active workout kept with "Workout kept" note |

Reproduce (local macOS simulator tooling used for this branch): compile
`monkey.demo.jungle` to a `.prg`, launch `monkeydo`, and capture each scripted
`OH|demo-*` log boundary. The demo flow is in `garmin/connectiq/source/Demo.mc`.

## Tethered phone round-trip — `tethered/`

Uses the protocol-v2 test harness (`garmin/harness/tethered_phone.py`) on the
Connect IQ simulator's tethered socket with synthetic-athlete OpenHybrid data.
It is a **test harness**, not Garmin Connect Mobile or the Android SDK.

- `bundle.json` / `bundle-meta.json` — generated v2 config/cache/start bundle.
- `phone-log.txt` — config/cache/start sent, hello/progress/done received,
  ack + duplicate ack sent.
- `progress.json`, `done.json`, `received.json` — transmitted watch messages.
- `watch-stdout.log` — watch app state transitions: cache commit, workout
  started, `rec|start`, two sets logged with `rec|lap`, rest/progress,
  review, finish, `rec|save|ok=yes`, `done-payload`, `acked`, `ack-duplicate`.
- `import-summary.json` / `imported-state.json` — result of
  `garmin/harness/verify-tethered-import.mjs`: historyBefore 12 → historyAfter
  13 (exactly one imported strength row), duplicate retry `ok`/`duplicate:true`
  with same receipt/history id, stale lower-revision done rejected as
  `conflict-with-saved-session`, stale progress rejected `stale-completed` and
  live snapshot not reopened.

Reproduce:

```sh
node garmin/harness/make-tethered-bundle.mjs docs/garmin/evidence/tethered
python3 garmin/harness/tethered_phone.py --bundle docs/garmin/evidence/tethered/bundle.json \
  --outdir docs/garmin/evidence/tethered --duplicate-ack &
# compile monkey.phone-demo.jungle, start simulator + `adb Connection > Start`,
# launch monkeydo, wait for done.json, then:
node garmin/harness/verify-tethered-import.mjs docs/garmin/evidence/tethered/done.json \
  docs/garmin/evidence/tethered
```

## Real-browser Settings captures — `browser/`

Produced by `scripts/garmin-watches-browser-check.mjs` in real Chromium against
the actual OpenHybrid app at 390 px Studio dark and 320 px Light, plus 320 px at
200% text. Each directory contains a viewport screenshot and a Settings-host
screenshot.

**Important:** the `android-mock/*` images are the real browser page and real
sync service with a **test-only mock of the Android bridge callback contract**
injected via Playwright. They are labeled "Android-like" UI/contract evidence,
not proof of the Garmin Companion SDK runtime on a Pixel. Physical Android
evidence is still required (Scenarios A–F).

| Scenario | Meaning |
|---|---|
| `garmin-browser-unsupported-390-dark`, `-320-light`, `-390-light` | Browser PWA: clear "OpenHybrid for Android required", disabled Garmin toggle, FIT import retained, no fake watch actions. |
| `garmin-browser-unsupported-320-200pct` | 200% text reflow at 320 px. |
| `garmin-android-choose-device-390-dark`, `-320-light` | Mock connected host discovers Forerunner 255 Music; user chooses device. |
| `garmin-android-connected-cached-390-dark`, `-320-light` | Selected watch connected; config + ping sent; Open on watch/Sync now shown; no cache transfer until hello. |
| `garmin-android-plans-390-dark`, `-320-light` | Cached plans with Start on watch. |
| `garmin-android-live-rest-390-dark`, `-320-light` | Live watch rest card with -15s / +15s / Skip rest. |
| `garmin-android-conflict-390-dark`, `-320-light` | Conflict card preserving both copies with Import as separate. |
| `garmin-android-synced-390-dark`, `-320-light` | After done receipt/ack and explicit conflict resolution. |

The check asserts all controls/labels fit without horizontal overflow, no page
or console errors, real localStorage `appState.garmin` receipts/cache/conflict
state, and the actual sync service's outbox transmissions through the mock
bridge. All screenshots in this folder were opened/inspected during the run;
issues found visually (duplicate "Today · Today" label, watch-label truncation)
were fixed and re-captured before final evidence.

## Not included (hardware blocker)

No real Pixel 8 Pro screen recording, Garmin Connect Mobile runtime log, live
sensor HR proof, physical watch ActivityRecording/FIT activity screenshot, or
Scenarios A–F evidence exists yet. Do not infer those from simulator/browser
mock artifacts.
