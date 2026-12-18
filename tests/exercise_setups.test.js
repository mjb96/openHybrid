// =============================================================================
// ASC-08a — per-exercise setup profiles, setup-aware history and data integrity.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addExerciseSetup, getActiveExerciseSetup, normalizeExerciseSetup, readExerciseSetupState,
  removeExerciseSetup, replaceExerciseSetups, resolveExerciseSetupContext, setActiveExerciseSetup,
  setupIncrementKg, setupLadderForUnit, stampSetExerciseSetup, updateExerciseSetup,
  sanitizeExerciseProgressionPrefs,
} from '../js/workout/exercise-setups.js';
import {
  exerciseLoggerHistory, exercisePerformanceHistory,
} from '../js/workout/exercise-history.js';
import { uniformSetupIdForSets, readSetupId } from '../js/workout/setup-id.js';
import { computeDiagnosticForLift, initEngine } from '../js/engine.js';
import { liftTarget } from '../js/engine.js';
import { getWeekModifier } from '../js/schema.js';
import { buildRoutineFromSession, routineSourceWeek } from '../js/routines/model.js';
import { buildPlanFile, parsePlanFile } from '../js/programs/program-json.js';
import { buildTrainingContext } from '../js/portability/training-context.js';
import { sanitizeImportedStateDetailed, validateImport } from '../js/state/import-validate.js';
import { mergeStates } from '../js/state/import-merge.js';
import { buildSessionRecap } from '../js/session-recap.js';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const SET = (w, r, extra = {}) => ({ c: true, w: String(w), r: String(r), tr: 8, ...extra });

function state(extra = {}) {
  return {
    settings: {
      weightUnit: 'kg', progressionIncrement: 2.5,
      equipmentProfiles: [{
        id: 'eqp_default', name: 'Gym', equipment: { dumbbells: true, barbell: true },
        dumbbells: { kg: [10, 12.5, 15, 17.5, 20, 22.5, 25], lb: [] },
        machineStacks: {}, plateSetup: {},
      }],
      activeEquipmentProfileId: 'eqp_default',
      exercisePrefs: {},
    },
    weeks: {},
    ...extra,
  };
}

test('setup profiles create, rename, select, remove and recover their context', () => {
  const s = state();
  assert.equal(getActiveExerciseSetup(s, 'Dumbbell Bench Press'), null);
  assert.deepEqual(readExerciseSetupState(s, 'Dumbbell Bench Press').setups, []);

  const home = addExerciseSetup(s, 'Dumbbell Bench Press', {
    name: 'Home dumbbells', incrementKg: 5, ladder: { kg: '10, 15, 20, 25', lb: [10, 20, 30] },
  });
  assert.equal(home.id, 'exs_1');
  assert.equal(getActiveExerciseSetup(s, 'Dumbbell Bench Press').name, 'Home dumbbells');
  assert.equal(setupIncrementKg(home), 5);
  assert.deepEqual(setupLadderForUnit(home, 'kg'), [10, 15, 20, 25]);
  assert.deepEqual(setupLadderForUnit(home, 'lbs'), [10, 20, 30]);

  const gym = addExerciseSetup(s, 'Dumbbell Bench Press', { name: 'Commercial gym', incrementKg: 2.5 });
  assert.equal(gym.id, 'exs_2');
  assert.equal(getActiveExerciseSetup(s, 'Dumbbell Bench Press').id, gym.id);

  assert.equal(updateExerciseSetup(s, 'Dumbbell Bench Press', gym.id, { name: 'Gym dumbbells' }).name, 'Gym dumbbells');
  assert.equal(updateExerciseSetup(s, 'Dumbbell Bench Press', gym.id, { name: '   ' }), null, 'blank rename refused');
  assert.equal(setActiveExerciseSetup(s, 'Dumbbell Bench Press', home.id), true);
  assert.equal(getActiveExerciseSetup(s, 'Dumbbell Bench Press').id, home.id);

  // Switching to another setup and back recovers the selected setup and its
  // tuning definitions rather than copying or losing anything.
  assert.equal(setActiveExerciseSetup(s, 'Dumbbell Bench Press', gym.id), true);
  assert.equal(getActiveExerciseSetup(s, 'Dumbbell Bench Press').name, 'Gym dumbbells');
  assert.equal(setActiveExerciseSetup(s, 'Dumbbell Bench Press', home.id), true);
  const recovered = getActiveExerciseSetup(s, 'Dumbbell Bench Press');
  assert.equal(recovered.id, home.id);
  assert.equal(setupIncrementKg(recovered), 5);
  assert.deepEqual(setupLadderForUnit(recovered, 'kg'), [10, 15, 20, 25]);

  // Removing hides a setup from new selections but retains its archived record
  // so completed history can still resolve its label.
  assert.equal(removeExerciseSetup(s, 'Dumbbell Bench Press', home.id), true);
  assert.equal(getActiveExerciseSetup(s, 'Dumbbell Bench Press').id, gym.id);
  assert.equal(setActiveExerciseSetup(s, 'Dumbbell Bench Press', home.id), false);
  const read = readExerciseSetupState(s, 'Dumbbell Bench Press');
  assert.equal(read.setups.length, 2);
  assert.equal(read.setups.find((entry) => entry.id === home.id).archived, true);
  assert.deepEqual(read.selectable.map((entry) => entry.id), [gym.id]);
});

