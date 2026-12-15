import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const indexHTML = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('Today leads the session column; the week, recovery and coaching follow before quiet actions', () => {
  const sessionAt = indexHTML.indexOf('id="homeTodayCard"');
  const weekAt = indexHTML.indexOf('id="homeWeekStrip"');
  const recoveryAt = indexHTML.indexOf('id="homeRecovery"');
  const insightAt = indexHTML.indexOf('id="homeInsightCard"');
  const quickAt = indexHTML.indexOf('id="homeQuickActions"');
  const hybridAt = indexHTML.indexOf('id="homeHybridSection"');
  assert.ok(sessionAt > 0, 'Home renders the session sheet');
  assert.ok(weekAt > sessionAt, 'the week panel follows the session sheet in DOM order');
  assert.ok(recoveryAt > weekAt && insightAt > recoveryAt, 'recovery and coaching form separate vertical groups after the week');
  assert.ok(quickAt > insightAt && hybridAt > quickAt, 'quiet actions and optional summaries follow coaching');
  assert.match(indexHTML, /id="homeInsightCard" data-home-card="insight"[^>]*hidden/);
  assert.match(indexHTML, /class="home-week__rail" data-home-card="weekStrip"/);
  assert.match(indexHTML, /id="homeQuickActions"/);
  const restAt = indexHTML.indexOf('id="homeRestPill"');
  assert.ok(restAt > 0 && restAt < sessionAt, 'a live rest cue sits with the session action');
  assert.doesNotMatch(indexHTML, /id="strengthBarChart"/);
  assert.doesNotMatch(indexHTML, /id="runBarChart"/);
  assert.doesNotMatch(indexHTML, />In Focus</);
});

test('Home removes the repeated At-a-Glance grid', () => {
  assert.doesNotMatch(indexHTML, /id="glanceGrid"/);
  assert.doesNotMatch(indexHTML, />At a Glance</);
});

test('the Home header leads with the calendar day, not a program week', () => {
  const h1 = indexHTML.match(/<h1[^>]*id="homeWeekBlockIndicator"[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(h1, 'Home still renders the headline element');
  // The static markup must never claim a week: the chip below carries it, and
  // the first render replaces this text with the calendar day.
  const inner = (h1[1] || '').trim();
  assert.ok(inner.length > 0, 'the headline has a non-empty fallback');
  assert.doesNotMatch(h1[0], />Week /);
  assert.doesNotMatch(inner, /^Week \d/);
});

test('Home offers one Start, not a competing Workout quick action', () => {
  const quickAt = indexHTML.indexOf('id="homeQuickActions"');
  assert.ok(quickAt > 0, 'Home renders the quiet quick-action row');
  const quickBlock = indexHTML.slice(quickAt, indexHTML.indexOf('</div>', quickAt));
  assert.doesNotMatch(quickBlock, /open-quick-start/);
  // V7: Check-in lives in the Recovery & wellness group; the quiet quick
  // actions are Empty workout and History. Run lives on Train.
  const recoveryAt = indexHTML.indexOf('id="homeRecovery"');
  const recoveryBlock = indexHTML.slice(recoveryAt, indexHTML.indexOf('</section>', recoveryAt));
  assert.match(recoveryBlock, /id="qaCheckin"[^>]*data-action="open-wellness-checkin"/);
  assert.match(recoveryBlock, /data-module="recovery"/);
  assert.match(quickBlock, /data-action="start-empty-workout"/);
  assert.doesNotMatch(quickBlock, /data-action="open-run-logger"/);
  assert.doesNotMatch(quickBlock, /data-context="bodyweight"/);
  assert.match(quickBlock, /class="home-quick-btn btn-history-link"/);
});

test('the retired tile catalogue cannot come back', async () => {
  const { existsSync } = await import('node:fs');
  assert.equal(existsSync(new URL('../js/dashboard.js', import.meta.url)), false);
});
