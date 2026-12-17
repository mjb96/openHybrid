// @ts-check
// Garmin sync engine, durable outbox, Android bridge contract and runtime
// status classification. Pure Node tests using a fake window/native bridge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSyntheticAthleteState } from '../scripts/lib/synthetic-athlete.mjs';
import {
  handleWatchMessage, prepareGarminCacheState, queueGarminConfig, queueGarminCache,
  queueAck, nextDueOutboxMessage, markOutboxSent, markOutboxFailed,
  queueStartOnWatch, queueTimerAdjustment, GarminSyncService, resolveWatchConflict,
} from '../js/garmin/sync.js';
import {
  callGarminBridge, getGarminBridge, installGarminEventSink,
  GARMIN_EVENT_GLOBAL, GARMIN_CALLBACK_REGISTRY,
} from '../js/garmin/bridge.js';
import {
  getGarminRuntime, resetGarminRuntime, setGarminRuntime,
  garminConnectionPresentation,
} from '../js/garmin/status.js';
import { buildActivityHistory } from '../js/activities/model.js';
import { todayKey } from '../js/dates.js';
import { buildGarminCache } from '../js/garmin/cache.js';
import { ensureGarminState } from '../js/garmin/state.js';

const NOW = Date.parse('2026-12-17T06:00:00Z');

function freshState() {
  const state = buildSyntheticAthleteState({ theme: 'dark' });
  state.settings.garminEnabled = true;
  return state;
}

function cachedFixture() {
  const state = freshState();
  const cache = prepareGarminCacheState(state, { nowMs: NOW });
  const plan = cache.plans.find((entry) => entry.kind === 'today') || cache.plans[0];
  assert.ok(plan, 'synthetic athlete exposes a cached plan');
  return { state, cache, plan };
}

function doneMessage(plan, overrides = {}) {
  const first = plan.plan.ex[0];
  const second = plan.plan.ex[1];
  const firstSet = first.s[0];
  const secondSet = second ? second.s[0] : null;
  return {
    v: 2, t: 'done', wid: 'gw_service_1', pid: plan.pid, rev: 4, ts: Math.floor(NOW / 1000),
    unit: plan.plan.unit, title: plan.plan.title, kind: plan.plan.kind,
    startedAt: Math.floor(NOW / 1000) - 600, endedAt: Math.floor(NOW / 1000),
    ex: [
      {
        k: first.k, n: first.n,
        s: [{ i: firstSet.i, w: firstSet.w ?? 30, r: firstSet.r ?? 8, rir: 2 }],
      },
      ...(second ? [{
        k: second.k, n: second.n,
        s: [{ i: secondSet.i, w: secondSet.w ?? 12, r: secondSet.r ?? 10 }],
      }] : []),
    ],
    hr: { avg: 128, max: 151 },
    act: { rec: true, saved: true },
    ...overrides,
  };
}

function fakeWindow() {
  const calls = [];
  const win = {
    calls,
    CustomEvent: class CustomEvent { constructor(type) { this.type = type; } },
    document: { dispatchEvent() { return true; } },
  };
  return win;
}

function installFakeBridge(win, handler) {
  const bridge = {
    status(callbackId) { handler('status', [], callbackId); },
    connect(deviceId, callbackId) { handler('connect', [deviceId], callbackId); },
    disconnect(callbackId) { handler('disconnect', [], callbackId); },
    refresh(callbackId) { handler('refresh', [], callbackId); },
    selectDevice(deviceId, callbackId) { handler('selectDevice', [deviceId], callbackId); },
    openApp(callbackId) { handler('openApp', [], callbackId); },
    send(payload, callbackId) { handler('send', [payload], callbackId); },
  };
  win.HybridGarminBridge = bridge;
  return bridge;
}

function respond(win, callbackId, payload) {
  const registry = win[GARMIN_CALLBACK_REGISTRY];
  assert.ok(registry && typeof registry[callbackId] === 'function', `callback ${callbackId} registered`);
  registry[callbackId](typeof payload === 'string' ? payload : JSON.stringify(payload));
}

