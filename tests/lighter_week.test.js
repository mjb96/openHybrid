// =============================================================================
// TI4 — evidence-based lighter-week eligibility
// =============================================================================
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateLighterWeek, isTargetWeekTouched } from '../js/analytics/lighter-week.js';

const TODAY = '2026-11-25';
const DATES = ['2026-10-28', '2026-11-04', '2026-11-11', '2026-11-18'];
const ratings = { eligible: 4, rated: 3, hard: 2 };
const occurrence = (date, estimate, extra = {}) => ({
  date,
  estimate,
  activityId: `a-${date}`,
  plannedSets: 4,
  ratings,
  partial: false,
  ...extra,
});

function program(overrides = {}) {
  return {
    id: 'custom_1',
    name: 'Synthetic Build',
    totalWeeks: 8,
    days: { mon: { lifts: ['Bench Press'], desc: 'Bench Press (4x5)' } },
    weeklyVolModifiers: Object.fromEntries(Array.from({ length: 8 }, (_, index) => [
      String(index + 1), { sets: 4, reps: 5, intensityLabel: 'Working Sets' },
    ])),
    ...overrides,
  };
}

function state(overrides = {}) {
  return {
    activeProgramId: 'custom_1',
    activeActivationId: 'act',
    activations: [{ id: 'act', programId: 'custom_1', startWeek: 1, startedAt: '2026-10-26T09:00:00Z', status: 'active' }],
    customPrograms: [{ id: 'custom_1' }],
    currentWeek: '5',
    weekStartedAt: '2026-11-23',
    weeks: {},
    ...overrides,
  };
}

function scheduleRow(weekNumber, index) {
  return {
    weekNumber,
    status: 'finished',
    day: 'mon',
    dateISO: DATES[index % DATES.length],
    activityId: `activity-${weekNumber}-${index}`,
  };
}

function model(overrides = {}) {
  const rows = [1, 1, 2, 2, 3, 3].map((week, index) => scheduleRow(week, index));
  return {
    nextWeek: 6,
    sessions: 6,
    weeksWithData: 3,
    schedule: { status: 'complete', planned: 6, logged: 6, rows },
    comparisons: [
      {
        exerciseId: 'bench', exercise: 'Bench Press', direction: 'lower', cohortKey: 'bench|mon', day: 'mon',
        partialDates: [],
        earlier: { dates: [occurrence(DATES[0], 100), occurrence(DATES[1], 100)] },
        later: { dates: [occurrence(DATES[2], 94), occurrence(DATES[3], 95)] },
      },
      {
        exerciseId: 'squat', exercise: 'Back Squat', direction: 'lower', cohortKey: 'squat|tue', day: 'tue',
        partialDates: [],
        earlier: { dates: [occurrence('2026-10-31', 140), occurrence('2026-11-07', 140)] },
        later: { dates: [occurrence('2026-11-14', 130), occurrence('2026-11-21', 131)] },
      },
    ],
    ...overrides,
  };
}

test('two declining lifts with repeated hard sets are eligible on an untouched future week', () => {
  const result = evaluateLighterWeek(model(), { program: program(), state: state(), todayISO: TODAY });
  assert.equal(result.eligible, true);
  assert.equal(result.nextWeek, 6);
  assert.equal(result.lifts.length, 2);
  assert.match(result.summary, /2 lifts had lower estimates/);
  assert.equal(result.lifts[0].hard, 4);
  assert.equal(result.lifts[0].rated, 6);
  assert.equal(result.lifts[0].plannedSets, 4);
});

test('attendance, coverage, span and effort gates fail closed', () => {
  const lowCoverage = model();
  lowCoverage.schedule.rows.push(
    { ...lowCoverage.schedule.rows[0], status: 'missed', activityId: 'missed-a' },
    { ...lowCoverage.schedule.rows[1], status: 'missed', activityId: 'missed-b' },
    { ...lowCoverage.schedule.rows[2], status: 'missed', activityId: 'missed-c' },
  );
  lowCoverage.schedule.logged = 6;
  lowCoverage.schedule.planned = 9;
  assert.equal(evaluateLighterWeek(lowCoverage, { program: program(), state: state(), todayISO: TODAY }).reason, 'coverage');

  const lowAttendance = model();
  lowAttendance.schedule.rows[5].status = 'missed';
  lowAttendance.schedule.logged = 5;
  assert.equal(evaluateLighterWeek(lowAttendance, { program: program(), state: state(), todayISO: TODAY }).reason, 'attendance');

  const oneWeek = model();
  oneWeek.schedule.rows = [1, 1, 1, 1, 1, 1].map((week, index) => scheduleRow(week, index));
  assert.equal(evaluateLighterWeek(oneWeek, { program: program(), state: state(), todayISO: TODAY }).reason, 'attendance');

  const shortSpan = model();
  shortSpan.comparisons = shortSpan.comparisons.map((row) => ({
    ...row,
    earlier: { dates: [occurrence('2026-10-01', row.earlier.dates[0].estimate), occurrence('2026-10-04', row.earlier.dates[1].estimate)] },
    later: { dates: [occurrence('2026-10-07', row.later.dates[0].estimate), occurrence('2026-10-10', row.later.dates[1].estimate)] },
  }));
  assert.equal(evaluateLighterWeek(shortSpan, { program: program(), state: state(), todayISO: TODAY }).reason, 'evidence');

  const poorEffort = model();
  poorEffort.comparisons[0].later.dates[0].ratings = { eligible: 4, rated: 1, hard: 1 };
  assert.equal(evaluateLighterWeek(poorEffort, { program: program(), state: state(), todayISO: TODAY }).reason, 'evidence');

  const partial = model();
  partial.comparisons[0].later.dates[0].partial = true;
  assert.equal(evaluateLighterWeek(partial, { program: program(), state: state(), todayISO: TODAY }).reason, 'evidence');

  const conflicting = model();
  conflicting.comparisons[0].partialDates = ['2026-11-11'];
  assert.equal(evaluateLighterWeek(conflicting, { program: program(), state: state(), todayISO: TODAY }).reason, 'evidence');

  const oneLift = model();
  oneLift.comparisons = oneLift.comparisons.slice(0, 1);
  assert.equal(evaluateLighterWeek(oneLift, { program: program(), state: state(), todayISO: TODAY }).reason, 'evidence');

  const setMismatch = model();
  setMismatch.comparisons[0].later.dates[0].plannedSets = 3;
  assert.equal(evaluateLighterWeek(setMismatch, { program: program(), state: state(), todayISO: TODAY }).reason, 'evidence');
});

