// Adaptive Strength Coaching — rendered evidence captures (synthetic athlete).
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';
import { enterCockpit } from './cockpit-entry.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs/screenshots/adaptive-strength-coaching');
const runtime = await resolveChromium();
if (!runtime) throw new Error('Chromium unavailable');
const { chromium, executablePath } = runtime;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    if ((req.url || '').split('?')[0] === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const rel = (req.url || '/') === '/' ? 'index.html' : decodeURIComponent((req.url || '').split('?')[0]).replace(/^\//, '');
    const body = await readFile(path.join(ROOT, rel));
    res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://127.0.0.1:${server.address().port}`;
const STORAGE_KEY = 'hybrid_engine_v2_state';
const CLOCK = Date.parse('2026-11-30T09:00:00+11:00');
const program = {
  id: 'asc_demo', name: 'Adaptive Strength', totalWeeks: 4, progressionStyle: 'autoregulated',
  dossier: { creator: 'You', focus: 'Strength + accessories', philosophy: '' },
  days: {
    mon: { title: 'Upper Body', desc: '', runs: 'Rest', lifts: ['Dumbbell Bench Press', 'Reverse Crunch'] },
    tue: { title: 'Rest', desc: '', runs: 'Rest', lifts: [] },
    wed: { title: 'Lower Body', desc: '', runs: 'Rest', lifts: ['Back Squat'] },
    thu: { title: 'Rest', desc: '', runs: 'Rest', lifts: [] },
    fri: { title: 'Upper Body', desc: '', runs: 'Rest', lifts: ['Dumbbell Bench Press'] },
    sat: { title: 'Rest', desc: '', runs: 'Rest', lifts: [] },
    sun: { title: 'Rest', desc: '', runs: 'Rest', lifts: [] },
  },
  prescriptions: {
    mon: {
      'Dumbbell Bench Press': { sets: 3, reps: '8', targetRirMin: 1, targetRirMax: 2 },
      'Reverse Crunch': { sets: 3, reps: '12' },
    },
  },
  weeklyVolModifiers: {
    '1': { sets: 3, reps: '8', intensityLabel: 'Working Sets' },
    '2': { sets: 3, reps: '8', intensityLabel: 'Working Sets' },
    '3': { sets: 3, reps: '8', intensityLabel: 'Working Sets' },
    '4': { sets: 2, reps: '8', intensityLabel: 'Deload week' },
  },
};
const set = (w, r, extra = {}) => ({ w: String(w), r: String(r), c: true, tr: String(r), ...extra });
function fixture(theme) {
  return {
    schemaVersion: 20, currentWeek: '2', activeProgramId: 'asc_demo', activeActivationId: 'act_asc',
    weekStartedAt: new Date(CLOCK).toISOString(),
    activations: [{ id: 'act_asc', programId: 'asc_demo', startWeek: 1, status: 'active', startedAt: '2026-11-23T09:00:00+11:00' }],
    settings: {
      sex: 'male', name: 'Alex', theme, onboardingComplete: true, weightUnit: 'kg', distanceUnit: 'km',
      weekStartDay: 'mon', fitnessGoal: 'strength', fitnessLevel: 'intermediate', equipmentTier: 'gym',
      progressionGoal: 'strength', progressionStrategy: 'double', progressionIncrement: 2.5,
      equipmentProfiles: [{ id: 'eqp_default', name: 'Gym', equipment: { dumbbells: true, barbell: true }, dumbbells: { kg: [10, 12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30], lb: [] }, plateSetup: {} }],
      activeEquipmentProfileId: 'eqp_default',
    },
    customPrograms: [program],
    weeks: {
      '1': {
        activationId: 'act_asc', programId: 'asc_demo', dates: { mon: '2026-11-23' }, sessionStatus: { mon: 'finished' },
        lifts: {
          mon: {
            'Dumbbell Bench Press': [set(20, 8, { rir: 2, rpe: 8 }), set(20, 8, { rir: 2, rpe: 8 }), set(20, 8, { rir: 2, rpe: 8 })],
            'Reverse Crunch': [
              { w: '', r: '12', c: true, tr: '12', loadMode: 'bodyweight', bw: true },
              { w: '', r: '12', c: true, tr: '12', loadMode: 'bodyweight', bw: true },
              { w: '', r: '12', c: true, tr: '12', loadMode: 'bodyweight', bw: true },
            ],
          },
        },
        liftOrder: { mon: ['Dumbbell Bench Press', 'Reverse Crunch'] }, liftMeta: { mon: {} }, runs: {}, runSessions: {}, gymStats: {}, notes: {}, gymRpe: {},
      },
      '2': {
        activationId: 'act_asc', programId: 'asc_demo', dates: { mon: '2026-11-30' }, sessionStatus: {},
        lifts: {
          mon: {
            'Dumbbell Bench Press': [{ w: '', r: '', c: false }, { w: '', r: '', c: false }, { w: '', r: '', c: false }],
            'Reverse Crunch': [{ w: '', r: '', c: false }, { w: '', r: '', c: false }, { w: '', r: '', c: false }],
          },
        },
        liftOrder: { mon: ['Dumbbell Bench Press', 'Reverse Crunch'] }, liftMeta: { mon: {} }, runs: {}, runSessions: {}, gymStats: {}, notes: {}, gymRpe: {},
      },
    },
    bodyWeightLog: [], bodyMeasurements: [], wellnessLog: [], routines: [], weekSchedule: {},
    programLibrary: { bookmarks: [], completions: [], recentlyViewed: [], personalRatings: {}, activeFilters: {} },
    hybridScore: { history: [], xp: 0 }, loadMetrics: { atl: 0, ctl: 0 },
    healthConnect: { connected: false, hrv: [], restingHR: [], sleep: [], steps: [], vo2max: [] },
  };
}

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
await mkdir(OUT, { recursive: true });
async function open({ width, height = 1000, theme, scale = 1 }) {
  const context = await createBrowserContext(browser, {
    viewport: { width, height }, timezoneId: 'Australia/Sydney', colorScheme: theme,
  });
  await context.addInitScript(([key, value]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, value); },
    [STORAGE_KEY, JSON.stringify(fixture(theme))]);
  await context.addInitScript(pinClock, CLOCK);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 }).catch(() => {});
  await enterCockpit(page, { day: 'mon' });
  const start = page.locator('#startWorkoutBtn');
  if (await start.isVisible().catch(() => false)) await start.click();
  await page.waitForSelector('#cockpitActiveHead:not([hidden])', { timeout: 8000 }).catch(() => {});
  if (scale !== 1) await page.addStyleTag({ content: `html { font-size: ${scale * 100}% !important; }` });
  await page.waitForTimeout(400);
  return { context, page, errors };
}
try {
  for (const cfg of [
    { width: 390, height: 1000, theme: 'light', scale: 1, file: 'logger-suggestion-390-light.png' },
    { width: 390, height: 1100, theme: 'dark', scale: 2, file: 'logger-suggestion-390-dark-200.png' },
  ]) {
    const { context, page, errors } = await open(cfg);
    const data = await page.evaluate(() => {
      const card = document.querySelector('.cockpit-exercise[data-liftname="Dumbbell Bench Press"]');
      const focus = card?.querySelector('.cockpit-focus');
      return {
        kicker: focus?.querySelector('.cockpit-focus__kicker')?.textContent?.trim() || '',
        value: focus?.querySelector('.cockpit-focus__value')?.textContent?.trim() || '',
        why: focus?.querySelector('.cockpit-focus__why')?.textContent?.trim() || '',
        card: !!card, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      };
    });
    console.log(cfg.file, JSON.stringify(data), errors.length ? errors : '');
    await page.screenshot({ path: path.join(OUT, cfg.file) });
    await context.close();
  }
  // Programme builder: target sheet showing optional RIR range + programme style.
  {
    const { context, page } = await open({ width: 390, height: 1000, theme: 'light' });
    await page.click('.nav-item[data-target="program"]');
    await page.waitForTimeout(250);
    await page.evaluate(async () => (await import('./js/program_builder.js')).openBuilder('asc_demo'));
    await page.waitForSelector('#builderViewContainer [data-action="b-select-day"][data-day="mon"]', { timeout: 8000 });
    await page.click('#builderViewContainer [data-action="b-select-day"][data-day="mon"]');
    await page.waitForTimeout(250);
    await page.click('#builderViewContainer .program-editor__target');
    await page.waitForSelector('#builderTargetSheet.active');
    await page.waitForTimeout(300);
    const target = await page.evaluate(() => ({
      min: document.getElementById('bTargetRirMin')?.value,
      max: document.getElementById('bTargetRirMax')?.value,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    }));
    console.log('target-sheet', JSON.stringify(target));
    await page.screenshot({ path: path.join(OUT, 'builder-target-sheet-390-light.png') });
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
console.log('adaptive coaching captures written to', OUT);
