// =============================================================================
// C1 — PERFORMED-SET IDENTITY BROWSER CHECK
//
// The mutation boundary must keep performed work under the exercise that
// actually performed it:
//   • before a completed set, Swap replaces the unstarted scaffold;
//   • after a completed set, the same picker offers Add alternative and the
//     original barbell sets stay under the barbell exercise;
//   • Cancel writes nothing;
//   • a reload does not re-seed the replaced blueprint exercise;
//   • an unstarted carry never receives rep/load targets;
//   • 320px at 200% text keeps the decision on screen without overflow.
//
// Real Chromium, real modal, real storage. Run with:
//   node scripts/c1-performed-identity-browser-check.mjs --required
// =============================================================================
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';
import { enterCockpit } from './cockpit-entry.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runtime = await resolveChromium();
if (!runtime) process.exit(process.argv.includes('--required') ? 1 : 0);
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
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://127.0.0.1:${server.address().port}`;
const STORAGE_KEY = 'hybrid_engine_v2_state';
const TZ = 'Australia/Sydney';

const failures = [];
const ok = (condition, label) => {
  if (condition) console.log(`  ok · ${label}`);
  else { failures.push(label); console.error(`FAIL: ${label}`); }
};

function baseState() {
  return {
    schemaVersion: 5,
    currentWeek: '1',
    activeProgramId: 'hybrid_engine',
    activeActivationId: 'current',
    settings: {
      name: 'C1', theme: 'light', weightUnit: 'kg', distanceUnit: 'km',
      weekStartDay: 'mon', onboardingComplete: true, previousValuesScope: 'all',
    },
    weeks: {
      '1': {
        activationId: 'current', programId: 'hybrid_engine',
        dates: { thu: '2026-11-19' },
        lifts: { thu: {} },
        liftOrder: { thu: [] },
        liftMeta: { thu: {} },
        runs: {}, runSessions: {}, notes: {}, gymRpe: {}, bodyWeight: {}, gymStats: {},
      },
    },
  };
}

function performedFixture() {
  const state = baseState();
  state.weeks['1'].lifts.thu = {
    'Incline Barbell Press': [
      { w: '60', r: '8', c: true },
      { w: '62.5', r: '8', c: true },
      { w: '', r: '', c: false },
    ],
    'Seated DB Shoulder Press': [
      { w: '', r: '', c: false },
      { w: '', r: '', c: false },
      { w: '', r: '', c: false },
    ],
  };
  state.weeks['1'].liftOrder.thu = ['Incline Barbell Press', 'Seated DB Shoulder Press'];
  return state;
}

function unstartedFixture() {
  const state = baseState();
  state.weeks['1'].lifts.thu = {
    'Seated DB Shoulder Press': [
      { w: '', r: '', c: false },
      { w: '', r: '', c: false },
      { w: '', r: '', c: false },
    ],
  };
  state.weeks['1'].liftOrder.thu = ['Seated DB Shoulder Press'];
  return state;
}

async function openApp(browser, state, { width = 390, height = 844 } = {}) {
  const context = await createBrowserContext(browser, {
    viewport: { width, height }, timezoneId: TZ, colorScheme: 'light',
  });
  // Seed once per context. `addInitScript` runs on every navigation, so an
  // unconditional write would restore the fixture on reload and erase the very
  // persistence this check exists to prove.
  await context.addInitScript(([key, value]) => {
    if (!sessionStorage.getItem('__c1_seeded')) {
      localStorage.setItem(key, value);
      sessionStorage.setItem('__c1_seeded', '1');
    }
  }, [STORAGE_KEY, JSON.stringify(state)]);
  await context.addInitScript(pinClock, Date.parse('2026-11-19T09:00:00+11:00'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await enterCockpit(page);
  await page.waitForTimeout(250);
  return { context, page, errors };
}

const storedDay = (page) => page.evaluate((key) => {
  const state = JSON.parse(localStorage.getItem(key) || '{}');
  return state.weeks?.['1']?.lifts?.thu || {};
}, STORAGE_KEY);

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });

