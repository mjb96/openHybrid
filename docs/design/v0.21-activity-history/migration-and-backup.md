# Schema v21, IndexedDB v4 and backup contract (v0.21.0)

## State schema v20 → v21 (additive only)

`js/state/migrations.js` appends a v20 → v21 forward migration that creates
three optional top-level maps only when missing/invalid:

```js
state.activityTitles = {};          // activityKey -> { title, updatedAt }
state.activityRecordings = {};      // recordingId -> compact FIT summary + links
state.activityTypeOverrides = {};   // reserved additive type overrides
```

Existing `weeks`/`runs`/`runSessions`/`lifts`/`routes`/`photos`, programme
identity, activation identity, training data, settings and old exports are
never rewritten by the migration. `validateImport` sanitizes names/recordings
at the file boundary:

- **Titles:** NFC + whitespace/control normalization, 1–80 code points, bounded
  key map; invalid/hostile entries (`__proto__`, empty/overlong, non-string)
  are reported in `dropped` and omitted.
- **Recordings:** deterministic id `fit_<8..32 hex>`, valid start timestamp,
  `YYYY-MM-DD` local date, bounded typed numeric fields, bounded warnings /
  device / stream summary / session arrays, valid activity links; unknown
  structures dropped and reported. Recording summaries never contain sample
  arrays.
- **Activity type overrides:** canonical type ids only.
- **Week metadata:** `recordingId`/`attachedRecordingId` must match
  `fit_<hex>`; invalid values are removed and reported. `activityType` normalized;
  unknown `activityClass` removed.

## IndexedDB v4 — `HybridTrainingDB.activityStreams`

`js/db.js` bumps `DB_VERSION` from 3 to 4 and adds keyPath `id` object store
`activityStreams` inside the existing upgrade transaction. v1→v2 route
migration and `runMaps`/`routes`/`photos` stores are untouched; tests open a
legacy v3 database with a photo blob, trigger the v4 upgrade through the public
API and assert the photo survives while streams work.

Streams are keyed by recording id (`fit_<hex>`) and hold:
`samples`, `laps`, `sessions`, `events`, `pauses`, `sets`, `lengths`,
`workouts`, `workoutSteps`, `developerFields`, `hrZones`, `routeCoordinates`,
`meta`. APIs: `saveActivityStream`, `getActivityStream`, `deleteActivityStream`,
`putActivityStreams`, `getAllActivityStreams`, `replaceActivityStreams`,
`pruneActivityStreams`.

- All writes resolve only after the transaction completes; a failure returns
  `{ ok: false }`/`false`, never a false success.
- `getAllActivityStreams` rejects when IndexedDB is unavailable/open fails/aborts
  so a backup cannot silently omit sensor streams.
- `putActivityStreams` with records fails if IndexedDB is unavailable or any
  record is invalid.

### Import commit ordering and rollback

`commitFitImportActions` (`js/portability/import-fit.js`):

1. Runs the plan against a detached working copy of state; validation/preview
   failures become explicit result rows.
2. For `update`/`replace` (including alternate-export targets) it reads the
   prior saved stream before mutation and reconciles through
   `js/activities/recording-reconcile.js`: merge mode unions samples by
   timestamp, keeps existing values/channels/laps/sets/events/route/metadata on
   overlap or conflict and adds only incoming-only data/channels; replace mode
   is the explicit destructive sensor-data replacement. Previews detect
   conflicts/summary richness, alternate exports default to `skip`, and
   destructive `replace` is only available when offered and explicitly chosen.
   Titles, notes, classification overrides, attachment/link identity and logged
   workout/run/exercise evidence are preserved in both modes.
3. Writes new/updated streams to IndexedDB first, capturing prior stream bytes;
   a failed write aborts **before** any state mutation and attempts rollback.
4. Replaces live state from the working copy, then calls the save callback.
   A failed/throwing state save restores the prior state and prior stream bytes
   (or deletes newly created streams).
5. Rollback failures are reported honestly: `rollbackFailed`, `rollbackErrors`
   (per recording id/operation) and an explicit error message state that sensor
   data rollback also failed, so a failed import never silently claims complete
   restoration. `results` still carries per-action failures.
6. After successful state save, removes streams for replaced recordings and
   prunes unreferenced recording streams; cleanup failures report
   `cleanupFailed`/`cleanupErrors`, not hidden.

Classification reconciliation is shared by the editor and reimport paths
(`reconcileRecordingType`): standalone ids/custom titles move between
`run:`/`strength:`/`activity:`; owned run-session projections are created,
updated or removed so run totals cannot keep stale records; strength
`gymStats` stay consistent without overwriting logged lifts/notes; attached
recordings preserve their existing workout link and logged evidence. The
unmodified heatmap files remain outside this migration/import contract.

