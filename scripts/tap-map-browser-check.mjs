// =============================================================================
// TAP MAP CRAWL (roadmap §24 / N0b)
//
// Drives the real app and records what every control that leaves a screen
// actually does. The verdict rules live in `js/navigation/tap-map.js` (pure and
// unit-tested); this file only observes.
//
// WHAT IT TAPS
//   navigate + sheet + dismiss controls, discovered by breadth-first walk from
//   the tab origins. `mutate`, `destructive` and `external` controls are
//   inventoried with the reason they were not tapped — a probe that deletes a
//   session tests the harness, not the app.
//
// WHAT IT DOES NOT CLAIM
//   Sheet identity is not mapped to a destination id yet: any overlay opening is
//   recorded as `sheet` and the expected id is left null, so the classifier
//   reports the tap as clean. Mapping sheet roots is N0c work.
//
// USAGE
//   npm run tap:map                      # all surfaces, writes docs/audit/tap-map.md
//   npm run tap:map -- --surface=progress
//   npm run tap:map -- --required        # exit 1 on a D1/D3/D4/D8
// =============================================================================
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';
import { categoryOf, expectedDestination, judgeTap, judgeReturn, summarise } from '../js/navigation/tap-map.js';
import { destinationById } from '../js/navigation/destinations.js';
import { resolveExercise } from '../js/exercises/catalog.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = process.argv.includes('--required');
const surface = (process.argv.find((arg) => arg.startsWith('--surface=')) || '').split('=')[1] || '';
const debug = process.argv.includes('--debug');
const maxOrigins = Number((process.argv.find((arg) => arg.startsWith('--max-origins=')) || '').split('=')[1]) || 120;

const runtime = await resolveChromium();
if (!runtime) {
  console.log('tap map: Chromium not available — skipped');
  process.exit(required ? 1 : 0);
}
const { chromium, executablePath } = runtime;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2',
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

// A weekday session plus a weigh-in: enough for Progress, Plans and Train to
// render real numbers instead of empty states.
const STATE = {
  schemaVersion: 18,
  currentWeek: '1',
  activeProgramId: 'hybrid_engine',
  activeActivationId: 'act_tapmap',
  onboardingComplete: true,
  unitBasis: 'kg',
  settings: {
    name: 'Tap Map', weightUnit: 'kg', distanceUnit: 'km', theme: 'dark', palette: 'midnight',
    fitnessGoal: 'build_muscle', fitnessLevel: 'intermediate', equipmentTier: 'commercial_gym',
    equipment: ['barbell', 'dumbbell', 'machine'], equipmentProfiles: [
      { id: 'eq_tap', name: 'Home', equipment: ['barbell', 'dumbbell'], bandWeights: {}, plateSetup: {} },
    ],
    activeEquipmentProfileId: 'eq_tap',
    modules: { running: true, fasting: true, health: true, recovery: true },
    hybridTraining: true,
    notificationsEnabled: false,
    ui: {},
  },
  weeks: {
    1: {
      activationId: 'act_tapmap',
      dates: { mon: '2026-11-23', wed: '2026-11-25', fri: '2026-11-27' },
      lifts: {
        mon: { Squat: [{ w: '100', r: '5', c: true }, { w: '100', r: '5', c: true }], 'Bench Press': [{ w: '70', r: '5', c: true }] },
        wed: { Deadlift: [{ w: '140', r: '3', c: true }] },
      },
      liftOrder: { mon: ['Squat', 'Bench Press'], wed: ['Deadlift'] },
      liftMeta: { mon: {}, wed: {} },
      gymStats: { mon: { time: '52:00' } },
      gymRpe: { mon: '8' },
      notes: { mon: 'Felt strong.' },
      runSessions: { fri: [{ sessionId: 'run_tap_1', source: 'manual', localDate: '2026-11-27', startTs: 1000, dist: '5', time: '26:00' }] },
      runs: { fri: { sessionId: 'run_tap_1', source: 'manual', localDate: '2026-11-27', startTs: 1000, dist: '5', time: '26:00' } },
      bodyWeight: { mon: '82' },
    },
  },
  bodyWeightLog: [{ date: '2026-11-23', kg: 82 }, { date: '2026-11-27', kg: 81.6 }],
  bodyMeasurements: [{ date: '2026-11-23', waist: 84 }],
  customPrograms: [],
  routines: [],
  libraryFolders: [],
  customExercises: [],
  streak: { current: 2, longest: 4, lastActivityDate: '2026-11-27', freezes: 0 },
  progressPhotos: [],
  lastBackupAt: '2026-11-28T09:00:00.000Z',
};

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const context = await createBrowserContext(browser, { viewport: { width: 390, height: 844 } });
await context.addInitScript(pinClock, Date.parse('2026-11-29T09:00:00+11:00'));
await context.addInitScript((state) => {
  window.localStorage.setItem('hybrid_engine_v2_state', JSON.stringify(state));
}, STATE);
const page = await context.newPage();
page.setDefaultTimeout(4000);
const consoleErrors = [];
page.on('pageerror', (error) => consoleErrors.push(String(error)));

