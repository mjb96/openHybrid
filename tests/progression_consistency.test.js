// =============================================================================
// Progression consistency review — rep-range caps, stall parity, inactivity
// transition, equipment steps, partial effort and conservative recovery.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateAdaptiveProgression, evaluateEffortTarget, progressionReturnStage,
  RECOVERY_COACHING_NOTE, normalizeEffortTarget,
} from '../js/workout/adaptive-progression.js';
import {
  computeDiagnosticForLift, evaluateProgressionDecision, initEngine, suggestProgression,
} from '../js/engine.js';
import { getWeekModifier } from '../js/schema.js';
import { buildStallList } from '../js/analytics/stall-list.js';
import { selectCoachingAction } from '../js/home/strength-insight.js';
import { recoverySignalForState } from '../js/workout/recovery-context.js';
import { addDaysISO, todayKey } from '../js/dates.js';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const SET = (w, r, extra = {}) => ({ c: true, w: String(w), r: String(r), ...extra });

function ti1Program({ style = 'double', reps = '5–8' } = {}) {
  return {
    id: 'consistency_ti1', name: 'Consistency TI1', totalWeeks: 8,
    progressionStyle: style,
    days: { mon: { title: 'Strength', desc: `Bench Press (3x${reps}).`, runs: 'Rest', lifts: ['Bench Press'] } },
    weeklyVolModifiers: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((week) => [String(week), { sets: 3, reps }])),
  };
}

function ti1State({ program = ti1Program(), priorSets = [SET(60, 8, { tr: 8 }), SET(60, 8, { tr: 8 }), SET(60, 8, { tr: 8 })], priorDate = '2026-01-05', currentDate = '2026-01-12', settings = {} } = {}) {
  return {
    currentWeek: '2', activeProgramId: program.id, activeActivationId: 'act_cons',
    customPrograms: [program],
    settings: {
      weightUnit: 'kg', progressionIncrement: 2.5, progressionStrategy: 'double', progressionGoal: 'strength',
      equipmentProfiles: [{
        id: 'eqp_default', name: 'Gym', equipment: { barbell: true, dumbbells: true },
        plateSetup: { kg: { bar: 20, plates: [25, 20, 15, 10, 5, 2.5, 1.25], counts: {} } },
        dumbbells: { kg: [10, 15, 20, 22.5, 25], lb: [] },
      }],
      activeEquipmentProfileId: 'eqp_default',
      exercisePrefs: {},
      ...settings,
    },
    weeks: {
      '1': {
        activationId: 'act_cons', programId: program.id, dates: { mon: priorDate },
        sessionStatus: { mon: 'finished' },
        lifts: { mon: { 'Bench Press': priorSets } }, liftMeta: { mon: {} },
      },
      '2': {
        activationId: 'act_cons', programId: program.id, dates: { mon: currentDate },
        sessionStatus: {}, lifts: { mon: { 'Bench Press': [] } }, liftMeta: { mon: {} },
      },
    },
  };
}

function diagnose(state, program, { target = { sets: 3, reps: '5–8' }, date = '2026-01-12', style } = {}) {
  initEngine(() => state, () => DAYS);
  return computeDiagnosticForLift('2', 'mon', 'Bench Press', 8, {
    program, target, date, ...(style ? { progressionStyle: style } : {}),
  });
}

function adaptiveProgram({ id = 'cons_adaptive', style } = {}) {
  return {
    id, name: 'Consistency Adaptive', totalWeeks: 6,
    ...(style !== undefined ? { progressionStyle: style } : {}),
    days: { mon: { title: 'Upper', desc: '', runs: 'Rest', lifts: ['Dumbbell Bench Press'] } },
    prescriptions: { mon: { 'Dumbbell Bench Press': { sets: 2, reps: '8–12' } } },
    weeklyVolModifiers: Object.fromEntries([1, 2, 3, 4, 5, 6].map((week) => [String(week), { sets: 2, reps: '8–12' }])),
  };
}

