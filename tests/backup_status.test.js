// =============================================================================
// ST9 — the manual backup timestamp, stated honestly
// =============================================================================
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKUP_STALE_DAYS,
  describeLastBackup,
  exportActivityRecorded,
  describeAutomaticBackupStatus,
} from '../js/portability/backup-status.js';

const today = '2026-11-26';

test('no backup says so and is stale', () => {
  const status = describeLastBackup(null, { todayISO: today });
  assert.equal(status.hasBackup, false);
  assert.equal(status.stale, true);
  assert.equal(status.label, 'Never');
  assert.match(status.detail, /No export recorded yet/);
});

test('today, yesterday and N days ago read in words', () => {
  assert.equal(describeLastBackup('2026-11-26', { todayISO: today }).label, 'Today');
  assert.equal(describeLastBackup('2026-11-25', { todayISO: today }).label, 'Yesterday');
  assert.equal(describeLastBackup('2026-11-20', { todayISO: today }).label, '6 days ago');
});

test('an ISO timestamp is read by its calendar day', () => {
  const status = describeLastBackup('2026-11-24T12:00:00', { todayISO: today });
  assert.equal(status.hasBackup, true);
  assert.equal(status.days, 2);
});

test('seven days is the calm warning line', () => {
  const fresh = describeLastBackup('2026-11-20', { todayISO: today });
  assert.equal(fresh.stale, false);
  const stale = describeLastBackup('2026-11-19', { todayISO: today });
  assert.equal(stale.days, BACKUP_STALE_DAYS);
  assert.equal(stale.stale, true);
  assert.match(stale.detail, /Last export activity/);
  assert.match(stale.detail, /worth refreshing/);
});

test('only a confirmed save or a started download records export activity', () => {
  for (const status of ['saved', 'started']) {
    assert.equal(exportActivityRecorded({ status }), true, status);
  }
  for (const status of ['cancelled', 'error', 'unavailable', undefined]) {
    assert.equal(exportActivityRecorded({ status }), false, String(status));
  }
});

test('automatic backup status distinguishes browser, unconfigured, configured and error states', () => {
  const browser = describeAutomaticBackupStatus(null, { supported: false });
  assert.equal(browser.state, 'browser');
  assert.equal(browser.showFolder, false);
  assert.match(browser.detail, /Manual JSON export remains available/);

  const unconfigured = describeAutomaticBackupStatus({ status: 'ready', configured: false }, { todayISO: today });
  assert.equal(unconfigured.state, 'not-configured');
  assert.equal(unconfigured.showFolder, true);
  assert.equal(unconfigured.showNow, false);
  assert.match(unconfigured.detail, /withdrawn access/);

  const empty = describeAutomaticBackupStatus({
    status: 'ready', configured: true, folderName: 'openHybrid',
  }, { todayISO: today });
  assert.equal(empty.state, 'configured');
  assert.match(empty.detail, /openHybrid · No backup written yet/);

  const saved = describeAutomaticBackupStatus({
    status: 'ready', configured: true, folderName: 'openHybrid', lastBackupAt: '2026-11-26T09:00:00Z',
  }, { todayISO: today });
  assert.equal(saved.state, 'configured');
  assert.equal(saved.indicatorOn, true);
  assert.match(saved.detail, /openHybrid · Last saved today/);

  const failed = describeAutomaticBackupStatus({
    status: 'error', configured: true, folderName: 'openHybrid',
    lastBackupAt: '2026-11-25T09:00:00Z', lastError: 'The last automatic backup could not be written.',
  }, { todayISO: today });
  assert.equal(failed.state, 'error');
  assert.equal(failed.indicatorOn, false);
  assert.match(failed.detail, /Last saved yesterday/);
  assert.match(failed.label, /needs attention/);

  const unavailable = describeAutomaticBackupStatus({ status: 'unavailable' }, { todayISO: today });
  assert.equal(unavailable.state, 'unavailable');
  assert.equal(unavailable.showFolder, true);
});

test('junk is never presented as a backup date', () => {
  for (const value of ['', 'not-a-date', 42, {}, undefined]) {
    const status = describeLastBackup(value, { todayISO: today });
    assert.equal(status.hasBackup, false);
    assert.equal(status.label, 'Never');
  }
});
