#!/usr/bin/env node
// @ts-check
// Create a local OpenHybrid fixture session through the production one-off
// session owner and emit the versioned plan message for the watch. The session
// id in the plan is the same identity used later by the History import.
//
// Usage:
//   node make-plan.mjs --state-out fixture-state.json --plan-out plan.json [--unit lb]
import { writeFile } from 'node:fs/promises';
import { createFixtureState } from './fixture.mjs';

function arg(name, fallback = null) {
  const idx = process.argv.indexOf(`--${name}`);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  const eq = process.argv.find((entry) => entry.startsWith(`--${name}=`));
  return eq ? eq.slice(name.length + 3) : fallback;
}

const unit = arg('unit', 'kg');
const stateOut = arg('state-out');
const planOut = arg('plan-out');
const { state, session, plan } = createFixtureState({ weightUnit: unit === 'lb' ? 'lbs' : 'kg' });
plan.sid = session.sessionId;
plan.rev = 1;
plan.ts = Math.floor(Date.now() / 1000);
plan.unit = unit === 'lb' ? 'lb' : 'kg';
plan.title = 'Upper A';
if (stateOut) await writeFile(stateOut, JSON.stringify(state, null, 2));
if (planOut) await writeFile(planOut, JSON.stringify(plan, null, 2));
console.log(JSON.stringify({ sessionId: session.sessionId, weekKey: session.key, day: session.day, plan }, null, 2));
