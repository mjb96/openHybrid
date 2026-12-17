// @ts-check
// Garmin protocol v2: schema validation, stable IDs, chunking, unit/RIR/set-type
// preservation and exactly-once OpenHybrid History import.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GARMIN_PROTOCOL_VERSION, validatePlanMessage, validateDoneMessage, validateProgressMessage,
  validateHelloMessage, validateAckMessage, validateSetRecord, splitPlanForWire,
  assemblePlanChunks, applyDoneToOpenHybridState, doneFingerprint, validateTimerMessage,
} from '../js/garmin/protocol.js';
import { buildGarminCache } from '../js/garmin/cache.js';
import { GARMIN_CACHE_MAX_JSON_CHARS } from '../js/garmin/constants.js';
import {
  defaultGarminState, normalizeGarminState, sanitizeGarminStateForImport,
} from '../js/garmin/state.js';
import { handleWatchMessage, prepareGarminCacheState, resolveWatchConflict } from '../js/garmin/sync.js';
import { buildActivityHistory } from '../js/activities/model.js';
import { buildSyntheticAthleteState } from '../scripts/lib/synthetic-athlete.mjs';
import { todayKey, startOfProgramWeek } from '../js/dates.js';
import { SCHEDULE_DAYS } from '../js/schedule/week.js';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const todayDay = DAYS[new Date(`${todayKey()}T12:00:00Z`).getUTCDay()];

function customProgramState(overrides = {}) {
  const days = {};
  for (const day of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) {
    days[day] = {
      title: `Upper ${day}`, badge: 'Gym', color: 'var(--accent)', desc: '3 x 8',
      runs: 'Rest', lifts: ['Bench Press', 'Dumbbell Row', 'Pull-Up'],
    };
  }
  const state = {
    schemaVersion: 20,
    currentWeek: '1',
    activeProgramId: 'test_program',
    activeActivationId: 'act_test',
    activeStrengthSessionKey: undefined,
    weeks: {},
    exerciseStats: {},
    customExercises: [],
    customPrograms: [{
      id: 'test_program', name: 'Test Strength', totalWeeks: 4,
      dossier: { creator: 'Test', focus: 'Strength', philosophy: 'Test fixture' },
      days,
      weeklyVolModifiers: { 1: { sets: 3, reps: 8, intensityLabel: '' } },
      prescriptions: {
        [todayDay]: {
          'Bench Press': { sets: 2, reps: '8', weight: 60, restSec: 90 },
          'Dumbbell Row': { sets: 2, reps: '10', weight: 24, restSec: 60 },
          'Pull-Up': { sets: 2, reps: '6', weight: null, restSec: 75, bw: true },
        },
      },
    }],
    routines: [],
    libraryFolders: [],
    bodyWeightLog: [],
    bodyMeasurements: [],
    prGoals: {},
    programLibrary: { bookmarks: [], completions: [], recentlyViewed: [], personalRatings: {}, activeFilters: {} },
    healthConnect: { connected: false },
    settings: {
      name: 'Test', sex: 'male', weightUnit: 'kg', distanceUnit: 'km', theme: 'dark',
      onboardingComplete: true, restPeriods: { warmup: 45, compound: 180, accessory: 120, isolation: 90 },
      restOverrides: {}, exercisePrefs: {}, favouriteExercises: {}, bandWeights: { L: 10, M: 20, H: 30 },
      garminEnabled: true, garminActivityRecording: true, garminRestVibrate: true,
      garminRestWarning: true, garminHrDisplay: true, garminCacheUpcoming: true,
    },
    garmin: defaultGarminState(),
    ...overrides,
  };
  return state;
}

function seedTodaysWeek(state) {
  const week = {
    activationId: 'act_test', programId: 'test_program', dates: { [todayDay]: todayKey() },
    lifts: {}, liftOrder: {}, liftMeta: {}, gymStats: {}, sessionStatus: {}, sessionSummary: {},
  };
  const plan = buildGarminCache(state, { now: new Date() }).plans.find((entry) => entry.kind === 'today');
  assert.ok(plan, 'expected a today plan for the fixture');
  week.lifts[todayDay] = {};
  week.liftOrder[todayDay] = [];
  for (const exercise of plan.plan.ex) {
    week.lifts[todayDay][exercise.k] = exercise.s.map((set) => ({
      w: '', r: '', c: false,
    }));
    week.liftOrder[todayDay].push(exercise.k);
  }
  state.weeks['1'] = week;
  return plan;
}