function waitFor(predicate, timeoutMs = 1000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      if (predicate()) { resolve(true); return; }
      if (Date.now() - started > timeoutMs) { reject(new Error('timed out waiting for condition')); return; }
      setTimeout(tick, 5);
    };
    tick();
  });
}

test('hello negotiates config and cache by committed revision and requeues pending ack', () => {
  resetGarminRuntime();
  const { state, cache } = cachedFixture();
  const hello0 = { v: 2, t: 'hello', ts: Math.floor(NOW / 1000), app: '1.0.0', proto: 2, unit: 'kg', caps: ['v2', 'rir', 'hr', 'activity', 'chunk'], state: 'idle', cacheRev: 0 };
  const first = handleWatchMessage(state, hello0, { nowMs: NOW });
  assert.equal(first.ok, true);
  assert.equal(first.kind, 'hello');
  assert.equal(first.sentCache, true);
  assert.equal(first.cacheRev, state.garmin.cacheRev);
  const kinds = state.garmin.outbox.map((message) => message.kind);
  assert.equal(kinds[0], 'config');
  assert.equal(kinds[1], 'cacheStart');
  assert.ok(kinds.includes('plan'));
  assert.ok(kinds.includes('exercises'));
  assert.equal(kinds[kinds.length - 1], 'cacheEnd');
  assert.equal(cache.cacheRev, state.garmin.cacheRev);

  // A repeated hello at the same committed revision sends config but no cache.
  state.garmin.outbox = [];
  const second = handleWatchMessage(state, { ...hello0, cacheRev: state.garmin.cacheRev }, { nowMs: NOW + 1000 });
  assert.equal(second.ok, true);
  assert.equal(second.sentCache, false);
  assert.deepEqual(state.garmin.outbox.map((message) => message.kind), ['config']);

  // The newer cache snapshot replaces an unsent older transfer entirely.
  const newer = prepareGarminCacheState(state, { nowMs: NOW + 2000 });
  queueGarminCache(state, newer, NOW + 2000);
  const cacheKinds = state.garmin.outbox.filter((message) => message.kind !== 'config').map((message) => message.kind);
  assert.equal(cacheKinds.filter((kind) => kind === 'cacheStart').length, 1);
  assert.equal(cacheKinds.filter((kind) => kind === 'cacheEnd').length, 1);
  assert.ok(newer.cacheRev >= state.garmin.cacheRev);

  // A pending watch workout with an existing receipt re-queues its ack; the
  // active snapshot is cleared when the watch reports itself idle.
  state.garmin.active = { wid: 'gw_old', pid: 'p', rev: 2, phase: 'active' };
  state.garmin.receipts.gw_saved = {
    wid: 'gw_saved', pid: 'p', rev: 7, fingerprint: 'fp', historyId: 'h', weekKey: '5', day: 'thu',
    savedAt: new Date(NOW).toISOString(), separate: false,
  };
  state.garmin.outbox = [];
  const pending = handleWatchMessage(state, {
    ...hello0, cacheRev: state.garmin.cacheRev, state: 'finished', pending: true, wid: 'gw_saved', pid: 'p',
  }, { nowMs: NOW + 3000 });
  assert.equal(pending.ok, true);
  assert.equal(pending.sentCache, false);
  const ack = state.garmin.outbox.find((message) => message.kind === 'ack');
  assert.ok(ack, 'pending receipt queues ack');
  assert.equal(ack.payload.wid, 'gw_saved');
  assert.equal(ack.payload.rev, 7);
  assert.equal(state.garmin.active, null, 'idle watch clears stale phone live snapshot');
});

