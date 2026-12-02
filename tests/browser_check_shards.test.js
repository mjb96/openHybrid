// =============================================================================
// BROWSER SHARDING
//
// The CI promise is narrow and testable: the authoritative inventory is
// partitioned into three duration-balanced, deterministic shards; every check
// appears exactly once; and the aggregate job refuses a report set that is
// missing, duplicated or failed. These tests are the cheap half of that promise.
// =============================================================================
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BROWSER_CHECK_INVENTORY, BROWSER_CHECK_SHARD_COUNT, checksForShard, partitionBrowserChecks,
} from '../scripts/lib/browser-check-inventory.mjs';
import {
  buildBrowserCheckReport, validateBrowserShardReports,
} from '../scripts/lib/browser-check-report.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const inventoryScripts = BROWSER_CHECK_INVENTORY.map((entry) => entry.script);

test('EX4 keeps the picker, library and exercise detail in required web verification', () => {
  for (const script of [
    'scripts/exercise-picker-browser-check.mjs',
    'scripts/library-browser-check.mjs',
    'scripts/exercise-detail-browser-check.mjs',
  ]) {
    assert.equal(inventoryScripts.filter((entry) => entry === script).length, 1, `${script} must stay required`);
  }
});

test('the live navigation origin check stays in required web verification', () => {
  assert.equal(inventoryScripts.filter((entry) => entry === 'scripts/navigation-origins-browser-check.mjs').length, 1);
});

