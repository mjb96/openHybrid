# Forerunner 255 Music button interaction model

**Scope:** all OpenHybrid watch screens on Forerunner 255 Music (`fr255m`,
five physical buttons, 260 × 260 round MIP display). This is the normative
button contract for `OHDelegate`, `OHController` and `OHView`. It is verified
in the Connect IQ simulator by `ButtonDemoApp` and checked on hardware in
[`HARDWARE_TESTING.md`](HARDWARE_TESTING.md).

## 1. Research summary

Sources reviewed 17 December 2026:

- Garmin **Forerunner 255 Series Owner's Manual** — [Overview / physical
  buttons](https://www8.garmin.com/manuals/webhelp/GUID-676967A0-1B23-4384-9BC9-76F3D643F1C8/EN-US/GUID-03BA40CB-0D9C-46DA-A547-6E32A04D5BAD.html),
  [Recording a Strength Training
  Activity](https://www8.garmin.com/manuals/webhelp/GUID-676967A0-1B23-4384-9BC9-76F3D643F1C8/EN-US/GUID-CF2D7922-A1AC-4510-9480-E7CE8119EAF2.html),
  [Activities and Apps
  settings](https://www8.garmin.com/manuals/webhelp/GUID-676967A0-1B23-4384-9BC9-76F3D643F1C8/EN-US/GUID-BB0CF463-4070-4FA9-8612-82751F82E316.html)
  (Edit Weight, Lap Key), and *Tips for Recording Strength Training
  Activities*.
- Garmin **Connect IQ User Experience Guidelines** — [Designing Workflows and
  Interactions](https://developer.garmin.com/connect-iq/user-experience-guidelines/designing-workflows-and-interactions),
  [Views / interaction hints](https://developer.garmin.com/connect-iq/user-experience-guidelines/views).
- Garmin **Connect IQ API documentation** — [BehaviorDelegate](https://developer.garmin.com/connect-iq/api-docs/Toybox/WatchUi/BehaviorDelegate.html),
  [InputDelegate](https://developer.garmin.com/connect-iq/api-docs/Toybox/WatchUi/InputDelegate.html),
  [KeyEvent](https://developer.garmin.com/connect-iq/api-docs/Toybox/WatchUi/KeyEvent.html).

### Confirmed platform conventions

| Physical button | Manual / UX guideline convention |
|---|---|
| **LIGHT** (top-left) | Press toggles backlight; hold opens the system controls menu. **Never intercepted by the app.** |
| **UP** (middle-left) | Press scrolls/pages up or increases a value; **hold opens the app menu** (or Change Sport during a native activity). |
| **DOWN** (bottom-left) | Press scrolls/pages down or decreases a value; hold opens music controls in native contexts. |
| **START · STOP** (top-right) | Starts/stops activity timer; chooses options; acknowledges messages. On five-button devices this is the Select behavior. |
| **BACK / LAP** (bottom-right) | Returns to previous screen; during a native activity records a lap/rest/transition. |

Official five-button guidance maps these to the abstract behaviors
`onPreviousPage` (UP), `onNextPage` (DOWN), `onSelect` (START/SELECT),
`onBack` (BACK), and `onMenu` (hold UP). `BehaviorDelegate` maps device
behaviors; raw `onKeyPressed`/`onKeyReleased` exist for duration/repeat
tracking. The app must return `true` for handled inputs and leave `LIGHT`
unhandled so the system backlight/controls remain intact.

Native Garmin Strength differs from OpenHybrid's logging model: Garmin counts
reps and uses **BACK** to finish a set before showing rest/edit; OpenHybrid
logs prescribed sets and uses an explicit **SELECT** confirmation. The model
below keeps Garmin's navigation grammar and menu access while protecting set
logging and discard from accidental BACK presses.

## 2. Interaction principles implemented

1. **One press logs an unchanged set.** SELECT on Active logs the current set
   immediately; weight is adjustable directly with UP/DOWN; the same press
   acknowledges dialogs and resumes/finishes from their screen.
2. **BACK is safe.** BACK closes overlays, opens Menu on workout screens, and
   requires a separate SELECT to discard. BACK never logs a set and never
   abandons logged work. On review with pending sets it resumes logging.
3. **Hold UP follows Garmin on primary screens.** On Home, Ready, Active,
   Resting, Paused, Review, Finished and Welcome, holding UP opens Menu after
   520 ms without changing weight, rest time or selection first. The menu
   toggle is debounced (450 ms) against duplicate system `onMenu` delivery.
4. **Value/list overlays repeat.** In Edit, RIR, Set Type, Menu, Logged Sets,
   Pickers, Overview and Settings, holding UP/DOWN repeats the focused
   control/list. Weight/reps/duration edit acceleration starts after 460 ms
   (120 ms ticks; ×2 after 5 repeats, ×4 after 8) and never opens a nested
   menu. BACK closes/cancels every overlay.
5. **DOWN repeats list scrolling** on Home and Ready (page preview) and in
   overlays; on Active/Rest a short press is a single step (avoid runaway
   rest changes or weight jumps from a held button).
6. **LIGHT is owned by the system.** `onKeyPressed`/`onKeyReleased` return
   `false` for `KEY_LIGHT` and all non-UP/DOWN keys; backlight and hold-LIGHT
   controls work normally.
7. **Visible hints match the handler.** Each screen shows its primary action
   plus only the relevant secondary hints (`BACK MENU`, `HOLD UP MENU`,
   `UP/DN WT`, `HOLD FAST`, `BACK CANCEL`). Button names are literal
   (`SELECT`, `BACK`, `UP/DN`, `HOLD UP`).

## 3. Button mapping matrix

**Legend:** `S` = short press, `H` = hold (~520 ms threshold), `↕` = repeat
while held, `—` = no action (screen unchanged; system may use it), `hold`
shows Menu unless noted.

| Screen / state | START / SELECT | BACK / LAP | UP | DOWN | LIGHT |
|---|---|---|---|---|---|
| **Welcome** | Start → Home | Exit to watch face (state saved; native root behavior) | S: — · H: Menu | — | System |
| **Home plan list** | Open selected plan → Ready, or Unplanned picker | Exit to watch face | S: move selection up · H: Menu | S: move selection down · ↕: repeat scroll | System |
| **Home (no cached plans)** | Open Unplanned picker | Exit to watch face | H: Menu | — | System |
| **Ready / plan overview** | Start cached plan | Back to Home plans | S: previous exercise page · H: Menu | S: next exercise page · ↕: repeat pages | System |
| **Active (set pending)** | Log set (one press) → Rest or next Active | Open Menu | S: +weight step · H: Menu | S: −weight step | System |
| **Active (no pending set)** | Review if sets logged, else Overview | Open Menu | H: Menu | — | System |
| **Rest countdown** | Skip rest → next Active (or Review) | Open Menu | S: +15 s rest | S: −15 s rest | System |
| **Rest expired** | Automatic transition to next Active or Review; expiry vibration/warning per config | Open Menu | +15 s while resting | −15 s while resting | System |
| **Paused** | Resume workout | Open Menu | H: Menu | — | System |
| **Review** | Finish & save (explicit) | Resume logging if pending; otherwise open Menu | H: Menu | — | System |
| **Finished — pending sync** | Retry sync | Open Menu | H: Menu | — | System |
| **Finished — synced** | New workout → Home | New workout → Home | H: Menu | — | System |
| **Menu (any screen)** | Execute selected item (or open confirm) | Close Menu | ↕: move up | ↕: move down | System |
| **Edit weight / reps / duration / distance** | Next field; on last field save set | Cancel: leave saved set unchanged | S: +step · ↕: accelerate (hold) | S: −step · ↕: accelerate (hold) | System |
| **RIR picker** | Save rating (incl. Unrated / RIR 0) | Cancel | ↕: previous stop | ↕: next stop | System |
| **Set type picker** | Apply type | Cancel | ↕: move up | ↕: move down | System |
| **Logged sets list** | Edit selected logged set | Close | ↕: move up | ↕: move down | System |
| **Exercise picker (substitute/add/unplanned)** | Pick / choose | Cancel | ↕: move up | ↕: move down | System |
| **Exercise overview** | Jump to first pending set in selected exercise | Close | ↕: move up | ↕: move down | System |
| **Watch settings (read-only)** | On Phone sync: request hello/pending retry; otherwise show “Change in phone app” | Close | ↕: move up | ↕: move down | System |
| **Discard confirmation** | Discard workout (explicit) | Keep workout | — | — | System |
| **Storage failure / retry state** | Re-attempt the explicit primary action (e.g., log again, retry finish) | Cancel/close overlay or open Menu | Same as underlying screen | Same as underlying screen | System |

### Contextual menu order (common actions first)

Active: Edit reps/duration/distance → Edit weight → Rate last set (RIR) →
Undo last set → Next exercise → Add set → Set type → Finish & review →
Exercise overview → Skip set → Skip exercise → Restore skipped set → Add
exercise → Substitute exercise → Mark/Clear set failure → Previous exercise
→ Pause → Discard → Exit. Items inapplicable to the current state are hidden.

Rest: Rate set (RIR) → Correct logged set → Undo last set → Mark/Clear set
failure → Rest +15 s → Rest −15 s → Add set (next) → Exercise overview →
Finish & review → Pause → Restore skipped set → Discard → Exit.

Review: Finish & save → Back to workout (when pending) → Exercise overview →
Correct logged set → Undo last set → Restore skipped set → Discard → Exit.
“Back to workout” and BACK both use `resumeLogging` (fixes the earlier dead
menu entry).

## 4. Native convention vs deliberate OpenHybrid choices

| Topic | Native Forerunner Strength | OpenHybrid decision | Reason |
|---|---|---|---|
| Finish set / start rest | BACK (Lap) after rep counting | **SELECT** logs set; BACK opens Menu | One-press logging without accidental set completion from post-set BACK habits; explicit on-screen `SELECT LOG SET` hint. |
| Hold UP | Opens menu | Opens Menu on primary screens; repeats focused value/list in overlays | Preserves native menu access during workouts; editing remains fast with acceleration. |
| Long press BACK / Hold DOWN | Some devices expose music/controls | BACK short press only; hold DOWN repeats scroll in lists/Home/Ready, not in Active/Rest | Avoids accidental rest/weight changes; LIGHT stays fully system-owned. |
| Rest adjustment | Native activity rest management | SELECT skips rest; UP/DOWN ±15 s; phone ±15 s/skip remains single-owner | Matches OpenHybrid's single watch-owned rest deadline. |
| Correcting a logged set | Native edit after set | Rest/Review Menu → Correct logged set; logs list focuses last set; Edit opens weight first; BACK cancels | Makes correction quick without disrupting rest timer; saved values stay intact on cancel. |
| Discard / finish | STOP → Save/Resume menu | Review → SELECT Finish & save; Discard requires confirm, BACK keeps | Prevent accidental abandonment; explicit persistence-gated finish. |

## 5. Implementation map

- `garmin/connectiq/source/App.mc` — `OHDelegate`: `onSelect`, `onBack`,
  `onPreviousPage`/`onNextPage` behavior fallbacks, `onMenu` with
  `repeatUpMode` guard, `onKeyPressed`/`onKeyReleased` for UP/DOWN state
  machine, hold timers (520 ms menu threshold, 460 ms repeat delay, 120 ms
  tick), 450 ms menu debounce, LIGHT left unhandled.
- `garmin/connectiq/source/Controller.mc` — `repeatUpMode()`,
  `repeatDownMode()`, `repeatAccelerates()`, `readyPageCount()`; READY page
  Up/Down; `openLoggedList()` focuses last logged set; `openOverview()`
  scrolls selected cursor into view; `toggleFailure()` targets last logged
  set; menu ordering and `resumeLogging` link; `noteTone()` for
  success/info/warning notice semantics.
- `garmin/connectiq/source/View.mc` — all primary/secondary screen hints,
  chord-safe rounded selection bars, accurate edit-target header, notice
  pills, row pair alignment, rest ring, page/position counts.
- Simulator verification: `garmin/connectiq/manifest-button-demo.xml` /
  `monkey.button-demo.jungle` (`ButtonDemoApp`) constructs real
  `WatchUi.KeyEvent` press/release events and drives `OHDelegate` listeners
  directly.

## 6. Verification against the matrix

`docs/garmin/evidence/buttons/button-log.txt` (captured from `ButtonDemoApp`
in the Connect IQ simulator on 17 December 2026) records:

| Check | Observed result |
|---|---|
| Short DOWN on Home selects next plan; short UP returns | selection `0` after short UP; selection row moves to PLAN Lower B in `01-home-down.png` |
| Hold UP on Home opens Menu without moving selection | mode `menu`, selection stays `0`; `02-home-hold-menu.png` |
| Hold UP on Active opens Menu without changing weight | mode `menu`, weight stays `60.0` before/after; `04-active-hold-menu.png` |
| Short DOWN on Active changes weight by one step | `57.5 kg`; `05-weight-changed.png` |
| Hold UP on Rest opens Menu without changing rest | total stays `90`; `rest-remaining` natural countdown; `06-rest-timer.png` |
| Short UP on Rest adds 15 s | total `101` (15 s added to remaining, new total); `button-rest-warning.png` shows 0:09 amber warning ring |
| Hold UP in Edit repeats/accelerates reps and does not open Menu | reps `8 → 13`, mode remains `edit`; `08-edit-hold.png` |
| SELECT on last edit field saves | saved reps equal live edit value; `09-edit-saved.png` |
| Logged list focuses last logged set and navigates | focus index `1 → 0 → 1`; `10-logged-list.png` |
| Edit correction draft then BACK keeps saved value | draft weight `57.5`, saved weight remains `60.0`; `11-logged-edit-draft.png` |
| Skip exercise / restore skipped set | skipped count `2 → 0`; `13-skipped-exercise.png`, `14-restored-exercise.png` |
| BACK on Review resumes logging (does not discard) | phase `active` after `resume-logging`; `15-review.png`, `16-review-back.png` |
| BACK on Discard confirmation keeps workout | `discard` cancelled, phase remains `active` |
| LIGHT is never intercepted | `onKeyPressed`/`onKeyReleased` return `false/false` for `KEY_LIGHT` |

Visual evidence for the same journey is in
[`evidence/buttons/`](evidence/buttons/) (16 screenshots). Re-run:

```sh
# compile monkey.button-demo.jungle, launch simulator + monkeydo, execute the
# scripted ButtonDemoApp journey and inspect logs OH|button-* and button-log.txt
```

Physical confirmation checklist (owner, Scenarios in
[`HARDWARE_TESTING.md`](HARDWARE_TESTING.md)): hold-UP menu timing on the
actual buttons, hold-DOWN repeat feel, backlight/controls with LIGHT, wet-hand
short presses, and no accidental set log on BACK.
