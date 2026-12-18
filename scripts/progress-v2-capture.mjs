// =============================================================================
// PROGRESS & ANALYTICS 2.0 — rendered evidence capture (documentation aid)
//
//   node scripts/progress-v2-capture.mjs --out=docs/screenshots/progress-analytics-2/after
//
// Uses the deterministic synthetic athlete on a pinned clock. Captures the
// redesigned hub, record book, training map, records sheet and exercise
// analytics at 320/390/412 in Light/Studio dark and 200% text. No real athlete
// data is used.
// =============================================================================
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';
import {
  buildSyntheticAthleteState, SYNTHETIC_STORAGE_KEY, SYNTHETIC_CLOCK_MS, SYNTHETIC_TIMEZONE,
} from './lib/synthetic-athlete.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outArg = process.argv.find((arg) => arg.startsWith('--out='));
const OUT = path.resolve(ROOT, outArg ? outArg.slice('--out='.length) : 'docs/screenshots/progress-analytics-2/after');
const only = process.argv.find((arg) => arg.startsWith('--only='))?.slice('--only='.length) || '';

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2',
};
const server = createServer(async (req, res) => {
  try {
    const rel = (req.url || '/') === '/' ? 'index.html'
      : decodeURIComponent((req.url || '').split('?')[0]).replace(/^\//, '');
    const body = await readFile(path.resolve(ROOT, rel));
    res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const runtime = await resolveChromium();
if (!runtime) {
  console.error('progress-v2 capture: no Chromium available');
  process.exit(1);
}
const { chromium, executablePath } = runtime;

const MODES = [
  { key: '390-light', theme: 'light', width: 390, scale: 1 },
  { key: '390-dark', theme: 'dark', width: 390, scale: 1 },
  { key: '320-light', theme: 'light', width: 320, scale: 1 },
  { key: '412-light', theme: 'light', width: 412, scale: 1 },
  { key: '412-dark', theme: 'dark', width: 412, scale: 1 },
  { key: '390-light-200', theme: 'light', width: 390, scale: 2 },
  { key: '320-dark-200', theme: 'dark', width: 320, scale: 2 },
].filter((mode) => !only || mode.key === only);

const openHub = async (page) => {
  await page.evaluate(() => {
    const cta = document.createElement('button');
    cta.setAttribute('data-action', 'open-analytics');
    cta.setAttribute('data-context', 'hub');
    cta.style.display = 'none';
    document.body.appendChild(cta);
    cta.click();
    cta.remove();
  });
  await page.waitForSelector('#analytics-hub.active .pg2-overview, #analytics-hub.active .pg-band', { timeout: 15000 });
  await page.waitForTimeout(350);
};

const scrollTo = async (page, selector, block = 'start') => {
  await page.evaluate(([sel, pos]) => document.querySelector(sel)?.scrollIntoView({ block: pos }), [selector, block]);
  await page.waitForTimeout(250);
};

const shot = async (page, name) => {
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
};

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const evidence = [];

try {
  for (const mode of MODES) {
    const state = buildSyntheticAthleteState({ theme: mode.theme, palette: 'midnight' });
    const context = await createBrowserContext(browser, {
      viewport: { width: mode.width, height: 900 },
      timezoneId: SYNTHETIC_TIMEZONE,
      colorScheme: mode.theme,
    });
    await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
    await context.addInitScript(([key, value]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
    }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(250);
    if (mode.scale === 2) {
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      await page.waitForTimeout(300);
    }
    await openHub(page);
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(200);
    const geometry = await page.evaluate(() => {
      const hub = document.getElementById('analytics-hub');
      const hero = hub?.querySelector('.pg2-hero');
      const record = hub?.querySelector('.pg2-record');
      const map = hub?.querySelector('.pg2-map__card');
      const buttons = [...(hub?.querySelectorAll('button') || [])].map((button) => {
        const box = button.getBoundingClientRect();
        return { label: (button.getAttribute('aria-label') || button.textContent || '').trim().slice(0, 40), w: Math.round(box.width), h: Math.round(box.height) };
      }).filter((button) => button.w > 0 && button.h > 0);
      return {
        vw: document.documentElement.clientWidth,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        heroHeight: Math.round(hero?.getBoundingClientRect().height || 0),
        recordCount: hub?.querySelectorAll('.pg2-record').length || 0,
        mapMounted: !!hub?.querySelector('.pg2-map .session-map'),
        recordHeight: Math.round(record?.getBoundingClientRect().height || 0),
        mapHeight: Math.round(map?.getBoundingClientRect().height || 0),
        smallButtons: buttons.filter((button) => button.h < 43 || button.w < 43),
      };
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(120);
    await shot(page, `hub-overview-${mode.key}`);
    await scrollTo(page, '.pg2-records', 'start');
    await shot(page, `hub-records-${mode.key}`);
    await scrollTo(page, '.pg2-map', 'start');
    await shot(page, `hub-map-${mode.key}`);

    // Records sheet — only at the canonical 390 Light/Dark modes to keep the
    // gallery focused; other modes assert the sheet opens without overflow.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.click('#analytics-hub [data-action="open-records"]');
    await page.waitForSelector('.records-sheet.active', { timeout: 5000 });
    await page.waitForTimeout(350);
    const records = await page.evaluate(() => ({
      hero: document.querySelectorAll('.records-hero__stat').length,
      rows: document.querySelectorAll('.records-table__row').length,
      feed: document.querySelectorAll('.records-feed__row').length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      focus: document.activeElement?.id || '',
    }));
    if (mode.key === '390-light' || mode.key === '390-dark') await shot(page, `records-sheet-${mode.key}`);
    await page.evaluate(() => document.querySelector('.records-sheet [data-action="close-records"]')?.click());
    await page.waitForTimeout(300);

    // Exercise analytics — from the first record card, at 390 modes.
    await openHub(page);
    const recordButton = page.locator('#analytics-hub .pg2-record').first();
    if (await recordButton.count()) {
      await recordButton.click();
      await page.waitForSelector('#analytics-strength-entity.active', { timeout: 5000 });
      await page.waitForTimeout(400);
      if (mode.key === '390-light' || mode.key === '390-dark') {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(120);
        await shot(page, `exercise-analytics-${mode.key}`);
        await scrollTo(page, '#analytics-strength-entity .an-ex-chart-panel', 'start');
        await shot(page, `exercise-chart-${mode.key}`);
      }
    }
    evidence.push({ mode, geometry, records, errors });
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

await writeFile(path.join(OUT, 'geometry.json'), `${JSON.stringify(evidence, null, 2)}\n`);
console.log(`Progress 2.0 capture written to ${OUT}`);
