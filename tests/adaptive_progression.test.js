// =============================================================================
// TI2.0 — unified adaptive progression and optional prescribed effort targets.
//
// Exercises every load mode/shape the policy supports: weighted (barbell via
// existing TI1, dumbbell/machine/cable via this evaluator), bodyweight,
// assisted, banded, timed holds and distance carries. Missing effort is
// neutral; prescribed RIR/RPE ranges and failure flags are evaluated without
// treating unrated work as failure. Recommendations are advisory only.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  evaluateAdaptiveProgression, evaluateEffortTarget, formatEffortTarget,
  normalizeAdaptiveStrategy, normalizeEffortTarget, normalizeTrainingGoal,
  parseRepTargetRange,
} from '../js/workout/adaptive-progression.js';
import { computeDiagnosticForLift, initEngine, liftTarget } from '../js/engine.js';
import { getWeekModifier } from '../js/schema.js';
import { setLiftTarget, targetFor, effortTargetText } from '../js/programs/editor/prescriptions.js';
import { buildPlanFile, parsePlanFile } from '../js/programs/program-json.js';
import { buildRoutineFromPlanDay, routineSourceWeek } from '../js/routines/model.js';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const set = (w, r, extra = {}) => ({ c: true, w: String(w), r: String(r), ...extra });

test('effort targets normalize RIR and RPE ranges and preserve equivalence', () => {
  assert.deepEqual(normalizeEffortTarget({ targetRirMin: 1, targetRirMax: 2 }), {
    rirMin: 1, rirMax: 2, rpeMin: 8, rpeMax: 9,
  });
  assert.deepEqual(normalizeEffortTarget({ targetRpeMin: 8, targetRpeMax: 9 }), {
    rirMin: 1, rirMax: 2, rpeMin: 8, rpeMax: 9,
  });
  assert.equal(formatEffortTarget({ targetRirMin: 2, targetRirMax: 2 }), '2 RIR · 8 RPE');
  assert.equal(formatEffortTarget({ targetRpeMin: 8, targetRpeMax: 9 }), '1–2 RIR · 8–9 RPE');
  for (const invalid of [
    null, {}, { targetRirMin: 5 }, { targetRirMax: -1 }, { targetRirMin: 3, targetRirMax: 1 },
    { targetRpeMin: 5 }, { targetRpeMin: 9, targetRpeMax: 8 }, { targetRirMin: 'x' },
  ]) {
    assert.equal(normalizeEffortTarget(invalid), null, JSON.stringify(invalid));
  }
  assert.deepEqual(parseRepTargetRange(5), { low: 5, high: 5 });
  assert.deepEqual(parseRepTargetRange('6–8'), { low: 6, high: 8 });
  assert.equal(parseRepTargetRange('8 each'), null);
  assert.equal(normalizeTrainingGoal('build_muscle'), 'hypertrophy');
  assert.equal(normalizeTrainingGoal('endurance'), 'endurance');
  assert.equal(normalizeAdaptiveStrategy('autoregulated'), 'autoregulated');
});

test('missing ratings are neutral and prescribed effort range is evaluated honestly', () => {
  const unrated = evaluateEffortTarget([set(20, 10), set(20, 9)], { targetRirMin: 1, targetRirMax: 2 });
  assert.equal(unrated.status, 'unrated');
  assert.equal(unrated.ratedCount, 0);
  const inRange = evaluateEffortTarget([set(20, 10, { rir: 1 }), set(20, 10, { rpe: 8 })], { targetRirMin: 1, targetRirMax: 2 });
  assert.equal(inRange.status, 'in-range');
  assert.equal(inRange.target.rirMin, 1);
  const harder = evaluateEffortTarget([set(20, 10, { rir: 0 }), set(20, 10, { rir: 0.5 })], { targetRirMin: 1, targetRirMax: 2 });
  assert.equal(harder.status, 'harder');
  const easier = evaluateEffortTarget([set(20, 10, { rir: 3 })], { targetRirMin: 1, targetRirMax: 2 });
  assert.equal(easier.status, 'easier');
  const failure = evaluateEffortTarget([set(20, 10, { failure: true })], { targetRirMin: 1, targetRirMax: 2 });
  assert.equal(failure.status, 'harder');
  // A conflicting failure flag beside a clear RIR reserve reading is ignored.
  const conflicted = evaluateEffortTarget([set(20, 10, { rir: 3, failure: true })], { targetRirMin: 1, targetRirMax: 2 });
  assert.equal(conflicted.failures, 0);
  assert.equal(conflicted.status, 'easier');
});