test('done retry is exactly-once, duplicate ack is idempotent and stale progress cannot reopen history', () => {
  const { state, plan } = cachedFixture();
  const done = doneMessage(plan);
  const before = buildActivityHistory(state).filter((row) => row.kind === 'strength').length;
  const first = handleWatchMessage(state, done, { nowMs: NOW });
  assert.equal(first.ok, true);
  assert.equal(first.duplicate, false);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, before + 1);
  assert.equal(state.garmin.outbox.filter((message) => message.kind === 'ack').length, 1);
  // Ack is queued once per wid/rev even if retried directly.
  queueAck(state, { wid: done.wid, rev: done.rev, ts: done.ts }, NOW + 100);
  assert.equal(state.garmin.outbox.filter((message) => message.kind === 'ack').length, 1);
  const retry = handleWatchMessage(state, done, { nowMs: NOW + 2000 });
  assert.equal(retry.ok, true);
  assert.equal(retry.duplicate, true);
  assert.equal(retry.receipt.historyId, first.receipt.historyId);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, before + 1);
  assert.equal(state.garmin.outbox.filter((message) => message.kind === 'ack').length, 1);

  // Progress frames for an already saved workout are ignored and cannot
  // resurrect a live card or overwrite the receipt.
  const staleProgress = handleWatchMessage(state, {
    v: 2, t: 'progress', wid: done.wid, pid: done.pid, rev: 99, ts: done.ts + 1,
    unit: done.unit, title: done.title, startedAt: done.startedAt, phase: 'resting',
    cur: { ex: 1, set: 1, rest: 30, total: 90, rrev: 1 }, ex: [],
  }, { nowMs: NOW + 3000 });
  assert.equal(staleProgress.ok, false);
  assert.equal(staleProgress.reason, 'stale-completed');
  assert.equal(state.garmin.active, null);

  // A conflicting final payload for the same wid must not overwrite the saved
  // session or create a conflict card.
  const conflicting = handleWatchMessage(state, {
    ...done, ex: done.ex.map((exercise, index) => index === 0
      ? { ...exercise, s: exercise.s.map((set) => ({ ...set, r: 12 })) }
      : exercise),
  }, { nowMs: NOW + 4000 });
  assert.equal(conflicting.ok, false);
  assert.equal(conflicting.reason, 'conflict-with-saved-session');
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, before + 1);
});

test('a conflicting watch workout is preserved until explicit separate resolution', () => {
  const { state, plan } = cachedFixture();
  // Materialise today's existing week with different completed work so the
  // import path detects a real conflict rather than the pristine scaffold.
  const cache = buildGarminCache(state, { now: new Date(NOW) });
  const target = state.garmin.plans[cache.todayPid]?.target;
  if (!target || target.kind !== 'program' || !target.weekKey || !target.day) {
    // Synthetic state has a program target; fail loudly if fixture changes.
    assert.fail(`expected program target, got ${JSON.stringify(target)}`);
  }
  const week = state.weeks[String(target.weekKey)] || (state.weeks[String(target.weekKey)] = {
    activationId: target.activationId, programId: target.programId,
    dates: { [target.day]: todayKey() }, lifts: {}, liftOrder: {}, liftMeta: {},
    gymStats: {}, sessionStatus: {}, sessionSummary: {},
  });
  week.lifts[target.day] = {};
  week.liftOrder[target.day] = [];
  for (const exercise of plan.plan.ex) {
    week.lifts[target.day][exercise.k] = exercise.s.map(() => ({ w: '999', r: '5', c: true }));
    week.liftOrder[target.day].push(exercise.k);
  }
  week.sessionStatus[target.day] = 'finished';
  const done = doneMessage(plan, { wid: 'gw_conflict_1' });
  const conflict = handleWatchMessage(state, done, { nowMs: NOW });
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'conflict');
  assert.equal(state.garmin.conflicts.length, 1);
  assert.equal(state.garmin.outbox.filter((message) => message.kind === 'ack').length, 0);
  assert.equal(week.lifts[target.day][plan.plan.ex[0].k][0].w, '999', 'existing phone work untouched');
  const historyBefore = buildActivityHistory(state).filter((row) => row.kind === 'strength').length;
  const resolved = resolveWatchConflict(state, done.wid, { nowMs: NOW + 1000 });
  assert.equal(resolved.ok, true);
  assert.equal(resolved.receipt.separate, true);
  assert.equal(state.garmin.conflicts.length, 0);
  assert.equal(week.lifts[target.day][plan.plan.ex[0].k][0].w, '999', 'resolution leaves original session intact');
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore + 1);
  assert.equal(state.garmin.outbox.filter((message) => message.kind === 'ack').length, 1);
});