test('setup normalization bounds names, increments, ladders and count', () => {
  const s = state();
  for (let i = 0; i < 8; i++) assert.ok(addExerciseSetup(s, 'Row', { name: `Setup ${i + 1}` }));
  assert.equal(addExerciseSetup(s, 'Row', { name: 'Overflow' }), null);
  assert.equal(normalizeExerciseSetup({ id: 'exs_1', name: '' }), null);
  assert.equal(normalizeExerciseSetup({ id: 'bad id', name: 'Bad' }), null);
  assert.equal(normalizeExerciseSetup({ id: 'exs_1', name: 'A', incrementKg: 99 }).incrementKg, null);
  assert.deepEqual(normalizeExerciseSetup({ id: 'exs_1', name: 'A', ladder: { kg: '20, 20, -5, 25' } }).ladder, { kg: [20, 25], lb: [] });
  const store = { settings: { exercisePrefs: { 'name:row': { setups: [{ id: 'exs_1', name: 'Home' }], activeSetupId: 'exs_1' } } } };
  assert.equal(getActiveExerciseSetup(store, 'Row').name, 'Home');
});

test('setup context resolution is explicit and never invents setup info for legacy sets', () => {
  const s = state();
  const legacy = resolveExerciseSetupContext(s, 'Dumbbell Bench Press');
  assert.equal(legacy.id, null);
  assert.equal(legacy.setup, null);
  assert.equal(resolveExerciseSetupContext(s, 'Dumbbell Bench Press', null).id, null);

  const home = addExerciseSetup(s, 'Dumbbell Bench Press', { name: 'Home' });
  assert.equal(resolveExerciseSetupContext(s, 'Dumbbell Bench Press').id, home.id);
  assert.equal(resolveExerciseSetupContext(s, 'Dumbbell Bench Press', null).id, null);
  assert.equal(resolveExerciseSetupContext(s, 'Dumbbell Bench Press', 'exs_missing').id, 'exs_missing');
  assert.equal(resolveExerciseSetupContext(s, 'Dumbbell Bench Press', 'exs_missing').known, false);
  assert.equal(resolveExerciseSetupContext(s, 'Dumbbell Bench Press', 42).invalid, true);
});

test('stamping applies only to newly completed sets and never overwrites an existing setup', () => {
  const s = state();
  const set = SET(20, 8);
  stampSetExerciseSetup(set, 'Dumbbell Bench Press', s);
  assert.equal('setupId' in set, false, 'no configured setup leaves legacy records unstamped');

  const home = addExerciseSetup(s, 'Dumbbell Bench Press', { name: 'Home' });
  const blank = { w: '', r: '', c: false };
  stampSetExerciseSetup(blank, 'Dumbbell Bench Press', s);
  assert.equal('setupId' in blank, false);
  stampSetExerciseSetup(set, 'Dumbbell Bench Press', s);
  assert.equal(set.setupId, home.id);

  addExerciseSetup(s, 'Dumbbell Bench Press', { name: 'Commercial' });
  stampSetExerciseSetup(set, 'Dumbbell Bench Press', s);
  assert.equal(set.setupId, home.id, 'completed set keeps its original setup stamp');

  const next = SET(20, 8);
  stampSetExerciseSetup(next, 'Dumbbell Bench Press', s);
  assert.equal(next.setupId, 'exs_2');

  assert.deepEqual(uniformSetupIdForSets([set, set]), { ok: true, setupId: home.id });
  assert.equal(uniformSetupIdForSets([set, next]).ok, false);
  assert.deepEqual(readSetupId(''), { ok: true, id: null });
  assert.equal(readSetupId({}).ok, false);
});