test('weighted non-barbell work adds load on a completed target and snaps to equipment', () => {
  const target = { sets: 3, reps: '8', targetRirMin: 1, targetRirMax: 2 };
  const sets = [set(12.5, 8, { rir: 2 }), set(12.5, 8, { rir: 2 }), set(12.5, 8, { rir: 2 })];
  const decision = evaluateAdaptiveProgression({
    exerciseName: 'Dumbbell Bench Press', target, sets, loadMode: 'weighted',
    strategy: 'double', goal: 'strength', unit: 'kg', incrementKg: 2.5, ladder: [10, 12.5, 15],
  });
  assert.equal(decision.action, 'load-up');
  assert.equal(decision.displayedWeight, 15);
  assert.equal(decision.reps, 8);
  assert.equal(decision.summary, '15 kg × 8');
  assert.equal(decision.confidence, 'moderate');
  assert.match(decision.rationale, /All 3 sets reached 8 reps/);
  assert.match(decision.rationale, /1–2 RIR/);
  assert.deepEqual(target, { sets: 3, reps: '8', targetRirMin: 1, targetRirMax: 2 }, 'input target untouched');
});

test('unrated completed work still progresses conservatively and notes missing effort', () => {
  const target = { sets: 2, reps: '10' };
  const decision = evaluateAdaptiveProgression({
    target, sets: [set(20, 10), set(20, 10)], loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(decision.action, 'load-up');
  assert.equal(decision.confidence, 'low');
  assert.equal(decision.displayedWeight, 22.5);
  assert.doesNotMatch(decision.rationale, /failure/i);
});

test('prescribed effort harder than the range holds; failure and linear misses hold', () => {
  const target = { sets: 2, reps: '8', targetRirMin: 1, targetRirMax: 2 };
  const harder = evaluateAdaptiveProgression({
    target, sets: [set(20, 8, { rir: 0 }), set(20, 8, { rir: 0.5 })],
    loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(harder.action, 'hold');
  assert.match(harder.rationale, /Prescribed 1–2 RIR/);
  const failure = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8' }, sets: [set(20, 8), set(20, 8, { failure: true })],
    loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(failure.action, 'hold');
  assert.match(failure.rationale, /failure/i);
  const linear = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8' }, sets: [set(20, 7), set(20, 7)],
    loadMode: 'weighted', strategy: 'linear', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(linear.action, 'hold');
  assert.equal(linear.summary, '20 kg × 8');
});

test('autoregulated and goal-aware margins respond differently to prescribed effort', () => {
  const target = { sets: 2, reps: '8', targetRirMin: 1, targetRirMax: 2 };
  const easy = evaluateAdaptiveProgression({
    target, sets: [set(20, 8, { rir: 3 }), set(20, 8, { rir: 3 })],
    loadMode: 'weighted', strategy: 'autoregulated', goal: 'strength', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(easy.action, 'load-up');
  const hypertrophy = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8' }, sets: [set(20, 8, { rir: 3 }), set(20, 8, { rir: 3 })],
    loadMode: 'weighted', strategy: 'double', goal: 'hypertrophy', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(hypertrophy.action, 'rep-up');
  assert.equal(hypertrophy.reps, 9);
  const endurance = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8' }, sets: [set(20, 8, { rir: 3 }), set(20, 8, { rir: 3 })],
    loadMode: 'weighted', strategy: 'double', goal: 'endurance', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(endurance.action, 'rep-up');
  assert.equal(endurance.reps, 9);
});

test('bodyweight, banded, assisted, timed and distance work each have a sensible next step', () => {
  const bodyweight = evaluateAdaptiveProgression({
    target: { sets: 3, reps: '12' }, sets: [set('', 12, { loadMode: 'bodyweight', bw: true }), set('', 12, { loadMode: 'bodyweight', bw: true }), set('', 12, { loadMode: 'bodyweight', bw: true })],
    loadMode: 'bodyweight', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(bodyweight.action, 'rep-up');
  assert.equal(bodyweight.reps, 13);
  assert.equal(bodyweight.summary, '13 reps');

  const assisted = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8', targetRirMin: 1, targetRirMax: 2 },
    sets: [set('', 8, { loadMode: 'assisted', assistKg: '20', rir: 2 }), set('', 8, { loadMode: 'assisted', assistKg: '20', rir: 2 })],
    loadMode: 'assisted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(assisted.action, 'reduce-assistance');
  assert.equal(assisted.assistKg, 17.5);
  assert.equal(assisted.summary, 'Assist 17.5 kg × 8');

  const banded = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '10' }, sets: [set(20, 10, { loadMode: 'banded', band: 'M' }), set(20, 10, { loadMode: 'banded', band: 'M' })],
    loadMode: 'banded', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(banded.action, 'rep-up');
  assert.equal(banded.reps, 11);

  const timed = evaluateAdaptiveProgression({
    target: { sets: 2, mode: 'time', reps: '45' }, sets: [
      { c: true, mode: 'time', sec: 45, loadMode: 'bodyweight', bw: true, r: '' },
      { c: true, mode: 'time', sec: 45, loadMode: 'bodyweight', bw: true, r: '' },
    ],
    shape: 'time', loadMode: 'bodyweight', unit: 'kg',
  });
  assert.equal(timed.action, 'rep-up');
  assert.equal(timed.durationSec, 50);
  assert.equal(timed.summary, '50 sec');

  const distance = evaluateAdaptiveProgression({
    target: { sets: 2, mode: 'distance', dist: '40' }, sets: [
      { c: true, mode: 'distance', dist: 40, w: '20', r: '' },
      { c: true, mode: 'distance', dist: 40, w: '20', r: '' },
    ],
    shape: 'distance', loadMode: 'weighted', unit: 'kg',
  });
  assert.equal(distance.action, 'rep-up');
  assert.equal(distance.distanceM, 42);
  assert.equal(distance.summary, '42 m');
});

test('incomplete, mixed-mode, repeated-miss and recovery cases are conservative', () => {
  const incomplete = evaluateAdaptiveProgression({
    target: { sets: 3, reps: '8' }, sets: [set(20, 8), set(20, 8)], loadMode: 'weighted',
  });
  assert.equal(incomplete.action, 'insufficient-evidence');
  const mixed = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8' }, sets: [set(20, 8), set(25, 8)], loadMode: 'weighted',
  });
  assert.equal(mixed.action, 'uncomparable');
  const previousMiss = { date: '2026-01-01', sets: [set(20, 7), set(20, 7)] };
  const review = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8' }, sets: [set(20, 7), set(20, 7)],
    previous: [previousMiss, previousMiss], loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(review.action, 'review-volume');
  assert.match(review.rationale, /3 comparable sessions/);
  const reduce = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8' }, sets: [set(20, 7, { rir: 0 }), set(20, 7, { rir: 0 })],
    previous: [previousMiss, previousMiss], loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(reduce.action, 'reduce-load');
  assert.equal(reduce.displayedWeight, 17.5);
  const recovery = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8' }, sets: [set(20, 7, { rir: 0 }), set(20, 7, { rir: 0 })],
    previous: [previousMiss], loadMode: 'weighted', unit: 'kg', incrementKg: 2.5, recoverySignal: 'high',
  });
  assert.equal(recovery.action, 'consider-recovery');
  assert.match(recovery.rationale, /not a medical diagnosis/i);
});

test('prescribed effort targets persist through plan export/import and routine copies', () => {
  const program = {
    id: 'ti2_plan', name: 'TI2 Plan', totalWeeks: 1,
    days: { mon: { title: 'Upper', desc: '', runs: 'Rest', lifts: ['Dumbbell Bench Press'] } },
    weeklyVolModifiers: { '1': { sets: 3, reps: '8', intensityLabel: 'Working Sets' } },
  };
  const saved = setLiftTarget(program, 'mon', 'Dumbbell Bench Press', {
    sets: 3, reps: '8–10', targetRirMin: 1, targetRirMax: 2,
  });
  assert.equal(saved.targetRirMin, 1);
  assert.equal(saved.targetRirMax, 2);
  assert.equal(effortTargetText(targetFor(program, 'mon', 'Dumbbell Bench Press')), '1–2 RIR · 8–9 RPE');
  const lifted = liftTarget('', 'Dumbbell Bench Press', getWeekModifier(program, '1'), {
    program, week: '1', dayKey: 'mon',
  });
  assert.equal(lifted.targetRirMin, 1);
  assert.equal(lifted.targetRirMax, 2);
  const exported = buildPlanFile(program);
  assert.equal(exported.plan.prescriptions.mon['Dumbbell Bench Press'].targetRirMin, 1);
  const imported = parsePlanFile(JSON.stringify(exported));
  assert.equal(imported.prescriptions.mon['Dumbbell Bench Press'].targetRirMax, 2);
  const routine = buildRoutineFromPlanDay(program, 'mon', { name: 'Upper routine' });
  assert.equal(routine.prescriptions.mon['Dumbbell Bench Press'].targetRirMin, 1);
  const seeded = routineSourceWeek(routine);
  const seededSets = seeded.sourceWeek?.lifts?.mon?.['Dumbbell Bench Press'] || null;
  assert.equal(seededSets?.[0]?.targetRirMin, 1);
  assert.equal(seededSets?.[0]?.targetRirMax, 2);
  // Clearing the optional range removes both stored fields.
  const cleared = setLiftTarget(program, 'mon', 'Dumbbell Bench Press', {
    sets: 3, reps: '8–10', targetRirMin: '', targetRirMax: '',
  });
  assert.equal('targetRirMin' in cleared, false);
  assert.equal('targetRirMax' in cleared, false);
});

test('the engine uses adaptive progression for programmed non-barbell work while TI1 owns barbell', () => {
  const program = {
    id: 'ti2_engine', name: 'TI2 Engine', totalWeeks: 4, progressionStyle: 'autoregulated',
    days: {
      mon: { title: 'Accessories', desc: '', runs: 'Rest', lifts: ['Dumbbell Bench Press', 'Reverse Crunch'] },
    },
    prescriptions: {
      mon: {
        'Dumbbell Bench Press': { sets: 3, reps: '8', targetRirMin: 1, targetRirMax: 2 },
        'Reverse Crunch': { sets: 3, reps: '12' },
      },
    },
    weeklyVolModifiers: { '1': { sets: 3, reps: '8' }, '2': { sets: 3, reps: '8' }, '3': { sets: 3, reps: '8' }, '4': { sets: 3, reps: '8' } },
  };
  const prev = {
    activationId: 'act_ti2', programId: 'ti2_engine', dates: { mon: '2026-01-05' }, sessionStatus: { mon: 'finished' },
    lifts: {
      mon: {
        'Dumbbell Bench Press': [set(15, 8, { rir: 2 }), set(15, 8, { rir: 2 }), set(15, 8, { rir: 2 })],
        'Reverse Crunch': [
          { c: true, r: '12', w: '', loadMode: 'bodyweight', bw: true },
          { c: true, r: '12', w: '', loadMode: 'bodyweight', bw: true },
          { c: true, r: '12', w: '', loadMode: 'bodyweight', bw: true },
        ],
      },
    },
  };
  const state = {
    currentWeek: '2', activeProgramId: 'ti2_engine', activeActivationId: 'act_ti2',
    settings: { weightUnit: 'kg', progressionIncrement: 2.5, progressionGoal: 'strength' },
    customPrograms: [program],
    weeks: {
      '1': prev,
      '2': { activationId: 'act_ti2', programId: 'ti2_engine', dates: {}, lifts: { mon: { 'Dumbbell Bench Press': [], 'Reverse Crunch': [] } }, sessionStatus: {} },
    },
  };
  initEngine(() => state, () => DAYS);
  const db = computeDiagnosticForLift('2', 'mon', 'Dumbbell Bench Press', 8, {
    program, target: { sets: 3, reps: '8', targetRirMin: 1, targetRirMax: 2 }, date: '2026-01-12', progressionStyle: 'autoregulated',
  });
  assert.equal(db.progression.action, 'load-up');
  assert.equal(db.progression.weight, 17.5);
  assert.equal(db.progression.summary, '17.5 kg × 8');
  assert.match(db.progression.rationale, /1–2 RIR/);
  const bw = computeDiagnosticForLift('2', 'mon', 'Reverse Crunch', 12, {
    program, target: { sets: 3, reps: '12' }, date: '2026-01-12',
  });
  assert.equal(bw.progression.action, 'rep-up');
  assert.equal(bw.progression.reps, 13);
  assert.equal(bw.progression.valueLabel, '13 reps');
});
