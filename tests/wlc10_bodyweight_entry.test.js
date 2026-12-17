// =============================================================================
// WLC-10 — bodyweight set entry without a mandatory Weight field.
//
// Reverse Crunch (reps) and Plank (duration) are the reproduced failures:
// metadata classifies both as bodyweight-only, but the logger used to render a
// Weight input and reject a blank weight. These tests pin the metadata-driven
// field plan, validation, completed-record volume/history and the preserved
// added-resistance/assisted/external-load paths.
// =============================================================================
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExerciseCard, buildSetRow } from '../js/templates.js';
import {
  catalogueLoadModel, stampCompletedSet,
} from '../js/exercises/load-model.js';
import {
  isBodyweightExercise, loadModeShowsWeight, resolvedLoadMode,
} from '../js/workout/load-mode.js';
import {
  defaultSetModeForExercise, effectiveSetMode,
} from '../js/workout/set-shape.js';
import { previousSetLabel, validateSetEntry } from '../js/workout/set-entry.js';
import {
  isValidWorkingSet, setSummary, setVolume,
} from '../js/set-utils.js';
import { calculateSet } from '../js/workout/set-calculator.js';
import { buildSessionRecap, renderSessionRecapHTML } from '../js/session-recap.js';
import { buildActivityHistory } from '../js/activities/model.js';
import { exercisePerformanceHistory } from '../js/workout/exercise-history.js';
import { buildSessionMuscles } from '../js/home/session-muscles.js';
import { strengthDayStats } from '../js/analytics/weekly-aggregate.js';
import { bestRecordForSession, isRecord, previousComparableRecord, recordKindForSet } from '../js/strength/records.js';
import { validateImport } from '../js/state/import-validate.js';
import { mergeStates } from '../js/state/import-merge.js';
import { buildShareStudioModel, formatShareSet } from '../js/share/studio-model.js';
import { previousValueFill } from '../js/workout/previous-values.js';
import { prescriptionForSets, routineSourceWeek } from '../js/routines/model.js';

const settings = () => ({ settings: { weightUnit: 'kg', distanceUnit: 'km' } });

function completed(set, name) {
  return stampCompletedSet({ ...set, c: true }, name, settings());
}

test('Reverse Crunch: reps alone validate, the row omits Weight, and completed work is zero-tonnage history', () => {
  const name = 'Reverse Crunch';
  const model = catalogueLoadModel(name);
  assert.equal(model.loadClass, 'bodyweight-only');
  assert.equal(isBodyweightExercise(name), true);
  assert.equal(resolvedLoadMode({}, name), 'bodyweight');
  assert.equal(defaultSetModeForExercise(name), 'reps');

  const html = buildSetRow({}, 0, name, null, 'kg', name, 82);
  assert.match(html, /set-row--no-weight/);
  assert.match(html, /input-reps-node/);
  assert.match(html, /data-load-mode="bodyweight"/);
  assert.doesNotMatch(html, /input-weight-node/, 'unweighted Reverse Crunch must omit the Weight field');

  const verdict = validateSetEntry({ weight: '', reps: '12', mode: 'reps', loadMode: 'bodyweight' });
  assert.equal(verdict.ok, true);
  assert.equal(verdict.firstErrorField, null);

  const stored = completed({ w: '', r: '12', mode: 'reps', loadMode: 'bodyweight', bw: true }, name);
  const calc = calculateSet(stored);
  assert.equal(stored.calcVersion, 2);
  assert.equal(calc.model.loadClass, 'bodyweight-only');
  assert.equal(calc.model.loadMode, 'bodyweight');
  assert.equal(calc.workingSets, 1);
  assert.equal(calc.totalReps, 12);
  assert.equal(calc.volumeKg, 0);
  assert.equal(calc.externalVolumeKg, 0);
  assert.equal(calc.e1rm.value, 0);
  assert.equal(isValidWorkingSet(stored), true);
  assert.equal(setVolume(stored), 0);
  assert.equal(setSummary(stored), '12 reps');
  assert.equal(previousSetLabel(stored, 'kg').text, 'Last 12 reps');

  const reloaded = JSON.parse(JSON.stringify(stored));
  assert.deepEqual(reloaded, stored);
  assert.equal(setVolume(reloaded), 0);
  assert.doesNotMatch(buildSetRow(reloaded, 0, name, null, 'kg', name, 82), /input-weight-node/);
});