test('history filters by exact setup bucket while legacy unconfigured history stays compatible', () => {
  const s = state({
    weeks: {
      '1': {
        dates: { mon: '2026-01-05' },
        lifts: { mon: { 'Dumbbell Bench Press': [SET(20, 8, { setupId: 'exs_home' }), SET(20, 8, { setupId: 'exs_home' })] } },
      },
      '2': {
        dates: { mon: '2026-01-12' },
        lifts: { mon: { 'Dumbbell Bench Press': [SET(22.5, 8, { setupId: 'exs_gym' }), SET(22.5, 8, { setupId: 'exs_gym' })] } },
      },
      '3': {
        dates: { mon: '2026-01-19' },
        lifts: { mon: { 'Dumbbell Bench Press': [SET(18, 8), SET(18, 8)] } },
      },
      '4': {
        dates: { mon: '2026-01-26' },
        lifts: { mon: { 'Dumbbell Bench Press': [SET(20, 8, { setupId: 'exs_home' }), SET(20, 8, { setupId: 'exs_gym' })] } },
      },
    },
  });
  assert.deepEqual(exercisePerformanceHistory(s, 'Dumbbell Bench Press', { setupId: 'exs_home' }).map((row) => row.weekKey), ['1']);
  assert.deepEqual(exercisePerformanceHistory(s, 'Dumbbell Bench Press', { setupId: 'exs_gym' }).map((row) => row.weekKey), ['2']);
  assert.deepEqual(exercisePerformanceHistory(s, 'Dumbbell Bench Press', { setupId: null }).map((row) => row.weekKey), ['3']);
  assert.equal(exercisePerformanceHistory(s, 'Dumbbell Bench Press').length, 4, 'unfiltered queries still see exact history');
  assert.equal(exerciseLoggerHistory(s, 'Dumbbell Bench Press', { setupId: 'exs_home' }).latest.weekKey, '1');
  assert.deepEqual(exercisePerformanceHistory(s, 'Dumbbell Bench Press', { setupId: 'exs_home' }).map((row) => row.weekKey), ['1'],
    'a mixed-setup session is never treated as a comparable occurrence for either setup');
});

function adaptiveProgram() {
  return {
    id: 'setup_plan', name: 'Setup Plan', totalWeeks: 3,
    days: { mon: { title: 'Upper', desc: '', runs: 'Rest', lifts: ['Dumbbell Bench Press'] } },
    prescriptions: { mon: { 'Dumbbell Bench Press': { sets: 2, reps: '8' } } },
    weeklyVolModifiers: { '1': { sets: 2, reps: '8' }, '2': { sets: 2, reps: '8' }, '3': { sets: 2, reps: '8' } },
  };
}

function adaptiveState({ setupEntries = {}, sessions = [], settings = {} } = {}) {
  const program = adaptiveProgram();
  const weeks = {};
  sessions.forEach(([key, date, sets], index) => {
    weeks[String(key || index + 1)] = {
      activationId: 'act_setup', programId: program.id, dates: { mon: date },
      sessionStatus: { mon: 'finished' }, lifts: { mon: { 'Dumbbell Bench Press': sets } }, liftMeta: { mon: {} },
    };
  });
  weeks['3'] = weeks['3'] || {
    activationId: 'act_setup', programId: program.id, dates: { mon: '2026-01-26' },
    sessionStatus: {}, lifts: { mon: { 'Dumbbell Bench Press': [] } }, liftMeta: { mon: {} },
  };
  return {
    currentWeek: '3', activeProgramId: program.id, activeActivationId: 'act_setup',
    customPrograms: [program],
    settings: {
      weightUnit: 'kg', progressionIncrement: 2.5, progressionStrategy: 'double', progressionGoal: 'strength',
      equipmentProfiles: [{
        id: 'eqp_default', name: 'Gym', equipment: { dumbbells: true },
        dumbbells: { kg: [10, 12.5, 15, 17.5, 20, 22.5, 25], lb: [] },
        bandWeights: { L: 10, M: 20, H: 30 }, plateSetup: {},
      }],
      activeEquipmentProfileId: 'eqp_default',
      exercisePrefs: { 'id:dumbbell_bench_press': setupEntries },
      ...settings,
    },
    weeks,
  };
}

