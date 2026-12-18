// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createOneOffStrengthSession } from '../../../js/workout/one-off-session.js';
import { buildActivityHistory } from '../../../js/activities/model.js';
import {
  PROTOCOL_VERSION,
  FIXTURE_SESSION_ID,
  makeFixturePlan,
  validatePlanMessage,
  validateDoneMessage,
  validateAckMessage,
  validateProgressMessage,
  decideIncomingPlan,
  isStalePlan,
  applyDoneToOpenHybridState,
  CompletionLedger,
  WatchMessageGate,
  openHybridWeightUnit,
  doneFingerprint,
} from './protocol.mjs';

function createFixtureState(weightUnit = 'kg') {
  const state = {
    weeks: {},
    settings: { weightUnit },
    activeStrengthSessionKey: null,
  };
  const sourceWeek = {
    liftOrder: { mon: ['Bench Press', 'Dumbbell Row'] },
    lifts: {
      mon: {
        'Bench Press': [{ w: '', r: '', c: false }, { w: '', r: '', c: false }],
        'Dumbbell Row': [{ w: '', r: '', c: false }, { w: '', r: '', c: false }],
      },
    },
  };
  const session = createOneOffStrengthSession(state, {
    kind: 'copy',
    title: 'Upper A',
    sourceWeek,
    sourceDay: 'mon',
    now: new Date('2026-12-17T08:00:00Z'),
    tz: 'UTC',
  });
  return { state, session, sourceWeek };
}

function makeDone(sessionId, overrides = {}) {
  return {
    v: PROTOCOL_VERSION,
    t: 'done',
    sid: sessionId,
    rev: 7,
    ts: 1797481377,
    unit: 'kg',
    title: 'Upper A',
    startedAt: 1797481200,
    endedAt: 1797481377,
    ex: [
      { n: 'Bench Press', s: [{ r: 9, w: 62.5 }] },
      { n: 'Dumbbell Row', s: [{ r: 10, w: 24 }] },
    ],
    ...overrides,
  };
}

test('fixture plan is versioned, two exercises, kg and valid', () => {
  const plan = makeFixturePlan(1000);
  const checked = validatePlanMessage(plan);
  assert.equal(checked.ok, true);
  assert.equal(checked.plan.v, 1);
  assert.equal(checked.plan.sid, FIXTURE_SESSION_ID);
  assert.equal(checked.plan.unit, 'kg');
  assert.equal(checked.plan.ex.length, 2);
  assert.equal(checked.plan.ex[0].n, 'Bench Press');
  assert.equal(checked.plan.ex[0].rest, 90);
  assert.equal(checked.plan.ex[1].rest, 60);
  assert.deepEqual(checked.plan.ex[0].s, [{ r: 8, w: 60 }, { r: 8, w: 60 }]);
});

test('invalid plan versions, units, names, rest and weights are rejected', () => {
  const base = makeFixturePlan(1000);
  assert.equal(validatePlanMessage({ ...base, v: 2 }).ok, false);
  assert.equal(validatePlanMessage({ ...base, unit: 'stone' }).ok, false);
  assert.equal(validatePlanMessage({ ...base, sid: 'has space' }).ok, false);
  assert.equal(validatePlanMessage({ ...base, ex: [] }).ok, false);
  assert.equal(validatePlanMessage({ ...base, ex: [{ n: 'Bad', rest: 90, s: [{ r: 0, w: 60 }] }] }).ok, false);
  assert.equal(validatePlanMessage({ ...base, ex: [{ n: 'Bad', rest: -1, s: [{ r: 8, w: 60 }] }] }).ok, false);
  assert.equal(validatePlanMessage({ ...base, ex: [{ n: 'Bad', rest: 90, s: [{ r: 8, w: -1 }] }] }).ok, false);
  assert.equal(validatePlanMessage({ ...base, ex: [{ n: 'Bad Name\n', rest: 90, s: [{ r: 8, w: 60 }] }] }).ok, false);
  // lb is accepted and normalised; OpenHybrid maps it to its canonical unit label.
  const lb = validatePlanMessage({ ...base, unit: 'lbs' });
  assert.equal(lb.ok, true);
  assert.equal(lb.plan.unit, 'lb');
  assert.equal(openHybridWeightUnit(lb.plan.unit), 'lbs');
});

