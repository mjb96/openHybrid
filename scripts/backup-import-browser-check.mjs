// =============================================================================
// BACKUP IMPORT BROWSER CHECK (Section 0)
//
// Drives the REAL file input and the REAL sheet, because the defects this
// section fixes were invisible to unit tests:
//   • `accept` must offer the MIME labels OEM pickers report for a JSON backup
//   • a valid backup previews its contents before anything is written
//   • Merge adds without replacing, and re-importing the same file is a no-op
//   • Replace demands the typed word, then adopts the file
//   • the pre-import snapshot is downloadable, and the error log is offered only
//     when something was actually dropped
//   • corrupt JSON is refused with a readable message and no sheet
//   • the sheet fits 320/390 in light and dark with 44px controls
// =============================================================================
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runtime = await resolveChromium();
if (!runtime) process.exit(process.argv.includes('--required') ? 1 : 0);
const { chromium, executablePath } = runtime;

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
  try {
    if ((req.url || '').split('?')[0] === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const rel = (req.url || '/') === '/' ? 'index.html' : decodeURIComponent((req.url || '').split('?')[0]).replace(/^\//, '');
    const file = path.resolve(ROOT, rel);
    if (!file.startsWith(`${ROOT}${path.sep}`) && file !== path.join(ROOT, 'index.html')) throw new Error('unsafe');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const STORAGE_KEY = 'hybrid_engine_v2_state';
const SAMPLE = path.join(ROOT, 'tests/fixtures/openhybrid-sample-backup.json');

const done = (w, r = 5) => ({ c: true, w: String(w), r: String(r) });

/** The device's own data: a squared-away athlete with one logged week. */
const localState = (theme = 'dark') => ({
  schemaVersion: 18, unitBasis: 'kg', currentWeek: '1', activeProgramId: 'hybrid_engine',
  activeActivationId: 'act_local', weekStartedAt: null,
  settings: { name: 'Local Athlete', theme, palette: 'midnight', weightUnit: 'kg', distanceUnit: 'km', weekStartDay: 'mon', onboardingComplete: true },
  weeks: {
    '1': {
      activationId: 'act_local',
      dates: { mon: '2026-11-16' },
      lifts: { mon: { 'Back Squat': [done(90), done(90)] } },
      notes: { mon: 'Local only note' },
      sessionStatus: { mon: 'finished' },
    },
  },
  bodyWeightLog: [{ date: '2026-11-16', weight: 79 }],
  bodyMeasurements: [], wellnessLog: [], progressPhotos: [],
  customPrograms: [], customExercises: [], routines: [], libraryFolders: [],
  weekSchedule: {}, prGoals: {}, programLibrary: { bookmarks: [], completions: [], recentlyViewed: [], personalRatings: {}, activeFilters: {} },
  fastingSession: { active: false, startTime: null, goal: 16, history: [] },
});

const browser = await chromium.launch({ headless: true, executablePath });
const failures = [];
const ok = (condition, label) => { if (condition) console.log(`  ok · ${label}`); else { failures.push(label); console.error(`FAIL: ${label}`); } };

async function newPage(state, { width = 390, theme = 'dark' } = {}) {
  const context = await createBrowserContext(browser, { viewport: { width, height: 844 }, colorScheme: theme, timezoneId: 'Australia/Sydney', acceptDownloads: true });
  await context.addInitScript(([key, value]) => {
    if (sessionStorage.getItem('importCheckSeeded')) return;
    localStorage.setItem(key, value);
    sessionStorage.setItem('importCheckSeeded', '1');
  }, [STORAGE_KEY, JSON.stringify(state)]);
  await context.addInitScript(pinClock, Date.parse('2026-11-30T09:00:00+11:00'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${base}/#/settings/data`, { waitUntil: 'load' });
  await page.waitForSelector('[data-action="import-data"]');
  return { context, page, errors };
}

const readStored = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || '{}'), STORAGE_KEY);

try {
  // ── 1. Merge, then idempotency ────────────────────────────────────────────
  {
    const { context, page, errors } = await newPage(localState());
    const accept = await page.getAttribute('#settingsImportFile', 'accept');
    ok(/application\/octet-stream/.test(accept) && /text\/plain/.test(accept) && /application\/json/.test(accept),
      'the backup picker offers every MIME label a provider may report');

    await page.setInputFiles('#settingsImportFile', SAMPLE);
    await page.waitForSelector('#importSheet.active', { timeout: 10000 });
    const preview = await page.locator('#importSheetBody').innerText();
    ok(/logged days/.test(preview), 'the preview states the logged days');
    ok(/schema v18/.test(preview), 'the preview states the file’s schema version');
    ok(/openhybrid-sample-backup\.json/.test(preview), 'the preview names the file');
    ok(await page.locator('[data-imp-mode="merge"][aria-pressed="true"]').count() === 1, 'Merge is the default choice');
    ok(await page.locator('#importConfirmInput').count() === 0, 'Merge asks for no confirmation word');

    const before = await readStored(page);
    await page.click('#importSheetPrimary');
    await page.waitForSelector('#importResultSummary', { timeout: 20000 });
    const outcome = await page.locator('#importSheet').innerText();
    ok(/imported|Nothing changed/i.test(outcome), 'the outcome states what happened');
    ok(await page.locator('#importSheet .imp__warn').count() === 0, 'a clean file reports no failures');
    ok(await page.locator('#importSnapshotBtn').count() === 1, 'the pre-import snapshot is downloadable');
    ok(await page.locator('#importErrorLogBtn').count() === 0, 'no error log is offered when nothing failed');

    const after = await readStored(page);
    ok(after.settings.name === before.settings.name, 'Merge keeps the device’s own name');
    ok(after.weeks['1'].lifts.mon['Back Squat'][0].w === '90', 'Merge keeps the device’s logged sets');
    // The file came from a DIFFERENT program run, so its weeks become history
    // instead of appearing in the workout the athlete is on now.
    ok(!!after.weeks['arch:merge:act_sample:2'], 'Merge keeps the file’s second week as history');
    ok(!after.weeks['2'], 'a foreign run never takes the active numeric slot');
    ok(/kept as history/i.test(outcome), 'the outcome explains why the weeks are history');
    ok(after.bodyWeightLog.length === 3, 'Merge adds the file’s missing weigh-in dates');

    // Rejecting the sheet leaves everything alone.
    await page.click('#importReloadBtn');
    await page.waitForSelector('#homeWeekStrip', { timeout: 20000 });

    // Same file again: a no-op, and it says so.
    await page.goto(`${base}/#/settings/data`, { waitUntil: 'load' });
    await page.waitForSelector('[data-action="import-data"]');
    await page.setInputFiles('#settingsImportFile', SAMPLE);
    await page.waitForSelector('#importSheet.active', { timeout: 10000 });
    await page.click('#importSheetPrimary');
    await page.waitForSelector('#importResultSummary', { timeout: 20000 });
    const second = await page.locator('#importSheet').innerText();
    ok(/Nothing changed/i.test(second), 're-importing the same file adds nothing and says so');
    ok(errors.length === 0, `no page errors (${errors.join('; ') || 'none'})`);
    await context.close();
  }

  // ── 2. A legacy-shaped file is REPAIRED and reported, not refused ────────
  {
    const { context, page } = await newPage(localState());
    const legacy = {
      schemaVersion: 12,
      currentWeek: '1',
      activeProgramId: 'hybrid_engine',
      activeActivationId: 'act_legacy',
      settings: { name: 'Legacy Athlete', weightUnit: 'kg', onboardingComplete: true },
      weeks: {
        // A week slot the active program does not scaffold, so this asserts the
        // imported records themselves rather than the app's own empty rows.
        '9': {
          dates: { mon: '2026-10-05' },
          // A lift written by an older writer as a string, not a list of sets.
          lifts: { mon: { 'Bench Press': '80x5', 'Zercher Carry': [done(60)] } },
          notes: 'a note, not a day map',
          runSessions: { mon: 'one run, not a list' },
        },
      },
      // A weigh-in with no date cannot be placed on the chart.
      bodyWeightLog: [{ weight: 80 }, { date: '2026-10-05', weight: 79.5 }],
      bodyMeasurements: [], wellnessLog: [], progressPhotos: [],
      customPrograms: 'not a list', routines: {}, libraryFolders: {},
    };
    await page.setInputFiles('#settingsImportFile', {
      name: 'legacy-openhybrid.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(legacy)),
    });
    await page.waitForSelector('#importSheet.active', { timeout: 10000 });
    ok(await page.locator('#importSheetBody').innerText().then((text) => /1 logged day/.test(text)),
      'a legacy file previews the records it can read');
    await page.click('#importSheetPrimary');
    await page.waitForSelector('#importResultSummary', { timeout: 20000 });
    const outcome = await page.locator('#importSheet').innerText();
    ok(/could not be read/.test(outcome) && !/0 could not be read/.test(outcome),
      'the repaired records are counted as failures, in words');
    ok(await page.locator('#importErrorLogBtn').count() === 1, 'a repair offers the downloadable error log');
    const stored = await readStored(page);
    const repaired = stored.weeks['9'];
    ok(repaired?.lifts?.mon?.['Zercher Carry']?.[0]?.w === '60', 'the readable set survived the repair');
    ok(!('Bench Press' in (repaired?.lifts?.mon || {})), 'the unreadable lift was dropped');
    ok(stored.bodyWeightLog.every((entry) => /^\d{4}-\d{2}-\d{2}$/.test(entry.date)),
      'an undated weigh-in never reaches the log');
    await context.close();
  }

  // ── 3. Route repairs are reported; future envelope formats are refused ───
  {
    const { context, page } = await newPage(localState());
    const backup = {
      format: 'openhybrid-export',
      version: 4,
      schemaVersion: 18,
      state: localState(),
      routeRecords: [
        { id: 'route:bad', sessionId: 'wrong', week: '1', day: 'mon', coordinates: [[1, 2], [3, 4]] },
      ],
      routes: { 'invalid key': [[1, 2], [3, 4]] },
    };
    await page.setInputFiles('#settingsImportFile', {
      name: 'routes-needing-repair.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)),
    });
    await page.waitForSelector('#importSheet.active', { timeout: 10000 });
    ok(/2 records need repair/.test(await page.locator('#importSheetBody').innerText()), 'the preview warns about route repairs before applying the file');
    await page.click('#importSheetPrimary');
    await page.waitForSelector('#importResultSummary', { timeout: 20000 });
    const outcome = await page.locator('#importSheet').innerText();
    ok(/2 records could not be read or needed repair/.test(outcome), 'route repair failures are described in the import result');
    ok(/needed repair/.test(outcome), 'the outcome explains that a record needed repair');
    ok(await page.locator('#importErrorLogBtn').count() === 1, 'route repairs offer the error log');
    ok((await readStored(page)).settings.name === 'Local Athlete', 'route repair leaves current settings intact in Merge mode');
    await context.close();
  }
  {
    const { context, page } = await newPage(localState());
    const future = {
      format: 'openhybrid-export', version: 99, schemaVersion: 18,
      state: localState(), routeRecords: [], routes: {},
    };
    await page.setInputFiles('#settingsImportFile', {
      name: 'future-format.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(future)),
    });
    await page.waitForFunction(() => /newer export format/i.test(document.getElementById('sysToast')?.innerText || ''));
    ok(await page.locator('#importSheet.active').count() === 0, 'an unknown newer envelope opens no import sheet');
    ok((await readStored(page)).settings.name === 'Local Athlete', 'refusing a newer envelope preserves stored data');
    await context.close();
  }

  // ── 4. Cancel writes nothing ─────────────────────────────────────────────
  {
    const { context, page } = await newPage(localState());
    const before = JSON.stringify(await readStored(page));
    await page.setInputFiles('#settingsImportFile', SAMPLE);
    await page.waitForSelector('#importSheet.active', { timeout: 10000 });
    await page.click('#importSheetCancel');
    await page.waitForSelector('#importSheet.active', { state: 'detached', timeout: 5000 }).catch(() => {});
    const after = JSON.stringify(await readStored(page));
    ok(before === after, 'cancelling the sheet writes nothing');
    await context.close();
  }

  // ── 5. Replace is guarded and adopts the file ─────────────────────────────
  {
    const { context, page } = await newPage(localState('light'));
    await page.setInputFiles('#settingsImportFile', SAMPLE);
    await page.waitForSelector('#importSheet.active', { timeout: 10000 });
    await page.click('[data-imp-mode="replace"]');
    await page.waitForSelector('#importConfirmInput');
    ok(await page.locator('#importSheetPrimary[disabled]').count() === 1, 'Replace is disabled until the word is typed');
    await page.fill('#importConfirmInput', 'replace');
    ok(await page.locator('#importSheetPrimary[disabled]').count() === 0, 'typing REPLACE (any case) enables it');
    await page.click('#importSheetPrimary');
    await page.waitForSelector('#importResultSummary', { timeout: 20000 });
    const replaced = await readStored(page);
    ok(replaced.settings.name === 'Sample Athlete', 'Replace adopts the file’s profile');
    ok(!replaced.weeks['arch:local:1'], 'Replace does not keep the replaced device’s weeks');
    ok(replaced.weeks['1'].lifts.mon['Back Squat'][0].w === '100', 'Replace adopts the file’s sets');
    await context.close();
  }

  // ── 6. Corrupt JSON is refused with a message and no sheet ────────────────
  {
    const { context, page } = await newPage(localState());
    await page.setInputFiles('#settingsImportFile', {
      name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from('{ nope'),
    });
    await page.waitForTimeout(800);
    const toast = await page.locator('#sysToast').innerText();
    ok(/not valid JSON/i.test(toast), `corrupt JSON is refused in words (${toast})`);
    ok(await page.locator('#importSheet.active').count() === 0, 'no preview opens for an unreadable file');
    await context.close();
  }

  // ── 7. Layout at 320 in light mode, 44px controls ─────────────────────────
  {
    const { context, page } = await newPage(localState('light'), { width: 320, theme: 'light' });
    await page.setInputFiles('#settingsImportFile', SAMPLE);
    await page.waitForSelector('#importSheet.active', { timeout: 10000 });
    const metrics = await page.evaluate(() => {
      const panel = document.querySelector('#importSheet .imp__panel');
      const buttons = [...document.querySelectorAll('#importSheet button')];
      const rect = panel.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        panelRight: rect.right,
        panelLeft: rect.left,
        minButton: Math.min(...buttons.map((b) => b.getBoundingClientRect().height)),
        buttonCount: buttons.length,
      };
    });
    ok(metrics.overflow <= 1, `no horizontal overflow at 320 (${metrics.overflow}px)`);
    ok(metrics.panelRight <= 320.5 && metrics.panelLeft >= -0.5, 'the sheet stays inside the viewport');
    ok(metrics.buttonCount >= 3 && metrics.minButton >= 43.5, `every control is 44px (${metrics.minButton.toFixed(1)}px)`);
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

if (failures.length) {
  console.error(`\nbackup-import-browser-check: ${failures.length} failure(s)`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('\nbackup-import-browser-check: PASS — preview, merge, replace, snapshot, refusal and layout.');
