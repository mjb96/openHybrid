#!/usr/bin/env node
// @ts-check
// Apply a completed watch session JSON to a local OpenHybrid fixture state via
// the prototype protocol adapter, reusing OpenHybrid's existing validation,
// session finish and History owners. Safe to run repeatedly: the ledger returns
// the same ack without creating a second History entry.
//
// Usage:
//   node import-completed.mjs --done received/done.json \
//     --state-out imported-state.json --ledger-out ledger.json [--summary-out summary.json]

import { readFile, writeFile } from 'node:fs/promises';
import {
  CompletionLedger,
  applyDoneToOpenHybridState,
  validateDoneMessage,
} from '../protocol/protocol.mjs';
import { createFixtureState, historySummary } from './fixture.mjs';

function arg(name, fallback = null) {
  const idx = process.argv.indexOf(`--${name}`);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  const eq = process.argv.find((entry) => entry.startsWith(`--${name}=`));
  return eq ? eq.slice(name.length + 3) : fallback;
}

const donePath = arg('done');
if (!donePath) {
  console.error('Usage: node import-completed.mjs --done done.json [--state-out state.json] [--ledger-out ledger.json]');
  process.exit(2);
}
const raw = JSON.parse(await readFile(donePath, 'utf8'));
const validated = validateDoneMessage(raw);
if (!validated.ok) {
  console.error(`Invalid done message: ${validated.reason}`);
  process.exit(1);
}
const ledgerPath = arg('ledger-out');
let priorEntries = [];
if (ledgerPath) {
  try { priorEntries = JSON.parse(await readFile(ledgerPath, 'utf8')); } catch { priorEntries = []; }
}
const ledger = new CompletionLedger(priorEntries);

// If the ledger has no state persisted, start from a fixture fixture session
// whose sessionId matches the incoming message. In the real demo the session
// is created in OpenHybrid first and its sid is sent in the plan message.
const stateIn = arg('state-in');
let state;
let session;
if (stateIn) {
  state = JSON.parse(await readFile(stateIn, 'utf8'));
  const key = Object.keys(state.weeks || {}).find((candidate) => state.weeks[candidate]?.sessionId === validated.done.sid);
  if (!key) {
    console.error(`State ${stateIn} has no session matching ${validated.done.sid}`);
    process.exit(1);
  }
  session = { key, day: state.weeks[key].sessionDay, sessionId: validated.done.sid };
} else {
  const fixture = createFixtureState();
  state = fixture.state;
  session = fixture.session;
}
if (session.sessionId !== validated.done.sid) {
  console.error(`No OpenHybrid session matches ${validated.done.sid}; run make-plan.mjs first and pass --state-in.`);
  process.exit(1);
}

const result = ledger.acceptDone(raw, {
  state,
  nowSeconds: Math.floor(Date.now() / 1000),
  now: Date.now(),
});
if (!result.ok) {
  console.error(`Import refused: ${result.reason}`);
  if (arg('summary-out')) {
    await writeFile(arg('summary-out'), JSON.stringify({ ok: false, reason: result.reason }, null, 2));
  }
  process.exit(1);
}
const history = historySummary(state);
const summary = {
  ok: true,
  duplicate: result.duplicate,
  sessionId: validated.done.sid,
  ack: result.ack,
  historyId: result.historyId,
  history,
  historyCountForSession: history.filter((row) => row.id === result.historyId).length,
  ledgerEntries: ledger.export().length,
};
if (arg('state-out')) await writeFile(arg('state-out'), JSON.stringify(state, null, 2));
if (ledgerPath) await writeFile(ledgerPath, JSON.stringify(ledger.export(), null, 2));
if (arg('summary-out')) await writeFile(arg('summary-out'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