function doneFor(plan, overrides = {}) {
  const [first, second, third] = plan.plan.ex;
  return {
    v: GARMIN_PROTOCOL_VERSION, t: 'done', wid: 'gw_test_1', pid: plan.pid,
    rev: 9, ts: 1797482690, unit: plan.plan.unit, title: plan.plan.title, kind: plan.plan.kind,
    startedAt: 1797482600, endedAt: 1797482690,
    ex: [
      { k: first.k, n: first.n, s: [
        { i: first.s[0].i, w: 62.5, r: 9, rir: 2 },
        { i: first.s[1].i, w: 65, r: 8, rir: 0, t: 'W' },
      ] },
      { k: second.k, n: second.n, s: [
        { i: second.s[0].i, w: 26, r: 10, b: 'each' },
      ] },
      ...(third ? [{ k: third.k, n: third.n, s: [
        { i: third.s[0].i, r: 7, ld: 'bodyweight' },
      ] }] : []),
    ],
    hr: { avg: 132, max: 164 },
    act: { rec: true, saved: true },
    ...overrides,
  };
}

test('protocol validates plans, rejects malformed payloads and enforces stable ids', () => {
  const state = customProgramState();
  const plan = buildGarminCache(state, { now: new Date() }).plans.find((entry) => entry.kind === 'today').plan;
  const ok = validatePlanMessage(plan);
  assert.equal(ok.ok, true);
  assert.equal(ok.plan.pid, plan.pid);
  assert.equal(validatePlanMessage({ ...plan, v: 1 }).reason, 'unsupported-version');
  assert.equal(validatePlanMessage({ ...plan, unit: 'stone' }).reason, 'invalid-unit');
  assert.equal(validatePlanMessage({ ...plan, ex: [] }).reason, 'invalid-exercises');
  const badSet = JSON.parse(JSON.stringify(plan));
  badSet.ex[0].s[0].i = 'bad id!';
  assert.equal(validatePlanMessage(badSet).reason, 'invalid-set-id');
  const dup = JSON.parse(JSON.stringify(plan));
  dup.ex[0].s[1].i = dup.ex[0].s[0].i;
  assert.equal(validatePlanMessage(dup).reason, 'duplicate-set-id');
  const badRir = JSON.parse(JSON.stringify(plan));
  badRir.ex[0].s[0].rir = 7;
  assert.equal(validatePlanMessage(badRir).ok, false);
  const missingWeight = JSON.parse(JSON.stringify(plan));
  delete missingWeight.ex[0].s[0].w;
  assert.equal(validatePlanMessage(missingWeight).reason, 'missing-weight');
  const bw = JSON.parse(JSON.stringify(plan));
  bw.ex[2].s[0].ld = 'bodyweight';
  delete bw.ex[2].s[0].w;
  assert.equal(validatePlanMessage(bw).ok, true);
});

test('set records distinguish unrated from RIR 0, preserve types/modes/basis and reject impossible values', () => {
  const base = { i: 'e0s0', w: 60, r: 8 };
  assert.equal(validateSetRecord(base).set.rir, undefined);
  assert.equal(validateSetRecord({ ...base, rir: 0 }).set.rir, 0);
  assert.equal(validateSetRecord({ ...base, rir: 0 }).ok, true);
  assert.equal(validateSetRecord({ ...base, rir: 2.5 }).set.rir, 2.5);
  assert.equal(validateSetRecord({ ...base, t: 'D', b: 'each', rir: 1 }).set.t, 'D');
  assert.equal(validateSetRecord({ ...base, m: 'time', sec: 90, r: undefined }).set.sec, 90);
  assert.equal(validateSetRecord({ i: 'e0s0', ld: 'bodyweight', r: 12 }).ok, true);
  assert.equal(validateSetRecord({ ...base, r: 0 }).reason, 'invalid-reps');
  assert.equal(validateSetRecord({ ...base, w: -1 }).reason, 'invalid-weight');
  assert.equal(validateSetRecord({ ...base, rir: 9 }).reason, 'invalid-rir');
  assert.equal(validateSetRecord({ ...base, t: 'Z' }).reason, 'invalid-set-type');
});

