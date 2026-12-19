// =============================================================================
// V7 HOME AND TRAIN BROWSER CONTRACT
//
// One real-Chromium check for the seven approved V7 acceptance contracts:
//   V7-1 action and identity (Start / Resume / Review / run / rest / no plan)
//   V7-2 ordered prescription, Preview density, disclosure and shape targets
//   V7-3 shared week panel, selection, markers, Move/Undo, focus and Back
//   V7-4 recovery, wellness, module gates, safety, rest and backup eligibility
//   V7-5 responsive split, 320/390/412, 200% text, targets, focus and motion
//   V7-7 Home preview preference persistence, reset, offline and failure
//
// V7-6 is the existing regression suite (home-today, train-landing,
// core-ergonomics, navigation-origins, modal-accessibility, safe-area,
// weight-unit) plus npm run verify.
// =============================================================================
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = process.argv.includes('--required');
const runtime = await resolveChromium();
if (!runtime) process.exit(required ? 1 : 0);
const { chromium, executablePath } = runtime;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    if ((req.url || '').split('?')[0] === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const rel = (req.url || '/') === '/' ? 'index.html' : decodeURIComponent((req.url || '').split('?')[0]).replace(/^\//, '');
    const file = path.resolve(ROOT, rel);
    if (!file.startsWith(`${ROOT}${path.sep}`) && file !== path.join(ROOT, 'index.html')) throw new Error('unsafe');
    res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://127.0.0.1:${server.address().port}`;
const STORAGE_KEY = 'hybrid_engine_v2_state';
const TZ = 'Australia/Sydney';
const TODAY = '2026-08-03'; // Monday
const CLOCK = Date.parse(`${TODAY}T09:00:00+10:00`);
const THU = '2026-08-06';
const CLOCK_THU = Date.parse(`${THU}T09:00:00+10:00`);
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const PROGRAM_ID = 'v7_base_strength';
const ACTIVATION = 'act_v7';
const PRIOR_DATE = '2026-07-27';

const browser = await chromium.launch({ headless: true, executablePath });
const failures = [];
const ok = (condition, label) => {
  if (condition) console.log(`  ok · ${label}`);
  else { failures.push(label); console.error(`FAIL: ${label}`); }
};

const BASE_EXERCISES = Object.freeze([
  { name: 'Barbell Bench Press', sets: 4, reps: '5–8', weight: 60 },
  { name: 'Barbell Row', sets: 3, reps: '8' },
  { name: 'Overhead Press', sets: 3, reps: '5', weight: 37.5 },
  { name: 'Incline Dumbbell Press', sets: 2, reps: '10–12' },
  { name: 'Cable Face Pull', sets: 2, reps: '12–15' },
]);

function buildProgram(exercises = BASE_EXERCISES, overrides = {}) {
  const program = {
    id: PROGRAM_ID,
    name: overrides.name || 'Base Strength',
    totalWeeks: 8,
    days: {
      mon: { title: overrides.monTitle || 'Upper strength', lifts: exercises.map((e) => e.name), runs: overrides.monRuns || 'Rest', desc: '' },
      tue: { title: 'Lower strength', lifts: ['Back Squat', 'Romanian Deadlift'], runs: 'Rest', desc: '' },
      wed: { title: 'Rest day', lifts: [], runs: 'Rest', desc: '' },
      thu: { title: 'Full body', lifts: ['Back Squat', 'Overhead Press'], runs: 'Rest', desc: '' },
      fri: { title: 'Rest day', lifts: [], runs: 'Rest', desc: '' },
      sat: { title: 'Easy run', lifts: [], runs: 'Easy 5 km', desc: '' },
      sun: { title: 'Rest day', lifts: [], runs: 'Rest', desc: '' },
    },
    weeklyVolModifiers: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [
      String(i + 1), { sets: 3, reps: 5, intensityLabel: i < 2 ? 'Build' : 'Peak' },
    ])),
    prescriptions: {
      mon: Object.fromEntries(exercises.map((e) => [e.name, {
        sets: e.sets, reps: e.reps, ...(e.weight != null ? { weight: e.weight } : {}),
      }])),
      tue: {
        'Back Squat': { sets: 4, reps: '5', weight: 100 },
        'Romanian Deadlift': { sets: 3, reps: '8', weight: 80 },
      },
      thu: {
        'Back Squat': { sets: 3, reps: '5', weight: 100 },
        'Overhead Press': { sets: 3, reps: '5', weight: 40 },
      },
    },
  };
  if (overrides.days) {
    for (const [day, value] of Object.entries(overrides.days)) program.days[day] = value;
  }
  return program;
}

function buildWeek(program, overrides = {}) {
  return {
    activationId: ACTIVATION,
    programId: program.id,
    dates: {}, sessionStatus: {}, sessionSummary: {},
    lifts: {}, liftOrder: {}, liftMeta: {}, runs: {}, runSessions: {},
    notes: {}, gymRpe: {}, bodyWeight: {}, gymStats: {},
    ...overrides,
  };
}

function seedState({
  theme = 'dark', weightUnit = 'kg', distanceUnit = 'km', program = buildProgram(),
  week = buildWeek(program), extraWeeks = {}, settings = {}, bodyWeightLog = [], wellnessLog = [],
  healthConnect = null, includePrior = true, activeProgramId = program?.id ?? null,
  programme = true, weekSchedule = {}, modules = {},
} = {}) {
  const weeks = { '1': week, ...extraWeeks };
  if (includePrior) {
    weeks['arch:prior'] = {
      activationId: ACTIVATION, programId: program.id,
      dates: { mon: PRIOR_DATE },
      lifts: { mon: {
        'Barbell Bench Press': [{ w: '57.5', r: '8', c: true, tr: 8 }, { w: '57.5', r: '8', c: true, tr: 8 }],
        'Barbell Row': [{ w: '52.5', r: '8', c: true, tr: 8 }, { w: '52.5', r: '8', c: true, tr: 8 }],
      } },
      runs: {}, runSessions: {}, sessionStatus: { mon: 'finished' }, sessionSummary: {}, gymStats: {},
    };
  }
  return {
    schemaVersion: 18,
    currentWeek: '1',
    activeProgramId: programme ? activeProgramId : '',
    activeActivationId: ACTIVATION,
    weekStartedAt: '2026-08-03',
    activations: [{ id: ACTIVATION, programId: program?.id || PROGRAM_ID, startWeek: 1, status: 'active', startedAt: new Date(CLOCK).toISOString() }],
    settings: { sex: 'male',
      name: 'Sam', theme, palette: 'midnight', weightUnit, distanceUnit, weekStartDay: 'mon',
      onboardingComplete: true, fitnessGoal: 'hybrid', fitnessLevel: 'intermediate', equipmentTier: 'gym',
      equipmentProfiles: [{ id: 'eq_main', name: 'Main gym', equipment: {}, bandWeights: { L: 10, M: 20, H: 30 }, plateSetup: null, dumbbells: { kg: [], lb: [] }, machineStacks: {} }],
      activeEquipmentProfileId: 'eq_main',
      modules: { recovery: true, running: true, fasting: true, health: true, ...modules },
      ...settings,
    },
    customPrograms: programme && program ? [program] : [],
    weeks,
    weekSchedule,
    bodyWeightLog,
    bodyMeasurements: [],
    wellnessLog,
    progressPhotos: [],
    loadMetrics: { atl: 0, ctl: 0 },
    healthConnect: healthConnect || { connected: true, hrv: [], restingHR: [], sleep: [{ date: TODAY, totalHours: 7.5 }], steps: [], vo2max: [] },
    fastingSession: { active: false, startTime: null, goal: 16, history: [] },
    programLibrary: { bookmarks: [], completions: [], recentlyViewed: [], personalRatings: {}, activeFilters: {} },
    hybridScore: { history: [], xp: 0 },
    customExercises: [], routines: [], libraryFolders: [], prGoals: {},
  };
}

function loggedSet(w, r, extra = {}) { return { w: String(w), r: String(r), c: true, ...extra }; }
function blankSet(r = '5') { return { w: '', r, c: false }; }

async function openPage(seed, {
  width = 390, height = 844, theme = 'dark', clock = CLOCK, surface = 'home',
  reduceMotion = false,
} = {}) {
  const context = await createBrowserContext(browser, {
    viewport: { width, height }, timezoneId: TZ, colorScheme: theme,
    reducedMotion: reduceMotion ? 'reduce' : 'no-preference',
  });
  await context.addInitScript(([key, value]) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, value);
  }, [STORAGE_KEY, JSON.stringify(seed)]);
  await context.addInitScript(pinClock, clock);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e?.message || e)));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/frame-ancestors.*ignored.*meta/i.test(m.text()) && !/net::ERR_/.test(m.text())) errors.push(m.text());
  });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  if (surface === 'train') {
    await page.click('.nav-item[data-target="workout"]');
    await page.waitForSelector('#trainLanding .today-card', { timeout: 60000 });
  } else {
    await page.waitForSelector('#view-home.active .today-card, #view-program.active', { timeout: 60000 });
    if (await page.locator('#view-program.active').count()) {
      await page.click('.nav-item[data-target="home"]');
    }
    await page.waitForSelector('#view-home.active .today-card', { timeout: 60000 });
  }
  await page.waitForTimeout(80);
  return { context, page, errors };
}

const storedState = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || '{}'), STORAGE_KEY);
const primaryLocator = (page, surface) => surface === 'train'
  ? page.locator('#trainLanding .tl-today__primary')
  : page.locator('#homePrimaryCta');
const cardLocator = (page, surface) => surface === 'train'
  ? page.locator('#trainLanding .today-card')
  : page.locator('#view-home .today-card');

