// @ts-check
// =============================================================================
// BROWSER SHARD REPORT (scripts/lib/browser-check-report.mjs)
//
// The runner writes one small JSON report per shard. The aggregate CI job reads
// all three and proves the claim the shard planner makes: every required check
// ran exactly once, in the shard the inventory assigned, and passed. The report
// is diagnostics, not a second source of truth — its check list is compared
// against `browser-check-inventory.mjs`.
// =============================================================================
import {
  BROWSER_CHECK_INVENTORY, BROWSER_CHECK_SHARD_COUNT, checksForShard,
} from './browser-check-inventory.mjs';

export const BROWSER_REPORT_KIND = 'openhybrid-browser-shard-report';
export const BROWSER_REPORT_VERSION = 1;

/**
 * @typedef {Object} BrowserCheckResult
 * @property {string} script
 * @property {boolean} ok
 * @property {number} attempts
 * @property {boolean} timedOut
 * @property {number} seconds
 *
 * @typedef {Object} BrowserShardReport
 * @property {string} kind
 * @property {number} version
 * @property {{index:number,total:number}|null} shard
 * @property {number} inventoryTotal
 * @property {string} startedAt
 * @property {number} elapsedSeconds
 * @property {number} concurrency
 * @property {number} retries
 * @property {Array<{script:string,status:'passed'|'failed'|'timeout',attempts:number,seconds:number}>} checks
 */

/**
 * @param {{shard:{index:number,total:number}|null, results:BrowserCheckResult[],
 *   inventoryTotal?:number, startedAt:string, elapsedSeconds:number,
 *   concurrency:number, retries:number}} input
 * @returns {BrowserShardReport}
 */
export function buildBrowserCheckReport(input) {
  return {
    kind: BROWSER_REPORT_KIND,
    version: BROWSER_REPORT_VERSION,
    shard: input.shard,
    inventoryTotal: input.inventoryTotal ?? BROWSER_CHECK_INVENTORY.length,
    startedAt: input.startedAt,
    elapsedSeconds: Number(input.elapsedSeconds),
    concurrency: input.concurrency,
    retries: input.retries,
    checks: input.results.map((result) => ({
      script: result.script,
      status: result.ok ? 'passed' : (result.timedOut ? 'timeout' : 'failed'),
      attempts: result.attempts,
      seconds: Number(result.seconds),
    })),
  };
}

/** @param {unknown} value */
function asReport(value) {
  return value && typeof value === 'object' ? /** @type {any} */ (value) : null;
}

/**
 * Validate the reports from every shard against the inventory.
 *
 * The returned `errors` are stable, human-readable sentences; empty means the
 * aggregate job may pass. `totalSeconds` sums the shards' measured wall clock,
 * which is the runner-time number Phase 1 records.
 *
 * @param {ReadonlyArray<unknown>} reports
 * @param {{inventory?:ReadonlyArray<{script:string}>, expectedShards?:number}} [options]
 * @returns {{errors:string[], totalSeconds:number, shardSeconds:Array<{index:number,seconds:number,checks:number}>}}
 */
export function validateBrowserShardReports(reports, options = {}) {
  const inventory = options.inventory ?? BROWSER_CHECK_INVENTORY;
  const expectedShards = options.expectedShards ?? BROWSER_CHECK_SHARD_COUNT;
  const errors = [];
  /** @type {Map<string, number>} */
  const seenChecks = new Map();
  const seenShards = new Set();
  let totalSeconds = 0;
  /** @type {Array<{index:number,seconds:number,checks:number}>} */
  const shardSeconds = [];

  if (!Array.isArray(reports) || reports.length !== expectedShards) {
    errors.push(`expected ${expectedShards} shard reports, got ${Array.isArray(reports) ? reports.length : 0}`);
    return { errors, totalSeconds, shardSeconds };
  }

  for (const raw of reports) {
    const report = asReport(raw);
    if (!report) { errors.push('a shard report is not an object'); continue; }
    if (report.kind !== BROWSER_REPORT_KIND) errors.push(`unknown report kind: ${String(report.kind)}`);
    if (report.version !== BROWSER_REPORT_VERSION) errors.push(`unknown report version: ${String(report.version)}`);
    if (report.inventoryTotal !== inventory.length) {
      errors.push(`report states ${String(report.inventoryTotal)} inventory checks; the inventory has ${inventory.length}`);
    }

    const shard = asReport(report.shard);
    const index = Number(shard?.index);
    const total = Number(shard?.total);
    if (!shard || !Number.isInteger(index) || !Number.isInteger(total)) {
      errors.push('a shard report has no numeric shard index/total');
      continue;
    }
    if (total !== expectedShards) errors.push(`shard ${index} says the suite has ${total} shards, expected ${expectedShards}`);
    if (index < 1 || index > total) {
      errors.push(`shard index ${index} is outside 1..${total}`);
      continue;
    }
    if (seenShards.has(index)) {
      errors.push(`shard ${index} appears more than once`);
      continue;
    }
    seenShards.add(index);

    const checks = Array.isArray(report.checks) ? report.checks : [];
    if (!Array.isArray(report.checks)) errors.push(`shard ${index} has no checks array`);
    let expected = [];
    try {
      expected = checksForShard(index, total).map((entry) => entry.script);
    } catch (err) {
      errors.push(`shard ${index}: ${err instanceof Error ? err.message : String(err)}`);
    }
    const actual = checks.map((check) => String(check?.script ?? ''));
    if (actual.length !== expected.length || new Set(actual).size !== expected.length) {
      errors.push(`shard ${index} ran ${actual.length} checks; the plan assigns ${expected.length}`);
    }
    for (const [position, script] of actual.entries()) {
      if (!expected.includes(script)) {
        errors.push(`shard ${index} ran ${script || `check ${position}`}, which is not in its plan`);
      }
      const seen = seenChecks.get(script) || 0;
      if (seen) errors.push(`${script} ran more than once across shards`);
      seenChecks.set(script, seen + 1);
    }
    for (const script of expected) {
      if (!actual.includes(script)) errors.push(`shard ${index} did not run ${script}`);
    }

    for (const check of checks) {
      if (check?.status !== 'passed') {
        const state = check?.status === 'timeout' ? 'timed out' : 'failed';
        errors.push(`${String(check?.script || 'a check')} ${state} on shard ${index}`);
      }
    }

    const seconds = Number(report.elapsedSeconds);
    if (!Number.isFinite(seconds) || seconds < 0) errors.push(`shard ${index} has no measured elapsed time`);
    else {
      totalSeconds += seconds;
      shardSeconds.push({ index, seconds, checks: actual.length });
    }
  }

  for (let index = 1; index <= expectedShards; index++) {
    if (!seenShards.has(index)) errors.push(`shard ${index} report is missing`);
  }
  for (const entry of inventory) {
    if (!seenChecks.has(entry.script)) errors.push(`${entry.script} did not run on any shard`);
  }
  for (const [script, count] of seenChecks) {
    if (count === 1 && !inventory.some((entry) => entry.script === script)) {
      errors.push(`${script} ran but is not in the inventory`);
    }
  }

  shardSeconds.sort((a, b) => a.index - b.index);
  return { errors, totalSeconds, shardSeconds };
}
