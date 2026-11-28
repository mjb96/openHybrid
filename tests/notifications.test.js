// ==========================================
// NOTIFICATIONS TEST (tests/notifications.test.js)
// Phase 2 notification flow: the daily/streak fire-time math, and the
// unified permission check that prefers the native Android bridge over the
// (WebView-absent) Web Notifications API. Run with `node --test`.
// ==========================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { msUntilNextDaily, nextWeekEndInstant, notificationsGranted, initNotifications, cancelReminders, composeMorningReminder } from '../js/notifications.js';

const HOUR = 3600 * 1000;
const MIN  = 60 * 1000;

test('msUntilNextDaily: later today → same-day delay', () => {
  const now = new Date(2026, 0, 1, 12, 0, 0, 0);
  assert.equal(msUntilNextDaily(now, 12, 30), 30 * MIN);
});

test('msUntilNextDaily: earlier today → rolls to tomorrow', () => {
  const now = new Date(2026, 0, 1, 12, 0, 0, 0);
  assert.equal(msUntilNextDaily(now, 11, 30), 23 * HOUR + 30 * MIN);
});

test('msUntilNextDaily: exactly now → tomorrow (never fires immediately)', () => {
  const now = new Date(2026, 0, 1, 12, 0, 0, 0);
  assert.equal(msUntilNextDaily(now, 12, 0), 24 * HOUR);
});

test('nextWeekEndInstant: the summary lands at the END of the athlete week', () => {
  // Wednesday 2026-11-25 09:00 local.
  const wednesday = new Date(2026, 10, 25, 9, 0, 0, 0);
  assert.equal(wednesday.getDay(), 3);

  const mondayStart = nextWeekEndInstant(wednesday, 'mon');
  assert.equal(mondayStart.getDay(), 0, 'Monday-start weeks end on Sunday');
  assert.equal(mondayStart.getDate(), 29);
  assert.equal(mondayStart.getHours(), 18);

  const sundayStart = nextWeekEndInstant(wednesday, 'sun');
  assert.equal(sundayStart.getDay(), 6, 'Sunday-start weeks end on Saturday');
  assert.equal(sundayStart.getDate(), 28);
  assert.equal(sundayStart.getHours(), 18);

  // On the end day itself the summary describes the week that is still running,
  // so it rolls a full week instead of firing part-way through today.
  const sunday = new Date(2026, 10, 29, 9, 0, 0, 0);
  assert.equal(nextWeekEndInstant(sunday, 'mon').getDate(), 6, 'rolls to the next Sunday');
  const saturday = new Date(2026, 10, 28, 9, 0, 0, 0);
  assert.equal(nextWeekEndInstant(saturday, 'sun').getDate(), 5, 'rolls to the next Saturday');
});

test('notificationsGranted: false when no window (Node/SSR)', () => {
  const saved = globalThis.window;
  delete globalThis.window;
  assert.equal(notificationsGranted(), false);
  if (saved !== undefined) globalThis.window = saved;
});

test('notificationsGranted: uses the native bridge when present', () => {
  const saved = globalThis.window;
  globalThis.window = { HybridNotifyBridge: { hasPermission: () => true } };
  assert.equal(notificationsGranted(), true);
  globalThis.window = { HybridNotifyBridge: { hasPermission: () => false } };
  assert.equal(notificationsGranted(), false);
  // A throwing bridge must not crash the check.
  globalThis.window = { HybridNotifyBridge: { hasPermission: () => { throw new Error('x'); } } };
  assert.equal(notificationsGranted(), false);
  if (saved === undefined) delete globalThis.window; else globalThis.window = saved;
});

test('daily reminder schedules via the native alarm when the bridge is present', () => {
  const saved = globalThis.window;
  let scheduled = null;
  globalThis.window = { HybridNotifyBridge: {
    hasPermission: () => true,
    scheduleDailyReminder: (h, m) => { scheduled = [h, m]; },
  } };
  // Default reminder time (07:30) when settings omit it.
  initNotifications(() => ({ settings: { notificationsEnabled: true } }));
  assert.deepEqual(scheduled, [7, 30]);
  // Reads the configured reminder time.
  scheduled = null;
  initNotifications(() => ({ settings: { notificationsEnabled: true, reminderTime: { hour: 6, minute: 15 } } }));
  assert.deepEqual(scheduled, [6, 15]);
  cancelReminders();
  if (saved === undefined) delete globalThis.window; else globalThis.window = saved;
});

