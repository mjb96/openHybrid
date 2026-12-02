// =============================================================================
// UX1 — ACTIVE STRENGTH WORKOUT BROWSER CHECK
//
// Drives the REAL cockpit against the deterministic synthetic athlete
// (scripts/lib/synthetic-athlete.mjs) and asserts the experience contract:
//   • exercise identity + a reviewed form-guide still where media exists;
//   • prescribed and previous performance visible before typing;
//   • the engine's own next-load suggestion, with one explicit "Use" action
//     that fills blank rows and never completes them;
//   • fast logging: tick, next-field focus, completed feedback, rest timer;
//   • named exercise navigation and real session progress;
//   • resume, offline reload and a hybrid (lift + run) day;
//   • 320/390/412, light/dark, 200% text, 44px controls and keyboard flow.
//
// It never touches a real athlete's storage: the fixture is authored in the
// repository and seeded into a fresh isolated browser context.
// =============================================================================
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';
import {
  buildSyntheticAthleteState,
  SYNTHETIC_CLOCK_MS,
  SYNTHETIC_STORAGE_KEY,
  SYNTHETIC_TIMEZONE,
} from './lib/synthetic-athlete.mjs';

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
    if (!res.headersSent) res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://127.0.0.1:${/** @type {any} */ (server.address()).port}`;

const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const shotDir = process.env.UX1_SCREENSHOTS;

async function screenshot(page, name, { fullPage = false } = {}) {
  if (!shotDir) return;
  await page.screenshot({ path: path.join(shotDir, `${name}.png`), fullPage });
}

async function newPage(browser, { width = 390, height = 844, theme = 'dark', zoom = false } = {}) {
  const context = await createBrowserContext(browser, {
    viewport: { width, height },
    deviceScaleFactor: 2,
    timezoneId: SYNTHETIC_TIMEZONE,
    colorScheme: theme,
  });
  const state = buildSyntheticAthleteState({ theme });
  await context.addInitScript(([key, value]) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, value);
  }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
  await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error' && !/frame-ancestors.*ignored|net::ERR_|navigator\.vibrate/.test(message.text())) {
      errors.push(message.text());
    }
  });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForSelector('#view-home.active', { timeout: 15000 });
  if (zoom) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  return { context, page, errors };
}

async function enterCockpit(page) {
  await page.click('.nav-item[data-target="workout"]');
  await page.waitForSelector('#trainLanding .tl-today');
  const primary = page.locator('#trainLanding .tl-today__primary');
  if (await primary.count()) {
    await primary.first().click();
  } else {
    const secondary = page.locator('#trainLanding .tl-today__secondary');
    if (await secondary.count()) {
      await secondary.first().click();
      await page.waitForSelector('#programWorkoutPicker.active');
      await page.locator('#programWorkoutPicker [data-action="select-program-workout"][data-day="mon"]').first().click();
    }
  }
  await page.waitForSelector('#trainCockpit:not([hidden])');
  await page.waitForSelector('#cockpitExercisesContainer .cockpit-exercise');
}

async function startOrResume(page) {
  const activeHead = page.locator('#cockpitActiveHead');
  if (await activeHead.isVisible()) return;
  const start = page.locator('#startWorkoutBtn');
  if (await start.isVisible()) await start.click();
  else await page.evaluate(() => document.querySelector('#startWorkoutBtn')?.click());
  await page.waitForSelector('#cockpitActiveHead:not([hidden])');
  await page.waitForTimeout(250);
}

const activeCard = (page) => page.locator('#cockpitExercisesContainer .cockpit-exercise:not(.collapsed)').first();

async function openFormGuide(page) {
  const media = activeCard(page).locator('.cockpit-focus__media, .cockpit-focus--guide').first();
  const before = await page.evaluate(() => document.activeElement?.className || '');
  await media.click();
  await page.waitForSelector('#exerciseDetailModal.active');
  await page.waitForTimeout(250);
  const guideText = (await page.locator('#exerciseDetailBody').textContent()) || '';
  const close = page.locator('#exerciseDetailModal [data-action="close-exercise-detail"]');
  const closeSize = await close.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  });
  await close.click();
  await page.waitForFunction(() => !document.getElementById('exerciseDetailModal')?.classList.contains('active'));
  const after = await page.evaluate(() => document.activeElement?.className || '');
  return { guideText, closeSize, before, after };
}