test('outbox failure backs off exponentially, respects due time and drops sent messages', () => {
  const state = freshState();
  prepareGarminCacheState(state, { nowMs: NOW });
  const message = queueAck(state, { wid: 'gw_1', rev: 2, ts: Math.floor(NOW / 1000) }, NOW);
  assert.ok(message);
  assert.equal(nextDueOutboxMessage(state, NOW)?.id, message.id);
  const failed = markOutboxFailed(state, message.id, { nowMs: NOW + 1000, error: 'watch away' });
  assert.equal(failed.attempts, 1);
  assert.equal(failed.nextAttemptAt, NOW + 1000 + 15_000);
  assert.equal(nextDueOutboxMessage(state, NOW + 2000), null, 'backed-off message is not due yet');
  assert.equal(nextDueOutboxMessage(state, NOW + 16_000)?.id, message.id);
  const failedAgain = markOutboxFailed(state, message.id, { nowMs: NOW + 16_000, baseSeconds: 15 });
  assert.equal(failedAgain.attempts, 2);
  assert.equal(failedAgain.nextAttemptAt, NOW + 16_000 + 30_000);
  for (let i = 0; i < 10; i += 1) markOutboxFailed(state, message.id, { nowMs: NOW + 1000 });
  assert.ok(failedAgain.nextAttemptAt - NOW <= 300_000, 'backoff is bounded');
  assert.equal(state.garmin.lastError, 'watch away');
  assert.equal(markOutboxSent(state, message.id), true);
  assert.equal(nextDueOutboxMessage(state, NOW + 1_000_000), null);
  assert.equal(markOutboxSent(state, message.id), false);
});

test('phone commands replace unsent duplicates, validate plans and increment timer revisions', () => {
  const { state } = cachedFixture();
  const pid = state.garmin.todayPid;
  assert.equal(queueStartOnWatch(state, 'missing-plan', 'gw_x', NOW).ok, false);
  assert.equal(queueStartOnWatch(state, pid, 'gw_1', NOW).ok, true);
  assert.equal(queueStartOnWatch(state, pid, 'gw_2', NOW + 1).ok, true);
  const starts = state.garmin.outbox.filter((message) => message.kind === 'start');
  assert.equal(starts.length, 1, 'one unsent start replaces the older command');
  assert.equal(starts[0].payload.wid, 'gw_2');

  assert.equal(queueTimerAdjustment(state, 'extend', NOW).ok, false, 'timer needs an active watch workout');
  state.garmin.active = { wid: 'gw_live', pid, rev: 3, phase: 'resting' };
  const first = queueTimerAdjustment(state, 'extend', NOW + 2);
  assert.equal(first.ok, true);
  assert.equal(state.garmin.timerRev, 1);
  const second = queueTimerAdjustment(state, 'skip', NOW + 3);
  assert.equal(second.ok, true);
  assert.equal(state.garmin.timerRev, 2);
  const timers = state.garmin.outbox.filter((message) => message.kind === 'timer');
  assert.equal(timers.length, 1);
  assert.equal(timers[0].payload.action, 'skip');
  assert.equal(timers[0].payload.rev, 2);
  assert.equal(timers[0].payload.wid, 'gw_live');
});

test('bridge client validates methods, callbacks, escaping and reports unsupported browser', async () => {
  resetGarminRuntime();
  await assert.rejects(() => callGarminBridge('status', [], { win: {} }), /unavailable/);
  const win = fakeWindow();
  installFakeBridge(win, (method, args, callbackId) => respond(win, callbackId, { ok: true, method, args }));
  assert.ok(getGarminBridge(win));

  const result = await callGarminBridge('selectDevice', ['12345'], { win });
  assert.deepEqual(result, { ok: true, method: 'selectDevice', args: ['12345'] });
  await assert.rejects(() => callGarminBridge('eval', ['1+1'], { win }), /unavailable/);
  const silentWin = fakeWindow();
  installFakeBridge(silentWin, () => {});
  await assert.rejects(() => callGarminBridge('status', [], { win: silentWin, timeoutMs: 15 }), /timeout/);

  const badJsonWin = fakeWindow();
  installFakeBridge(badJsonWin, (method, args, callbackId) => respond(badJsonWin, callbackId, 'not-json'));
  await assert.rejects(() => callGarminBridge('status', [], { win: badJsonWin }), /invalid JSON/);

  const events = [];
  const uninstall = installGarminEventSink((event) => events.push(event), win);
  win[GARMIN_EVENT_GLOBAL](JSON.stringify({ type: 'error', message: 'boom' }));
  win[GARMIN_EVENT_GLOBAL]('{bad-json');
  assert.deepEqual(events, [{ type: 'error', message: 'boom' }]);
  uninstall();
  assert.equal(win[GARMIN_EVENT_GLOBAL], undefined);
});

