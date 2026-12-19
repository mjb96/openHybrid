// Home Today-card browser contract:
// - the header leads with the calendar day, one session context, and one-way Start
//   (no duplicate Workout quick action);
// - one primary action in the first decision surface;
// - calendar-day routing, including resume/review/rest/no-plan states;
// - no horizontal overflow and 44px controls at narrow mobile widths.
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
const STORAGE_KEY = 'hybrid_engine_v2_state';
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml',
};

const server = createServer(async (req, res) => {
  try {
    if ((req.url || '').split('?')[0] === '/favicon.ico') {
      res.writeHead(204); res.end(); return;
    }
    const rel = (req.url || '/') === '/'
      ? 'index.html'
      : decodeURIComponent((req.url || '').split('?')[0]).replace(/^\//, '');
    const file = path.resolve(ROOT, rel);
    if (!file.startsWith(`${ROOT}${path.sep}`) && file !== path.join(ROOT, 'index.html')) throw new Error('unsafe path');
    res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = /** @type {import('node:net').AddressInfo} */ (server.address()).port;
const BASE = `http://127.0.0.1:${port}`;

const browser = await chromium.launch({ headless: true, executablePath });
const failures = [];
const ok = (condition, label) => {
  if (condition) console.log(`  ok · ${label}`);
  else { failures.push(label); console.error(`FAIL: ${label}`); }
};

// PINNED, not read from the clock. Two things went wrong while these dates came
// from `new Date()`: the browser context declared no timezone, so node and the
// page could disagree about which calendar day it was, and a run that crossed
// midnight computed the fixture for one day and asserted against another.
const TZ = 'Australia/Sydney';
const todayISO = '2026-08-03';   // a Monday in Australia/Sydney
const CLOCK = Date.parse(`${todayISO}T09:00:00+10:00`);
const now = new Date(CLOCK);
// Noon UTC so the weekday cannot shift with the host's timezone.
const todayDay = DAY_KEYS[new Date(`${todayISO}T12:00:00Z`).getUTCDay()];
const otherDay = DAY_KEYS[(DAY_KEYS.indexOf(todayDay) + 6) % 7];
const yesterdayISO = new Date(Date.parse(`${todayISO}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
const lastWeekISO = new Date(Date.parse(`${todayISO}T12:00:00Z`) - 7 * 86400000).toISOString().slice(0, 10);
const oldTrainingISO = new Date(Date.parse(`${todayISO}T12:00:00Z`) - 60 * 86400000).toISOString().slice(0, 10);

function program(restToday = false) {
  return {
    id: 'today_card_test',
    name: 'Today Card Test',
    totalWeeks: 4,
    days: Object.fromEntries(DAY_KEYS.map((day) => [day, restToday && day === todayDay
      ? { title: 'Rest Day', lifts: [], runs: 'Rest', desc: '' }
      : { title: `${day === todayDay ? 'Today' : day.toUpperCase()} Strength`, lifts: ['EZ-Bar Curl'], runs: 'Rest', desc: '' }])),
    weeklyVolModifiers: { '1': { sets: 2, reps: 8, intensityLabel: 'Working Sets' } },
  };
}

const LONG_WORKOUT = ['EZ-Bar Curl', 'Barbell Bench Press', 'Barbell Row', 'Overhead Press', 'Back Squat', 'Romanian Deadlift'];

function fixture({ state = 'ready', theme = 'dark', hideWeekStrip = false, pastWeek = false, backupNudge = false, longWorkout = false } = {}) {
  const testProgram = program(state === 'rest');
  if (state === 'run_only') testProgram.days[todayDay] = { title: 'Easy Run', lifts: [], runs: 'Easy 5 km', desc: '' };
  if (longWorkout) testProgram.days[todayDay].lifts = [...LONG_WORKOUT];
  const lifts = Object.fromEntries(DAY_KEYS.map((day) => [
    day,
    testProgram.days[day].lifts.length
      ? Object.fromEntries(testProgram.days[day].lifts.map((name) => [name, [{ w: '', r: '8', c: false }, { w: '', r: '8', c: false }]]))
      : {},
  ]));
  const week = {
    activationId: 'act_today', programId: testProgram.id,
    dates: {}, sessionStatus: {}, sessionSummary: {},
    lifts, liftOrder: {}, liftMeta: {}, runs: {}, runSessions: {},
    notes: {}, gymRpe: {}, bodyWeight: {}, gymStats: {},
  };

  if (state === 'in_progress' || state === 'completed') {
    week.lifts[todayDay]['EZ-Bar Curl'][0] = { w: '25', r: '8', c: true };
    week.dates[todayDay] = todayISO;
    week.sessionStatus[todayDay] = state === 'completed' ? 'finished' : 'in_progress';
    if (state === 'completed') {
      week.lifts[todayDay]['EZ-Bar Curl'][1] = { w: '25', r: '8', c: true };
      week.sessionSummary[todayDay] = { plannedSets: 2, completedSets: 2, adherencePct: 100 };
    }
  }
  if (state === 'unresolved') {
    week.lifts[otherDay]['EZ-Bar Curl'][0] = { w: '25', r: '8', c: true };
    week.dates[otherDay] = yesterdayISO;
    week.sessionStatus[otherDay] = 'in_progress';
  }

  // A deterministic HIGH overtraining assessment: the load metrics are
  // recomputed on boot from the dated timeline (not read from a seeded field),
  // so seed the dates those EWMAs need — a hard weekend + today, against a
  // moderate month — and let the product's own recompute produce the warning.
  const dayOffset = (days) => new Date(Date.parse(`${todayISO}T12:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
  let warningWeeks = {};
  if (state === 'warning') {
    // Seed the EWMAs through the weekend (150 minutes at RPE 10 on both days),
    // not through today: a run/strength session today would make the Today card
    // in-progress, and the acceptance case is a READY day with a warning.
    warningWeeks = {
      // One older loaded day extends the dated baseline beyond 28 observed days
      // (M1.4): the heavy weekend + moderate month still stacks ACWR spike and
      // deep fatigue into the high-risk warning this Home layout exercises.
      'arch:warn:0': {
        activationId: 'warn', programId: testProgram.id,
        dates: { mon: dayOffset(-30) },
        lifts: {}, runSessions: {}, gymRpe: { mon: '5' }, gymStats: { mon: { time: '60' } },
      },
      'arch:warn:1': {
        activationId: 'warn', programId: testProgram.id,
        dates: { sat: dayOffset(-2), sun: dayOffset(-1) },
        lifts: {}, runSessions: {}, gymRpe: { sat: '10', sun: '10' },
        gymStats: { sat: { time: '150' }, sun: { time: '150' } },
      },
      ...Object.fromEntries([2, 3, 4].map((n) => [`arch:warn:${n}`, {
        activationId: 'warn', programId: testProgram.id,
        dates: { mon: dayOffset(-7 * (n - 1) - 1), wed: dayOffset(-7 * (n - 1) - 3), fri: dayOffset(-7 * (n - 1) - 5) },
        lifts: {}, runSessions: {},
        gymRpe: { mon: '5', wed: '5', fri: '5' },
        gymStats: { mon: { time: '60' }, wed: { time: '60' }, fri: { time: '60' } },
      }])),
    };
  }

  return {
    schemaVersion: 5,
    currentWeek: '1',
    activeProgramId: state === 'no_plan' ? 'missing_program' : testProgram.id,
    activeActivationId: 'act_today',
    weekStartedAt: now.toISOString(),
    activations: [{ id: 'act_today', programId: testProgram.id, startWeek: 1, status: 'active', startedAt: now.toISOString() }],
    settings: { sex: 'male',
      name: 'Browser', theme, onboardingComplete: true,
      weightUnit: 'kg', distanceUnit: 'km', weekStartDay: 'mon',
      fitnessGoal: 'hybrid', fitnessLevel: 'intermediate', equipmentTier: 'gym',
      ...(hideWeekStrip ? { ui: { home: { hidden: ['weekStrip'] }, progress: { hidden: [] } } } : {}),
    },
    customPrograms: [testProgram],
    weeks: {
      '1': week,
      ...warningWeeks,
      ...(pastWeek || backupNudge ? {
        'arch:old:1': {
          activationId: 'old', programId: testProgram.id,
          dates: { mon: backupNudge ? oldTrainingISO : lastWeekISO },
          lifts: { mon: { 'EZ-Bar Curl': [{ w: '20', r: '10', c: true }] } },
          runs: {}, runSessions: {}, sessionStatus: {}, sessionSummary: {}, gymStats: {},
          liftOrder: {}, liftMeta: {}, notes: {}, gymRpe: {}, bodyWeight: {},
        },
      } : {}),
    },
    ...(backupNudge ? {
      // A 20-day-old manual backup with 60 days of history: the one state Home
      // is allowed to remind about (browser/PWA, where export is the only path).
      lastBackupAt: new Date(Date.parse(`${todayISO}T12:00:00Z`) - 20 * 86400000).toISOString(),
      backupNudgeDismissedAt: null,
    } : {}),
    loadMetrics: { atl: 0, ctl: 0 },
    healthConnect: { connected: true, hrv: [], restingHR: [], sleep: [{ date: todayISO, totalHours: 6.2 }], steps: [], vo2max: [] },
    wellnessLog: [{ date: todayISO, mood: 4, soreness: 2 }], bodyWeightLog: [],
    programLibrary: { bookmarks: [], completions: [], recentlyViewed: [], personalRatings: {}, activeFilters: {} },
    hybridScore: { history: [], xp: 0, lastRecordedDate: null },
  };
}

/**
 * TI2 coaching states. A separate seed keeps the long-standing Home matrix
 * fixture (no prior evidence) untouched while exercising each real route.
 * @param {'missed'|'return'|'effortLong'|'none'} mode
 * @param {string} theme
 */
function coachingState(mode, theme = 'dark') {
  const longLift = 'CableCrossoverVariationWithExtremeGripAndRangeXYZQ';
  const set = (w, r, extra = {}) => ({ c: true, w: String(w), r: String(r), ...extra });
  const week = (dates, lifts) => ({
    activationId: 'act_coach', programId: 'coach_test',
    dates, lifts,
    sessionStatus: Object.fromEntries(Object.keys(lifts).map((day) => [day, 'finished'])),
    runs: {}, runSessions: {}, gymStats: {}, liftMeta: {}, notes: {}, bodyWeight: {},
  });
  const program = {
    id: 'coach_test',
    name: 'TI2 Coaching Test',
    totalWeeks: 12,
    days: {
      mon: mode === 'missed'
        ? { title: 'Upper', lifts: ['Bench Press'], runs: 'Rest', desc: 'Bench Press (4x5)' }
        : { title: 'Rest', lifts: [], runs: 'Rest', desc: '' },
      tue: { title: 'Rest', lifts: [], runs: 'Rest', desc: '' },
      wed: mode === 'missed'
        ? { title: 'Lower', lifts: ['Back Squat'], runs: 'Rest', desc: 'Back Squat (4x5)' }
        : { title: 'Rest', lifts: [], runs: 'Rest', desc: '' },
      thu: { title: 'Rest', lifts: [], runs: 'Rest', desc: '' },
      fri: {
        title: 'Upper',
        lifts: [mode === 'effortLong' ? longLift : 'Bench Press'],
        runs: 'Rest',
        desc: `Bench Press (4x5)`,
      },
      sat: { title: 'Rest', lifts: [], runs: 'Rest', desc: '' },
      sun: { title: 'Rest', lifts: [], runs: 'Rest', desc: '' },
    },
    weeklyVolModifiers: Object.fromEntries(Array.from({ length: 12 }, (_, index) => [
      String(index + 1), { sets: 4, reps: 5, intensityLabel: 'Working Sets' },
    ])),
  };
  const weeks = mode === 'none' ? { '3': week({}, {}) } : mode === 'missed' ? {
    '1': week({ fri: '2026-11-06' }, { fri: { 'Bench Press': [set(100, 4), set(100, 4), set(100, 4), set(100, 4)] } }),
    '2': week({ mon: '2026-11-09', wed: '2026-11-11' }, {
      mon: { 'Bench Press': [set(100, 4), set(100, 4), set(100, 4), set(100, 4)] },
      wed: { 'Back Squat': [set(120, 4), set(120, 4), set(120, 4), set(120, 4)] },
    }),
    '3': week({}, {}),
  } : mode === 'effortLong' ? {
    '4': week({ fri: '2026-11-06' }, { fri: { [longLift]: [
      set(50, 8, { rir: '0' }), set(50, 8, { rir: '1' }), set(50, 8), set(50, 8, { rir: '3' }),
    ] } }),
    '5': week({ fri: '2026-11-13' }, { fri: { [longLift]: [
      set(50, 8, { rir: '1' }), set(50, 8, { rir: '1' }), set(50, 8), set(50, 8),
    ] } }),
    '6': week({}, {}),
  } : {
    '1': week({ fri: '2026-10-16' }, { fri: { 'Bench Press': [set(100, 5), set(100, 5), set(100, 5), set(100, 5)] } }),
    '3': week({}, {}),
  };
  return {
    schemaVersion: 5,
    currentWeek: mode === 'effortLong' ? '6' : '3',
    activeProgramId: 'coach_test',
    activeActivationId: 'act_coach',
    weekStartedAt: '2026-11-16',
    activations: [{ id: 'act_coach', programId: 'coach_test', startWeek: 1, status: 'active' }],
    settings: { sex: 'male',
      name: 'Coaching', theme, onboardingComplete: true,
      weightUnit: 'kg', distanceUnit: 'km', weekStartDay: 'mon',
      fitnessGoal: 'hybrid', fitnessLevel: 'intermediate', equipmentTier: 'gym',
    },
    customPrograms: [program],
    weeks,
    loadMetrics: { atl: 0, ctl: 0 },
    hybridScore: { history: [], xp: 0 },
    programLibrary: { bookmarks: [], completions: [], recentlyViewed: [], personalRatings: {}, activeFilters: {} },
    bodyWeightLog: [], bodyMeasurements: [], wellnessLog: [],
  };
}

const COACH_CLOCK = Date.parse('2026-11-20T09:00:00+11:00');

async function openState({ state, theme = 'dark', width = 390, height = 844, hideWeekStrip = false, pastWeek = false, backupNudge = false, longWorkout = false, customState = null, clockMs = CLOCK }) {
  const context = await createBrowserContext(browser, { viewport: { width, height }, timezoneId: TZ });
  const seed = customState || fixture({ state, theme, hideWeekStrip, pastWeek, backupNudge, longWorkout });
  await context.addInitScript(([key, value]) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, value);
  }, [STORAGE_KEY, JSON.stringify(seed)]);
  await context.addInitScript(pinClock, clockMs);
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  if (state === 'no_plan' && !customState) await page.locator('#view-program.active').waitFor();
  else await page.locator('.today-card').waitFor();
  return { context, page };
}

/** The Today card's text must be fully readable and its action above the nav. */
async function todayFit(page, label, { requirePrimary = true } = {}) {
  const fit = await page.evaluate(() => {
    const card = document.querySelector('.today-card');
    if (!card) return { missing: true };
    const clipped = [...card.querySelectorAll('.today-card__title, .today-card__meta, .today-card__preview--workout, .today-card__preview--workout .today-card__preview-name, .today-card__preview--workout .today-card__preview-target, .today-card__readiness, .today-card__show-all, .today-card__options, .today-card__option')]
      .filter((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || !el.getClientRects().length) return false;
        return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
      })
      .map((el) => ({ className: String(el.className), text: (el.textContent || '').trim().slice(0, 60) }));
    const rect = card.getBoundingClientRect();
    const nav = document.querySelector('.bottom-nav')?.getBoundingClientRect();
    const primary = document.querySelector('#homePrimaryCta');
    const primaryRect = primary?.getBoundingClientRect();
    return {
      clipped,
      bottom: Math.round(rect.bottom),
      navTop: Math.round(nav?.top || innerHeight),
      primaryVisible: !!primaryRect && primaryRect.height > 0 && primaryRect.bottom <= (nav?.top || innerHeight),
    };
  });
  ok(!fit.missing, `${label}: Today card exists`);
  if (fit.missing) return;
  ok(fit.clipped.length === 0, `${label}: Today text is not clipped (${JSON.stringify(fit.clipped)})`);
  if (requirePrimary) ok(fit.primaryVisible, `${label}: the primary action is above the bottom nav`);
  return fit;
}

try {
  for (const theme of ['dark', 'light']) {
    for (const width of [320, 390, 412]) {
      const { context, page } = await openState({ state: 'ready', theme, width });
      const layout = await page.evaluate(() => {
        const card = document.querySelector('.today-card');
        const primary = document.querySelector('.today-card__primary');
        const secondary = document.querySelector('.today-card__secondary');
        const cardRect = card?.getBoundingClientRect();
        const meta = document.querySelector('.home-header-meta');
        const metaRect = meta?.getBoundingClientRect();
        const insight = document.getElementById('homeInsightCard');
        const todayMount = document.getElementById('homeTodayCard');
        return {
          state: card?.getAttribute('data-today-state'),
          inSessionCol: !!card?.closest('.v7-session-col'),
          weekSeparate: !!document.getElementById('homeWeekStrip') && !card?.closest('#homeWeekStrip'),
          collapsed: !!card?.classList.contains('is-collapsed'),
          primaryCount: card?.querySelectorAll('.today-card__primary').length || 0,
          previewRows: card?.querySelectorAll('.today-card__preview-row').length || 0,
          previewText: card?.querySelector('.today-card__preview')?.textContent?.replace(/\s+/g, ' ').trim() || '',
          compactPreview: card?.querySelector('.today-card__preview--workout')?.innerText?.replace(/\s+/g, ' ').trim() || '',
          compactPreviewVisible: (card?.querySelector('.today-card__preview--workout')?.getBoundingClientRect().height || 0) > 0,
          primaryBeforePreview: primary?.getBoundingClientRect().bottom <= card?.querySelector('.today-card__preview--workout')?.getBoundingClientRect().top,
          cardWithinViewport: !!cardRect && cardRect.left >= 0 && cardRect.right <= innerWidth && cardRect.bottom <= innerHeight,
          headline: document.getElementById('homeWeekBlockIndicator')?.textContent?.trim() || '',
          headerFits: !!metaRect && metaRect.left >= 0 && metaRect.right <= innerWidth,
          primaryHeight: primary?.getBoundingClientRect().height || 0,
          primaryBeforeRail: primary?.getBoundingClientRect().bottom <= document.getElementById('homeWeekDays').getBoundingClientRect().top,
          actionsBeforeMetrics: document.getElementById('homeQuickActions').compareDocumentPosition(document.getElementById('homeHybridSection')) & Node.DOCUMENT_POSITION_FOLLOWING,
          secondaryHeight: secondary?.getBoundingClientRect().height || 0,
          inFocusCards: document.querySelectorAll('#strengthBarChart, #runBarChart, #homeInFocus').length,
          glanceGrids: document.querySelectorAll('#glanceGrid').length,
          insightBeforeQuickActions: !!(insight && (insight.compareDocumentPosition(document.getElementById('homeQuickActions')) & Node.DOCUMENT_POSITION_FOLLOWING)),
          insightAfterRecovery: !!(insight && (document.getElementById('homeRecovery')?.compareDocumentPosition(insight) & Node.DOCUMENT_POSITION_FOLLOWING)),
          insightAfterToday: !!(insight && todayMount
            && (todayMount.compareDocumentPosition(insight) & Node.DOCUMENT_POSITION_FOLLOWING)),
          insightVisible: !!insight && !insight.hidden,
          insightHeight: insight?.getBoundingClientRect().height || 0,
          insightChips: (() => {
            const chips = [...document.querySelectorAll('#homeInsightCard .home-insight__chip')];
            return {
              count: chips.length,
              labels: chips.map((chip) => chip.textContent.trim()),
              heights: chips.map((chip) => Math.round(chip.getBoundingClientRect().height)),
              insideGroup: !!document.querySelector('#homeInsightCard [role="group"][aria-label="Ask the coach"]'),
            };
          })(),
          readiness: (() => {
            const row = document.querySelector('#homeReadiness .today-card__readiness');
            if (!row) return null;
            const box = row.getBoundingClientRect();
            const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
            return {
              text: row.textContent.replace(/\s+/g, ' ').trim(),
              aria: row.getAttribute('aria-label') || '',
              height: Math.round(box.height),
              reachable: !!hit && (row === hit || row.contains(hit)),
            };
          })(),
          nextUp: document.getElementById('homeWeekNext')?.textContent?.trim() || '',
          nextUpVisible: (document.getElementById('homeWeekNext')?.getBoundingClientRect().height || 0) > 0,
          metaText: card?.querySelector('.today-card__meta')?.textContent?.trim() || '',
          weekLogged: document.getElementById('homeWeekCount')?.textContent?.trim() || '',
          weekFinished: document.getElementById('homeWeekFinished')?.textContent?.trim() || '',
          weekLoggedHidden: document.getElementById('homeWeekCount').hidden,
          weekFinishedVisible: !document.getElementById('homeWeekFinished').hidden,
          // The range used to ellipsize to "23 Nov – …" at 320 once the two
          // basis badges shared its row.
          weekRangeClipped: (() => {
            const range = document.getElementById('homeWeekRange');
            return !!range && range.scrollWidth > range.clientWidth + 1;
          })(),
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
      ok(layout.state === 'ready', `${theme} ${width}px renders ready state`);
      ok(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),? \d{1,2} [A-Z][a-z]+$/.test(layout.headline), `${theme} ${width}px headline is the calendar day (got "${layout.headline}")`);
      ok(!/^Week \d/.test(layout.headline), `${theme} ${width}px headline never claims a program week`);
      ok(layout.headerFits, `${theme} ${width}px keeps the dated header inside the viewport`);
      ok(layout.inSessionCol && layout.weekSeparate, `${theme} ${width}px renders the session sheet separately from the week panel`);
      ok(layout.primaryBeforeRail, `${theme} ${width}px puts the primary action before the calendar`);
      ok(layout.primaryBeforePreview, `${theme} ${width}px puts the primary action before the quiet exercise rows`);
      ok(layout.actionsBeforeMetrics, `${theme} ${width}px keeps quick actions before secondary metrics`);
      ok(layout.insightBeforeQuickActions && layout.insightAfterRecovery && layout.insightAfterToday, `${theme} ${width}px keeps coaching after the session and recovery, before quiet quick actions`);
      ok(layout.insightVisible && layout.insightHeight >= 44, `${theme} ${width}px renders the coach line at 44px or taller`);
      ok(layout.insightChips.count === 2 && layout.insightChips.insideGroup, `${theme} ${width}px offers both ask-the-coach chips in one named group`);
      ok(layout.insightChips.labels.includes('Train today?') && layout.insightChips.labels.includes('How recovered am I?'), `${theme} ${width}px names the coach questions (${layout.insightChips.labels.join(' · ')})`);
      ok(layout.insightChips.heights.every((h) => h >= 44), `${theme} ${width}px coach chips meet 44px (${layout.insightChips.heights.join(', ')})`);

      // Ask the coach is deterministic: a real answer from the same model, not
      // a dead control. The delivered chips lost their host when the briefing
      // card left Home, so this pins the return path.
      await page.getByRole('button', { name: 'Train today?' }).click();
      const answered = await page.evaluate(() => {
        const el = document.getElementById('coachAnswer');
        return {
          hidden: !!el?.hidden,
          text: el?.textContent?.trim() || '',
          live: el?.getAttribute('aria-live') || '',
        };
      });
      ok(!answered.hidden && answered.text.length > 20, `${theme} ${width}px answers "Train today?" (${answered.text})`);
      ok(answered.live === 'polite', `${theme} ${width}px announces the coach answer`);
      ok(layout.collapsed, `${theme} ${width}px starts the ready day compact`);
      ok(layout.primaryCount === 1, `${theme} ${width}px has exactly one Today primary action`);
      ok(layout.primaryHeight >= 48, `${theme} ${width}px Start meets 48px touch target while collapsed`);
      ok(layout.previewRows === 1, `${theme} ${width}px previews today's one lift`);
      ok(/EZ-Bar Curl/.test(layout.previewText) && /2 × 8/.test(layout.previewText), `${theme} ${width}px preview shows the lift and target (${layout.previewText})`);
      ok(layout.compactPreviewVisible && /EZ-Bar Curl 2 × 8/.test(layout.compactPreview), `${theme} ${width}px keeps a compact preview in the collapsed row (${layout.compactPreview})`);
      ok(/1 exercise · 2 sets/.test(layout.metaText), `${theme} ${width}px states what today costs (${layout.metaText})`);
      ok(layout.nextUpVisible && /^Next up: /.test(layout.nextUp), `${theme} ${width}px names the next planned session (${layout.nextUp})`);
      // The readiness score used to hide in the detail block of a collapsed
      // card. It must be readable and reachable in the default state.
      ok(!!layout.readiness, `${theme} ${width}px shows the readiness row in Recovery & wellness`);
      if (layout.readiness) {
        ok(/^Readiness \d+/.test(layout.readiness.aria), `${theme} ${width}px names the readiness read ("${layout.readiness.aria}")`);
        ok(/Limited signal|Developing read|Ready|Moderate|Peak|Low|Rest Advised/.test(layout.readiness.text), `${theme} ${width}px states the readiness status (${layout.readiness.text})`);
        ok(layout.readiness.height >= 44, `${theme} ${width}px readiness row meets 44px`);
      }
      if (layout.readiness) {
        const readinessHit = await page.evaluate(() => {
          const row = document.querySelector('#homeReadiness .today-card__readiness');
          if (!row) return false;
          row.scrollIntoView({ block: 'center' });
          const box = row.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          const okHit = !!hit && (row === hit || row.contains(hit));
          window.scrollTo(0, 0);
          return okHit;
        });
        ok(readinessHit, `${theme} ${width}px readiness row is reachable and not covered`);
      }
      ok(layout.cardWithinViewport, `${theme} ${width}px keeps the complete Today decision in the first viewport`);
      ok(layout.inFocusCards === 0, `${theme} ${width}px removes the In Focus cards`);
      ok(layout.glanceGrids === 0, `${theme} ${width}px removes the repeated At-a-Glance grid`);
      ok(!layout.overflow, `${theme} ${width}px has no horizontal overflow`);
      ok(/^\d+ of \d+ logged$/.test(layout.weekLogged), `${theme} ${width}px rail names the logged basis ("${layout.weekLogged}")`);
      ok(/^\d+ of \d+ finished$/.test(layout.weekFinished), `${theme} ${width}px rail names the finished basis ("${layout.weekFinished}")`);
      ok(layout.weekLoggedHidden && layout.weekFinishedVisible, `${theme} ${width}px equal weekly counts show finished only`);
      ok(!layout.weekRangeClipped, `${theme} ${width}px shows the whole week range`);
      await todayFit(page, `${theme} ${width}px ready`);

      // V7: tapping a date selects it for inspection; it never toggles or
      // starts the workout. The session sheet keeps one explicit disclosure
      // only when there are undisplayed rows (this fixture's single lift fits).
      await page.locator('.home-week-day.is-today').click();
      const selected = await page.evaluate(() => {
        const card = document.querySelector('.today-card');
        const cell = document.querySelector('.home-week-day.is-today');
        const options = card?.querySelector('[data-action="workout-options"]');
        return {
          cellPressed: cell?.getAttribute('aria-pressed') === 'true',
          cellCurrent: cell?.getAttribute('aria-current') === 'date',
          collapsed: card?.classList.contains('is-collapsed'),
          noDisclosure: !card?.querySelector('[data-action="toggle-today-card"]'),
          optionsHeight: options?.getBoundingClientRect().height || 0,
          detail: document.getElementById('homeWeekDetail')?.textContent?.replace(/\s+/g, ' ').trim() || '',
          cardStable: !!document.querySelector('#homeTodayCard .today-card[data-today-state="ready"]'),
        };
      });
      ok(selected.cellPressed && selected.cellCurrent, `${theme} ${width}px selected today is pressed and marked as the current date`);
      ok(selected.collapsed && selected.noDisclosure, `${theme} ${width}px single-lift sheet needs no disclosure`);
      ok(selected.optionsHeight >= 44, `${theme} ${width}px Workout options meets 44px (${selected.optionsHeight}px)`);
      ok(/Today · Planned/.test(selected.detail) && /Today Strength/.test(selected.detail), `${theme} ${width}px today detail keeps status and title`);
      ok(selected.cardStable, `${theme} ${width}px selecting today keeps the session sheet stable`);
      await context.close();
    }
  }

  // A long workout must be expandable directly from Home, not truncated in
  // both the compact and expanded views. Test the same rows at default and
  // doubled text, and the existing heading/week-cell disclosure controls.
  for (const [width, theme, scale] of [[390, 'light', 1], [320, 'dark', 2]]) {
    const label = `${width}px ${theme} ${scale === 2 ? '200%' : 'default'} long workout`;
    const { context, page } = await openState({ state: 'ready', width, theme, height: scale === 2 ? 1100 : 844, longWorkout: true, pastWeek: true });
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const rowNames = () => page.locator('#homeTodayWorkoutList .today-card__preview-row:visible .today-card__preview-name').allTextContents();
    const persisted = () => page.evaluate((key) => JSON.stringify(JSON.parse(localStorage.getItem(key)).weeks), STORAGE_KEY);
    const before = await persisted();
    const show = page.getByRole('button', { name: 'Show all 6 exercises', exact: true });
    ok(JSON.stringify(await rowNames()) === JSON.stringify(LONG_WORKOUT.slice(0, 3)), `${label}: initially shows the first three exercises`);
    ok(await show.evaluate((el) => el.getBoundingClientRect().height >= 44 && el.getAttribute('aria-expanded') === 'false'), `${label}: an explicit 44px full-workout disclosure`);
    await show.click();
    const hide = page.getByRole('button', { name: 'Show fewer exercises', exact: true });
    ok(JSON.stringify(await rowNames()) === JSON.stringify(LONG_WORKOUT), `${label}: all six exercises appear in plan order`);
    ok((await page.locator('#homeTodayWorkoutList .today-card__preview-target:visible').allTextContents()).every((target) => target === '2 × 8'), `${label}: every exercise keeps its real prescription`);
    ok(await page.locator('#homeTodayWorkoutList .today-card__preview-detail:visible').count() > 0, `${label}: expanded view includes available last-time results`);
    ok(await hide.getAttribute('aria-expanded') === 'true' && await hide.getAttribute('aria-controls') === 'homeTodayWorkoutList' && await page.locator('.today-card [data-action="toggle-today-card"]').count() === 1 && await page.locator('.today-card__toggle').count() === 0, `${label}: one explicit disclosure controls the list`);
    ok(await page.locator('#view-home.active').count() === 1 && await page.locator('#homePrimaryCta').count() === 1, `${label}: stays on Home with one Start action`);
    await todayFit(page, label, { requirePrimary: false });
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${label}: no page-level horizontal overflow`);
    await hide.focus();
    await hide.click();
    ok((await rowNames()).length === 3 && await show.isVisible(), `${label}: collapses back to three exercises`);
    ok(await page.evaluate(() => document.activeElement?.getAttribute('data-action') === 'toggle-today-card'), `${label}: collapse keeps focus on the disclosure`);
    await page.locator('.home-week-day.is-today').click();
    ok((await rowNames()).length === 3 && await show.isVisible(), `${label}: selecting today leaves the full list collapsed`);
    await show.click();
    await page.locator('.home-week-day.is-today').click();
    ok((await rowNames()).length === 6, `${label}: selecting today does not collapse an open list`);
    ok(await persisted() === before, `${label}: expanding, collapsing and selecting never change stored training`);
    await context.close();
  }

  // ---- 200% text on the real Home: the rail scrolls, the range fits ----------
  {
    const { context, page } = await openState({ state: 'ready', width: 390, height: 1100 });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(450);
    const zoom = await page.evaluate(() => {
      const days = document.getElementById('homeWeekDays');
      const cells = [...(days?.querySelectorAll('.home-week-day') || [])];
      const labels = [...document.querySelectorAll('.nav-item > span:last-child')]
        .map((el) => el.getBoundingClientRect());
      const range = document.getElementById('homeWeekRange');
      const today = days?.querySelector('.home-week-day.is-today');
      const daysRect = days?.getBoundingClientRect();
      const todayRect = today?.getBoundingClientRect();
      return {
        scrolls: !!days && days.scrollWidth > days.clientWidth + 1,
        cellsOverlap: cells.some((cell, i) => i > 0
          && cell.getBoundingClientRect().left < cells[i - 1].getBoundingClientRect().right - 0.5),
        todayVisible: !!daysRect && !!todayRect
          && todayRect.left >= daysRect.left - 1 && todayRect.right <= daysRect.right + 1,
        rangeClipped: !!range && range.scrollWidth > range.clientWidth + 1,
        navOverlap: labels.some((rect, i) => i > 0 && rect.left < labels[i - 1].right - 0.5),
        navSizes: [...document.querySelectorAll('.nav-item')].map((el) => parseFloat(getComputedStyle(el).fontSize)),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
    ok(zoom.scrolls, '200% text: the seven-day rail becomes a horizontal scroller');
    ok(!zoom.cellsOverlap, '200% text: rail cells never overlap');
    ok(zoom.todayVisible, '200% text: today is scrolled into view');
    ok(!zoom.rangeClipped, '200% text: the week range is not clipped');
    ok(!zoom.navOverlap, '200% text: bottom-nav labels do not overlap');
    ok(zoom.navSizes.every((size) => size >= 12), `200% text: nav labels keep the 12px floor (${zoom.navSizes.join(', ')})`);
    ok(!zoom.overflow, '200% text: no page-level horizontal overflow');
    await context.close();
  }

  // ---- The safety escalation is ONE row; Today stays in the first screen ----
  // docs/UI_REVIEW.md #3: the expanded overtraining card was 342px tall at
  // 390x844, pushing the week strip to 459px and Today to 603px. The evidence,
  // advice and actions now live in a disclosure; the banner is one row and the
  // collapsed Today card stacks its action below the text so nothing ellipsises.
  for (const [width, scale] of [[320, 1], [390, 1], [390, 2]]) {
    const label = `${width}px ${scale === 2 ? '200%' : 'default'}`;
    const { context, page } = await openState({ state: 'warning', width, height: scale === 2 ? 1100 : 844 });
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForFunction(() => {
      const card = document.getElementById('homeOvertrainingCard');
      return !!card && card.style.display !== 'none' && card.getBoundingClientRect().height > 0;
    });
    await page.waitForTimeout(300);
    const before = await page.evaluate(() => {
      const card = document.getElementById('homeOvertrainingCard');
      const details = document.getElementById('homeOvertrainingDetails');
      const summary = card?.querySelector('.home-alert-summary');
      const desc = document.getElementById('homeOvertrainingDesc');
      const today = document.getElementById('homeTodayCard');
      const nav = document.querySelector('.bottom-nav');
      const nodes = [...document.querySelectorAll('#homeOvertrainingCard .home-alert-summary__title, #homeOvertrainingCard .home-alert-summary__sub, .today-card__title, .today-card__meta, .today-card__preview--workout')];
      const clipped = nodes.filter((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
      }).map((el) => ({ className: String(el.className), text: (el.textContent || '').trim().slice(0, 50) }));
      const text = (card?.textContent || '').toLowerCase();
      return {
        cardH: Math.round(card.getBoundingClientRect().height),
        summaryH: Math.round(summary.getBoundingClientRect().height),
        open: !!details?.open,
        descVisible: !!desc && desc.getBoundingClientRect().height > 0 && !details?.open === false,
        todayBottom: Math.round(today.getBoundingClientRect().bottom),
        navTop: Math.round(nav?.getBoundingClientRect().top || innerHeight),
        clipped,
        medicalMentions: (text.match(/medical/g) || []).length,
        signals: card?.querySelectorAll('.ot-signal').length || 0,
      };
    });
    ok(await page.locator('#homeInsightLine').isHidden(), `${label}: safety suppression hides the coach line`);
    ok(before.cardH <= (scale === 1 ? 80 : 200), `${label}: the safety banner is one row (${before.cardH}px)`);
    ok(before.summaryH >= 44, `${label}: the safety summary is a real target (${before.summaryH}px)`);
    ok(!before.open, `${label}: the evidence starts collapsed`);
    ok(!before.descVisible, `${label}: the advice is not visible while collapsed`);
    ok(before.clipped.length === 0, `${label}: banner/Today text is not clipped (${JSON.stringify(before.clipped)})`);
    ok(before.medicalMentions <= 1, `${label}: the medical disclaimer is stated once (${before.medicalMentions})`);
    if (scale === 1) ok(before.todayBottom <= before.navTop, `${label}: Today is fully above the nav with a warning (${before.todayBottom} vs ${before.navTop})`);

    await page.click('#homeOvertrainingDetails summary');
    const opened = await page.evaluate(() => {
      const card = document.getElementById('homeOvertrainingCard');
      const details = document.getElementById('homeOvertrainingDetails');
      const desc = document.getElementById('homeOvertrainingDesc');
      const dismiss = card?.querySelector('.home-alert-dismiss');
      const actions = [dismiss].filter(Boolean).map((b) => Math.round(b.getBoundingClientRect().height));
      return {
        open: !!details?.open,
        descVisible: !!desc && desc.getBoundingClientRect().height > 0,
        signals: card?.querySelectorAll('.ot-signal').length || 0,
        advisory: !!document.getElementById('homeDeloadSuggestionCard'),
        deloadButton: !!document.getElementById('homeOvertrainingDeload'),
        mutationControls: document.querySelectorAll('[data-action="execute-deload-week"], [data-action="close-deload-modal"]').length,
        family: card?.querySelectorAll('.home-alert-dismiss').length || 0,
        dismissFilled: !!dismiss && dismiss.classList.contains('btn-action-block'),
        actions,
      };
    });
    ok(opened.open, `${label}: tapping the banner opens the evidence`);
    ok(opened.descVisible && opened.signals >= 2, `${label}: the opened banner shows the advice and signals`);
    ok(!opened.advisory, `${label}: the retired advisory deload card is absent`);
    ok(!opened.deloadButton && opened.mutationControls === 0, `${label}: the warning has no direct programme mutation`);
    ok(opened.family === 1, `${label}: the warning keeps exactly one dismiss action`);
    ok(!opened.dismissFilled, `${label}: dismiss is the quiet action`);
    ok(opened.actions.every((h) => h >= 44), `${label}: the dismiss action meets 44px (${opened.actions.join(', ')})`);
    await page.click('#homeOvertrainingCard .home-alert-dismiss');
    await page.waitForTimeout(200);
    const dismissed = await page.evaluate(() => {
      const card = document.getElementById('homeOvertrainingCard');
      const today = document.getElementById('homeTodayCard');
      return {
        hidden: !card || card.style.display === 'none',
        focus: document.activeElement === today,
        locked: document.body.classList.contains('sheet-scroll-locked'),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
    ok(dismissed.hidden, `${label}: dismiss removes the warning`);
    ok(dismissed.focus, `${label}: dismiss returns focus to Today`);
    ok(!dismissed.locked, `${label}: dismiss leaves no scroll lock`);
    ok(!dismissed.overflow, `${label}: dismiss leaves no horizontal overflow`);
    await context.close();
  }

  // The header shows the calendar date and the session owns its plan context.
  {
    const { context, page } = await openState({ state: 'ready' });
    const header = await page.evaluate(() => ({
      headline: document.getElementById('homeWeekBlockIndicator')?.textContent?.trim() || '',
      context: document.querySelector('#homeTodayCard .today-card__meta')?.innerText || '',
      headerMeta: document.querySelector('.home-header-meta')?.innerText || '',
      workoutQuickStarts: document.querySelectorAll('#homeQuickActions [data-action="open-quick-start"]').length,
      quickActions: document.querySelectorAll('#homeQuickActions .home-quick-btn').length,
      primaryCtas: document.querySelectorAll('#homePrimaryCta').length,
      weekDays: document.querySelectorAll('.home-week-day').length,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }));
    ok(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),? \d{1,2} [A-Z][a-z]+$/.test(header.headline), `Home headline is the calendar day (got "${header.headline}")`);
    ok(!/^Week \d/.test(header.headline), 'Home headline never claims a program week');
    ok(/Week 1 of 4 · Working Sets/.test(header.context) && !/Week 1/.test(header.headerMeta),
      `the session shows week and phase once (${header.context})`);
    ok(header.workoutQuickStarts === 0, 'Home quick actions no longer offer a second Workout start');
    ok(header.quickActions === 2, 'Home quiet quick actions keep Empty workout and History');
    ok(await page.locator('#homeRecovery #qaCheckin').isVisible(), 'Check-in lives with Recovery & wellness');
    ok(header.primaryCtas === 1, 'Home still offers exactly one primary Start');
    ok(header.weekDays === 7, 'Home still renders the seven-day rail');
    ok(!header.overflow, 'the Home header does not overflow the viewport');
    await context.close();
  }

  const expected = {
    in_progress: 'Resume workout',
    completed: 'Review workout',
    rest: 'Review wellness check-in',
    unresolved: 'Resume workout',
  };
  for (const [state, label] of Object.entries(expected)) {
    const { context, page } = await openState({ state });
    ok(await page.locator('.today-card').getAttribute('data-today-state') === state, `${state} state is explicit`);
    ok((await page.locator('#homePrimaryCta').textContent())?.trim() === label, `${state} state uses "${label}"`);
    if (state === 'completed') {
      ok(await page.locator('.session-summary').count() === 1, 'completed state shows the session summary');
      ok(await page.locator('.session-map svg').count() === 2, 'completed state shows front and back body maps');
      ok((await page.locator('.session-summary').innerText()).includes('400 kg'), 'completed summary shows real session volume');
    }
    if (state === 'unresolved') {
      ok(await page.locator('#homeChooseWorkout').count() === 0, 'unresolved work does not compete with another-workout action');
    }
    await todayFit(page, `${state} state`);
    if (state === 'in_progress') {
      const rail = await page.evaluate(() => ({
        logged: document.getElementById('homeWeekCount')?.textContent?.trim() || '',
        finished: document.getElementById('homeWeekFinished')?.textContent?.trim() || '',
        bothVisible: !document.getElementById('homeWeekCount').hidden && !document.getElementById('homeWeekFinished').hidden,
      }));
      ok(/^1 of \d+ logged$/.test(rail.logged), `in-progress rail is logged, not done ("${rail.logged}")`);
      ok(/^0 of \d+ finished$/.test(rail.finished), `in-progress rail has 0 finished ("${rail.finished}")`);
      ok(rail.bothVisible, 'partial work displays both logged and finished counts');
    }
    await context.close();
  }

  {
    const { context, page } = await openState({ state: 'ready' });
    await page.locator('[data-action="home-week-prev"]').click();
    ok((await page.locator('#homeWeekLabel').textContent())?.trim() === 'Last week', 'previous-week control moves the rail back one week');
    ok(await page.locator('#homeWeekDetail .week-recap').count() === 1, 'a past week renders its recap inside the week area');
    ok(await page.locator('#homeTodayCard .today-card[data-today-state="ready"]').count() === 1, 'a past week keeps Today stable');
    ok(await page.locator('#homePrimaryCta').isVisible(), 'a past week keeps the current Start action');
    ok(await page.locator('#homeInsightCard').isHidden(), 'a past week hides the coach line');
    const arrow = await page.locator('[data-action="home-week-prev"]').boundingBox();
    ok(!!arrow && arrow.width >= 44 && arrow.height >= 44, 'week navigation meets the 44px touch target');
    await page.locator('[data-action="home-week-today"]').click();
    ok((await page.locator('#homeWeekLabel').textContent())?.trim() === 'This week', 'Back to this week returns to the current week');
    ok(await page.locator('#homeThursdayDetail, #homeWeekDetail').first().isVisible(), 'the week detail is visible after returning');
    ok(await page.locator('#homeInsightCard').isVisible(), 'returning to this week restores the coach line');
    for (let i = 0; i < 4; i++) await page.locator('#view-home [data-action="home-week-prev"]').click();
    ok(await page.locator('#view-home [data-action="home-week-prev"]').isDisabled(), 'week history is bounded at four previous weeks');
    await context.close();
  }

  {
    const { context, page } = await openState({ state: 'ready' });
    await page.locator('#homePrimaryCta').click();
    ok(await page.locator('#view-workout').evaluate((el) => el.classList.contains('active')), 'Start workout opens Train');
    ok(await page.locator('#cockpitDaySelectorBar .day-pill.active').getAttribute('data-day') === todayDay, 'Start workout selects the calendar day');
    ok(await page.locator('#cockpitActiveHead').isVisible(), 'one Home tap opens the active workout header');
    ok(await page.locator('#startWorkoutBtn').isHidden(), 'one Home tap removes the second Start gate');
    const record = await page.evaluate(([key, day]) => {
      const s = JSON.parse(localStorage.getItem(key));
      const week = s.weeks[s.currentWeek];
      return { status: week.sessionStatus[day], date: week.dates[day], start: localStorage.getItem('hybrid_workoutStartTime'), key: localStorage.getItem('hybrid_workoutSessionKey'), completed: Object.values(week.lifts[day]).flat().filter(set => set.c).length };
    }, [STORAGE_KEY, todayDay]);
    ok(record.status === 'in_progress' && record.date === todayISO && record.completed === 0, 'Start persists an unfinished session on the real date without fabricating a logged set');
    ok(!!record.start && !!record.key, 'Start binds the existing session clock');
    const activeSettings = page.locator('.cockpit-active-settings');
    ok(await activeSettings.isVisible() && (await activeSettings.boundingBox()).height >= 44, 'a direct Home start still exposes workout-wide Settings');
    await activeSettings.click();
    await page.locator('#workoutSettingsSheet.active').waitFor();
    await page.locator('#workoutSettingsSheet [data-action="close-workout-settings"]').click();
    ok(await page.locator('#cockpitActiveHead').isVisible(), 'closing workout Settings returns to the same active session');
    await page.locator('.nav-item[data-target="home"]').click();
    ok((await page.locator('#homePrimaryCta').textContent())?.trim() === 'Resume workout', 'returning Home offers Resume even before the first set');
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#homePrimaryCta').click();
    ok(await page.locator('#cockpitActiveHead').isVisible() && await page.locator('#startWorkoutBtn').isHidden(), 'one-tap Resume works after reload');
    const resumed = await page.evaluate(() => ({ start: localStorage.getItem('hybrid_workoutStartTime'), key: localStorage.getItem('hybrid_workoutSessionKey') }));
    ok(resumed.start === record.start && resumed.key === record.key, 'Resume retains the original clock and session key');
    await context.close();
  }

  {
    const { context, page } = await openState({ state: 'run_only' });
    ok((await page.locator('#homePrimaryCta').textContent())?.trim() === 'Open run session', 'a run-only day offers the run panel, not a gym timer');
    await page.locator('#homePrimaryCta').click();
    ok(await page.locator('#trainCockpit').isVisible() && await page.locator('#startWorkoutBtn').isHidden(), 'run-only opens the cockpit without a strength start');
    ok(await page.evaluate(() => !localStorage.getItem('hybrid_workoutStartTime')), 'opening a run does not start the strength clock');
    await context.close();
  }

  {
    const { context, page } = await openState({ state: 'completed' });
    await page.locator('#homePrimaryCta').click();
    ok(await page.locator('#todaySummaryModal').evaluate((el) => getComputedStyle(el).display !== 'none'), 'Review workout opens the completed day summary');
    await context.close();
  }

  {
    const { context, page } = await openState({ state: 'no_plan' });
    ok(await page.locator('#view-program').evaluate((el) => el.classList.contains('active')), 'missing active plan opens the safe Plans recovery surface');
    ok((await page.locator('.active-prog-card--recovery').textContent())?.includes('logged history is still safe'), 'plan recovery explains that history is safe');
    await context.close();
  }

  {
    const { context, page } = await openState({ state: 'unresolved' });
    await page.locator('#homePrimaryCta').click();
    ok(await page.locator('#view-workout').evaluate((el) => el.classList.contains('active')), 'Resume opens Train');
    ok(await page.locator('#cockpitDaySelectorBar .day-pill.active').getAttribute('data-day') === otherDay, 'Resume restores the unresolved workout day');
    await context.close();
  }

  {
    const { context, page } = await openState({ state: 'ready', pastWeek: true });
    await page.locator('.home-week-day.is-today').click();
    ok(await page.locator('#view-home.active').count() === 1, 'today date stays on Home');
    ok(await page.locator('#homeTodayCard .today-card[data-today-state="ready"]').count() === 1, 'today stays stable while selecting a date');
    await page.locator('#view-home [data-action="home-week-prev"]').click();
    await page.waitForSelector('#homeWeekDetail .week-recap');
    ok(await page.locator('#homeWeekNext').isHidden(), 'a past week does not promise a next session');
    const done = page.locator('#homeWeekDays .home-week-day--done').first();
    ok(await done.count() >= 1, 'past week shows a completed day');
    await done.click();
    await page.waitForSelector('#homeWeekDetail .day-recap');
    ok(await page.locator('#view-home.active').count() === 1, 'a completed date stays on Home');
    ok(await page.locator('#homeWeekDetail .day-recap .session-map svg').count() === 2, 'day recap shows the muscle map');
    ok(await page.locator('#homeTodayCard .today-card').isVisible(), 'Today remains stable while inspecting a past date');
    ok(await page.locator('#homeInsightCard').isHidden(), 'a picked day hides the coach line');
    await page.locator('#homeWeekDetail [data-action="home-week-recap"]').click();
    ok(await page.locator('#homeWeekDetail .week-recap').count() === 1, 'back to week restores the weekly recap');
    await context.close();
  }

  {
    const { context, page } = await openState({ state: 'completed' });
    await page.locator('.home-week-day.is-today').click();
    ok(await page.locator('#view-home.active').count() === 1, 'completed today stays on Home');
    ok(await page.locator('.today-card[data-today-state="completed"]').count() === 1, 'completed today shows the Today summary');
    await context.close();
  }

  {
    // A genuinely empty profile: no completed work and no weigh-in. One honest
    // start-here card instead of four cards of dashes.
    const { context, page } = await openState({ state: 'ready' });
    ok(await page.locator('#homeFirstRun').isVisible(), 'a first run shows the start-here card');
    ok(await page.locator('#homeHybridSection').isHidden(), 'a first run hides the empty hybrid cards');
    ok(await page.locator('#homeBodyweightCard').isHidden(), 'a first run hides the empty bodyweight card');
    ok((await page.locator('#homeFirstRun button').boundingBox()).height >= 44, 'the first-run action meets 44px');
    await context.close();
  }

  {
    // Any logged work ends the first run and restores the real cards.
    const { context, page } = await openState({ state: 'in_progress' });
    ok(await page.locator('#homeFirstRun').isHidden(), 'logged work ends the first run');
    ok(await page.locator('#homeHybridSection').isVisible(), 'logged work restores the hybrid cards');
    await context.close();
  }

  {
    const { context, page } = await openState({ state: 'ready', hideWeekStrip: true });
    ok(await page.locator('.home-week__rail').evaluate((el) => el.classList.contains('home-card-hidden')), 'hiding This week removes only the seven-day rail');
    ok(await page.locator('#homeTodayCard .today-card').isVisible(), 'the pinned Today decision survives a hidden week strip');
    ok(await page.locator('#homePrimaryCta').isVisible(), 'the primary action survives a hidden week strip');
    await context.close();
  }

  {
    // The daily check-in is the one readiness input the athlete supplies; it
    // had no entry point on a training day. It must be a real 44px control that
    // opens the wellness form, and it must stop asking once the day is logged.
    const { context, page } = await openState({ state: 'ready' });
    const checkIn = page.locator('#qaCheckin');
    ok(await checkIn.isVisible(), 'the check-in quick action is on Home');
    ok((await checkIn.boundingBox()).height >= 44, 'the check-in quick action meets 44px');
    ok(/✓ Done today/.test(await page.locator('#qaCheckinSub').textContent()), 'a logged check-in shows its done state');
    await checkIn.click();
    await page.waitForSelector('#wellnessFormSection');
    const savedCheckin = await page.evaluate(() => ({
      visible: (document.getElementById('wellnessFormSection')?.getBoundingClientRect().height || 0) > 0,
      saved: !!document.querySelector('#wellnessFormSection .rec-wellness--saved'),
      edit: !!document.getElementById('wellnessEditBtn'),
      form: !!document.getElementById('wellnessSaveBtn'),
      rows: [...document.querySelectorAll('#wellnessFormSection .rec-wellness__observation')].map((row) => ({
        label: row.querySelector('dt')?.textContent?.trim() || '',
        value: row.querySelector('dd')?.textContent?.trim() || '',
      })),
    }));
    ok(savedCheckin.visible && savedCheckin.saved && savedCheckin.edit && !savedCheckin.form,
      'a logged check-in opens its compact completed state');
    ok(savedCheckin.rows.some((row) => row.label === 'Mood' && row.value === '4 / 5')
      && savedCheckin.rows.some((row) => row.label === 'Soreness' && row.value === '2 / 5'),
      'the completed state shows the recorded observations');
    await page.click('#wellnessEditBtn');
    await page.waitForSelector('#wellnessSleepInput');
    ok(await page.locator('#wellnessFormSection .rec-wellness').isVisible(),
      'Edit check-in opens the form');
    await context.close();
  }

  {
    // The same rest day without a saved check-in still asks for the check-in.
    const seed = fixture({ state: 'rest', theme: 'dark' });
    seed.wellnessLog = [];
    const { context, page } = await openState({ state: 'rest', customState: seed });
    ok((await page.locator('#homePrimaryCta').textContent())?.trim() === 'Log wellness check-in',
      'a rest day with no check-in still offers Log');
    await context.close();
  }

  {
    // Sleep-only is a real observation even though readiness's wellness
    // component only uses mood/soreness; Home must still show it as done.
    const seed = fixture({ state: 'rest', theme: 'dark' });
    seed.wellnessLog = [{ date: todayISO, sleep: 0, sleepObserved: true }];
    const { context, page } = await openState({ state: 'rest', customState: seed });
    ok(/✓ Done today/.test(await page.locator('#qaCheckinSub').textContent()),
      'a sleep-only check-in shows its done state');
    ok((await page.locator('#homePrimaryCta').textContent())?.trim() === 'Review wellness check-in',
      'a sleep-only check-in changes the rest action to Review');
    await context.close();
  }

  {
    // With the Recovery module off the check-in is not offered: the readiness
    // form it opens belongs to that module (data-module hides the entry point).
    const { context, page } = await openState({ state: 'ready' });
    await page.evaluate(() => document.documentElement.setAttribute('data-module-recovery', 'off'));
    const hidden = await page.evaluate(() => {
      const btn = document.getElementById('qaCheckin');
      return getComputedStyle(btn).display === 'none' || btn.getBoundingClientRect().height === 0;
    });
    ok(hidden, 'a disabled Recovery module removes the check-in entry point');
    await context.close();
  }
  {
    // A rest that outlived a tab switch: the countdown had no UI outside the
    // cockpit, so checking History mid-rest meant guessing when to return.
    const { context, page } = await openState({ state: 'in_progress' });
    await page.evaluate(() => {
      const now = Date.now();
      localStorage.setItem('hybrid_restTimer_v1', JSON.stringify({
        v: 1, lift: 'EZ-Bar Curl', working: true, duration: 90, total: 90,
        paused: false, remaining: 90, endsAt: now + 90_000, savedAt: now,
      }));
    });
    await page.locator('.nav-item[data-target="analytics"]').click();
    await page.locator('.nav-item[data-target="home"]').click();
    await page.waitForSelector('#view-home.active');
    ok(await page.locator('#homeRestPill').isVisible(), 'a rest that outlived a tab switch shows on Home');
    ok((await page.locator('#homeRestPill').boundingBox()).y < (await page.locator('#homeTodayCard').boundingBox()).y, 'a live rest is above Today');
    const clock1 = (await page.locator('#homeRestPillClock').textContent())?.trim() || '';
    ok(/^1:[0-5]\d$/.test(clock1), `the pill states the remaining rest (${clock1})`);
    const pillBtn = page.locator('#homeRestPill .home-rest-pill__btn');
    ok(/remaining/.test((await pillBtn.getAttribute('aria-label')) || ''), 'the pill names its remaining time for a screen reader');
    ok((await pillBtn.boundingBox()).height >= 44, 'the rest pill meets 44px');
    await pillBtn.click();
    ok(await page.locator('#view-workout').evaluate((el) => el.classList.contains('active')), 'the pill returns to the workout');
    ok(await page.locator('#trainCockpit').isVisible(), 'the pill returns directly to the cockpit, not Train landing');
    await context.close();
  }

  {
    // A finished rest leaves no pill behind.
    const { context, page } = await openState({ state: 'in_progress' });
    await page.evaluate(() => {
      const now = Date.now();
      localStorage.setItem('hybrid_restTimer_v1', JSON.stringify({
        v: 1, lift: 'EZ-Bar Curl', paused: false, remaining: 5, total: 90,
        endsAt: now - 5_000, savedAt: now - 10_000,
      }));
    });
    await page.locator('.nav-item[data-target="analytics"]').click();
    await page.locator('.nav-item[data-target="home"]').click();
    await page.waitForSelector('#view-home.active');
    ok(await page.locator('#homeRestPill').isHidden(), 'a finished rest never resurrects a pill on Home');
    await context.close();
  }
  {
    // A local-only app: the JSON export is the only copy of this device's
    // training. The reminder must be rare, dismissible, and honest about age.
    const { context, page } = await openState({ state: 'ready', backupNudge: true });
    const nudge = page.locator('#homeBackupNudge');
    ok(await nudge.isVisible(), 'a stale backup is raised on Home');
    ok(/Last backup 20 days ago/.test((await page.locator('#homeBackupNudgeText').textContent()) || ''), 'the nudge states how old the backup is');
    ok((await page.locator('#homeBackupNudge .home-backup-nudge__export').boundingBox()).height >= 44, 'the export action meets 44px');
    ok((await page.locator('#homeBackupNudge .home-backup-nudge__dismiss').boundingBox()).height >= 44, 'the dismiss control meets 44px');
    await page.locator('#homeBackupNudge .home-backup-nudge__dismiss').click();
    ok(await nudge.isHidden(), 'dismissing the backup reminder hides it');
    const stored = await page.evaluate(() => {
      const raw = localStorage.getItem('hybrid_engine_v2_state');
      return raw ? JSON.parse(raw).backupNudgeDismissedAt : undefined;
    });
    ok(typeof stored === 'string' && stored.length > 0, 'the dismissal is remembered');
    await context.close();
  }

  // ---- TI2: one grounded coaching action on Home ---------------------------
  // The card keeps its established place after Today/quick actions; the action,
  // evidence and quiet route must survive every width, both themes and 200%.
  {
    const expected = {
      missed: {
        action: 'Start with your next planned workout.',
        evidence: 'In the past 14 days, 3 of 6 scheduled strength sessions had no workout logged.',
        link: 'View this week’s plan',
      },
      return: {
        // 35 days is inside the 15–41 day ease-back stage; 42+ days is the
        // choose-a-starting-load restart stage.
        action: 'Ease back into this plan.',
        evidence: 'Last strength workout in this plan was 35 days ago.',
        link: 'View last workout',
      },
      effortLong: {
        action: 'Review your effort before adding weight.',
        evidence: '4 of 5 rated sets for CableCrossoverVariationWithExtremeGripAndRangeXYZQ were within 1 rep of failure across 2 workouts.',
        link: 'View latest workout',
      },
    };
    for (const [mode, width, theme, scale] of [
      ['missed', 320, 'light', 1], ['missed', 390, 'dark', 1], ['missed', 412, 'light', 1],
      ['missed', 390, 'light', 2], ['effortLong', 320, 'dark', 1],
    ]) {
      const label = `TI2 ${mode} ${width}px ${theme}${scale === 2 ? ' 200%' : ''}`;
      const { context, page } = await openState({
        customState: coachingState(mode, theme), clockMs: COACH_CLOCK,
        width, height: scale === 2 ? 1200 : 844,
      });
      if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      await page.waitForTimeout(350);
      const seen = await page.evaluate(() => {
        const card = document.getElementById('homeInsightCard');
        const line = document.getElementById('homeInsightLine');
        const nodes = ['homeInsightText', 'homeInsightEvidence', 'homeInsightAction']
          .map((id) => document.getElementById(id));
        const clipped = nodes.filter((el) => el && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1))
          .map((el) => el.id);
        return {
          cardVisible: !!card && !card.hidden,
          lineVisible: !!line && !line.hidden,
          action: document.getElementById('homeInsightText')?.textContent || '',
          evidence: document.getElementById('homeInsightEvidence')?.textContent || '',
          link: document.getElementById('homeInsightAction')?.textContent || '',
          linkHeight: line?.getBoundingClientRect().height || 0,
          clipped,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          primaryCount: document.querySelectorAll('#homePrimaryCta').length,
          primaryVisible: (() => {
            const primary = document.getElementById('homePrimaryCta');
            return !!primary && primary.getBoundingClientRect().height >= 48;
          })(),
        };
      });
      ok(seen.cardVisible && seen.lineVisible, `${label}: the one coaching row is visible`);
      ok(seen.action === expected[mode].action, `${label}: action copy is exact (${seen.action})`);
      ok(seen.evidence === expected[mode].evidence, `${label}: evidence copy is exact (${seen.evidence})`);
      ok(seen.link === expected[mode].link, `${label}: the quiet route is named (${seen.link})`);
      ok(seen.linkHeight >= 44, `${label}: the route keeps a 44px target (${seen.linkHeight}px)`);
      ok(seen.clipped.length === 0, `${label}: action and evidence wrap without clipping (${seen.clipped.join(', ')})`);
      ok(!seen.overflow, `${label}: no horizontal overflow`);
      ok(seen.primaryCount === 1 && seen.primaryVisible, `${label}: the Home primary CTA is unchanged`);
      await context.close();
    }
  }

  // Opening the exact planned week and returning to the invoking row.
  {
    const { context, page } = await openState({
      customState: coachingState('missed', 'light'), clockMs: COACH_CLOCK, width: 390,
    });
    await page.waitForTimeout(900);
    const passiveBefore = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
    await page.waitForTimeout(400);
    const passiveAfter = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
    ok(passiveBefore === passiveAfter, 'passive coaching refreshes write nothing');

    await page.locator('#homeInsightLine').click();
    await page.waitForSelector('#programDetailScreen', { state: 'visible' });
    const detail = await page.evaluate(() => ({
      tab: document.querySelector('.view-container.active')?.id || '',
      text: document.getElementById('programDetailContent')?.textContent?.replace(/\s+/g, ' ') || '',
    }));
    ok(detail.tab === 'view-program', 'the missed-session route opens Plans');
    ok(/Week 3 of 12/.test(detail.text), 'the missed-session route opens the exact plan week');
    ok(!/Week 1 of 12/.test(detail.text), 'the route does not fall back to the plan start');

    await page.locator('.detail-back-btn').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#view-home.active');
    await page.waitForTimeout(250);
    ok(await page.evaluate(() => document.activeElement?.id === 'homeInsightLine'),
      'keyboard Back restores focus to the Home coaching row');
    ok(await page.locator('#homeInsightText').textContent() === 'Start with your next planned workout.',
      'the Home row is unchanged after Back');

    // Existing Customize still owns visibility.
    await page.locator('.home-customize-btn').click();
    await page.waitForSelector('#customizeSheet.active');
    await page.locator('input[data-customize-card="insight"]').evaluate((el) => el.click());
    await page.waitForTimeout(250);
    ok(await page.locator('#homeInsightCard').isHidden(), 'Customize can hide the coaching card');
    const hidden = await page.evaluate((key) => {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      return state.settings?.ui?.home?.hidden || [];
    }, STORAGE_KEY);
    ok(hidden.includes('insight'), 'the Customize choice is persisted');
    await context.close();
  }

  // Exact activity source, Back, and removal of that source.
  {
    const { context, page } = await openState({
      customState: coachingState('return', 'light'), clockMs: COACH_CLOCK, width: 390,
    });
    await page.waitForTimeout(400);
    ok(await page.locator('#homeInsightText').textContent() === 'Ease back into this plan.',
      'the return coaching row is grounded in the saved workout');
    await page.locator('#homeInsightLine').click();
    await page.waitForSelector('#activitiesScreen', { state: 'visible' });
    const activity = await page.evaluate(() => ({
      view: document.getElementById('activitiesScreen')?.getAttribute('data-view') || '',
      title: document.querySelector('#activitiesScreen .recap-title')?.textContent?.trim() || '',
    }));
    ok(activity.view === 'detail', 'the return route opens the exact saved activity');
    ok(activity.title === 'Upper', 'the activity detail names the saved workout');

    await page.locator('#activitiesBack').focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#view-home.active');
    await page.waitForTimeout(250);
    ok(await page.evaluate(() => document.activeElement?.id === 'homeInsightLine'),
      'keyboard Back restores focus from the exact activity');

    await page.addInitScript((key) => {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const state = JSON.parse(raw);
      if (state.weeks) delete state.weeks['1'];
      localStorage.setItem(key, JSON.stringify(state));
    }, STORAGE_KEY);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.today-card');
    await page.waitForTimeout(400);
    const stale = await page.evaluate(() => ({
      action: document.getElementById('homeInsightText')?.textContent || '',
      evidence: document.getElementById('homeInsightEvidence')?.textContent || '',
      actionAttr: document.getElementById('homeInsightLine')?.getAttribute('data-action') || '',
    }));
    ok(!/Last strength workout/.test(stale.action + stale.evidence),
      'deleting the source suppresses the stale return action');
    ok(stale.actionAttr !== 'open-activity-detail', 'no dead activity link survives source deletion');
    await context.close();
  }

  // Workout options: an inline expandable action group inside the Today card,
  // not a floating dropdown. Toggles from its trigger, reflects state in the
  // chevron, stays inside the card/viewport without clipping or overlap, keeps
  // scroll position, closes after an action, and Android Back dismisses it
  // before leaving Home. Covers expanded/collapsed prescriptions, both themes,
  // phone widths and 200% text.
  for (const [width, theme, scale] of [
    [320, 'dark', 2], [320, 'light', 2], [390, 'dark', 1], [390, 'light', 1], [412, 'dark', 1], [412, 'light', 2],
  ]) {
    const label = `${width}px ${theme} ${scale === 2 ? '200%' : 'default'} Workout options`;
    const { context, page } = await openState({
      state: 'ready', width, theme, height: scale === 2 ? 1100 : 900, longWorkout: true,
    });
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(180);
    const options = page.locator('#homeTodayCard [data-action="workout-options"]');
    await options.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(100);
    const readOptions = () => page.evaluate(() => {
      const card = document.querySelector('#homeTodayCard .today-card');
      const toggle = card?.querySelector('[data-action="workout-options"]');
      const showToggle = card?.querySelector('[data-action="toggle-today-card"]');
      const panel = document.getElementById('homeWorkoutOptions');
      const chevron = toggle?.querySelector('.today-card__options-chevron');
      const showChevron = showToggle?.querySelector('.today-card__chevron');
      const rect = (el) => {
        const r = el?.getBoundingClientRect();
        return r ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height } : null;
      };
      const disclosureStyle = (el) => {
        if (!el) return null;
        const cs = getComputedStyle(el);
        return {
          padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join('|'),
          fontSize: cs.fontSize, fontWeight: cs.fontWeight, lineHeight: cs.lineHeight,
          minHeight: cs.minHeight, display: cs.display, width: cs.width,
        };
      };
      const actions = [...(panel?.querySelectorAll('[data-action]') || [])];
      return {
        activeTab: document.querySelector('.view-container.active')?.id || '',
        expanded: toggle?.getAttribute('aria-expanded') || '',
        exerciseExpanded: showToggle?.getAttribute('aria-expanded') || '',
        controls: toggle?.getAttribute('aria-controls') || '',
        popup: toggle?.getAttribute('aria-haspopup') || '',
        panelHidden: !!panel?.hidden,
        panelDisplay: panel ? getComputedStyle(panel).display : '',
        panelRect: rect(panel),
        toggleRect: rect(toggle),
        cardRect: rect(card),
        showToggleRect: rect(showToggle),
        optionsChevronRect: rect(chevron),
        showChevronRect: rect(showChevron),
        showStyle: disclosureStyle(showToggle),
        optionsStyle: disclosureStyle(toggle),
        showChevronTransform: showChevron ? getComputedStyle(showChevron).transform : '',
        chevronTransform: chevron ? getComputedStyle(chevron).transform : '',
        scrollY: window.scrollY,
        viewport: { width: innerWidth, height: innerHeight },
        pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        actionMenu: !!document.querySelector('.action-menu[role="menu"]'),
        previewRows: card?.querySelectorAll('#homeTodayWorkoutList .today-card__preview-row:not(.today-card__preview-row--more), #homeTodayWorkoutList .today-card__preview-row').length || 0,
        visiblePreviewRows: [...(card?.querySelectorAll('#homeTodayWorkoutList .today-card__preview-row') || [])].filter((row) => row.getBoundingClientRect().height > 0).length,
        options: actions.map((el) => {
          const r = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          const x = Math.min(innerWidth - 1, Math.max(0, r.left + Math.min(r.width / 2, 40)));
          const y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
          const hit = document.elementFromPoint(x, y);
          return {
            action: el.getAttribute('data-action') || '',
            text: (el.textContent || '').replace(/\s+/g, ' ').trim(),
            left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height,
            visible: style.display !== 'none' && style.visibility !== 'hidden' && r.width > 0 && r.height > 0,
            clipped: el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1,
            hit: !!hit && (hit === el || el.contains(hit)),
          };
        }),
        focused: document.activeElement?.getAttribute?.('data-action') || '',
      };
    });

    const closed0 = await readOptions();
    ok(closed0.expanded === 'false' && closed0.controls === 'homeWorkoutOptions' && closed0.popup === ''
      && closed0.panelHidden && closed0.panelDisplay === 'none',
    `${label}: starts collapsed as an inline disclosure (no popup menu)`);
    ok(closed0.toggleRect && closed0.toggleRect.height >= 43.5
      && closed0.toggleRect.left >= 0 && closed0.toggleRect.right <= width + 0.5
      && closed0.options.every((option) => !option.visible),
    `${label}: the trigger is a 44px in-viewport target and actions are hidden`);
    if (closed0.showToggleRect) {
      const rowStyleMatch = closed0.showStyle && closed0.optionsStyle
        && closed0.showStyle.padding === closed0.optionsStyle.padding
        && closed0.showStyle.fontSize === closed0.optionsStyle.fontSize
        && closed0.showStyle.fontWeight === closed0.optionsStyle.fontWeight
        && closed0.showStyle.lineHeight === closed0.optionsStyle.lineHeight
        && closed0.showStyle.minHeight === closed0.optionsStyle.minHeight
        && closed0.showStyle.display === closed0.optionsStyle.display;
      const rowsAligned = Math.abs(closed0.showToggleRect.left - closed0.toggleRect.left) <= 0.75
        && Math.abs(closed0.showToggleRect.right - closed0.toggleRect.right) <= 0.75
        && Math.abs(closed0.showToggleRect.width - closed0.toggleRect.width) <= 0.75;
      const iconsAligned = closed0.showChevronRect && closed0.optionsChevronRect
        && Math.abs(closed0.showChevronRect.right - closed0.optionsChevronRect.right) <= 0.75
        && Math.abs(closed0.showChevronRect.left - closed0.optionsChevronRect.left) <= 0.75
        && Math.abs(closed0.showChevronRect.width - 16) <= 0.25
        && Math.abs(closed0.showChevronRect.height - 16) <= 0.25
        && Math.abs(closed0.optionsChevronRect.width - 16) <= 0.25
        && Math.abs(closed0.optionsChevronRect.height - 16) <= 0.25;
      const rowsSameHeight = scale === 2
        ? closed0.showToggleRect.height >= 47.5 && closed0.toggleRect.height >= 47.5
        : Math.abs(closed0.showToggleRect.height - closed0.toggleRect.height) <= 0.75
          && Math.abs(closed0.toggleRect.height - 48) <= 0.75;
      ok(rowStyleMatch && rowsAligned && iconsAligned && rowsSameHeight,
        `${label}: exercise list and Workout options share full-row geometry, padding, row height and right-aligned 16px chevrons (${JSON.stringify({ rowStyleMatch, rowsAligned, iconsAligned, rowsSameHeight, show: closed0.showToggleRect, options: closed0.toggleRect, showChevron: closed0.showChevronRect, optionsChevron: closed0.optionsChevronRect, showStyle: closed0.showStyle, optionsStyle: closed0.optionsStyle })})`);
      ok(closed0.showChevronTransform === closed0.chevronTransform,
        `${label}: both disclosure chevrons start in the same collapsed state`);
    }
    ok(!closed0.actionMenu && closed0.activeTab === 'view-home', `${label}: no floating action menu appears`);
    const scroll0 = closed0.scrollY;

    await options.click();
    await page.waitForTimeout(260);
    const open1 = await readOptions();
    console.log(`${label} expanded:`, JSON.stringify({
      actions: open1.options.map((option) => option.text), scroll: [scroll0, open1.scrollY],
      panel: open1.panelRect, card: open1.cardRect,
    }));
    ok(open1.expanded === 'true' && !open1.panelHidden && open1.panelDisplay !== 'none',
      `${label}: tapping Workout options expands the inline group`);
    ok(open1.chevronTransform !== closed0.chevronTransform
      && open1.showChevronTransform === closed0.showChevronTransform,
    `${label}: the options chevron reflects the expanded state without changing the exercise row`);
    ok(open1.options.length === 2
      && open1.options.map((option) => option.text).join('|') === 'Choose another workout|Move this workout…',
    `${label}: both actions are present in order (${open1.options.map((option) => option.text).join('|')})`);
    ok(open1.options.every((option) => option.visible && option.height >= 43.5
      && option.left >= 0 && option.right <= width + 0.5
      && option.top >= 0 && option.bottom <= open1.viewport.height + 0.5
      && !option.clipped && option.hit),
    `${label}: every action is fully visible, 44px+, unclipped and hit-testable (${JSON.stringify(open1.options)})`);
    ok(open1.panelRect && open1.cardRect && open1.toggleRect
      && open1.panelRect.left >= open1.cardRect.left - 1 && open1.panelRect.right <= open1.cardRect.right + 1
      && open1.panelRect.top >= open1.toggleRect.bottom - 1 && open1.panelRect.bottom <= open1.cardRect.bottom + 1,
    `${label}: the expanded group stays inline inside the card without overlapping content`);
    ok(!open1.pageOverflow && !open1.actionMenu, `${label}: no viewport overflow or floating menu`);
    ok(Math.abs(open1.scrollY - scroll0) <= 1, `${label}: expanding does not change scroll position (${scroll0} → ${open1.scrollY})`);

    await options.click();
    await page.waitForTimeout(260);
    const closed1 = await readOptions();
    ok(closed1.expanded === 'false' && closed1.panelHidden && closed1.panelDisplay === 'none'
      && closed1.chevronTransform === closed0.chevronTransform
      && closed1.options.every((option) => !option.visible),
    `${label}: tapping again collapses it and restores the chevron/action visibility`);
    if (closed1.showToggleRect) {
      const showRect = closed1.showToggleRect;
      const optionsRect = closed1.toggleRect;
      await page.mouse.click(Math.min(width - 2, optionsRect.left + 6), optionsRect.top + optionsRect.height / 2);
      await page.waitForTimeout(220);
      const edgeOpen = await readOptions();
      const edgeOptRect = edgeOpen.toggleRect || optionsRect;
      await page.mouse.click(Math.max(0, edgeOptRect.right - 6), edgeOptRect.top + edgeOptRect.height / 2);
      await page.waitForTimeout(220);
      const edgeClosed = await readOptions();
      await page.mouse.click(Math.min(width - 2, showRect.left + 6), showRect.top + showRect.height / 2);
      await page.waitForTimeout(220);
      const showOpen = await readOptions();
      const expandedShowRect = showOpen.showToggleRect || showRect;
      await page.mouse.click(Math.max(0, expandedShowRect.right - 6), expandedShowRect.top + expandedShowRect.height / 2);
      await page.waitForTimeout(220);
      const showClosed = await readOptions();
      ok(edgeOpen.expanded === 'true' && edgeClosed.expanded === 'false'
        && showOpen.exerciseExpanded === 'true' && showClosed.exerciseExpanded === 'false',
      `${label}: each disclosure row is tappable across its full width, including both edges`);
      ok(showOpen.showChevronTransform !== closed0.showChevronTransform
        && showClosed.showChevronTransform === closed0.showChevronTransform,
      `${label}: the exercise-list chevron uses the same expanded/collapsed rotation`);
    }
    ok(Math.abs(closed1.scrollY - scroll0) <= 1, `${label}: collapsing does not change scroll position (${scroll0} → ${closed1.scrollY})`);

    // Expanded prescription: all six lifts visible, inline options still fit
    // inside the card/viewport and keep their scroll position.
    const showAll = page.locator('#homeTodayCard [data-action="toggle-today-card"]');
    if (await showAll.count()) {
      await showAll.click();
      await page.waitForTimeout(180);
      await options.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(80);
      const beforeExpandedOpen = await readOptions();
      ok(beforeExpandedOpen.visiblePreviewRows === 6, `${label}: the prescription is expanded with all six exercises`);
      await options.click();
      await page.waitForTimeout(260);
      const openExpanded = await readOptions();
      ok(openExpanded.expanded === 'true'
        && openExpanded.options.length === 2
        && openExpanded.options.every((option) => option.visible && option.height >= 43.5
          && option.left >= 0 && option.right <= width + 0.5
          && option.top >= 0 && option.bottom <= openExpanded.viewport.height + 0.5
          && !option.clipped && option.hit)
        && openExpanded.panelRect.left >= openExpanded.cardRect.left - 1
        && openExpanded.panelRect.right <= openExpanded.cardRect.right + 1
        && openExpanded.panelRect.bottom <= openExpanded.cardRect.bottom + 1
        && !openExpanded.pageOverflow,
      `${label}: options remain fully visible and inline with the expanded prescription`);
      ok(Math.abs(openExpanded.scrollY - beforeExpandedOpen.scrollY) <= 1,
        `${label}: expanding options with the full prescription keeps scroll position`);
      await showAll.click();
      await page.waitForTimeout(160);
    }

    // Android system Back dismisses the expanded controls before navigating away.
    const expandedBack = await readOptions();
    if (expandedBack.expanded !== 'true') {
      await options.click();
      await page.waitForTimeout(220);
    }
    const beforeBack = await readOptions();
    const back = await page.evaluate(() => {
      const handled = window.__onAndroidBack();
      const toggle = document.querySelector('#homeTodayCard [data-action="workout-options"]');
      return {
        handled,
        expanded: toggle?.getAttribute('aria-expanded') || '',
        hidden: !!document.getElementById('homeWorkoutOptions')?.hidden,
        focused: document.activeElement === toggle,
        activeTab: document.querySelector('.view-container.active')?.id || '',
        scrollY: window.scrollY,
      };
    });
    ok(back.handled === 'handled' && back.expanded === 'false' && back.hidden
      && back.activeTab === 'view-home' && back.focused,
    `${label}: Android Back dismisses the expanded controls and keeps focus on Home (${JSON.stringify(back)})`);
    ok(Math.abs(back.scrollY - beforeBack.scrollY) <= 1,
      `${label}: Android Back dismissal does not change scroll position`);

    // Selecting an action closes the group before its sheet opens.
    await options.click();
    await page.waitForTimeout(220);
    await page.click('#homeWorkoutOptions [data-action="open-program-workout-picker"]');
    await page.waitForSelector('#programWorkoutPicker.active');
    await page.waitForTimeout(150);
    const picked = await page.evaluate(() => ({
      expanded: document.querySelector('#homeTodayCard [data-action="workout-options"]')?.getAttribute('aria-expanded') || '',
      hidden: !!document.getElementById('homeWorkoutOptions')?.hidden,
      sheetActive: !!document.getElementById('programWorkoutPicker')?.classList.contains('active'),
      actionMenu: !!document.querySelector('.action-menu[role="menu"]'),
    }));
    ok(picked.expanded === 'false' && picked.hidden && picked.sheetActive && !picked.actionMenu,
      `${label}: choosing an action closes the inline group and opens its sheet (${JSON.stringify(picked)})`);
    await page.click('#programWorkoutPicker .sheet-close-btn');
    await page.waitForTimeout(180);
    await context.close();
  }

  {
    // On the Android app, automatic backups exist; Home must never nag.
    const { context, page } = await openState({ state: 'ready', backupNudge: true });
    await page.evaluate(() => {
      window.HybridAutoBackupBridge = window.HybridAutoBackupBridge || {};
    });
    await page.locator('.nav-item[data-target="analytics"]').click();
    await page.locator('.nav-item[data-target="home"]').click();
    await page.waitForSelector('#view-home.active');
    ok(await page.locator('#homeBackupNudge').isHidden(), 'a build with automatic backups is never nagged');
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`\nHome Today browser check failed (${failures.length}).`);
  process.exit(1);
}
console.log('\nHome Today browser check passed.');
