// =============================================================================
// DOC FACTS — one generator per number the primary docs state
//
// The drift audit (docs/audit/doc-drift-2026-11-30.md) found the same two
// counters wrong in five places, with no generator behind any of them. This
// ratchet derives each number from the artefact that owns it and fails when a
// doc disagrees, so a new browser check or tap intent cannot silently leave the
// brief describing an older app.
//
// It deliberately does NOT assert the node-test count: that number only exists
// after a full run, and a doc that states it will drift between releases. The
// roadmap points at `npm test` instead.
// =============================================================================
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ACTION_INTENTS, DESTINATIONS } from '../js/navigation/destinations.js';
import { CORE_EXERCISES, EXERCISES } from '../js/exercises/catalog.js';
import { PROGRAM_CATALOG } from '../js/programs/catalog.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const briefs = ['AGENTS.md', 'CLAUDE.md'];

/** The check list is the owner; the runner spawns exactly these files. */
function browserChecks() {
  const src = read('scripts/run-browser-checks.mjs');
  const start = src.indexOf('const checks = [');
  const end = src.indexOf('\n];', start);
  assert.ok(start > 0 && end > start, 'run-browser-checks.mjs must still declare `const checks = [`');
  const block = src.slice(start, end);
  return [...block.matchAll(/^\s*'([^']+)'/gm)].map((m) => m[1]);
}

const checks = browserChecks();
const intents = Object.keys(ACTION_INTENTS).length;
const reviewed = CORE_EXERCISES.filter((entry) => Array.isArray(entry.instructions) && entry.instructions.length > 0).length;

test('the browser-check count in the briefs matches the runner', () => {
  assert.ok(checks.length > 0);
  for (const file of briefs) {
    const match = /(\d+) real-Chromium product checks/.exec(read(file));
    assert.ok(match, `${file} must state the browser-check count`);
    assert.equal(Number(match[1]), checks.length, `${file} states ${match[1]} checks; the runner has ${checks.length}`);
  }
  const readme = read('README.md');
  for (const match of readme.matchAll(/(\d+) Playwright (?:browser |product )?checks/g)) {
    assert.equal(Number(match[1]), checks.length, `README states ${match[1]} checks; the runner has ${checks.length}`);
  }
});

test('the tap-intent count in the briefs matches the destination registry', () => {
  for (const file of briefs) {
    const match = /there are (\d+) today/.exec(read(file));
    assert.ok(match, `${file} must state the tap-intent count`);
    assert.equal(Number(match[1]), intents, `${file} states ${match[1]} intents; the registry has ${intents}`);
  }
  // The roadmap's §24.1 figure is a dated measurement and carries its own as-of
  // line, so it is checked only for the form that says "today".
  assert.ok(DESTINATIONS.length > 0);
});

test('the delivered-foundations table counts what the code holds', () => {
  const roadmap = read('docs/IMPROVEMENT_ROADMAP.md');
  const programRow = /\| Plans \| (\d+)-program catalogue/.exec(roadmap);
  assert.ok(programRow, 'the roadmap must state the program count');
  assert.equal(Number(programRow[1]), PROGRAM_CATALOG.length);

  const exerciseRow = /\| Exercises \| 157 canonical exercises plus ~([\d,]+) catalogue entries, (\d+) reviewed instruction sets/.exec(roadmap);
  assert.ok(exerciseRow, 'the roadmap must state the exercise counts');
  assert.equal(Number(exerciseRow[1].replace(/,/g, '')), EXERCISES.length - CORE_EXERCISES.length);
  assert.equal(Number(exerciseRow[2]), reviewed);
});

test('the briefs state the reviewed core and the catalogue total the code holds', () => {
  for (const file of briefs) {
    const text = read(file);
    const imported = (EXERCISES.length - CORE_EXERCISES.length).toLocaleString('en-US');
    const total = EXERCISES.length.toLocaleString('en-US');
    assert.ok(text.includes(`${CORE_EXERCISES.length} core + ${imported} = ${total}`),
      `${file} must state "${CORE_EXERCISES.length} core + ${imported} = ${total}"`);
    assert.equal(reviewed, CORE_EXERCISES.length, 'every core lift is reviewed; if that changes, update this ratchet deliberately');
  }
});

test('every browser-check path exists', () => {
  const missing = checks.filter((rel) => !existsSync(path.join(ROOT, rel)));
  assert.deepEqual(missing, [], `runner lists checks that do not exist:\n${missing.join('\n')}`);
});

test('the docs do not restate the node-test count', () => {
  // It has no generator inside the suite (it IS the suite), so it drifts on the
  // next feature. The roadmap points at `npm test` instead.
  const roadmap = read('docs/IMPROVEMENT_ROADMAP.md');
  assert.equal(/\d[\d,]* node tests/.test(roadmap), false, 'state the suite, not a number that drifts');
});
