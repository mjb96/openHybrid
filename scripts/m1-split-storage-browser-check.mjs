// =============================================================================
// M1.2 SPLIT-STORAGE BROWSER CHECK
//
// Real Chromium scenarios for the separate archived-week/recording slice DB:
//   • interrupted migration (compact write quota failure) keeps the legacy full
//     bytes untouched, cleans orphan token rows and retries cleanly next boot
//   • old cached-client writes to the compact root are merged into the token and
//     re-verified before the snapshot drops them
//   • rapid successive archived edits serialize without losing the second change
//   • Android mirror recovery restores the full state and re-splits it safely
//   • Reset clears compact storage, slice rows, staging and recovered state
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
const STORAGE_KEY = 'hybrid_engine_v2_state';
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp',
};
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
const CLOCK = Date.parse('2026-12-19T09:00:00+11:00');
const REC_A = 'fit_aaaaaaaaaaaaaaaa';
const REC_B = 'fit_bbbbbbbbbbbbbbbb';

function richState() {
  const week = (start, lift) => ({
    activationId: 'act_live', programId: 'hybrid_engine', dates: { mon: start },
    lifts: { mon: { [lift]: [{ c: true, w: '100', r: '5' }] } },
    liftOrder: { mon: [lift] }, liftMeta: { mon: {} }, notes: { mon: `${lift} note` },
    gymRpe: { mon: '8' }, gymStats: { mon: { time: '50:00' } },
    sessionStatus: { mon: 'finished' }, sessionSummary: { mon: { completedSets: 1 } },
    runs: {}, runSessions: {},
  });
  return {
    schemaVersion: 21, currentWeek: '2', activeProgramId: 'hybrid_engine', activeActivationId: 'act_live',
    weekStartedAt: '2026-12-14', onboardingComplete: true,
    settings: { sex: 'male', name: 'Split Athlete', theme: 'dark', palette: 'midnight', weightUnit: 'kg', distanceUnit: 'km', weekStartDay: 'mon', onboardingComplete: true },
    weeks: {
      1: week('2026-12-07', 'Back Squat'),
      2: week('2026-12-14', 'Barbell Bench Press'),
      'arch:act_old:1': { ...week('2025-01-06', 'Back Squat'), activationId: 'act_old' },
      [`arch:fit:${REC_A}`]: { activationId: 'imported', programId: 'imported', sessionId: 'run_a', dates: { sat: '2025-06-14' }, lifts: { sat: {} }, notes: { sat: '' }, gymRpe: {}, gymStats: {}, sessionStatus: { sat: 'finished' }, runs: {}, runSessions: {} },
    },
    activityRecordings: {
      [REC_A]: { id: REC_A, title: 'Old Run A', activityType: 'running', localDate: '2025-06-14', attachedWeekKey: `arch:fit:${REC_A}`, attachedDay: 'sat', attachmentKind: 'standalone' },
    },
    activityTitles: {},
    bodyWeightLog: [{ date: '2025-01-06', weight: 82 }], bodyMeasurements: [], wellnessLog: [], progressPhotos: [],
    customPrograms: [], customExercises: [], routines: [], libraryFolders: [], weekSchedule: {}, prGoals: {},
    programLibrary: { bookmarks: [], completions: [], recentlyViewed: [], personalRatings: {}, activeFilters: {} },
    fastingSession: { active: false, startTime: null, goal: 16, history: [] },
  };
}

const browser = await chromium.launch({ headless: true, executablePath });
const failures = [];
const ok = (condition, label, detail = '') => {
  if (condition) console.log(`  ok · ${label}${detail ? ` (${detail})` : ''}`);
  else { failures.push(label); console.error(`FAIL: ${label}${detail ? ` (${detail})` : ''}`); }
};

