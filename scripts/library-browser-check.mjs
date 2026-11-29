// =============================================================================
// EXERCISE LIBRARY — COUNT HONESTY AND PAGING (roadmap §24 / EX0)
//
// The picker used to print "500 exercises" for a 5,712-entry catalogue and stop.
// This drives the real modal and asserts the numbers an athlete reads:
//   • the summary names the page AND the total;
//   • "Show more" actually reveals more;
//   • a filter resets the page and re-counts;
//   • nothing overflows horizontally at 320.
// =============================================================================
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';
import { enterCockpit } from './cockpit-entry.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = process.argv.includes('--required');
const runtime = await resolveChromium();
if (!runtime) process.exit(required ? 1 : 0);
const { chromium, executablePath } = runtime;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp',
};
const server = createServer(async (req, res) => {
  try {
    if ((req.url || '').split('?')[0] === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const rel = (req.url || '/') === '/' ? 'index.html'
      : decodeURIComponent((req.url || '').split('?')[0]).replace(/^\//, '');
    const file = path.resolve(ROOT, rel);
    if (!file.startsWith(`${ROOT}${path.sep}`) && file !== path.join(ROOT, 'index.html')) throw new Error('unsafe');
    res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://127.0.0.1:${server.address().port}`;

const STATE = {
  schemaVersion: 18,
  currentWeek: '1',
  activeProgramId: 'hybrid_engine',
  activeActivationId: 'act_library',
  onboardingComplete: true,
  unitBasis: 'kg',
  settings: {
    name: 'Library', weightUnit: 'kg', distanceUnit: 'km', theme: 'dark', palette: 'midnight',
    equipmentProfiles: [{ id: 'eq_lib', name: 'Home', equipment: ['barbell', 'dumbbells'], bandWeights: {}, plateSetup: {} }],
    activeEquipmentProfileId: 'eq_lib',
    modules: { running: true, fasting: true, health: true, recovery: true },
    ui: {},
  },
  weeks: {
    1: {
      activationId: 'act_library',
      dates: { mon: '2026-11-23' },
      lifts: { mon: {} }, liftOrder: { mon: [] }, liftMeta: { mon: {} },
      gymStats: {}, gymRpe: {}, notes: {}, runSessions: {}, runs: {}, bodyWeight: {},
    },
  },
  customPrograms: [], routines: [], libraryFolders: [], customExercises: [], progressPhotos: [],
};

const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const context = await createBrowserContext(browser, { viewport: { width: 390, height: 844 } });
await context.addInitScript(pinClock, Date.parse('2026-11-29T09:00:00+11:00'));
await context.addInitScript((state) => {
  window.localStorage.setItem('hybrid_engine_v2_state', JSON.stringify(state));
}, STATE);
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));

try {
  await page.goto(BASE);
  await page.waitForSelector('#view-home.active', { timeout: 15000 });
  await page.waitForTimeout(300);
  await enterCockpit(page, { day: 'mon' });
  await page.click('[data-action="open-add-exercise"]');
  await page.waitForSelector('#addExerciseModal[aria-hidden="false"]');

  const summary = page.locator('#elResultSummary');
  await summary.waitFor({ state: 'visible' });
  const first = (await summary.textContent()) || '';
  const rows = () => page.locator('#elList .el-exercise-row').count();
  check(/40 of 5712 exercises/.test(first), `first page should say 40 of 5712, got "${first}"`);
  check(await rows() === 40, `first page should render 40 rows, got ${await rows()}`);

  const showMore = page.locator('[data-action="el-show-more"]');
  check(await showMore.count() === 1, 'a capped list must offer Show more');
  await showMore.click();
  await page.waitForTimeout(120);
  const second = (await summary.textContent()) || '';
  check(/80 of 5712/.test(second), `after Show more the page should be 80 of 5712, got "${second}"`);
  check(await rows() === 80, `after Show more 80 rows should render, got ${await rows()}`);

  await page.fill('#elSearchInput', 'bench');
  await page.waitForTimeout(200);
  const searched = (await summary.textContent()) || '';
  const searchedRows = await rows();
  check(searchedRows <= 40, `a search must reset the page (got ${searchedRows} rows)`);
  check(!/^80 of/.test(searched), `a search must not keep the old page size, got "${searched}"`);
  check(searchedRows > 0 && /exercise/.test(searched), 'a search must still find bench variations');

  // ── The standalone screen (EX1) ───────────────────────────────────────────
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  await page.click('.nav-item[data-target="workout"]');
  await page.waitForTimeout(200);
  await page.click('[data-action="open-exercise-library"]');
  await page.waitForSelector('#trainLibraryScreen:not([hidden])');
  const libCount = page.locator('#exLibCount');
  const libRows = () => page.locator('#exLibList .el-exercise-row').count();
  const libFirst = (await libCount.textContent()) || '';
  check(/40 of 5712 exercises/.test(libFirst), `library should open at 40 of 5712, got "${libFirst}"`);
  check(await libRows() === 40, `library should render 40 rows, got ${await libRows()}`);
  const headSub = (await page.locator('.library-sub').textContent()) || '';
  check(/5,712 in the library · 157 with a form guide/.test(headSub), `library header should state 5,712 and 157, got "${headSub}"`);

  await page.click('[data-action="ex-lib-more"]');
  await page.waitForTimeout(120);
  check(/80 of 5712 exercises/.test((await libCount.textContent()) || ''), 'Show more should add a page');
  check(await libRows() === 80, `Show more should render 80 rows, got ${await libRows()}`);

  await page.selectOption('#exLibMuscle', 'legs');
  await page.waitForTimeout(200);
  const legsText = (await libCount.textContent()) || '';
  check(!/^80 of/.test(legsText), `a filter must reset the page, got "${legsText}"`);
  check(await libRows() <= 40 && await libRows() > 0, 'a muscle filter should show a page of legs work');

  await page.fill('#exLibSearch', 'benchh');
  await page.waitForTimeout(220);
  const typoText = (await libCount.textContent()) || '';
  check(/^0 exercise/.test(typoText), `a typo should report zero, got "${typoText}"`);
  const nearMiss = page.locator('#exLibList .el-cat-label');
  check(await nearMiss.count() > 0, 'a typo must offer near misses');

  await page.click('[data-action="back-to-train-landing"]');
  await page.waitForTimeout(200);
  check(await page.locator('#trainLanding').isVisible(), 'Back must return to the Train landing');

  // 320px: the library must not create horizontal page scroll.
  await page.setViewportSize({ width: 320, height: 720 });
  await page.click('[data-action="open-exercise-library"]');
  await page.waitForTimeout(200);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 1, `the library modal overflows horizontally by ${overflow}px at 320`);

  if (errors.length) failures.push(`page errors: ${errors.slice(0, 2).join(' | ')}`);
} finally {
  await context.close();
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error('library check FAILED:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('library check OK — count honesty, paging, filter reset, 320px');