test('service connects through the fixed bridge, syncs config/ping, imports done and acknowledges', async () => {
  resetGarminRuntime();
  const win = fakeWindow();
  const { state } = cachedFixture();
  const sent = [];
  let persisted = 0;
  let connected = true;
  const statusPayload = () => ({
    sdkState: 'ready',
    garminConnect: 'installed',
    selectedDeviceId: '1001',
    devices: [{ id: '1001', name: 'Forerunner 255 Music', status: connected ? 'CONNECTED' : 'NOT_CONNECTED', appInstalled: true, partNumber: '006-B3990-00' }],
  });
  installFakeBridge(win, (method, args, callbackId) => {
    if (method === 'connect') { respond(win, callbackId, { ok: true }); return; }
    if (method === 'disconnect') { connected = false; respond(win, callbackId, { ok: true }); return; }
    if (method === 'status' || method === 'refresh') { respond(win, callbackId, method === 'refresh' ? { ok: true, devices: statusPayload().devices } : statusPayload()); return; }
    if (method === 'selectDevice') { respond(win, callbackId, { ok: true }); return; }
    if (method === 'openApp') { respond(win, callbackId, { ok: true }); return; }
    if (method === 'send') { sent.push(JSON.parse(args[0])); respond(win, callbackId, { ok: true, status: 'SUCCESS' }); return; }
    respond(win, callbackId, { ok: false, error: 'unknown' });
  });

  const service = new GarminSyncService({
    getState: () => state,
    save: () => { persisted += 1; return true; },
    notify: () => {},
    win,
  });
  service.init();
  assert.equal(getGarminRuntime().supported, true);
  assert.equal(getGarminRuntime().bridgeAvailable, true);
  assert.equal(typeof win[GARMIN_EVENT_GLOBAL], 'function');

  const connectedResult = await service.connect();
  assert.equal(connectedResult.ok, true);
  assert.equal(getGarminRuntime().connection, 'connected');
  assert.equal(state.garmin.deviceId, '1001');
  assert.ok(persisted > 0);

  service.applyNativeStatus(statusPayload());
  await service.onConnectionChanged();
  await waitFor(() => sent.some((message) => message.t === 'ping'));
  assert.ok(sent.some((message) => message.t === 'config'), 'config is pushed after connect');
  assert.ok(sent.some((message) => message.t === 'ping'), 'hello/cache negotiation uses a tiny ping when not forcing cache');
  assert.equal(state.garmin.outbox.length, 0, 'successful sends drain the outbox');

  // Simulate a watch hello with no cache -> service queues and flushes full cache.
  win[GARMIN_EVENT_GLOBAL](JSON.stringify({
    type: 'message',
    payload: { v: 2, t: 'hello', ts: Math.floor(NOW / 1000), app: '1.0.0', proto: 2, unit: 'kg', caps: ['v2', 'rir', 'hr', 'activity', 'chunk'], state: 'idle', cacheRev: 0 },
  }));
  await waitFor(() => sent.some((message) => message.t === 'cacheEnd'));
  assert.ok(sent.some((message) => message.t === 'cacheStart'));

  // Deliver a completed workout through the native event sink.
  const cache = buildGarminCache(state, { now: new Date(NOW) });
  const plan = cache.plans.find((entry) => entry.kind === 'today') || cache.plans[0];
  const done = doneMessage(plan, { wid: 'gw_event_1', rev: 6 });
  const historyBefore = buildActivityHistory(state).filter((row) => row.kind === 'strength').length;
  win[GARMIN_EVENT_GLOBAL](JSON.stringify({ type: 'message', payload: done }));
  await waitFor(() => sent.some((message) => message.t === 'ack' && message.wid === 'gw_event_1'));
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore + 1);
  assert.equal(state.garmin.receipts.gw_event_1.rev, 6);

  // Retry: ack again without a second History entry.
  win[GARMIN_EVENT_GLOBAL](JSON.stringify({ type: 'message', payload: done }));
  await waitFor(() => sent.filter((message) => message.t === 'ack' && message.wid === 'gw_event_1').length === 2);
  assert.equal(buildActivityHistory(state).filter((row) => row.kind === 'strength').length, historyBefore + 1);

  // Error events surface without throwing and device list events update runtime.
  win[GARMIN_EVENT_GLOBAL](JSON.stringify({ type: 'error', message: 'sdk hiccup' }));
  assert.equal(getGarminRuntime().lastError, 'sdk hiccup');
  win[GARMIN_EVENT_GLOBAL](JSON.stringify({ type: 'devices', devices: statusPayload().devices }));
  assert.equal(getGarminRuntime().devices.length, 1);

  await service.disconnect();
  assert.equal(getGarminRuntime().connection, 'disconnected');
  service.dispose();
  resetGarminRuntime();
});