async function runVisualPass(browser, { width, theme, zoom = false }) {
  const tag = `${width}px ${theme}${zoom ? ' 200%' : ''}`;
  const { context, page, errors } = await newPage(browser, { width, theme, zoom });
  try {
    await enterCockpit(page);
    await startOrResume(page);
    const card = activeCard(page);
    await card.waitFor({ state: 'visible' });
    await page.waitForFunction(() => {
      const img = document.querySelector('.cockpit-exercise:not(.collapsed) .cockpit-focus img');
      return !!img && img.complete && img.naturalWidth > 0;
    }, { timeout: 5000 }).catch(() => {});

    const seen = await card.evaluate((element) => {
      const focus = element.querySelector('.cockpit-focus');
      const media = element.querySelector('.cockpit-focus__media img, .cockpit-focus--guide img');
      const use = element.querySelector('.cockpit-focus__use');
      const mediaButton = element.querySelector('.cockpit-focus__media, .cockpit-focus--guide');
      const rect = (node) => node ? node.getBoundingClientRect() : null;
      const useRect = rect(use);
      return {
        name: element.querySelector('.cockpit-ex-name')?.textContent?.trim() || '',
        target: element.querySelector('.cockpit-ex-target')?.textContent?.trim() || '',
        focusText: focus?.textContent || '',
        focusKind: focus?.getAttribute('data-focus-kind') || '',
        mediaSrc: media?.getAttribute('src') || '',
        mediaLoaded: !!media && media.complete && media.naturalWidth > 0,
        mediaLabel: mediaButton?.getAttribute('aria-label') || '',
        useSize: useRect ? { w: Math.round(useRect.width), h: Math.round(useRect.height) } : null,
        progressNow: element.querySelector('.cockpit-ex-progress-bar')?.getAttribute('aria-valuenow'),
        progressMax: element.querySelector('.cockpit-ex-progress-bar')?.getAttribute('aria-valuemax'),
        nextRows: element.querySelectorAll('.cockpit-set-row.is-next').length,
        prevText: element.querySelector('.previous-session')?.textContent || '',
        expandedCards: document.querySelectorAll('#cockpitExercisesContainer .cockpit-exercise:not(.collapsed)').length,
      };
    });

    check(/Barbell Bench Press/.test(seen.name), `${tag}: current exercise name is not prominent ("${seen.name}")`);
    check(/4 × 5/.test(seen.target), `${tag}: target is missing ("${seen.target}")`);
    check(seen.focusKind === 'suggestion', `${tag}: the engine suggestion is not the focus block (${seen.focusKind})`);
    check(/Next set/i.test(seen.focusText), `${tag}: focus block does not say what is next`);
    check(/82\.5kg × 5/.test(seen.focusText), `${tag}: focus block does not show the engine's 82.5kg × 5 (${seen.focusText})`);
    check(/Last 80kg × 5/.test(seen.focusText), `${tag}: previous performance is not visible in the focus block`);
    check(seen.useSize && seen.useSize.h >= 44 && seen.useSize.w >= 44,
      `${tag}: Use suggestion is ${seen.useSize?.w}×${seen.useSize?.h}, below 44px`);
    check(seen.progressNow === '0' && seen.progressMax === '4',
      `${tag}: card progress should start at 0/4, got ${seen.progressNow}/${seen.progressMax}`);
    check(seen.nextRows === 1, `${tag}: exactly one next-set cue expected, got ${seen.nextRows}`);
    check(seen.expandedCards === 1, `${tag}: expected one open exercise, got ${seen.expandedCards}`);

    check(/Last performed/i.test(seen.prevText) && /80kg × 5/.test(seen.prevText),
      `${tag}: the previous-session disclosure lost its evidence`);
    check(!!seen.mediaSrc && seen.mediaLoaded, `${tag}: the reviewed form still did not load (${seen.mediaSrc})`);
    check(/form guide/i.test(seen.mediaLabel), `${tag}: the media button lacks an accessible form-guide name`);

    const guide = await openFormGuide(page);
    check(/How to perform it/.test(guide.guideText), `${tag}: form guide did not open the reviewed instructions`);
    check(guide.closeSize && guide.closeSize.height >= 44, `${tag}: form guide close is below 44px`);
    check(/cockpit-focus/.test(guide.after), `${tag}: closing the guide did not return focus to the card's form control`);

    const layout = await page.evaluate(() => {
      const root = document.documentElement;
      const sticky = document.querySelector('.cockpit-active-sticky');
      const card = document.querySelector('#cockpitExercisesContainer .cockpit-exercise:not(.collapsed)');
      const cardTop = card?.getBoundingClientRect().top || 0;
      const stickyBottom = sticky?.getBoundingClientRect().bottom || 0;
      const small = [...document.querySelectorAll('#trainCockpit button, #cockpitTimerBar button')]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden'
            && (rect.width < 44 || rect.height < 44);
        })
        .map((el) => `${(el.textContent || '').trim().slice(0, 24)}:${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`);
      return {
        pageOverflow: root.scrollWidth - root.clientWidth,
        cardClipped: cardTop < stickyBottom - 1,
        cardTop: Math.round(cardTop),
        stickyBottom: Math.round(stickyBottom),
        small,
      };
    });
    check(layout.pageOverflow <= 1, `${tag}: the cockpit overflows horizontally by ${layout.pageOverflow}px`);
    check(!layout.cardClipped, `${tag}: the active card starts under the sticky band (${layout.cardTop} < ${layout.stickyBottom})`);
    check(layout.small.length === 0, `${tag}: controls below 44px: ${layout.small.join(', ')}`);
    check(errors.length === 0, `${tag}: browser errors: ${errors.join(' | ')}`);

    await screenshot(page, `ux1-after-${width}-${theme}${zoom ? '-200' : ''}`);
    console.log(`  ${tag} · ${seen.focusText.split('\n').filter(Boolean).slice(0, 2).join(' · ')}`);
  } finally {
    await context.close();
  }
}