test('the runner reads the inventory instead of keeping a second list', () => {
  const runner = readFileSync(path.join(ROOT, 'scripts', 'run-browser-checks.mjs'), 'utf8');
  assert.match(runner, /BROWSER_CHECK_INVENTORY/);
  assert.match(runner, /checksForShard\(/);
  assert.doesNotMatch(runner, /const checks = \[/, 'a second hard-coded check list would drift from the inventory');
});

test('three shards cover the whole inventory exactly once', () => {
  const shards = partitionBrowserChecks();
  assert.equal(shards.length, BROWSER_CHECK_SHARD_COUNT);
  const scripts = shards.flatMap((shard) => shard.checks.map((entry) => entry.script));
  assert.equal(scripts.length, inventoryScripts.length);
  assert.deepEqual(new Set(scripts), new Set(inventoryScripts));
  assert.equal(new Set(scripts).size, scripts.length, 'a check appears on more than one shard');
});

test('the shard plan is deterministic and keeps inventory order inside a shard', () => {
  const first = partitionBrowserChecks();
  const second = partitionBrowserChecks();
  assert.deepEqual(first, second);
  const order = new Map(inventoryScripts.map((script, index) => [script, index]));
  for (const shard of first) {
    const indexes = shard.checks.map((entry) => order.get(entry.script));
    assert.deepEqual(indexes, [...indexes].sort((a, b) => a - b), `shard ${shard.index} is not in inventory order`);
  }
});

test('shards are duration-balanced against the measured baseline', () => {
  const shards = partitionBrowserChecks();
  const totals = shards.map((shard) => shard.totalSeconds);
  const max = Math.max(...totals);
  const min = Math.min(...totals);
  assert.ok(max - min <= max * 0.02, `shard spread is ${(max - min).toFixed(1)}s across ${max.toFixed(1)}s shards`);
  // The measured baseline totals ~2,385s; each shard should be a third of it.
  const expected = BROWSER_CHECK_INVENTORY.reduce((sum, entry) => sum + entry.seconds, 0) / 3;
  for (const total of totals) assert.ok(Math.abs(total - expected) < expected * 0.02, `shard total ${total} is far from ${expected}`);
});

test('a shard can be selected by 1-based index and validates its bounds', () => {
  assert.deepEqual(checksForShard(1, 3), partitionBrowserChecks()[0].checks);
  assert.deepEqual(checksForShard(3, 3), partitionBrowserChecks()[2].checks);
  assert.throws(() => checksForShard(0, 3), /shard index/);
  assert.throws(() => checksForShard(4, 3), /outside/);
  assert.throws(() => checksForShard(1, 0), /shard total/);
});

test('the partition rejects duplicate scripts and impossible shard counts', () => {
  const duplicate = [...BROWSER_CHECK_INVENTORY, BROWSER_CHECK_INVENTORY[0]];
  assert.throws(() => partitionBrowserChecks({ inventory: duplicate }), /duplicate browser check/);
  assert.throws(() => partitionBrowserChecks({ shards: 0 }), /shard count/);
  assert.throws(() => partitionBrowserChecks({ shards: BROWSER_CHECK_INVENTORY.length + 1 }), /non-empty shards/);
});

/** A complete, passing report set built from the real partition. */
function passingReports() {
  return partitionBrowserChecks().map((shard) => buildBrowserCheckReport({
    shard: { index: shard.index, total: BROWSER_CHECK_SHARD_COUNT },
    results: shard.checks.map((entry) => ({
      script: entry.script, ok: true, attempts: 1, timedOut: false, seconds: entry.seconds,
    })),
    startedAt: '2026-12-02T00:00:00.000Z',
    elapsedSeconds: shard.totalSeconds,
    concurrency: 3,
    retries: 1,
  }));
}

test('a complete passing report set verifies', () => {
  const { errors, totalSeconds, shardSeconds } = validateBrowserShardReports(passingReports());
  assert.deepEqual(errors, []);
  assert.equal(shardSeconds.length, 3);
  assert.ok(totalSeconds > 0);
});

test('a missing shard report is refused', () => {
  const reports = passingReports().slice(0, 2);
  assert.match(validateBrowserShardReports(reports).errors.join('\n'), /expected 3 shard reports, got 2/);
});

test('a missing, duplicated or foreign check is refused', () => {
  const reports = passingReports();
  reports[0].checks.pop();
  assert.match(validateBrowserShardReports(reports).errors.join('\n'), /did not run|ran \d+ checks/);

  const duplicated = passingReports();
  duplicated[0].checks.push({ ...duplicated[0].checks[0] });
  assert.match(validateBrowserShardReports(duplicated).errors.join('\n'), /ran more than once|ran \d+ checks/);

  const foreign = passingReports();
  foreign[0].checks[0] = { ...foreign[0].checks[0], script: 'scripts/not-in-the-inventory.mjs' };
  const foreignErrors = validateBrowserShardReports(foreign).errors.join('\n');
  assert.match(foreignErrors, /not in its plan/);
  assert.match(foreignErrors, /did not run/);
});

test('a failed or timed-out check is refused even when the shard is present', () => {
  const reports = passingReports();
  reports[1].checks[0] = { ...reports[1].checks[0], status: 'failed' };
  assert.match(validateBrowserShardReports(reports).errors.join('\n'), /failed on shard 2/);

  reports[1].checks[0] = { ...reports[1].checks[0], status: 'timeout' };
  assert.match(validateBrowserShardReports(reports).errors.join('\n'), /timed out on shard 2/);
});

test('a duplicate shard index or a wrong inventory total is refused', () => {
  const reports = passingReports();
  reports[2].shard.index = 1;
  const duplicateErrors = validateBrowserShardReports(reports).errors.join('\n');
  assert.match(duplicateErrors, /shard 1 appears more than once/);
  assert.match(duplicateErrors, /shard 3 report is missing/);

  const wrongTotal = passingReports();
  wrongTotal[0].inventoryTotal = 1;
  assert.match(validateBrowserShardReports(wrongTotal).errors.join('\n'), /inventory has \d+/);
});

test('a report from a different shard plan is refused', () => {
  const reports = passingReports();
  // Swap two checks between shards: the overall union is still complete, but the
  // aggregate must prove each check ran on the shard the planner assigned.
  const a = reports[0].checks[0];
  const b = reports[1].checks[0];
  reports[0].checks[0] = b;
  reports[1].checks[0] = a;
  const errors = validateBrowserShardReports(reports).errors.join('\n');
  assert.match(errors, /not in its plan/);
  assert.match(errors, /did not run/);
});
