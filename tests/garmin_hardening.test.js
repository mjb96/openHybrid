// @ts-check
// Production-hardening regressions: durable acknowledgements, reconciled
// watch/phone limits, bounded done chunking, cache/plan revision recovery and
// storage-failure rollback.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GARMIN_PROTOCOL_VERSION, GARMIN_MAX_PLAN_EXERCISES, GARMIN_MAX_SETS_PER_EXERCISE,
  GARMIN_MAX_WORKOUT_SETS, GARMIN_MAX_CACHED_EXERCISES, GARMIN_MAX_RESULT_EXERCISES,
  GARMIN_MAX_RESULT_SETS, GARMIN_MAX_DONE_CHUNKS, GARMIN_MAX_DONE_CHUNK_EXERCISES,
  GARMIN_MAX_DONE_CHUNK_SETS, GARMIN_MAX_WIRE_BYTES, GARMIN_MAX_DONE_TRANSFERS,
} from '../js/garmin/constants.js';
import {
  validateDoneMessage, validateDoneChunkMessage, splitDoneForWire, assembleDoneChunks,
  doneFingerprint, validatePlanMessage, validateHelloMessage, validateAckMessage,
} from '../js/garmin/protocol.js';
import {
  handleWatchMessage, prepareGarminCacheState, queueAck, nextDueOutboxMessage,
  markOutboxSent, GarminSyncService, resolveWatchConflict,
} from '../js/garmin/sync.js';
import { defaultGarminState, normalizeGarminState, sanitizeGarminStateForImport } from '../js/garmin/state.js';
import { buildGarminCache } from '../js/garmin/cache.js';
import { buildActivityHistory } from '../js/activities/model.js';
import { buildSyntheticAthleteState } from '../scripts/lib/synthetic-athlete.mjs';
import { getGarminRuntime, resetGarminRuntime } from '../js/garmin/status.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NOW = Date.parse('2026-12-17T06:00:00Z');
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const todayDay = DAYS[new Date(`${new Date(NOW).toISOString().slice(0, 10)}T12:00:00Z`).getUTCDay()];

