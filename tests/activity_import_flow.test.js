// =============================================================================
// FIT IMPORT FLOW — preview, duplicate/reimport, attach/enrich/detach, atomic
// stream+state commit, rollback, cleanup and backup/merge integrity.
// =============================================================================
import 'fake-indexeddb/auto';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { requiredFitFixtures } from '../scripts/lib/fit-fixture.mjs';
import {
  parseFitFiles, previewFitItems, buildFitImportPlan, commitFitImportActions,
  summarizeFitImportResult,
} from '../js/portability/import-fit.js';
import {
  findImportMatches, applyAttachRecording, applyLegacyEnrichment, detachRecording,
  deleteStandaloneRecordingActivity, restoreStandaloneRecordingActivity,
  setRecordingActivityType, getRecording, recordingForActivity,
} from '../js/activities/recordings.js';
import { buildActivityHistory } from '../js/activities/model.js';
import { collectRunningHistory } from '../js/analytics/running-detail.js';
import {
  getAllActivityStreams, getActivityStream, saveActivityStream, deleteActivityStream,
} from '../js/db.js';
import { validateImport } from '../js/state/import-validate.js';
import { mergeStates } from '../js/state/import-merge.js';
import { CURRENT_SCHEMA_VERSION } from '../js/state/migrations.js';

const DB_NAME = 'HybridTrainingDB';
const fx = requiredFitFixtures();
const asFile = (fixture, name = fixture.name) => ({
  name, size: fixture.buffer.byteLength,
  async arrayBuffer() { return fixture.buffer.buffer.slice(fixture.buffer.byteOffset, fixture.buffer.byteOffset + fixture.buffer.byteLength); },
});
const parsedOf = async (...keys) => parseFitFiles(keys.map((key) => asFile(fx[key], fx[key].name)));

function delDb() {
  return new Promise((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve(); req.onerror = () => resolve(); req.onblocked = () => resolve();
  });
}
function emptyState(weeks = {}) {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION, currentWeek: '1', activeActivationId: 'act_1',
    settings: { weightUnit: 'kg', distanceUnit: 'km' },
    weeks, activityTitles: {}, activityRecordings: {}, activityTypeOverrides: {},
  };
}

beforeEach(async () => { await delDb(); });

test('import preview shows classification/duplicates/matches and never auto-attaches', async () => {
  const state = emptyState();
  const first = await parsedOf('f45', 'running', 'cycling', 'unknownSport');
  const preview = previewFitItems(state, first);
  assert.equal(preview.length, 4);
  assert.ok(preview.every((item) => item.status === 'ready' && !item.duplicate && item.defaultMode === 'new'));
  assert.deepEqual(preview.map((item) => item.selectedType), ['hiit', 'running', 'cycling', 'other']);
  assert.deepEqual(preview[0].options.map((option) => option.value), ['new']);
  const actions = buildFitImportPlan(preview, {});
  assert.equal(actions.length, 4);
  assert.ok(actions.every((action) => action.kind === 'new'));
  const result = await commitFitImportActions(state, actions, { saveState: async () => true });
  assert.equal(result.ok, true);
  assert.deepEqual(result.counts, { imported: 4, updated: 0, attached: 0, enriched: 0, skipped: 0, failed: 0 });
  assert.equal(result.writtenStreams, 4);
  assert.equal(summarizeFitImportResult(result), 'FIT import: 4 added');
  const rows = buildActivityHistory(state);
  assert.equal(rows.length, 4);
  assert.ok(rows.every((row) => row.origin === 'imported' && row.source === 'fit'));
  assert.equal(rows.find((row) => row.activityType === 'hiit').title, 'F45 Hollywood');
  assert.equal(rows.find((row) => row.activityType === 'walking'), undefined);
  assert.equal(rows.find((row) => row.activityType === 'cycling').kind, 'activity');
  // Streams live only in IndexedDB; appState summary JSON has no sample arrays.
  assert.equal((await getAllActivityStreams()).length, 4);
  const stateJson = JSON.stringify(state);
  assert.equal(stateJson.includes('"samples"'), false);
  assert.ok(stateJson.length < 100_000, 'appState stores summaries only');
});

