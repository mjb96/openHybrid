// =============================================================================
// C2 — OBSERVATION BEFORE MEASUREMENT BROWSER CHECK
//
// Weigh-in:
//   • a new date starts blank; last recorded and goal are separate context;
//   • Use last value is an explicit action and stays editable;
//   • an existing date opens its own value with Save changes;
//   • a date change loads that date or blanks, and preserves the typed draft;
//   • invalid/future dates never fall back to today;
//   • failed persistence keeps the sheet and draft, and reports it.
// Wellness:
//   • an untouched form creates no record;
//   • explicit 0 h sleep is stored and distinct from missing;
//   • invalid sleep is refused without rewriting the draft;
//   • failed persistence keeps the form and reports it.
// =============================================================================
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';
import { toCanonicalWeight } from '../js/metrics/weight-unit.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runtime = await resolveChromium();
if (!runtime) process.exit(process.argv.includes('--required') ? 1 : 0);
const { chromium, executablePath } = runtime;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml',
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
const TODAY = '2026-11-19';

const failures = [];
const ok = (condition, label) => {
  if (condition) console.log(`  ok · ${label}`);
  else { failures.push(label); console.error(`FAIL: ${label}`); }
};

function stateFor({ weightUnit = 'kg', bodyWeightLog = [], wellnessLog = [] } = {}) {
  return {
    schemaVersion: 18,
    currentWeek: '1',
    activeProgramId: 'hybrid_engine',
    activeActivationId: 'act_c2',
    settings: {
      name: 'C2', theme: 'light', weightUnit, distanceUnit: 'km', weekStartDay: 'mon',
      onboardingComplete: true, targetWeight: 80,
      modules: { running: true, fasting: true, health: true, recovery: true },
    },
    weeks: {
      '1': {
        activationId: 'act_c2', programId: 'hybrid_engine',
        dates: {}, lifts: {}, runs: {}, runSessions: {}, notes: {}, gymRpe: {}, bodyWeight: {},
        gymStats: {}, liftOrder: {}, liftMeta: {}, sessionStatus: {}, sessionSummary: {},
      },
    },
    bodyWeightLog,
    bodyMeasurements: [],
    wellnessLog,
    healthConnect: { connected: false, hrv: [], restingHR: [], sleep: [], steps: [], vo2max: [] },
    loadMetrics: { atl: 0, ctl: 0 },
    exerciseStats: {},
  };
}

async function openApp(browser, state, { width = 390, height = 844 } = {}) {
  const context = await createBrowserContext(browser, {
    viewport: { width, height }, timezoneId: TZ, colorScheme: 'light',
  });
  // Seed once per context; a reload must exercise the saved state, not restore
  // the fixture over it.
  await context.addInitScript(([key, value]) => {
    if (!sessionStorage.getItem('__c2_seeded')) {
      localStorage.setItem(key, value);
      sessionStorage.setItem('__c2_seeded', '1');
    }
  }, [STORAGE_KEY, JSON.stringify(state)]);
  await context.addInitScript(pinClock, Date.parse(`${TODAY}T09:00:00+11:00`));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
  return { context, page, errors };
}

async function openWeighIn(page) {
  await page.evaluate(() => {
    const btn = document.createElement('button');
    btn.setAttribute('data-action', 'open-bw-sheet');
    btn.style.display = 'none';
    document.body.appendChild(btn);
    btn.click();
    btn.remove();
  });
  await page.waitForSelector('#bwSheet.active');
}

async function openWellness(page) {
  await page.evaluate(() => {
    const cta = document.createElement('button');
    cta.setAttribute('data-action', 'open-analytics');
    cta.setAttribute('data-context', 'recovery-score');
    cta.style.display = 'none';
    document.body.appendChild(cta);
    cta.click();
    cta.remove();
  });
  await page.waitForSelector('#analytics-recovery.active');
  await page.waitForSelector('#wellnessFormSection .rec-wellness', { timeout: 5000 }).catch(() => {});
  if (!(await page.locator('#wellnessSaveBtn').count())) {
    await page.click('#analytics-recovery [data-an-tab="stats"]').catch(() => {});
    await page.waitForSelector('#wellnessSaveBtn', { timeout: 5000 });
  }
}