function bigProgramState({ sets = 10, weight = 60, reps = 8 } = {}) {
  const exercises = Array.from({ length: 10 }, (_, i) => `Exercise ${i}`);
  const days = {};
  const prescriptions = {};
  for (const day of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) {
    days[day] = {
      title: `Upper ${day}`, badge: 'Gym', color: 'var(--accent)', desc: '',
      runs: 'Rest', lifts: [...exercises],
    };
    prescriptions[day] = Object.fromEntries(exercises.map((name) => [name, {
      sets, reps: String(reps), weight, restSec: 60,
    }]));
  }
  return {
    schemaVersion: 20,
    currentWeek: '1',
    activeProgramId: 'test_program',
    activeActivationId: 'act_test',
    activeStrengthSessionKey: undefined,
    weeks: {},
    exerciseStats: {},
    customExercises: [],
    customPrograms: [{
      id: 'test_program', name: 'Big Program', totalWeeks: 4,
      dossier: { creator: 'Test', focus: 'Strength', philosophy: 'Fixture' },
      days, prescriptions,
      weeklyVolModifiers: { 1: { sets, reps, intensityLabel: '' } },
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
  };
}

function routineState({ exerciseCount = 10, sets = 10, weight = 30, reps = 8 } = {}) {
  const state = bigProgramState({ sets: 1, weight: 30, reps: 8 });
  const exercises = Array.from({ length: exerciseCount }, (_, i) => `Routine Ex ${i}`);
  state.routines = [{
    kind: 'routine', id: 'rtn_big', name: 'Big Routine', folderId: null,
    createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z',
    days: { [todayDay]: { title: 'Big Routine', lifts: exercises, runs: 'Rest' } },
    prescriptions: {
      [todayDay]: Object.fromEntries(exercises.map((name) => [name, {
        sets, reps: String(reps), weight, restSec: 60,
      }])),
    },
    totalWeeks: 1, weeklyVolModifiers: { 1: { sets, reps, intensityLabel: '' } },
  }];
  return state;
}

function doneFromPlan(planEntry, overrides = {}) {
  const plan = planEntry.plan;
  return {
    v: 2, t: 'done', wid: 'gw_hard_1', pid: planEntry.pid, rev: 5, ts: Math.floor(NOW / 1000),
    unit: plan.unit, title: plan.title, kind: plan.kind,
    startedAt: Math.floor(NOW / 1000) - 600, endedAt: Math.floor(NOW / 1000),
    ph: plan.ph, pv: plan.rev,
    ex: plan.ex.map((exercise) => ({
      k: exercise.k, n: exercise.n,
      s: exercise.s.map((set) => ({
        i: set.i,
        w: set.w ?? 30,
        r: set.r ?? 8,
        ...(set.b ? { b: set.b } : {}),
      })),
    })),
    skipped: 0,
    ...overrides,
  };
}

function maxDoneFromPlan(planEntry) {
  const base = doneFromPlan(planEntry);
  // Plan has 10 exercises x 10 sets (100). Add two exercises x 10 sets = 120.
  const added = [0, 1].map((n) => ({
    k: `Added Ex ${n}`, n: `Added Ex ${n}`,
    s: Array.from({ length: 10 }, (_, i) => ({ i: `a${n * 10 + i + 1}`, w: 20, r: 10 })),
  }));
  return { ...base, wid: 'gw_max_chunk', ex: [...base.ex, ...added] };
}

function normalizeStateForRoundtrip(state) {
  // Mirrors a process restart: appState is serialized and re-parsed.
  return JSON.parse(JSON.stringify(state));
}

function reloadStateInPlace(state) {
  const copy = normalizeStateForRoundtrip(state);
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, copy);
  return state;
}

function fakeWindow() {
  return {
    calls: [],
    sent: [],
    CustomEvent: class CustomEvent { constructor(type) { this.type = type; } },
    document: { dispatchEvent() { return true; } },
  };
}

function attachFakeBridge(win) {
  const respond = (callbackId, payload) => {
    const text = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const registry = win.__openhybridGarminCB;
    if (registry && typeof registry[callbackId] === 'function') registry[callbackId](text);
  };
  win.HybridGarminBridge = {
    status(callbackId) { respond(callbackId, { ok: true, sdkState: 'ready', garminConnect: 'installed', selectedDeviceId: '1', devices: [{ id: '1', name: 'Watch', status: 'CONNECTED', appInstalled: true }], appInstalled: true }); },
    connect(deviceId, callbackId) { respond(callbackId, { ok: true }); },
    disconnect(callbackId) { respond(callbackId, { ok: true }); },
    refresh(callbackId) { respond(callbackId, { ok: true, devices: [] }); },
    selectDevice(deviceId, callbackId) { respond(callbackId, { ok: true }); },
    openApp(callbackId) { respond(callbackId, { ok: true }); },
    send(payload, callbackId) {
      const parsed = JSON.parse(payload);
      win.sent.push(parsed);
      win.calls.push(parsed.t);
      respond(callbackId, { ok: true, status: 'SUCCESS' });
    },
  };
}

function connectedService(state, win, save) {
  attachFakeBridge(win);
  const service = new GarminSyncService({
    getState: () => state,
    save,
    notify: () => {},
    win,
  });
  service.init();
  service.applyNativeStatus({
    sdkState: 'ready', garminConnect: 'installed', selectedDeviceId: '1',
    devices: [{ id: '1', name: 'Watch', status: 'CONNECTED', appInstalled: true }],
    appInstalled: true,
  });
  return service;
}

function acksFor(win, wid) {
  return win.sent.filter((message) => message.t === 'ack' && message.wid === wid);
}

test('watch and phone protocol limits are reconciled with the same constants', async () => {
  const source = await readFile(path.join(ROOT, 'garmin/connectiq/source/Protocol.mc'), 'utf8');
  const value = (name) => Number(new RegExp(`const ${name} = (\\d+);`).exec(source)?.[1]);
  assert.equal(value('VERSION'), GARMIN_PROTOCOL_VERSION);
  assert.equal(value('MAX_EXERCISES'), GARMIN_MAX_PLAN_EXERCISES);
  assert.equal(value('MAX_SETS_PER_EXERCISE'), GARMIN_MAX_SETS_PER_EXERCISE);
  assert.equal(value('MAX_TOTAL_SETS'), GARMIN_MAX_WORKOUT_SETS);
  assert.equal(value('MAX_CACHED_EXERCISES'), GARMIN_MAX_CACHED_EXERCISES);
  assert.equal(value('MAX_RESULT_EXERCISES'), GARMIN_MAX_RESULT_EXERCISES);
  assert.equal(value('MAX_RESULT_SETS'), GARMIN_MAX_RESULT_SETS);
  assert.equal(value('MAX_DONE_CHUNKS'), GARMIN_MAX_DONE_CHUNKS);
  assert.equal(value('MAX_DONE_CHUNK_EXERCISES'), GARMIN_MAX_DONE_CHUNK_EXERCISES);
  assert.equal(value('MAX_DONE_CHUNK_SETS'), GARMIN_MAX_DONE_CHUNK_SETS);
  // Watch logging must cap added sets/exercises at the same ceilings.
  const controller = await readFile(path.join(ROOT, 'garmin/connectiq/source/Controller.mc'), 'utf8');
  assert.match(controller, /totalSetCount\(\) >= OHProtocol\.MAX_RESULT_SETS/);
  assert.match(controller, /sets\.size\(\) >= OHProtocol\.MAX_SETS_PER_EXERCISE/);
  assert.match(controller, /l\.size\(\) >= OHProtocol\.MAX_RESULT_EXERCISES/);
  assert.match(controller, /Exercise already in workout/);
});

test('maximum completed workouts validate and chunk within wire bounds; duplicates/reordering fail closed', () => {
  const state = routineState();
  const cache = prepareGarminCacheState(state, { nowMs: NOW });
  const routine = cache.plans.find((entry) => entry.kind === 'routine');
  assert.ok(routine, 'routine plan cached');
  const done = maxDoneFromPlan(state.garmin.plans[routine.pid]);
  assert.equal(validateDoneMessage(done).ok, true);
  const split = splitDoneForWire(done);
  assert.equal(split.ok, true);
  assert.equal(split.chunks, GARMIN_MAX_DONE_CHUNKS);
  for (const message of split.messages) {
    assert.equal(validateDoneChunkMessage(message).ok, true);
    assert.ok(Math.ceil(JSON.stringify(message).length * 1.25) <= GARMIN_MAX_WIRE_BYTES,
      'chunk stays within the phone wire ceiling');
  }
  const reversed = assembleDoneChunks([...split.messages].reverse());
  assert.equal(reversed.ok, true);
  const normalizedDone = validateDoneMessage(done).done;
  assert.equal(doneFingerprint(reversed.done), doneFingerprint(normalizedDone));
  // Duplicate index, missing chunk, tampered metadata/cid fail closed.
  assert.equal(assembleDoneChunks([...split.messages.slice(0, -1), split.messages[0]]).ok, false);
  assert.equal(assembleDoneChunks(split.messages.slice(0, -1)).ok, false);
  const tampered = split.messages.map((m) => JSON.parse(JSON.stringify(m)));
  tampered[1].meta.title = 'Other';
  assert.equal(assembleDoneChunks(tampered).reason, 'chunk-mismatch');
  const badCid = split.messages.map((m) => JSON.parse(JSON.stringify(m)));
  badCid[0].cid = 'wrong:1';
  assert.equal(validateDoneChunkMessage(badCid[0]).reason, 'invalid-chunk-id');
  // 13 exercises / 121 sets / duplicate identities / duplicate set IDs are rejected.
  const tooMany = doneFromPlan(state.garmin.plans[routine.pid]);
  tooMany.ex = Array.from({ length: 13 }, (_, i) => ({ k: `Ex ${i}`, n: `Ex ${i}`, s: [{ i: `s${i}`, w: 20, r: 8 }] }));
  assert.equal(validateDoneMessage(tooMany).ok, false);
  const tooManySets = doneFromPlan(state.garmin.plans[routine.pid]);
  tooManySets.ex = [{ k: 'Ex 0', n: 'Ex 0', s: Array.from({ length: 20 }, (_, i) => ({ i: `s${i}`, w: 20, r: 8 })) }];
  // 20 sets in one exercise is valid; append enough exercises to exceed 120.
  tooManySets.ex.push({ k: 'Ex 1', n: 'Ex 1', s: Array.from({ length: 20 }, (_, i) => ({ i: `b${i}`, w: 20, r: 8 })) });
  tooManySets.ex.push({ k: 'Ex 2', n: 'Ex 2', s: Array.from({ length: 20 }, (_, i) => ({ i: `c${i}`, w: 20, r: 8 })) });
  tooManySets.ex.push({ k: 'Ex 3', n: 'Ex 3', s: Array.from({ length: 20 }, (_, i) => ({ i: `d${i}`, w: 20, r: 8 })) });
  tooManySets.ex.push({ k: 'Ex 4', n: 'Ex 4', s: Array.from({ length: 20 }, (_, i) => ({ i: `e${i}`, w: 20, r: 8 })) });
  tooManySets.ex.push({ k: 'Ex 5', n: 'Ex 5', s: Array.from({ length: 20 }, (_, i) => ({ i: `f${i}`, w: 20, r: 8 })) });
  tooManySets.ex.push({ k: 'Ex 6', n: 'Ex 6', s: Array.from({ length: 2 }, (_, i) => ({ i: `g${i}`, w: 20, r: 8 })) });
  assert.equal(tooManySets.ex.reduce((n, ex) => n + ex.s.length, 0), 122);
  assert.equal(validateDoneMessage(tooManySets).ok, false);
  const dupExercise = doneFromPlan(state.garmin.plans[routine.pid]);
  dupExercise.ex = [
    { k: 'Same', n: 'Same', s: [{ i: 'a1', w: 20, r: 8 }] },
    { k: 'Same', n: 'Same', s: [{ i: 'a2', w: 20, r: 8 }] },
  ];
  assert.equal(validateDoneMessage(dupExercise).ok, false);
  const dupSet = doneFromPlan(state.garmin.plans[routine.pid]);
  dupSet.ex = [
    { k: 'One', n: 'One', s: [{ i: 'a1', w: 20, r: 8 }] },
    { k: 'Two', n: 'Two', s: [{ i: 'a1', w: 20, r: 8 }] },
  ];
  assert.equal(validateDoneMessage(dupSet).ok, false);
  // Plan limits remain distinct and unchanged.
  assert.equal(GARMIN_MAX_RESULT_EXERCISES, 12);
  assert.equal(GARMIN_MAX_RESULT_SETS, 120);
});

test('chunked maximum workout survives reordered/duplicate/interrupted delivery across state reloads', () => {
  let state = routineState();
  const cache = prepareGarminCacheState(state, { nowMs: NOW });
  const routine = cache.plans.find((entry) => entry.kind === 'routine');
  const done = maxDoneFromPlan(state.garmin.plans[routine.pid]);
  const split = splitDoneForWire(done);
  assert.equal(split.ok, true);
  const messages = split.messages;
  const historyBefore = buildActivityHistory(state).filter((row) => row.kind === 'strength').length;
  // Interrupted transfer: partial chunks persist across a restart, no ack/no History.
  for (let i = 0; i < 5; i += 1) {
    const result = handleWatchMessage(state, messages[i], { nowMs: NOW + i });
    assert.equal(result.ok, true);
    assert.equal(result.complete, false);
    state = normalizeStateForRoundtrip(state);
  }
  assert.equal(Object.keys(state.garmin.doneTransfers).length, 1);
  assert.equal(Object.keys(state.garmin.doneTransfers[done.wid].chunks).length, 5);
  assert.equal(state.garmin.outbox.filter((m) => m.kind === 'ack').length, 0);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore);
  // Duplicate chunk (identical) is accepted idempotently; conflicting duplicate rejected.
  const duplicate = handleWatchMessage(state, messages[2], { nowMs: NOW + 10 });
  assert.equal(duplicate.ok, true);
  assert.equal(duplicate.duplicate, true);
  const conflictingChunk = JSON.parse(JSON.stringify(messages[2]));
  conflictingChunk.ex[0].s[0].r = 9;
  const conflictChunk = handleWatchMessage(state, conflictingChunk, { nowMs: NOW + 11 });
  assert.equal(conflictChunk.ok, false);
  assert.equal(conflictChunk.reason, 'chunk-conflict');
  // Deliver the intermediate chunks out of order (reversed), with a duplicate
  // mixed in, then the final chunk last.
  const rest = [...messages.slice(5, -1)].reverse();
  let final = null;
  for (let i = 0; i < rest.length; i += 1) {
    if (i === 2) handleWatchMessage(state, messages[0], { nowMs: NOW + 20 + i });
    final = handleWatchMessage(state, rest[i], { nowMs: NOW + 20 + i });
    assert.equal(final.ok, true);
    assert.equal(final.complete, false);
  }
  final = handleWatchMessage(state, messages[messages.length - 1], { nowMs: NOW + 80 });
  assert.ok(final, 'final chunk result exists');
  assert.equal(final.ok, true);
  assert.equal(final.complete, undefined);
  assert.equal(final.receipt.rev, done.rev);
  assert.equal(Object.keys(state.garmin.doneTransfers).length, 0);
  assert.equal(state.garmin.outbox.filter((m) => m.kind === 'ack').length, 1);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore + 1);
  // Duplicate chunk retry after receipt re-acks without touching History.
  const retry = handleWatchMessage(state, messages[0], { nowMs: NOW + 90 });
  assert.equal(retry.ok, true);
  assert.equal(retry.duplicate, true);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore + 1);
  // A chunk for the same wid with a different revision is rejected.
  const changed = JSON.parse(JSON.stringify(messages[0]));
  changed.rev = done.rev + 1;
  changed.cid = `${done.wid}:${changed.rev}`;
  const stale = handleWatchMessage(state, changed, { nowMs: NOW + 100 });
  assert.equal(stale.ok, false);
  assert.equal(stale.reason, 'conflict-with-saved-session');
});