test('Plank: duration alone validates, the row omits Weight and defaults to Time', () => {
  const name = 'Plank';
  const model = catalogueLoadModel(name);
  assert.equal(model.loadClass, 'bodyweight-only');
  assert.equal(model.defaultShape, 'time');
  assert.equal(isBodyweightExercise(name), true);
  assert.equal(resolvedLoadMode({}, name), 'bodyweight');
  assert.equal(defaultSetModeForExercise(name), 'time');
  assert.equal(effectiveSetMode({}, name, settings()), 'time');

  const html = buildSetRow({}, 0, name, null, 'kg', name, 82, null, null, null, null, 'time');
  assert.match(html, /set-row--no-weight/);
  assert.match(html, /input-time-node/);
  assert.doesNotMatch(html, /input-weight-node/, 'unweighted Plank must omit the Weight field');
  assert.doesNotMatch(html, /input-reps-node/);

  const verdict = validateSetEntry({ weight: '', value: '45', mode: 'time', loadMode: 'bodyweight' });
  assert.equal(verdict.ok, true);
  assert.equal(verdict.firstErrorField, null);

  const stored = completed({ w: '', r: '', sec: 45, mode: 'time', loadMode: 'bodyweight', bw: true }, name);
  const calc = calculateSet(stored);
  assert.equal(stored.calcVersion, 2);
  assert.equal(calc.model.loadClass, 'bodyweight-only');
  assert.equal(calc.shape, 'time');
  assert.equal(calc.workingSets, 1);
  assert.equal(calc.seconds, 45);
  assert.equal(calc.volumeKg, 0);
  assert.equal(calc.e1rm.value, 0);
  assert.equal(isValidWorkingSet(stored), true);
  assert.equal(setVolume(stored), 0);
  assert.equal(setSummary(stored), '45');
  assert.equal(previousSetLabel(stored, 'kg').text, 'Last 45');
});

test('History recap shows completed bodyweight sets as work with no body-mass/0 kg tonnage', () => {
  const state = {
    ...settings(),
    activeProgramId: 'hybrid_engine',
    weeks: {
      '1': {
        dates: { mon: '2026-12-17' },
        lifts: {
          mon: {
            'Reverse Crunch': [completed({ w: '', r: '12', mode: 'reps', loadMode: 'bodyweight', bw: true }, 'Reverse Crunch')],
            Plank: [completed({ w: '', r: '', sec: 45, mode: 'time', loadMode: 'bodyweight', bw: true }, 'Plank')],
          },
        },
        runs: {},
      },
    },
  };
  const recap = buildSessionRecap(state, '1', 'mon');
  assert.equal(recap.tonnage, 0);
  assert.equal(recap.workingSets, 2);
  const html = renderSessionRecapHTML(recap, [], null, 'breakdown');
  assert.match(html, /12 reps/);
  assert.match(html, /45/);
  assert.doesNotMatch(html, /(^|[^\d.])0\s*kg|80 kg × 12/);
  const summary = renderSessionRecapHTML(recap);
  assert.match(summary, /12 reps/);
  assert.doesNotMatch(summary, /(^|[^\d.])0\s*kg|80 kg × 12/);

  const activities = buildActivityHistory(state);
  const strength = activities.find((row) => row.kind === 'strength');
  assert.equal(strength.workingSets, 2);
  assert.equal(strength.volume, 0);
  assert.ok(strength.metrics.every((metric) => !/(^|[^\d.])0\s*kg/i.test(metric)),
    `History metrics must not print 0 kg (${strength.metrics.join(' | ')})`);

  const history = exercisePerformanceHistory(state, 'Reverse Crunch');
  assert.equal(history.length, 1);
  assert.equal(history[0].weight, 0, 'body mass is not exposed as a previous external load');
  assert.equal(history[0].reps, 12);
});

