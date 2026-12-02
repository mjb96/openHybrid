// ==========================================
// EXERCISE FOCUS PRESENTER (tests/exercise_focus.test.js)
// The block may only repeat what the engine, the current plan or the previous
// performance already said — and it never turns an exercise-wide suggestion
// into a prescription for every row.
// ==========================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildExerciseFocus, suggestionRowPolicy } from '../js/workout/exercise-focus.js';

test('a current-activation progression becomes an exercise-wide suggested load', () => {
  const focus = buildExerciseFocus({
    progression: { weight: 85, reps: 5, rationale: 'Every rep last time. 2.5 kg more.' },
    previous: { weight: 82.5, reps: 5, sets: 4 },
    unit: 'kg',
  });
  assert.equal(focus?.kind, 'suggestion');
  assert.equal(focus?.kicker, 'Suggested load');
  assert.equal(focus?.value, '85kg × 5 reps');
  assert.equal(focus?.action, 'apply-suggested-load');
  assert.equal(focus?.actionLabel, 'Use 85kg');
  assert.equal(focus?.weight, 85);
  assert.equal(focus?.reps, 5);
  assert.match(focus?.why || '', /2.5 kg more/);
});

test('a current-activation progression outranks a conflicting plan starting load', () => {
  const focus = buildExerciseFocus({
    progression: { weight: 85, reps: 5, rationale: 'Add load.' },
    target: { weight: 60, reps: 8 },
    previous: { weight: 100, reps: 5, sets: 3 },
    unit: 'kg',
  });
  assert.equal(focus?.kind, 'suggestion');
  assert.equal(focus?.value, '85kg × 5 reps');
  assert.equal(focus?.actionLabel, 'Use 85kg');
});

test('an explicit current-plan starting load outranks conflicting history', () => {
  const focus = buildExerciseFocus({
    previous: { weight: 100, reps: 5, sets: 3 },
    target: { weight: 60, reps: 8 },
    unit: 'kg',
  });
  assert.equal(focus?.kind, 'target');
  assert.equal(focus?.value, '60kg × 8 reps');
  assert.equal(focus?.actionLabel, 'Use 60kg');
  assert.doesNotMatch(focus?.why || '', /progress/i);
});

test('history is the explicit last resort, with a visible copy action', () => {
  const focus = buildExerciseFocus({
    previous: { weight: 100, reps: 5, sets: 3 },
    unit: 'kg',
  });
  assert.equal(focus?.kind, 'previous');
  assert.equal(focus?.value, '100kg × 5 · 3 sets');
  assert.equal(focus?.action, 'use-previous-values');
  assert.equal(focus?.actionLabel, 'Use last weights');
  assert.equal(focus?.weight, null, 'copying previous is not a calculated load');
});

test('converts canonical previous and plan weights to the athlete unit', () => {
  const previous = buildExerciseFocus({ previous: { weight: 100, reps: 5, sets: 1 }, unit: 'lbs' });
  assert.equal(previous?.value, '220.5lbs × 5');
  const target = buildExerciseFocus({ target: { weight: 60, reps: 8 }, unit: 'lbs' });
  assert.equal(target?.value, '132.3lbs × 8 reps');
});

test('nothing honest to say produces no block', () => {
  assert.equal(buildExerciseFocus({ unit: 'kg' }), null);
  assert.equal(buildExerciseFocus({ previous: { weight: 0, reps: 0 } }), null);
});

test('a straight weighted rep row accepts the load and reps', () => {
  assert.deepEqual(
    suggestionRowPolicy({ type: '', role: '', mode: 'reps', loadMode: 'weighted' }),
    { weight: true, reps: true },
  );
});

test('a non-weighted row keeps its load identity and only accepts reps', () => {
  for (const loadMode of ['bodyweight', 'assisted', 'banded']) {
    assert.deepEqual(
      suggestionRowPolicy({ mode: 'reps', loadMode }),
      { weight: false, reps: true },
      loadMode,
    );
  }
});

test('warm-ups, drop sets, AMRAP, failure, roles, holds and carries keep their own targets', () => {
  for (const row of [
    { type: 'W' },
    { type: 'D' },
    { type: 'F' },
    { failure: true },
    { role: 'backoff' },
    { role: 'repmax' },
    { mode: 'time' },
    { mode: 'distance' },
  ]) {
    assert.deepEqual(suggestionRowPolicy(row), { weight: false, reps: false }, JSON.stringify(row));
  }
});

test('a completed row is never rewritten by a suggestion', () => {
  assert.deepEqual(
    suggestionRowPolicy({ completed: true, mode: 'reps', loadMode: 'weighted' }),
    { weight: false, reps: false },
  );
});