function computeDiagnosticForLiftFromState(s, setupId) {
  const program = s.customPrograms?.[0];
  initEngine(() => s, () => DAYS);
  const target = program
    ? liftTarget(program.days.mon.desc, 'Dumbbell Bench Press', getWeekModifier(program, '3'), { program, week: '3', dayKey: 'mon' })
    : { sets: 2, reps: '8' };
  return computeDiagnosticForLift('3', 'mon', 'Dumbbell Bench Press', 8, {
    program,
    target,
    date: '2026-01-26',
    ...(setupId !== undefined ? { setupId } : {}),
  });
}

test('alternating home and commercial setups keep separate history and do not transfer load recommendations', () => {
  const s = adaptiveState({
    setupEntries: {
      setups: [
        { id: 'exs_home', name: 'Home dumbbells', incrementKg: 5, ladder: { kg: [10, 15, 20, 25], lb: [] } },
        { id: 'exs_gym', name: 'Commercial gym', incrementKg: 2.5, ladder: { kg: [10, 12.5, 15, 17.5, 20, 22.5], lb: [] } },
      ],
      activeSetupId: 'exs_home',
    },
    sessions: [
      [1, '2026-01-05', [SET(20, 8, { setupId: 'exs_home' }), SET(20, 8, { setupId: 'exs_home' })]],
      [2, '2026-01-12', [SET(20, 8, { setupId: 'exs_home' }), SET(20, 8, { setupId: 'exs_home' })]],
    ],
  });
  // Home uses its own 5 kg ladder rung, not the global 2.5 kg step or the
  // commercial equipment ladder.
  const home = computeDiagnosticForLiftFromState(s);
  assert.equal(home.progression?.action, 'load-up');
  assert.equal(home.progression?.weight, 25);
  assert.equal(home.progression?.strategySource, 'global');

  // Switching to the commercial setup with no history yields no transferred
  // Home load recommendation and no previous-value suggestion.
  setActiveExerciseSetup(s, 'Dumbbell Bench Press', 'exs_gym');
  const gym = computeDiagnosticForLiftFromState(s);
  assert.equal(gym.progression, null);
  assert.equal(exerciseLoggerHistory(s, 'Dumbbell Bench Press', { setupId: 'exs_gym' }).latest, null);

  // A session logged at the commercial setup only affects that setup.
  s.weeks['4'] = {
    activationId: 'act_setup', programId: 'setup_plan', dates: { mon: '2026-01-19' },
    sessionStatus: { mon: 'finished' },
    lifts: { mon: { 'Dumbbell Bench Press': [SET(20, 8, { setupId: 'exs_gym' }), SET(20, 8, { setupId: 'exs_gym' })] } },
    liftMeta: { mon: {} },
  };
  s.currentWeek = '5';
  s.weeks['5'] = {
    activationId: 'act_setup', programId: 'setup_plan', dates: { mon: '2026-01-26' },
    sessionStatus: {}, lifts: { mon: { 'Dumbbell Bench Press': [] } }, liftMeta: { mon: {} },
  };
  s.customPrograms[0].totalWeeks = 5;
  s.customPrograms[0].weeklyVolModifiers['4'] = { sets: 2, reps: '8' };
  s.customPrograms[0].weeklyVolModifiers['5'] = { sets: 2, reps: '8' };
  initEngine(() => s, () => DAYS);
  const gymTarget = liftTarget(s.customPrograms[0].days.mon.desc, 'Dumbbell Bench Press', getWeekModifier(s.customPrograms[0], '5'), {
    program: s.customPrograms[0], week: '5', dayKey: 'mon',
  });
  const gymDiagnostic = computeDiagnosticForLift('5', 'mon', 'Dumbbell Bench Press', 8, {
    program: s.customPrograms[0], target: gymTarget, date: '2026-01-26',
  });
  assert.equal(gymDiagnostic.progression?.action, 'load-up');
  assert.equal(gymDiagnostic.progression?.weight, 22.5, 'commercial setup uses its 2.5 kg ladder');
  assert.equal(gymDiagnostic.progression?.reps, 8);

  // Returning to Home recovers its own history and setup context.
  setActiveExerciseSetup(s, 'Dumbbell Bench Press', 'exs_home');
  const homeAgain = computeDiagnosticForLift('5', 'mon', 'Dumbbell Bench Press', 8, {
    program: s.customPrograms[0], target: gymTarget, date: '2026-01-26',
  });
  assert.equal(homeAgain.progression?.action, 'load-up');
  assert.equal(homeAgain.progression?.weight, 25);
  assert.equal(homeAgain.progression?.reps, 8);
  assert.equal(homeAgain.progression?.summary, '25 kg × 8');
});

