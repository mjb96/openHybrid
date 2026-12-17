#!/usr/bin/env node
// @ts-check
// Build a deterministic protocol-v2 cache/start bundle from the synthetic
// athlete state so the simulator tethered-phone test uses real OpenHybrid plans.
import { writeFile, mkdir, mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildSyntheticAthleteState } from '../../scripts/lib/synthetic-athlete.mjs';
import { prepareGarminCacheState } from '../../js/garmin/sync.js';

// The default output is a uniquely created private temporary directory
// (mkdtemp) rather than a predictable shared path. Callers that pass a
// directory write into their own controlled evidence folder.
const outDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : await mkdtemp(path.join(os.tmpdir(), 'openhybrid-garmin-bundle-'));
await mkdir(outDir, { recursive: true, mode: 0o700 });
const state = buildSyntheticAthleteState({ theme: 'dark' });
const nowMs = Date.now();
const cache = prepareGarminCacheState(state, { nowMs });
if (!cache.plans.length) throw new Error('No cached plan generated from synthetic athlete');
const wid = 'gw_tether_01';
const startPid = cache.todayPid || cache.plans[0].pid;
const bundle = {
  config: cache.config,
  cacheStart: {
    v: 2, t: 'cacheStart', rev: cache.cacheRev, key: cache.cacheKey, ts: cache.ts, count: cache.plans.length,
  },
  plans: cache.plans.map((entry) => entry.plan),
  exercises: { v: 2, t: 'exercises', rev: cache.cacheRev, ts: cache.ts, items: cache.exercises },
  cacheEnd: {
    v: 2, t: 'cacheEnd', rev: cache.cacheRev, key: cache.cacheKey, ts: cache.ts, count: cache.plans.length,
    ...(cache.todayPid ? { today: cache.todayPid } : {}),
  },
  start: { v: 2, t: 'start', pid: startPid, wid, rev: 1, ts: cache.ts },
};
await writeFile(path.join(outDir, 'bundle.json'), JSON.stringify(bundle, null, 2));
await writeFile(path.join(outDir, 'bundle-meta.json'), JSON.stringify({
  startPid, wid, cacheRev: cache.cacheRev, planTitles: cache.plans.map((entry) => entry.title),
}, null, 2));
console.log(`Wrote ${path.join(outDir, 'bundle.json')} (${cache.plans.length} plans, wid=${wid}, pid=${startPid})`);
