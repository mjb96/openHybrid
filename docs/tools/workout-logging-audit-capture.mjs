// =============================================================================
// WORKOUT LOGGING / CALCULATION ACCURACY — PRODUCTION BEFORE CAPTURES
//
// Captures the real production build (default https://openhybrid.app) with a
// deterministic, fictional synthetic athlete only. Reproduces the Bulgarian
// Split Squat alignment defect and the current set-options sheet for the
// design audit. This is evidence tooling, not a required product gate.
//
//   node docs/tools/workout-logging-audit-capture.mjs
//   AUDIT_URL=http://127.0.0.1:4173 node docs/tools/workout-logging-audit-capture.mjs
// =============================================================================
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveChromium } from '../../scripts/browser-runtime.mjs';
import {
  buildSyntheticAthleteState,
  SYNTHETIC_CLOCK_MS,
  SYNTHETIC_STORAGE_KEY,
  SYNTHETIC_TIMEZONE,
} from '../../scripts/lib/synthetic-athlete.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'docs/screenshots/workout-logging-calculation');
const URL = process.env.AUDIT_URL || 'https://openhybrid.app';
await mkdir(OUT, { recursive: true });

const runtime = await resolveChromium();
if (!runtime) {
  console.error('workout logging audit capture: no Chromium available');
  process.exit(1);
}
const { chromium, executablePath } = runtime;
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });

/** Synthetic state with a Bulgarian Split Squat block at the top of Monday. */
function auditState(theme) {
  const state = buildSyntheticAthleteState({ theme });
  const program = state.customPrograms[0];
  const lift = 'Bulgarian Split Squat';
  program.days.mon.lifts = [lift, ...program.days.mon.lifts.filter((name) => name !== lift)];
  program.prescriptions.mon[lift] = { sets: 3, reps: 10, restSec: 90 };
  state.weeks['5'].lifts.mon = {
    [lift]: [
      { w: '20', r: '10', c: false, basis: 'per-side' },
      { w: '20', r: '', c: false, basis: 'per-side' },
      { w: '', r: '', c: false, basis: 'per-side' },
    ],
    ...state.weeks['5'].lifts.mon,
  };
  state.weeks['5'].liftOrder.mon = [lift, ...(state.weeks['5'].liftOrder.mon || [])];
  return state;
}

async function openCockpit({ width, height = 900, theme, zoom = false, openLift = 'Bulgarian Split Squat' }) {
  const context = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: 2, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: theme,
  });
  const state = auditState(theme);
  await context.addInitScript(([key, value]) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, value);
  }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
  await context.addInitScript((epoch) => {
    const RealDate = Date;
    class PinnedDate extends RealDate {
      constructor(...args) { super(...(args.length ? args : [epoch])); }
      static now() { return epoch; }
    }
    globalThis.Date = PinnedDate;
  }, SYNTHETIC_CLOCK_MS);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 45000 });
  await page.click('.nav-item[data-target="workout"]');
  await page.waitForSelector('#trainLanding .tl-today');
  const secondary = page.locator('#trainLanding .tl-today__secondary');
  if (await secondary.count()) {
    await secondary.first().click();
    await page.waitForSelector('#programWorkoutPicker.active');
    await page.locator('#programWorkoutPicker [data-action="select-program-workout"][data-day="mon"]').first().click();
  } else {
    await page.click('#trainLanding .tl-today__primary');
  }
  await page.waitForSelector('#trainCockpit:not([hidden])');
  await page.waitForSelector('#cockpitExercisesContainer .cockpit-exercise');
  const start = page.locator('#startWorkoutBtn');
  if (await start.isVisible()) await start.click();
  await page.waitForSelector('#cockpitActiveHead:not([hidden])');
  if (zoom) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  // Open the requested card if the first card is not already it.
  const targetCard = page.locator(`.cockpit-exercise[data-liftname="${openLift}"]`);
  if (await targetCard.count() && !(await targetCard.evaluate((node) => !node.classList.contains('collapsed')))) {
    await targetCard.locator('.cockpit-header-clickzone').click();
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(250);
  return { context, page, errors };
}

