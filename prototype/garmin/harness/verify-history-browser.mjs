#!/usr/bin/env node
// @ts-check
// Local verification that the imported watch session is one correct row in
// OpenHybrid's real History screen (same production PWA code, seeded local
// state, pinned synthetic clock). Reads imported-state.json produced by
// import-completed.mjs and never touches a user's browser storage.
//
// Usage: node verify-history-browser.mjs [--state path] [--screenshot path]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from '../../../scripts/browser-runtime.mjs';
import { buildSyntheticAthleteState } from '../../../scripts/lib/synthetic-athlete.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const runtime = await resolveChromium();
if (!runtime) {
  console.error('Chromium unavailable: install Playwright Chromium or set PLAYWRIGHT_CHROMIUM_PATH');
  process.exit(2);
}
const { chromium, executablePath } = runtime;

function arg(name, fallback = null) {
  const idx = process.argv.indexOf(`--${name}`);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  const eq = process.argv.find((entry) => entry.startsWith(`--${name}=`));
  return eq ? eq.slice(name.length + 3) : fallback;
}

const statePath = arg('state', path.join(HERE, '../evidence/tethered/imported-state.json'));
const screenshotPath = arg('screenshot');
const importedState = JSON.parse(await readFile(statePath, 'utf8'));
// The harness fixture state carries only the imported session. Merge it into
// the production synthetic-athlete browser fixture so the real app boots with
// normal settings/onboarding and we can inspect the exact imported row.
const state = buildSyntheticAthleteState({ theme: 'dark', weightUnit: importedState.settings?.weightUnit === 'lbs' ? 'lbs' : 'kg' });
for (const [key, week] of Object.entries(importedState.weeks || {})) state.weeks[key] = week;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};
const server = createServer(async (req, res) => {
  try {
    const rel = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\//, '') || 'index.html';
    const bytes = await readFile(path.join(ROOT, rel));
    res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://127.0.0.1:${server.address().port}/index.html`;

const CLOCK = Date.parse('2026-12-17T09:00:00+11:00');
const browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
const failures = [];
const ok = (condition, label) => {
  if (condition) console.log(`  ok - ${label}`);
  else { failures.push(label); console.error(`FAIL: ${label}`); }
};

try {
  const context = await createBrowserContext(browser, {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  await context.addInitScript(pinClock, CLOCK);
  await context.addInitScript((seed) => {
    localStorage.setItem('hybrid_engine_v2_state', JSON.stringify(seed));
  }, state);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window._hybridGetProgram === 'function'
    && !!document.querySelector('#homeTodayCard #homePrimaryCta'), null, { timeout: 10000 });
  await page.locator('#homeQuickActions [data-action="open-activities"]').click();
  await page.waitForSelector('#activitiesScreen', { state: 'visible', timeout: 5000 });
  await page.waitForSelector('#activitiesContent .activity-history-row', { timeout: 5000 });
  const upperRows = page.locator('#activitiesContent .activity-history-row', { hasText: 'Upper A' });
  ok((await upperRows.count()) === 1, `exactly one imported Upper A History row (got ${await upperRows.count()})`);
  const titles = await upperRows.locator('.activity-history-title').allTextContents();
  ok(titles.length === 1 && titles[0].includes('Upper A'), `History title is Upper A (got ${titles.join(' | ')})`);
  const metrics = await upperRows.locator('.activity-history-metrics').innerText();
  ok(/2 sets/.test(metrics) && /803 kg/.test(metrics), `History metrics show 2 sets and 803 kg (got ${metrics.replace(/\s+/g, ' ')})`);
  const subtitle = await upperRows.locator('.activity-history-sub').innerText();
  ok(/Bench Press, Dumbbell Row/.test(subtitle), `History subtitle names both exercises (got ${subtitle})`);
  // Reload: the row remains exactly one (the app did not duplicate on hydration,
  // and the seeded state is durable).
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => typeof window._hybridGetProgram === 'function'
    && !!document.querySelector('#homeTodayCard #homePrimaryCta'), null, { timeout: 10000 });
  await page.locator('#homeQuickActions [data-action="open-activities"]').click();
  await page.waitForSelector('#activitiesScreen', { state: 'visible', timeout: 5000 });
  await page.waitForSelector('#activitiesContent .activity-history-row');
  ok((await page.locator('#activitiesContent .activity-history-row', { hasText: 'Upper A' }).count()) === 1, 'reload still shows exactly one imported History row');
  if (screenshotPath) {
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`  screenshot ${screenshotPath}`);
  }
  ok(errors.length === 0, `no page errors (${errors.join(' | ') || 'none'})`);
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error(`FAILED: ${failures.length} check(s)`);
  process.exit(1);
}
console.log('OpenHybrid History verification passed');