async function runInteractionPass(browser) {
  const { context, page, errors } = await newPage(browser, { width: 390, theme: 'dark' });
  try {
    await enterCockpit(page);
    await startOrResume(page);
    const card = activeCard(page);

    // Accept the suggestion: fills blank rows, never completes them.
    await card.locator('.cockpit-focus__use').click();
    await page.waitForTimeout(120);
    const accepted = await card.evaluate((element) => ({
      weights: [...element.querySelectorAll('.cockpit-set-row:not(.type-warmup) .input-weight-node')].map((input) => input.value),
      reps: [...element.querySelectorAll('.cockpit-set-row:not(.type-warmup) .input-reps-node')].map((input) => input.value),
      completed: [...element.querySelectorAll('.cockpit-set-row .gym-check')].map((input) => input.checked),
      status: element.querySelector('.cockpit-focus__status')?.textContent || '',
      focused: document.activeElement?.className || '',
    }));
    check(accepted.weights.slice(0, 4).every((value) => value === '82.5'),
      `suggestion did not fill blank weights: ${accepted.weights.join(',')}`);
    check(accepted.reps.slice(0, 4).every((value) => value === '5'),
      `suggestion did not fill blank reps: ${accepted.reps.join(',')}`);
    check(accepted.completed.every((value) => value === false), 'Use suggestion must not complete any set');
    check(/Filled 4 sets at 82\.5kg/.test(accepted.status), `suggestion status is not honest: "${accepted.status}"`);
    check(/input-weight-node/.test(accepted.focused), 'Use suggestion should focus the first weight field');

    // Tick S1 and prove the fast-logging feedback path.
    await card.locator('.cockpit-set-row').nth(0).locator('.gym-check').click();
    await page.waitForTimeout(300);
    const logged = await page.evaluate(() => {
      const card = document.querySelector('#cockpitExercisesContainer .cockpit-exercise:not(.collapsed)');
      const rows = [...card.querySelectorAll('.cockpit-set-row')];
      const timer = document.getElementById('cockpitTimerBar');
      return {
        firstComplete: rows[0]?.classList.contains('is-complete'),
        secondNext: rows[1]?.classList.contains('is-next'),
        progressNow: card.querySelector('.cockpit-ex-progress-bar')?.getAttribute('aria-valuenow'),
        progressText: card.querySelector('.cockpit-ex-progress-count')?.textContent,
        sessionProgress: document.getElementById('cockpitSessionProgress')?.getAttribute('aria-valuenow'),
        sessionText: document.getElementById('cockpitSessionProgress')?.getAttribute('aria-valuetext'),
        rail: document.querySelector('#cockpitExerciseRail .cockpit-exercise-rail__item')?.getAttribute('aria-label'),
        timerActive: !!timer?.classList.contains('active'),
        timerClock: document.getElementById('cockpitTimerClock')?.textContent?.trim() || '',
        focusedRow: document.activeElement?.closest?.('.cockpit-set-row')?.getAttribute('data-set-index') || '',
      };
    });
    check(logged.firstComplete, 'ticking S1 did not mark the row complete');
    check(logged.secondNext, 'S2 was not marked as the next set');
    check(logged.progressNow === '1' && logged.progressText === '1/4',
      `card progress did not update (${logged.progressNow}, ${logged.progressText})`);
    check(logged.sessionProgress === '1', `session progress did not update (${logged.sessionProgress})`);
    check(/1 of 10 sets complete/.test(logged.sessionText || ''), `session progress text is wrong: "${logged.sessionText}"`);
    check(/1 of 4 sets done/.test(logged.rail || ''), `rail did not update: "${logged.rail}"`);
    check(logged.timerActive, 'ticking a set did not start the rest timer');
    check(/\d+:\d\d/.test(logged.timerClock), `rest timer has no clock: "${logged.timerClock}"`);
    check(logged.focusedRow === '1', `tick should focus the next set, focused row ${logged.focusedRow}`);

    // Keyboard: weight → value → next weight, all inside the real cockpit.
    await card.locator('.cockpit-set-row').nth(1).locator('.input-weight-node').focus();
    await page.keyboard.press('Enter');
    const afterFirstEnter = await page.evaluate(() => document.activeElement?.className || '');
    await page.keyboard.press('Enter');
    const afterSecondEnter = await page.evaluate(() => ({
      className: document.activeElement?.className || '',
      row: document.activeElement?.closest?.('.cockpit-set-row')?.getAttribute('data-set-index') || '',
    }));
    check(/input-set-value-node/.test(afterFirstEnter), `Enter did not move weight → value (${afterFirstEnter})`);
    check(/input-weight-node/.test(afterSecondEnter.className) && afterSecondEnter.row === '2',
      `Enter did not move value → next weight (${afterSecondEnter.className} row ${afterSecondEnter.row})`);

    // Named exercise navigation.
    await page.locator('#cockpitExerciseRail .cockpit-exercise-rail__item[data-liftname="Barbell Row"]').click();
    await page.waitForTimeout(300);
    const navigated = await page.evaluate(() => {
      const card = document.querySelector('#cockpitExercisesContainer .cockpit-exercise:not(.collapsed)');
      const rail = document.querySelector('#cockpitExerciseRail .cockpit-exercise-rail__item[aria-current="step"]');
      const sticky = document.querySelector('.cockpit-active-sticky');
      return {
        name: card?.querySelector('.cockpit-ex-name')?.textContent?.trim() || '',
        railName: rail?.getAttribute('data-liftname') || '',
        railText: rail?.textContent || '',
        cardTop: card?.getBoundingClientRect().top || 0,
        stickyBottom: sticky?.getBoundingClientRect().bottom || 0,
      };
    });
    check(/Barbell Row/.test(navigated.name), `rail navigation opened "${navigated.name}"`);
    check(navigated.railName === 'Barbell Row', `rail active state is "${navigated.railName}"`);
    check(/Row/.test(navigated.railText), 'rail still shows only numbers, not a recognisable exercise name');
    check(navigated.cardTop >= navigated.stickyBottom - 1,
      `jumped card starts under the sticky band (${Math.round(navigated.cardTop)} < ${Math.round(navigated.stickyBottom)})`);

    // Advanced controls are still reachable without being the default path.
    await page.locator('.cockpit-exercise:not(.collapsed) [data-action="open-exercise-options"]').click();
    await page.waitForSelector('.exercise-config-overlay');
    const optionsVisible = await page.evaluate(() => {
      const overlay = document.querySelector('.exercise-config-overlay');
      return !!overlay && /Set shape/.test(overlay.textContent || '') && /Load default/.test(overlay.textContent || '');
    });
    check(optionsVisible, 'advanced exercise options no longer open from the card');
    await page.click('.exercise-config-overlay [data-cm="cancel"]');
    await page.waitForTimeout(250);

    check(errors.length === 0, `interaction pass browser errors: ${errors.join(' | ')}`);
    await screenshot(page, 'ux1-after-interaction-390-dark');
  } finally {
    await context.close();
  }
}