async function measureRow(page, liftName = 'Bulgarian Split Squat') {
  return page.evaluate((openLift) => {
    const card = document.querySelector(`.cockpit-exercise[data-liftname="${openLift}"]`)
      || document.querySelector('.cockpit-exercise:not(.collapsed)');
    const row = card?.querySelector('.cockpit-set-row');
    const rect = (node) => {
      const r = node?.getBoundingClientRect();
      return r ? {
        top: Math.round(r.top * 10) / 10,
        bottom: Math.round(r.bottom * 10) / 10,
        left: Math.round(r.left * 10) / 10,
        right: Math.round(r.right * 10) / 10,
        width: Math.round(r.width * 10) / 10,
        height: Math.round(r.height * 10) / 10,
      } : null;
    };
    const weight = row?.querySelector('.input-weight-node');
    const reps = row?.querySelector('.input-reps-node');
    const check = row?.querySelector('.gym-check');
    const hint = row?.querySelector('.set-per-side');
    const backoff = row?.querySelector('.set-backoff-hint');
    return {
      title: document.getElementById('cockpitWorkoutTitle')?.textContent?.trim() || '',
      openLift: card?.getAttribute('data-liftname') || openLift,
      row: rect(row),
      weightInput: rect(weight),
      repsInput: rect(reps),
      checkbox: rect(check),
      perSideHint: rect(hint),
      perSideText: hint?.textContent?.trim() || '',
      perSideHintOverflowsRow: !!(row && hint && hint.getBoundingClientRect().bottom > row.getBoundingClientRect().bottom),
      backoffHint: rect(backoff),
      weightTopDeltaFromRow: weight && row ? Math.round((weight.getBoundingClientRect().top - row.getBoundingClientRect().top) * 10) / 10 : null,
      repsTopDeltaFromRow: reps && row ? Math.round((reps.getBoundingClientRect().top - row.getBoundingClientRect().top) * 10) / 10 : null,
      checkboxTopDeltaFromRow: check && row ? Math.round((check.getBoundingClientRect().top - row.getBoundingClientRect().top) * 10) / 10 : null,
      hintTopDeltaFromRow: hint && row ? Math.round((hint.getBoundingClientRect().top - row.getBoundingClientRect().top) * 10) / 10 : null,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  }, liftName);
}

async function captureLift(name, options, liftName = 'Bulgarian Split Squat') {
  const { context, page, errors } = await openCockpit({ ...options, openLift: liftName });
  try {
    const card = page.locator(`.cockpit-exercise[data-liftname="${liftName}"]`);
    await card.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -140));
    await page.waitForTimeout(150);
    const metrics = await measureRow(page, liftName);
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    console.log(`${name}:`, JSON.stringify(metrics));
    if (errors.length) console.log(`${name} page errors:`, errors.join(' | '));
    return metrics;
  } finally {
    await context.close();
  }
}

const captureBss = (name, options) => captureLift(name, options, 'Bulgarian Split Squat');

const measurements = {};
try {
  for (const [width, theme] of [[320, 'dark'], [320, 'light'], [390, 'dark'], [390, 'light'], [412, 'dark'], [412, 'light'], [900, 'dark'], [900, 'light']]) {
    const name = `bss-${theme}-${width}`;
    measurements[name] = await captureBss(name, { width, height: width === 900 ? 900 : 1000, theme });
  }
  for (const width of [390, 320]) {
    for (const theme of ['dark', 'light']) {
      const name = `bss-${theme}-${width}-200`;
      measurements[name] = await captureBss(name, { width, height: width === 320 ? 1400 : 1200, theme, zoom: true });
    }
  }
  for (const theme of ['dark', 'light']) {
    const name = `bilateral-${theme}-390`;
    measurements[name] = await captureLift(name, { width: 390, height: 1000, theme }, 'Barbell Bench Press');
  }

  // Current set-options sheet (top and lower sections) in both themes.
  for (const theme of ['dark', 'light']) {
    const { context, page } = await openCockpit({ width: 390, height: 900, theme });
    try {
      const card = page.locator('.cockpit-exercise[data-liftname="Bulgarian Split Squat"]');
      await card.locator('.set-num-lbl').first().click();
      await page.waitForSelector('#setSheet.active');
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(OUT, `set-options-${theme}-390-top.png`) });
      await page.evaluate(() => {
        const sheet = document.getElementById('setSheet');
        if (sheet) sheet.scrollTop = sheet.scrollHeight;
      });
      await page.waitForTimeout(100);
      await page.screenshot({ path: path.join(OUT, `set-options-${theme}-390-bottom.png`) });
      await page.click('#setSheet .sheet-close-btn');
    } finally {
      await context.close();
    }
  }
  {
    const { context, page } = await openCockpit({ width: 320, height: 1100, theme: 'dark', zoom: true });
    try {
      const card = page.locator('.cockpit-exercise[data-liftname="Bulgarian Split Squat"]');
      await card.locator('.set-num-lbl').first().click();
      await page.waitForSelector('#setSheet.active');
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(OUT, 'set-options-dark-320-200-top.png') });
    } finally {
      await context.close();
    }
  }

  await writeFile(path.join(OUT, 'measurements.json'), `${JSON.stringify({
    capturedAt: new Date().toISOString(),
    url: URL,
    note: 'Fictional synthetic athlete only. Production before-state geometry for the design audit.',
    measurements,
  }, null, 2)}\n`);
} finally {
  await browser.close();
}
console.log(`Captured production before-evidence in ${path.relative(ROOT, OUT)}`);