test('service without a native bridge stays clearly unsupported and browser paths fail soft', async () => {
  resetGarminRuntime();
  const state = freshState();
  const service = new GarminSyncService({ getState: () => state, save: () => true, win: fakeWindow() });
  service.init();
  assert.equal(getGarminRuntime().supported, false);
  assert.equal(getGarminRuntime().connection, 'unsupported');
  const result = await service.connect();
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'unsupported');
  const presentation = garminConnectionPresentation(state, getGarminRuntime());
  assert.equal(presentation.code, 'unsupported');
  assert.match(presentation.label, /Android/);
  service.dispose();
  resetGarminRuntime();
});

test('connection presentation keeps host, Garmin Connect, watch link, app and pending data separate', () => {
  const state = freshState();
  state.settings.garminEnabled = true;
  ensureGarminState(state).outbox = [{ id: 'o1', kind: 'ack' }];
  assert.equal(garminConnectionPresentation(state, { bridgeAvailable: false }).code, 'unsupported');
  assert.equal(garminConnectionPresentation({ ...state, settings: { ...state.settings, garminEnabled: false } }, { bridgeAvailable: true }).code, 'disabled');
  assert.equal(garminConnectionPresentation(state, { bridgeAvailable: true, sdk: 'error', connection: 'error', lastError: 'bad' }).code, 'error');
  assert.equal(garminConnectionPresentation(state, { bridgeAvailable: true, sdk: 'ready', garminConnect: 'not_installed' }).code, 'gcm_missing');
  assert.equal(garminConnectionPresentation(state, { bridgeAvailable: true, sdk: 'ready', garminConnect: 'upgrade_needed' }).code, 'gcm_upgrade');
  assert.equal(garminConnectionPresentation(state, { bridgeAvailable: true, sdk: 'initializing' }).code, 'connecting');
  assert.equal(garminConnectionPresentation(state, { bridgeAvailable: true, sdk: 'ready', devices: [{ id: '1' }], selectedDeviceId: null }).code, 'choose_device');
  assert.equal(garminConnectionPresentation(state, { bridgeAvailable: true, sdk: 'ready', selectedDeviceId: '1', connection: 'watch_offline' }).code, 'watch_offline');
  assert.equal(garminConnectionPresentation(state, { bridgeAvailable: true, sdk: 'ready', selectedDeviceId: '1', connection: 'app_missing' }).code, 'app_missing');
  const connected = garminConnectionPresentation(state, { bridgeAvailable: true, sdk: 'ready', selectedDeviceId: '1', connection: 'connected' });
  assert.equal(connected.code, 'connected');
  assert.equal(connected.pending, 1);
  assert.match(connected.detail, /1 item waiting/);
});