async function runResumeAndOfflinePass(browser) {
  const { context, page, errors } = await newPage(browser, { width: 390, theme: 'dark' });
  try {
    await enterCockpit(page);
    await startOrResume(page);
    const card = activeCard(page);
    await card.locator('.cockpit-focus__use').click();
    await card.locator('.cockpit-set-row').nth(0).locator('.gym-check').click();
    await page.waitForTimeout(300);

    // Resume: a reload must return to the same live session and logged set.
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#view-home.active', { timeout: 15000 });
    await enterCockpit(page);
    await startOrResume(page);
    const resumed = await page.evaluate(() => {
      const card = document.querySelector('#cockpitExercisesContainer .cockpit-exercise:not(.collapsed)');
      return {
        active: !!document.getElementById('cockpitActiveHead') && !document.getElementById('cockpitActiveHead').hidden,
        checked: !!card?.querySelector('.cockpit-set-row .gym-check')?.checked,
        progress: card?.querySelector('.cockpit-ex-progress-bar')?.getAttribute('aria-valuenow'),
        focus: card?.querySelector('.cockpit-focus')?.getAttribute('data-focus-kind') || '',
      };
    });
    check(resumed.active, 'resume: the active-session head did not come back');
    check(resumed.checked, 'resume: the completed set was lost');
    check(resumed.progress === '1', `resume: card progress reset (${resumed.progress})`);
    check(resumed.focus === 'suggestion', 'resume: the next-set suggestion disappeared');

    // Offline: wait for the worker to own the app, then reload with no network.
    await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) throw new Error('no service worker');
      await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => setTimeout(() => reject(new Error('service worker not ready')), 20000)),
      ]);
    });
    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForSelector('#view-home.active', { timeout: 20000 });
    await enterCockpit(page);
    await startOrResume(page);
    const offline = await page.evaluate(() => {
      const card = document.querySelector('#cockpitExercisesContainer .cockpit-exercise:not(.collapsed)');
      const media = card?.querySelector('.cockpit-focus__media img, .cockpit-focus--guide img');
      return {
        name: card?.querySelector('.cockpit-ex-name')?.textContent?.trim() || '',
        focus: card?.querySelector('.cockpit-focus')?.getAttribute('data-focus-kind') || '',
        mediaLoaded: !!media && media.complete && media.naturalWidth > 0,
      };
    });
    check(/Barbell Bench Press/.test(offline.name), `offline: the cockpit did not restore ("${offline.name}")`);
    check(offline.focus === 'suggestion', 'offline: the suggestion block disappeared');
    check(offline.mediaLoaded, 'offline: the precached form still did not load');
    await screenshot(page, 'ux1-after-offline-390-dark');
    await context.setOffline(false);
    check(errors.length === 0, `resume/offline browser errors: ${errors.join(' | ')}`);
  } finally {
    await context.close();
  }
}