test('Rep-first and goal buffers never exceed an explicitly prescribed rep range', () => {
  const target = { sets: 2, reps: '8–12' };
  const at = (reps) => [SET(20, reps), SET(20, reps)];
  const eleven = evaluateAdaptiveProgression({
    target, sets: at(11), strategy: 'rep-first', loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(eleven.action, 'rep-up');
  assert.equal(eleven.reps, 12, 'the last legal rep inside 8–12');

  const twelve = evaluateAdaptiveProgression({
    target, sets: at(12), strategy: 'rep-first', loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(twelve.action, 'load-up');
  assert.equal(twelve.reps, 8, 'reaching the explicit top adds load and resets to the floor');
  assert.equal(twelve.displayedWeight, 22.5);

  for (const goal of ['hypertrophy', 'endurance']) {
    const buffered = evaluateAdaptiveProgression({
      target, sets: at(12), strategy: 'double', goal, loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
    });
    assert.equal(buffered.action, 'load-up', `${goal} focus does not chase reps beyond an explicit range`);
    assert.equal(buffered.reps, 8);
  }
  const fixed = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8' }, sets: at(8), strategy: 'rep-first', goal: 'hypertrophy', loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(fixed.action, 'rep-up');
  assert.equal(fixed.reps, 9, 'a fixed rep target still builds its documented buffer');

  // The legacy pure owner and strict TI1 barbell route share the same cap.
  const legacy = suggestProgression([SET(20, 12)], 12, { style: 'rep-first', rangeLow: 8, increment: 2.5 });
  assert.equal(legacy.action, 'load-up');
  assert.equal(suggestProgression([SET(20, 11)], 12, { style: 'rep-first', rangeLow: 8, increment: 2.5 }).reps, 12);

  const program = ti1Program({ style: 'rep-first', reps: '5–8' });
  const atTop = diagnose(ti1State({ program, priorSets: [SET(60, 8, { tr: 8 }), SET(60, 8, { tr: 8 }), SET(60, 8, { tr: 8 })] }), program, {
    target: { sets: 3, reps: '5–8' },
  });
  assert.equal(atTop.progression.action, 'load-up');
  assert.equal(atTop.progression.reps, 5);
  const belowTop = diagnose(ti1State({ program, priorSets: [SET(60, 7, { tr: 8 }), SET(60, 7, { tr: 8 }), SET(60, 7, { tr: 8 })] }), program, {
    target: { sets: 3, reps: '5–8' },
  });
  assert.equal(belowTop.progression.action, 'rep-up');
  assert.equal(belowTop.progression.reps, 8);
});

test('Progress, Home and TI1 use one stall definition and agree on repeated misses', () => {
  const program = {
    id: 'cons_stall', name: 'Stall Parity', totalWeeks: 5, progressionStyle: 'double',
    days: { mon: { title: 'Strength', desc: 'Bench Press (3x5).', runs: 'Rest', lifts: ['Bench Press'] } },
    prescriptions: { mon: { 'Bench Press': { sets: 3, reps: '5' } } },
    weeklyVolModifiers: Object.fromEntries([1, 2, 3, 4, 5].map((week) => [String(week), { sets: 3, reps: '5' }])),
  };
  const misses = [SET(80, 4, { tr: 5 }), SET(80, 4, { tr: 5 }), SET(80, 4, { tr: 5 })];
  const hits = [SET(80, 5, { tr: 5 }), SET(80, 5, { tr: 5 }), SET(80, 5, { tr: 5 })];
  const makeWeek = (date, sets, status = 'finished') => ({
    activationId: 'act_s', programId: program.id, dates: { mon: date },
    sessionStatus: status ? { mon: status } : {}, lifts: { mon: { 'Bench Press': status ? sets : [] } },
    liftMeta: { mon: {} }, runs: {}, runSessions: {}, gymStats: {}, notes: {}, gymRpe: {}, bodyWeight: {},
  });
  const makeState = (sessions) => {
    const weeks = {};
    sessions.forEach(([date, sets, status], index) => {
      weeks[String(index + 1)] = makeWeek(date, sets, status);
    });
    weeks['5'] = { ...makeWeek('2026-01-26', [], null) };
    return {
      currentWeek: '5', activeProgramId: program.id, activeActivationId: 'act_s',
      weekStartedAt: '2026-01-26T09:00:00+11:00',
      activations: [{ id: 'act_s', programId: program.id, startWeek: 1, status: 'active' }],
      customPrograms: [program], settings: { weightUnit: 'kg', progressionIncrement: 2.5, equipmentProfiles: [] },
      weeks, loadMetrics: { atl: 0, ctl: 0 }, hybridScore: { history: [], xp: 0 },
    };
  };
  const repeated = makeState([
    ['2026-01-05', misses], ['2026-01-12', misses], ['2026-01-19', misses],
  ]);
  initEngine(() => repeated, () => DAYS);
  const stalls = buildStallList(repeated, program);
  assert.equal(stalls.length, 1);
  assert.match(stalls[0].message, /missed 5 reps in 3 comparable sessions/);
  const logger = computeDiagnosticForLift('5', 'mon', 'Bench Press', 5, {
    program, target: { sets: 3, reps: '5' }, date: '2026-01-26',
  });
  assert.equal(logger.progression.action, 'hold');
  assert.equal(logger.ti1Decision.isStalled, true);
  const home = selectCoachingAction(repeated, {
    program,
    destination: { date: '2026-01-26', day: 'mon', weekKey: '5', weekNumber: 5, activationId: 'act_s', programId: program.id },
    today: '2026-01-26',
    surface: 'home',
  });
  assert.ok(home);
  if (home.kind === 'miss') assert.match(home.evidence, /3 comparable workouts/);

  // Two hit sessions followed by one bad day are not a TI1 repeated-miss stall;
  // the old legacy Bubble path used to flag this in Progress.
  const isolatedMiss = makeState([
    ['2026-01-05', hits], ['2026-01-12', hits], ['2026-01-19', misses],
  ]);
  initEngine(() => isolatedMiss, () => DAYS);
  assert.deepEqual(buildStallList(isolatedMiss, program), []);

  // An unfinished latest session must suppress the stall in Progress too.
  const unfinished = makeState([
    ['2026-01-05', misses], ['2026-01-12', misses], ['2026-01-19', misses, 'in_progress'],
  ]);
  initEngine(() => unfinished, () => DAYS);
  assert.deepEqual(buildStallList(unfinished, program), []);
});

test('inactivity return is gradual across TI1 and adaptive evaluation, not a 21→22 cliff', () => {
  assert.equal(progressionReturnStage(13), 'normal');
  assert.equal(progressionReturnStage(14), 'normal');
  assert.equal(progressionReturnStage(15), 'ease-back');
  assert.equal(progressionReturnStage(21), 'ease-back');
  assert.equal(progressionReturnStage(22), 'ease-back');
  assert.equal(progressionReturnStage(41), 'ease-back');
  assert.equal(progressionReturnStage(42), 'restart');

  const program = ti1Program();
  const at21 = diagnose(ti1State({ program, priorDate: '2025-12-22' }), program, { date: '2026-01-12' });
  const at22 = diagnose(ti1State({ program, priorDate: '2025-12-21' }), program, { date: '2026-01-12' });
  assert.equal(at21.progression.action, 'hold');
  assert.equal(at22.progression.action, 'hold');
  assert.equal(at21.progression.reps, 5);
  assert.equal(at22.progression.reps, 5);
  assert.match(at21.progression.rationale, /Easing back after 21 days/);
  assert.match(at22.progression.rationale, /Easing back after 22 days/);

  // TI1 direct decision with 21/22 day gap (evaluator-level copy check).
  const decisionAt = (priorDate) => {
    const state = ti1State({ program, priorDate });
    initEngine(() => state, () => DAYS);
    return evaluateProgressionDecision(state, {
      weekKey: '2', day: 'mon', exerciseName: 'Bench Press', sets: 3, low: 5, high: 8,
      date: '2026-01-12', style: 'double', unit: 'kg', increment: 2.5, programId: program.id, activationId: 'act_cons',
    }, {
      occurrences: [{
        weekKey: '1', day: 'mon', date: priorDate, activationId: 'act_cons', programId: program.id,
        storedExerciseNames: ['Bench Press'],
        workingSets: [SET(60, 8, { tr: 8 }), SET(60, 8, { tr: 8 }), SET(60, 8, { tr: 8 })],
      }],
    });
  };
  const d21 = decisionAt('2025-12-22');
  const d22 = decisionAt('2025-12-21');
  assert.equal(d21.action, 'hold');
  assert.equal(d22.action, 'hold');
  assert.equal(d21.reps, d22.reps);
  assert.equal(d21.style, 'double');
  assert.match(d21.reason, /Easing back after 21 days/);
  assert.match(d22.reason, /Easing back after 22 days/);
});

test('partial effort coverage stays neutral unless enough sets are rated; failures still hold', () => {
  const target = { targetRirMin: 1, targetRirMax: 2 };
  const oneOfTwoEasier = evaluateEffortTarget([SET(20, 10, { rir: 3 }), SET(20, 10)], target);
  assert.equal(oneOfTwoEasier.status, 'neutral');
  assert.equal(oneOfTwoEasier.partial, true);
  assert.equal(oneOfTwoEasier.ratedHalf, true);
  assert.equal(oneOfTwoEasier.ratedEnough, false);
  const oneOfTwoHarder = evaluateEffortTarget([SET(20, 10, { rir: 0 }), SET(20, 10)], target);
  assert.equal(oneOfTwoHarder.status, 'neutral');
  assert.equal(oneOfTwoHarder.ratedEnough, false);
  const oneOfOne = evaluateEffortTarget([SET(20, 10, { rir: 3 })], target);
  assert.equal(oneOfOne.status, 'easier', 'a single working set only needs one rating');
  assert.equal(oneOfOne.ratedEnough, true);
  const twoOfThree = evaluateEffortTarget([SET(20, 10, { rir: 3 }), SET(20, 10, { rir: 3 }), SET(20, 10)], target);
  assert.equal(twoOfThree.status, 'easier');
  assert.equal(twoOfThree.partial, false);
  const failure = evaluateEffortTarget([SET(20, 10, { failure: true }), SET(20, 10)], target);
  assert.equal(failure.status, 'harder');
  assert.equal(failure.failures, 1);

  // Autoregulated with a preferred range must not jump early on one rating.
  const partialRange = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8–12', targetRirMin: 1, targetRirMax: 2 },
    sets: [SET(20, 10, { rir: 3 }), SET(20, 10)],
    strategy: 'autoregulated', loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(partialRange.action, 'rep-up');
  assert.equal(partialRange.reps, 11, 'neutral partial effort falls back to completed-work progression');
  assert.match(partialRange.rationale, /Only 1 of 2 sets were rated/);

  const partialHard = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8–12', targetRirMin: 1, targetRirMax: 2 },
    sets: [SET(20, 8, { rir: 0 }), SET(20, 8)],
    strategy: 'autoregulated', loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(partialHard.action, 'rep-up');
  assert.equal(partialHard.reps, 9);

  const failureStillHard = evaluateAdaptiveProgression({
    target: { sets: 2, reps: '8–12' },
    sets: [SET(20, 8, { failure: true }), SET(20, 8)],
    strategy: 'autoregulated', loadMode: 'weighted', unit: 'kg', incrementKg: 2.5,
  });
  assert.equal(failureStillHard.action, 'hold');
  assert.equal(failureStillHard.reps, 8);

  // TI1 barbell exercise: two sets, one low rating and one unrated must not hold
  // the completed target; the copy says coverage was partial.
  const program = ti1Program({ style: 'double' });
  const state = ti1State({
    program,
    priorSets: [SET(60, 8, { tr: 8, rir: 0 }), SET(60, 8, { tr: 8 })],
  });
  initEngine(() => state, () => DAYS);
  const ti1 = computeDiagnosticForLift('2', 'mon', 'Bench Press', 8, {
    program, target: { sets: 2, reps: '5–8', targetRirMin: 1, targetRirMax: 2 }, date: '2026-01-12',
  });
  assert.equal(ti1.progression.action, 'load-up');
  assert.doesNotMatch(ti1.progression.rationale, /harder than the prescribed|near failure/i,
    'one rating among two sets is neutral, never a hard-effort claim');

  // Legacy pure suggestion applies the same coverage rule.
  const legacySets = [{ w: '100', r: '5', rpe: '9' }, { w: '100', r: '5' }];
  assert.equal(suggestProgression(legacySets, 5, { increment: 2.5, hardRpe: 8.5 }).action, 'load-up');
});

test('recovery signal maps existing readiness/risk owners without new scores', () => {
  const today = todayKey();
  const sleepLog = [0, 1, 2].map((daysAgo) => ({
    date: addDaysISO(today, -daysAgo), totalHours: 5.2,
  }));
  const calm = {
    currentWeek: '2', weeks: {}, loadMetrics: { atl: 10, ctl: 10 }, healthConnect: { sleep: [] }, wellnessLog: [],
  };
  assert.equal(recoverySignalForState(calm), null);
  assert.equal(recoverySignalForState({ currentWeek: '2', weeks: {} }), null);
  assert.equal(recoverySignalForState(null), null);

  const watch = {
    currentWeek: '2', weeks: {}, loadMetrics: { atl: 10, ctl: 10 },
    healthConnect: { sleep: sleepLog }, wellnessLog: [],
  };
  assert.equal(recoverySignalForState(watch), 'watch');

  const high = {
    currentWeek: '2', weeks: {}, loadMetrics: { atl: 18, ctl: 10 },
    healthConnect: { sleep: [] }, wellnessLog: [],
  };
  assert.equal(recoverySignalForState(high), 'high');

  // High/low confidence readiness is owned by risk; low confidence must not
  // escalate through this bridge.
  const lowConfidence = {
    currentWeek: '2', weeks: {}, loadMetrics: { atl: 10, ctl: 10 },
    healthConnect: { hrv: [{ date: today, rmssd: 20 }] }, wellnessLog: [{ date: today, sleepQuality: 1 }],
  };
  assert.equal(recoverySignalForState(lowConfidence), null);
});

test('recovery-aware progression is conservative, explanatory and never mutates state', () => {
  const target = { sets: 2, reps: '8', targetRirMin: 1, targetRirMax: 2 };
  const hit = [SET(20, 8, { rir: 2 }), SET(20, 8, { rir: 2 })];
  const high = evaluateAdaptiveProgression({
    target, sets: hit, loadMode: 'weighted', unit: 'kg', incrementKg: 2.5, recoverySignal: 'high',
  });
  assert.equal(high.action, 'hold');
  assert.equal(high.displayedWeight, 20);
  assert.match(high.rationale, /Recovery signals are elevated/);
  assert.ok(high.rationale.includes(RECOVERY_COACHING_NOTE));
  assert.ok(!/failure|deload/i.test(high.rationale), 'no fabricated failure or automatic deload');

  const watch = evaluateAdaptiveProgression({
    target, sets: hit, loadMode: 'weighted', unit: 'kg', incrementKg: 2.5, recoverySignal: 'watch',
  });
  assert.equal(watch.action, 'hold');
  assert.match(watch.rationale, /Fatigue is building/);

  const miss = [SET(20, 7, { rir: 2 }), SET(20, 7, { rir: 2 })];
  const highMiss = evaluateAdaptiveProgression({
    target, sets: miss, loadMode: 'weighted', unit: 'kg', incrementKg: 2.5, recoverySignal: 'high',
  });
  assert.equal(highMiss.action, 'consider-recovery');
  assert.match(highMiss.rationale, /lighter or recovery-focused session/);
  const watchMiss = evaluateAdaptiveProgression({
    target, sets: miss, loadMode: 'weighted', unit: 'kg', incrementKg: 2.5, recoverySignal: 'watch',
  });
  assert.equal(watchMiss.action, 'rep-up', 'watch alone does not turn one ordinary miss into a deload');

  // TI1 barbell honours the same caution without rewriting state.
  const program = ti1Program({ style: 'double' });
  const state = ti1State({ program });
  const before = JSON.stringify(state);
  initEngine(() => state, () => DAYS);
  const diag2 = computeDiagnosticForLift('2', 'mon', 'Bench Press', 8, {
    program, target: { sets: 3, reps: '5–8' }, date: '2026-01-12', recoverySignal: 'high',
  });
  assert.equal(diag2.progression.action, 'hold');
  assert.ok(diag2.progression.rationale.includes(RECOVERY_COACHING_NOTE));
  const watchDiag = computeDiagnosticForLift('2', 'mon', 'Bench Press', 8, {
    program, target: { sets: 3, reps: '5–8' }, date: '2026-01-12', recoverySignal: 'watch',
  });
  assert.equal(watchDiag.progression.action, 'hold');
  assert.match(watchDiag.progression.rationale, /Fatigue is building/);
  assert.equal(JSON.stringify(state.customPrograms), JSON.stringify(JSON.parse(before).customPrograms));
  assert.equal(JSON.stringify(state.weeks), JSON.stringify(JSON.parse(before).weeks));
  assert.equal(JSON.stringify(state.settings.exercisePrefs || {}), JSON.stringify(JSON.parse(before).settings.exercisePrefs || {}));
});