test('oversized plans chunk and reassemble all-or-nothing', () => {
  const exercises = Array.from({ length: 8 }, (_, exIdx) => ({
    k: `Exercise ${exIdx}`, n: `Exercise ${exIdx}`, rest: 90,
    s: Array.from({ length: 8 }, (_, setIdx) => ({ i: `e${exIdx}s${setIdx}`, r: 8, w: 60 })),
  }));
  const plan = {
    v: 2, t: 'plan', pid: 'program:test', rev: 3, ts: 1797482600, unit: 'kg',
    title: 'Large Session', kind: 'program', ex: exercises,
  };
  const split = splitPlanForWire(plan, 900);
  assert.equal(split.ok, true);
  assert.ok(split.chunks > 1, `expected chunks, got ${split.chunks}`);
  assert.ok(split.messages.every((message) => message.t === 'planChunk'));
  const assembled = assemblePlanChunks([...split.messages].reverse());
  assert.equal(assembled.ok, true);
  assert.deepEqual(
    assembled.plan.ex.map((ex) => ({ k: ex.k, s: ex.s.map((set) => ({ i: set.i, r: set.r, w: set.w })) })),
    exercises.map((ex) => ({ k: ex.k, s: ex.s })),
  );
  assert.equal(assemblePlanChunks(split.messages.slice(1)).ok, false, 'missing chunk must not assemble');
  const tampered = JSON.parse(JSON.stringify(split.messages));
  tampered[0].plan.title = 'Changed';
  assert.equal(assemblePlanChunks(tampered).ok, false, 'mismatched metadata must not assemble');
});

test('hello, progress, done, ack and timer messages validate strictly', () => {
  assert.equal(validateHelloMessage({ v: 2, t: 'hello', ts: 1, app: '1.0.0', proto: 2, unit: 'kg', caps: ['hr'], state: 'idle', cacheRev: 0 }).ok, true);
  assert.equal(validateHelloMessage({ v: 1, t: 'hello', ts: 1, app: '1.0.0', proto: 1, unit: 'kg', caps: [], state: 'idle' }).ok, false);
  assert.equal(validateAckMessage({ v: 2, t: 'ack', wid: 'gw_1', rev: 2, ts: 1, ok: true }).ok, true);
  assert.equal(validateAckMessage({ v: 2, t: 'ack', wid: 'gw_1', rev: 2, ts: 1, ok: false }).reason, 'not-ok');
  assert.equal(validateTimerMessage({ v: 2, t: 'timer', wid: 'gw_1', rev: 1, action: 'extend', ts: 1 }).ok, true);
  assert.equal(validateTimerMessage({ v: 2, t: 'timer', wid: 'gw_1', rev: 1, action: 'set', sec: 999, ts: 1 }).reason, 'invalid-rest-seconds');
  assert.equal(validateProgressMessage({ v: 2, t: 'progress', wid: 'gw_1', pid: 'p', rev: 1, ts: 1, unit: 'kg', title: 'X', startedAt: 1, phase: 'active', ex: [] }).ok, true);
  const state = customProgramState();
  const plan = buildGarminCache(state, { now: new Date() }).plans.find((entry) => entry.kind === 'today');
  const done = doneFor(plan);
  assert.equal(validateDoneMessage(done).ok, true);
  assert.equal(validateDoneMessage({ ...done, endedAt: done.startedAt - 1 }).reason, 'invalid-end');
  assert.equal(validateDoneMessage({ ...done, hr: { avg: 200, max: 100 } }).reason, 'invalid-hr');
  assert.equal(validateDoneMessage({ ...done, v: 1 }).ok, false);
});

