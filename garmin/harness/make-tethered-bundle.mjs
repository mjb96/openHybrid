#!/usr/bin/env node
// @ts-check
// Build a deterministic protocol-v2 cache/start bundle from the synthetic
// athlete state so the simulator tethered-phone test uses real OpenHybrid plans.
import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { buildSyntheticAthleteState } from '../../scripts/lib/synthetic-athlete.mjs';
import { prepareGarminCacheState } from '../../js/garmin/sync.js';

const outDir = process.argv[2] || '/tmp/garmin-v2';
await mkdir(outDir, { recursive: true });
const state = buildSyntheticAthleteState({ theme: 'dark' });
const nowMs = Date.now();
const cache = prepareGarminCacheState(state, { nowMs });
if (!cache.plans.length) throw new Error('No cached plan generated from synthetic athlete');
const wid = 'gw_tether_01';
const startPid = cache.todayPid || cache.plans[0].pid;
const bundle = {
  config: cache.config,
  cacheStart: { v: 2, t: 'cacheStart', rev: cache.cacheRev, ts: cache.ts, count: cache.plans.length },
  plans: cache.plans.map((entry) => entry.plan),
  exercises: { v: 2, t: 'exercises', rev: cache.cacheRev, ts: cache.ts, items: cache.exercises },
  cacheEnd: {
    v: 2, t: 'cacheEnd', rev: cache.cacheRev, ts: cache.ts, count: cache.plans.length,
    ...(cache.todayPid ? { today: cache.todayPid } : {}),
  },
  start: { v: 2, t: 'start', pid: startPid, wid, rev: 1, ts: cache.ts },
};
await writeFile(path.join(outDir, 'bundle.json'), JSON.stringify(bundle, null, 2));
await writeFile(path.join(outDir, 'bundle-meta.json'), JSON.stringify({
  startPid, wid, cacheRev: cache.cacheRev, planTitles: cache.plans.map((entry) => entry.title),
}, null, 2));
console.log(`Wrote ${path.join(outDir, 'bundle.json')} (${cache.plans.length} plans, wid=${wid}, pid=${startPid})`);