test('a planned deload, a touched week, a catalogue plan or a missing modifier is ineligible', () => {
  const deloadProgram = program();
  deloadProgram.weeklyVolModifiers['6'].intensityLabel = 'Deload week';
  const deload = evaluateLighterWeek(model(), { program: deloadProgram, state: state(), todayISO: TODAY });
  assert.equal(deload.eligible, false);
  assert.equal(deload.reason, 'already-deload');
  assert.equal(deload.lifts.length, 2, 'the otherwise eligible comparison is retained for the copy');

  const conditional = program();
  conditional.weeklyVolModifiers['6'].intensityLabel = 'Deload if bench stalls';
  assert.equal(evaluateLighterWeek(model(), { program: conditional, state: state(), todayISO: TODAY }).reason, 'already-deload');

  const touched = state({ weeks: { '6': { lifts: { mon: [{ w: '80', r: '5', c: true }] } } } });
  assert.equal(evaluateLighterWeek(model(), { program: program(), state: touched, todayISO: TODAY }).reason, 'touched-week');

  const touchedCount = state({ weeks: { '6': { liftMeta: { mon: { 'Bench Press': { plannedSets: 3 } } } } } });
  assert.equal(evaluateLighterWeek(model(), { program: program(), state: touchedCount, todayISO: TODAY }).reason, 'touched-week');

  const catalogue = state({ customPrograms: [] });
  const catalogueResult = evaluateLighterWeek(model(), { program: program(), state: catalogue, todayISO: TODAY });
  assert.equal(catalogueResult.reason, 'catalogue-plan');
  assert.equal(catalogueResult.lifts.length, 2);

  const noModifier = program();
  delete noModifier.weeklyVolModifiers['6'];
  assert.equal(evaluateLighterWeek(model(), { program: noModifier, state: state(), todayISO: TODAY }).reason, 'target-modifier');

  const specialized = program({ progressionModel: 'shed-pplul' });
  assert.equal(evaluateLighterWeek(model(), { program: specialized, state: state(), todayISO: TODAY }).reason, 'specialized-plan');

  const inherited = program({ sourceProgramId: 'jt_shed_edition' });
  assert.equal(evaluateLighterWeek(model(), { program: inherited, state: state(), todayISO: TODAY }).reason, 'specialized-plan');
});

test('planned deload weeks are excluded from the attendance denominator', () => {
  const p = program();
  p.weeklyVolModifiers['2'].intensityLabel = 'Deload week';
  const m = model();
  m.schedule.rows = [
    scheduleRow(1, 0), scheduleRow(1, 1),
    scheduleRow(2, 2), scheduleRow(2, 3),
    scheduleRow(3, 4), scheduleRow(3, 5),
  ];
  // Five non-deload opportunities are required; only four remain after
  // excluding the planned deload week's two rows.
  assert.equal(evaluateLighterWeek(m, { program: p, state: state(), todayISO: TODAY }).reason, 'planned');
});

test('the target must be the upcoming week on the current activation and after today', () => {
  const staleWeek = state({ weekStartedAt: '2026-11-16' });
  assert.equal(evaluateLighterWeek(model(), { program: program(), state: staleWeek, todayISO: TODAY }).reason, 'schedule');

  const past = evaluateLighterWeek(model(), { program: program(), state: state(), todayISO: '2026-11-30' });
  assert.equal(past.reason, 'target-week');

  const otherActivation = state({ activations: [{ id: 'act', programId: 'other', startWeek: 1, startedAt: '2026-10-26T09:00:00Z' }] });
  assert.equal(evaluateLighterWeek(model(), { program: program(), state: otherActivation, todayISO: TODAY }).reason, 'activation');

  assert.equal(evaluateLighterWeek(null, { program: program(), state: state(), todayISO: TODAY }).reason, 'unavailable');
});

test('isTargetWeekTouched ignores blank scaffolding but catches real input', () => {
  assert.equal(isTargetWeekTouched({}, 6), false);
  assert.equal(isTargetWeekTouched({ weeks: { '6': { lifts: { mon: [{ w: '', r: '', c: false }] } } } }, 6), false);
  assert.equal(isTargetWeekTouched({ weeks: { '6': { sessionStatus: { mon: 'in_progress' } } } }, 6), true);
  assert.equal(isTargetWeekTouched({ weeks: { '6': { sessionSummary: { mon: { finishedAt: '2026-11-30T10:00:00Z' } } } } }, 6), true);
});