// ── Location probe ──────────────────────────────────────────────────────────
/** Runs in the page. Returns the destination id currently on screen. */
function probeLocation() {
  const visible = (el) => {
    if (!el) return false;
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return false;
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0.05;
  };
  const dialog = [...document.querySelectorAll('[aria-modal="true"]')].find(visible);
  if (dialog) return { kind: 'sheet', id: '', label: dialog.getAttribute('aria-label') || '' };
  // The action menu is a popover, not a dialog, but it still takes the tap.
  const menu = [...document.querySelectorAll('.action-menu, [role="menu"]')].find(visible);
  if (menu) return { kind: 'sheet', id: 'sheet/action-menu', label: menu.getAttribute('aria-label') || '' };

  const settings = document.getElementById('settingsOverlay');
  if (settings && !settings.hasAttribute('inert') && getComputedStyle(settings).display !== 'none') {
    const route = location.hash.replace(/^#\/settings\/?/, '').replace(/\/$/, '');
    const pages = {
      '': 'settings', workout: 'settings/training.workout', 'timer-alerts': 'settings/training.timers',
      'plan-schedule': 'settings/training.schedule', reminders: 'settings/training.reminders',
      units: 'settings/once.units', equipment: 'settings/once.equipment', 'look-home': 'settings/once.look',
      modules: 'settings/once.modules', watches: 'settings/connections.watches',
      integrations: 'settings/connections.integrations', 'ai-coach': 'settings/connections.coach',
      data: 'settings/data.backup', about: 'settings/about', profile: 'profile',
    };
    return { kind: 'screen', id: pages[route] || 'settings', label: route };
  }
  // History and Quick Activity are full screens that open over the active tab.
  const activities = document.getElementById('activitiesScreen');
  if (activities && getComputedStyle(activities).display !== 'none' && activities.getBoundingClientRect().height > 0) {
    return { kind: 'screen', id: activities.dataset.view === 'detail' ? 'history/detail' : 'history/activities', label: '' };
  }
  const quickActivity = document.getElementById('activityScreen');
  if (quickActivity && getComputedStyle(quickActivity).display !== 'none' && quickActivity.getBoundingClientRect().height > 0) {
    return { kind: 'sheet', id: 'train/landing', label: 'quick-run' };
  }
  if (document.getElementById('view-home')?.classList.contains('active')) return { kind: 'screen', id: 'home', label: '' };
  if (document.getElementById('view-profile')?.classList.contains('active')) return { kind: 'screen', id: 'profile', label: '' };
  if (document.getElementById('view-workout')?.classList.contains('active')) {
    const exercise = document.getElementById('trainExerciseScreen');
    if (exercise && !exercise.hidden) return { kind: 'screen', id: 'train/exercise', label: '' };
    const library = document.getElementById('trainLibraryScreen');
    if (library && !library.hidden) return { kind: 'screen', id: 'train/library', label: '' };
    const cockpit = document.getElementById('trainCockpit');
    return { kind: 'screen', id: cockpit && !cockpit.hidden ? 'train/cockpit' : 'train/landing', label: '' };
  }
  if (document.getElementById('view-program')?.classList.contains('active')) {
    const shown = (id) => visible(document.getElementById(id));
    if (shown('builderViewContainer')) return { kind: 'screen', id: 'plans/editor', label: '' };
    if (shown('programDetailScreen')) return { kind: 'screen', id: 'plans/detail', label: '' };
    if (shown('plansBrowseScreen')) return { kind: 'screen', id: 'plans/browse', label: '' };
    return { kind: 'screen', id: 'plans/home', label: '' };
  }
  if (document.getElementById('view-analytics')?.classList.contains('active')) {
    const section = [...document.querySelectorAll('#view-analytics .analytics-section.active')]
      .find((el) => visible(el) && !el.classList.contains('analytics-section--hidden'));
    const map = {
      'analytics-hub': 'progress/hub', 'analytics-hybrid-score': 'progress/hybrid-score',
      'analytics-weekly-review': 'progress/weekly-review', 'analytics-projections': 'progress/projections',
      'analytics-strength': 'progress/strength', 'analytics-strength-volume': 'progress/strength-volume',
      'analytics-strength-entity': 'progress/exercise', 'analytics-strength-metric': 'progress/strength-metric',
      'analytics-recovery': 'progress/recovery', 'analytics-recovery-metric': 'progress/recovery-metric',
      'analytics-recovery-performance': 'progress/recovery-performance',
      'analytics-running': 'progress/running', 'analytics-running-metric': 'progress/running-metric',
      'analytics-run-performance': 'progress/run-performance',
      'analytics-bodyweight': 'progress/bodyweight', 'analytics-measures': 'progress/measures',
      'analytics-muscle-load': 'progress/muscle-load', 'analytics-fasting': 'progress/fasting',
    };
    let id = (section && map[section.id]) || 'progress/unknown';
    // The Review screen is one section with three periods. The active period IS
    // the destination: Week | Month | Year are three declared screens.
    if (section && section.id === 'analytics-weekly-review') {
      const activeTab = section.querySelector('.an-tab--active')?.getAttribute('data-an-tab');
      id = activeTab === 'month' ? 'progress/monthly-report' : activeTab === 'year' ? 'progress/year-review' : 'progress/weekly-review';
    }
    return { kind: 'screen', id, label: section?.id || '' };
  }
  return { kind: 'screen', id: 'unknown', label: '' };
}
/** Runs in the page: tag every interactive control and return its facts. */
function snapshotControls() {
  document.querySelectorAll('[data-tapmap-id]').forEach((el) => el.removeAttribute('data-tapmap-id'));
  const selector = 'button, [role="button"], a[href], [data-action]';
  const out = [];
  let index = 0;
  const history = document.getElementById('activitiesScreen');
  const scope = history && getComputedStyle(history).display !== 'none' && history.getBoundingClientRect().height > 0
    ? history : document;
  for (const el of scope.querySelectorAll(selector)) {
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    // No client rects means an ancestor is display:none (a view we are not on).
    if (el.getClientRects().length === 0) continue;
    if (el.closest('[inert]') || el.closest('[aria-hidden="true"]')) continue;
    // A control inside a hidden view is not tappable.
    const hiddenView = el.closest('.view-container:not(.active), .analytics-section:not(.active)');
    if (hiddenView) continue;
    const action = el.getAttribute('data-action') || '';
    if (!action) continue;
    const name = (el.getAttribute('aria-label') || el.getAttribute('title')
      || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    const entry = {
      id: String(index),
      action,
      name,
      role: el.getAttribute('role') || el.tagName.toLowerCase(),
      width: Math.round(box.width),
      height: Math.round(box.height),
      disabled: el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true',
      attributes: {
        target: el.getAttribute('data-target'),
        nav: el.getAttribute('data-nav'),
        context: el.getAttribute('data-context'),
        page: el.getAttribute('data-page'),
        // Repeated rows (a plan list, an exercise list) share an action and
        // context. Without their own identity the crawler probes the FIRST row
        // and silently skips the rest.
        identity: el.getAttribute('data-exname') || el.getAttribute('data-entity-name')
          || el.getAttribute('data-entity') || el.getAttribute('data-program-id')
          || el.getAttribute('data-activity-id') || el.getAttribute('data-liftname') || '',
      },
    };
    el.setAttribute('data-tapmap-id', entry.id);
    out.push(entry);
    index += 1;
  }
  return out;
}

const results = [];
const visited = new Set();
const reached = new Set();
const queue = [];
const seenActions = new Set();

async function current() {
  return page.evaluate(probeLocation);
}

/**
 * Poll until the location leaves `beforeId` AND holds still for two samples.
 * A router that clears the section classes before rendering would otherwise be
 * caught mid-switch and reported as `progress/unknown`.
 */
async function settleLocation(beforeId, timeout = 1200) {
  const started = Date.now();
  let previous = null;
  let now = await current();
  while (Date.now() - started < timeout) {
    const moved = now.id !== beforeId || now.kind === 'sheet';
    if (moved && previous && previous.id === now.id && previous.kind === now.kind) return now;
    previous = moved ? now : null;
    await page.waitForTimeout(80);
    now = await current();
  }
  return now;
}

async function openOrigin(originId) {
  // A previous origin may have left a sheet or Settings covering the nav bar;
  // clear it first or the tab click lands on the overlay.
  if ((await current()).kind === 'sheet') await closeSheet();
  if (!originId.startsWith('history/')) await closeHistoryTo(originId);
  if ((await current()).id.startsWith('settings') && !originId.startsWith('settings')) {
    await page.evaluate(() => { location.hash = ''; });
    await page.waitForTimeout(120);
    const close = page.locator('[data-action="close-settings"]').first();
    if (await close.count()) await close.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
  if (originId === 'history/activities' || originId === 'history/detail') {
    await page.reload();
    await page.waitForSelector('#view-home.active', { timeout: 15000 });
    await openOrigin('home');
    await page.locator('#view-home [data-action="open-activities"]').first().click();
    await page.waitForSelector('#activitiesScreen[data-view="list"]:visible', { timeout: 4000 });
    if (originId === 'history/detail') {
      await page.locator('#activitiesScreen [data-action="open-activity-detail"]').first().click();
      await page.waitForSelector('#activitiesScreen[data-view="detail"]:visible', { timeout: 4000 });
    }
    return;
  }
  // Tabs first: a click is how an athlete arrives.
  const tab = originId === 'home' ? 'home'
    : originId === 'train/landing' || originId === 'train/cockpit' || originId === 'train/library'
      || originId === 'train/exercise' ? 'workout'
      : originId === 'progress/hub' ? 'analytics' : originId === 'plans/home' ? 'program' : null;
  if (tab) {
    await page.locator(`.bottom-nav [data-action="switch-tab"][data-target="${tab}"]`).first().click();
    await page.waitForTimeout(120);
    if (originId === 'train/library' || originId === 'train/exercise') {
      await page.locator('#trainLanding [data-action="open-exercise-library"]').first().click();
      await page.waitForSelector('#trainLibraryScreen:not([hidden])', { timeout: 3000 });
      await page.waitForTimeout(200);
    }
    if (originId === 'train/exercise') {
      // The fixture has Bench Press history, so the pushed face also has the
      // Progress route the crawl needs to inventory.
      await page.fill('#exLibSearch', 'Bench Press');
      await page.waitForTimeout(220);
      const benchName = resolveExercise('Bench Press')?.name;
      if (!benchName) throw new Error('Bench Press fixture no longer resolves');
      await page.locator(`#exLibList [data-action="open-exercise-detail"][data-exname="${benchName}"]`).first().click();
      await page.waitForSelector('#trainExerciseScreen:not([hidden])', { timeout: 3000 });
      await page.waitForTimeout(200);
    }
    return;
  }
  if (originId.startsWith('settings')) {
    await page.evaluate((hash) => { location.hash = hash; }, `#${originId.replace('settings', '/settings')}`);
    await page.waitForTimeout(200);
    return;
  }
  // A deep Progress screen: reload to the fixture, open the hub, then take the
  // control that owns it. Every hub-level destination has one.
  await page.reload();
  await page.waitForTimeout(300);
  await page.locator('.bottom-nav [data-action="switch-tab"][data-target="analytics"]').first().click();
  await page.waitForTimeout(200);
  const context = originId.startsWith('progress/') ? originId.slice('progress/'.length) : '';
  const opener = context ? `[data-action="open-analytics"][data-context="${context}"]` : null;
  if (opener && await page.locator(opener).count()) {
    await page.locator(opener).first().click();
    await page.waitForTimeout(240);
    return;
  }
  throw new Error(`no opener for ${originId}`);
}

async function returnTo(originId) {
  if (await ensureOrigin(originId)) return;
  await page.reload();
  await page.waitForTimeout(200);
}

/** Put the app back on `originId`, closing a sheet or Settings first. */
async function ensureOrigin(originId) {
  let now = await current();
  if (now.kind === 'sheet') {
    now = await closeSheet();
  }
  if (now.id.startsWith('settings') && !originId.startsWith('settings')) {
    // Settings is a route over the app; leave it the way an athlete does.
    await page.evaluate(() => { location.hash = ''; });
    await page.waitForTimeout(120);
    const closed = await page.locator('[data-action="close-settings"]').count();
    if (closed) {
      await page.locator('[data-action="close-settings"]').first().click().catch(() => {});
      await page.waitForTimeout(150);
    }
    now = await current();
  }
  now = await closeHistoryTo(originId);
  if (now.id === originId) return true;
  try {
    await openOrigin(originId);
  } catch {
    return false;
  }
  const after = await current();
  return after.id === originId;
}

async function closeHistoryTo(originId) {
  let now = await current();
  for (let count = 0; count < 2 && now.id.startsWith('history/') && now.id !== originId; count += 1) {
    const close = page.locator('[data-action="close-activities"]').first();
    if (await close.count()) {
      await close.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(150);
      now = await current();
    }
  }
  return now;
}

/** Escape closes a managed modal; fall back to its own close control. */
async function closeSheet() {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const now = await current();
    if (now.kind !== 'sheet') return now;
    // Quick Activity is a full screen, not a managed modal; its own Cancel is
    // the way out (Escape would not close it).
    const quickCancel = page.locator('#activityScreen [data-action="cancel-quick-activity"]').first();
    if (await quickCancel.count() && await quickCancel.isVisible().catch(() => false)) {
      await quickCancel.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(150);
      continue;
    }
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(120);
  }
  let now = await current();
  if (now.kind !== 'sheet') return now;
  const close = page.locator('[aria-modal="true"] [data-action^="close-"]').first();
  if (await close.count()) {
    await close.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(120);
  }
  return current();
}

try {
  await page.goto(BASE);
  await page.waitForSelector('#view-home.active', { timeout: 15000 });
  await page.waitForTimeout(400);

  const tabOrigins = ['home', 'train/landing', 'progress/hub', 'plans/home'];
  let settingsOriginQueued = false;
  const seeds = surface === 'progress' ? ['progress/hub']
    : surface === 'plans' ? ['plans/home']
      : surface === 'settings' ? ['settings']
        : surface === 'train' ? ['train/landing']
          : tabOrigins;
  queue.push(...seeds);

  while (queue.length && visited.size < maxOrigins) {
    const originId = queue.shift();
    if (!originId || visited.has(originId)) continue;
    if (surface && !originId.startsWith(surface) && !(surface === 'tabs' && tabOrigins.includes(originId))) continue;
    visited.add(originId);

    await openOrigin(originId).catch(() => {});
    const before = await current();
    if (before.id !== originId) {
      // The origin did not open (a module gate, or a fixture without data).
      results.push({
        destination: originId, action: '', name: '', intent: 'origin',
        expected: originId, landed: before.id, outcome: 'origin-unreachable', code: null,
        note: `could not open ${originId}`,
      });
      continue;
    }
    reached.add(originId);

    // Each iteration re-snapshots: returning to the origin re-renders it, which
    // replaces the tagged nodes. Iterating a stale NodeList silently skipped
    // every control after the first navigation.
    const controlKey = (control) => [
      control.action, control.attributes.context, control.attributes.target,
      control.attributes.page, control.attributes.identity,
    ].join('|');
    const tried = new Set();
    let guard = 0;
    while (guard < 40) {
      guard += 1;
      if (!(await ensureOrigin(originId))) {
        results.push({
          destination: originId, action: '', name: '', intent: 'origin',
          expected: null, landed: (await current()).id, outcome: 'origin-lost', code: null,
          note: `could not return to ${originId}`,
        });
        break;
      }
      const controls = await page.evaluate(snapshotControls);
      if (debug && guard === 1) console.log(`[${originId}] ${controls.length} controls: ${controls.map((c) => `${c.action}${c.attributes.context ? `(${c.attributes.context})` : ''}`).join(', ').slice(0, 900)}`);
      const control = controls.find((candidate) => !tried.has(controlKey(candidate)));
      if (!control) break;
      tried.add(controlKey(control));
      const before = await current();
      const category = categoryOf(control.action);
      if (control.disabled) {
        results.push({
          destination: originId, action: control.action, name: control.name, intent: category,
          expected: expectedDestination(control.action, control.attributes), landed: before.id,
          outcome: 'disabled', code: null, note: 'control is disabled',
        });
        continue;
      }
      if (!['navigate', 'sheet', 'dismiss'].includes(category)) {
        results.push({
          destination: originId, action: control.action, name: control.name, intent: category,
          expected: null, landed: before.id, outcome: 'declared-not-probed', code: null,
          note: `${category} controls are inventoried, not probed`,
        });
        continue;
      }

      const locator = page.locator(`[data-tapmap-id="${control.id}"]`);
      if (!(await locator.count())) continue;
      let clicked = true;
      await locator.first().click({ timeout: 1500 }).catch(() => { clicked = false; });
      // A tap may render asynchronously (a lazy screen, a sheet, a route), so
      // wait for the location to actually change instead of trusting a delay.
      const after = clicked ? await settleLocation(before.id, 900) : await current();
      if (!clicked) {
        results.push({
          destination: originId, action: control.action, name: control.name, intent: category,
          expected: null, landed: (await current()).id, outcome: 'unclickable', code: null,
          note: 'control could not be clicked (covered or inert)',
        });
        if (debug) console.log(`  [${originId}] ${control.action} "${control.name}" UNCLICKABLE`);
        continue;
      }
      let afterClose = after;
      if (after.kind === 'sheet') afterClose = await closeSheet();

      const expected = category === 'navigate'
        ? expectedDestination(control.action, control.attributes)
        : null;
      const aliasOf = expected ? (destinationById(expected)?.aliasOf || null) : null;
      const verdict = judgeTap({
        action: control.action,
        name: control.name,
        expected,
        intent: category,
        landed: after.kind === 'sheet' ? before.id : after.id,
        before: before.id,
        openedSheet: category === 'sheet' && after.kind === 'sheet' ? 'sheet' : null,
        aliasOf,
      });
      if (debug) console.log(`  [${originId}] ${control.action} "${control.name}" → ${after.kind === 'sheet' ? 'sheet' : after.id} ${verdict.code || verdict.outcome}`);
      // A sheet's identity is not mapped yet, so a sheet that opened is clean.
      if (category === 'sheet' && after.kind === 'sheet') { verdict.code = null; verdict.outcome = 'sheet'; }
      results.push(verdict);

      if (category === 'navigate' && after.kind === 'screen' && after.id !== before.id && !visited.has(after.id)) {
        queue.push(after.id);
      }
      if (after.kind === 'sheet') {
        const returned = judgeReturn({ before: before.id, after: afterClose.id });
        if (returned.code) {
          results.push({
            destination: originId, action: control.action, name: control.name, intent: 'dismiss',
            expected: null, landed: afterClose.id, outcome: 'dead-end', code: returned.code, note: returned.note,
          });
        }
      }
      const next = afterClose;
      if (next.id !== before.id || next.kind === 'sheet') await returnTo(originId);
    }

    // Settings is reachable from several screens but is its own origin.
    if (!settingsOriginQueued && originId === 'home') {
      settingsOriginQueued = true;
      queue.push('settings');
    }
  }

  // Settings pages are routes; crawl the root and then each page. The origin id
  // is the registry id (`settings/once.units`), never the route segment.
  if (!surface || surface === 'settings') {
    const routes = [
      ['', 'settings'], ['workout', 'settings/training.workout'], ['timer-alerts', 'settings/training.timers'],
      ['plan-schedule', 'settings/training.schedule'], ['reminders', 'settings/training.reminders'],
      ['units', 'settings/once.units'], ['equipment', 'settings/once.equipment'], ['look-home', 'settings/once.look'],
      ['modules', 'settings/once.modules'], ['data', 'settings/data.backup'], ['about', 'settings/about'],
    ];
    for (const [route, originId] of routes) {
      if (reached.has(originId)) continue;
      visited.add(originId);
      await page.evaluate((hash) => { location.hash = hash; }, `#/settings${route ? `/${route}` : ''}`);
      await page.waitForTimeout(220);
      const before = await current();
      if (before.id !== originId) continue;
      reached.add(originId);
      const controls = await page.evaluate(snapshotControls);
      for (const control of controls) {
        const category = categoryOf(control.action);
        const expected = category === 'navigate' ? expectedDestination(control.action, control.attributes) : null;
        results.push({
          destination: originId, action: control.action, name: control.name, intent: category,
          expected, landed: before.id,
          outcome: category === 'navigate' ? 'inventoried' : 'declared-not-probed', code: null,
          note: category === 'navigate' ? 'settings pages are crawled for inventory only in N0b' : '',
        });
      }
    }
  }
} finally {
  const counts = summarise(results);
  const defects = results.filter((result) => result.code);
  const coverage = [...reached];
  const unavailable = [...visited].filter((origin) => !reached.has(origin));
  const report = {
    generatedAt: new Date().toISOString(),
    surface: surface || 'all',
    originsVisited: coverage.length,
    origins: coverage,
    originsAttempted: visited.size,
    unreachableOrigins: unavailable,
    counts,
    defects,
    results,
  };
  await mkdir(path.join(ROOT, 'docs/audit'), { recursive: true });
  await writeFile(path.join(ROOT, 'docs/audit/tap-map.json'), `${JSON.stringify(report, null, 2)}\n`);

  const lines = [
    '# Tap map — crawled destinations and taps',
    '',
    '> Generated by `npm run tap:map`. Do not hand-edit; regenerate after a UI change.',
    '',
    `- Origins reached: **${coverage.length}** of **${visited.size}** attempted`,
    `- Taps probed: **${counts.probed}** · declared not probed: **${counts.declared}**`,
    `- Defects: **${defects.length}**`,
    '',
    '## Defects',
    '',
  ];
  if (!defects.length) lines.push('_None found in this crawl._');
  else {
    lines.push('| Code | Origin | Control | Expected | Landed | Note |', '| --- | --- | --- | --- | --- | --- |');
    for (const defect of defects) {
      lines.push(`| ${defect.code} | \`${defect.destination}\` | ${defect.name || defect.action} | \`${defect.expected || '—'}\` | \`${defect.landed}\` | ${defect.note || ''} |`);
    }
  }
  lines.push('', '## Origins reached', '', ...coverage.map((origin) => `- \`${origin}\``), '');
  lines.push('## Origins not reached by this fixture', '', ...unavailable.map((origin) => `- \`${origin}\``), '');
  await writeFile(path.join(ROOT, 'docs/audit/tap-map.md'), lines.join('\n'));

  console.log(`tap map: ${coverage.length}/${visited.size} origins reached · ${counts.probed} probed · ${counts.declared} declared · ${defects.length} defects`);
  for (const defect of defects.slice(0, 25)) {
    console.log(`  ${defect.code}  ${defect.destination}  ${defect.action}  "${defect.name}"  → ${defect.landed}`);
  }
  if (consoleErrors.length) console.log(`page errors: ${consoleErrors.slice(0, 3).join(' | ')}`);

  await context.close();
  await browser.close();
  server.close();

  if (required && defects.some((defect) => ['D1', 'D3', 'D4', 'D8'].includes(defect.code))) process.exitCode = 1;
}
