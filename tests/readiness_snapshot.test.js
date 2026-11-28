// =============================================================================
// READINESS SNAPSHOT — one owner for the score Home, Progress and Recovery show.
//
// The failure this prevents: Home excluded stale sleep/HRV and used the stored
// EWMA load, while Recovery Stats reused week-old sleep and a freshly recomputed
// load. The same athlete could read two different readiness scores on the same
// morning.
// =============================================================================
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReadinessSnapshot } from '../js/analytics/readiness.js';
import { todayKey } from '../js/dates.js';
import { computeDashboardModel } from '../js/home/dashboard-model.js';

const TODAY = '2026-11-29';
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

function state(overrides = {}) {
  return {
    settings: {},
    currentWeek: '1',
    wellnessLog: [{ date: TODAY, sleep: 7.5, mood: 2, soreness: 4 }],
    healthConnect: {},
    loadMetrics: { atl: 60, ctl: 70 },
    ...overrides,
  };
}

test('no signals is no data, not poor recovery', () => {
  const snapshot = buildReadinessSnapshot({ settings: {}, loadMetrics: {} }, { todayISO: TODAY });
  assert.equal(snapshot.ready.score, null);
  assert.equal(snapshot.ready.hasData, false);
  assert.equal(snapshot.ready.status, 'No Data');
  assert.equal(snapshot.ready.limiting, null);
  assert.equal(snapshot.ready.tone, 'none');
});

test('stale sleep is excluded rather than silently reused', () => {
  const snapshot = buildReadinessSnapshot(state({
    healthConnect: { sleep: [{ date: '2026-11-24', totalHours: 4 }] },
  }), { todayISO: TODAY });
  assert.equal(snapshot.ready.available.includes('sleep'), false, 'five-day-old sleep is not current');
  assert.ok(snapshot.ready.excluded.some((item) => item.key === 'sleep' && item.reason === 'stale'));
  // The raw signal is still reported for the detail, but it did not score.
  assert.equal(snapshot.signals.sleepHours, 4);
});

test('fresh sleep contributes, and the load component is the persisted EWMA', () => {
  const snapshot = buildReadinessSnapshot(state({
    healthConnect: { sleep: [{ date: TODAY, totalHours: 7.5 }] },
  }), { todayISO: TODAY });
  assert.ok(snapshot.ready.available.includes('sleep'));
  assert.ok(snapshot.ready.available.includes('load'));
  assert.equal(snapshot.hasLoad, true);
  // 60/70 = 0.857 → the scoring model's optimal band.
  assert.equal(snapshot.ready.components.load, 100);
});

test('the limiting signal is only named when two or more signals disagree', () => {
  const twoSignals = buildReadinessSnapshot(state(), { todayISO: TODAY });
  assert.equal(twoSignals.ready.inputCount, 2);
  assert.equal(twoSignals.ready.limiting, 'Wellness check-in');

  const oneSignal = buildReadinessSnapshot({
    settings: {}, wellnessLog: [], healthConnect: {}, loadMetrics: { atl: 60, ctl: 70 },
  }, { todayISO: TODAY });
  assert.equal(oneSignal.ready.inputCount, 1);
  assert.equal(oneSignal.ready.limiting, null, 'one signal is never called limiting');
});

test('readyNoLoad drops the ACWR component for the Hybrid Score', () => {
  const snapshot = buildReadinessSnapshot(state(), { todayISO: TODAY });
  assert.ok(snapshot.ready.available.includes('load'));
  assert.equal(snapshot.readyNoLoad.available.includes('load'), false);
});

test('Home and the snapshot report the same score for the same state', () => {
  // computeDashboardModel reads the real clock, so build the fixture against it.
  const today = todayKey();
  const fixture = state({
    wellnessLog: [{ date: today, sleep: 7.5, mood: 2, soreness: 4 }],
    healthConnect: { sleep: [{ date: today, totalHours: 7 }] },
  });
  const snapshot = buildReadinessSnapshot(fixture, { todayISO: today });
  const model = computeDashboardModel(fixture, DAYS, null, 'mon');
  assert.equal(model.ready.score, snapshot.ready.score);
  assert.equal(model.ready.status, snapshot.ready.status);
  assert.equal(model.ready.limiting, snapshot.ready.limiting);
});