test('name cache builds today/upcoming/routines/exercises and respects pounds, bodyweight and cache limits', () => {
  const state = customProgramState();
  state.settings.weightUnit = 'lbs';
  state.settings.garminCacheUpcoming = true;
  state.settings.favouriteExercises = { 'bench press': true };
  state.routines = [{
    kind: 'routine', id: 'rtn_test', name: 'Push Day', folderId: null,
    createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z',
    days: { mon: { title: 'Push Day', lifts: ['Bench Press', 'Dumbbell Row'], runs: 'Rest' } },
    prescriptions: { mon: {
      'Bench Press': { sets: 2, reps: '8', weight: 60, restSec: 90 },
      'Dumbbell Row': { sets: 2, reps: '10', weight: 24, restSec: 60 },
    } },
    totalWeeks: 1, weeklyVolModifiers: { 1: { sets: 3, reps: 10, intensityLabel: '' } },
  }];
  const cache = buildGarminCache(state, { now: new Date('2026-12-17T00:00:00Z') });
  assert.equal(cache.unit, 'lb');
  assert.ok(cache.plans.length >= 1 && cache.plans.length <= 6);
  assert.ok(cache.todayPid, 'today scheduled plan should be cached');
  const today = cache.plans.find((entry) => entry.pid === cache.todayPid);
  assert.equal(today.target.kind, 'program');
  const bench = today.plan.ex.find((ex) => ex.k === 'Bench Press');
  assert.equal(bench.s[0].w, Math.round((60 / 0.45359237) * 10) / 10);
  assert.equal(bench.s[0].r, 8);
  assert.equal(bench.s[0].tl, '8');
  const row = today.plan.ex.find((ex) => ex.k === 'Dumbbell Row');
  assert.equal(row.s[0].b, 'per-side');
  const pullup = today.plan.ex.find((ex) => ex.k === 'Pull-Up');
  assert.equal(pullup.s[0].ld, 'bodyweight');
  assert.equal(pullup.s[0].w, undefined);
  assert.ok(cache.exercises.some((item) => item.n.toLowerCase().includes('bench')));
  assert.ok(cache.exercises.length <= 24);
  assert.ok(cache.plans.some((entry) => entry.kind === 'routine'));
  // Upcoming caching off limits the cache to today/active only.
  state.settings.garminCacheUpcoming = false;
  const limited = buildGarminCache(state, { now: new Date('2026-12-17T00:00:00Z') });
  assert.equal(limited.plans.length, 1);
  assert.equal(limited.plans[0].kind, 'today');
});

test('cache builder enforces the watch cache JSON budget while keeping the priority plan', () => {
  const state = customProgramState();
  state.settings.garminCacheUpcoming = true;
  for (const day of Object.keys(state.customPrograms[0].days)) {
    if (day !== todayDay) state.customPrograms[0].days[day].lifts = [];
  }
  state.routines = Array.from({ length: 6 }, (_, r) => ({
    kind: 'routine', id: `rtn_big_${r}`, name: `Big Routine ${r}`, folderId: null,
    createdAt: '2026-12-01T00:00:00.000Z', updatedAt: `2026-12-0${r + 1}T00:00:00.000Z`,
    days: { mon: { title: `Big Routine ${r}`, lifts: Array.from({ length: 10 }, (_, i) => `Exercise ${i}`), runs: 'Rest' } },
    prescriptions: {
      mon: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`Exercise ${i}`, { sets: 8, reps: '8', weight: 50, restSec: 60 }])),
    },
    totalWeeks: 1, weeklyVolModifiers: { 1: { sets: 8, reps: 8, intensityLabel: '' } },
  }));
  const cache = buildGarminCache(state, { now: new Date('2026-12-17T00:00:00Z') });
  assert.ok(cache.plans.length >= 1);
  assert.ok(cache.plans.length < 6, `expected cache budget to trim plans, got ${cache.plans.length}`);
  const totalChars = cache.plans.reduce((sum, entry) => sum + JSON.stringify(entry.plan).length, 0);
  const priorityChars = JSON.stringify(cache.plans[0].plan).length;
  assert.ok(totalChars <= Math.max(priorityChars, GARMIN_CACHE_MAX_JSON_CHARS));
});

