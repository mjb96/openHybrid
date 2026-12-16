# Set options, discoverability, swipe-delete, inline effort and logging settings

*Companion specification to the [Workout Logging and Calculation Accuracy
milestone](README.md). Delivery status is recorded in the [requirement
ledger](README.md#requirement-ledger--status-dependencies-and-acceptance-criteria).
The changes below refine the existing Studio logger.*

Proposed visual mockups (static Studio illustrations, not shipped captures):
[mockup gallery](../../mockups/workout-logging-calculation/index.html) and
[rendered PNGs](../../screenshots/workout-logging-calculation/README.md#proposed-mockups).
Production before captures and measured geometry:
[screenshots gallery](../../screenshots/workout-logging-calculation/README.md).

## 1. Preservation contract for the current logger

The owner likes the current logger. These elements stay visually and
interactionally intact:

- Active sticky header with **Volume / Sets / Time** and **Finish**; exercise
  rail; existing exercise card header, drag grip, superset/gear controls,
  target/why/history lines and rest dock.
- Existing typography, spacing rhythm, tokens, flat dividers, 44px targets,
  bottom nav, light/Studio dark themes, native Back/Escape/focus/scroll owners.
- Tapping the set number opens the existing set options sheet. The tick remains
  the single strongest completion action.
- One whole set row per set; flat table; no new card stack or decorative chrome.
- Desktop/keyboard alternatives remain available for every gesture action.

Additive changes only: a compact effort cell when effort tracking is enabled,
contextual field headers/support line, subtle set-number affordance, a one-time
dismissible hint, swipe action underneath the existing row, refined set options
sheet contents (same bottom sheet/segmented controls), and adapted weight cell
visibility for bodyweight exercise classes. No full logger redesign.

## 2. Proposed layouts (see mockups for rendered versions)

### 2.1 Active workout table

Base external-load row (effort enabled; labels reflect the exercise/set
convention):

```text
SET   PREV    KG EACH    REPS/LEG    RIR    DONE
S1 ›  20×10   20         10          2      ✓
S2 ›  20×10   [20]       [10]        —      ☐
S3 ›  20×10   [20]       [10]        —      ☐
```

- The set number is a compact 44×44 Studio button with a quiet border/tint and
  a small chevron `›`; it stays quieter than the tick (border/contrast weaker,
  no filled green). Tapping still opens `Set options`.
- Labels advertise meaning at the field: weight column header becomes `KG EACH`
  or `KG TOTAL` (or `KG` for one implement) and value header becomes `REPS`,
  `REPS/LEG`, `REPS/ARM`, `TOTAL REPS`, `TIME`, `DIST`, or `VALUE` when mixed.
  The wider accessibility labels name the same convention. A compact support
  line above the table (or calculation summary in set options/recap) shows the
  live example, e.g. `20 kg each × 2 = 40 kg/rep · 10 reps/leg = 20 total reps`.
- **Alignment fix (WLC-04):** remove all variable-height hints from inside
  grid input cells. This includes every `.set-per-side` hint and every
  `.set-backoff-hint` in the weight cell. Contextual convention text lives in
  the column header/support line or dedicated full-width detail row; every grid
  cell has a uniform 44px control line and consistent row alignment
  (`align-items: start` with uniform input heights), not `align-items:center`
  on unequal cells. No exercise-specific CSS override is acceptable.
- When effort tracking is Off, the RIR/RPE column is not rendered; weight/reps
  geometry adapts naturally. When On, the compact effort cell sits between
  VALUE and DONE. At narrow widths/200% text, the existing container-query
  stacking pattern applies with the effort cell in the same stacked grid (see
  §7 responsive rules).
- Bodyweight-only rows omit the Weight cell and let the value column expand
  (`SET | PREV | REPS/TIME | RIR | DONE`), preserving the same grid/alignment.
  Optional added resistance appears as a weight cell only when enabled.
- Completed rows keep their current subtle green treatment; unrated effort
  shows `—`; ratings show the numeric label, never colour alone.

### 2.2 First-use discoverability hint

A single flat inline hint strip appears above the first set table in the first
active workout where rows exist:

```text
│ ☰  Tap set number · Swipe left to delete                          ×
```

- Quiet left accent line/accent-subtle fill and one compact line; 44px dismiss
  icon with accessible label `Got it. Dismiss set controls tip`. At narrow
  widths or 200% text the decorative icon yields its column and the copy wraps
  cleanly. Not a card stack, not a modal, not permanently repeating.
- Desktop pointer copy: `Select set number · Drag left to delete`.
- Persisted dismissal in `settings.ui.workout.setRowHintDismissed = true` once
  the athlete dismisses it or successfully uses either set options or swipe
  reveal (implicit learning counts as seen; no perpetual nagging). Swipe reveal
  persists the flag without removing the strip mid-gesture; the next render
  removes it. Dismissing does not alter training data. The hint may be shown
  again only via an explicit UI reset (optional footnote/action in Workout
  settings, not a required new preference).
- Hint is `role="note"` (not a live region), does not steal focus, and never
  covers the table or rest dock at 320/200%.

### 2.3 Swipe-left Delete action

Closed row remains visually identical to the current logger. When swiped left,
the row shifts 28px with its left edge compensated so the set number stays
identifiable, while a 76px red Delete action overlays the trailing DONE column
and its right edge stays flush with the row shell:

```text
[ S2 ›  80×5  82.5   5  ][ 🗑 Delete ]   ← right edge
```

- Delete action width 76px (minimum 44px height) with the Studio radius,
  centred on the actual Done control rather than stretching over the entire
  row. The row detail, plate hint, role label and note remain readable. The
  entered value stays visible with 4px clearance at 390 (and at the trailing column boundary at 320/200%). During the drag the
  action fades and slides in; reduced motion disables the transitions.
- Red fill using semantic danger tokens with white ink (`--danger-fill` value
  adopted from existing Light `#b91c1c`; dark uses the same accessible red fill
  rather than pale base `--danger` as a background; contrast verified in all
  modes). Trash icon from `js/ui/icons.js` plus visible **Delete** text and
  accessible name `Delete set 2 of Bulgarian Split Squat`.
- **No full-swipe delete.** Any drag distance clamps at the reveal width;
  deletion happens only on an explicit tap/click of the Delete action.
- Swipe right, tap anywhere outside the Delete action, open any sheet/modal,
  navigate/Back, or start another row closes the open row. Only one row may be
  open; a module-level controller owns `openRow` and closes the previous row
  before another opens.
- On explicit Delete, the row uses the existing `removeCustomSetRow`/
  `applySetRemoval` path and shared `showUndo('Set removed', ...)` bar. After
  removal, rerender/recompute volume, PR badges/records, completion progress,
  next-set highlight/context, rest context and undo snapshot; if persistence
  fails, restore the original set exactly and show an honest inline/toast
  failure with no false Undo or removed row.
- `Remove set` remains in the set options sheet as the keyboard/screen-reader
  and desktop alternative; both call the same validated deletion + persistence
  + Undo owner. No duplicate mutation logic, no `data-action` duplicate owners.
- Hover/mouse: dragging horizontally with a mouse/pen follows the same pointer
  controller; desktop keyboard path is set options → Remove set.

### 2.4 Inline effort cell and compact picker

- Column header is `RIR` or `RPE` (or `Effort` when Off/hidden; no header when
  Off). Cell button is 44×44:
  - unrated: `—` with accessible name `Set N effort: not rated. Rate effort`;
  - RIR mode: `0`, `½`, `1`, `1½`, `2`, `2½`, `3`, `3½`, `4+`;
  - RPE mode: `10`, `9½`, `9`, `8½`, `8`, `7½`, `7`, `6½`, `6` (display
    wording for 4+ is `6` / `RPE 6 or less`; aria-label spells it out).
  - reducers use restrained semantic tones: RIR 0/RPE 10 danger-text subtle,
    RIR 0.5–1 warning-text subtle, 2–4 neutral/quiet, unrated muted; numeric
    text always present for non-colour meaning; AA contrast tested.
- Tap opens a compact managed bottom sheet (`role="dialog"`, same Studio sheet
  pattern, 44px targets, `aria-labelledby` title `Reps left in set 2` or
  `Effort for set 2`, context line `Bulgarian Split Squat · 20 kg each × 10
  reps/leg`). Scale buttons are generated from the existing `EFFORT_OPTIONS`
  source of truth; `Failure` is a separate set flag and never invents a numeric
  RIR; a clear action **Clear rating (leave unrated)** writes null/unrated
  distinct from RIR 0. Tapping a value saves immediately via the one shared
  effort mutation, closes the picker, restores focus to the effort cell without
  focusing an input/keyboard, and displays the new value. Editing a completed
  set is allowed; clearing is allowed.
- **Shared state**: the picker, set options secondary Effort row, and rest-dock
  rating (C4) read/write the same `rir`/`rpe` fields via one canonical mutation
  (`setSetEffort`/existing `setPerSetRir` adapter using `effort.js`). RPE mode
  converts through `10 - rir` with half-step handling; stored imported precise
  values are never silently corrupted; unrated distinct from inferred failure.
  Switching Off/RIR/RPE changes presentation/settings only and never deletes
  stored ratings.
- Warm-up sets: when **Rate warm-up sets** is Off (default), effort cell is not
  shown for warm-up rows (stored historical warm-up ratings remain in history);
  On shows it with normal scale. Effort column Off hides all effort cells and
  rest-dock rating action; set options secondary row shows stored rating
  read-only/Edit still can open the picker if a rating exists? Proposed: Off
  hides primary effort entry; existing stored rating remains visible in
  History/detail and can be cleared in set options if desired. Setting change
  has no destructive write.
- **Complete set when rating effort** On: choosing a rating for a valid,
  incomplete working set runs the existing validated completion owner exactly
  once (same validation as tick: unweighted bodyweight requires only reps/time;
  weighted requires weight; invalid values show inline error and do not
  complete), then starts the existing rest timer once. Editing/changing an
  already completed set's rating never restarts rest or duplicates completion.
  Independent sides: rating a side completes only that performed side if valid;
  never auto-completes an empty/unperformed side; rest starts only when the
  normal completion path actually completes a side/set. Off (default): rating
  never changes completion.
- Per-side effort when independent sides exist: each side line carries its own
  small effort button (`L`/`R` accessible names), stored in `sides.left/right`;
  paired rows keep one shared cell. Picker title names the side when applicable.

### 2.5 Set options sheet — refined, not replaced

Retain the existing bottom sheet, header (`Set N` + close), subline naming the
exercise, segmented controls and 44px targets. Reorganise into scoped sections;
hide controls that are irrelevant for the current exercise/set:

```text
Set 2                                        [Close]
Bulgarian Split Squat · Paired
[ summary: 20 kg each × 10 reps/leg → 40 kg/rep · 20 total reps · 800 kg external ]

THIS SET                              [ Set 2 only ]
  Type        [ Working ] [ Warm-up ] [ Drop ] [ AMRAP ]
  To failure  [switch]
  Weight entry [ Each · kg each ] [ Total · kg total ]   (only when weighted & >1 implement)
  Reps mean    [ Per side · Reps/leg ] [ Total reps ]     (only when non-bilateral; else hidden)
  Sides        [ Paired ] [ Independent L / R ]          (only when unilateral/alternating)
  Effort       RIR  [ 2 ]                        [ Edit effort ]
  Actions      [ Duplicate ] [ Insert above ] [ Insert below ]
  More         [ Add note ] [ Add tempo ]                (tempo only for rep sets)
  [ Remove set ]                                          (danger, accessible alternative)

EXERCISE                             [ Remembered for new sets ]
  Rest between sets                         1:30 ›
  Loading defaults    2 dumbbells · kg each · Reps/leg ›
```

#### Controls retained and contextual rules

| Control | Applies when | Behaviour / scope |
| --- | --- | --- |
| Set type Working/Warm-up/Drop/AMRAP | any set | Selected set; warm-up excluded from working volume/e1RM; type change on completed set follows explicit correction guard (warn/preserve history; no silent PR/type rewrite). |
| To failure | any set | Independent flag; separate from Effort; danger-subtle active state; never inferred rating. Stored `failure:true`; clear removes key. |
| Set shape Reps/Time/Distance | any set | Selected set; switching shape keeps draft values per existing rules; empty values untick; PR/shape metadata handled by explicit rules. Default shape from exercise metadata (Plank time, Carry distance, else reps). |
| Load mode Weighted/Bodyweight/Assisted/Band | show Weighted always for external-load; show only applicable modes per `loadClass`/capability; hide inactive irrelevant controls while always showing current active mode if legacy/unusual | Selected set; bodyweight-only defaults no weight field; Band where applicable; Assisted only bodyweight classes where allowed; bodyweight does not store body mass as weight for validation. |
| Weight entry Each/Total | external-load weighted & implementsMovedPerRep > 1 | Selected set convention override; labels include unit (`kg each`/`kg total`); helper preview; changing convention on a completed set requires explicit correction confirmation with before/after external load/volume/e1RM; prefs do not rewrite history. |
| Reps mean Standard/Per-side/Total | unilateral/alternating; standard is implicit for bilateral (row hidden) | Selected set; labels `Reps/leg`, `Reps/arm`, `Total reps`; helper shows total/side math; odd total conversion flagged/suppressed for e1RM; completed change guarded. |
| Sides Paired/Independent L/R | unilateral/alternating & rep/time/distance set with `sideStructure:'paired'`; single-side exercises (Side Plank, Suitcase Carry, Turkish Get-Up, Pallof Press) show compact Left/Right side selector instead | Selected set; paired default one row; independent exposes L/R on that row only; switching paired→independent seeds both sides from paired entered values but marks uncompleted until each side is explicitly completed (a completed paired set keeps its recorded snapshot until an explicit correction confirmation; no silent reinterpretation). Single-side exercises persist `side:'left'|'right'` and match previous values by side where present. |
| Optional added resistance | bodyweight classes with `optionalAddedResistance` (e.g. Push-Up/Reverse Crunch? metadata decides; Pull-Up/Dip/Push-Up where appropriate) | Off by default so the row is reps/time-only. In set options choose **Added resistance** (existing Weighted/added mode) or set exercise default; row then shows an optional `Added kg` field; blank is allowed in bodyweight mode and means 0 added external load. Never required, never body mass; bodyweight-only movements without metadata suppress the option. |
| Effort | effort enabled and (working or rate-warmups On or stored rating exists) | Secondary summary `RIR 2`/`Not rated` + **Edit effort** opens same compact picker; no duplicated full effort grid in sheet. |
| Note | any set | Existing 140-char prompt; preview shown; clear blank removes; no history rewrite. |
| Tempo | rep-based sets | Optional `ecc-pause-con` e.g. `3-1-1`; hidden by default under More/Add tempo; validator accepts `0–9` per phase / bounded format; stored per set (and per side only if independent convention requires; default set-level); does not affect volume/e1RM; clearable. Time/distance hides tempo. |
| Plate calculator | only applicable weighted barbell/ezBar exercises with plate equipment/profile and compatible shape; hidden for dumbbells, bodyweight, banded | Opens existing `openPlateSheet`; writes only on explicit Use this weight; existing eligibility/shortfall rules preserved. Current sheet wrongly shows it for BSS/dumbbells (D10). |
| Note/tempo/plate/actions | selected set only | No program write; no hidden second storage. |
| Duplicate set | any set | Creates one uncompleted set immediately below source in today's session; copies load/value/shape/type/load mode/load model/tempo/note as starting draft; **clears** `c`, `rir`, `rpe`, `failure`, `isPR`, `prKind`, side completion/effort/failure, and any achieved metadata; updates session set-plan count (`liftMeta.plannedSets`) without touching program prescription/routines; save validated; Undo optional? Not destructive; toast confirmation; focus new set number/value. |
| Insert above / below | any set | Creates an uncompleted blank/reference set at selected position (seeds same shape/load model/prefs for convenience, no achieved metadata); same session-only plan count update and persistence; program untouched. |
| Remove set | any set | Existing remove action; same `set-sheet-remove`/`remove-set` owner as swipe; transactional persistence, exact Undo, accessible 44px+ danger button; close sheet after successful removal; failure keeps sheet/row and shows error. |
| Rest between sets | exercise-level remembered; shown in sheet as **Exercise · remembered** row and inside existing exercise settings sheet | Uses existing `settings.restOverrides` owner; label explicitly says remembered for exercise; `Off` (0) actually disables timer for that exercise's working sets; plan rest lower precedence than explicit override; legacy per-set `restSec` shown if present with `Use exercise rest` action; row `data-rest-label` reflects effective rest. See §3. |
| Exercise defaults link | always | Opens existing exercise settings sheet refinements (below). Shows scope pill `Remembered for new sets`; `Reset` to defaults optional per-field with Undo? At minimum editing prefs never touches history and shows a note. |

#### Exercise-specific settings sheet (refined)

Keep the existing exercise gear sheet modal (`openExerciseOptions`) and its
fields; reorganize with scope header **This exercise · remembered for future
sets**:

- Set shape default (`defaultShape` metadata + override)
- Load class / default load mode (Weighted/External, Bodyweight, Added
  resistance, Assisted, Band as applicable; hide impossible modes)
- Loading model (contextual; hide impossible choices):
  - Movement laterality: Bilateral / Unilateral / Alternating
  - Implements moved per repetition: 1 / 2 (or metadata-driven number; hide
    when bodyweight-only or class not external; allow custom override)
  - Weight entry default: per implement (`kg each`) / combined (`kg total`) —
    only when implements > 1
  - Reps convention default: Standard / Per side (`Reps/leg`/`Reps/arm`) /
    Total reps — show applicable options; default for bilateral standard
  - Side unit label: leg / arm / side (for `Reps/leg` etc.; hide bilateral)
  - Side logging default: Compact paired (default On) / Independent L/R
  - Optional added resistance capability (bodyweight classes; where
    appropriate)
  - e1RM suppression/policy display/override if exposed; default from metadata
- Rest default (existing owner) with honest label and effective preview
- Warm-up ramp (existing)
- Exercise note + reference link (existing, private/local)
- Reset to exercise defaults (resets remembered prefs only, never history;
  existing settings reset pattern).

Per-exercise edits apply to new/uncompleted rows only; completed sets keep
their frozen `calc` snapshot. Custom exercises can set all fields; catalogue
metadata is the fallback/default.

### 2.6 Workout logging settings

Inside existing **Settings → Training → Workout** page (registry page
`training.workout`, route `/settings/workout`, existing row components) add a
**Workout logging** group at the top of the leaf. Existing **Logging**,
**Warm-up**, **Rest timer/Rest defaults** groups remain below; no new page or
navigation destination is required, reducing interactions. Inventory:

| Setting key (proposed) | Label | Type / options | Default | Scope / behaviour |
| --- | --- | --- | --- | --- |
| `effortTrackingMode` | Effort tracking | segmented Off / RIR / RPE | `rir` | Global display/entry mode. Off hides table effort column and rest-dock rating; existing ratings retained. RIR/RPE share canonical stored state (`rir`, derived `rpe`); half-step RPE and `6` = 4+ RIR mapping; accessible labels. |
| `rateWarmupEffort` | Rate warm-up sets | switch Off/On | `false` | Global. Off hides effort cell/rating for warm-up rows; existing stored warm-up ratings stay in history. On allows normal rating. |
| `completeSetOnEffort` | Complete set when rating effort | switch Off/On | `false` | Global. Off = manual tick only. On uses existing validated completion owner once and starts rest; never completes blank/invalid set or unperformed side; editing rating never restarts rest. |
| `compactPairedUnilateral` | Compact paired sets | switch Off/On | `true` | Global default for new unilateral sets. On = one paired row by default with optional per-set independent L/R; Off defaults new rows to independent sides (per-exercise pref can override). |
| `settings.ui.workout.setRowHintDismissed` | (presentation state, not a settings row) | boolean | `false` | Local UI only: dismissible first-use set-number/swipe hint; resettable via optional explicit action, never auto-repeated. |
| Existing `previousValuesScope` | Previous values | select all/program | `all` | Unchanged; likely keep in existing Logging group or reorganize labels only; no store change. |
| Existing `progressionIncrement` | Progression step | number | `2.5` | Unchanged. |
| Existing `showPlateHints` | Plate hints | toggle | `false` | Unchanged. |
| Existing `keepAwake`, `livePR` | Keep screen awake / Live PR alerts | toggle | `true` | Unchanged. |
| Existing `autoWarmupRamp` | Warm-up ramp | toggle | `false` | Unchanged, Warm-up group. |
| Existing `restTimerEnabled`, `restPeriods`, `restOverrides` | Rest timer / Rest by exercise type / Remembered rests | existing controls | existing | Unchanged owners; labels/precedence clarified with rest-duration fix. Realization of rest override precedence is in §3. |
| Existing `exercisePrefs` | Exercise preferences | count/navigation note | `{}` | Existing sheet/owner; extended nested load model prefs; display count remains truthful, no raw JSON dump. |

Settings changes save immediately via existing settings store/registry owner,
remain local/offline, survive reload/export/import/merge/reset, and show live
summaries. Reset to defaults uses existing settings reset Undo; no workout
history is changed by any logging setting.

## 3. Rest-duration audit and proposed resolution

Observed current behaviour (D9):

- Sheet label **Rest after this set**; `aria-label` **Rest for this exercise**;
  `setSetRest` writes `settings.restOverrides[liftName]` and deletes
  `set.restSec`, so the choice is exercise-wide, not set-only.
- `resolveRestDuration` precedence is: per-set `restSec` > warm-up tier >
  AMRAP 120 > plan prescribed `restSec` > `restOverrides` > movement tier + RPE
  bonus. Because plan rest sits above the override, selecting `1:30`/`Off` in
  the sheet has no effect on many programmed lifts (e.g. plan 180 + override 90
  resolves 180; Off resolves 180). Row `data-rest-label` displays override 90,
  so the row and timer disagree.
- Rest dock ± adjustments write the same remembered exercise override
  (`timers.js`), so ± is exercise-wide too; no UI says so.
- Legacy/imported per-set `restSec` stays effective and outranks exercise
  overrides; warm-up/AMRAP rules ignore exercise override.

Proposed resolution (decision for owner approval in this spec):

1. **Scope wording**: rename controls to **Rest between sets** (sheet row/group
   labelled `Exercise · remembered`, helper “Used after working sets; remembered
   for this exercise”). Exercise settings sheet uses same wording. Rest dock
   helper/label remains compact but ± adjustment is described as remembered
   exercise rest where space allows.
2. **One effective-rest owner**: both sheet row label and timer resolve through
   `resolveRestDuration`. Proposed precedence for ordinary working sets:
   `per-set legacy explicit restSec` → `set-type rule (warm-up tier, AMRAP)` →
   `remembered exercise rest override (including Off = 0)` → `plan prescribed
   rest` → `movement tier + RPE bonus`. This makes an explicit athlete override
   or Off actually work while preserving legacy per-set and special set-type
   timers. (Changing precedence is a visible timer behaviour change and is part
   of the owner-approved spec; tests pin plan/override/Off/warm-up/AMRAP/legacy
   combos.)
3. **Legacy per-set rest**: if a stored/imported set has `restSec`, sheet shows
   a quiet row `This set only: 1:00` with action `Use exercise rest` that clears
   the legacy per-set field (validation/save/Undo as appropriate). No new
   per-set rest UI is added unless the owner asks; scope stays honest.
4. **Row display**: `data-rest-label`/set number `aria-label` read the effective
   resolved rest (or `This set: …` when legacy per-set overrides), not merely the
   stored override. Rest timer `±` still persists remembered exercise rest
   through the existing callback/owner; no second timer store.

## 4. Swipe gesture: behavioural and conflict specification

### 4.1 State machine

States per row shell: `closed` → `dragging` → (`open` | `closed`); `open` →
`closing`/`closed`; any state → `removed` after explicit Delete + persistence.
One module-level controller owns `{ openShell, activePointer, draggingRow,
axisLock, startX, startY, baseOffset, pendingCapture }`.

- **Pointer down**: only primary pointer/touch/pen/mouse button left; ignore
  pointerdown on the revealed Delete action itself; track start coordinates and
  row shell. Do not call `preventDefault`; do not focus/blur yet.
- **Move**: if no axis lock yet, after 10px movement compare `abs(dx)` and
  `abs(dy)`; if `abs(dx) > abs(dy) * 1.25` and `dx < 0` (or right for open
  row) lock horizontal; otherwise lock vertical and abandon gesture so native
  vertical scroll proceeds untouched (`touch-action: pan-y` on shell/row).
  Once locked horizontal: request pointer capture if available; blur active
  input only after drag is recognized; translate row by `clamp(baseOffset + dx,
  -revealWidth, 0)`; suppress click on release only if drag moved > threshold.
  When swiping left from closed, if another row open close it first; only one
  open.
- **Threshold/release**: reveal width 86px (adapt to font scaling/measurement
  but at least action target); open if offset past 50% or left velocity exceeds
  threshold (~0.35 px/ms); otherwise snap closed. Never trip deletion; snap
  transition uses existing motion tokens and disabled under reduced-motion.
- **Open** exposes Delete; swiping right > threshold or tapping elsewhere closes.
  Tapping elsewhere closes first and then allows the target interaction (e.g.,
  checkbox/input) normally; if tap is on Delete action it executes removal; no
  double action.
- **Remove**: call existing removal mutation with full set identity (week, day,
  lift, index) after revalidation; await persistence outcome; only on success
  rerender/offer Undo; on failure restore exact original state and keep row
  closed with inline error; no navigation. Delete button has accessible name
  including set number/exercise; action is hidden/inert (removed from tab
  order/aria-hidden) while closed; focusable only when revealed? For screen
  readers the accessible route is set options; revealed Delete can receive focus
  via pointer/tap. Focus after deletion moves to next remaining set number or
  exercise header; Undo bar button is focusable; Undo restores row and focus.
- **Undo**: existing shared undo bar shows `Set removed` + `Undo` (44px target,
  clears rest dock/nav safe area as today). Undo restores the exact snapshot
  (all original fields including notes, RIR/RPE, failure, PR flags, side data,
  order, `liftMeta`/planned count/lift group tags) through
  `restoreSetRemoval` and awaits save; if save fails show failure and keep
  original? Original was removed in storage? Design failure contract: deletion
  save succeeded before offering Undo; if Undo save fails, restore in-memory
  candidate and report failure honestly, keeping Undo available or retry; do
  not lose original snapshot. Reload during Undo window keeps deletion (undo
  bar is transient) — explicit design matching existing architecture; backup/
  history not deleted. Undo timeout finalizes; no stale Undo after another
  mutation.
- **No regeneration**: existing `applySetRemoval` stamps `plannedSets` working
  count (including 0 for removing last set) preventing `verifyWeekStorageSchema`
  pad; must test reload, week nav, finish workout, program reseed semantics
  (reseed clears session plan as existing deliberate action), manual added/
  warm-up sets, independent side sets. Program prescription never modified.
- **Consequences**: removal immediately recomputes canonical calculator outputs
  (volume external/bodyweight, working sets, PR/e1RM records, completion
  progress/finish review, muscle set credit, next-set highlight/context, rest
  dock "Next" line, set count header); if deleted set was active rest rating
  source, source revalidation invalidates rating affordance; rest timer state
  itself is preserved per existing W4a behavior/Undo tests, not restarted; if
  deleted set was next row, next incomplete row becomes `.is-next`/`aria-current`
  and rest next context updates. Removing completed set clears stale PR badges/
  derived stats (recompute via canonical record owner); historical saved
  session edit unchanged.
- **Persistence failure**: transactional wrapper snapshots day/lift/meta before
  mutation; mutation candidate; await local save with `requireLocal:true` /
  no false success; if failed restore snapshot exactly in memory, rerender/
  keep row, surface inline failure and no Undo bar/toast success. Android mirror
  only backup semantics from existing persistence contract; never remove an
  original set from in-memory/UI on failed save.

### 4.2 Gesture conflict matrix (to be implemented as real-browser + device checks)

| Conflict / input | Required outcome | Evidence |
| --- | --- | --- |
| Swipe left on closed row | Smooth translate, snap open, red Delete visible; no scroll | Pointer-event tests + real Chromium mouse/touch emulation; physical Android |
| Full swipe left past screen | Clamps at reveal width; never deletes automatically | Unit/browser gesture test |
| Explicit Delete tap | Calls validated removal once; row removed; Undo appears | Browser test + persistence failure injection |
| Swipe right on open row | Snaps closed; row inputs unchanged | Browser test |
| Tap elsewhere (other row/header/background/button) | Closes open row; intended target action still works (no dead first tap) | Browser test |
| Vertical scroll starting on row | No horizontal translation; page scrolls normally | Real wheel/touch scroll; scroll position assert |
| Diagonal drag | Axis lock chooses vertical if mostly vertical; no accidental open | Gesture unit/browser |
| Horizontal swipe starting on weight/reps/effort/checkbox/set number | If movement below threshold: normal tap/focus/typing works. If recognized horizontal drag: row swipes; input focus/keyboard not opened if drag; existing typed draft preserved | Browser test + physical Android keyboard/IME |
| Tap input/tick/effort after row closed | Normal focus/edit/toggle/rating; vertical/typing unaffected | Existing set-row/lg2/set-row browser checks |
| Two rows swiped | First closes before second opens; only one open | Browser test |
| Open row + open sheet/modal/Back/navigation | Row closes; sheet/Back/navigation works; no orphan open state | Browser test, Android hardware Back |
| Scroll while row open / viewport resize / 200% text | Row stays clamped within shell; no page overflow; vertical scroll works; open action remains 44px | 320/390/412/200% geometry |
| Reduced motion | No spring/transition animation; snaps states | Emulation test |
| RTL? (not currently shipped) | Use logical edges if later; no hardcoded physical left assumption beyond current LTR | Code review |
| Long press/context menu | No accidental delete; native context behavior not blocked | Device/browser |
| Android edge gesture/predictive Back | Row interior swipe doesn't fight OS edge back; hardware Back closes row/modal then navigates per navigation owner | Physical Android acceptance |
| Screen reader / switch access | Does not depend on swipe; set number + Remove set in options gives full accessible path; Delete action has name/role when exposed; focus restored | Accessibility checks/manual VoiceOver/TalkBack |
| Deleted set while rest active/paused/done | Rest state preserved per W4a, next context/rating source updated; Undo restores exact set | `rest-timer-browser-check` extension |

### 4.3 Accessibility verification

- Set number: 44×44 measured target, `aria-haspopup="dialog"`, accessible name
  `Set N options: <rest summary>`, focus-visible 2px focus ring, chevron
  `aria-hidden`.
- Effort cell: 44×44 target, button role with accessible name including current
  rating/unrated + action; numeric text, not colour-only; picker `role=dialog`
  managed modal with focus trap/Escape/Back/return focus; selected state
  `aria-pressed`.
- Swipe Delete: `Remove set` remains keyboard/screen-reader path; action only
  in tab/AT tree when revealed, or accessibility alternative; tap/touch not
  only path; undo bar `role=status`/live as existing, 44px Undo; focus return.
- Live regions: announcements for set removal/Undo and auto-completion/rest
  remain polite/alert per existing toast/undo owners; no noisy live region on
  every swipe movement.
- Text scaling 200%, 320px width, keyboard-only, reduced motion, high-contrast
  tokens, Light/Studio dark + alternate palettes if colour changes.

## 5. Bodyweight and field relevance in the table (detail)

To preserve layout alignment across mixed capability exercises:

- Build a `rowFieldPlan` from canonical exercise load class + set shape:
  - `external weighted`: set | prev | weight | value | [effort] | done
  - `unweighted bodyweight reps`: set | prev | value(REPS) | [effort] | done
  - `unweighted bodyweight time`: set | prev | value(TIME) | [effort] | done
  - `bodyweight distance/carry`: set | prev | value(DIST) | [effort] | done
  - `weighted bodyweight`: if added resistance active for row/exercise show
    weight column labelled `ADDED KG` (optional, placeholder `—`/`+`), else
    behave as bodyweight-only; added resistance can be toggled in set/exercise
    settings without losing bodyweight default for other sets.
  - `assisted bodyweight`: hide editable weight cell; either show compact
    assistance summary in the value/weight area only when active, or a read-only
    `Assisted · M` chip row; value/time + effort + done remain aligned. No
    mandatory weight.
- Each field plan uses the same outer grid/row shell and nominal control line;
  CSS uses explicit grid template per field count (not hiding inputs with CSS
  only) so keyboard tab order, ARIA names and previous labels omit hidden
  fields. Mixed exercise cards (e.g., some weighted, some bodyweight added rows)
  retain a stable header `VALUE` where needed, or row-specific accessible
  labels for hidden fields.
- Timed bodyweight default comes from metadata (`defaultShape:'time'`); existing
  legacy reps rows on those exercises keep their stored shape.
- Completion validation is driven by `loadClass` + `shaped value`:
  - bodyweight-only (reps/time/distance): no weight required; reject missing/
    invalid shape value only; warnings existing.
  - weighted external: weight required (`Enter the weight.`), zero allowed only
    if existing policy permits? Proposed: existing validation allows 0 warning
    or error? Keep existing rules except canonical class; if weighted external
    weight required, interpret 0 with caution; existing tests define bounds.
  - weighted bodyweight added resistance: blank = 0 added load acceptable in
    bodyweight mode; if explicitly added-resistance mode require a valid added
    load? Design decision: allow optional blank added resistance even when
    mode weighted-on-bodyweight but show field optional; completion succeeds
    with reps/time and no load; volume 0. This directly meets “optional added
    resistance.” Note in validation PR acceptance.
  - assisted bodyweight: no bodyweight needed for completion; band/machine
    assistance config optional; body mass only needed when applying assisted
    calculation per metadata; do not block completion with “Enter your weight”
    for assisted bodyweight if assistance uses body mass? Existing applyLoadMode
    prompts body mass; preserve where metadata `bodyMassAssistance:true`, but
    never require for bodyweight-only.
- Previous performance and progression read canonical display plan: `12 reps`
  or `0:45` only, never `0 kg × 12`; with added resistance `+5 kg × 8`; with
  external convention `20 kg each × 10 reps/leg`; past values compare like
  conventions/calc cohorts. Muscle set credits include valid bodyweight working
  sets (one paired credit per completed set); external-load tonnage excludes
  body mass.

## 6. Data implications

- **Additive state**: optional `loadModel`, `calcVersion`, `calc`, `sides`,
  `tempo` on sets; optional `exercisePrefs[key].loadModel` (nested validated
  object); new global settings keys (`effortTrackingMode`, `rateWarmupEffort`,
  `completeSetOnEffort`, `compactPairedUnilateral`) and presentation
  `settings.ui.workout.setRowHintDismissed`. No new storage keys, backend,
  account or dependencies. One `appState` remains source of truth.
- **Schema**: proposed additive schema v20 with validation for new optional
  shapes/prefs; migration does not rewrite weeks/sets/records, seeds/validates
  settings defaults if needed, preserves legacy rows untouched. Legacy resolver
  reproduces current arithmetic and labels; new sets stamp `calcVersion:2` +
  frozen `calc` on completion. Explicit correction flow only changes selected
  completed records with preview + confirmation + save/Undo. Full detail in
  [migration-and-regression.md](migration-and-regression.md).
- **Preference/history isolation**: updating global logging prefs, exercise
  defaults, rest override, metadata or templates applies to new/uncompleted
  rows only; completed records hold frozen snapshot and stored PR/record
  identity. Session actions (duplicate/insert/remove) affect today's set list +
  `liftMeta.plannedSets` only; program/routines untouched.
- **Undo/recovery**: deletion/Undo uses existing snapshot owner; transactional
  save failure preserves original; import/backup/restore merges/sanitizes new
  nested fields; Android mirror durability contract unchanged.
- **Portability**: JSON full backup preserves all fields; import validator/
  sanitizer/merge must accept, sanitize and round-trip new fields; CSV export/
  import must add convention/side/tempo/calculation-version columns and merge
  side rows without dropping; training-context emerges normalized calc facts;
  future Training Plan Portability JSON/routines/program prescriptions carry
  load-model fields and RIR targets with same schema docs/round-trip tests.

## 7. Responsive and visual alignment requirements

- Preserve current active logger breakpoints: 390/412 single-line table, 320
  and 200% text stack via existing container query. With effort column,
  external-load narrow layout stacks into:
  ```text
  SET   PREV   [RIR]  DONE
  WEIGHT (wide) VALUE
  ```
  or equivalent readable two-line grid; bodyweight narrower field plan fits in
  one line at 390 and stacks cleanly at 320/200%. No overlapping captions,
  clipping, horizontal page overflow, or row input baseline drift.
- Uniform cell geometry: all inputs/buttons in a row line have same 44px
  height, aligned top/bottom (`align-items:start` on row with cells
  `align-content:start`/fixed control line); any supporting hint is outside
  input cells in a full-width detail row/column header. Backoff hints move to
  the same detail row. This fixes all unilateral rows generically (WLC-04).
- Mixed field counts across cards keep row columns aligned within each card;
  header labels mirror actual field plan. Dynamic field headers may use two
  compact lines (e.g., `KG` / `EACH`, `REPS` / `/LEG`) to stay legible; captions
  keep fixed 12px legend exception existing behavior while data scales at 200%.
- Touch targets all ≥44×44 measured; set number chevron treatment stays quieter
  than tick; completion tick unchanged primary; 320/390/412/200%/desktop Light
  and Studio dark captured and inspected before/after.
- First-use hint and action rows wrap without overflow; swipe shell clips
  translated row but never page width; open action height equals row height and
  remains ≥44px.
- Reduced motion respected; no new gradients/decorative animation; Studio
  tokens only; contrast audit passes all 5 modes.

## 8. Acceptance criteria (key given/when/then)

| ID | Given | When | Then |
| --- | --- | --- | --- |
| AC-WLC-04 | Production BSS/open unilateral/backoff row at 320/390/412/desktop/200% Light + dark | Rendered | Weight/reps/effort/tick control tops align within 1px of shared row line; no hint overflows/clips cell; row height consistent with comparable rows; zero horizontal overflow; screenshots inspected. |
| AC-WLC-06 | Prescribed/manual/completed/incomplete/warm-up/unilateral set | Swipe left then tap red Delete | Row translates smoothly, explicit Delete only removes, one row open max; Undo restores exact original fields/order/plan/PR metadata after reload; save failure keeps original row with failure feedback; program prescription unchanged; volume/PR/progress/next/rest updated. |
| AC-WLC-07 | First active workout with hint unseen | View table, dismiss hint or use options/swipe | Hint explains set number + swipe left, dismisses and stays dismissed across reload; set number shows compact bordered/chevron affordance (unfilled), still opens options; tick remains strongest; no layout overflow. |
| AC-WLC-05 | Effort tracking RIR/RPE/Off; unrated/0/half/4+; completed and incomplete sets; auto-complete On/Off | Tap effort cell, choose/change/clear; rate during rest or options | Picker title/scale accessible; unrated ≠ 0; stored state shared across table/options/rest dock; clear works after completion; Off preserves stored; warm-up off hidden; auto-complete only valid once and starts one rest, editing does not restart rest, unperformed side never completed/rated. |
| AC-WLC-08 | BSS/dumbbell/bodyweight/barbell/assist/band sets, completed vs draft | Open set options | Only relevant scoped controls shown; no plate calculator for dumbbells; failure separate; rest row says exercise remembered and effective rest matches timer/Off works; duplicate/insert uncompleted with cleared RIR/PR/failure/side completion; Remove set accessible; focus/Back/Escape return and 44px targets pass. |
| AC-WLC-10 | Reverse Crunch/bodyweight reps, Plank/timed, Pull-Up/assisted, optional added resistance, external lift | Open workout/complete/reload | No weight field/0 kg requirement for unweighted/timed bodyweight; reps/time validation only; table fields relevant & aligned; added resistance optional via settings; body mass never external tonnage; muscle set credit/PR/previous/progression accurate; legacy data unchanged. |
| AC-WLC-02 | BSS/dumbbell each vs total, custom exercise prefs | Enter/work with both conventions, change prefs | Labels `kg each`/`kg total`/`Reps/leg` etc; BSS 800/2400; each/total same e1RM/volume, no false PR; prefs persist per exercise/custom across reload/export/import; completed history unchanged; explicit correction required for completed convention edit. |
| AC-WLC-03 | BSS paired row default; independent sides with L/R asymmetric & incomplete | Expand sides, complete one/both, reload | Default one row; independent expands only that set; per-side fields/effort/tick; partial volume only completed side; no PR/progression from incomplete; collapse shows compact summary; exact round-trip/export; alignment 320/200%. |

Physical Android requirements and the full regression matrix are in
[set-options-and-swipe.md §9](#9-physical-android-acceptance-requirements) and
[migration-and-regression.md](migration-and-regression.md#regression-matrix).

## 9. Physical Android acceptance requirements

Automated Chromium/jsdom/Android CI does not establish physical-device success.
The owner/device gate must record device model/OS/build/commit and pass/fail for:

1. Swipe-left reveal with a real finger on the owner's Android device inside the
   app/WebView: smooth horizontal translate, vertical scroll preserved, no
   accidental navigation/edge-back conflict, explicit Delete tap works, swipe
   right/tap elsewhere dismisses, only one row open, Undo restores, open Delete
   meets touch target in both themes and with large text.
2. Horizontal swipe starting on weight/reps/effort fields and checkboxes: no
   accidental number change, no cursor/keyboard theft when tapping, keyboard
   opens normally on tap; numeric `inputmode` and `enterkeyhint` behavior intact.
3. Set number button opens set options; native Back closes options sheet/row;
   focus/scroll returns to exact set row; accessibility/TalkBack reaches Remove
   set without gesture.
4. Bodyweight reps-only and timed rows: no numeric weight keyboard for omitted
   field; time input works; keyboard/nav insets keep field and tick reachable;
   previous/target labels intact at large text.
5. Effort picker, done tick, rest timer, auto-complete-on-rating start rest once,
   editing rating does not restart rest; rest dock + Undo bar clear nav/safe area
   on three-button and gesture navigation devices.
6. Light/Studio dark and 320/390/412/200% text; rotation/resume, offline
   reload, process death/reopen draft, failed local save behavior where testable.
7. Existing G5 rest-alert/reminder behavior and Android mirror restore remain
   intact; no regression to notifications/permissions/signing.

Automated Android CI (Gradle tests/debug assemble) remains additional, not a
substitute for the physical checklist. Mark physical items **NOT RUN** until
done, and report them as outstanding after each PR.
