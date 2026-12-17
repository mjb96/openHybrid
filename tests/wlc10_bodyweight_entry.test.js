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

test('assisted bodyweight omits the editable Weight field, needs no weight and adds no tonnage', () => {
  const name = 'Pull-Up';
  const model = catalogueLoadModel(name);
  assert.equal(model.supportsAssistance, true);
  assert.equal(model.bodyMassAssistance, true);
  assert.equal(loadModeShowsWeight('assisted', model.loadClass), false);

  const html = buildSetRow({ loadMode: 'assisted', band: 'M', w: '60' }, 0, name, null, 'kg', name, 82);
  assert.match(html, /set-row--no-weight/);
  assert.match(html, /data-load-mode="assisted"/);
  assert.doesNotMatch(html, /input-weight-node/);

  const verdict = validateSetEntry({ weight: '', reps: '6', mode: 'reps', loadMode: 'assisted' });
  assert.equal(verdict.ok, true);

  const stored = completed({ w: '60', r: '6', mode: 'reps', loadMode: 'assisted', band: 'M' }, name);
  const calc = calculateSet(stored);
  assert.equal(calc.model.loadMode, 'assisted');
  assert.equal(calc.volumeKg, 0);
  assert.equal(calc.e1rm.value, 0);
  assert.equal(calc.workingSets, 1);
  assert.equal(setVolume(stored), 0);
  assert.equal(setSummary(stored), 'Assisted × 6');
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

test('a mixed card keeps its Weight column aligned with a read-only bodyweight cell', () => {
  const row = buildSetRow({ loadMode: 'bodyweight' }, 0, 'Pull-Up', null, 'kg', 'Pull-Up', 82, 8, null, null, null, 'reps', null, { keepWeightCell: true });
  assert.match(row, /set-entry--readonly/);
  assert.match(row, /Bodyweight/);
  assert.doesNotMatch(row, /input-weight-node/);
  assert.doesNotMatch(row, /set-row--no-weight/);
});