test('setup-specific increment applies to strict barbell TI1 progression and switching isolates history', () => {
  const program = {
    id: 'barbell_setup', name: 'Barbell Setup', totalWeeks: 3, progressionStyle: 'double',
    days: { mon: { title: 'Strength', desc: 'Bench Press (3x5).', runs: 'Rest', lifts: ['Bench Press'] } },
    weeklyVolModifiers: { '1': { sets: 3, reps: '5' }, '2': { sets: 3, reps: '5' }, '3': { sets: 3, reps: '5' } },
  };
  const sets = [SET(60, 5, { tr: 5 }), SET(60, 5, { tr: 5 }), SET(60, 5, { tr: 5 })];
  const base = {
    currentWeek: '3', activeProgramId: program.id, activeActivationId: 'act_b',
    customPrograms: [program],
    settings: {
      weightUnit: 'kg', progressionIncrement: 2.5,
      equipmentProfiles: [{ id: 'eqp_default', name: 'Gym', equipment: { barbell: true }, plateSetup: {
        kg: { bar: 20, plates: [25, 20, 15, 10, 5, 2.5, 1.25], counts: {} },
      } }],
      activeEquipmentProfileId: 'eqp_default',
      exercisePrefs: { 'id:barbell_bench_press': {
        setups: [
          { id: 'exs_light', name: 'Light plates', incrementKg: 5 },
          { id: 'exs_std', name: 'Standard', incrementKg: 2.5 },
        ],
        activeSetupId: 'exs_light',
      } },
    },
    weeks: {
      '1': { activationId: 'act_b', programId: program.id, dates: { mon: '2026-01-05' }, sessionStatus: { mon: 'finished' }, lifts: { mon: { 'Bench Press': sets.map((set) => ({ ...set, setupId: 'exs_light' })) } }, liftMeta: { mon: {} } },
      '2': { activationId: 'act_b', programId: program.id, dates: { mon: '2026-01-12' }, sessionStatus: { mon: 'finished' }, lifts: { mon: { 'Bench Press': sets.map((set) => ({ ...set, setupId: 'exs_std' })) } }, liftMeta: { mon: {} } },
      '3': { activationId: 'act_b', programId: program.id, dates: { mon: '2026-01-19' }, sessionStatus: {}, lifts: { mon: { 'Bench Press': [] } }, liftMeta: { mon: {} } },
    },
  };
  initEngine(() => base, () => DAYS);
  const light = computeDiagnosticForLift('3', 'mon', 'Bench Press', 5, { program, date: '2026-01-19' });
  assert.equal(light.progression?.action, 'load-up');
  assert.equal(light.progression?.weight, 65, 'setup increment 5 kg governs plate snapping');

  setActiveExerciseSetup(base, 'Bench Press', 'exs_std');
  const standard = computeDiagnosticForLift('3', 'mon', 'Bench Press', 5, { program, date: '2026-01-19' });
  assert.equal(standard.progression?.action, 'load-up');
  assert.equal(standard.progression?.weight, 62.5, 'standard setup uses its 2.5 kg increment');

  // A setup with no comparable history does not borrow the other setup's set.
  base.settings.exercisePrefs['id:barbell_bench_press'].setups.push({ id: 'exs_new', name: 'New rack' });
  base.settings.exercisePrefs['id:barbell_bench_press'].activeSetupId = 'exs_new';
  const fresh = computeDiagnosticForLift('3', 'mon', 'Bench Press', 5, { program, date: '2026-01-19' });
  assert.equal(fresh.progression, null);
});