test('added resistance keeps the Weight field and counts only the entered external load', () => {
  const name = 'Pull-Up';
  const model = catalogueLoadModel(name);
  assert.equal(model.loadClass, 'weighted-bodyweight');
  assert.equal(resolvedLoadMode({}, name), 'bodyweight');
  assert.equal(loadModeShowsWeight('weighted', model.loadClass), true);

  const unweighted = buildSetRow({ loadMode: 'bodyweight' }, 0, name, null, 'kg', name, 82);
  assert.doesNotMatch(unweighted, /input-weight-node/);

  const addedHtml = buildSetRow({ loadMode: 'weighted' }, 0, name, null, 'kg', name, 82);
  assert.match(addedHtml, /class="input-weight-node"/);
  assert.match(addedHtml, /aria-label="Added load for set 1"/);
  assert.doesNotMatch(addedHtml, /set-row--no-weight/);

  assert.equal(validateSetEntry({ weight: '', reps: '5', mode: 'reps', loadMode: 'weighted' }).ok, false);
  assert.equal(validateSetEntry({ weight: '10', reps: '5', mode: 'reps', loadMode: 'weighted' }).ok, true);

  const stored = completed({ w: '10', r: '5', mode: 'reps', loadMode: 'weighted' }, name);
  const calc = calculateSet(stored);
  assert.equal(calc.model.loadClass, 'weighted-bodyweight');
  assert.equal(calc.model.loadMode, 'weighted');
  assert.equal(calc.externalLoadKgPerRep, 10);
  assert.equal(calc.volumeKg, 50);
  assert.equal(calc.e1rm.value, 0, 'added-load e1RM stays suppressed');
  assert.equal(setVolume(stored), 50);
  assert.equal(setSummary(stored), '10kg × 5');
});

test('assisted bodyweight shows a read-only Assist summary, needs no weight and adds no tonnage', () => {
  const name = 'Pull-Up';
  const model = catalogueLoadModel(name);
  assert.equal(model.supportsAssistance, true);
  assert.equal(model.bodyMassAssistance, true);
  assert.equal(loadModeShowsWeight('assisted', model.loadClass), false);

  const html = buildSetRow({ loadMode: 'assisted', band: 'M', assistKg: '20' }, 0, name, null, 'kg', name, 82);
  assert.doesNotMatch(html, /set-row--no-weight/, 'assisted rows keep the aligned Assist column');
  assert.match(html, /data-load-mode="assisted"/);
  assert.doesNotMatch(html, /input-weight-node/);
  assert.match(html, /set-entry--readonly/);
  assert.match(html, /Assist 20kg/);
  assert.match(html, /data-assist-default="20"/);

  const verdict = validateSetEntry({ weight: '', reps: '6', mode: 'reps', loadMode: 'assisted' });
  assert.equal(verdict.ok, true);

  const stored = completed({ w: '', r: '6', mode: 'reps', loadMode: 'assisted', assistKg: '20' }, name);
  const calc = calculateSet(stored);
  assert.equal(calc.model.loadMode, 'assisted');
  assert.equal(calc.volumeKg, 0);
  assert.equal(calc.e1rm.value, 0);
  assert.equal(calc.workingSets, 1);
  assert.equal(setVolume(stored), 0);
  assert.equal(setSummary(stored), 'Assist 20kg × 6');
  assert.match(buildSetRow(stored, 0, name, null, 'kg', name, 82), /Assist 20kg/);
  assert.match(buildSetRow(stored, 0, name, null, 'lbs', name, 82), /Assist 44\.1lbs/);

  // Legacy assisted rows (no explicit assistance amount) retain their honest mode label.
  const legacy = { w: '60', r: '6', c: true, loadMode: 'assisted', band: 'M' };
  assert.equal(setSummary(legacy), 'Assisted × 6');
  assert.doesNotMatch(buildSetRow(legacy, 0, name, null, 'kg', name, 82), /input-weight-node/);
});

test('machine-assisted catalogue exercises classify as assisted bodyweight with readable metadata', () => {
  const model = catalogueLoadModel('Assisted Pull-up');
  assert.equal(model.loadClass, 'assisted-bodyweight');
  assert.equal(model.supportsAssistance, true);
  assert.equal(model.optionalAddedResistance, false);
  assert.equal(resolvedLoadMode({}, 'Assisted Pull-up'), 'assisted');
  assert.equal(isBodyweightExercise('Assisted Pull-up'), true);
  const row = buildSetRow({}, 0, 'Assisted Pull-up', null, 'kg', 'Assisted Pull-up');
  assert.match(row, /data-load-mode="assisted"/);
  assert.match(row, /set-entry--readonly/);
  assert.doesNotMatch(row, /input-weight-node/);
  assert.match(row, /Assist/);

  // Band-assisted catalogue entries also remain bodyweight/assisted, never a weight stack.
  for (const name of ['Band Assisted Dip', 'Assisted Chest Dip — Kneeling']) {
    const entry = catalogueLoadModel(name);
    assert.equal(entry.loadClass, 'assisted-bodyweight', name);
    assert.equal(resolvedLoadMode({}, name), 'assisted', name);
    assert.equal(setVolume(completed({ w: '', r: '8', mode: 'reps', loadMode: 'assisted' }, name)), 0);
  }
});