test('duplicate re-import offers skip/update and never creates a duplicate row or double count', async () => {
  const state = emptyState();
  const parsed = await parsedOf('running');
  const preview = previewFitItems(state, parsed);
  const created = await commitFitImportActions(state, buildFitImportPlan(preview, {}), { saveState: async () => true });
  assert.equal(created.totalChanged, 1);
  const rowsBefore = buildActivityHistory(state);
  const runHistoryBefore = collectRunningHistory(state).records;
  assert.equal(rowsBefore.length, 1);
  assert.equal(runHistoryBefore.length, 1);
  assert.equal(runHistoryBefore[0].distanceKm, 6);

  const reimportPreview = previewFitItems(state, parsed);
  assert.equal(reimportPreview[0].duplicate, true);
  assert.equal(reimportPreview[0].defaultMode, 'skip');
  assert.deepEqual(reimportPreview[0].options.map((option) => option.value), ['skip', 'update']);
  const skipResult = await commitFitImportActions(state, buildFitImportPlan(reimportPreview, {}), { saveState: async () => true });
  assert.equal(skipResult.ok, true);
  assert.equal(skipResult.totalChanged, 0);
  assert.equal(skipResult.counts.skipped, 1);
  assert.equal(summarizeFitImportResult(skipResult), 'FIT import: 1 skipped');

  const item = reimportPreview[0];
  const updateActions = buildFitImportPlan(reimportPreview, { [item.key]: { mode: 'update' } });
  assert.equal(updateActions[0].kind, 'update');
  const updated = await commitFitImportActions(state, updateActions, { saveState: async () => true });
  assert.equal(updated.ok, true);
  assert.equal(updated.counts.updated, 1);
  assert.equal(buildActivityHistory(state).length, 1);
  const recordings = Object.values(state.activityRecordings);
  assert.equal(recordings.length, 1);
  assert.equal(recordings[0].attachmentKind, 'standalone');
  assert.equal(getRecording(state, recordings[0].id).id, recordings[0].id);
  assert.equal((await getAllActivityStreams()).length, 1);
  assert.equal(state.weeks['arch:fit:' + recordings[0].id].runSessions.sat.length, 1);
  assert.equal(collectRunningHistory(state).records.length, 1);
});

test('import-time custom workout name and classification override store custom metadata without changing FIT provenance', async () => {
  const state = emptyState();
  const parsed = await parsedOf('walking');
  const preview = previewFitItems(state, parsed);
  const item = preview[0];
  const actions = buildFitImportPlan(preview, {
    [item.key]: { mode: 'new', activityType: 'hiking', title: '  Harbour foreshore 🥾  ' },
  });
  const result = await commitFitImportActions(state, actions, { saveState: async () => true });
  assert.equal(result.ok, true);
  const row = buildActivityHistory(state)[0];
  assert.equal(row.title, 'Harbour foreshore 🥾');
  assert.equal(row.activityType, 'hiking');
  assert.equal(row.kind, 'activity');
  const rec = Object.values(state.activityRecordings)[0];
  assert.equal(rec.activityType, 'hiking');
  assert.equal(rec.detectedActivityType, 'walking');
  assert.equal(rec.activityTypeSource, 'user');
  assert.equal(rec.recordedSport, 'walking');
  assert.equal(rec.originalTitle, 'Evening Recovery Run', 'source title stays separable from custom name');
  const actions2 = buildFitImportPlan(preview, { [item.key]: { mode: 'new', title: 'x'.repeat(120) } });
  assert.equal(actions2[0].kind, 'error');
  assert.match(actions2[0].error, /80 characters/);
});

