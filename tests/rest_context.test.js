import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  finalRestNextSetContext,
  formatRestNextSetContext,
  formatRestNextSetTarget,
} from '../js/workout/rest-context.js';

test('next-set context names the exercise, set and existing load × reps', () => {
  assert.equal(formatRestNextSetContext({
    exercise: 'Barbell Bench Press', setLabel: 'S3', mode: 'reps', weight: '82.5', reps: '5',
  }), 'Next: Barbell Bench Press · S3 · 82.5 kg × 5');
});

test('next-set context keeps the athlete unit', () => {
  assert.equal(formatRestNextSetContext({
    exercise: 'Barbell Bench Press', setLabel: 'S2', weight: '185', reps: '5', unit: 'lbs',
  }), 'Next: Barbell Bench Press · S2 · 185 lbs × 5');
});

test('a blank target is omitted instead of guessed', () => {
  assert.equal(formatRestNextSetContext({
    exercise: 'Barbell Row', setLabel: 'S2', weight: '', reps: '',
  }), 'Next: Barbell Row · S2');
});

test('a warm-up keeps its W label and existing values', () => {
  assert.equal(formatRestNextSetContext({
    exercise: 'Back Squat', setLabel: 'W2', mode: 'reps', weight: '40', reps: '10',
  }), 'Next: Back Squat · W2 · 40 kg × 10');
});

test('timed work shows load and time without inventing reps', () => {
  assert.equal(formatRestNextSetContext({
    exercise: 'Sled Push', setLabel: 'S1', mode: 'time', weight: '40', time: '0:30',
  }), 'Next: Sled Push · S1 · 40 kg · 0:30');
});

test('carry/distance work shows load and distance without inventing reps', () => {
  assert.equal(formatRestNextSetContext({
    exercise: 'Farmer Carry', setLabel: 'S2', mode: 'distance', weight: '32', distance: '40',
  }), 'Next: Farmer Carry · S2 · 32 kg · 40 m');
});

test('bodyweight reps show a count without a fabricated load', () => {
  assert.equal(formatRestNextSetTarget({ mode: 'reps', reps: '8' }), '8 reps');
});

test('the final set has a truthful completion cue', () => {
  assert.equal(finalRestNextSetContext(), 'Final set — finish when ready');
  assert.equal(formatRestNextSetContext({}), '');
});