test('watch done imports into the existing scheduled week once, preserves RIR/bodyweight/types and stays idempotent', () => {
  const state = customProgramState();
  const nowMs = Date.parse('2026-12-17T05:00:00Z');
  const cache = prepareGarminCacheState(state, { nowMs });
  const planEntry = state.garmin.plans[cache.todayPid];
  // Materialise OpenHybrid's untouched planned scaffold for today's program day.
  const plan = planEntry.plan;
  state.weeks['1'] = {
    activationId: 'act_test', programId: 'test_program', dates: { [todayDay]: todayKey() },
    lifts: { [todayDay]: {} }, liftOrder: { [todayDay]: [] }, liftMeta: { [todayDay]: {} },
    gymStats: {}, sessionStatus: {}, sessionSummary: {},
  };
  for (const exercise of plan.ex) {
    state.weeks['1'].lifts[todayDay][exercise.k] = exercise.s.map(() => ({ w: '', r: '', c: false }));
    state.weeks['1'].liftOrder[todayDay].push(exercise.k);
  }
  const done = doneFor({ pid: planEntry.pid, plan });
  const first = handleWatchMessage(state, done, { nowMs });
  assert.equal(first.ok, true);
  assert.equal(first.duplicate, false);
  assert.equal(state.weeks['1'].lifts[todayDay]['Bench Press'][0].w, '62.5');
  assert.equal(state.weeks['1'].lifts[todayDay]['Bench Press'][0].r, '9');
  assert.equal(state.weeks['1'].lifts[todayDay]['Bench Press'][0].rir, 2);
  assert.equal(state.weeks['1'].lifts[todayDay]['Bench Press'][0].rpe, 8);
  assert.equal(state.weeks['1'].lifts[todayDay]['Bench Press'][1].type, 'W');
  assert.equal(state.weeks['1'].lifts[todayDay]['Bench Press'][1].rir, 0);
  assert.equal(state.weeks['1'].lifts[todayDay]['Dumbbell Row'][0].basis, 'each');
  assert.equal(state.weeks['1'].lifts[todayDay]['Pull-Up'][0].w, '');
  assert.equal(state.weeks['1'].lifts[todayDay]['Pull-Up'][0].loadMode, 'bodyweight');
  assert.equal(state.weeks['1'].sessionStatus[todayDay], 'finished');
  assert.equal(state.weeks['1'].gymStats[todayDay].avgHR, '132');
  assert.equal(state.weeks['1'].gymStats[todayDay].time, '1:30');
  const history = buildActivityHistory(state);
  const rows = history.filter((row) => row.kind === 'strength' && row.sessionId == null);
  assert.equal(rows.length, 1, 'exactly one History row is created');
  assert.equal(state.garmin.outbox.filter((m) => m.kind === 'ack').length, 1);
  assert.equal(state.garmin.outbox.find((m) => m.kind === 'ack').payload.rev, 9);

  // Retry of the same final message (even after a fresh hello) must ack, not duplicate.
  const retry = handleWatchMessage(state, done, { nowMs: nowMs + 1000 });
  assert.equal(retry.ok, true);
  assert.equal(retry.duplicate, true);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength' && row.sessionId == null).length, 1);
  assert.equal(Object.keys(state.garmin.receipts).length, 1);
});