test('uploading a FIT file can attach to an existing same-date strength workout with no second History row', async () => {
  const state = emptyState({
    '1': {
      activationId: 'act_1', source: 'manual', dates: { tue: '2026-12-15' },
      lifts: { tue: { Squat: [{ c: true, w: '100', r: '5' }] } }, liftOrder: { tue: ['Squat'] }, liftMeta: { tue: {} },
      gymStats: { tue: { time: '45:00', avgHR: '120' } }, notes: { tue: '' }, gymRpe: { tue: '' },
      runs: {}, runSessions: {},
    },
  });
  const parsed = await parsedOf('f45');
  const preview = previewFitItems(state, parsed);
  const item = preview[0];
  assert.equal(item.duplicate, false);
  assert.equal(item.matches.length, 1);
  assert.equal(item.matches[0].kind, 'strength');
  assert.equal(item.matches[0].activityId, 'strength:1:tue');
  assert.ok(item.options.some((option) => option.value === 'attach:0'));
  assert.equal(item.defaultMode, 'new', 'attachment is never auto-selected');
  const actions = buildFitImportPlan(preview, { [item.key]: { mode: 'attach:0' } });
  const result = await commitFitImportActions(state, actions, { saveState: async () => true });
  assert.equal(result.ok, true);
  assert.equal(result.counts.attached, 1);
  const rows = buildActivityHistory(state);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, 'strength:1:tue');
  assert.equal(rows[0].recordingId, item.recording.id);
  assert.equal(rows[0].workingSets, 1);
  assert.equal(rows[0].volume, 500);
  assert.equal(state.weeks['1'].lifts.tue.Squat[0].w, '100', 'OpenHybrid-confirmed set untouched');
  assert.equal(state.weeks['1'].attachedRecordingId, item.recording.id);
  const rec = getRecording(state, item.recording.id);
  assert.equal(rec.attachmentKind, 'supplementary');
  assert.equal(rec.linkedActivityId, 'strength:1:tue');
  assert.equal(rec.standaloneActivityId, null);
  assert.equal(recordingForActivity(state, 'strength:1:tue').id, item.recording.id);
  assert.equal((await getAllActivityStreams()).length, 1);
  // Detach clears only the sensor link and keeps the logged strength workout.
  const detached = detachRecording(state, item.recording.id);
  assert.equal(detached.ok, true);
  assert.equal(detached.deleteStream, true);
  assert.equal(getRecording(state, item.recording.id), null);
  assert.equal(state.weeks['1'].attachedRecordingId, undefined);
  const after = buildActivityHistory(state);
  assert.equal(after.length, 1);
  assert.equal(after[0].recordingId, null);
  assert.equal(after[0].workingSets, 1);
  assert.equal(state.weeks['1'].lifts.tue.Squat[0].w, '100');
});

test('run-session attachment links the exact session and replaces a previous sensor recording cleanly', async () => {
  const start = fx.running.start;
  const state = emptyState({
    '1': {
      activationId: 'act_1', dates: { sat: '2026-12-12' }, lifts: { sat: {} }, gymStats: { sat: {} },
      runs: {}, runSessions: { sat: [{ sessionId: 'run_a', source: 'manual', localDate: '2026-12-12', startTs: start, dist: '5.80', time: '29:00', type: 'run', splits: [] }] },
    },
  });
  const parsed = await parsedOf('running');
  const item = previewFitItems(state, parsed)[0];
  assert.equal(item.matches[0].activityId, 'run:run_a');
  const first = await commitFitImportActions(state, buildFitImportPlan([item], { [item.key]: { mode: 'attach:0' } }), { saveState: async () => true });
  assert.equal(first.counts.attached, 1);
  let rows = buildActivityHistory(state);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, 'run:run_a');
  assert.equal(rows[0].recordingId, item.recording.id);
  assert.equal(state.weeks['1'].runSessions.sat[0].recordingId, item.recording.id);
  assert.equal(state.weeks['1'].runSessions.sat[0].dist, '5.80', 'logged distance is not overwritten');
  assert.equal(state.weeks['1'].runSessions.sat[0].avgHR, 145, 'missing HR field filled from recording');
  // Attach a different recording id to the same run session: old recording+stream cleaned.
  const secondRec = await importRecording('cycling');
  const attachResult = applyAttachRecording(state, secondRec.recording, { weekKey: '1', day: 'sat', kind: 'run', sessionId: 'run_a', activityId: 'run:run_a' }, { stream: secondRec.stream });
  assert.equal(attachResult.ok, true);
  assert.equal(attachResult.replacedRecordingId, item.recording.id);
  assert.equal(getRecording(state, item.recording.id), null);
  rows = buildActivityHistory(state);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].recordingId, secondRec.recording.id);
  assert.equal(state.weeks['1'].runSessions.sat[0].dist, '5.80');
});