test('weighted pull-ups, weighted dips and weighted reverse crunches keep added-load support', () => {
  for (const name of ['Pull-Up', 'Dip', 'Reverse Crunch']) {
    const model = catalogueLoadModel(name);
    assert.equal(model.optionalAddedResistance, true, name);
    const row = buildSetRow({ loadMode: 'weighted' }, 0, name, null, 'kg', name, 82);
    assert.match(row, /class="input-weight-node"/, name);
    assert.match(row, /aria-label="Added load for set 1"/, name);
    assert.equal(validateSetEntry({ weight: '', reps: '5', mode: 'reps', loadMode: 'weighted' }).ok, false);
    const stored = completed({ w: '10', r: '5', mode: 'reps', loadMode: 'weighted' }, name);
    const calc = calculateSet(stored);
    assert.equal(calc.model.loadMode, 'weighted', name);
    assert.equal(calc.externalLoadKgPerRep, 10, name);
    assert.equal(calc.volumeKg, 50, name);
    assert.equal(setVolume(stored), 50, name);
  }
});

test('external-load rows retain the Weight field, required validation and column header', () => {
  assert.equal(loadModeShowsWeight('weighted', 'external-load'), true);
  const row = buildSetRow({ loadMode: 'weighted' }, 0, 'Barbell Bench Press', null, 'kg', 'Barbell Bench Press', 82);
  assert.match(row, /class="input-weight-node"/);
  assert.doesNotMatch(row, /set-row--no-weight/);
  assert.equal(validateSetEntry({ weight: '', reps: '5', mode: 'reps', loadMode: 'weighted' }).ok, false);
  assert.equal(validateSetEntry({ weight: '60', reps: '5', mode: 'reps', loadMode: 'weighted' }).ok, true);

  const card = buildExerciseCard({
    displaySafeName: 'Reverse Crunch', safeLiftName: 'Reverse Crunch', isCompleted: false,
    diagnostic: { isStalled: false, progression: null }, blueprintLabel: '3 × 12',
    setsMarkup: buildSetRow({}, 0, 'Reverse Crunch'), weightColumnLabel: 'Reps', showWeightColumn: false,
  });
  assert.match(card, /set-rows-head--no-weight/);
  assert.doesNotMatch(card, />Weight</);
  const weightedCard = buildExerciseCard({
    displaySafeName: 'Barbell Bench Press', safeLiftName: 'Barbell Bench Press', isCompleted: false,
    diagnostic: { isStalled: false, progression: null }, blueprintLabel: '3 × 8',
    setsMarkup: row, weightColumnLabel: 'Reps',
  });
  assert.match(weightedCard, />Weight</);
});

test('a mixed card keeps its load column aligned with read-only Bodyweight and Assist cells', () => {
  const bodyweightRow = buildSetRow({ loadMode: 'bodyweight' }, 0, 'Pull-Up', null, 'kg', 'Pull-Up', 82, 8, null, null, null, 'reps', null, { keepWeightCell: true });
  assert.match(bodyweightRow, /set-entry--readonly/);
  assert.match(bodyweightRow, /Bodyweight/);
  assert.doesNotMatch(bodyweightRow, /input-weight-node/);
  assert.doesNotMatch(bodyweightRow, /set-row--no-weight/);

  const assistedRow = buildSetRow({ loadMode: 'assisted', assistKg: '20' }, 0, 'Pull-Up', null, 'kg', 'Pull-Up', 82, 8, null, null, null, 'reps', null, { keepWeightCell: true });
  assert.match(assistedRow, /set-entry--readonly/);
  assert.match(assistedRow, /Assist 20kg/);
  assert.doesNotMatch(assistedRow, /input-weight-node/);
  assert.doesNotMatch(assistedRow, /set-row--no-weight/);

  const card = buildExerciseCard({
    displaySafeName: 'Pull-Up', safeLiftName: 'Pull-Up', isCompleted: false,
    diagnostic: { isStalled: false, progression: null }, blueprintLabel: '1 × 8',
    setsMarkup: assistedRow, weightColumnLabel: 'Reps', loadColumnLabel: 'Assist', showWeightColumn: true,
  });
  assert.match(card, /<span class="srh-lbl">Assist<\/span>/);
  assert.doesNotMatch(card, /<span class="srh-lbl">Weight<\/span>/);
});