test('watch plan acceptance ignores stale revisions, busy sessions and pending sync', () => {
  const now = 100000;
  const stale = makeFixturePlan(now);
  stale.ts = now - 7 * 60 * 60;
  assert.equal(isStalePlan(stale, now), true);
  // Accepted when idle even if old; shown stale.
  assert.equal(decideIncomingPlan({ plan: null, phase: 'waiting' }, stale).accept, true);
  // Same sid lower/equal revision is stale.
  const fresh = { ...makeFixturePlan(now), rev: 2, title: 'Upper A' };
  assert.equal(decideIncomingPlan({ plan: fresh, phase: 'ready' }, { ...fresh, rev: 2 }).reason, 'stale-rev');
  assert.equal(decideIncomingPlan({ plan: fresh, phase: 'ready' }, { ...fresh, rev: 1 }).reason, 'stale-rev');
  assert.equal(decideIncomingPlan({ plan: fresh, phase: 'ready' }, { ...fresh, rev: 3 }).accept, true);
  // Busy/working or finished-pending sessions are protected.
  assert.equal(decideIncomingPlan({ plan: fresh, phase: 'active', acked: false }, { ...fresh, rev: 9 }).reason, 'busy');
  assert.equal(decideIncomingPlan({ plan: fresh, phase: 'resting', acked: false }, { ...fresh, rev: 9 }).reason, 'busy');
  assert.equal(decideIncomingPlan({ plan: fresh, phase: 'finished', acked: false }, { ...fresh, rev: 9 }).reason, 'pending-sync');
  // After ack, new session can replace.
  const other = { ...makeFixturePlan(now), sid: 'str_next', rev: 1 };
  assert.equal(decideIncomingPlan({ plan: fresh, phase: 'finished', acked: true }, other).accept, true);
});

test('done validation rejects malformed or zero-set messages', () => {
  assert.equal(validateDoneMessage({ v: 1, t: 'done' }).ok, false);
  const bad = makeDone(FIXTURE_SESSION_ID);
  assert.equal(validateDoneMessage({ ...bad, ex: [] }).ok, false);
  assert.equal(validateDoneMessage({ ...bad, ex: [{ n: 'Bench Press', s: [{ r: 0, w: 60 }] }] }).ok, false);
  assert.equal(validateDoneMessage({ ...bad, endedAt: 1 }).ok, false);
  assert.equal(validateDoneMessage({ ...bad, unit: 'stone' }).ok, false);
  const good = validateDoneMessage(bad);
  assert.equal(good.ok, true);
  assert.equal(validateAckMessage({ v: 1, t: 'ack', sid: FIXTURE_SESSION_ID, rev: 7, ts: 10, ok: true }).ok, true);
  assert.equal(validateAckMessage({ v: 1, t: 'ack', sid: FIXTURE_SESSION_ID, rev: 7, ts: 10, ok: false }).ok, false);
  const progress = { v: 1, t: 'progress', sid: FIXTURE_SESSION_ID, rev: 4, ts: 10, unit: 'kg', title: 'Upper A',
    cur: { ex: 1, set: 2, rest: 90 }, ex: [{ n: 'Bench Press', s: [{ r: 9, w: 62.5 }] }] };
  assert.equal(validateProgressMessage(progress).ok, true);
  assert.equal(validateProgressMessage({ ...progress, cur: { ex: 0, set: 2, rest: 90 } }).ok, false);
});

test('completed watch session imports through existing validation, finish and History owners', () => {
  const { state, session, sourceWeek } = createFixtureState('kg');
  const originalSourceWeek = JSON.parse(JSON.stringify(sourceWeek));
  const done = makeDone(session.sessionId);
  const result = applyDoneToOpenHybridState(state, done, { now: Date.UTC(2026, 11, 17, 9, 0, 0) });
  assert.equal(result.ok, true, result.reason);
  assert.equal(result.duplicate, false);
  assert.equal(result.completion.outcome, 'partial');
  assert.equal(result.sessionStatus, 'finished');

  const week = state.weeks[session.key];
  assert.deepEqual(week.lifts[session.day]['Bench Press'][0], { w: '62.5', r: '9', c: true });
  assert.deepEqual(week.lifts[session.day]['Bench Press'][1], { w: '', r: '', c: false });
  assert.deepEqual(week.lifts[session.day]['Dumbbell Row'][0], { w: '24', r: '10', c: true });
  // Source plan (the blueprint this one-off was copied from) is untouched.
  assert.deepEqual(sourceWeek, originalSourceWeek);

  const rows = buildActivityHistory(state);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, result.historyId);
  assert.equal(rows[0].title, 'Upper A');
  assert.equal(rows[0].status, 'finished');
  assert.equal(rows[0].workingSets, 2);
  assert.deepEqual(rows[0].metrics, ['2 sets', '803 kg']);
  assert.equal(rows[0].subtitle, 'Bench Press, Dumbbell Row');
  assert.equal(rows[0].source, null);
});

test('replaying the same done payload is idempotent; conflicting data is refused', () => {
  const { state, session } = createFixtureState('kg');
  const done = makeDone(session.sessionId);
  const first = applyDoneToOpenHybridState(state, done);
  assert.equal(first.ok, true);
  const second = applyDoneToOpenHybridState(state, done);
  assert.equal(second.ok, true);
  assert.equal(second.duplicate, true);
  assert.equal(buildActivityHistory(state).length, 1);

  const snapshot = JSON.stringify(state);
  const conflict = applyDoneToOpenHybridState(state, {
    ...done,
    ex: [{ n: 'Bench Press', s: [{ r: 9, w: 65 }] }],
  });
  assert.equal(conflict.ok, false);
  assert.equal(consumerReason(conflict.reason), 'session-already-finished-with-different-data');
  assert.equal(JSON.stringify(state), snapshot);
});