try {
  // ═══════════════════════════════════════════════════════════════════════
  // V7-1 · Action and identity
  // ═══════════════════════════════════════════════════════════════════════
  for (const surface of ['home', 'train']) {
    const seed = seedState();
    const { context, page, errors } = await openPage(seed, { surface });
    const before = await storedState(page);
    const card = cardLocator(page, surface);
    const primary = primaryLocator(page, surface);
    ok(await card.getAttribute('data-today-state') === 'ready', `${surface}: ready state is explicit`);
    ok((await primary.textContent())?.trim() === 'Start workout', `${surface}: ready strength offers Start workout`);
    ok(await primary.getAttribute('data-action') === 'start-today-workout'
      && await primary.getAttribute('data-day') === 'mon', `${surface}: Start dispatches the exact day/session owner`);
    ok(await card.locator('.today-card__primary').count() === 1, `${surface}: exactly one filled primary action`);
    ok((await card.locator('.today-card__title').textContent())?.trim() === 'Upper strength', `${surface}: session title is the real plan day`);
    const metaText = (await card.locator('.today-card__meta').innerText()).replace(/\s+/g, ' ').trim();
    ok(/Base Strength/.test(metaText) && /Week 1 of 8 · Build/.test(metaText) && /5 exercises · 14 sets/.test(metaText),
      `${surface}: metadata names plan, week/phase and real counts (${metaText})`);
    ok(surface === 'train' ? /Main gym/.test(metaText) : !/Main gym/.test(metaText),
      `${surface}: equipment context belongs to Train only (${metaText})`);
    await primary.click();
    await page.waitForSelector('#trainCockpit:not([hidden])');
    await page.waitForTimeout(150);
    const after = await storedState(page);
    const cockpit = await page.evaluate(() => ({
      activeHead: !document.getElementById('cockpitActiveHead')?.hidden,
      startHidden: (() => { const b = document.getElementById('startWorkoutBtn'); return !!b && (b.hidden || getComputedStyle(b).display === 'none'); })(),
      day: document.querySelector('#cockpitDaySelectorBar .day-pill.active')?.getAttribute('data-day'),
      clockKey: localStorage.getItem('hybrid_workoutSessionKey'),
      clockStart: localStorage.getItem('hybrid_workoutStartTime'),
      lifts: [...document.querySelectorAll('#cockpitExercisesContainer .cockpit-exercise')].map((el) => el.getAttribute('data-liftname')),
    }));
    ok(cockpit.activeHead && cockpit.startHidden, `${surface}: one activation opens the running cockpit`);
    ok(cockpit.day === 'mon', `${surface}: cockpit opens the model-selected day`);
    ok(after.weeks['1'].sessionStatus.mon === 'in_progress' && after.weeks['1'].dates.mon === TODAY,
      `${surface}: Start persists in-progress on the real date`);
    const completed = Object.values(after.weeks['1'].lifts.mon || {}).flat().filter((set) => set?.c).length;
    ok(completed === 0, `${surface}: Start fabricates no completed set`);
    ok(cockpit.lifts.includes('Barbell Bench Press') && cockpit.lifts.includes('Barbell Row'),
      `${surface}: cockpit keeps the same planned exercises`);
    ok(!!cockpit.clockKey && !!cockpit.clockStart, `${surface}: existing session clock is bound`);
    ok(errors.length === 0, `${surface}: no browser errors on Start (${errors.join(' | ')})`);
    await context.close();
  }

  // Active Resume retains the original clock, day and logger position.
  {
    const seed = seedState();
    const { context, page } = await openPage(seed, { surface: 'home' });
    await page.locator('#homePrimaryCta').click();
    await page.waitForSelector('#trainCockpit:not([hidden])');
    await page.waitForTimeout(120);
    const first = await page.evaluate(() => ({
      start: localStorage.getItem('hybrid_workoutStartTime'),
      key: localStorage.getItem('hybrid_workoutSessionKey'),
    }));
    await page.locator('.nav-item[data-target="home"]').click();
    await page.waitForSelector('#view-home.active .today-card');
    const home = await page.evaluate(() => ({
      label: document.getElementById('homePrimaryCta')?.textContent?.trim(),
      action: document.getElementById('homePrimaryCta')?.getAttribute('data-action'),
      day: document.getElementById('homePrimaryCta')?.getAttribute('data-day'),
      state: document.querySelector('#view-home .today-card')?.getAttribute('data-today-state'),
      meta: document.querySelector('#view-home .today-card__meta')?.textContent?.trim() || '',
    }));
    ok(home.label === 'Resume workout' && home.action === 'select-program-workout' && home.day === 'mon',
      `active Home offers one Resume for the exact session (${home.label}/${home.action})`);
    ok(home.state === 'in_progress' && /planned set|sets logged/.test(home.meta),
      `active Home uses the working-set progress label (${home.meta})`);
    await page.locator('#homePrimaryCta').click();
    await page.waitForSelector('#trainCockpit:not([hidden])');
    await page.waitForTimeout(100);
    const resumed = await page.evaluate(() => ({
      start: localStorage.getItem('hybrid_workoutStartTime'),
      key: localStorage.getItem('hybrid_workoutSessionKey'),
      active: !document.getElementById('cockpitActiveHead')?.hidden,
    }));
    ok(resumed.start === first.start && resumed.key === first.key && resumed.active,
      'Resume retains the original clock and session key');

    await page.locator('.nav-item[data-target="workout"]').click();
    await page.waitForSelector('#trainLanding .today-card');
    const train = await page.evaluate(() => ({
      label: document.querySelector('#trainLanding .tl-today__primary')?.textContent?.trim(),
      action: document.querySelector('#trainLanding .tl-today__primary')?.getAttribute('data-action'),
      state: document.querySelector('#trainLanding .today-card')?.getAttribute('data-today-state'),
    }));
    ok(train.label === 'Resume workout' && train.action === 'select-program-workout' && train.state === 'in_progress',
      'active Train shares the same Resume action and session');
    await context.close();
  }

  // Unfinished earlier programme session keeps its actual title/date/progress.
  {
    const program = buildProgram();
    const week = buildWeek(program, {
      dates: { tue: '2026-07-28' },
      sessionStatus: { tue: 'in_progress' },
      lifts: { tue: { 'Back Squat': [loggedSet(100, 5), blankSet('5')] } },
    });
    const seed = seedState({ program, week });
    for (const surface of ['home', 'train']) {
      const { context, page } = await openPage(seed, { surface });
      const card = cardLocator(page, surface);
      const primary = primaryLocator(page, surface);
      const info = await card.evaluate((el) => ({
        state: el.getAttribute('data-today-state'),
        eyebrow: el.querySelector('.today-card__eyebrow')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        title: el.querySelector('.today-card__title')?.textContent?.trim() || '',
        meta: el.querySelector('.today-card__meta')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        preview: el.querySelectorAll('.today-card__preview-row').length,
      }));
      ok(info.state === 'unresolved' && info.eyebrow === 'Unfinished Tuesday' && info.title === 'Lower strength',
        `${surface}: unfinished earlier session shows actual day title and date (${info.eyebrow})`);
      ok(/Started 28 July/.test(info.meta) && /1 of 7 planned sets/.test(info.meta),
        `${surface}: unfinished earlier session names its working-set progress (${info.meta})`);
      ok(info.preview === 0, `${surface}: never shows today's prescription under an earlier session`);
      ok((await primary.textContent())?.trim() === 'Resume workout'
        && await primary.getAttribute('data-action') === 'select-program-workout'
        && await primary.getAttribute('data-day') === 'tue', `${surface}: Resume targets the earlier programme day`);
      const before = await storedState(page);
      const beforeDone = Object.values(before.weeks['1'].lifts.tue || {}).flat().filter((set) => set?.c).length;
      await primary.click();
      await page.waitForSelector('#trainCockpit:not([hidden])');
      const after = await storedState(page);
      const afterDone = Object.values(after.weeks['1'].lifts.tue || {}).flat().filter((set) => set?.c).length;
      ok(after.weeks['1'].dates.tue === '2026-07-28' && after.weeks['1'].sessionStatus.tue === 'in_progress'
        && beforeDone === afterDone && afterDone === 1, `${surface}: resume keeps the earlier session date, status and completed work`);
      ok(await page.locator('#cockpitDaySelectorBar .day-pill.active').getAttribute('data-day') === 'tue',
        `${surface}: resume opens the original programme day`);
      await context.close();
    }
  }

  // Active one-off/routine resume keeps its own durable session.
  {
    const program = buildProgram();
    const week = buildWeek(program);
    const sessionKey = 'session:str_routine_1';
    const seed = seedState({
      program, week,
    });
    seed.activeStrengthSessionKey = sessionKey;
    seed.weeks[sessionKey] = {
      sessionId: 'str_routine_1', sessionKind: 'empty', sourceRoutineId: 'rtn_upper',
      sessionTitle: 'Upper accessories', sessionDay: 'mon',
      dates: { mon: TODAY },
      lifts: { mon: { 'EZ-Bar Curl': [loggedSet(20, 10), blankSet('10')] } },
      sessionStatus: {}, runSessions: {}, gymStats: {},
    };
    for (const surface of ['home', 'train']) {
      const { context, page } = await openPage(seed, { surface });
      const primary = primaryLocator(page, surface);
      ok((await cardLocator(page, surface).locator('.today-card__title').textContent())?.trim() === 'Upper accessories',
        `${surface}: an active routine shows its real title`);
      ok((await primary.textContent())?.trim() === 'Resume workout'
        && await primary.getAttribute('data-action') === 'start-today-workout', `${surface}: routine resumes without clearing its session`);
      const before = await storedState(page);
      await primary.click();
      await page.waitForSelector('#trainCockpit:not([hidden])');
      const after = await storedState(page);
      ok(after.activeStrengthSessionKey === sessionKey && after.weeks[sessionKey]?.lifts.mon['EZ-Bar Curl'][0].c === true,
        `${surface}: routine Resume preserves its record and progress`);
      await context.close();
    }
  }

  // Completed strength + separate run: exact identity, figures exclude run, both reachable.
  {
    const program = buildProgram();
    const week = buildWeek(program, {
      dates: { mon: TODAY },
      sessionStatus: { mon: 'finished' },
      lifts: { mon: {
        'Barbell Bench Press': [loggedSet(60, 5), loggedSet(60, 5)],
        'Barbell Row': [loggedSet(50, 8)],
      } },
      sessionSummary: { mon: { finishedAt: new Date(CLOCK).toISOString() } },
      gymStats: { mon: { time: '42:00' } },
      runSessions: { mon: [{ sessionId: 'run_sep_1', type: 'run', name: 'Easy run', dist: '5', time: '25:00', localDate: TODAY, source: 'manual' }] },
    });
    const seed = seedState({ program, week });
    const { context, page } = await openPage(seed, { surface: 'home' });
    const card = cardLocator(page, 'home');
    const info = await card.evaluate((el) => ({
      state: el.getAttribute('data-today-state'),
      title: el.querySelector('.today-card__title')?.textContent?.trim() || '',
      meta: el.querySelector('.today-card__meta')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      summary: el.querySelector('.session-summary')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      description: el.querySelector('.today-card__status-copy')?.textContent?.trim() || '',
      primary: document.getElementById('homePrimaryCta')?.textContent?.trim() || '',
      record: el.querySelector('.today-card__record-line button')?.textContent?.replace(/\s+/g, ' ').trim() || '',
    }));
    ok(info.state === 'completed' && info.title === 'Upper strength', `completed strength keeps its own title (${info.title})`);
    ok(!/5 km|Distance/.test(info.summary) && /1,000 kg/.test(info.summary),
      `strength figures exclude the separate run (${info.summary.slice(0, 80)})`);
    ok(/Easy run logged separately\./.test(info.description), `completed strength names the separate run (${info.description})`);
    ok(info.primary === 'Review workout', 'Review workout stays faithful to the saved summary destination');
    ok(/View the separate run/.test(info.record), 'a separate-run link is offered');
    // Review opens the saved summary.
    await page.locator('#homePrimaryCta').click();
    await page.waitForFunction(() => {
      const modal = document.getElementById('todaySummaryModal');
      return modal && getComputedStyle(modal).display !== 'none';
    });
    ok(await page.locator('#todaySummaryModal').isVisible(), 'Review workout opens the completed day summary');
    await page.locator('#todaySummaryModal [data-action="close-today-summary"]').click().catch(() => {});
    await page.waitForTimeout(150);
    // View the separate run opens the exact run record.
    await page.locator('#view-home .today-card__record-line button').click();
    await page.waitForSelector('#activitiesScreen', { state: 'visible' });
    const runView = await page.evaluate(() => ({
      view: document.getElementById('activitiesScreen')?.getAttribute('data-view') || '',
      title: document.querySelector('#activitiesScreen .recap-title, #activitiesScreen .activity-detail-shell h2, #activitiesScreen .activity-detail-shell h3')?.textContent?.trim() || '',
      text: document.getElementById('activitiesScreen')?.textContent?.replace(/\s+/g, ' ') || '',
    }));
    ok(runView.view === 'detail' || /Easy run/.test(runView.text), 'View the separate run reaches the exact run activity');
    await context.close();

    // Two same-date runs route to a distinct same-date list.
    const twoRuns = {
      ...seed,
      weeks: {
        ...seed.weeks,
        '1': {
          ...week,
          runSessions: { mon: [
            { sessionId: 'run_sep_1', type: 'run', name: 'Easy run', dist: '5', time: '25:00', localDate: TODAY, source: 'manual' },
            { sessionId: 'run_sep_2', type: 'run', name: 'Evening run', dist: '3', time: '17:00', localDate: TODAY, source: 'manual' },
          ] },
        },
      },
    };
    const two = await openPage(twoRuns, { surface: 'home' });
    ok(/logged separately/.test(await cardLocator(two.page, 'home').locator('.today-card__status-copy').textContent()), 'multiple same-day runs stay separate from the strength card');
    await cardLocator(two.page, 'home').locator('.today-card__record-line button').click();
    await two.page.waitForSelector('#activitiesScreen', { state: 'visible' });
    const rowCount = await two.page.locator('#activitiesScreen .activity-history-row').count();
    const rowText = (await two.page.locator('#activitiesScreen .activity-history-row').allInnerTexts()).join(' | ');
    ok(rowCount >= 3 && /Easy run/.test(rowText) && /Evening run/.test(rowText),
      `same-date list keeps strength and both runs distinct and reachable (${rowCount} rows)`);
    await two.page.locator('#activitiesBack').click();
    await two.page.locator('#homeWeekDays [aria-current="date"]').click();
    const recap = two.page.locator('#homeWeekDetail .day-recap');
    ok(await recap.getByText('3 activities', { exact: true }).isVisible()
      && await recap.locator('.session-map').isVisible(), 'Today shows the full mixed-date recap and strength map');
    const source = recap.getByRole('button', { name: 'Open all activities' });
    await source.click();
    const datedRows = two.page.locator('#activitiesScreen .activity-history-row');
    const ids = await datedRows.evaluateAll(rows => rows.map(row => row.getAttribute('data-activity-id')));
    ok(ids.length === 3 && new Set(ids).size === 3
      && ids.some(id => id.endsWith(':run_sep_1')) && ids.some(id => id.endsWith(':run_sep_2')),
      `the dated recap opens exactly the three saved activity identities (${ids})`);
    for (const name of ['Easy run', 'Evening run']) {
      await datedRows.filter({ hasText: name }).click();
      await two.page.waitForSelector('#activitiesScreen[data-view="detail"]');
      ok(await two.page.locator('#activitiesScreen h2, #activitiesScreen h3').filter({ hasText: name }).count() > 0,
        `the dated list opens the exact ${name} detail`);
      await two.page.locator('#activitiesBack').click();
    }
    await two.page.locator('#activitiesBack').click();
    ok(await source.evaluate(el => el === document.activeElement)
      && await two.page.locator('#homeWeekDays [data-home-date="' + TODAY + '"]').getAttribute('aria-pressed') === 'true',
      'History Back restores the selected date and recap control');
    await two.page.locator('.nav-item[data-target="workout"]').click();
    await two.page.locator('#trainWeekDays [aria-current="date"]').click();
    const recapIds = await two.page.locator('.day-recap[aria-labelledby]').evaluateAll(nodes => nodes.map(node => {
      const id = node.getAttribute('aria-labelledby');
      return { id, unique: document.querySelectorAll('#' + id).length === 1, local: node.contains(document.getElementById(id)) };
    }));
    ok(recapIds.length === 2 && recapIds.every(ref => ref.unique && ref.local),
      `Home and Train recap labels resolve to distinct local titles (${JSON.stringify(recapIds)})`);
    await two.context.close();
  }

  // Imported strength + same-date archived run: Review activity opens the day list.
  {
    const program = buildProgram();
    const seed = seedState({
      program,
      week: buildWeek(program),
      includePrior: false,
      extraWeeks: {
        'arch:import:strength': {
          activationId: 'imported', programId: 'imported', sessionId: 'og_strength',
          sessionTitle: 'Imported Push',
          dates: { mon: TODAY },
          lifts: { mon: { 'Barbell Bench Press': [loggedSet(80, 5), loggedSet(80, 5)] } },
          gymStats: { mon: { time: '40:00' } },
          sessionStatus: { mon: 'finished' }, runSessions: {}, runs: {},
        },
        'arch:import:run': {
          activationId: 'imported', programId: 'imported', sessionId: 'og_run',
          sessionTitle: 'Imported Run',
          dates: { mon: TODAY },
          lifts: { mon: {} },
          runSessions: { mon: [{ sessionId: 'imp_run_1', type: 'run', name: 'Imported Run', dist: '6', time: '30:00', localDate: TODAY, source: 'fit' }] },
          sessionStatus: {}, runs: {},
        },
      },
    });
    const { context, page } = await openPage(seed, { surface: 'home' });
    const card = cardLocator(page, 'home');
    const info = await card.evaluate((el) => ({
      state: el.getAttribute('data-today-state'),
      title: el.querySelector('.today-card__title')?.textContent?.trim() || '',
      primary: document.getElementById('homePrimaryCta')?.textContent?.trim() || '',
      action: document.getElementById('homePrimaryCta')?.getAttribute('data-action'),
      summary: el.querySelector('.session-summary')?.textContent?.replace(/\s+/g, ' ').trim() || '',
    }));
    ok(info.state === 'completed' && info.title === 'Imported Push', `imported strength keeps its own title (${info.title})`);
    ok(info.primary === 'Review activity' && info.action === 'home-open-day-activity', 'imported work reviews via the exact activity day');
    ok(!/6 km|Distance/.test(info.summary), 'imported strength figures exclude the separate run');
    await page.locator('#homePrimaryCta').click();
    await page.waitForSelector('#activitiesScreen', { state: 'visible' });
    const rows = await page.locator('#activitiesScreen .activity-history-row').count();
    const text = (await page.locator('#activitiesScreen').innerText()).replace(/\s+/g, ' ');
    ok(rows === 2 && /Imported Push/.test(text) && /Imported Run/.test(text),
      `imported same-date list keeps both activities distinct (${rows} rows)`);
    await context.close();
  }

  // Run-only: opens the run panel without starting a strength clock or GPS.
  {
    const program = buildProgram(BASE_EXERCISES, {
      days: { mon: { title: 'Easy run', lifts: [], runs: 'Easy 5 km', desc: '' } },
    });
    const seed = seedState({ program });
    for (const surface of ['home', 'train']) {
      const { context, page } = await openPage(seed, { surface });
      const primary = primaryLocator(page, surface);
      ok((await cardLocator(page, surface).locator('.today-card__title').textContent())?.trim() === 'Easy run',
        `${surface}: run-only day keeps its planned run title`);
      ok((await primary.textContent())?.trim() === 'Open run session'
        && await primary.getAttribute('data-action') === 'select-program-workout',
        `${surface}: run-only offers the existing run panel action`);
      await primary.click();
      await page.waitForSelector('#trainCockpit:not([hidden])');
      const flags = await page.evaluate(() => ({
        tail: localStorage.getItem('hybrid_workoutStartTime'),
        key: localStorage.getItem('hybrid_workoutSessionKey'),
        activeHead: document.getElementById('cockpitActiveHead')?.hidden === false,
      }));
      ok(!flags.tail && !flags.key && !flags.activeHead, `${surface}: opening a run never starts strength tracking or GPS`);
      await context.close();
    }
  }

  // Rest day: next planned once, no invented work, quiet Choose another workout.
  {
    const program = buildProgram();
    const week = buildWeek(program, {});
    program.days.mon = { title: 'Rest day', lifts: [], runs: 'Rest', desc: '' };
    delete program.prescriptions.mon;
    const seed = seedState({ program, week });
    for (const surface of ['home', 'train']) {
      const { context, page } = await openPage(seed, { surface });
      const card = cardLocator(page, surface);
      const primary = primaryLocator(page, surface);
      const info = await card.evaluate((el) => ({
        state: el.getAttribute('data-today-state'),
        title: el.querySelector('.today-card__title')?.textContent?.trim() || '',
        eyebrow: el.querySelector('.today-card__eyebrow')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        meta: el.querySelector('.today-card__meta')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        preview: el.querySelectorAll('.today-card__preview-row').length,
        secondary: el.querySelector('.today-card__secondary')?.textContent?.trim()
          || document.querySelector('#trainLanding .tl-today__secondary')?.textContent?.trim() || '',
      }));
      ok(info.state === 'rest' && info.title === 'Rest day' && /planned recovery/.test(info.eyebrow),
        `${surface}: rest day is honest about recovery`);
      ok(/Next up · Tue 4 Aug · Lower strength/.test(info.meta), `${surface}: rest names the real next planned session once (${info.meta})`);
      ok(info.preview === 0, `${surface}: rest invents no exercise prescription`);
      ok((await primary.textContent())?.trim() === 'Log wellness check-in'
        && await primary.getAttribute('data-action') === 'open-wellness-checkin', `${surface}: rest primary offers the existing check-in`);
      ok(/Choose another workout/.test(info.secondary), `${surface}: quiet Choose another workout remains`);
      if (surface === 'home') {
        const nextVisible = await page.locator('#homeWeekNext').isVisible();
        const recoveryCheckinVisible = await page.locator('#homeRecovery #qaCheckin').isVisible();
        ok(!nextVisible, 'rest suppresses the duplicate next-date line in the week panel');
        ok(!recoveryCheckinVisible, 'rest avoids repeating Check-in in the first screen');
      } else {
        ok(await page.locator('#trainLanding #trainWeekNext').isHidden(), 'Train rest suppresses the duplicate next-date line');
      }
      await context.close();
    }

    // Recovery module off → Choose a workout (not a gated check-in).
    const off = seedState({ program, week, modules: { recovery: false } });
    const { context, page } = await openPage(off, { surface: 'home' });
    ok((await page.locator('#homePrimaryCta').textContent())?.trim() === 'Choose a workout'
      && await page.locator('#homePrimaryCta').getAttribute('data-action') === 'open-program-workout-picker',
      'rest without Recovery offers Choose a workout');
    ok(!(await page.locator('#homeRecovery #qaCheckin').isVisible()), 'disabled Recovery hides the check-in entry point');
    await page.locator('#homePrimaryCta').click();
    await page.waitForSelector('#programWorkoutPicker.active');
    ok(await page.locator('#programWorkoutPicker [data-action="start-empty-workout"]').isVisible(),
      'Choose a workout opens the existing picker routes');
    await context.close();
  }

  // Rest day without readiness data: keep Check-in primary without an empty group heading.
  {
    const program = buildProgram();
    const week = buildWeek(program, {});
    program.days.mon = { title: 'Rest day', lifts: [], runs: 'Rest', desc: '' };
    delete program.prescriptions.mon;
    const seed = seedState({
      program, week, includePrior: false, wellnessLog: [],
      healthConnect: { connected: false, hrv: [], restingHR: [], sleep: [], steps: [], vo2max: [] },
    });
    const { context, page } = await openPage(seed, { surface: 'home' });
    const info = await page.evaluate(() => {
      const section = document.getElementById('homeRecovery');
      const check = document.getElementById('qaCheckin');
      const readiness = document.querySelector('#homeReadiness .today-card__readiness');
      return {
        primary: document.getElementById('homePrimaryCta')?.textContent?.trim() || '',
        checkVisible: !!check && !check.hidden && getComputedStyle(check).display !== 'none'
          && check.getBoundingClientRect().height > 0,
        hasReadiness: !!readiness,
        readinessText: readiness?.innerText?.replace(/\s+/g, ' ').trim() || '',
        sectionVisible: !!section && !section.hidden && getComputedStyle(section).display !== 'none'
          && section.getBoundingClientRect().height > 0,
      };
    });
    // M1.4 contract: an early/no-history profile shows the calm Building your
    // baseline row instead of an empty/absent Recovery group.
    ok(info.primary === 'Log wellness check-in' && !info.checkVisible && info.hasReadiness && info.sectionVisible
      && /Building your baseline/i.test(info.readinessText)
      && /Keep logging your workouts/i.test(info.readinessText),
      `a rest day without readiness data shows calm building-baseline copy (${JSON.stringify(info)})`);
    await context.close();
  }

  // Rest day at the end of the calendar week: no duplicate "No more planned sessions".
  {
    const sundayClock = Date.parse('2026-08-09T09:00:00+10:00');
    for (const surface of ['home', 'train']) {
      const { context, page } = await openPage(seedState(), { surface, clock: sundayClock });
      const info = await page.evaluate((which) => {
        const card = document.querySelector(which === 'train' ? '#trainLanding .today-card' : '#homeTodayCard .today-card');
        const next = document.getElementById(which === 'train' ? 'trainWeekNext' : 'homeWeekNext');
        return {
          state: card?.getAttribute('data-today-state'),
          meta: card?.querySelector('.today-card__meta')?.textContent?.replace(/\s+/g, ' ').trim() || '',
          nextVisible: !!next && !next.hidden && next.getBoundingClientRect().height > 0,
          nextText: next?.textContent?.trim() || '',
        };
      }, surface);
      ok(info.state === 'rest' && info.meta === 'No more planned sessions this week' && !info.nextVisible,
        `${surface}: rest at week end does not repeat the next-session line (${info.meta} | ${info.nextText})`);
      await context.close();
    }
  }

  // Moved-away day: rest with the real moved session next.
  {
    const program = buildProgram();
    const seed = seedState({
      program,
      week: buildWeek(program),
      weekSchedule: { '2026-08-03': { mon: '2026-08-04' } },
    });
    const { context, page } = await openPage(seed, { surface: 'home' });
    const card = cardLocator(page, 'home');
    const meta = (await card.locator('.today-card__meta').innerText()).replace(/\s+/g, ' ').trim();
    ok(await card.getAttribute('data-today-state') === 'rest'
      && /Next up · Tue 4 Aug · Upper strength/.test(meta),
      `moved-away day is rest with the moved session next (${meta})`);
    const tueCell = page.locator('#homeWeekDays .home-week-day[data-home-date="2026-08-04"]');
    ok(/Planned/.test(await tueCell.getAttribute('aria-label') || ''), 'the target date carries the moved plan');
    await tueCell.click();
    await page.waitForTimeout(100);
    const detail = (await page.locator('#homeWeekDetail').innerText()).replace(/\s+/g, ' ');
    ok(/Upper strength/.test(detail), `selecting the moved target previews the actual session (${detail.slice(0, 100)})`);
    ok(await page.locator('#homeTodayCard .today-card[data-today-state="rest"]').count() === 1,
      'selecting a moved target keeps Today stable');
    await context.close();
  }

  // First-time with a plan starts immediately as a baseline (no history claims).
  {
    const program = buildProgram();
    const seed = seedState({ program, week: buildWeek(program), includePrior: false, bodyWeightLog: [] });
    const { context, page } = await openPage(seed, { surface: 'home' });
    const card = cardLocator(page, 'home');
    const info = await card.evaluate((el) => ({
      state: el.getAttribute('data-today-state'),
      eyebrow: el.querySelector('.today-card__eyebrow')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      description: el.querySelector('.today-card__status-copy')?.textContent?.trim() || '',
      detail: [...el.querySelectorAll('.today-card__preview-detail')].map((d) => d.textContent.trim()),
      text: el.textContent.replace(/\s+/g, ' '),
      primary: document.getElementById('homePrimaryCta')?.textContent?.trim() || '',
    }));
    ok(info.state === 'ready' && info.eyebrow === 'First planned workout', 'first planned workout is explicit');
    ok(/sets your baseline/.test(info.description) && /Start workout/.test(info.primary),
      'baseline starts immediately with honest copy');
    ok(info.detail.every((line) => !/Last logged|PR/.test(line)) && !/\bPR\b|personal record/i.test(info.text),
      'first-time preview omits previous values, history claims and PR language');
    await page.locator('#homePrimaryCta').click();
    await page.waitForSelector('#trainCockpit:not([hidden])');
    ok(await page.locator('#startWorkoutBtn').isHidden(), 'first workout starts on one activation');
    await context.close();
  }

  // No active plan: the shared models keep Home Choose a plan / Train Choose a workout.
  {
    const seed = seedState({ program: null, week: buildWeek({ id: PROGRAM_ID, days: {} }), includePrior: false, programme: false, activeProgramId: 'missing_program' });
    const { context, page } = await openPage({ ...seed, activeProgramId: PROGRAM_ID, customPrograms: [buildProgram()] }, { surface: 'home' });
    const models = await page.evaluate(async (raw) => {
      const state = JSON.parse(raw);
      state.activeProgramId = '';
      const homeMod = await import('/js/home/today-card.js');
      const trainMod = await import('/js/train/train-landing.js');
      const home = homeMod.buildTodayCardModel({ state, program: null, model: null, now: new Date('2026-08-03T09:00:00+10:00'), tz: 'Australia/Sydney' });
      const homeHtml = homeMod.todayCardHTML(home);
      const train = trainMod.buildTrainLanding({ state, program: null, model: null, now: new Date('2026-08-03T09:00:00+10:00'), tz: 'Australia/Sydney' });
      const trainHtml = homeMod.todayCardHTML(train.today, { surface: 'train' });
      return {
        homePrimary: home.primary,
        homeState: home.state,
        homeHtml,
        trainPrimary: train.today.primary,
        trainState: train.today.state,
        trainHtml,
        emptyQuickAction: !!document.querySelector('#view-home [data-action="start-empty-workout"]'),
      };
    }, JSON.stringify(seed));
    ok(models.homeState === 'no_plan' && models.homePrimary.action === 'switch-tab'
      && models.homePrimary.label === 'Choose a plan' && /data-action="start-today-workout"/.test(models.homeHtml) === false,
      'Home without a plan keeps Choose a plan as its single primary action');
    ok(models.emptyQuickAction, 'Home keeps the quiet Empty workout path without a plan');
    ok(models.trainState === 'no_plan' && models.trainPrimary.action === 'open-program-workout-picker'
      && models.trainPrimary.label === 'Choose a workout'
      && /id="trainPrimaryCta"[^>]*data-action="open-program-workout-picker"/.test(models.trainHtml),
      'Train without a plan enables Choose a workout through the existing picker intent');
    await context.close();
  }

  console.log(`\nV7-1 checks: ${failures.length ? failures.length + ' failure(s) so far' : 'complete'}`);

  // ═══════════════════════════════════════════════════════════════════════
  // V7-2 · Prescription and training intelligence
  // ═══════════════════════════════════════════════════════════════════════
  for (const density of ['standard', 'compact']) {
    const seed = seedState({ settings: density === 'compact' ? { ui: { home: { hidden: [], previewDensity: 'compact' }, progress: { hidden: [], order: [] } } } : {} });
    const limit = density === 'compact' ? 2 : 3;
    const { context, page } = await openPage(seed, { surface: 'home' });
    const rows = () => page.locator('#homeTodayWorkoutList .today-card__preview-row:visible .today-card__preview-name').allTextContents();
    const initial = await rows();
    ok(initial.length === limit, `Home ${density}: starts with ${limit} prescribed rows (${initial.length})`);
    ok(JSON.stringify(initial) === JSON.stringify(BASE_EXERCISES.slice(0, limit).map((e) => e.name)),
      `Home ${density}: rows follow plan order`);
    const show = page.locator('#homeTodayWorkoutList ~ .today-card__show-all, .v7-prescription .today-card__show-all');
    ok(await show.count() === 1 && await show.getAttribute('aria-expanded') === 'false'
      && /Show all 5 exercises/.test(await show.textContent() || '')
      && await show.getAttribute('aria-controls') === 'homeTodayWorkoutList',
      `Home ${density}: one accessible full-list disclosure`);
    const benchRow = page.locator('#homeTodayWorkoutList .today-card__preview-row').first();
    const benchInfo = await benchRow.evaluate((el) => ({
      target: el.querySelector('.today-card__preview-target')?.textContent?.trim() || '',
      detail: el.querySelector('.today-card__preview-detail')?.textContent?.trim() || '',
      lastVisible: (() => {
        const last = el.querySelector('.today-card__preview-detail--last');
        return !!last && getComputedStyle(last).display !== 'none';
      })(),
    }));
    ok(benchInfo.target === '4 × 5–8', `Home ${density}: real sets and rep range come from liftTarget (${benchInfo.target})`);
    ok(benchInfo.detail === 'Plan load 60 kg', `Home ${density}: authored starting load is shown (${benchInfo.detail})`);
    ok(!benchInfo.lastVisible, `Home ${density}: collapsed card does not show prior evidence as today's target`);
    await show.focus();
    await show.click();
    const all = await rows();
    ok(all.length === 5 && JSON.stringify(all) === JSON.stringify(BASE_EXERCISES.map((e) => e.name)),
      `Home ${density}: expands the complete ordered prescription inline`);
    ok(/Show fewer exercises/.test(await show.textContent() || '') && await show.getAttribute('aria-expanded') === 'true',
      `Home ${density}: expanded disclosure switches label/state`);
    ok(await page.evaluate(() => document.activeElement?.getAttribute('data-action') === 'toggle-today-card'),
      `Home ${density}: expanding keeps focus on the disclosure`);
    const lastLine = await page.locator('#homeTodayWorkoutList .today-card__preview-row').nth(1).locator('.today-card__preview-detail--last').textContent();
    ok(/Last logged 52\.5 kg × 8 · 27 July/.test(lastLine || ''), `Home ${density}: expanded Home shows dated last-logged evidence (${lastLine})`);
    await show.click();
    ok((await rows()).length === limit, `Home ${density}: collapse returns to the density limit`);
    ok(await page.evaluate(() => document.activeElement?.getAttribute('data-action') === 'toggle-today-card'),
      `Home ${density}: collapse keeps focus on the disclosure`);
    await context.close();
  }

  // Whole-list-fits cases: 0/1/2/3 exercises and Train's fixed three preview.
  for (const [count, density, expectedRows, expectDisclosure] of [
    [1, 'standard', 1, false], [2, 'standard', 2, false], [3, 'standard', 3, false],
    [2, 'compact', 2, false], [3, 'compact', 2, true], [0, 'standard', 0, false],
  ]) {
    const exercises = BASE_EXERCISES.slice(0, count);
    const program = count === 0
      ? buildProgram(BASE_EXERCISES, { days: { mon: { title: 'Rest day', lifts: [], runs: 'Rest', desc: '' } } })
      : buildProgram(exercises);
    if (count === 0) delete program.prescriptions.mon;
    const seed = seedState({
      program, week: buildWeek(program),
      settings: density === 'compact' ? { ui: { home: { hidden: [], previewDensity: 'compact' }, progress: { hidden: [], order: [] } } } : {},
    });
    const { context, page } = await openPage(seed, { surface: 'home' });
    const visible = await page.locator('#view-home .today-card__preview-row:visible').count();
    const disclosures = await page.locator('#view-home .today-card__show-all').count();
    ok(visible === expectedRows && disclosures === (expectDisclosure ? 1 : 0),
      `count ${count} / ${density}: shows ${expectedRows} rows and ${expectDisclosure ? 1 : 0} disclosure (got ${visible}/${disclosures})`);
    await context.close();
  }

  // Train keeps the standard three-exercise preview even when Home is Compact.
  {
    const seed = seedState({ settings: { sex: 'male', ui: { home: { hidden: [], previewDensity: 'compact' }, progress: { hidden: [], order: [] } } } });
    const { context, page } = await openPage(seed, { surface: 'train' });
    const visible = await page.locator('#trainLanding .today-card__preview-row:visible .today-card__preview-name').allTextContents();
    ok(visible.length === 3, `Train keeps its three-exercise preview while Home is Compact (${visible.length})`);
    const first = await page.locator('#trainLanding .today-card__preview-row').nth(1).evaluate((el) => ({
      target: el.querySelector('.today-card__preview-target')?.textContent?.trim() || '',
      last: el.querySelector('.today-card__preview-detail--last')?.textContent?.trim() || '',
      lastVisible: (() => { const n = el.querySelector('.today-card__preview-detail--last'); return !!n && getComputedStyle(n).display !== 'none'; })(),
    }));
    ok(first.target === '3 × 8' && /Last logged 52\.5 kg × 8 · 27 July/.test(first.last) && first.lastVisible,
      `Train shows dated last-logged evidence on its visible rows (${first.last})`);
    await page.locator('#trainLanding .today-card__show-all').click();
    ok(await page.locator('#trainLanding .today-card__preview-row:visible').count() === 5,
      'Train expands to every prescribed exercise in place');
    await context.close();
  }

  // Shape variants, authored roles, blank targets and kg/lb conversion.
  {
    const shapeExercises = [
      { name: 'Barbell Bench Press', sets: 4, reps: '5–8', weight: 60 },
      { name: 'Barbell Row', sets: 3, reps: '8' },
      { name: 'Plank Hold', sets: 3, reps: '30 sec' },
      { name: 'Farmer Carry', sets: 3, reps: '20 m' },
      { name: 'Pull-Up', sets: 3, reps: '' },
      { name: 'Split Squat', sets: 2, reps: '5 each side' },
    ];
    const program = buildProgram(shapeExercises);
    for (const [unit, loadText, lastText] of [
      ['kg', 'Plan load 60 kg', 'Last logged 52.5 kg × 8 · 27 July'],
      ['lbs', 'Plan load 132.3 lb', 'Last logged 115.7 lb × 8 · 27 July'],
    ]) {
      const seed = seedState({ program, week: buildWeek(program), weightUnit: unit });
      const { context, page } = await openPage(seed, { surface: 'home' });
      await page.locator('#view-home .today-card__show-all').click();
      const rows = await page.locator('#homeTodayWorkoutList .today-card__preview-row').evaluateAll((els) => els.map((el) => ({
        name: el.querySelector('.today-card__preview-name')?.textContent?.trim() || '',
        target: el.querySelector('.today-card__preview-target')?.textContent?.trim() || '',
        detail: el.querySelector('.today-card__preview-detail')?.textContent?.trim() || '',
      })));
      const byName = Object.fromEntries(rows.map((r) => [r.name, r]));
      ok(byName['Barbell Bench Press']?.target === '4 × 5–8' && byName['Barbell Bench Press']?.detail === loadText,
        `${unit}: authored load uses the display unit (${byName['Barbell Bench Press']?.detail})`);
      ok(byName['Plank Hold']?.target === '3 × 30 sec' && byName['Farmer Carry']?.target === '3 × 20 m',
        `${unit}: hold and carry shapes keep their real units`);
      ok(byName['Pull-Up']?.target === '3 sets' && byName['Split Squat']?.target === '2 × 5 each side',
        `${unit}: blank targets stay meaningful and per-side text is preserved`);
      ok(!rows.some((r) => /0 ×|×\s*$/.test(r.target)), `${unit}: no empty or zero "×" target is rendered`);
      ok(rows.find((r) => r.name === 'Barbell Row')?.detail === lastText || /Last logged/.test(await page.locator('#homeTodayWorkoutList .today-card__preview-detail--last').first().textContent() || ''),
        `${unit}: dated prior evidence is converted for display`);
      await context.close();
    }
  }

  // Entering the cockpit keeps the same targets and TI1 suggestion inputs.
  {
    const seed = seedState();
    const { context, page } = await openPage(seed, { surface: 'home' });
    const previewTargets = await page.locator('#homeTodayWorkoutList .today-card__preview-target').allTextContents();
    const previewNames = await page.locator('#homeTodayWorkoutList .today-card__preview-name').allTextContents();
    await page.locator('#homePrimaryCta').click();
    await page.waitForSelector('#trainCockpit:not([hidden])');
    await page.waitForTimeout(200);
    const cockpit = await page.evaluate(() => [...document.querySelectorAll('#cockpitExercisesContainer .cockpit-exercise')].map((el) => ({
      name: el.getAttribute('data-liftname'),
      target: el.querySelector('.cockpit-ex-target')?.textContent?.replace(/^Target:\s*/, '').trim() || '',
      inputs: [...el.querySelectorAll('.cockpit-set-row input')].map((input) => input.value),
    })));
    const first = cockpit.find((c) => c.name === previewNames[0]);
    ok(!!first && first.target === previewTargets[0], `cockpit first target matches the preview (${first?.target})`);
    ok(previewNames.every((name) => cockpit.some((c) => c.name === name)), 'cockpit keeps every previewed exercise');
    ok(await page.locator('#cockpitExercisesContainer .gym-check:checked').count() === 0, 'entering the cockpit never auto-fills or completes inputs');
    await context.close();
  }

  console.log(`\nV7-2 checks: ${failures.length ? failures.length + ' failure(s) so far' : 'complete'}`);

  // ═══════════════════════════════════════════════════════════════════════
  // V7-3 · Week panel, markers, selection, Move/Undo, Train preview
  // ═══════════════════════════════════════════════════════════════════════
  {
    const program = buildProgram();
    const week = buildWeek(program, {
      dates: { mon: '2026-08-03', thu: '2026-08-06' },
      sessionStatus: { mon: 'finished', thu: 'in_progress' },
      lifts: {
        mon: { 'Barbell Bench Press': [loggedSet(60, 5), loggedSet(60, 5), loggedSet(60, 5), loggedSet(60, 5)] },
        thu: { 'Back Squat': [loggedSet(100, 5), blankSet('5'), blankSet('5')], 'Overhead Press': [blankSet('5'), blankSet('5'), blankSet('5')] },
      },
      runSessions: {},
    });
    // A finished earlier day proves the check mark; a missed planned day proves
    // the dashed ring; today holds partial work (filled pip) so it is logged
    // without finishing and the Today card honestly offers Resume.
    week.sessionSummary = { mon: { finishedAt: new Date(CLOCK_THU).toISOString() } };
    const seed = seedState({
      program, week,
      extraWeeks: {
        'arch:past': {
          activationId: ACTIVATION, programId: program.id,
          dates: { mon: PRIOR_DATE },
          lifts: { mon: { 'Barbell Bench Press': [loggedSet(60, 5), loggedSet(60, 5)] } },
          sessionStatus: { mon: 'finished' }, runSessions: {}, runs: {}, gymStats: {},
        },
      },
    });
    const { context, page } = await openPage(seed, { surface: 'home', clock: CLOCK_THU });
    const cells = await page.locator('#homeWeekDays .home-week-day').evaluateAll((els) => els.map((el) => ({
      date: el.getAttribute('data-home-date'),
      day: el.getAttribute('data-day'),
      mark: el.querySelector('.home-week-day__mark')?.getAttribute('data-mark') || '',
      aria: el.getAttribute('aria-label') || '',
      pressed: el.getAttribute('aria-pressed'),
      current: el.getAttribute('aria-current'),
      name: el.querySelector('.home-week-day__name')?.textContent?.trim() || '',
    })));
    const byDate = Object.fromEntries(cells.map((c) => [c.date, c]));
    ok(cells.length === 7 && cells[0].name === 'Mon' && cells[6].name === 'Sun', 'Monday-start week shows seven ordered dates');
    ok(byDate['2026-08-03'].mark === 'finished' && /Finished/.test(byDate['2026-08-03'].aria),
      `finished day shows check mark and exact state (${byDate['2026-08-03'].aria})`);
    ok(byDate['2026-08-04'].mark === 'missed' && /Planned · no workout logged/.test(byDate['2026-08-04'].aria),
      `missed planned day shows dashed ring and exact state (${byDate['2026-08-04'].aria})`);
    ok(byDate['2026-08-05'].mark === 'rest' && /Rest/.test(byDate['2026-08-05'].aria), 'rest day shows dash and Rest');
    ok(byDate['2026-08-06'].mark === 'logged' && byDate['2026-08-06'].current === 'date'
      && byDate['2026-08-06'].pressed === 'true' && /today/.test(byDate['2026-08-06'].aria),
      `today is an accent-marked current date with logged/incomplete marker (${byDate['2026-08-06'].mark})`);
    ok(byDate['2026-08-08'].mark === 'planned' && /Easy run, Planned/.test(byDate['2026-08-08'].aria),
      'different-modality planned day carries its own title and state');
    const metaInfo = await page.evaluate(() => {
      const meta = document.querySelector('#view-home .home-week__meta');
      const finished = document.getElementById('homeWeekFinished');
      const logged = document.getElementById('homeWeekCount');
      return {
        text: meta?.textContent?.replace(/\s+/g, ' ').trim() || '',
        finishedText: finished?.textContent?.trim() || '',
        loggedText: logged?.textContent?.trim() || '',
        order: !!(finished && logged && (finished.compareDocumentPosition(logged) & Node.DOCUMENT_POSITION_FOLLOWING)),
        bothVisible: !!finished && !!logged && !finished.hidden && !logged.hidden,
      };
    });
    ok(/^1 of \d+ finished$/.test(metaInfo.finishedText) && /^2 of \d+ logged$/.test(metaInfo.loggedText),
      `week labels reuse the finished/logged basis and modality denominator (${metaInfo.text})`);
    ok(metaInfo.order && metaInfo.bothVisible, 'finished leads and logged is shown only when it differs');

    // Selecting a date keeps Today stable and logs nothing.
    const todayBefore = await page.evaluate(() => {
      const card = document.querySelector('#view-home .today-card');
      return {
        state: card?.getAttribute('data-today-state'),
        title: card?.querySelector('.today-card__title')?.textContent,
        primary: document.getElementById('homePrimaryCta')?.textContent,
        meta: card?.querySelector('.today-card__meta')?.textContent,
      };
    });
    const storedBefore = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
    await page.locator('#homeWeekDays .home-week-day[data-home-date="2026-08-08"]').click();
    await page.waitForTimeout(80);
    const selected = await page.evaluate(() => ({
      pressed: document.querySelector('#homeWeekDays .home-week-day[data-home-date="2026-08-08"]')?.getAttribute('aria-pressed'),
      todayPressed: document.querySelector('#homeWeekDays .home-week-day.is-today')?.getAttribute('aria-pressed'),
      todayCurrent: document.querySelector('#homeWeekDays .home-week-day.is-today')?.getAttribute('aria-current'),
      detail: document.getElementById('homeWeekDetail')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      focusDate: document.activeElement?.getAttribute('data-home-date') || '',
      today: (() => {
        const card = document.querySelector('#view-home .today-card');
        return {
          state: card?.getAttribute('data-today-state'),
          title: card?.querySelector('.today-card__title')?.textContent,
          primary: document.getElementById('homePrimaryCta')?.textContent,
          meta: card?.querySelector('.today-card__meta')?.textContent,
        };
      })(),
    }));
    ok(selected.pressed === 'true' && selected.todayPressed === 'false' && selected.todayCurrent === 'date',
      'selection is independent of the today disc');
    ok(JSON.stringify(selected.today) === JSON.stringify(todayBefore), 'selecting a date keeps Today stable');
    ok(/Sat 8 Aug · Planned/.test(selected.detail) && /Easy run/.test(selected.detail) && /Easy 5 km/.test(selected.detail),
      `selected scheduled date previews its real plan and modality (${selected.detail.slice(0, 90)})`);
    ok(selected.focusDate === '2026-08-08', 'keyboard/pointer selection keeps focus on the chosen date cell');
    ok(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY) === storedBefore,
      'selecting a date never writes training or starts a workout');

    // Keyboard activation selects a date too.
    await page.locator('#homeWeekDays .home-week-day[data-home-date="2026-08-05"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    ok(await page.locator('#homeWeekDays .home-week-day[data-home-date="2026-08-05"]').getAttribute('aria-pressed') === 'true',
      'keyboard Enter selects a date cell');
    ok(!(await page.locator('#trainCockpit').isVisible()), 'selecting a planned day never opens or starts a workout');

    // Finished date detail + exact History + Back restores date and focus.
    await page.locator('#homeWeekDays .home-week-day[data-home-date="2026-08-03"]').click();
    await page.waitForTimeout(100);
    const recap = await page.evaluate(() => ({
      text: document.getElementById('homeWeekDetail')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      maps: document.querySelectorAll('#homeWeekDetail .session-map svg').length,
      open: !!document.querySelector('#homeWeekDetail [data-action="home-open-day-activity"]'),
      todayStable: !!document.querySelector('#homeTodayCard .today-card[data-today-state="in_progress"]'),
    }));
    ok(/Upper strength/.test(recap.text) && recap.maps === 2 && recap.open && recap.todayStable,
      `finished selected date preserves summary, muscle map and Open full activity while Today stays stable (${recap.text.slice(0, 70)} | maps ${recap.maps} | today ${recap.todayStable})`);
    await page.locator('#homeWeekDetail [data-action="home-open-day-activity"]').click();
    await page.waitForSelector('#activitiesScreen', { state: 'visible' });
    const history = await page.evaluate(() => ({
      text: document.getElementById('activitiesScreen')?.textContent?.replace(/\s+/g, ' ') || '',
      rows: document.querySelectorAll('#activitiesScreen .activity-history-row').length,
    }));
    ok(/Upper strength/.test(history.text) && history.rows >= 1, 'Open full activity reaches exact History evidence');
    await page.locator('#activitiesScreen .subview-back-btn').click();
    await page.waitForSelector('#view-home.active');
    await page.waitForTimeout(180);
    const returned = await page.evaluate(() => ({
      pressed: document.querySelector('#homeWeekDays .home-week-day[data-home-date="2026-08-03"]')?.getAttribute('aria-pressed'),
      detail: document.getElementById('homeWeekDetail')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      focusAction: document.activeElement?.getAttribute('data-action') || '',
      focusDate: document.activeElement?.getAttribute('data-home-date') || '',
      todayStable: !!document.querySelector('#homeTodayCard .today-card[data-today-state="in_progress"]'),
    }));
    ok(returned.pressed === 'true' && /Upper strength/.test(returned.detail) && returned.todayStable,
      `Back restores the actual selected date and detail (${returned.pressed} | ${returned.detail.slice(0, 50)} | today ${returned.todayStable})`);
    ok(returned.focusAction === 'home-open-day-activity' || returned.focusDate === '2026-08-03',
      `Back restores focus to the invoking week detail (${returned.focusAction || returned.focusDate})`);

    // Past week navigation, historical summary and observational absence.
    await page.locator('#view-home [data-action="home-week-prev"]').click();
    await page.waitForSelector('#homeWeekDetail .week-recap');
    ok((await page.locator('#homeWeekLabel').textContent())?.trim() === 'Last week', 'previous-week navigation moves one week back');
    ok(await page.locator('#homeTodayCard .today-card[data-today-state="in_progress"]').count() === 1,
      'past week keeps Today stable');
    ok(await page.locator('#homeWeekNext').isHidden(), 'past week does not promise a next session');
    ok(await page.locator('#homeInsightCard').isHidden(), 'past week hides coaching while browsing');
    const pastDone = page.locator('#homeWeekDays .home-week-day--done').first();
    ok(await pastDone.count() >= 1, 'past week shows its historical activity');
    await pastDone.click();
    await page.waitForSelector('#homeWeekDetail .day-recap');
    ok(await page.locator('#homeTodayCard .today-card').isVisible(), 'past date inspection keeps Today stable');
    const noData = page.locator('#homeWeekDays .home-week-day').filter({ has: page.locator('.day-mark--empty') }).first();
    if (await noData.count()) {
      await noData.click();
      await page.waitForTimeout(80);
      const empty = await page.locator('#homeWeekDetail').innerText();
      ok(/No activity logged/.test(empty) && await page.locator('#homeWeekDetail .session-map').count() === 0,
        'past-day absence is observational, with no invented map or session');
    }
    await page.locator('#view-home [data-action="home-week-today"]').click();
    await page.waitForTimeout(100);
    ok((await page.locator('#homeWeekLabel').textContent())?.trim() === 'This week', 'Back to this week returns to current week');
    ok(await page.locator('#homeInsightCard').isVisible(), 'returning to this week restores coaching');
    for (let i = 0; i < 4; i++) await page.locator('#view-home [data-action="home-week-prev"]').click();
    ok(await page.locator('#view-home [data-action="home-week-prev"]').isDisabled(), 'week history is bounded at four previous weeks');
    await context.close();
  }

  // Sunday-start preference, moved planned day, Move only current week + exact Undo.
  {
    const program = buildProgram();
    const seed = seedState({
      program, week: buildWeek(program),
      settings: { sex: 'male', weekStartDay: 'sun' },
    });
    const { context, page } = await openPage(seed, { surface: 'home' });
    const days = await page.locator('#homeWeekDays .home-week-day').evaluateAll((els) => els.map((el) => ({
      date: el.getAttribute('data-home-date'),
      name: el.querySelector('.home-week-day__name')?.textContent?.trim() || '',
      current: el.getAttribute('aria-current'),
    })));
    ok(days[0].name === 'Sun' && days[0].date === '2026-08-02' && days[6].name === 'Sat' && days[6].date === '2026-08-08',
      `Sunday-start uses the athlete preference and real local dates (${days.map((d) => d.name).join(',')})`);
    ok(days.find((d) => d.date === TODAY)?.current === 'date', 'today stays marked in the Sunday-start week');
    await context.close();

    // Move a future planned day, verify rail and exact Undo.
    const moveSeed = seedState({ program, week: buildWeek(program) });
    const move = await openPage(moveSeed, { surface: 'home' });
    const mp = move.page;
    await mp.locator('#homeWeekDays .home-week-day[data-home-date="2026-08-04"]').click();
    await mp.waitForTimeout(80);
    const moveButton = mp.locator('#homeWeekDetail [data-action="move-day"]');
    ok(await moveButton.count() === 1, 'a current-week planned date keeps its contextual Move affordance');
    ok(!(await mp.locator('#homeWeekDetail [data-action="select-program-workout"]').count()),
      'Home never turns a selected planned date into Start');
    await moveButton.click();
    await mp.waitForSelector('[role="dialog"][aria-labelledby="moveSheetTitle"]');
    const option = mp.locator('[data-move-date="2026-08-05"]:not([disabled])');
    ok(await option.count() === 1, 'Move offers free current-week dates');
    await option.click();
    await mp.waitForTimeout(150);
    const moved = await mp.evaluate((key) => {
      const s = JSON.parse(localStorage.getItem(key));
      return {
        schedule: s.weekSchedule || {},
        tueMark: document.querySelector('#homeWeekDays .home-week-day[data-home-date="2026-08-04"] .home-week-day__mark')?.getAttribute('data-mark'),
        wedMark: document.querySelector('#homeWeekDays .home-week-day[data-home-date="2026-08-05"] .home-week-day__mark')?.getAttribute('data-mark'),
        wedLabel: document.querySelector('#homeWeekDays .home-week-day[data-home-date="2026-08-05"]')?.getAttribute('aria-label') || '',
        undo: !document.getElementById('activityUndoBar')?.hidden,
      };
    }, STORAGE_KEY);
    ok(moved.schedule['2026-08-03']?.tue === '2026-08-05', 'Move writes the existing weekSchedule override');
    ok(moved.tueMark === 'rest' && moved.wedMark === 'planned' && /Lower strength/.test(moved.wedLabel),
      'the rail moves the plan to the target date and rests the original');
    ok(moved.undo, 'Move offers exact Undo');
    await mp.locator('#activityUndoBar button').click();
    await mp.waitForTimeout(120);
    const undone = await mp.evaluate((key) => {
      const s = JSON.parse(localStorage.getItem(key));
      return {
        schedule: s.weekSchedule || {},
        tueMark: document.querySelector('#homeWeekDays .home-week-day[data-home-date="2026-08-04"] .home-week-day__mark')?.getAttribute('data-mark'),
        wedMark: document.querySelector('#homeWeekDays .home-week-day[data-home-date="2026-08-05"] .home-week-day__mark')?.getAttribute('data-mark'),
      };
    }, STORAGE_KEY);
    ok(!undone.schedule['2026-08-03'] || !undone.schedule['2026-08-03'].tue, 'Undo restores the original schedule exactly');
    ok(undone.tueMark === 'planned' && undone.wedMark === 'rest', 'Undo restores the original rail plan');
    await move.context.close();

    // Past planned days: observational, no Move/Undo mutation.
    const pastSeed = seedState({
      program,
      week: buildWeek(program),
      clock: CLOCK_THU,
    });
    const past = await openPage(pastSeed, { surface: 'home', clock: CLOCK_THU });
    await past.page.locator('#homeWeekDays .home-week-day[data-home-date="2026-08-03"]').click().catch(() => {});
    await past.page.waitForTimeout(80);
    const pastDetail = await past.page.locator('#homeWeekDetail').innerText();
    ok(!(await past.page.locator('#homeWeekDetail [data-action="move-day"]').count()) || !/2026-08-03/.test(await past.page.locator('#homeWeekDetail [data-action="move-day"]').getAttribute('data-day') || ''),
      'a past planned day cannot be moved');
    ok(!/Start workout/.test(pastDetail), 'a past date is observational, never a Start');
    await past.context.close();
  }

  // Rail scrolling at 320/200%; local scroll only.
  {
    const seed = seedState();
    const { context, page } = await openPage(seed, { surface: 'home', width: 320, height: 1100 });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(300);
    const zoom = await page.evaluate(() => {
      const days = document.getElementById('homeWeekDays');
      const cells = [...(days?.querySelectorAll('.home-week-day') || [])];
      const today = days?.querySelector('.home-week-day.is-today');
      const dr = days?.getBoundingClientRect();
      const tr = today?.getBoundingClientRect();
      return {
        scrolls: !!days && days.scrollWidth > days.clientWidth + 1,
        overflowX: days ? getComputedStyle(days).overflowX : '',
        cellsOverlap: cells.some((cell, i) => i > 0 && cell.getBoundingClientRect().left < cells[i - 1].getBoundingClientRect().right - 0.5),
        todayVisible: !!dr && !!tr && tr.left >= dr.left - 1 && tr.right <= dr.right + 1,
        pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
    ok(zoom.scrolls && zoom.overflowX === 'auto' && !zoom.cellsOverlap && zoom.todayVisible && !zoom.pageOverflow,
      `320/200%: the week row scrolls locally with today in view and no page overflow (${JSON.stringify(zoom)})`);
    await page.locator('.nav-item[data-target="workout"]').click();
    const selectedTrainDate = page.locator('#trainWeekDays [data-home-date="2026-08-08"]');
    await selectedTrainDate.click();
    await page.locator('.nav-item[data-target="home"]').click();
    await page.locator('.nav-item[data-target="workout"]').click();
    ok(await selectedTrainDate.evaluate((cell) => {
      const bounds = cell.getBoundingClientRect();
      const rail = cell.parentElement.getBoundingClientRect();
      return cell.getAttribute('aria-pressed') === 'true' && bounds.left >= rail.left - 1 && bounds.right <= rail.right + 1;
    }), '320/200% Train restores its selected date inside the local rail on return');
    await context.close();
  }

  // Train date selection: Today stays, explicit Open scheduled session, no write.
  {
    const seed = seedState();
    const { context, page } = await openPage(seed, { surface: 'train' });
    const beforeStorage = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
    const before = await page.evaluate(() => ({
      title: document.querySelector('#trainLanding .today-card__title')?.textContent,
      state: document.querySelector('#trainLanding .today-card')?.getAttribute('data-today-state'),
      primary: document.querySelector('#trainLanding .tl-today__primary')?.textContent?.trim(),
    }));
    const tue = page.locator('#trainLanding .home-week-day[data-home-date="2026-08-04"]');
    await tue.click();
    await page.waitForTimeout(100);
    const selected = await page.evaluate(() => ({
      pressed: document.querySelector('#trainLanding .home-week-day[data-home-date="2026-08-04"]')?.getAttribute('aria-pressed'),
      cockpitHidden: document.getElementById('trainCockpit')?.hidden === true,
      detail: document.getElementById('trainWeekDetail')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      open: document.querySelector('#trainLanding [data-action="select-program-workout"][data-day="tue"]')?.textContent?.trim() || '',
      todayTitle: document.querySelector('#trainLanding .today-card__title')?.textContent,
      todayState: document.querySelector('#trainLanding .today-card')?.getAttribute('data-today-state'),
      primary: document.querySelector('#trainLanding .tl-today__primary')?.textContent?.trim(),
      todayLabel: document.querySelector('#trainLanding [data-action="home-week-today"]')?.textContent?.trim() || '',
    }));
    ok(selected.pressed === 'true' && selected.cockpitHidden, 'Train date selection keeps Today stable and opens nothing');
    ok(/Open scheduled session/.test(selected.open) && /Lower strength/.test(selected.detail),
      `Train explicit Open scheduled session reaches the selected planned day (${selected.open})`);
    ok(selected.todayTitle === before.title && selected.todayState === before.state && selected.primary === before.primary,
      'Train Today card remains unchanged while inspecting another date');
    ok(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY) === beforeStorage,
      'Train date selection writes no training state');
    await page.locator('#trainLanding [data-action="select-program-workout"][data-day="tue"]').click();
    await page.waitForSelector('#trainCockpit:not([hidden])');
    ok(await page.locator('#cockpitDaySelectorBar .day-pill.active').getAttribute('data-day') === 'tue',
      'Open scheduled session opens the existing day preview without starting it');
    ok(await page.locator('#cockpitActiveHead').isHidden(), 'scheduled-session preview does not start the clock');
    ok(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY) === beforeStorage,
      'the guarded scheduled preview makes no storage write');
    await page.locator('#trainCockpit [data-action="back-to-train-landing"]').click();
    const returnControl = page.locator('#trainWeekDetail [data-action="select-program-workout"][data-date="2026-08-04"]');
    ok(await tue.getAttribute('aria-pressed') === 'true' && await returnControl.evaluate(el => el === document.activeElement),
      'Back returns to the selected Train date and its exact preview control');
    ok(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY) === beforeStorage,
      'Back from an untouched dated preview leaves the stored workout bytes unchanged');

    await context.close();
  }

  {
    const { page, context } = await openPage(seedState(), { surface: 'train', clock: CLOCK_THU });
    const saved = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY);
    await page.locator('#trainWeekDays [data-home-date="2026-08-03"]').click();
    const detail = page.locator('#trainWeekDetail');
    ok(await detail.getByText(/no workout logged/).isVisible()
      && await detail.locator('[data-action="select-program-workout"], [data-action="move-day"], [data-action="undo-move"]').count() === 0,
      'a past unlogged Train date is observational throughout the current week');
    // Exercise the action guard with a control whose accepted date became stale
    // between render and activation.
    await page.locator('#trainWeekDays [data-home-date="2026-08-08"]').click();
    await detail.locator('[data-action="select-program-workout"]').evaluate(button => {
      button.setAttribute('data-date', '2026-08-03');
      button.click();
    });
    ok(await page.locator('#trainCockpit').isHidden()
      && await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY) === saved,
      'a stale dated preview cannot open or overwrite a session');
    await context.close();
  }

  console.log(`\nV7-3 checks: ${failures.length ? failures.length + ' failure(s) so far' : 'complete'}`);

  // ═══════════════════════════════════════════════════════════════════════
  // V7-4 · Recovery, wellness, modules, safety, rest and backup eligibility
  // ═══════════════════════════════════════════════════════════════════════
  {
    // One-signal readiness confidence leads; the score is supporting evidence.
    const seed = seedState({
      wellnessLog: [],
      healthConnect: { connected: true, hrv: [], restingHR: [], sleep: [{ date: TODAY, totalHours: 8 }], steps: [], vo2max: [] },
    });
    const { context, page } = await openPage(seed, { surface: 'home' });
    const readiness = await page.evaluate(() => {
      const row = document.querySelector('#homeReadiness .today-card__readiness');
      return {
        exists: !!row,
        status: row?.querySelector('.today-card__readiness-status')?.textContent?.trim() || '',
        meta: row?.querySelector('.today-card__readiness-meta')?.textContent?.replace(/\s+/g, ' ').trim() || '',
        aria: row?.getAttribute('aria-label') || '',
        height: row?.getBoundingClientRect().height || 0,
        primary: document.getElementById('homePrimaryCta')?.textContent?.trim() || '',
        startVisible: !!document.getElementById('homePrimaryCta')?.getBoundingClientRect().height,
      };
    });
    const confidenceFirst = /^(Limited signal|Developing read|Ready|Moderate|Peak|Low|Rest)/.test(readiness.status);
    ok(readiness.exists && confidenceFirst && !/^\d+$/.test(readiness.status),
      `Recovery & wellness leads with readiness confidence (${readiness.status})`);
    ok(readiness.status === 'Limited signal' && /Readiness · 85 \/ 100/.test(readiness.meta),
      `a high score with limited confidence is stated honestly (${readiness.status} · ${readiness.meta})`);
    ok(/^Readiness \d+/.test(readiness.aria) && readiness.height >= 44, 'readiness row keeps its accessible name and 44px target');
    ok(readiness.primary === 'Start workout' && readiness.startVisible,
      'limited-signal readiness never hides or blocks Start');
    await context.close();
  }

  {
    // Check-in empty → save → complete → edit → cancel; no automatic write on view.
    const seed = seedState({ wellnessLog: [] });
    const { context, page } = await openPage(seed, { surface: 'home' });
    const before = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
    await page.waitForTimeout(150);
    const afterRender = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
    const wellnessAfterRender = JSON.parse(afterRender).wellnessLog || [];
    ok(wellnessAfterRender.length === 0, 'viewing Home never writes a wellness record automatically');
    await page.locator('#homeRecovery #qaCheckin').click();
    await page.waitForSelector('#wellnessFormSection');
    ok(await page.locator('#wellnessSaveBtn').isVisible(), 'empty check-in opens the existing form');
    // Leaving the form writes nothing.
    await page.locator('.nav-item[data-target="home"]').click();
    await page.waitForSelector('#view-home.active');
    await page.waitForTimeout(100);
    let stored = await storedState(page);
    ok((stored.wellnessLog || []).length === 0, 'leaving a check-in form writes nothing');
    // Save a real observation through the existing form.
    await page.locator('#homeRecovery #qaCheckin').click();
    await page.waitForSelector('#wellnessFormSection');
    await page.waitForSelector('#wellnessSleepInput');
    await page.locator('#wellnessSleepInput').fill('7.5');
    await page.locator('[data-wellness="mood"][data-val="4"]').click();
    await page.locator('#wellnessSaveBtn').click();
    await page.waitForSelector('#wellnessFormSection .rec-wellness--saved', { timeout: 5000 });
    stored = await storedState(page);
    ok((stored.wellnessLog || []).some((e) => e.date === TODAY && Number(e.sleep) === 7.5),
      'saving a check-in writes the real observation');
    await page.locator('.nav-item[data-target="home"]').click();
    await page.waitForSelector('#view-home.active');
    await page.waitForTimeout(100);
    ok(/✓ Done today/.test(await page.locator('#qaCheckinSub').textContent() || ''),
      'Home check-in reflects the saved observation');
    // Edit/Cancel from the compact state changes nothing.
    await page.locator('#homeRecovery #qaCheckin').click();
    await page.waitForSelector('#wellnessEditBtn');
    ok(await page.locator('#wellnessFormSection .rec-wellness--saved').isVisible(),
      'completed check-in opens the compact saved state');
    await page.locator('#wellnessEditBtn').click();
    await page.waitForSelector('#wellnessSleepInput');
    await page.locator('#wellnessSleepInput').fill('8');
    await page.locator('#wellnessCancelBtn').click();
    await page.waitForSelector('#wellnessEditBtn');
    stored = await storedState(page);
    ok(Number((stored.wellnessLog || []).find((e) => e.date === TODAY)?.sleep) === 7.5,
      'editing and cancelling keeps the saved observation');
    await context.close();
  }

  {
    // Module gates: Running/Fasting/Recovery off hide gated controls; run day falls back.
    const program = buildProgram(BASE_EXERCISES, {
      days: { mon: { title: 'Easy run', lifts: [], runs: 'Easy 5 km', desc: '' } },
    });
    const seed = seedState({
      program, week: buildWeek(program),
      modules: { running: false, fasting: false, recovery: false },
    });
    const home = await openPage(seed, { surface: 'home' });
    const homeInfo = await home.page.evaluate(() => ({
      title: document.querySelector('#view-home .today-card__title')?.textContent?.trim() || '',
      state: document.querySelector('#view-home .today-card')?.getAttribute('data-today-state'),
      primary: document.getElementById('homePrimaryCta')?.textContent?.trim() || '',
      action: document.getElementById('homePrimaryCta')?.getAttribute('data-action') || '',
      runAction: !!document.querySelector('#view-home [data-action="qs-run"], #view-home [data-action="select-program-workout"][data-day="mon"]'),
      checkinVisible: (() => { const el = document.getElementById('qaCheckin'); return !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0; })(),
    }));
    ok(homeInfo.title === 'No strength workout scheduled' && homeInfo.state === 'rest',
      `run-only day with Running off falls back honestly (${homeInfo.title})`);
    ok(homeInfo.primary === 'Choose a workout' && homeInfo.action === 'open-program-workout-picker' && !homeInfo.runAction,
      'gated run action is hidden and the unlocked picker fallback is offered');
    ok(!homeInfo.checkinVisible, 'disabled Recovery hides check-in on Home');
    await home.context.close();

    const train = await openPage(seed, { surface: 'train' });
    const quick = await train.page.locator('#trainLanding .tl-quick__item').evaluateAll((els) => els.map((el) => el.getAttribute('data-action')));
    ok(!quick.includes('qs-run') && !quick.includes('qs-walk') && !quick.includes('qs-fast'),
      `disabled Running/Fasting remove the gated Train quick starts (${quick.join(',') || 'none'})`);
    const runCell = train.page.locator('#trainLanding .home-week-day[data-home-date="2026-08-08"]');
    await runCell.click();
    await train.page.waitForTimeout(80);
    ok(!(await train.page.locator('#trainLanding [data-action="select-program-workout"][data-day="sat"]').count()),
      'a disabled gated scheduled session does not expose a gated control');
    await train.context.close();
  }

  {
    // Safety warning stays adjacent and does not block Start; live rest cue.
    const seed = seedState({
      // EWMAs recomputed on boot: seed high recent load weeks.
      extraWeeks: {
        'arch:warn:1': {
          activationId: 'warn', programId: PROGRAM_ID,
          dates: { fri: '2026-07-31', sat: '2026-08-01', sun: '2026-08-02' },
          lifts: {}, runSessions: {}, gymRpe: { fri: '10', sat: '10', sun: '10' },
          gymStats: { fri: { time: '150' }, sat: { time: '150' }, sun: { time: '150' } },
        },
        ...Object.fromEntries([2, 3, 4].map((n) => [`arch:warn:${n}`, {
          activationId: 'warn', programId: PROGRAM_ID,
          dates: { mon: `2026-07-${String(20 - 7 * (n - 2))}`, wed: `2026-07-${String(22 - 7 * (n - 2))}`, fri: `2026-07-${String(24 - 7 * (n - 2))}` },
          lifts: {}, runSessions: {}, gymRpe: { mon: '5', wed: '5', fri: '5' },
          gymStats: { mon: { time: '60' }, wed: { time: '60' }, fri: { time: '60' } },
        }])),
      },
    });
    const { context, page } = await openPage(seed, { surface: 'home' });
    await page.waitForFunction(() => {
      const card = document.getElementById('homeOvertrainingCard');
      return !!card && card.style.display !== 'none';
    }, null, { timeout: 4000 }).catch(() => {});
    const warning = await page.evaluate(() => {
      const card = document.getElementById('homeOvertrainingCard');
      const visible = !!card && card.style.display !== 'none' && card.getBoundingClientRect().height > 0;
      const session = document.getElementById('homeTodayCard')?.getBoundingClientRect();
      const warn = card?.getBoundingClientRect();
      return {
        visible,
        aboveSession: !!session && !!warn && warn.bottom <= session.top + 1,
        primary: document.getElementById('homePrimaryCta')?.textContent?.trim() || '',
        primaryVisible: (() => { const p = document.getElementById('homePrimaryCta'); return !!p && p.getBoundingClientRect().height >= 48; })(),
      };
    });
    ok(warning.visible && warning.aboveSession, 'safety disclosure sits adjacent to the session decision');
    ok(warning.primary === 'Start workout' && warning.primaryVisible, 'safety warning keeps Start visible and operable');
    await context.close();
  }

  {
    // Live rest cue beside Resume, with accessible timer status and no second Resume.
    const program = buildProgram();
    const week = buildWeek(program, {
      dates: { mon: TODAY }, sessionStatus: { mon: 'in_progress' },
      lifts: { mon: { 'Barbell Bench Press': [loggedSet(60, 5), blankSet('5')] } },
    });
    const seed = seedState({ program, week });
    const { context, page } = await openPage(seed, { surface: 'home' });
    await page.evaluate(() => {
      const now = Date.now();
      localStorage.setItem('hybrid_restTimer_v1', JSON.stringify({
        v: 1, lift: 'Barbell Bench Press', working: true, duration: 90, total: 90,
        paused: false, remaining: 90, endsAt: now + 90_000, savedAt: now,
      }));
    });
    await page.locator('.nav-item[data-target="analytics"]').click();
    await page.locator('.nav-item[data-target="home"]').click();
    await page.waitForSelector('#view-home.active');
    await page.waitForTimeout(120);
    const rest = await page.evaluate(() => {
      const pill = document.getElementById('homeRestPill');
      const btn = pill?.querySelector('button');
      const session = document.getElementById('homeTodayCard')?.getBoundingClientRect();
      const pr = pill?.getBoundingClientRect();
      return {
        visible: !!pill && !pill.hidden && pill.getBoundingClientRect().height > 0,
        aboveOrBeside: !!session && !!pr && pr.bottom <= session.bottom + 1,
        clock: document.getElementById('homeRestPillClock')?.textContent?.trim() || '',
        aria: btn?.getAttribute('aria-label') || '',
        height: pr?.height || 0,
        resumeCount: [...document.querySelectorAll('#view-home [data-action="start-today-workout"], #view-home [data-action="select-program-workout"]')]
          .filter((el) => /Resume workout/i.test(el.textContent || '')).length,
      };
    });
    ok(rest.visible && rest.aboveOrBeside && rest.height >= 44, 'live rest cue sits with the Resume action and meets 44px');
    ok(/^1:[0-5]\d$/.test(rest.clock) && /remaining/.test(rest.aria), `rest cue keeps accessible timer status (${rest.aria})`);
    ok(rest.resumeCount === 1, `there is no second Resume action (${rest.resumeCount})`);
    await context.close();
  }

  // Backup nudge eligibility remains browser-only and dismissible.
  {
    const seed = seedState({
      includePrior: true,
      bodyWeightLog: [],
      settings: { sex: 'male', openhybridTest: true },
    });
    seed.lastBackupAt = new Date(CLOCK - 20 * 86400000).toISOString();
    const { context, page } = await openPage(seed, { surface: 'home' });
    ok(await page.locator('#homeBackupNudge').isVisible(), 'browser backup nudge keeps its existing eligibility');
    ok(await page.locator('#homeBackupNudge .home-backup-nudge__export').isVisible()
      && await page.locator('#homeBackupNudge .home-backup-nudge__dismiss').isVisible(),
      'backup nudge keeps Export and dismiss actions');
    await context.close();
  }

  console.log(`\nV7-4 checks: ${failures.length ? failures.length + ' failure(s) so far' : 'complete'}`);

  // ═══════════════════════════════════════════════════════════════════════
  // V7-5 · Responsive split, geometry, targets, focus and motion
  // ═══════════════════════════════════════════════════════════════════════
  for (const [width, height, theme] of [[390, 844, 'light'], [390, 844, 'dark'], [320, 844, 'light'], [412, 844, 'dark']]) {
    const seed = seedState({ theme });
    const { context, page } = await openPage(seed, { width, height, theme });
    const layout = await page.evaluate(() => {
      const rect = (sel) => document.querySelector(sel)?.getBoundingClientRect();
      const card = document.querySelector('#view-home .today-card');
      const primary = document.getElementById('homePrimaryCta');
      const preview = card?.querySelector('.today-card__preview--workout');
      const nav = document.querySelector('.bottom-nav');
      const clipped = [...document.querySelectorAll('#view-home .today-card__title, #view-home .today-card__meta, #view-home .today-card__preview-target, #view-home .today-card__preview-name, #view-home .home-week__title')]
        .filter((el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && el.getClientRects().length > 0 && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1); })
        .map((el) => String(el.className));
      return {
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        clipped,
        sessionTitle: parseFloat(getComputedStyle(card.querySelector('.today-card__title')).fontSize),
        primaryHeight: primary?.getBoundingClientRect().height || 0,
        primaryBeforePreview: !!primary && !!preview && primary.getBoundingClientRect().bottom <= preview.getBoundingClientRect().top,
        previewBeforeDock: !!preview && preview.getBoundingClientRect().bottom <= (nav?.getBoundingClientRect().top || innerHeight),
        primaryBeforeDock: !!primary && primary.getBoundingClientRect().bottom <= (nav?.getBoundingClientRect().top || innerHeight),
        smallTargets: [...document.querySelectorAll('#view-home button, #view-home select, #view-home [role="button"]')].filter((el) => {
          const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || !el.getClientRects().length) return false;
          const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.width < 43.5 || r.height < 43.5);
        }).map((el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${[...el.classList].join('.')}`),
      };
    });
    ok(!layout.overflow, `${width}/${theme}: no horizontal page overflow`);
    ok(layout.clipped.length === 0, `${width}/${theme}: title, meta and prescription never clip (${layout.clipped.join(', ')})`);
    ok(layout.primaryHeight >= 48, `${width}/${theme}: primary CTA meets 48px (${layout.primaryHeight})`);
    ok(layout.primaryBeforePreview && layout.primaryBeforeDock && (width !== 390 || layout.previewBeforeDock),
      `${width}/${theme}: action precedes preview and clears the dock`);
    ok(layout.smallTargets.length === 0, `${width}/${theme}: all Home controls meet 44px (${layout.smallTargets.join(', ')})`);
    for (const surface of ['home', 'train']) {
      if (surface === 'train') await page.locator('.nav-item[data-target="workout"]').click();
      const flat = await cardLocator(page, surface).evaluate((card) => {
        const style = getComputedStyle(card);
        const sample = document.createElement('span');
        sample.style.backgroundColor = 'var(--surface-1)';
        sample.style.borderColor = 'var(--divider)';
        card.append(sample);
        const tokens = getComputedStyle(sample);
        const button = card.querySelector('.today-card__show-all');
        const glyphs = button.querySelectorAll('svg');
        const icon = getComputedStyle(glyphs[0]);
        const grouped = style.backgroundImage === 'none' && style.backgroundColor === tokens.backgroundColor
          && style.boxShadow === 'none' && style.borderLeftColor === tokens.borderLeftColor
          && style.borderLeftWidth === '1px' && parseFloat(style.paddingInlineStart) >= 12;
        sample.remove();
        return grouped && glyphs.length === 1 && icon.borderRightWidth === '0px' && icon.borderBottomWidth === '0px';
      });
      ok(flat, `${surface} ${width}/${theme}: flat enclosing session surface, padding and a single disclosure chevron`);
    }
    await context.close();
  }

  // 320/390 at 200%: text wraps, all content reachable by ordinary scrolling.
  for (const width of [320, 390]) {
    const seed = seedState();
    const { context, page } = await openPage(seed, { width, height: 1100 });
    const defaultTitleSize = await page.locator('#homeTodayTitle').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(280);
    const zoom = await page.evaluate(() => {
      const card = document.querySelector('#view-home .today-card');
      const title = card?.querySelector('.today-card__title');
      const options = document.getElementById('homePrimaryCta');
      const nav = document.querySelector('.bottom-nav');
      const rows = [...document.querySelectorAll('#homeTodayWorkoutList .today-card__preview-row')].slice(0, 3).map((row) => {
        const targetEl = row.querySelector('.today-card__preview-target');
        const target = targetEl?.getBoundingClientRect();
        const name = row.querySelector('.today-card__preview-name')?.getBoundingClientRect();
        return { align: getComputedStyle(targetEl).textAlign, targetTop: target?.top || 0, nameBottom: name?.bottom || 0, targetLeft: target?.left || 0, nameLeft: name?.left || 0 };
      });
      const titleWord = document.createRange();
      titleWord.setStart(title.firstChild, 'Upper '.length);
      titleWord.setEnd(title.firstChild, title.textContent.length);
      const wordLines = new Set([...titleWord.getClientRects()]
        .filter(rect => rect.width > 0)
        .map(rect => Math.round(rect.top)));
      return {
        lastWordLines: wordLines.size,
        titleSize: parseFloat(getComputedStyle(title).fontSize),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        scrollable: document.documentElement.scrollHeight > innerHeight,
        clipped: [title, card?.querySelector('.today-card__meta')].filter((el) => el && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)).length,
        stackedTargets: rows.every(r => r.targetTop >= r.nameBottom - 1 && Math.abs(r.targetLeft - r.nameLeft) < 1 && ['start', 'left'].includes(r.align)),
        subtitle14: parseFloat(getComputedStyle(card.querySelector('.today-card__status-copy') || document.body).fontSize),
        cta: options?.getBoundingClientRect().height || 0,
        lastReachable: (() => {
          const last = document.querySelector('#homeBodyweightCard, #homeHybridSection, #homeVolumeGuideCard');
          if (!last) return true;
          last.scrollIntoView({ block: 'end' });
          const r = last.getBoundingClientRect();
          return r.bottom <= innerHeight + 2 && r.height > 0;
        })(),
        navBottom: Math.round(nav?.getBoundingClientRect().bottom || innerHeight),
      };
    });
    ok(!zoom.overflow, `${width}/200%: no horizontal overflow`);
    ok(zoom.clipped === 0 && zoom.cta >= 48, `${width}/200%: title, meta and CTA remain usable without clipping`);
    ok(zoom.lastWordLines === 1 && zoom.titleSize >= defaultTitleSize * 1.25,
      `${width}/200%: ordinary title words wrap whole and the title grows (${defaultTitleSize} → ${zoom.titleSize}px, ${zoom.lastWordLines} lines for “strength”)`);
    ok(zoom.stackedTargets, `${width}/200%: targets reflow beneath their exercises and align left`);
    ok(zoom.scrollable && zoom.lastReachable, `${width}/200%: lower content remains reachable by ordinary scrolling`);
    await context.close();
  }

  // Keyboard focus ring + reduced motion.
  {
    const seed = seedState();
    const { context, page } = await openPage(seed, { surface: 'home', reduceMotion: true });
    await page.locator('.home-customize-btn').focus();
    await page.keyboard.press('Tab');
    const focusInfo = await page.evaluate(() => {
      const el = document.activeElement;
      const cs = getComputedStyle(el);
      return { id: el?.id || el?.className || '', outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor };
    });
    ok(focusInfo.outlineStyle !== 'none' && parseFloat(focusInfo.outlineWidth) >= 2,
      `keyboard focus shows a visible focus ring (${focusInfo.outlineStyle} ${focusInfo.outlineWidth} ${focusInfo.outlineColor})`);
    const motion = await page.evaluate(() => {
      const show = document.querySelector('.today-card__show-all');
      return {
        viewAnimation: getComputedStyle(document.getElementById('view-home')).animationName,
        chevronTransition: show ? getComputedStyle(show.querySelector('svg')).transitionDuration : 'none',
      };
    });
    ok(motion.viewAnimation === 'none', `reduced motion disables the view transition (${motion.viewAnimation})`);
    ok(motion.chevronTransition === '0s' || motion.chevronTransition === 'none',
      `reduced motion disables the disclosure transition (${motion.chevronTransition})`);
    await context.close();
  }

  // Desktop split at 1440; single lane at 864–991 and at 200%.
  for (const [width, height, expectSplit] of [[1440, 980, true], [1024, 900, true], [900, 900, false]]) {
    const seed = seedState({ theme: 'dark' });
    const { context, page } = await openPage(seed, { width, height, theme: 'dark' });
    const layout = await page.evaluate(() => {
      const rect = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
      const session = rect('#homeTodayCard .today-card');
      const week = rect('#homeWeekStrip');
      const quick = document.querySelector('#homeQuickActions')?.getBoundingClientRect();
      const coaching = document.getElementById('homeInsightCard')?.getBoundingClientRect();
      const rail = rect('.bottom-nav');
      const sessionTitle = document.querySelector('#homeTodayCard .today-card__title');
      const primary = document.getElementById('homePrimaryCta');
      return {
        session, week, quick: quick ? { x: Math.round(quick.x), y: Math.round(quick.y) } : null,
        coaching: coaching ? { x: Math.round(coaching.x), y: Math.round(coaching.y) } : null,
        rail,
        titleSize: parseFloat(getComputedStyle(sessionTitle).fontSize),
        primaryWidth: Math.round(primary.getBoundingClientRect().width),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        recovery: rect('#homeRecovery'),
      };
    });
    const twoLane = !!layout.session && !!layout.week && layout.week.x >= layout.session.x + layout.session.w - 1;
    ok(twoLane === expectSplit, `${width}px: ${expectSplit ? 'two-lane split' : 'single content lane'} matches the breakpoint`);
    if (expectSplit) {
      const widthOk = width === 1440
        ? Math.abs(layout.session.w - 600) <= 20 && Math.abs(layout.week.w - 384) <= 24
        : layout.week.w >= 320 && layout.session.w > layout.week.w && layout.session.w + layout.week.w + 32 <= 1024;
      ok(widthOk,
        `${width}px: session/week widths follow minmax(0,1fr) minmax(320px,.64fr) (${layout.session.w}/${layout.week.w})`);
      ok(!!layout.rail && layout.rail.x < layout.session.x && layout.rail.w === 144,
        `${width}px: the 144px desktop rail stays left of the content`);
      ok(layout.titleSize >= 50, `${width}px: session title uses the rail/split display size (${layout.titleSize}px)`);
      ok(layout.primaryWidth <= 277, `${width}px: desktop primary caps at 276px (${layout.primaryWidth})`);
      ok(layout.quick && layout.coaching && layout.quick.x < layout.week.x && layout.coaching.x >= layout.week.x - 1,
        `${width}px: Quick actions stay in the left column beneath the session; week/recovery/coaching align right`);
    } else {
      ok(!!layout.session && !!layout.week && layout.week.y > layout.session.y, `${width}px: week follows the session in one lane`);
    }
    ok(!layout.overflow, `${width}px: desktop layout has no horizontal overflow`);
    await context.close();
  }

  {
    // 200% at desktop width also collapses to a single content lane.
    const seed = seedState();
    const { context, page } = await openPage(seed, { width: 1440, height: 1100 });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(250);
    const single = await page.evaluate(() => {
      const s = document.querySelector('#homeTodayCard .today-card')?.getBoundingClientRect();
      const w = document.getElementById('homeWeekStrip')?.getBoundingClientRect();
      return { single: !!s && !!w && w.top > s.bottom - 1, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth };
    });
    ok(single.single && !single.overflow, '200% desktop text reflows to one content lane without overflow');
    await context.close();
  }

  // Safe-area clearance: next content clears the dock.
  {
    const seed = seedState();
    const { context, page } = await openPage(seed, { width: 390, height: 844 });
    const safe = await page.evaluate(() => {
      const root = document.getElementById('app-root');
      const home = document.getElementById('view-home');
      return {
        hasSafeBottom: getComputedStyle(root).getPropertyValue('--safe-bottom').trim() !== '',
        paddingBottom: parseFloat(getComputedStyle(home).paddingBottom) || 0,
        dockVisible: !!document.querySelector('.bottom-nav'),
      };
    });
    ok(safe.hasSafeBottom && safe.dockVisible && safe.paddingBottom >= 20, 'Home keeps safe-bottom clearance above the dock');
    await context.close();
  }

  console.log(`\nV7-5 checks: ${failures.length ? failures.length + ' failure(s) so far' : 'complete'}`);

  // ═══════════════════════════════════════════════════════════════════════
  // V7-7 · Home preview preference persistence and JSON transfer
  // ═══════════════════════════════════════════════════════════════════════
  {
    // Legacy/default record starts Standard with no stored explicit choice.
    const seed = seedState();
    delete seed.settings.ui;
    seed.settings.ui = {
      home: { hidden: ['bodyweight'] },
      progress: { hidden: ['endurance'], order: ['recovery', 'strength'] },
    };
    const { context, page } = await openPage(seed, { surface: 'home' });
    const initial = await page.evaluate((key) => {
      const s = JSON.parse(localStorage.getItem(key) || '{}');
      return {
        density: s.settings?.ui?.home?.previewDensity,
        rows: [...document.querySelectorAll('#view-home .today-card__preview-row')].filter((el) => getComputedStyle(el).display !== 'none').length,
        ui: s.settings?.ui,
        weeks: s.weeks,
      };
    }, STORAGE_KEY);
    ok(initial.density === undefined, 'legacy/default record stores no explicit density');
    ok(initial.rows === 3, `Standard starts at three prescribed exercises (${initial.rows})`);
    await page.locator('.home-customize-btn').click();
    await page.waitForSelector('#customizeSheet.active');
    const sheet = await page.evaluate(() => {
      const select = document.getElementById('customizePreviewDensity');
      const label = select?.closest('.customize-row')?.querySelector('.customize-row__label')?.textContent?.trim() || '';
      const options = [...(select?.options || [])].map((o) => ({ value: o.value, label: o.textContent.trim(), selected: o.selected }));
      const firstCard = document.querySelector('#customizeList input[data-customize-card]');
      return {
        exists: !!select,
        label,
        options,
        beforeCards: !!select && !!firstCard && (select.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
        height: select?.getBoundingClientRect().height || 0,
      };
    });
    ok(sheet.exists && sheet.label === 'Home preview' && sheet.beforeCards && sheet.height >= 44,
      'Customize Home places Home preview above the card switches with a 44px control');
    ok(sheet.options.length === 2 && sheet.options[0].label === 'Standard · 3 exercises' && sheet.options[1].label === 'Compact · 2 exercises'
      && sheet.options[0].selected, 'Home preview offers the exact Standard and Compact labels');
    const select = page.locator('#customizePreviewDensity');
    await select.focus();
    await select.selectOption('compact');
    await page.waitForTimeout(120);
    const compact = await page.evaluate((key) => {
      const s = JSON.parse(localStorage.getItem(key));
      return {
        stored: s.settings?.ui?.home?.previewDensity,
        ui: s.settings?.ui,
        weeks: s.weeks,
        rows: [...document.querySelectorAll('#view-home .today-card__preview-row')].filter((el) => getComputedStyle(el).display !== 'none').length,
        focus: document.activeElement?.id,
        value: document.getElementById('customizePreviewDensity')?.value,
      };
    }, STORAGE_KEY);
    ok(compact.stored === 'compact', 'choosing Compact persists settings.ui.home.previewDensity only');
    const { previewDensity, ...otherHome } = compact.ui.home;
    ok(JSON.stringify({ ...compact.ui, home: otherHome }) === JSON.stringify(initial.ui)
      && JSON.stringify(compact.weeks) === JSON.stringify(initial.weeks),
      'choosing Compact preserves the original Home/Progress siblings and training records');
    ok(compact.rows === 2 && compact.focus === 'customizePreviewDensity' && compact.value === 'compact',
      `Home re-renders behind the sheet to two rows while focus stays on the control (${compact.rows}/${compact.focus})`);
    await page.locator('#customizeSheet [data-action="close-customize"]').click();
    await page.waitForFunction(() => document.getElementById('customizeSheet')?.getAttribute('aria-hidden') === 'true');
    ok(await page.evaluate(() => document.activeElement?.classList?.contains('home-customize-btn') || document.activeElement?.classList?.contains('home-customize-btn')),
      'closing Customize returns focus to the invoking control');

    // Changing density while expanded preserves the open list; collapse uses the new limit.
    let disclosure = page.locator('#view-home .today-card__show-all');
    await disclosure.click();
    await page.waitForTimeout(80);
    await page.locator('.home-customize-btn').click();
    await page.waitForSelector('#customizeSheet.active');
    await page.locator('#customizePreviewDensity').selectOption('standard');
    await page.waitForTimeout(120);
    const expandedStillOpen = await page.locator('#view-home .today-card__preview-row:visible').count();
    ok(expandedStillOpen === 5, `changing density preserves an open list (${expandedStillOpen} rows)`);
    await page.locator('#customizeSheet [data-action="close-customize"]').click();
    await page.waitForTimeout(100);
    disclosure = page.locator('#view-home .today-card__show-all');
    await disclosure.click();
    await page.waitForTimeout(80);
    ok(await page.locator('#view-home .today-card__preview-row:visible').count() === 3,
      'collapsing after a density change uses the saved standard limit');

    // Online reload keeps the saved choice; new day/fresh launch starts collapsed.
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#view-home.active .today-card');
    const reloaded = await page.evaluate((key) => ({
      stored: JSON.parse(localStorage.getItem(key) || '{}').settings?.ui?.home?.previewDensity,
      rows: [...document.querySelectorAll('#view-home .today-card__preview-row')].filter((el) => getComputedStyle(el).display !== 'none').length,
    }), STORAGE_KEY);
    ok(reloaded.stored === 'standard' && reloaded.rows === 3, 'online reload preserves the saved Standard limit');
    await page.locator('.home-customize-btn').click();
    await page.waitForSelector('#customizeSheet.active');
    await page.locator('#customizePreviewDensity').selectOption('compact');
    await page.waitForTimeout(120);
    await page.locator('#customizeSheet [data-action="close-customize"]').click();
    await page.waitForTimeout(100);

    // Wait for the installed worker, then reload offline with Compact.
    await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller), null, { timeout: 30000 }).catch(() => {});
    const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker?.controller));
    if (controlled) {
      await context.setOffline(true);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#view-home.active .today-card', { timeout: 60000 });
      await page.waitForTimeout(150);
      const offline = await page.evaluate(() => ({
        rows: [...document.querySelectorAll('#view-home .today-card__preview-row')].filter((el) => getComputedStyle(el).display !== 'none').length,
        stored: JSON.parse(localStorage.getItem('hybrid_engine_v2_state') || '{}').settings?.ui?.home?.previewDensity,
      }));
      ok(offline.stored === 'compact' && offline.rows === 2, 'offline reload keeps Compact and its two-exercise preview');
      await page.locator('.home-customize-btn').click();
      await page.waitForSelector('#customizeSheet.active');
      await page.locator('#customizePreviewDensity').selectOption('standard');
      await page.waitForTimeout(150);
      ok(await page.evaluate(() => JSON.parse(localStorage.getItem('hybrid_engine_v2_state') || '{}').settings?.ui?.home?.previewDensity) === 'standard',
        'changing the choice while offline saves locally');
      await page.locator('#customizeSheet [data-action="close-customize"]').click();
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#view-home.active .today-card', { timeout: 60000 });
      await page.waitForTimeout(150);
      ok(await page.locator('#view-home .today-card__preview-row:visible').count() === 3,
        'the offline choice survives another offline reload');
      await context.setOffline(false);
    } else {
      ok(false, 'the installed worker controls the page before the offline reload');
    }

    // Reset to default restores Standard and clears the explicit field.
    await page.locator('.home-customize-btn').click();
    await page.waitForSelector('#customizeSheet.active');
    await page.locator('#customizePreviewDensity').selectOption('compact');
    await page.waitForTimeout(120);
    await page.locator('#customizeSheet [data-action="reset-customize"]').click();
    await page.waitForTimeout(150);
    const reset = await page.evaluate((key) => {
      const s = JSON.parse(localStorage.getItem(key) || '{}');
      return {
        has: 'previewDensity' in (s.settings?.ui?.home || {}),
        homeHidden: s.settings?.ui?.home?.hidden,
        progress: s.settings?.ui?.progress,
        select: document.getElementById('customizePreviewDensity')?.value,
        rows: [...document.querySelectorAll('#view-home .today-card__preview-row')].filter((el) => getComputedStyle(el).display !== 'none').length,
      };
    }, STORAGE_KEY);
    ok(!reset.has && reset.select === 'standard' && reset.rows === 3,
      `Reset restores Standard and clears the explicit choice (${JSON.stringify(reset)})`);

    ok(reset.homeHidden?.length === 0 && JSON.stringify(reset.progress) === JSON.stringify(initial.ui.progress),
      'Home Reset restores Home visibility defaults and preserves Progress preferences');

    // Failed save surfaces failure feedback and keeps the prior saved choice.
    await page.evaluate(() => { window.__v7OriginalSetItem = Storage.prototype.setItem; });
    await page.locator('#customizePreviewDensity').selectOption('compact');
    await page.waitForTimeout(120);
    const priorCompact = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || '{}').settings?.ui?.home?.previewDensity, STORAGE_KEY);
    await page.evaluate(() => {
      Storage.prototype.setItem = function setItem() { throw new Error('QuotaExceededError'); };
    });
    await page.locator('#customizePreviewDensity').focus();
    await page.locator('#customizePreviewDensity').selectOption('standard');
    await page.waitForTimeout(250);
    const failed = await page.evaluate((key) => ({
      stored: JSON.parse(localStorage.getItem(key) || '{}').settings?.ui?.home?.previewDensity,
      select: document.getElementById('customizePreviewDensity')?.value,
      errorVisible: (() => { const e = document.querySelector('[data-diagnostic="previewDensity"]'); return !!e && !e.hidden && e.getBoundingClientRect().height > 0; })(),
      errorText: document.querySelector('[data-diagnostic="previewDensity"]')?.textContent?.trim() || '',
      focus: document.activeElement?.id,
      rows: [...document.querySelectorAll('#view-home .today-card__preview-row')].filter((el) => getComputedStyle(el).display !== 'none').length,
    }), STORAGE_KEY);
    ok(failed.stored === 'compact' && failed.select === 'compact' && failed.rows === 2,
      `failed save keeps the prior saved choice and surface (${failed.stored}/${failed.select}/${failed.rows})`);
    ok(failed.errorVisible && /save Home preview/i.test(failed.errorText),
      'failed save surfaces failure feedback next to the control');
    ok(failed.focus === 'customizePreviewDensity', 'failed save leaves focus on the control');
    await page.locator('#customizeSheet [data-action="reset-customize"]').click();
    ok(await page.locator('#customizePreviewDensity').inputValue() === 'compact'
      && await page.locator('#view-home .today-card__preview-row:visible').count() === 2,
      'failed Reset restores the saved Compact choice and preview');
    await page.evaluate(() => { Storage.prototype.setItem = window.__v7OriginalSetItem; });
    await page.locator('#customizePreviewDensity').selectOption('standard');
    await page.waitForTimeout(150);
    ok(await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || '{}').settings?.ui?.home?.previewDensity, STORAGE_KEY) === 'standard',
      'the control saves again once storage recovers');
    await context.close();
  }

  // 320/390 at 200% text: the preview label/control stack cleanly and stay readable.
  for (const width of [320, 390]) {
    const seed = seedState();
    const { context, page } = await openPage(seed, { surface: 'home', width, height: 844 });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(200);
    await page.locator('.home-customize-btn').click();
    await page.waitForSelector('#customizeSheet.active');
    // The sheet slides up over 300 ms. Measuring at a fixed 120 ms can catch it
    // mid-transition under CI load, when the select still sits below the
    // viewport; wait for the real transition before reading geometry.
    await page.evaluate(() => Promise.all(
      document.getElementById('customizeSheet').getAnimations().map((animation) => animation.finished.catch(() => {})),
    ));
    await page.waitForTimeout(120);
    const layout = await page.evaluate(() => {
      const sheet = document.getElementById('customizeSheet');
      const list = document.getElementById('customizeList');
      const row = list.querySelector('.customize-row--preview');
      const copy = row.querySelector('.customize-row__copy');
      const label = copy.querySelector('.customize-row__label');
      const note = copy.querySelector('.customize-row__note');
      const select = document.getElementById('customizePreviewDensity');
      const lr = list.getBoundingClientRect();
      const cr = copy.getBoundingClientRect();
      const sel = select.getBoundingClientRect();
      return {
        stacked: sel.top >= cr.bottom - 1,
        copyFits: cr.left >= lr.left - 1 && cr.right <= lr.right + 1
          && copy.scrollWidth <= copy.clientWidth + 1,
        selectFits: sel.left >= lr.left - 1 && sel.right <= lr.right + 1
          && sel.bottom <= innerHeight + 1 && sel.height >= 44,
        labelStacked: label.getBoundingClientRect().bottom <= note.getBoundingClientRect().top + 1,
        textShown: select.selectedOptions[0]?.textContent?.trim() === 'Standard · 3 exercises',
        fontSize: parseFloat(getComputedStyle(select).fontSize),
        noScroll: list.scrollWidth <= list.clientWidth + 1
          && document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      };
    });
    ok(layout.stacked && layout.copyFits && layout.selectFits && layout.labelStacked
      && layout.textShown && layout.fontSize >= 24 && layout.noScroll,
      `${width}/200%: Home preview stacks the label and control without clipping (${JSON.stringify(layout)})`);
    await context.close();
  }

  console.log(`\nV7 checks complete.`);
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}


if (failures.length) {
  console.error(`\nV7 Home/Train browser check failed (${failures.length}).`);
  process.exit(1);
}
console.log('\nV7 Home/Train browser check passed.');