test('saved recap compares only its recorded setup, keeps all-time PR baselines and refuses mixed sessions', () => {
  const setupEntries = {
    setups: [
      { id: 'exs_home', name: 'Home dumbbells', incrementKg: 5, ladder: { kg: [10, 15, 20, 25], lb: [] } },
      { id: 'exs_gym', name: 'Commercial gym', incrementKg: 2.5, ladder: { kg: [10, 12.5, 15, 17.5, 20, 22.5], lb: [] } },
    ],
    activeSetupId: 'exs_home',
  };
  const s = adaptiveState({
    setupEntries,
    sessions: [
      [1, '2026-01-05', [SET(20, 8, { setupId: 'exs_home' }), SET(20, 8, { setupId: 'exs_home' })]],
      [2, '2026-01-12', [SET(25, 8, { setupId: 'exs_gym' }), SET(25, 8, { setupId: 'exs_gym' })]],
      [3, '2026-01-19', [SET(20, 8, { setupId: 'exs_home' }), SET(20, 8, { setupId: 'exs_home' })]],
    ],
  });
  s.customPrograms[0].totalWeeks = 4;
  s.customPrograms[0].weeklyVolModifiers['4'] = { sets: 2, reps: '8' };
  s.weeks['4'] = {
    activationId: 'act_setup', programId: s.customPrograms[0].id, dates: { mon: '2026-01-26' },
    sessionStatus: {}, lifts: { mon: { 'Dumbbell Bench Press': [] } }, liftMeta: { mon: {} },
  };
  const homeRecap = buildSessionRecap(s, '3', 'mon');
  const homeLift = homeRecap.lifts.find((entry) => entry.name === 'Dumbbell Bench Press');
  assert.ok(homeLift, 'recap includes the bench lift');
  assert.deepEqual(homeLift.previous.map((set) => set.w), [20, 20],
    'Last time compares only the recorded Home setup, never the heavier gym session');
  assert.equal(homeLift.next?.action, 'load-up');
  assert.equal(homeLift.next?.weight, 25, 'next projection uses the Home setup ladder');
  assert.equal(homeLift.pr, false, 'the lighter Home session still competes against the all-time PR baseline');

  const mixed = adaptiveState({
    setupEntries,
    sessions: [
      [1, '2026-01-05', [SET(20, 8, { setupId: 'exs_home' }), SET(20, 8, { setupId: 'exs_home' })]],
      [2, '2026-01-12', [SET(20, 8, { setupId: 'exs_home' }), SET(20, 8, { setupId: 'exs_gym' })]],
    ],
  });
  const mixedRecap = buildSessionRecap(mixed, '2', 'mon');
  const mixedLift = mixedRecap.lifts.find((entry) => entry.name === 'Dumbbell Bench Press');
  assert.deepEqual(mixedLift.previous, [], 'a mixed-setup session has no comparable Last time');
  assert.equal(mixedLift.next, null, 'a mixed-setup session fails closed and omits a next-load projection');
});

