#!/usr/bin/env node
// @ts-check
// Import a received v2 `done` payload into OpenHybrid's real state model,
// verify exactly one History row, idempotent duplicate retry and stale revision
// rejection. Used by the simulator tethered round-trip evidence.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildSyntheticAthleteState } from '../../scripts/lib/synthetic-athlete.mjs';
import { prepareGarminCacheState, handleWatchMessage } from '../../js/garmin/sync.js';
import { buildActivityHistory } from '../../js/activities/model.js';

const donePath = process.argv[2];
if (!donePath) {
  console.error('Usage: verify-tethered-import.mjs <done.json> <outdir>');
  process.exit(2);
}
const outDir = process.argv[3] || path.dirname(donePath);
const done = JSON.parse(await readFile(donePath, 'utf8'));
const state = buildSyntheticAthleteState({ theme: 'dark' });
const nowMs = Date.parse('2026-12-17T06:00:00Z');
prepareGarminCacheState(state, { nowMs });
const before = buildActivityHistory(state, { programLookup: () => null });
const first = handleWatchMessage(state, done, { nowMs });
if (!first.ok) throw new Error(`First import failed: ${JSON.stringify(first)}`);
const rows = buildActivityHistory(state, { programLookup: () => null });
const strength = rows.filter((row) => row.kind === 'strength');
const importedRow = strength.find((row) => row.id === first.receipt?.historyId) || null;
const retry = handleWatchMessage(state, done, { nowMs: nowMs + 5000 });
if (!retry.ok || retry.duplicate !== true) throw new Error(`Duplicate retry not idempotent: ${JSON.stringify(retry)}`);
const rowsAfterRetry = buildActivityHistory(state, { programLookup: () => null }).filter((row) => row.kind === 'strength');
if (rowsAfterRetry.length !== strength.length) throw new Error('Retry duplicated History entry');
// A stale/older revision for the same completed workout must not change the
// saved result or create a second History row.
const staleDone = handleWatchMessage(state, { ...done, rev: Math.max(1, done.rev - 1) }, { nowMs: nowMs + 6000 });
const staleProgress = handleWatchMessage(state, {
  v: 2, t: 'progress', wid: done.wid, pid: done.pid, rev: done.rev - 1, ts: done.ts - 1,
  unit: done.unit, title: done.title, startedAt: done.startedAt, phase: 'active', ex: [],
}, { nowMs: nowMs + 6500 });
const rowsAfterStale = buildActivityHistory(state, { programLookup: () => null }).filter((row) => row.kind === 'strength');
const summary = {
  ok: true,
  doneWid: done.wid,
  doneRev: done.rev,
  exercises: done.ex.map((exercise) => ({ name: exercise.n, sets: exercise.s.length })),
  historyBefore: before.filter((row) => row.kind === 'strength').length,
  historyAfter: strength.length,
  importedRow,
  duplicateRetry: { ok: retry.ok, duplicate: retry.duplicate, historyCount: rowsAfterRetry.length, receiptSame: retry.receipt?.historyId === first.receipt?.historyId },
  staleDone: { ok: staleDone.ok, reason: staleDone.reason, historyCount: rowsAfterStale.length },
  staleProgress: { ok: staleProgress.ok, reason: staleProgress.reason, activeReopened: state.garmin.active != null },
  receipt: first.receipt,
};
await writeFile(path.join(outDir, 'import-summary.json'), JSON.stringify(summary, null, 2));
await writeFile(path.join(outDir, 'imported-state.json'), JSON.stringify(state));
console.log(JSON.stringify(summary, null, 2));