test('bodyweight sets count as training in session stats, muscles, history and hold PRs', () => {
  const state = {
    ...settings(),
    activeProgramId: 'x', activeActivationId: 'a',
    weeks: {
      '1': {
        activationId: 'a', programId: 'x', dates: { mon: '2026-12-10' },
        lifts: { mon: { Plank: [completed({ w: '', r: '', sec: 30, mode: 'time', loadMode: 'bodyweight', bw: true }, 'Plank')] } },
        runs: {},
      },
      '2': {
        activationId: 'a', programId: 'x', dates: { mon: '2026-12-17' },
        lifts: {
          mon: {
            'Reverse Crunch': [completed({ w: '', r: '12', mode: 'reps', loadMode: 'bodyweight', bw: true }, 'Reverse Crunch')],
            Plank: [completed({ w: '', r: '', sec: 45, mode: 'time', loadMode: 'bodyweight', bw: true }, 'Plank')],
          },
        },
        runs: {},
      },
    },
  };
  const dayLifts = state.weeks['2'].lifts.mon;
  assert.deepEqual(strengthDayStats(dayLifts), { workingSets: 2, reps: 12, volumeKg: 0 });
  const muscles = buildSessionMuscles(dayLifts);
  assert.equal(muscles.hasData, true);
  assert.ok(muscles.muscles.some((entry) => entry.id === 'core' && entry.credit >= 2));
  const strengthRows = buildActivityHistory(state).filter((row) => row.kind === 'strength');
  const latestActivity = strengthRows.find((row) => row.week === '2');
  assert.equal(latestActivity.workingSets, 2);
  assert.equal(latestActivity.volume, 0);

  const history = exercisePerformanceHistory(state, 'Plank');
  assert.equal(history.length, 2);
  assert.equal(history[0].weight, 0);
  const candidate = bestRecordForSession('Plank', dayLifts.Plank).hold;
  const prior = previousComparableRecord(
    bestRecordForSession('Plank', state.weeks['1'].lifts.mon.Plank),
    candidate,
  );
  assert.equal(recordKindForSet(dayLifts.Plank[0], 'Plank'), 'hold');
  assert.equal(isRecord('hold', candidate, prior), true, 'a longer bodyweight hold is a real PR');
  assert.equal(recordKindForSet(dayLifts['Reverse Crunch'][0], 'Reverse Crunch'), null,
    'unweighted reps are not compared as a load PR');
  assert.equal(recordKindForSet(completed({ w: '10', r: '5', mode: 'reps', loadMode: 'weighted' }, 'Reverse Crunch'), 'Reverse Crunch'), 'reps',
    'added resistance can earn a comparable rep record');
});