test('a granted permission does not arm reminders when the stored switch is off', () => {
  const saved = globalThis.window;
  let scheduled = false;
  globalThis.window = { HybridNotifyBridge: {
    hasPermission: () => true,
    scheduleDailyReminder: () => { scheduled = true; },
  } };
  initNotifications(() => ({ settings: { notificationsEnabled: false } }));
  assert.equal(scheduled, false, 'the OS permission grant is not the preference');
  cancelReminders();
  if (saved === undefined) delete globalThis.window; else globalThis.window = saved;
});

test('cancelReminders cancels the native alarm', () => {
  const saved = globalThis.window;
  let cancelled = false;
  globalThis.window = { HybridNotifyBridge: {
    hasPermission: () => true,
    cancelDailyReminder: () => { cancelled = true; },
  } };
  cancelReminders();
  assert.equal(cancelled, true);
  if (saved === undefined) delete globalThis.window; else globalThis.window = saved;
});

// ── Morning briefing reminder composition (pure — no DOM) ─────────────────────

test('composeMorningReminder: no active plan sends no reminder', () => {
  const now = new Date(2026, 6, 1, 7, 30); // Wednesday 07:30
  assert.equal(composeMorningReminder({ currentWeek: '1', settings: {}, weeks: {} }, null, now), null);
});

test('composeMorningReminder: a planned rest day sends no reminder', () => {
  const now = new Date(2026, 6, 1, 7, 30); // Wednesday 07:30
  const program = {
    totalWeeks: 12,
    days: { wed: { title: 'Rest', lifts: [], runs: 'Rest' } },
  };
  assert.equal(composeMorningReminder({ currentWeek: '1', settings: {}, weeks: {} }, program, now), null);
});

test('composeMorningReminder: brand-new athlete with a plan gets a calibrating briefing', () => {
  const now = new Date(2026, 6, 1, 7, 30); // Wednesday 07:30
  const program = {
    totalWeeks: 12,
    days: {
      mon: { title: 'Rest', lifts: [], runs: 'Rest' },
      tue: { title: 'Rest', lifts: [], runs: 'Rest' },
      wed: { title: 'Day 3: Upper', lifts: ['Back Squat'] },
      thu: { title: 'Rest', lifts: [], runs: 'Rest' },
      fri: { title: 'Rest', lifts: [], runs: 'Rest' },
      sat: { title: 'Rest', lifts: [], runs: 'Rest' },
      sun: { title: 'Rest', lifts: [], runs: 'Rest' },
    },
  };
  const { title, body } = composeMorningReminder({ currentWeek: '1', settings: {}, weeks: {} }, program, now);
  assert.equal(title, 'Morning Briefing');
  assert.match(body, /^Good morning\./);
  assert.match(body, /calibrating/);
  assert.match(body, /Mission:/);
  assert.match(body, /Today: Day 3: Upper\./);
});

test('composeMorningReminder: active athlete gets score + session + mission', () => {
  const now = new Date(2026, 6, 1, 7, 30); // Wednesday 07:30
  const state = {
    currentWeek: '2',
    weekStartedAt: '2026-06-29',
    settings: { name: 'Alex Carter', fitnessLevel: 'intermediate' },
    loadMetrics: { atl: 9, ctl: 10 },
    weeks: { '1': { lifts: {}, runs: { wed: { dist: '5', time: '25:00', rpe: '6' } }, dates: { wed: '2026-06-24' } }, '2': { lifts: {}, runs: {} } },
  };
  const program = {
    totalWeeks: 12,
    days: { wed: { title: 'Day 3: Tempo Run', lifts: ['Back Squat'], runs: '5k tempo' } },
  };
  const { body } = composeMorningReminder(state, program, now);
  assert.match(body, /^Good morning, Alex\./);
  // V2-3 — decisive, forward-looking voice: lead with the upside of training
  // today (falls back to the plain score line when there's no gain to promise).
  assert.match(body, /(\d+ today — train and it rises to \d+|Your Hybrid Score is \d+)/);
  assert.match(body, /Today: Day 3: Tempo Run\./);
  // The prescribed lift plus run make this a hybrid session.
  assert.match(body, /Mission: Complete today's hybrid session/);
});

test('notificationsGranted: falls back to Web Notification permission', () => {
  const savedWin = globalThis.window;
  const savedNotif = globalThis.Notification;
  // In a browser the global Notification IS window.Notification; mirror that.
  globalThis.Notification = { permission: 'granted' };
  globalThis.window = { Notification: globalThis.Notification };
  assert.equal(notificationsGranted(), true);
  globalThis.Notification = { permission: 'denied' };
  globalThis.window = { Notification: globalThis.Notification };
  assert.equal(notificationsGranted(), false);
  if (savedWin === undefined) delete globalThis.window; else globalThis.window = savedWin;
  if (savedNotif === undefined) delete globalThis.Notification; else globalThis.Notification = savedNotif;
});