test('done transfer storage bounds and import sanitization stay durable and bounded', () => {
  let state = routineState();
  const cache = prepareGarminCacheState(state, { nowMs: NOW });
  const routine = cache.plans.find((entry) => entry.kind === 'routine');
  const done = maxDoneFromPlan(state.garmin.plans[routine.pid]);
  const split = splitDoneForWire(done);
  handleWatchMessage(state, split.messages[0], { nowMs: NOW });
  const clean = normalizeGarminState(state.garmin);
  assert.equal(Object.keys(clean.doneTransfers).length, 1);
  assert.ok(Object.keys(clean.doneTransfers[done.wid].chunks).length === 1);
  const raw = {
    ...state.garmin,
    planHistory: Array.from({ length: 30 }, (_, i) => ({
      pid: 'routine:big', rev: i + 1, ts: NOW / 1000, title: 'Big', kind: 'routine', target: { kind: 'routine' },
      plan: { v: 2, t: 'plan', pid: 'routine:big', rev: i + 1, ts: NOW / 1000, unit: 'kg', title: 'Big', kind: 'routine', ex: [{ k: 'A', n: 'A', rest: 60, s: [{ i: 'e0s0', w: 10, r: 8 }] }] },
      cachedAt: `2026-12-17T00:00:${String(i % 60).padStart(2, '0')}Z`, ph: `ph${i}`,
    })),
    doneTransfers: Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`w${i}`, {
      wid: `w${i}`, pid: 'p', rev: 1, ts: 1, cid: `w${i}:1`, n: 1, meta: {}, chunks: { 0: { v: 2, t: 'doneChunk', wid: `w${i}`, pid: 'p', rev: 1, ts: 1, cid: `w${i}:1`, i: 0, n: 1, meta: {}, ex: [] } }, updatedAt: i,
    }])),
  };
  const bounded = normalizeGarminState(raw);
  assert.equal(bounded.planHistory.length, 12);
  assert.equal(Object.keys(bounded.doneTransfers).length, GARMIN_MAX_DONE_TRANSFERS);
  assert.ok(sanitizeGarminStateForImport(raw));
});

