// ==========================================
// EXERCISE FOCUS PRESENTER (tests/exercise_focus.test.js)
// The block may only repeat what the engine or the prescription already said.
// ==========================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildExerciseFocus } from '../js/workout/exercise-focus.js';

test('a current-activation progression becomes the actionable next set', () => {
  const focus = buildExerciseFocus({
    progression: { weight: 85, reps: 5, rationale: 'Every rep last time. 2.5 kg more.' },
    previous: { weight: 82.5, reps: 5, sets: 4, dateLabel: 'Mon, 23 Nov 2026' },
    unit: 'kg',
  });
  assert.equal(focus?.kind, 'suggestion');
  assert.equal(focus?.value, '85kg × 5 reps');
  assert.equal(focus?.action, 'apply-suggested-load');
  assert.equal(focus?.actionLabel, 'Use 85kg');
  assert.equal(focus?.weight, 85);
  assert.equal(focus?.reps, 5);
  assert.match(focus?.previousLine || '', /Last 82.5kg × 5 · 4 sets/);
  assert.match(focus?.why || '', /2.5 kg more/);
});

test('without a progression, previous performance is read-only context for the existing copy action', () => {
  const focus = buildExerciseFocus({
    previous: { weight: 100, reps: 5, sets: 3, dateLabel: '16 Jul 2026' },
    unit: 'kg',
  });
  assert.equal(focus?.kind, 'previous');
  assert.equal(focus?.value, '100kg × 5 · 3 sets');
  assert.equal(focus?.action, '', 'the previous-session disclosure owns the only copy action');
  assert.match(focus?.why || '', /Details below/);
  assert.equal(focus?.weight, null, 'copying previous is not a calculated load');
});

test('a prescribed starting load is labelled as a program target', () => {
  const focus = buildExerciseFocus({ target: { weight: 60, reps: 8 }, unit: 'kg' });
  assert.equal(focus?.kind, 'target');
  assert.equal(focus?.value, '60kg × 8 reps');
  assert.equal(focus?.actionLabel, 'Use 60kg');
  assert.doesNotMatch(focus?.why || '', /progress/i);
});

test('converts canonical previous weights to the athlete unit', () => {
  const focus = buildExerciseFocus({
    previous: { weight: 100, reps: 5, sets: 1 },
    unit: 'lbs',
  });
  assert.equal(focus?.value, '220.5lbs × 5');
});

test('nothing honest to say produces no block', () => {
  assert.equal(buildExerciseFocus({ unit: 'kg' }), null);
  assert.equal(buildExerciseFocus({ previous: { weight: 0, reps: 0 } }), null);
});