try {
  // ── 1. A completed exercise offers an alternative, never a relabel ────────
  {
    const { context, page, errors } = await openApp(browser, performedFixture());
    const card = '.cockpit-exercise[data-liftname="Incline Barbell Press"]';
    const action = `${card} [data-action="swap-exercise"]`;
    const label = (await page.locator(action).innerText()).trim();
    ok(/alternative/i.test(label), `a completed exercise shows Add alternative (${label})`);
    ok(!/swap/i.test(label), 'the completed exercise does not offer a plain Swap');

    const before = JSON.stringify(await storedDay(page));
    await page.click(action);
    await page.waitForSelector('#swapExerciseModal.active');
    ok(await page.locator('#swapExerciseModal .el-title').innerText() === 'Add Alternative',
      'the same picker titles itself Add Alternative');
    const subtitle = await page.locator('#swapSubtitle').innerText();
    ok(/keeps its 2 performed sets/i.test(subtitle), 'the sheet names the performed sets it will keep');
    ok(!/carry over|logged sets carry/i.test(subtitle), 'the old relabelling promise is gone');

    await page.click('[data-action="close-swap-exercise"]');
    await page.waitForTimeout(150);
    ok(JSON.stringify(await storedDay(page)) === before, 'Cancel writes nothing');

    // Pick the first direct alternative. The name is reported so a catalogue
    // change cannot silently make this pass against an unrelated exercise.
    await page.click(action);
    await page.waitForSelector('#swapExerciseModal.active');
    const alternative = await page.getAttribute('#swapList [data-action="swap-pick"]', 'data-exname');
    ok(!!alternative, 'the picker offers a direct alternative');
    await page.click('#swapList [data-action="swap-pick"]');
    await page.waitForTimeout(450);

    const after = await storedDay(page);
    const performed = after['Incline Barbell Press'] || [];
    ok(performed.length >= 2
      && performed[0].w === '60' && performed[0].r === '8' && performed[0].c === true
      && performed[1].w === '62.5' && performed[1].r === '8' && performed[1].c === true,
      'the two performed barbell sets remain exactly barbell sets');
    ok(Array.isArray(after[alternative]), `${alternative} was added as its own exercise`);
    ok(after[alternative]?.every((set) => set.c !== true && set.w === '' && set.r === ''),
      'the alternative starts unstarted with no inherited performance');
    const persisted = await page.evaluate((key) => {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      return {
        order: state.weeks?.['1']?.liftOrder?.thu || [],
        meta: state.weeks?.['1']?.liftMeta?.thu || {},
        activationId: state.weeks?.['1']?.activationId,
        activeActivationId: state.activeActivationId,
      };
    }, STORAGE_KEY);
    ok(persisted.order.indexOf(alternative) === persisted.order.indexOf('Incline Barbell Press') + 1,
      'the alternative sits directly beside the performed exercise');
    const alternativeSurface = await page.evaluate((name) => {
      const card = [...document.querySelectorAll('.cockpit-exercise')]
        .find((el) => el.getAttribute('data-liftname') === name);
      return {
        rows: card?.querySelectorAll('.cockpit-set-row').length || 0,
        target: card?.querySelector('.cockpit-ex-target')?.textContent || '',
      };
    }, alternative);
    ok(alternativeSurface.rows >= 1
      && new RegExp(`Target:\\s*${alternativeSurface.rows}\\s*×`).test(alternativeSurface.target),
      `the alternative label matches its remaining rows (${JSON.stringify(alternativeSurface)})`);

    // Reload: the original identity and the alternative both survive, and the
    // boot scaffolding pass does not manufacture a second copy of either.
    await page.reload({ waitUntil: 'networkidle' });
    await enterCockpit(page);
    await page.waitForTimeout(250);
    const reloaded = await storedDay(page);
    ok(reloaded['Incline Barbell Press']?.filter((set) => set.c).length === 2,
      'a reload keeps both performed sets under the barbell exercise');
    ok(Array.isArray(reloaded[alternative]) && reloaded[alternative].every((set) => set.c !== true),
      'the alternative survives a reload as unstarted work');
    const labels = await page.evaluate(() =>
      [...document.querySelectorAll('.cockpit-exercise')].map((el) => el.getAttribute('data-liftname')));
    ok(labels.filter((name) => name === 'Incline Barbell Press').length === 1,
      'the performed exercise appears exactly once after reload');
    ok(errors.length === 0, `no page errors (${errors.join(' | ') || 'none'})`);
    await context.close();
  }

  // ── 2. An unstarted carry cannot receive rep or load targets ──────────────
  {
    const { context, page, errors } = await openApp(browser, unstartedFixture());
    const card = '.cockpit-exercise[data-liftname="Seated DB Shoulder Press"]';
    const action = `${card} [data-action="swap-exercise"]`;
    const label = (await page.locator(action).innerText()).trim();
    ok(/swap/i.test(label) && !/alternative/i.test(label),
      `an unstarted exercise offers Swap (${label})`);

    await page.click(action);
    await page.waitForSelector('#swapExerciseModal.active');
    const swapCopy = await page.locator('#swapSubtitle').innerText();
    ok(/choose its load fresh/i.test(swapCopy) && /performed sets never move/i.test(swapCopy),
      'the unstarted swap states that the replacement load is chosen fresh');
    await page.click('#swapList [data-action="swap-browse-all"]');
    await page.waitForSelector('#addExerciseModal.active');
    await page.fill('#elSearchInput', 'Farmer Carry');
    await page.waitForSelector('#elList [data-action="el-pick"][data-exname="Farmer Carry"]');
    await page.click('#elList [data-action="el-pick"][data-exname="Farmer Carry"]');
    await page.waitForTimeout(450);

    const after = await storedDay(page);
    ok(!after['Seated DB Shoulder Press'], 'the unstarted replaced exercise is gone from this session');
    const carry = after['Farmer Carry'];
    ok(Array.isArray(carry) && carry.length === 3, 'the set count carries into the carry');
    ok(carry.every((set) => set.c !== true && set.w === '' && set.r === ''
      && set.tw === undefined && set.tr === undefined),
      'a carry receives no rep or load targets from the pressed exercise');
    const rows = await page.evaluate(() => {
      const card = document.querySelector('.cockpit-exercise[data-liftname="Farmer Carry"]');
      return {
        distance: card?.querySelectorAll('.input-dist-node').length || 0,
        reps: card?.querySelectorAll('.input-reps-node').length || 0,
        modes: [...(card?.querySelectorAll('.cockpit-set-row') || [])].map((row) => row.getAttribute('data-set-mode')),
      };
    });
    ok(rows.distance === 3 && rows.reps === 0, `the carry renders three distance fields (${JSON.stringify(rows)})`);

    await page.reload({ waitUntil: 'networkidle' });
    await enterCockpit(page);
    await page.waitForTimeout(250);
    const reloaded = await storedDay(page);
    ok(!reloaded['Seated DB Shoulder Press'], 'a reload does not re-seed the replaced blueprint exercise');
    ok(Array.isArray(reloaded['Farmer Carry']) && reloaded['Farmer Carry'].length === 3,
      'the carry and its set count survive a reload');
    ok(errors.length === 0, `no page errors (${errors.join(' | ') || 'none'})`);
    await context.close();
  }

  // ── 3. A sheet opened before a tick cannot relabel the new work ───────────
  {
    const { context, page, errors } = await openApp(browser, unstartedFixture());
    const card = '.cockpit-exercise[data-liftname="Seated DB Shoulder Press"]';
    await page.click(`${card} [data-action="swap-exercise"]`);
    await page.waitForSelector('#swapExerciseModal.active');

    // The sheet still says Swap because no set was completed when it opened.
    // A tick now lands while it is open (the same stale state a slow device or
    // a second input path can produce). The pick must not rename that work.
    await page.evaluate((selector) => {
      const source = document.querySelector(selector);
      const row = source?.querySelector('.cockpit-set-row');
      if (!row) return;
      row.querySelector('.input-weight-node').value = '20';
      row.querySelector('.input-reps-node').value = '8';
      const tick = row.querySelector('.gym-check');
      tick.checked = true;
      tick.dispatchEvent(new Event('change', { bubbles: true }));
    }, card);
    await page.waitForTimeout(350);

    const beforePick = await storedDay(page);
    ok(beforePick['Seated DB Shoulder Press']?.[0]?.c === true,
      'the set ticked while the sheet was open reaches state');
    const alternative = await page.getAttribute('#swapList [data-action="swap-pick"]', 'data-exname');
    await page.click('#swapList [data-action="swap-pick"]');
    await page.waitForTimeout(500);
    const afterPick = await storedDay(page);
    ok(afterPick['Seated DB Shoulder Press']?.[0]?.c === true,
      'the completed set stays with the original exercise after the stale pick');
    ok(Array.isArray(afterPick[alternative]) && afterPick[alternative].every((set) => set.c !== true),
      'the stale pick adds an alternative instead of relabelling performed work');
    ok(errors.length === 0, `no page errors after the stale pick (${errors.join(' | ') || 'none'})`);
    await context.close();
  }

  // ── 4. 320px at 200% text: the decision reflows without overflow ──────────
  {
    const { context, page, errors } = await openApp(browser, performedFixture(), { width: 320, height: 800 });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const card = '.cockpit-exercise[data-liftname="Incline Barbell Press"]';
    const cockpit = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      label: document.querySelector('.cockpit-exercise[data-liftname="Incline Barbell Press"] [data-action="swap-exercise"]')?.innerText || '',
    }));
    ok(cockpit.overflow <= 1, `320/200% cockpit has no horizontal overflow (${cockpit.overflow}px)`);
    ok(/alternative/i.test(cockpit.label), `320/200% still shows Add alternative (${cockpit.label.trim()})`);
    await page.click(`${card} [data-action="swap-exercise"]`);
    await page.waitForSelector('#swapExerciseModal.active');
    await page.waitForTimeout(350);
    const layout = await page.evaluate(() => {
      const modal = document.getElementById('swapExerciseModal');
      const sheet = modal?.querySelector('.modal-sheet');
      const close = modal?.querySelector('[data-action="close-swap-exercise"]');
      const box = sheet?.getBoundingClientRect();
      return {
        documentOverflow: document.documentElement.scrollWidth - window.innerWidth,
        sheetWidth: box ? box.width : 0,
        viewport: window.innerWidth,
        closeHeight: close?.getBoundingClientRect().height || 0,
        subtitle: document.getElementById('swapSubtitle')?.textContent || '',
      };
    });
    ok(layout.documentOverflow <= 1, `320/200% has no horizontal document overflow (${layout.documentOverflow}px)`);
    ok(layout.sheetWidth <= layout.viewport + 1, 'the alternative sheet stays inside the viewport');
    ok(layout.closeHeight >= 43.5, `the close control stays 44px (${layout.closeHeight.toFixed(1)}px)`);
    ok(/keeps its 2 performed sets/i.test(layout.subtitle), 'the performed-set consequence remains visible at 200%');
    await page.click('[data-action="close-swap-exercise"]');
    ok(errors.length === 0, `no page errors at 320/200% (${errors.join(' | ') || 'none'})`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`\nc1-performed-identity-browser-check: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log('\nc1-performed-identity-browser-check: PASS — performed identity, alternatives, carry shape and reflow.');