test('legacy imported FIT week can be enriched without adding a second row or double-counting runs', async () => {
  const parsed = await parsedOf('running');
  const recording = previewFitItems(emptyState(), parsed)[0].recording;
  const state = emptyState({
    'arch:fit:1700000000': {
      sessionId: 'run_fit_old', source: 'fit-import', sessionTitle: 'Imported Run',
      dates: { sat: '2026-12-12' }, lifts: { sat: {} }, gymStats: { sat: {} },
      runs: { sat: { sessionId: 'run_fit_old', dist: '6.00', time: '30:00' } },
      runSessions: { sat: [{ sessionId: 'run_fit_old', source: 'fit', localDate: '2026-12-12', startTs: recording.startTs, dist: '6.00', time: '30:00', type: 'run', splits: [] }] },
    },
  });
  const preview = previewFitItems(state, parsed)[0];
  assert.equal(preview.matches.length, 1);
  assert.equal(preview.matches[0].weekSource, 'fit-import');
  assert.ok(preview.options.some((option) => option.value === 'enrich:0' && /Enrich/.test(option.label)));
  assert.deepEqual(preview.options.map((option) => option.value), ['new', 'enrich:0']);
  const actions = buildFitImportPlan([preview], { [preview.key]: { mode: 'enrich:0' } });
  const result = await commitFitImportActions(state, actions, { saveState: async () => true });
  assert.equal(result.ok, true);
  assert.equal(result.counts.enriched, 1);
  const rows = buildActivityHistory(state);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, 'run:run_fit_old');
  assert.equal(rows[0].recordingId, recording.id);
  assert.equal(rows[0].title, 'Imported Run');
  assert.equal(collectRunningHistory(state).records.length, 1, 'no duplicate run metric record');
  const rec = getRecording(state, recording.id);
  assert.equal(rec.attachmentKind, 'legacy');
  assert.equal(rec.legacyEnriched, true);
  assert.equal(state.weeks['arch:fit:1700000000'].attachedRecordingId, recording.id);
});

test('a failed IndexedDB stream write aborts before state changes; a failed state save rolls back state and streams', async () => {
  const parsed = await parsedOf('running');
  const preview = previewFitItems(emptyState(), parsed);
  const plan = buildFitImportPlan(preview, {});
  const blocked = emptyState();
  await saveActivityStream({ id: 'fit_keepstream000001', samples: [{ timestamp: 1 }], recordingId: 'fit_keepstream000001' });
  const beforeBlocked = JSON.stringify(blocked);
  const failedWrite = await commitFitImportActions(blocked, plan, {
    saveState: async () => true,
    putStreams: async () => ({ ok: false, written: 0 }),
  });
  assert.equal(failedWrite.ok, false);
  assert.equal(failedWrite.reason, 'stream-save-failed');
  assert.equal(JSON.stringify(blocked), beforeBlocked);
  assert.equal((await getActivityStream(plan[0].recording.id)), null);
  assert.equal((await getAllActivityStreams()).length, 1, 'existing stream untouched');

  const state = emptyState();
  const before = JSON.stringify(state);
  const failedSave = await commitFitImportActions(state, plan, { saveState: async () => false });
  assert.equal(failedSave.ok, false);
  assert.equal(failedSave.reason, 'state-save-failed');
  assert.equal(JSON.stringify(state), before, 'appState restored after save failure');
  assert.equal(await getActivityStream(plan[0].recording.id), null, 'newly written stream rolled back');
  // Existing recording update rollback restores the previous stream bytes.
  const ok = await commitFitImportActions(state, buildFitImportPlan(previewFitItems(state, parsed), {}), { saveState: async () => true });
  assert.equal(ok.ok, true);
  const id = plan[0].recording.id;
  const existingStream = await getActivityStream(id);
  assert.ok(existingStream);
  const updatePreview = previewFitItems(state, await parsedOf('running'));
  const updatePlan = buildFitImportPlan(updatePreview, { [updatePreview[0].key]: { mode: 'update' } });
  updatePlan[0].stream = { ...updatePlan[0].stream, samples: updatePlan[0].stream.samples.slice(0, 5) };
  const failedUpdate = await commitFitImportActions(state, updatePlan, { saveState: async () => false });
  assert.equal(failedUpdate.ok, false);
  assert.equal((await getActivityStream(id)).samples.length, existingStream.samples.length);
  assert.equal(Object.values(state.activityRecordings)[0].streamSummary.sampleCount, existingStream.samples.length);
});

test('deleting a standalone imported activity is undoable in state and removes only its own stream after finalize', async () => {
  const state = emptyState();
  const parsed = await parsedOf('f45', 'running');
  const preview = previewFitItems(state, parsed);
  await commitFitImportActions(state, buildFitImportPlan(preview, {}), { saveState: async () => true });
  const rows = buildActivityHistory(state);
  const row = rows.find((entry) => entry.kind === 'activity');
  const recording = getRecording(state, row.recordingId);
  const snapshot = deleteStandaloneRecordingActivity(state, row.week, row.day, row.id);
  assert.equal(snapshot.ok, true);
  assert.equal(getRecording(state, recording.id), null);
  assert.equal(state.weeks[row.week], undefined);
  assert.equal(buildActivityHistory(state).some((entry) => entry.id === row.id), false);
  assert.equal((await getActivityStream(recording.id)) !== null, true, 'stream retained during Undo window');
  assert.equal(restoreStandaloneRecordingActivity(state, snapshot.snapshot), true);
  const restored = buildActivityHistory(state).find((entry) => entry.id === row.id);
  assert.equal(restored.title, 'F45 Hollywood');
  assert.equal((await getAllActivityStreams()).length, 2);
  // After the Undo window the caller deletes the stream; the other activity stays intact.
  await deleteActivityStream(recording.id);
  assert.equal(await getActivityStream(recording.id), null);
  assert.equal((await getAllActivityStreams()).length, 1);
});