const storedState = (page) => page.evaluate((key) =>
  JSON.parse(localStorage.getItem(key) || '{}'), STORAGE_KEY);

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });

try {
  // ── 1. Blank new weigh-in, explicit context, draft-safe date changes ──────
  {
    const { context, page, errors } = await openApp(browser, stateFor({
      bodyWeightLog: [
        { date: '2026-11-14', weight: 86.4 },
        { date: '2026-11-17', weight: 86.1 },
      ],
    }));
    await openWeighIn(page);
    const opened = await page.evaluate(() => ({
      weight: document.getElementById('bwSheetWeight')?.value || '',
      title: document.getElementById('bwSheetTitle')?.textContent || '',
      save: document.querySelector('[data-action="save-bw-sheet"]')?.textContent?.trim() || '',
      last: document.getElementById('bwSheetLast')?.textContent || '',
      goal: document.getElementById('bwSheetGoal')?.textContent || '',
      useLast: !document.getElementById('bwSheetUseLast')?.hidden,
    }));
    ok(opened.weight === '', 'a new weigh-in starts blank');
    ok(opened.title === 'Log body weight' && opened.save === 'Log weight', 'a new weigh-in uses log mode');
    ok(/86\.1 kg/.test(opened.last) && /17 Nov/.test(opened.last), 'last recorded is separate and dated');
    ok(/80 kg/.test(opened.goal), 'the goal is separate from the observation');
    ok(opened.useLast, 'Use last value is available');

    await page.click('#bwSheetUseLast');
    ok((await page.locator('#bwSheetWeight').inputValue()) === '86.1', 'Use last value fills the field explicitly');
    await page.fill('#bwSheetWeight', '85.7');

    await page.evaluate(() => {
      const input = document.getElementById('bwSheetDate');
      input.value = '2026-11-17';
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    ok((await page.locator('#bwSheetWeight').inputValue()) === '86.1',
      'changing to an existing date loads that date’s record');

    await page.evaluate(() => {
      const input = document.getElementById('bwSheetDate');
      input.value = '2026-11-19';
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    ok((await page.locator('#bwSheetWeight').inputValue()) === '85.7',
      'returning to the new date restores the unsaved typed value');

    await page.evaluate(() => {
      const input = document.getElementById('bwSheetDate');
      input.value = '';
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    ok((await page.locator('#bwSheetDate').inputValue()) === '2026-11-19',
      'an invalid date reverts instead of becoming today');
    ok((await page.locator('#bwSheetWeight').inputValue()) === '85.7',
      'the invalid-date change keeps the typed draft');

    await page.evaluate(() => {
      const input = document.getElementById('bwSheetDate');
      input.value = '2026-11-20';
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    ok((await page.locator('#bwSheetDate').inputValue()) === '2026-11-19',
      'a future date reverts instead of being accepted');

    // Recent Edit is the same draft-safe transition as the date picker.
    await page.click('#bwSheetRecent [data-action="edit-bw-row"][data-date="2026-11-17"]');
    ok((await page.locator('#bwSheetDate').inputValue()) === '2026-11-17'
      && (await page.locator('#bwSheetWeight').inputValue()) === '86.1',
      'recent Edit opens the chosen existing date');

    // Reopening the already-active sheet returns to today and restores the
    // exact unsaved draft rather than clearing it.
    await page.evaluate(() => {
      const btn = document.createElement('button');
      btn.setAttribute('data-action', 'open-bw-sheet');
      btn.style.display = 'none';
      document.body.appendChild(btn);
      btn.click();
      btn.remove();
    });
    ok((await page.locator('#bwSheetDate').inputValue()) === '2026-11-19'
      && (await page.locator('#bwSheetWeight').inputValue()) === '85.7',
      'reopening an active sheet restores the exact per-date draft');

    // The save path itself must not fall back to today when the date field is
    // malformed/future (programmatic or stale input).
    await page.evaluate(() => { document.getElementById('bwSheetDate').value = ''; });
    await page.click('[data-action="save-bw-sheet"]');
    await page.waitForTimeout(250);
    let invalidSave = await page.evaluate((key) => {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      const toast = document.getElementById('sysToast');
      return {
        today: state.bodyWeightLog?.some((entry) => entry.date === '2026-11-19') || false,
        open: document.getElementById('bwSheet')?.classList.contains('active'),
        toast: toast && toast.classList.contains('show') ? toast.textContent.trim() : '',
      };
    }, STORAGE_KEY);
    ok(!invalidSave.today && invalidSave.open, 'an invalid date cannot silently save as today');
    ok(/valid date|today or earlier/i.test(invalidSave.toast),
      `the invalid save date is explained (${invalidSave.toast})`);

    await page.evaluate(() => { document.getElementById('bwSheetDate').value = '2026-11-20'; });
    await page.click('[data-action="save-bw-sheet"]');
    await page.waitForTimeout(250);
    invalidSave = await page.evaluate((key) => {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      return {
        future: state.bodyWeightLog?.some((entry) => entry.date === '2026-11-20') || false,
        today: state.bodyWeightLog?.some((entry) => entry.date === '2026-11-19') || false,
      };
    }, STORAGE_KEY);
    ok(!invalidSave.future && !invalidSave.today, 'a future save date writes nothing');

    await page.evaluate(() => { document.getElementById('bwSheetDate').value = '2026-11-19'; });
    await page.click('[data-action="save-bw-sheet"]');
    await page.waitForFunction((key) => {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      return state.bodyWeightLog?.some((entry) => entry.date === '2026-11-19' && entry.weight === 85.7);
    }, STORAGE_KEY);
    ok(true, 'the new weigh-in saves in canonical kilograms');
    await page.waitForFunction(() => !document.getElementById('bwSheet')?.classList.contains('active'));

    await openWeighIn(page);
    ok((await page.locator('#bwSheetWeight').inputValue()) === '85.7', 'reopening the date loads the saved value');
    ok((await page.locator('#bwSheetTitle').innerText()) === 'Edit weigh-in', 'an existing date opens in edit mode');
    const saveLabel = await page.locator('[data-action="save-bw-sheet"]').innerText();
    ok(/save changes/i.test(saveLabel), 'an existing date offers Save changes');
    await page.fill('#bwSheetWeight', '85.6');
    await page.click('[data-action="save-bw-sheet"]');
    await page.waitForFunction((key) => {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      const rows = state.bodyWeightLog?.filter((entry) => entry.date === '2026-11-19') || [];
      return rows.length === 1 && rows[0].weight === 85.6;
    }, STORAGE_KEY);
    ok(true, 'editing a dated weigh-in updates exactly one record');
    await page.waitForFunction(() => !document.getElementById('bwSheet')?.classList.contains('active'));

    await page.reload({ waitUntil: 'networkidle' });
    await openWeighIn(page);
    ok((await page.locator('#bwSheetWeight').inputValue()) === '85.6'
      && (await page.locator('#bwSheetTitle').innerText()) === 'Edit weigh-in',
      'the saved weigh-in survives a reload as an editable dated record');

    await page.evaluate(() => {
      const input = document.getElementById('bwSheetDate');
      input.value = '2026-11-16';
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.fill('#bwSheetWeight', '84');
    await page.click('#bwSheet .sheet-close-btn');
    await page.waitForFunction(() => !document.getElementById('bwSheet')?.classList.contains('active'));
    const cancelled = await storedState(page);
    ok(!cancelled.bodyWeightLog?.some((entry) => entry.date === '2026-11-16'),
      'closing the weigh-in sheet cancels without writing a draft');
    ok(errors.length === 0, `no page errors after the weigh-in flow (${errors.join(' | ') || 'none'})`);
    await context.close();
  }

  // ── 2. Persistence failure keeps the weigh-in sheet and typed draft ───────
  {
    const { context, page, errors } = await openApp(browser, stateFor({
      bodyWeightLog: [{ date: '2026-11-17', weight: 86.1 }],
    }));
    await openWeighIn(page);
    await page.evaluate(() => {
      const input = document.getElementById('bwSheetDate');
      input.value = '2026-11-16';
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.fill('#bwSheetWeight', '84');
    await page.evaluate((key) => {
      window.__c2OriginalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function setItem(name, value) {
        if (name === key) throw new Error('quota');
        return window.__c2OriginalSetItem.call(this, name, value);
      };
    }, STORAGE_KEY);
    await page.click('[data-action="save-bw-sheet"]');
    await page.waitForTimeout(450);
    const failed = await page.evaluate((key) => {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      const toast = document.getElementById('sysToast');
      return {
        open: document.getElementById('bwSheet')?.classList.contains('active'),
        weight: document.getElementById('bwSheetWeight')?.value || '',
        stored: state.bodyWeightLog?.some((entry) => entry.date === '2026-11-16') || false,
        toast: toast && toast.classList.contains('show') ? toast.textContent.trim() : '',
      };
    }, STORAGE_KEY);
    ok(failed.open, 'a failed weigh-in save keeps the sheet open');
    ok(failed.weight === '84', 'a failed weigh-in save preserves the typed draft');
    ok(!failed.stored, 'a failed weigh-in save writes no record');
    ok(/not saved|storage is full/i.test(failed.toast), `the failed weigh-in save is reported (${failed.toast})`);
    await page.evaluate(() => { Storage.prototype.setItem = window.__c2OriginalSetItem; });
    ok(errors.length === 0, `no page errors after the failed weigh-in save (${errors.join(' | ') || 'none'})`);
    await context.close();
  }

  // ── 3. Imperial entry round-trips to canonical kilograms ─────────────────
  {
    const { context, page, errors } = await openApp(browser, stateFor({ weightUnit: 'lbs' }));
    await openWeighIn(page);
    ok((await page.locator('#bwSheetUnit').innerText()) === 'lbs', 'the imperial sheet names lbs');
    await page.fill('#bwSheetWeight', '187.4');
    await page.click('[data-action="save-bw-sheet"]');
    await page.waitForFunction((key) => {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      return state.bodyWeightLog?.some((entry) => entry.date === '2026-11-19');
    }, STORAGE_KEY);
    const stored = (await storedState(page)).bodyWeightLog.find((entry) => entry.date === '2026-11-19');
    const expected = toCanonicalWeight(187.4, 'lbs');
    ok(Math.abs(Number(stored.weight) - expected) < 1e-9,
      `187.4 lb persists as the canonical kilogram value (${stored.weight})`);
    ok(errors.length === 0, `no page errors in the imperial flow (${errors.join(' | ') || 'none'})`);
    await context.close();
  }

  // ── 4. Wellness: no blank record, explicit zero, invalid and failure ─────
  {
    const { context, page, errors } = await openApp(browser, stateFor());
    await openWellness(page);
    const before = await page.evaluate(() => ({
      sleep: document.getElementById('wellnessSleepInput')?.value || '',
      pressed: document.querySelectorAll('#wellnessFormSection [data-wellness][aria-pressed="true"]').length,
    }));
    ok(before.sleep === '' && before.pressed === 0, 'a new check-in starts unanswered');

    await page.evaluate(() => document.getElementById('wellnessSaveBtn')?.click());
    await page.waitForTimeout(250);
    let state = await storedState(page);
    let toast = await page.evaluate(() => {
      const node = document.getElementById('sysToast');
      return node && node.classList.contains('show') ? node.textContent.trim() : '';
    });
    ok((state.wellnessLog || []).length === 0, 'an untouched wellness form creates no record');
    ok(/at least one observation/i.test(toast), `the empty check-in is explained (${toast})`);

    await page.fill('#wellnessSleepInput', '0');
    await page.evaluate(() => document.getElementById('wellnessSaveBtn')?.click());
    await page.waitForFunction((key) => {
      const value = JSON.parse(localStorage.getItem(key) || '{}');
      return value.wellnessLog?.some((entry) => entry.date === '2026-11-19');
    }, STORAGE_KEY);
    state = await storedState(page);
    let entry = state.wellnessLog.find((row) => row.date === '2026-11-19');
    ok(entry?.sleep === 0 && entry?.sleepObserved === true,
      'explicit zero sleep is stored as zero with an observation marker');
    ok(!Object.hasOwn(entry || {}, 'mood') && !Object.hasOwn(entry || {}, 'soreness'),
      'unanswered ratings are omitted, not written as zero');

    await page.click('#wellnessMoodBtns [data-wellness="mood"][data-val="4"]');
    await page.evaluate(() => document.getElementById('wellnessSaveBtn')?.click());
    await page.waitForFunction((key) => {
      const value = JSON.parse(localStorage.getItem(key) || '{}');
      return value.wellnessLog?.some((entry) => entry.date === '2026-11-19' && entry.mood === 4);
    }, STORAGE_KEY);
    await page.waitForFunction(() => document.getElementById('wellnessSleepInput')?.value === '0');
    state = await storedState(page);
    entry = state.wellnessLog.find((row) => row.date === '2026-11-19');
    ok(entry?.sleep === 0 && entry?.mood === 4 && !Object.hasOwn(entry || {}, 'soreness'),
      'saving a rating keeps the explicit zero and leaves soreness missing');

    await page.evaluate(() => {
      const input = document.getElementById('wellnessSleepInput');
      if (input) input.value = '13';
      document.getElementById('wellnessSaveBtn')?.click();
    });
    await page.waitForTimeout(250);
    state = await storedState(page);
    toast = await page.evaluate(() => {
      const node = document.getElementById('sysToast');
      return node && node.classList.contains('show') ? node.textContent.trim() : '';
    });
    ok(state.wellnessLog.find((row) => row.date === '2026-11-19')?.sleep === 0,
      'invalid sleep does not rewrite the stored observation');
    ok((await page.locator('#wellnessSleepInput').inputValue()) === '13', 'invalid sleep keeps the typed draft');
    ok(/between 0 and 12/i.test(toast), `invalid sleep is explained (${toast})`);

    await page.fill('#wellnessSleepInput', '');
    await page.evaluate(() => document.getElementById('wellnessSaveBtn')?.click());
    await page.waitForFunction((key) => {
      const value = JSON.parse(localStorage.getItem(key) || '{}');
      const row = value.wellnessLog?.find((entry) => entry.date === '2026-11-19');
      return row && row.mood === 4 && !Object.hasOwn(row, 'sleep');
    }, STORAGE_KEY);
    await page.waitForFunction(() => document.getElementById('wellnessSleepInput')?.value === '');
    ok(true, 'clearing sleep removes it while keeping the answered rating');

    await page.reload({ waitUntil: 'networkidle' });
    await openWellness(page);
    const reloadedWellness = await page.evaluate(() => ({
      sleep: document.getElementById('wellnessSleepInput')?.value || '',
      mood: document.querySelector('#wellnessMoodBtns [data-wellness="mood"][aria-pressed="true"]')?.getAttribute('data-val') || '',
    }));
    ok(reloadedWellness.sleep === '' && reloadedWellness.mood === '4',
      'the saved check-in survives a reload with missing sleep still missing');

    await page.click('#wellnessMoodBtns [data-wellness="mood"][data-val="5"]');
    await page.evaluate((key) => {
      window.__c2OriginalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function setItem(name, value) {
        if (name === key) throw new Error('quota');
        return window.__c2OriginalSetItem.call(this, name, value);
      };
    }, STORAGE_KEY);
    await page.evaluate(() => document.getElementById('wellnessSaveBtn')?.click());
    await page.waitForTimeout(450);
    state = await storedState(page);
    toast = await page.evaluate(() => {
      const node = document.getElementById('sysToast');
      return node && node.classList.contains('show') ? node.textContent.trim() : '';
    });
    ok(state.wellnessLog.find((row) => row.date === '2026-11-19')?.mood === 4,
      'a failed wellness save does not rewrite the stored check-in');
    ok(await page.locator('#wellnessMoodBtns [data-wellness="mood"][data-val="5"]').getAttribute('aria-pressed') === 'true',
      'a failed wellness save keeps the selected draft');
    ok(/not saved|storage is full/i.test(toast), `the failed wellness save is reported (${toast})`);
    await page.evaluate(() => { Storage.prototype.setItem = window.__c2OriginalSetItem; });
    ok(errors.length === 0, `no page errors in the wellness flow (${errors.join(' | ') || 'none'})`);
    await context.close();
  }

  // ── 4b. Imported numeric-string ratings survive an unrelated edit ────────
  {
    const { context, page, errors } = await openApp(browser, stateFor({
      wellnessLog: [{ date: TODAY, sleep: '7.5', mood: '4', soreness: '2' }],
    }));
    await openWellness(page);
    const imported = await page.evaluate(() => ({
      sleep: document.getElementById('wellnessSleepInput')?.value || '',
      mood: document.querySelector('#wellnessMoodBtns [data-wellness="mood"][aria-pressed="true"]')?.dataset.val || '',
      soreness: document.querySelector('#wellnessSorenessBtns [data-wellness="soreness"][aria-pressed="true"]')?.dataset.val || '',
      save: document.getElementById('wellnessSaveBtn')?.textContent || '',
    }));
    ok(imported.sleep === '7.5' && imported.mood === '4' && imported.soreness === '2',
      'numeric-string notes render as the existing check-in');
    ok(/save changes/i.test(imported.save), 'an imported check-in opens in edit mode');

    await page.fill('#wellnessSleepInput', '8');
    await page.evaluate(() => document.getElementById('wellnessSaveBtn')?.click());
    await page.waitForFunction((key) => {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      const row = state.wellnessLog?.find((entry) => entry.date === '2026-11-19');
      return row?.sleep === 8 && row?.mood === 4 && row?.soreness === 2;
    }, STORAGE_KEY);
    ok(true, 'editing sleep preserves imported mood and soreness ratings');
    ok(errors.length === 0, `no page errors after the imported rating edit (${errors.join(' | ') || 'none'})`);
    await context.close();
  }

  // ── 5. 320px at 200% text: the weigh-in decision reflows ─────────────────
  {
    const { context, page, errors } = await openApp(browser, stateFor({
      bodyWeightLog: [{ date: '2026-11-17', weight: 86.1 }],
    }), { width: 320, height: 800 });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await openWeighIn(page);
    const layout = await page.evaluate(() => {
      const sheet = document.getElementById('bwSheet');
      const useLast = document.getElementById('bwSheetUseLast');
      const box = sheet?.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        sheetWidth: box ? box.width : 0,
        viewport: window.innerWidth,
        useLastHeight: useLast?.getBoundingClientRect().height || 0,
        last: document.getElementById('bwSheetLast')?.textContent || '',
        goal: document.getElementById('bwSheetGoal')?.textContent || '',
      };
    });
    ok(layout.overflow <= 1, `320/200% weigh-in has no horizontal overflow (${layout.overflow}px)`);
    ok(layout.sheetWidth <= layout.viewport + 1, 'the weigh-in sheet stays inside the viewport');
    ok(layout.useLastHeight >= 43.5, `Use last value stays 44px (${layout.useLastHeight.toFixed(1)}px)`);
    ok(/86\.1 kg/.test(layout.last) && /80 kg/.test(layout.goal),
      'last recorded and goal remain readable at 320/200%');
    ok(errors.length === 0, `no page errors at 320/200% (${errors.join(' | ') || 'none'})`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`\nc2-observation-browser-check: ${failures.length} failure(s)`);
  process.exit(1);
}
console.log('\nc2-observation-browser-check: PASS — blank starts, explicit observations, drafts and failure reporting.');