Standalone activity deletion snapshots the archived week + recording summary +
custom title; Undo restores state while retaining the stream; only the Undo
finalize callback deletes the stream. Detach removes the link/summary and stream
while preserving all logged sets/notes/dates.

## Export envelope v4 additions

`wrapExport(state, routePayload, meta)` continues to produce format
`openhybrid-export`, envelope version 4, with existing `routes`/`routeRecords`/
`routeCoverage`, and now adds:

```json
"activityStreams": [ /* sanitized stream records */ ],
"activityStreamsCoverage": {
  "complete": true,
  "count": 1,
  "reason": "complete-stream-read"
}
```

`meta.streamRead = { complete: true, count }` is affirmative evidence from the
owner of the complete IndexedDB stream read (`buildCompleteBackup`). Coverage is
only complete when the read count matches the input/sanitized count, sanitizer
made zero drops and zero repairs. `buildCompleteBackup` refuses to write a
backup when routes or streams cannot be read or validation changes counts.
Node tests without IndexedDB may inject `getStreams` (or, for route-only tests,
absence of IndexedDB yields an empty stream array); browser/Android
`indexedDB` absence fails closed.

`parseImport` returns:

- `activityStreams`: sanitized bounded records
- `activityStreamScope`: `{ present, verified, complete, count, reason }`
  (`complete-stream-read`, `stream-repairs`, `missing-coverage`,
  `invalid-payload`, `absent`, `legacy-state`)
- `activityStreamIssues` / `activityStreamDropCount` for repair reporting.

Streams sanitization is whitelist-based: sample numeric fields range-checked
(timestamp, elapsed/timer, HR, lat/lng, altitude, speed, distance, cadence,
power, temperature, respiration, running mechanics, grade, vertical speed,
grit/flow/stamina, motor power, battery, performance condition); bounded
developer keys; laps/sessions/events/pauses/sets/lengths/workouts/steps/
developer metadata re-typed; route points bounded (≤200,000 valid pairs);
string lengths bounded; total streams ≤2,000 and samples ≤250,000 per stream
under standard limits. Invalid/duplicate streams are dropped with issues.

## Restore and merge behaviour (`js/settings.js`)

- **Replace:** training state commit happens first (existing architecture), then
  routes as before. If the envelope's `activityStreamScope.verified` is true,
  `replaceActivityStreams(referenced streams for restored state)` writes that
  exact set (verified-empty clears local streams). If scope is not verified
  (`absent`, `legacy-state`, `stream-repairs`, `missing-coverage`) local sensor
  streams are preserved and the outcome sheet explains why. Stream failure is a
  clearly reported warning ("sensor streams could not be restored; re-import or
  restore previous copy"), never a silent complete restore.
- **Merge:** keeps existing local streams, adds incoming streams only for
  recordings present in the merged state and not already stored locally, writes
  via `putActivityStreams`, then prunes streams whose recording id is not
  referenced by the merged state. Failures are reported as a warning.
- **Legacy backups** (no `activityStreams` field) still import with
  `activityStreamScope.reason === 'absent'`; on Replace local streams are kept.
- **Snapshots:** `buildCompleteBackup` includes streams; state-only fallback
  snapshot remains only if IndexedDB read fails (documented as incomplete for
  routes/streams).
- **Pre-import validation dropped list:** includes stream/recording/title
  repairs so the import outcome sheet accounts for them.

## Route portability hazard fixed

Old FIT routes used `week: 'arch:fit:<timestamp>'` and new standalone FIT
recordings use `week: 'arch:fit:fit_<hash>'`. `sanitizeRouteRecords` previously
required `/^\d+$/`, so a complete backup of a device with a FIT route failed.
The accepted week grammar is now numeric week keys, `arch:[A-Za-z0-9._:-]+`, or
safe `[A-Za-z][A-Za-z0-9._:-]*` tokens (≤160 chars); unsafe path/traversal
characters remain rejected. Tests cover archived FIT route round-trip and
rejection of `arch:fit:../evil`.

## Cleanup and performance

- Imports/detach/delete prune unreferenced streams; replacements delete the
  replaced recording's stream after state commit.
- Schema v21 adds only empty maps to legacy states; existing load/backup tests
  and sample fixture were updated to schema 21.
- Very large 3-hour 1 Hz FIT stream parses fully (10,800 samples, ~0.3 s local)
  with compact summaries in appState; chart rendering downsamples to bounded
  actual samples (≤~480 points) preserving min/max peaks and a bounded data
  table, so long histories stay responsive.