test('cache/config reconciliation survives reinstall, backup restore, watch replacement and diverged counters', () => {
  // Phone reinstall: new phone has rev 1 / new keys, watch reports rev 9 / old keys.
  resetGarminRuntime();
  let state = bigProgramState();
  const cache = prepareGarminCacheState(state, { nowMs: NOW });
  assert.equal(state.garmin.cacheRev, 1);
  const curKey = state.garmin.cacheHash;
  const cfgKey = state.garmin.configHash;
  state.garmin.outbox = [];
  const hello = {
    v: 2, t: 'hello', ts: Math.floor(NOW / 1000), app: '1.0.0', proto: 2, unit: 'kg',
    caps: ['v2', 'rir', 'hr', 'activity', 'chunk', 'doneChunk'], state: 'idle',
    cacheRev: 9, cacheKey: 'oldkey01', configRev: 7, configKey: 'oldcfg01',
  };
  const reconciled = handleWatchMessage(state, hello, { nowMs: NOW + 1000 });
  assert.equal(reconciled.ok, true);
  assert.equal(reconciled.sentCache, true);
  assert.equal(reconciled.sentConfig, true);
  assert.equal(state.garmin.cacheRev, 10, 'new cache revision exceeds the watch counter');
  assert.equal(state.garmin.configRev, 8, 'new config revision exceeds the watch counter');
  const outboxKinds = state.garmin.outbox.map((m) => m.kind);
  assert.equal(outboxKinds[0], 'config');
  assert.equal(state.garmin.outbox[0].payload.rev, 8);
  assert.equal(state.garmin.outbox[0].payload.ck, cfgKey);
  assert.equal(outboxKinds[1], 'cacheStart');
  assert.equal(state.garmin.outbox[1].payload.rev, 10);
  assert.equal(state.garmin.outbox[1].payload.key, curKey);
  const end = state.garmin.outbox.find((m) => m.kind === 'cacheEnd');
  assert.equal(end.payload.rev, 10);
  assert.equal(end.payload.key, curKey);
  const planned = state.garmin.outbox.find((m) => m.kind === 'plan' || m.kind === 'planChunk');
  assert.ok(planned, 'plan or chunked plan queued');
  const planMeta = planned.kind === 'plan' ? planned.payload : planned.payload.plan;
  assert.equal(planMeta.cacheRev, 10);
  assert.ok(planMeta.ph, 'plan carries its content hash');
  // Same revision but different content key (coincidental counter match) still reconciles.
  const state2 = bigProgramState();
  prepareGarminCacheState(state2, { nowMs: NOW });
  const revBefore = state2.garmin.cacheRev;
  state2.garmin.outbox = [];
  const sameRev = handleWatchMessage(state2, {
    ...hello, cacheRev: revBefore, cacheKey: 'otherkey', configRev: state2.garmin.configRev, configKey: 'othercfg',
  }, { nowMs: NOW + 2000 });
  assert.equal(sameRev.sentCache, true);
  assert.equal(state2.garmin.cacheRev, revBefore + 1);
  assert.equal(sameRev.sentConfig, true);
  // Exact revision+key+config match on normal reconnect: no unsolicited transfer.
  const state3 = bigProgramState();
  prepareGarminCacheState(state3, { nowMs: NOW });
  state3.garmin.outbox = [];
  const normal = handleWatchMessage(state3, {
    ...hello, cacheRev: state3.garmin.cacheRev, cacheKey: state3.garmin.cacheHash,
    configRev: state3.garmin.configRev, configKey: state3.garmin.configHash,
  }, { nowMs: NOW + 3000 });
  assert.equal(normal.sentCache, false);
  assert.equal(normal.sentConfig, false);
  assert.equal(state3.garmin.outbox.length, 0);
  // Watch replacement (fresh rev 0, empty keys): phone sends its current rev/key.
  const replacement = handleWatchMessage(state3, {
    ...hello, cacheRev: 0, cacheKey: '', configRev: 0, configKey: '', state: 'idle',
  }, { nowMs: NOW + 4000 });
  assert.equal(replacement.sentCache, true);
  assert.equal(state3.garmin.cacheRev, normal.cacheRev);
  assert.equal(replacement.sentConfig, true);
  // Active workout timer revision is adopted on reconnect, and active snapshot stays.
  state.garmin.outbox = [];
  state.garmin.active = { wid: 'gw_live', pid: 'p', rev: 4, phase: 'resting' };
  const activeHello = handleWatchMessage(state, {
    ...hello, state: 'active', wid: 'gw_live', pid: 'p', rev: 4, timerRev: 12,
    cacheRev: state.garmin.cacheRev, cacheKey: state.garmin.cacheHash,
    configRev: state.garmin.configRev, configKey: state.garmin.configHash,
  }, { nowMs: NOW + 5000 });
  assert.equal(activeHello.ok, true);
  assert.equal(state.garmin.timerRev, 12);
  assert.equal(state.garmin.active.wid, 'gw_live');
  assert.equal(cache.config.ck, cfgKey);
});