function consumerReason(reason) {
  return reason;
}

test('lb input converts once to canonical kg and leaves History labels in the setting unit', () => {
  const { state, session } = createFixtureState('lbs');
  const done = makeDone(session.sessionId, {
    unit: 'lb',
    ex: [
      { n: 'Bench Press', s: [{ r: 9, w: 137.5 }] },
      { n: 'Dumbbell Row', s: [{ r: 10, w: 53 }] },
    ],
  });
  const result = applyDoneToOpenHybridState(state, done);
  assert.equal(result.ok, true, result.reason);
  const week = state.weeks[session.key];
  assert.equal(week.lifts[session.day]['Bench Press'][0].w, '62.37');
  assert.equal(week.lifts[session.day]['Dumbbell Row'][0].w, '24.04');
  const row = buildActivityHistory(state)[0];
  // History rounds the canonical session volume (802 kg) into the display unit.
  assert.equal(row.metrics[1], '1,768 lbs');
});

test('invalid completed set stops before mutating state', () => {
  const { state, session } = createFixtureState();
  const snapshot = JSON.stringify(state);
  const bad = makeDone(session.sessionId, {
    ex: [{ n: 'Bench Press', s: [{ r: 0, w: 60 }] }],
  });
  const result = applyDoneToOpenHybridState(state, bad);
  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(state), snapshot);
  const unknown = applyDoneToOpenHybridState(state, makeDone(session.sessionId, {
    ex: [{ n: 'Not In Session', s: [{ r: 8, w: 20 }] }],
  }));
  assert.equal(unknown.ok, false);
  assert.equal(JSON.stringify(state), snapshot);
});

test('ledger dedupes retries and acks with one History entry; progress ignores stale revisions', () => {
  const { state, session } = createFixtureState();
  const ledger = new CompletionLedger();
  const progress = {
    v: 1, t: 'progress', sid: session.sessionId, rev: 4, ts: 10, unit: 'kg', title: 'Upper A',
    cur: { ex: 1, set: 2, rest: 45 }, ex: [{ n: 'Bench Press', s: [{ r: 9, w: 62.5 }] }],
  };
  assert.equal(ledger.acceptProgress(progress).accept, true);
  assert.equal(ledger.acceptProgress({ ...progress, rev: 3 }).reason, 'stale-rev');
  assert.equal(ledger.acceptProgress({ ...progress, rev: 4 }).reason, 'stale-rev');

  const done = makeDone(session.sessionId, { rev: 7 });
  const first = ledger.acceptDone(done, { state, nowSeconds: 2000, now: Date.UTC(2026, 11, 17, 9) });
  assert.equal(first.ok, true, first.reason);
  assert.equal(first.duplicate, false);
  assert.deepEqual(first.ack, { v: 1, t: 'ack', sid: session.sessionId, rev: 7, ts: 2000, ok: true });
  assert.equal(buildActivityHistory(state).length, 1);

  const retry = ledger.acceptDone(done, { state, nowSeconds: 2100, now: Date.UTC(2026, 11, 17, 9, 1) });
  assert.equal(retry.ok, true, retry.reason);
  assert.equal(retry.duplicate, true);
  assert.equal(retry.ack.rev, 7);
  assert.equal(buildActivityHistory(state).length, 1);
  assert.equal(ledger.export().length, 1);

  const conflict = ledger.acceptDone(
    { ...done, ex: [{ n: 'Bench Press', s: [{ r: 9, w: 61 }] }] },
    { state, nowSeconds: 2200 },
  );
  assert.equal(conflict.ok, false);
  assert.equal(conflict.reason, 'conflict-with-saved-session');
  assert.equal(buildActivityHistory(state).length, 1);
  // Fingerprint is stable for retries and changes when actual work changes.
  assert.equal(doneFingerprint(validateDoneMessage(done).done), doneFingerprint(validateDoneMessage({ ...done }).done));
});

test('watch message gate ignores stale progress/done and accepts higher revisions', () => {
  const gate = new WatchMessageGate();
  const progress = {
    v: 1, t: 'progress', sid: 's1', rev: 4, ts: 10, unit: 'kg', title: 'Upper A',
    cur: { ex: 1, set: 2, rest: 45 }, ex: [{ n: 'Bench', s: [{ r: 8, w: 60 }] }],
  };
  assert.equal(gate.accept(progress).accept, true);
  assert.equal(gate.accept({ ...progress, rev: 3 }).reason, 'stale-rev');
  const done = makeDone('s1', { rev: 3 });
  assert.equal(gate.accept(done).reason, 'stale-rev');
  assert.equal(gate.accept({ ...done, rev: 5 }).accept, true);
  assert.equal(gate.accept({ ...done, rev: 5 }).accept, true); // same final rev -> ledger handles retry
});
