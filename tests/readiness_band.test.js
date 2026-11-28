// =============================================================================
// READINESS BAND — the Progress home for a designated headline metric.
// =============================================================================
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReadinessBandModel } from '../js/analytics/readiness-band.js';
import { renderReadiness } from '../js/analytics/views/view-readiness.js';

const TODAY = '2026-11-29';

test('the band is today-scoped and names the real date', () => {
  const model = buildReadinessBandModel({ settings: {}, loadMetrics: {} }, { todayISO: TODAY });
  assert.equal(model.todayISO, TODAY);
  assert.equal(model.dateLabel, '29 Nov');
  assert.equal(model.hasData, false);
});

test('an empty band offers the check-in instead of a broken card', () => {
  const model = buildReadinessBandModel({ settings: {}, loadMetrics: {} }, { todayISO: TODAY });
  const html = renderReadiness(model);
  assert.match(html, /data-band="readiness"/);
  assert.match(html, /No signals/);
  assert.match(html, /data-action="open-wellness-checkin"/);
  assert.match(html, /data-context="recovery"/, 'the header still opens the Recovery & load detail');
});

test('a filled band states the score, confidence, limiting signal and signals used', () => {
  const model = buildReadinessBandModel({
    settings: {},
    wellnessLog: [{ date: TODAY, sleep: 7.5, mood: 2, soreness: 4 }],
    healthConnect: { sleep: [{ date: TODAY, totalHours: 7 }] },
    loadMetrics: { atl: 60, ctl: 70 },
  }, { todayISO: TODAY });

  assert.equal(model.hasData, true);
  assert.ok(model.score >= 0 && model.score <= 100);
  assert.equal(model.inputCount, 3);
  assert.equal(model.checkInDone, true);
  assert.equal(model.limiting, 'Wellness check-in');

  const html = renderReadiness(model);
  assert.match(html, /pg-band__value/);
  assert.match(html, new RegExp(String(model.score)));
  assert.match(html, /\/100/);
  assert.match(html, /3 signals/);
  assert.match(html, /is limiting/);
  assert.match(html, /Check-in logged today/);
  assert.doesNotMatch(html, /data-action="open-wellness-checkin"/, 'no duplicate check-in when it is done');
});

test('a missing check-in is the band\'s one action', () => {
  const model = buildReadinessBandModel({
    settings: {},
    wellnessLog: [],
    healthConnect: { sleep: [{ date: TODAY, totalHours: 7 }] },
    loadMetrics: { atl: 60, ctl: 70 },
  }, { todayISO: TODAY });
  assert.equal(model.checkInDone, false);
  const html = renderReadiness(model);
  assert.match(html, /data-action="open-wellness-checkin"/);
  assert.match(html, /Log wellness check-in/);
});

test('signals listed are the ones that actually scored', () => {
  const model = buildReadinessBandModel({
    settings: {},
    wellnessLog: [{ date: TODAY, sleep: 7.5, mood: 4, soreness: 2 }],
    healthConnect: { sleep: [{ date: '2026-11-20', totalHours: 3 }] },
    loadMetrics: { atl: 60, ctl: 70 },
  }, { todayISO: TODAY });
  const labels = model.signals.map((item) => item.label);
  assert.ok(labels.includes('Load'));
  assert.equal(labels.includes('Sleep'), false, 'the stale sleep reading is not advertised');
});

test('the error state names the failure and keeps a retry', () => {
  const html = renderReadiness(null, { error: 'boom' });
  assert.match(html, /pg-state--error/);
  assert.match(html, /Try again/);
  assert.match(html, /boom/);
});