test('workouts started from an older cached plan are attributed to that snapshot, never a newer revision', () => {
  const state = bigProgramState({ sets: 2, weight: 60, reps: 8 });
  const cache1 = prepareGarminCacheState(state, { nowMs: NOW });
  const planEntry1 = state.garmin.plans[cache1.todayPid];
  assert.ok(planEntry1);
  const done1 = doneFromPlan(planEntry1, { wid: 'gw_old_plan', ex: [{
    k: planEntry1.plan.ex[0].k, n: planEntry1.plan.ex[0].n,
    s: [{ i: planEntry1.plan.ex[0].s[0].i, w: 60, r: 8, rir: 2 }],
  }] });
  // Change the program plan content and send a newer cache revision.
  state.customPrograms[0].prescriptions[todayDay]['Exercise 0'] = { sets: 3, reps: '12', weight: 90, restSec: 60 };
  const cache2 = prepareGarminCacheState(state, { nowMs: NOW + 60_000 });
  assert.ok(cache2.cacheRev > cache1.cacheRev);
  assert.ok(state.garmin.planHistory.length >= 1);
  assert.equal(state.garmin.plans[cache1.todayPid].plan.ex[0].s[0].w, 90);
  assert.equal(state.garmin.planHistory.find((entry) => entry.pid === cache1.todayPid).plan.ex[0].s[0].w, 60);
  const historyBefore = buildActivityHistory(state).filter((row) => row.kind === 'strength').length;
  const imported = handleWatchMessage(state, done1, { nowMs: NOW + 120_000 });
  assert.equal(imported.ok, true);
  assert.equal(imported.receipt.rev, done1.rev);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore + 1);
  const week = state.weeks[imported.receipt.weekKey];
  const day = imported.receipt.day;
  // Old planned template (2 sets, 60 kg, 8 reps) — not the newer 3x12@90 template.
  assert.equal(week.lifts[day]['Exercise 0'].length, 2);
  assert.equal(week.lifts[day]['Exercise 0'][0].w, '60');
  assert.equal(week.lifts[day]['Exercise 0'][0].r, '8');
  assert.equal(Number(week.lifts[day]['Exercise 0'][0].c), 1);
  // If the phone's session already materialised the newer plan, the old watch
  // result becomes a conflict instead of overwriting new work or misattributing.
  const state2 = bigProgramState({ sets: 2, weight: 60, reps: 8 });
  const c1 = prepareGarminCacheState(state2, { nowMs: NOW });
  const p1 = state2.garmin.plans[c1.todayPid];
  const oldDone = doneFromPlan(p1, { wid: 'gw_old_conflict', ex: [{
    k: p1.plan.ex[0].k, n: p1.plan.ex[0].n, s: [{ i: p1.plan.ex[0].s[0].i, w: 60, r: 8 }],
  }] });
  state2.customPrograms[0].prescriptions[todayDay]['Exercise 0'] = { sets: 3, reps: '12', weight: 90, restSec: 60 };
  const c2 = prepareGarminCacheState(state2, { nowMs: NOW + 60_000 });
  const newPlan = state2.garmin.plans[c2.todayPid].plan;
  state2.weeks['1'] = {
    activationId: 'act_test', programId: 'test_program', dates: { [todayDay]: new Date(NOW).toISOString().slice(0, 10) },
    lifts: { [todayDay]: {} }, liftOrder: { [todayDay]: [] }, liftMeta: { [todayDay]: {} },
    gymStats: {}, sessionStatus: {}, sessionSummary: {},
  };
  for (const ex of newPlan.ex) {
    state2.weeks['1'].lifts[todayDay][ex.k] = ex.s.map(() => ({ w: '', r: '', c: false }));
    state2.weeks['1'].liftOrder[todayDay].push(ex.k);
  }
  const conflict = handleWatchMessage(state2, oldDone, { nowMs: NOW + 120_000 });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'conflict');
  assert.equal(state2.garmin.conflicts.length, 1);
  assert.equal(state2.weeks['1'].lifts[todayDay]['Exercise 0'][0].c, false);
  // Unknown plan hash (e.g. phone reinstall/watch replacement) imports as a
  // separate one-off using the performed watch data, never as the newer plan.
  const state3 = bigProgramState({ sets: 2, weight: 60, reps: 8 });
  const c3 = prepareGarminCacheState(state3, { nowMs: NOW });
  const p3 = state3.garmin.plans[c3.todayPid];
  const unknownDone = doneFromPlan(p3, { wid: 'gw_unknown_plan', ph: 'unknownhash', pv: 99 });
  state3.weeks['1'] = {
    activationId: 'act_test', programId: 'test_program', dates: { [todayDay]: new Date(NOW).toISOString().slice(0, 10) },
    lifts: { [todayDay]: { 'Exercise 0': [{ w: '70', r: '5', c: true }] } },
    liftOrder: { [todayDay]: ['Exercise 0'] }, liftMeta: { [todayDay]: {} },
    gymStats: {}, sessionStatus: { [todayDay]: 'finished' }, sessionSummary: {},
  };
  const fallback = handleWatchMessage(state3, unknownDone, { nowMs: NOW + 120_000 });
  assert.equal(fallback.ok, true);
  assert.equal(fallback.fallbackPlan, true);
  assert.equal(state3.weeks['1'].lifts[todayDay]['Exercise 0'][0].w, '70', 'existing phone work untouched');
  const oneOffs = buildActivityHistory(state3).filter((row) => row.kind === 'strength' && row.sessionId != null);
  assert.equal(oneOffs.length, 1);
  assert.equal(oneOffs[0].workingSets > 0, true);
});