test('setup preferences and completed stamps survive backup import/merge and shared artefacts stay personal-free', () => {
  const s = adaptiveState({
    setupEntries: {
      setups: [{ id: 'exs_home', name: 'Home dumbbells', incrementKg: 5, ladder: { kg: [10, 15, 20], lb: [] } }],
      activeSetupId: 'exs_home',
      progressionStyle: 'linear',
      targetRirMin: 2,
      targetRirMax: 3,
      note: 'Keep a cue',
    },
    sessions: [[1, '2026-01-05', [SET(20, 8, { setupId: 'exs_home' }), SET(20, 8, { setupId: 'exs_home' })]]],
  });
  const backup = JSON.parse(JSON.stringify(s));
  const validated = sanitizeImportedStateDetailed(backup);
  assert.equal(validated.dropped.length, 0);
  assert.deepEqual(validated.state.settings.exercisePrefs['id:dumbbell_bench_press'].setups[0].id, 'exs_home');
  assert.equal(validated.state.settings.exercisePrefs['id:dumbbell_bench_press'].targetRirMin, 2);
  assert.equal(validated.state.weeks['1'].lifts.mon['Dumbbell Bench Press'][0].setupId, 'exs_home');
  assert.equal(validateImport(backup).ok, true);

  // Merge fills additive preference fields and setup definitions into a local
  // preference that only had a note, while keeping the local note.
  const local = state({
    weeks: {},
    settings: {
      ...state().settings,
      exercisePrefs: { 'id:dumbbell_bench_press': { note: 'Local cue' } },
    },
  });
  const merged = mergeStates(local, validated.state).state;
  const mergedPref = merged.settings.exercisePrefs['id:dumbbell_bench_press'];
  assert.equal(mergedPref.note, 'Local cue');
  assert.equal(mergedPref.progressionStyle, 'linear');
  assert.equal(mergedPref.setups[0].id, 'exs_home');
  assert.equal(mergedPref.activeSetupId, 'exs_home');

  // Invalid setup data and unsupported set identities are repaired honestly
  // through the real import validation pipeline.
  const bad = validateImport({
    currentWeek: '1',
    settings: {
      exercisePrefs: {
        'id:row': {
          progressionStyle: 'chaos',
          targetRirMin: 4,
          targetRirMax: 1,
          setups: [{ id: 'exs_1', name: 'Good' }, { id: 'bad id', name: 'Bad' }, { id: 'exs_1', name: 'Duplicate' }],
          activeSetupId: 'missing',
        },
      },
    },
    weeks: {
      '1': {
        dates: { mon: '2026-01-05' },
        lifts: { mon: { Row: [
          { w: '20', r: '8', c: true, setupId: 'bad id' },
          { w: '20', r: '8', c: true, setupId: 'exs_good' },
        ] } },
      },
    },
  });
  assert.equal(bad.ok, true);
  const repairedPref = bad.state.settings.exercisePrefs['id:row'];
  assert.equal('progressionStyle' in repairedPref, false);
  assert.equal('targetRirMin' in repairedPref, false);
  assert.deepEqual(repairedPref.setups.map((entry) => entry.id), ['exs_1']);
  assert.equal('activeSetupId' in repairedPref, false);
  assert.equal('setupId' in bad.state.weeks['1'].lifts.mon.Row[0], false);
  assert.equal(bad.state.weeks['1'].lifts.mon.Row[1].setupId, 'exs_good');
  assert.ok(bad.dropped.some((entry) => /setup identity/.test(entry.reason)));
  assert.ok(bad.dropped.some((entry) => /progression style/.test(entry.reason)));
  assert.ok(bad.dropped.some((entry) => /effort range/.test(entry.reason)));

  // Shared routines and plan JSON carry the training intent, never personal
  // setup definitions or the setup stamp from the athlete's own session.
  const routine = buildRoutineFromSession(s, s.weeks['1'], 'mon', { name: 'Upper' });
  assert.equal(JSON.stringify(routine).includes('exs_home'), false);
  assert.equal(JSON.stringify(routineSourceWeek(routine)).includes('exs_home'), false);
  const planFile = buildPlanFile(s.customPrograms[0]);
  assert.equal(JSON.stringify(planFile).includes('exs_home'), false);
  assert.equal(JSON.stringify(planFile).includes('progressionStyle'), false);
  const parsed = parsePlanFile(JSON.stringify(planFile));
  assert.equal(parsed.name, 'Setup Plan');
  const context = buildTrainingContext(s, { todayISO: '2026-01-12' });
  assert.equal(JSON.stringify(context).includes('exs_home'), false);
});

test('replacement rejects malformed setup lists without leaking objects', () => {
  const s = state();
  const result = replaceExerciseSetups(s, 'Row', [
    { id: 'exs_1', name: 'Home', incrementKg: 5 },
    { id: 'exs_1', name: 'Duplicate' },
    { id: 'bad id', name: 'Nope' },
  ], 'exs_1');
  assert.deepEqual(result.setups.map((entry) => entry.name), ['Home']);
  assert.equal(result.activeSetupId, 'exs_1');
  assert.deepEqual(result.droppedIds.length, 2);
  const clean = sanitizeExerciseProgressionPrefs({ setups: [{ id: 'exs_1', name: 'One' }], activeSetupId: 'exs_1' }, 'k', []);
  assert.equal(clean.activeSetupId, 'exs_1');
});
