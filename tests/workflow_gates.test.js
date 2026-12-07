import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import {
  loadWorkflowSources,
  validateWorkflowSources,
} from '../scripts/verify-workflow-gates.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sources = loadWorkflowSources();

test('actual publication workflows satisfy every required gate', () => {
  assert.deepEqual(validateWorkflowSources(sources), []);
});

test('GitHub Pages deployment is retired; Cloudflare Workers owns production', () => {
  assert.equal(existsSync(path.join(ROOT, '.github/workflows/pages.yml')), false,
    'pages.yml must not run a second full verification + deploy on every main merge');
  assert.match(readFileSync(path.join(ROOT, 'scripts/verify-workflow-gates.mjs'), 'utf8'), /pages\.yml/,
    'the workflow gate must keep the retirement explicit');
});

test('failure injection: a static web verification failure cannot be removed silently', () => {
  const broken = { ...sources, verify: sources.verify.replace('run: npm run verify', 'run: echo bypassed') };
  assert.match(validateWorkflowSources(broken).join('\n'), /full JS verification/);
});

test('failure injection: npm verify cannot drop a required JS gate', () => {
  const pkg = JSON.parse(sources.packageJson);
  for (const gate of ['typecheck', 'precache:check', 'workflow:check', 'npm test', 'smoke']) {
    const brokenPackage = structuredClone(pkg);
    brokenPackage.scripts.verify = brokenPackage.scripts.verify.replace(gate, 'removed');
    const broken = { ...sources, packageJson: JSON.stringify(brokenPackage) };
    assert.notDeepEqual(validateWorkflowSources(broken), [], gate);
  }
});

test('failure injection: a skipped browser installation/report/check is rejected', () => {
  const noBrowser = { ...sources, verify: sources.verify
    .replace('run: npx playwright install --with-deps chromium', 'run: echo skipped')
    .replace('run: npm run browser:verify', 'run: echo skipped') };
  assert.match(validateWorkflowSources(noBrowser).join('\n'), /Chromium/);
  assert.match(validateWorkflowSources(noBrowser).join('\n'), /real-browser/);

  const noReport = { ...sources, verify: sources.verify.replace('--report=browser-reports', '--verbose') };
  assert.match(validateWorkflowSources(noReport).join('\n'), /verifiable report/);

  const noAttempt = { ...sources, verify: sources.verify
    .replace('browser-report-${{ github.run_id }}-${{ github.run_attempt }}-${{ matrix.shard }}', 'browser-report-${{ matrix.shard }}')
    .replace('shard-${SHARD}-attempt-${RUN_ATTEMPT}.json', 'shard-${SHARD}.json') };
  assert.match(validateWorkflowSources(noAttempt).join('\n'), /run id and attempt/);
  assert.match(validateWorkflowSources(noAttempt).join('\n'), /attempt-scoped filename/);
});

test('failure injection: the three-shard matrix and its aggregate gate are required', () => {
  const noShards = { ...sources, verify: sources.verify.replace('shard: [1, 2, 3]', 'shard: [1]') };
  assert.match(validateWorkflowSources(noShards).join('\n'), /three shards/);

  const noNeeds = { ...sources, verify: sources.verify.replace('needs: [web-static, browser]', 'needs: web-static') };
  assert.match(validateWorkflowSources(noNeeds).join('\n'), /must aggregate static and browser/);

  const noAlways = { ...sources, verify: sources.verify.replace('    if: always()\n    needs: [web-static, browser]', '    needs: [web-static, browser]') };
  assert.match(validateWorkflowSources(noAlways).join('\n'), /even when a dependency fails/);

  const noReportCheck = { ...sources, verify: sources.verify.replace('run: npm run browser:reports', 'run: echo skipped') };
  assert.match(validateWorkflowSources(noReportCheck).join('\n'), /ran exactly once/);
});

test('failure injection: a missing Android test, lint, or APK task is rejected', () => {
  for (const task of ['testDebugUnitTest', 'lintDebug', 'assembleDebug']) {
    // The Android step repeats the task list for its transient-failure retry,
    // so strip every occurrence to prove the gate requires the command at all.
    const broken = { ...sources, verify: sources.verify.replaceAll(task, '') };
    assert.notDeepEqual(validateWorkflowSources(broken), [], task);
  }
});

test('failure injection: the signed release cannot drop needs: verify', () => {
  const release = { ...sources, release: sources.release.replace('    needs: verify', '') };
  assert.match(validateWorkflowSources(release).join('\n'), /Signed release build must depend/);
});