test('added sets map by stable ID even when earlier planned sets were skipped', () => {
  const state = bigProgramState({ sets: 2, weight: 60, reps: 8 });
  const cache = prepareGarminCacheState(state, { nowMs: NOW });
  const planEntry = state.garmin.plans[cache.todayPid];
  const plan = planEntry.plan;
  state.weeks['1'] = {
    activationId: 'act_test', programId: 'test_program', dates: { [todayDay]: new Date(NOW).toISOString().slice(0, 10) },
    lifts: { [todayDay]: {} }, liftOrder: { [todayDay]: [] }, liftMeta: { [todayDay]: {} },
    gymStats: {}, sessionStatus: {}, sessionSummary: {},
  };
  for (const ex of plan.ex) {
    state.weeks['1'].lifts[todayDay][ex.k] = ex.s.map(() => ({ w: '', r: '', c: false }));
    state.weeks['1'].liftOrder[todayDay].push(ex.k);
  }
  const done = doneFromPlan(planEntry, {
    wid: 'gw_added_set',
    ex: [{
      k: plan.ex[0].k, n: plan.ex[0].n,
      s: [{ i: plan.ex[0].s[1].i, w: 62.5, r: 9 }, { i: 'a1', w: 67.5, r: 6 }],
    }],
    skipped: 1,
  });
  const result = handleWatchMessage(state, done, { nowMs: NOW });
  assert.equal(result.ok, true);
  const rows = state.weeks['1'].lifts[todayDay][plan.ex[0].k];
  assert.equal(rows.length, 3);
  assert.equal(rows[0].c, false, 'skipped planned slot stays unlogged');
  assert.equal(rows[1].w, '62.5');
  assert.equal(rows[1].r, '9');
  assert.equal(rows[1].gid, plan.ex[0].s[1].i);
  assert.equal(rows[2].w, '67.5');
  assert.equal(rows[2].r, '6');
  assert.equal(rows[2].gid, 'a1');
});