test('backup validation round-trips bodyweight/assisted snapshots and merges them without reinterpretation', () => {
  const lbsState = { ...settings(), settings: { ...settings().settings, weightUnit: 'lbs', distanceUnit: 'mi' } };
  const rc = stampCompletedSet({ w: '', r: '12', c: true, mode: 'reps', loadMode: 'bodyweight', bw: true }, 'Reverse Crunch', lbsState);
  const plank = stampCompletedSet({ w: '', r: '', sec: 45, c: true, mode: 'time', loadMode: 'bodyweight', bw: true }, 'Plank', lbsState);
  const assisted = stampCompletedSet({ w: '', r: '6', c: true, mode: 'reps', loadMode: 'assisted', assistKg: '20' }, 'Pull-Up', lbsState);
  const added = stampCompletedSet({ w: '10', r: '5', c: true, mode: 'reps', loadMode: 'weighted' }, 'Pull-Up', lbsState);
  const state = {
    schemaVersion: 20, unitBasis: 'kg', currentWeek: '1', activeProgramId: 'x', activeActivationId: 'a',
    settings: { sex: 'male', weightUnit: 'lbs', distanceUnit: 'mi' },
    weeks: {
      '1': {
        activationId: 'a', programId: 'x', dates: { mon: '2026-12-17' },
        lifts: { mon: { 'Reverse Crunch': [rc], Plank: [plank], 'Pull-Up': [assisted, added] } },
        runs: {},
      },
    },
  };
  const checked = validateImport(JSON.parse(JSON.stringify(state)), { currentSchemaVersion: 20 });
  assert.equal(checked.ok, true);
  assert.deepEqual(checked.state.weeks['1'].lifts.mon, state.weeks['1'].lifts.mon);
  assert.deepEqual(checked.dropped, []);
  const merged = mergeStates({ ...state, weeks: {} }, checked.state).state;
  assert.deepEqual(merged.weeks['1'].lifts.mon, state.weeks['1'].lifts.mon);

  const damaged = JSON.parse(JSON.stringify(state));
  damaged.weeks['1'].lifts.mon['Pull-Up'][0].assistKg = '-22';
  const repaired = validateImport(damaged, { currentSchemaVersion: 20 });
  assert.equal(repaired.ok, true);
  assert.equal('assistKg' in repaired.state.weeks['1'].lifts.mon['Pull-Up'][0], false);
  assert.ok(repaired.dropped.some((entry) => /assistance load/.test(entry.reason)));
  assert.equal(damaged.weeks['1'].lifts.mon['Pull-Up'][0].assistKg, '-22', 'import validation never mutates the source');

  const recap = buildSessionRecap(state, '1', 'mon');
  assert.equal(recap.tonnage, 50, 'only the entered added load counts toward volume');
  assert.equal(recap.workingSets, 4);
  assert.equal(formatShareSet(assisted, 'lbs', 'mi', 'Pull-Up'), 'Assist 44.1 lb × 6');
  assert.equal(formatShareSet(added, 'lbs', 'mi', 'Pull-Up'), 'BW + 22 lb × 5');
  assert.equal(formatShareSet(rc, 'lbs', 'mi', 'Reverse Crunch'), '12 reps');
  const share = buildShareStudioModel(recap, {}, { title: 'WLC-10' });
  assert.ok(share.lifts.some((lift) => lift.name === 'Pull-Up' && lift.sets.some((set) => /Assist 44\.1 lb × 6/.test(set.detail))));
  assert.equal(share.stats.some((stat) => stat.label === 'Volume' && /110 lb/.test(stat.value)), true);
  assert.equal(share.stats.some((stat) => /(^|[^\d.])0\s*lb/.test(stat.value)), false);
});

test('previous values copy reps and measured assistance without inventing body mass', () => {
  const assistedPrior = completed({ w: '', r: '6', mode: 'reps', loadMode: 'assisted', assistKg: '20' }, 'Pull-Up');
  const assistedFill = previousValueFill(
    { w: '', r: '', c: false, loadMode: 'assisted' },
    assistedPrior,
    { mode: 'reps', loadMode: 'assisted', exerciseName: 'Pull-Up' },
  );
  assert.equal(assistedFill.changed, true);
  assert.equal(assistedFill.changes.r, '6');
  assert.equal(assistedFill.changes.assistKg, '20');
  assert.equal(assistedFill.changes.w, undefined, 'assistance is not copied into added resistance');

  const bodyweightPrior = completed({ w: '', r: '12', mode: 'reps', loadMode: 'bodyweight', bw: true }, 'Reverse Crunch');
  const bodyweightFill = previousValueFill(
    { w: '', r: '', c: false, loadMode: 'bodyweight' },
    bodyweightPrior,
    { mode: 'reps', loadMode: 'bodyweight', exerciseName: 'Reverse Crunch' },
  );
  assert.equal(bodyweightFill.changed, true);
  assert.equal(bodyweightFill.changes.r, '12');
  assert.equal(bodyweightFill.changes.w, undefined);
});

test('assisted routines keep measured assistance and identify the load mode without positive volume', () => {
  const assisted = completed({ w: '', r: '6', mode: 'reps', loadMode: 'assisted', assistKg: '20' }, 'Pull-Up');
  const state = { ...settings(), activeProgramId: 'x', activeActivationId: 'a' };
  const prescription = prescriptionForSets(state, 'Pull-Up', [assisted]);
  assert.equal(prescription.loadMode, 'assisted');
  assert.equal(prescription.weight, null);
  assert.equal(prescription.assistKg, 20);
  const routine = {
    days: { mon: { lifts: ['Pull-Up'] } },
    prescriptions: { mon: { 'Pull-Up': prescription } },
  };
  const seeded = routineSourceWeek(routine).sourceWeek.lifts.mon['Pull-Up'][0];
  assert.equal(seeded.loadMode, 'assisted');
  assert.equal(seeded.assistKg, '20');
  assert.equal(setVolume(completed(seeded, 'Pull-Up')), 0);
});