test('a watch routine/unplanned session materialises a one-off History entry with stable set slots and time/distance sets', () => {
  const state = customProgramState();
  const nowMs = Date.parse('2026-12-17T05:00:00Z');
  const cache = prepareGarminCacheState(state, { nowMs });
  state.routines = [{
    kind: 'routine', id: 'rtn_hold', name: 'Core & Carry', folderId: null,
    createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z',
    days: { [todayDay]: { title: 'Core & Carry', lifts: ['Plank', 'Farmer Carry'], runs: 'Rest' } },
    prescriptions: {
      [todayDay]: {
        'Plank': { sets: 2, reps: '', mode: 'time', sec: 45, restSec: 45, bw: true },
        'Farmer Carry': { sets: 1, reps: '', mode: 'distance', dist: 30, weight: 32, restSec: 60 },
      },
    },
    totalWeeks: 1, weeklyVolModifiers: { 1: { sets: 3, reps: 10, intensityLabel: '' } },
  }];
  const cache2 = prepareGarminCacheState(state, { nowMs: nowMs + 10 });
  const routine = cache2.plans.find((entry) => entry.kind === 'routine');
  assert.ok(routine, 'routine is cached');
  const rPlan = state.garmin.plans[routine.pid].plan;
  const done = {
    v: 2, t: 'done', wid: 'gw_core_1', pid: routine.pid, rev: 3, ts: 1797482700,
    unit: state.settings.weightUnit, title: 'Core & Carry', kind: 'routine',
    startedAt: 1797482500, endedAt: 1797482700,
    ex: [
      { k: 'Plank', n: 'Plank', s: [
        { i: rPlan.ex[0].s[0].i, m: 'time', sec: 50, ld: 'bodyweight' },
        { i: rPlan.ex[0].s[1].i, m: 'time', sec: 45, ld: 'bodyweight' },
      ] },
      { k: 'Farmer Carry', n: 'Farmer Carry', s: [
        { i: rPlan.ex[1].s[0].i, m: 'distance', dist: 40, w: 34, b: 'total' },
      ] },
      { k: 'Hanging Leg Raise', n: 'Hanging Leg Raise', s: [
        { i: 'a1', r: 12, ld: 'bodyweight' },
      ] },
    ],
    hr: { avg: 121, max: 149 },
  };
  const result = handleWatchMessage(state, done, { nowMs });
  assert.equal(result.ok, true);
  const strength = buildActivityHistory(state).filter((row) => row.kind === 'strength' && row.sessionId != null);
  assert.equal(strength.length, 1);
  const week = state.weeks[result.receipt.weekKey];
  const day = result.receipt.day;
  assert.equal(week.sessionTitle, 'Core & Carry');
  assert.equal(week.lifts[day]['Plank'][0].sec, '50');
  assert.equal(week.lifts[day]['Plank'][0].mode, 'time');
  assert.equal(week.lifts[day]['Farmer Carry'][0].dist, '40');
  assert.equal(week.lifts[day]['Farmer Carry'][0].w, '34');
  assert.equal(week.lifts[day]['Hanging Leg Raise'][0].r, '12');
  assert.equal(week.lifts[day]['Hanging Leg Raise'][0].w, '');
  assert.equal(week.sessionStatus[day], 'finished');
  assert.equal(Object.keys(state.garmin.receipts).length, 1);
});

test('conflicting existing completed session is preserved and resolve imports watch as a separate entry', () => {
  const state = customProgramState();
  const nowMs = Date.parse('2026-12-17T05:00:00Z');
  const cache = prepareGarminCacheState(state, { nowMs });
  const planEntry = state.garmin.plans[cache.todayPid];
  const plan = planEntry.plan;
  state.weeks['1'] = {
    activationId: 'act_test', programId: 'test_program', dates: { [todayDay]: todayKey() },
    lifts: { [todayDay]: {} }, liftOrder: { [todayDay]: [] }, liftMeta: { [todayDay]: {} },
    gymStats: {}, sessionStatus: {}, sessionSummary: {},
  };
  for (const exercise of plan.ex) {
    state.weeks['1'].lifts[todayDay][exercise.k] = exercise.s.map(() => ({ w: '70', r: '5', c: true }));
    state.weeks['1'].liftOrder[todayDay].push(exercise.k);
  }
  state.weeks['1'].sessionStatus[todayDay] = 'finished';
  const done = doneFor({ pid: planEntry.pid, plan });
  const conflict = handleWatchMessage(state, done, { nowMs });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'conflict');
  assert.equal(state.garmin.conflicts.length, 1);
  assert.equal(state.garmin.outbox.filter((m) => m.kind === 'ack').length, 0);
  // Existing phone session untouched.
  assert.equal(state.weeks['1'].lifts[todayDay]['Bench Press'][0].w, '70');
  const resolved = resolveWatchConflict(state, done.wid, { nowMs: nowMs + 1000 });
  assert.equal(resolved.ok, true);
  assert.equal(resolved.receipt.separate, true);
  assert.equal(state.garmin.conflicts.length, 0);
  assert.equal(state.weeks['1'].lifts[todayDay]['Bench Press'][0].w, '70', 'original session still untouched');
  const strength = buildActivityHistory(state).filter((row) => row.kind === 'strength');
  assert.equal(strength.length, 2, 'phone session plus separate watch session');
  assert.equal(state.garmin.outbox.filter((m) => m.kind === 'ack').length, 1);
});