test('service never acknowledges when persistence fails, is suspended or unconfirmed; retry stays exactly-once', async () => {
  resetGarminRuntime();
  const state = routineState();
  const cache = prepareGarminCacheState(state, { nowMs: NOW });
  const routine = cache.plans.find((entry) => entry.kind === 'routine');
  const done = doneFromPlan(state.garmin.plans[routine.pid], { wid: 'gw_persist_fail' });
  const win = fakeWindow();
  let saveMode = 'fail';
  let saves = 0;
  const save = () => {
    saves += 1;
    if (saveMode === 'throw') throw new Error('quota');
    if (saveMode === 'promise-false') return Promise.resolve(false);
    if (saveMode === 'fail') return false;
    if (saveMode === 'promise-true') return Promise.resolve(true);
    return true;
  };
  const service = connectedService(state, win, save);
  const historyBefore = buildActivityHistory(state).filter((row) => row.kind === 'strength').length;
  for (const mode of ['fail', 'throw', 'promise-false']) {
    saveMode = mode;
    const failed = await service.receiveWatchMessage(done);
    assert.equal(failed.ok, false);
    assert.equal(failed.reason, 'persistence-failed');
    assert.equal(state.garmin.receipts[done.wid], undefined, `${mode}: no receipt leaked`);
    assert.equal(state.garmin.outbox.filter((m) => m.kind === 'ack').length, 0, `${mode}: no ack queued`);
    assert.equal(acksFor(win, done.wid).length, 0, `${mode}: no ack sent`);
    assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore, `${mode}: no History row`);
    assert.match(getGarminRuntime().lastError || '', /storage is full/i);
  }
  // Unconfirmed async persistence: ack waits until the save promise resolves true.
  let resolveSave;
  saveMode = 'pending';
  const pendingSave = new Promise((resolve) => { resolveSave = resolve; });
  const originalSave = save;
  service.saveState = () => pendingSave;
  const pendingReceive = service.receiveWatchMessage(done);
  await Promise.resolve();
  assert.equal(acksFor(win, done.wid).length, 0, 'ack withheld while save is unconfirmed');
  resolveSave(true);
  const imported = await pendingReceive;
  service.saveState = originalSave;
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(imported.ok, true);
  assert.equal(state.garmin.receipts[done.wid].rev, done.rev);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore + 1);
  assert.equal(acksFor(win, done.wid).length, 1, 'ack sent after confirmed persistence');
  // Duplicate delivery after a crash/restart re-acks but does not duplicate History.
  saveMode = 'ok';
  const retry = await service.receiveWatchMessage(done);
  assert.equal(retry.ok, true);
  assert.equal(retry.duplicate, true);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.ok(acksFor(win, done.wid).length >= 2);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore + 1);
  assert.ok(saves > 0);
  service.dispose();
  resetGarminRuntime();
});