async function runHybridPass(browser) {
  const { context, page, errors } = await newPage(browser, { width: 390, theme: 'light' });
  try {
    await enterCockpit(page);
    await page.click('#cockpitDaySelectorBar .day-pill[data-day="thu"]');
    await page.waitForTimeout(300);
    const hybrid = await page.evaluate(() => {
      const run = document.getElementById('cockpitRunPanel');
      const names = [...document.querySelectorAll('#cockpitExercisesContainer .cockpit-ex-name')].map((el) => el.textContent.trim());
      return {
        title: document.getElementById('cockpitWorkoutTitle')?.textContent?.trim() || '',
        runVisible: !!run && !run.hidden && !run.classList.contains('run-collapsed'),
        runText: run?.textContent || '',
        names,
      };
    });
    check(/Push/i.test(hybrid.title), `hybrid: wrong workout title "${hybrid.title}"`);
    check(hybrid.runVisible, 'hybrid: the planned run panel is not visible');
    check(/Easy run|6 km|Run/i.test(hybrid.runText), 'hybrid: the run card does not name the planned run');
    check(hybrid.names.some((name) => /Incline/.test(name)), `hybrid: push lifts missing (${hybrid.names.join(', ')})`);
    await startOrResume(page);
    check(await page.locator('#cockpitActiveHead').isVisible(), 'hybrid: the session did not start');
    await screenshot(page, 'ux1-after-hybrid-390-light');
    check(errors.length === 0, `hybrid browser errors: ${errors.join(' | ')}`);
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
try {
  for (const [width, theme] of [[320, 'dark'], [390, 'dark'], [412, 'dark'], [390, 'light']]) {
    await runVisualPass(browser, { width, theme });
  }
  await runVisualPass(browser, { width: 320, theme: 'dark', zoom: true });
  await runInteractionPass(browser);
  await runResumeAndOfflinePass(browser);
  await runHybridPass(browser);
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

if (failures.length) {
  console.error('\nUX1 active-workout browser check failed:');
  failures.forEach((failure) => console.error(`  - ${failure}`));
  process.exit(1);
}
console.log('UX1 active-workout browser check passed.');