async function rawSlices(page) {
  return page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('HybridStateSlicesDB', 1);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const rows = await new Promise((resolve) => {
      const out = [];
      const tx = db.transaction(['archivedWeeks', 'recordings'], 'readonly');
      for (const storeName of ['archivedWeeks', 'recordings']) {
        const req = tx.objectStore(storeName).openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (!cursor) return;
          out.push({ store: storeName, key: String(cursor.key) });
          cursor.continue();
        };
      }
      tx.oncomplete = () => resolve(out);
      tx.onerror = () => resolve([]);
    });
    db.close();
    const tokens = [...new Set(rows.map((row) => String(row.key).split('\u0000')[0]).filter(Boolean))];
    return { count: rows.length, tokens, rows };
  });
}

async function storedHydrated(page) {
  return page.evaluate(async (key) => {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed?.storageSplitVersion === 1 && parsed?.storageSliceToken) {
      const { readSplitSnapshotState } = await import('/js/state/split-storage.js');
      const loaded = await readSplitSnapshotState(parsed);
      if (loaded?.ok) return loaded.state;
    }
    return parsed;
  }, STORAGE_KEY);
}

try {
  // ── 1. Interrupted migration keeps legacy bytes, cleans orphan token, retries
  {
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: 'Australia/Sydney' });
    await context.addInitScript(([key, value]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
      const orig = Storage.prototype.setItem;
      window.__m1OrigSetItem = orig;
      window.__m1BlockCompact = sessionStorage.getItem('m1AllowCompact') !== '1';
      Storage.prototype.setItem = function setItem(name, value) {
        if (window.__m1BlockCompact && name === key && typeof value === 'string' && value.includes('storageSplitVersion')) {
          throw new DOMException('Quota exceeded', 'QuotaExceededError');
        }
        return orig.call(this, name, value);
      };
    }, [STORAGE_KEY, JSON.stringify(richState())]);
    await context.addInitScript(pinClock, CLOCK);
    const page = await context.newPage();
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForFunction(() => typeof window._hybridGetProgram === 'function' && !!document.getElementById('homeTodayCard'));
    await page.waitForTimeout(250);
    const first = await page.evaluate((key) => {
      const raw = localStorage.getItem(key) || '';
      const parsed = JSON.parse(raw || '{}');
      return {
        hasMarker: parsed.storageSplitVersion === 1,
        rawHasArchive: raw.includes('arch:act_old:1'),
        weeks: Object.keys(parsed.weeks || {}),
      };
    }, STORAGE_KEY);
    ok(first.hasMarker === false && first.rawHasArchive === true,
      'failed compact migration leaves legacy full bytes intact');
    const slicesAfterFail = await rawSlices(page);
    ok(slicesAfterFail.count === 0, 'failed compact migration removes its uncommitted token rows', `rows=${slicesAfterFail.count}`);
    const live = await storedHydrated(page);
    ok(live.weeks?.['arch:act_old:1'] && live.weeks?.['arch:act_fit_placeholder'] === undefined,
      'legacy state remains readable after the interrupted migration');
    await page.evaluate(() => { window.__m1BlockCompact = false; sessionStorage.setItem('m1AllowCompact', '1'); });
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => typeof window._hybridGetProgram === 'function');
    await page.waitForTimeout(250);
    const migrated = await page.evaluate((key) => {
      const raw = localStorage.getItem(key) || '';
      const parsed = JSON.parse(raw || '{}');
      return {
        marker: parsed.storageSplitVersion,
        token: parsed.storageSliceToken,
        weeks: Object.keys(parsed.weeks || {}),
        recordings: Object.keys(parsed.activityRecordings || {}),
        chars: raw.length,
      };
    }, STORAGE_KEY);
    ok(migrated.marker === 1 && typeof migrated.token === 'string', 'next boot retries and commits split migration');
    ok(!migrated.weeks.some((key) => key.startsWith('arch:')) && migrated.recordings.length === 0,
      'retried compact snapshot excludes archived weeks and recordings');
    const hydrated = await storedHydrated(page);
    ok(hydrated.weeks?.['arch:act_old:1']?.notes?.mon === 'Back Squat note' && hydrated.activityRecordings?.[REC_A]?.title === 'Old Run A',
      'split snapshot hydrates the archived week and recording after retry');
    await context.close();
  }

  // ── 2. Old cached-client root extras merge into the token; rapid edits serialize
  {
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: 'Australia/Sydney' });
    await context.addInitScript(([key, value]) => { if (!localStorage.getItem(key)) localStorage.setItem(key, value); }, [STORAGE_KEY, JSON.stringify(richState())]);
    await context.addInitScript(pinClock, CLOCK);
    const page = await context.newPage();
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForFunction(() => typeof window._hybridGetProgram === 'function' && !!document.getElementById('homeTodayCard'));
    await page.waitForTimeout(250);

    // Simulate an older cached client spreading the compact snapshot while
    // adding a recording/archived week and preserving the root token markers.
    await page.evaluate((key) => {
      const compact = JSON.parse(localStorage.getItem(key) || '{}');
      if (compact.storageSplitVersion !== 1) throw new Error('fixture was not split');
      compact.weeks['arch:oldclient:9'] = {
        activationId: 'act_oldclient', programId: 'hybrid_engine',
        dates: { mon: '2024-09-02' }, lifts: { mon: { 'Back Squat': [{ c: true, w: '80', r: '5' }] } },
        notes: { mon: 'Added by old cached client' }, sessionStatus: { mon: 'finished' }, runs: {}, runSessions: {},
      };
      compact.activityRecordings[ 'fit_oldclient_00000000' ] = {
        id: 'fit_oldclient_00000000', title: 'Old client recording', activityType: 'running', localDate: '2024-09-03',
      };
      localStorage.setItem(key, JSON.stringify(compact));
    }, STORAGE_KEY);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => typeof window._hybridGetProgram === 'function' && !!document.getElementById('homeTodayCard'));
    await page.waitForTimeout(300);
    const merged = await page.evaluate((key) => {
      const parsed = JSON.parse(localStorage.getItem(key) || '{}');
      return {
        marker: parsed.storageSplitVersion,
        counts: parsed.storageSliceCounts,
        rootArchived: Object.keys(parsed.weeks || {}).filter((k) => k.startsWith('arch:')),
        rootRecordings: Object.keys(parsed.activityRecordings || {}),
      };
    }, STORAGE_KEY);
    ok(merged.marker === 1 && merged.counts?.archivedWeeks === 3 && merged.counts?.recordings === 2,
      'old-client root additions update the compact slice counts', JSON.stringify(merged.counts));
    ok(merged.rootArchived.length === 0 && merged.rootRecordings.length === 0, 'merged compact snapshot drops root extras');
    const hydrated = await storedHydrated(page);
    ok(hydrated.weeks?.['arch:oldclient:9']?.notes?.mon === 'Added by old cached client'
      && hydrated.activityRecordings?.['fit_oldclient_00000000']?.title === 'Old client recording',
    'old cached-client additions survive reload with original history');
    ok(hydrated.weeks?.['arch:act_old:1'] && hydrated.activityRecordings?.[REC_A]?.title === 'Old Run A',
      'original archived week and recording are preserved');

    // Rapid successive archived-week edits while the first save awaits IDB.
    const rapid = await page.evaluate(async () => {
      const stateMod = await import('/js/state.js');
      const split = await import('/js/state/split-storage.js');
      const first = stateMod.saveStateToLocalStorage(true).catch(() => false);
      // First mutation before the save promise settles; second mutation lands
      // immediately after (the old race dropped one of these).
      const week = stateMod.appState.weeks['arch:act_old:1'];
      week.notes.mon = 'Rapid edit one';
      split.markArchivedWeekDirty('arch:act_old:1');
      const save1 = stateMod.saveStateToLocalStorage(true);
      week.notes.mon = 'Rapid edit two';
      split.markArchivedWeekDirty('arch:act_old:1');
      const save2 = stateMod.saveStateToLocalStorage(true);
      const results = await Promise.all([first, save1, save2]);
      return { results };
    });
    ok(rapid.results.every((value) => value !== false), 'rapid archived saves settle without reporting failure', JSON.stringify(rapid.results));
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => typeof window._hybridGetProgram === 'function');
    await page.waitForTimeout(200);
    const afterRapid = await storedHydrated(page);
    ok(afterRapid.weeks?.['arch:act_old:1']?.notes?.mon === 'Rapid edit two',
      'rapid successive archived edits keep the latest committed note', afterRapid.weeks?.['arch:act_old:1']?.notes?.mon);
    await context.close();
  }

  // ── 3. Android mirror recovery restores full state and re-splits it ───────
  {
    const full = richState();
    full.weeks['arch:mirror:1'] = {
      activationId: 'act_mirror', programId: 'hybrid_engine', dates: { tue: '2024-02-06' },
      lifts: { tue: {} }, notes: { tue: 'Recovered archived history' }, runs: {}, runSessions: {},
    };
    full.activityRecordings[REC_B] = { id: REC_B, title: 'Recovered recording', activityType: 'cycling', localDate: '2024-02-07' };
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: 'Australia/Sydney' });
    await context.addInitScript(([key, value]) => {
      if (localStorage.getItem('m1MirrorSeeded')) return;
      localStorage.clear();
      window.__mirrorJson = value;
      window.__mirrorWrites = [];
      const reply = (id, payload) => queueMicrotask(() => window.__openhybridStateMirrorCB?.[id]?.(JSON.stringify(payload)));
      window.HybridStateMirrorBridge = {
        read(id) { reply(id, { status: 'ok', json: window.__mirrorJson, savedAt: '2026-12-19T08:00:00.000Z' }); },
        write(json, id) { window.__mirrorWrites.push(json); reply(id, { status: 'saved' }); },
        clear(id) { reply(id, { status: 'cleared' }); },
        status(id) { reply(id, { status: 'ok' }); },
      };
      localStorage.setItem('m1MirrorSeeded', '1');
    }, [STORAGE_KEY, JSON.stringify(full)]);
    await context.addInitScript(pinClock, CLOCK);
    const page = await context.newPage();
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForFunction(() => typeof window._hybridGetProgram === 'function' && !!document.getElementById('homeTodayCard'));
    await page.waitForTimeout(300);
    const recoveredRaw = await page.evaluate((key) => {
      const parsed = JSON.parse(localStorage.getItem(key) || '{}');
      return {
        marker: parsed.storageSplitVersion,
        token: parsed.storageSliceToken,
        weeks: Object.keys(parsed.weeks || {}),
      };
    }, STORAGE_KEY);
    ok(recoveredRaw.marker === 1 && !recoveredRaw.weeks.some((key) => key.startsWith('arch:')),
      'mirror-recovered full state is written back as a compact split snapshot');
    const recovered = await storedHydrated(page);
    ok(recovered.weeks?.['arch:mirror:1']?.notes?.tue === 'Recovered archived history'
      && recovered.activityRecordings?.[REC_B]?.title === 'Recovered recording',
    'mirror recovery preserves archived weeks and recordings through the slice DB');
    await page.evaluate(async () => { const stateMod = await import('/js/state.js'); await stateMod.saveStateToLocalStorage(true); });
    await page.waitForFunction(() => window.__mirrorWrites?.length > 0, null, { timeout: 8000 });
    const mirrorPayload = JSON.parse(await page.evaluate(() => window.__mirrorWrites.at(-1)));
    ok(!!mirrorPayload.weeks?.['arch:mirror:1'] && mirrorPayload.activityRecordings?.[REC_B]?.title === 'Recovered recording',
      'subsequent Android mirror writes still contain the complete full state');
    await context.close();
  }

  // ── 4. Reset clears compact storage, slices, staging and the mirror ───────
  {
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: 'Australia/Sydney' });
    await context.addInitScript(([key, value]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
      window.__mirrorWrites = [];
      const reply = (id, payload) => queueMicrotask(() => window.__openhybridStateMirrorCB?.[id]?.(JSON.stringify(payload)));
      window.HybridStateMirrorBridge = {
        read(id) { reply(id, { status: 'empty' }); },
        write(json, id) { window.__mirrorWrites.push(json); reply(id, { status: 'saved' }); },
        clear(id) { reply(id, { status: 'cleared' }); },
        status(id) { reply(id, { status: 'ok' }); },
      };
    }, [STORAGE_KEY, JSON.stringify(richState())]);
    await context.addInitScript(pinClock, CLOCK);
    const page = await context.newPage();
    await page.goto(`${base}/#/settings/data`, { waitUntil: 'load' });
    await page.waitForSelector('.s-row[data-action="reset-all-data"]', { timeout: 15000 });
    await page.waitForTimeout(200);
    // Add a staged stream so reset must clear staging too.
    await page.evaluate(async () => {
      const db = await import('/js/db.js');
      await db.putBackupStagingStreams([{
        id: 'fit_staged_00000000', version: 1, recordingId: 'fit_staged_00000000',
        samples: [{ timestamp: 1700000000000, elapsedSec: 0, hr: 120 }],
        laps: [], events: [], sets: [], lengths: [], sessions: [], workouts: [], workoutSteps: [],
        developerFields: [], routeCoordinates: [], meta: {},
      }]);
    });
    await page.click('.s-row[data-action="reset-all-data"]');
    await page.waitForSelector('.cmodal-overlay [data-cm="ok"]');
    await page.click('.cmodal-overlay [data-cm="ok"]');
    await page.waitForSelector('.cmodal-overlay [data-cm="input"]');
    await page.fill('.cmodal-overlay [data-cm="input"]', 'DELETE');
    await page.click('.cmodal-overlay [data-cm="ok"]');
    await page.waitForFunction(() => /Data cleared/i.test(document.getElementById('sysToast')?.textContent || ''), null, { timeout: 8000 });
    await page.waitForTimeout(300);
    const cleared = await page.evaluate(async (key) => {
      const stateKeys = Object.keys(localStorage).filter((name) => name.startsWith(key));
      const db = await new Promise((resolve) => {
        const req = indexedDB.open('HybridTrainingDB');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      });
      let staging = -1;
      if (db && db.objectStoreNames.contains('backupStaging')) {
        staging = await new Promise((resolve) => {
          const tx = db.transaction('backupStaging', 'readonly');
          const req = tx.objectStore('backupStaging').count();
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(-1);
        });
      }
      if (db) db.close();
      return { stateKeys, staging, mirrorWrites: window.__mirrorWrites.length };
    }, STORAGE_KEY);
    const slicesAfterReset = await rawSlices(page);
    ok(cleared.stateKeys.length === 0, 'Reset removes compact storage and rolling backup keys', cleared.stateKeys.join(','));
    ok(slicesAfterReset.count === 0, 'Reset clears separate split slice rows', `rows=${slicesAfterReset.count}`);
    ok(cleared.staging === 0, 'Reset clears staged backup stream rows', `staging=${cleared.staging}`);
    // The reset reload creates a fresh local profile; nothing from the old split token survives.
    await page.waitForLoadState('load');
    await page.waitForTimeout(400);
    const afterReload = await page.evaluate((key) => {
      const raw = localStorage.getItem(key);
      if (!raw) return { empty: true };
      const parsed = JSON.parse(raw);
      return {
        empty: false,
        archived: Object.keys(parsed.weeks || {}).filter((k) => k.startsWith('arch:')),
        recordings: Object.keys(parsed.activityRecordings || {}),
        onboarding: parsed.settings?.onboardingComplete === true,
      };
    }, STORAGE_KEY);
    ok(afterReload.empty || (afterReload.archived.length === 0 && afterReload.recordings.length === 0 && afterReload.onboarding === false),
      'after Reset reload no old archived history or recordings return', JSON.stringify(afterReload));
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`\nm1-split-storage-browser-check: ${failures.length} failure(s)`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('\nm1-split-storage-browser-check: PASS — migration retry, old-client merge, rapid edits, mirror recovery and reset.');