test('chunked completion with final-chunk persistence failure rolls back and retries exactly once', async () => {
  resetGarminRuntime();
  let state = routineState();
  const cache = prepareGarminCacheState(state, { nowMs: NOW });
  const routine = cache.plans.find((entry) => entry.kind === 'routine');
  const done = maxDoneFromPlan(state.garmin.plans[routine.pid]);
  const split = splitDoneForWire(done);
  const win = fakeWindow();
  let failNext = false;
  const save = () => {
    if (failNext) { failNext = false; return false; }
    return true;
  };
  const service = connectedService(state, win, save);
  const historyBefore = buildActivityHistory(state).filter((row) => row.kind === 'strength').length;
  for (let i = 0; i < split.messages.length - 1; i += 1) {
    const part = await service.receiveWatchMessage(split.messages[i]);
    assert.equal(part.ok, true);
    assert.equal(part.complete, false);
    reloadStateInPlace(state);
  }
  assert.equal(Object.keys(state.garmin.doneTransfers[done.wid].chunks).length, split.chunks - 1);
  failNext = true;
  const failedFinal = await service.receiveWatchMessage(split.messages[split.chunks - 1]);
  assert.equal(failedFinal.ok, false);
  assert.equal(failedFinal.reason, 'persistence-failed');
  assert.equal(state.garmin.receipts[done.wid], undefined);
  assert.equal(state.garmin.outbox.filter((m) => m.kind === 'ack').length, 0);
  assert.equal(acksFor(win, done.wid).length, 0);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore);
  // The partial transfer (all chunks except final) must still exist after rollback.
  assert.equal(Object.keys(state.garmin.doneTransfers[done.wid].chunks).length, split.chunks - 1);
  const recovered = await service.receiveWatchMessage(split.messages[split.chunks - 1]);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(recovered.ok, true);
  assert.equal(acksFor(win, done.wid).length, 1);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore + 1);
  service.dispose();
  resetGarminRuntime();
});

test('conflict resolution and watch actions do not send acks/commands when persistence fails', async () => {
  resetGarminRuntime();
  const state = bigProgramState({ sets: 2, weight: 60, reps: 8 });
  const cache = prepareGarminCacheState(state, { nowMs: NOW });
  const planEntry = state.garmin.plans[cache.todayPid];
  const plan = planEntry.plan;
  state.weeks['1'] = {
    activationId: 'act_test', programId: 'test_program', dates: { [todayDay]: new Date(NOW).toISOString().slice(0, 10) },
    lifts: { [todayDay]: {} }, liftOrder: { [todayDay]: [] }, liftMeta: { [todayDay]: {} },
    gymStats: {}, sessionStatus: {}, sessionSummary: {},
  };
  for (const ex of plan.ex) {
    state.weeks['1'].lifts[todayDay][ex.k] = ex.s.map(() => ({ w: '70', r: '5', c: true }));
    state.weeks['1'].liftOrder[todayDay].push(ex.k);
  }
  state.weeks['1'].sessionStatus[todayDay] = 'finished';
  const done = doneFromPlan(planEntry, { wid: 'gw_conflict_persist', rev: 4 });
  const win = fakeWindow();
  let fail = false;
  const save = () => !fail;
  const service = connectedService(state, win, save);
  fail = true;
  const conflicted = await service.receiveWatchMessage(done);
  assert.equal(conflicted.reason, 'persistence-failed');
  assert.equal(state.garmin.conflicts.length, 0);
  fail = false;
  const conflict = await service.receiveWatchMessage(done);
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'conflict');
  assert.equal(state.garmin.conflicts.length, 1);
  assert.equal(acksFor(win, done.wid).length, 0);
  fail = true;
  const resolvedFailed = await service.resolveConflict(done.wid);
  assert.equal(resolvedFailed.ok, false);
  assert.equal(resolvedFailed.reason, 'persistence-failed');
  assert.equal(state.garmin.conflicts.length, 1, 'conflict preserved on failed save');
  assert.equal(acksFor(win, done.wid).length, 0);
  fail = false;
  const resolved = await service.resolveConflict(done.wid);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(resolved.ok, true);
  assert.equal(state.garmin.conflicts.length, 0);
  assert.equal(acksFor(win, done.wid).length, 1);
  // Start-on-watch command is not persisted or transmitted if storage fails.
  fail = true;
  const startFailed = await service.startOnWatch(cache.todayPid);
  assert.equal(startFailed.ok, false);
  assert.equal(startFailed.reason, 'persistence-failed');
  assert.equal(win.sent.filter((m) => m.t === 'start').length, 0);
  assert.equal(state.garmin.outbox.filter((m) => m.kind === 'start').length, 0);
  fail = false;
  const started = await service.startOnWatch(cache.todayPid);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(started.ok, true);
  assert.equal(win.sent.filter((m) => m.t === 'start').length, 1);
  service.dispose();
  resetGarminRuntime();
});

test('tethered bundle helper uses a private mkdtemp directory, never a predictable temp path', async () => {
  const child = spawn(process.execPath, [path.join(ROOT, 'garmin/harness/make-tethered-bundle.mjs')], {
    cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (chunk) => { stdout += String(chunk); });
  child.stderr.on('data', (chunk) => { stderr += String(chunk); });
  const code = await new Promise((resolve) => child.on('close', resolve));
  assert.equal(code, 0, stderr);
  const match = /Wrote (.+) \(/.exec(stdout);
  assert.ok(match, stdout);
  const bundlePath = match[1];
  const dir = path.dirname(bundlePath);
  assert.match(path.basename(dir), /^openhybrid-garmin-bundle-[A-Za-z0-9]+$/);
  const info = await stat(dir);
  assert.equal(info.mode & 0o777, 0o700);
  const bundle = JSON.parse(await readFile(bundlePath, 'utf8'));
  assert.ok(validatePlanMessage(bundle.plans[0]).ok);
  await rm(dir, { recursive: true, force: true });
  const source = await readFile(path.join(ROOT, 'garmin/harness/make-tethered-bundle.mjs'), 'utf8');
  assert.doesNotMatch(source, /\/tmp\/garmin-v2/);
  assert.match(source, /mkdtemp/);
});