test('changing a standalone recording type moves it to the right History family and keeps its custom name', async () => {
  const state = emptyState();
  const parsed = await parsedOf('running');
  const preview = previewFitItems(state, parsed);
  await commitFitImportActions(state, buildFitImportPlan(preview, {}), { saveState: async () => true });
  const rec = Object.values(state.activityRecordings)[0];
  const row = buildActivityHistory(state)[0];
  state.activityTitles[row.id] = { title: 'Actually a ride', updatedAt: 1 };
  const changed = setRecordingActivityType(state, rec.id, 'cycling');
  assert.equal(changed.ok, true);
  assert.equal(changed.previousActivityId, 'run:fit_' + rec.id.slice(4));
  const rows = buildActivityHistory(state);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, `activity:${rec.id}`);
  assert.equal(rows[0].kind, 'activity');
  assert.equal(rows[0].activityType, 'cycling');
  assert.equal(rows[0].title, 'Actually a ride');
  assert.equal(rows[0].recordingId, rec.id);
  assert.equal(currentRunSessions(state), 0, 'correcting away from run removes the run-session projection');
  assert.equal(collectRunningHistory(state).records.length, 0, 'corrected ride never counts as a run');
  // Changing back to a trail run restores a run row and keeps the title.
  setRecordingActivityType(state, rec.id, 'trail_running');
  const back = buildActivityHistory(state)[0];
  assert.equal(back.kind, 'run');
  assert.equal(back.id, `run:${rec.id}`);
  assert.equal(back.title, 'Actually a ride');
  assert.equal(back.activityType, 'trail_running');
  assert.equal(currentRunSessions(state), 1);
});

function currentRunSessions(state) {
  return Object.values(state.weeks).reduce((sum, week) => sum + Object.values(week.runSessions || {}).reduce((n, list) => n + (Array.isArray(list) ? list.length : 0), 0), 0);
}

async function importRecording(key) {
  const parsed = await parsedOf(key);
  return previewFitItems(emptyState(), parsed)[0];
}

test('recordings round-trip through import validation and backup merge, and hostile recordings are dropped', async () => {
  const state = emptyState();
  const parsed = await parsedOf('f45', 'strengthSets');
  await commitFitImportActions(state, buildFitImportPlan(previewFitItems(state, parsed), {}), { saveState: async () => true });
  const checked = validateImport(JSON.parse(JSON.stringify(state)), { currentSchemaVersion: CURRENT_SCHEMA_VERSION });
  assert.equal(checked.ok, true);
  assert.equal(Object.keys(checked.state.activityRecordings).length, 2);
  assert.equal(checked.dropped.length, 0);
  const other = emptyState();
  const parsed2 = await parsedOf('cycling');
  await commitFitImportActions(other, buildFitImportPlan(previewFitItems(other, parsed2), {}), { saveState: async () => true });
  const merged = mergeStates(state, other).state;
  assert.equal(Object.keys(merged.activityRecordings).length, 3);
  assert.ok(Object.keys(merged.weeks).filter((key) => key.startsWith('arch:fit:')).length === 3);
  const hostile = JSON.parse(JSON.stringify(state));
  hostile.activityRecordings.bad = { id: 'bad', title: 'nope', startTs: -1 };
  hostile.activityRecordings.fit_0000000000000000 = {
    id: 'fit_0000000000000000', title: 'Bad start', startTs: -5, localDate: 'not-a-date',
  };
  const cleaned = validateImport(hostile, { currentSchemaVersion: CURRENT_SCHEMA_VERSION });
  assert.equal(cleaned.ok, true);
  assert.equal(cleaned.state.activityRecordings.bad, undefined);
  assert.equal(cleaned.state.activityRecordings.fit_0000000000000000, undefined);
  assert.ok(cleaned.dropped.some((entry) => entry.kind === 'activity recording'));
});