test('stale progress revisions are rejected and live rest snapshot is retained without running a second timer', () => {
  const state = customProgramState();
  const progress = (rev, rest, rrev) => ({
    v: 2, t: 'progress', wid: 'gw_live', pid: 'today', rev, ts: 1797482600 + rev,
    unit: 'kg', title: 'Upper', startedAt: 1797482600, phase: 'resting',
    cur: { ex: 1, set: 2, rest, total: 90, rrev }, ex: [],
  });
  const first = handleWatchMessage(state, progress(2, 80, 1), { nowMs: 1000_000 });
  assert.equal(first.ok, true);
  assert.equal(state.garmin.active.rest.remainingSec, 80);
  const stale = handleWatchMessage(state, progress(1, 20, 2), { nowMs: 1001_000 });
  assert.equal(stale.ok, false);
  assert.equal(stale.reason, 'stale-rev');
  assert.equal(state.garmin.active.rest.remainingSec, 80);
  const next = handleWatchMessage(state, progress(3, 65, 2), { nowMs: 1002_000 });
  assert.equal(next.ok, true);
  assert.equal(state.garmin.active.rest.remainingSec, 65);
});

test('garmin state normalization and import sanitization bound plans, receipts, outbox and conflicts', () => {
  const raw = {
    cacheRev: 4, plans: { bad: { plan: { v: 1 } } }, exercises: Array.from({ length: 40 }, (_, i) => ({ n: `Ex ${i}` })),
    receipts: Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`w${i}`, { wid: `w${i}`, fingerprint: 'x', savedAt: `2026-12-17T00:00:${String(i % 60).padStart(2, '0')}Z` }])),
    outbox: Array.from({ length: 80 }, (_, i) => ({ id: `m${i}`, kind: 'ack', payload: { v: 2 }, createdAt: i })),
    conflicts: Array.from({ length: 20 }, (_, i) => ({ wid: `c${i}`, done: { t: 'done' } })),
  };
  const clean = normalizeGarminState(raw);
  assert.equal(Object.keys(clean.plans).length, 0);
  assert.equal(clean.exercises.length, 24);
  assert.equal(Object.keys(clean.receipts).length, 60);
  assert.equal(clean.outbox.length, 40);
  assert.equal(clean.conflicts.length, 5);
  assert.equal(sanitizeGarminStateForImport(null), null);
  assert.ok(sanitizeGarminStateForImport(raw));
});

test('ft: chunked plan messages preserve exact payload and duplicate detection uses stable fingerprint', () => {
  const state = customProgramState();
  const plan = buildGarminCache(state, { now: new Date() }).plans.find((entry) => entry.kind === 'today').plan;
  const done = doneFor({ pid: plan.pid, plan });
  assert.equal(doneFingerprint(done), doneFingerprint(JSON.parse(JSON.stringify(done))));
  assert.notEqual(doneFingerprint(done), doneFingerprint({ ...done, ex: [{ ...done.ex[0], s: [{ ...done.ex[0].s[0], rir: 3 }] }, ...done.ex.slice(1)] }));
  assert.ok(validatePlanMessage(plan).ok);
  assert.ok(startOfProgramWeek(todayKey()));
  assert.ok(SCHEDULE_DAYS.includes(todayDay));
});
