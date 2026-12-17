// Garmin integration Settings → Watches browser check.
//
// Proves the browser PWA stays functional and clearly unsupported, and that
// the same Studio page drives the real sync service through the narrow Android
// bridge contract (mock bridge contract only; physical SDK is a hardware gate).
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';
import {
  buildSyntheticAthleteState, SYNTHETIC_STORAGE_KEY, SYNTHETIC_TIMEZONE,
  SYNTHETIC_CLOCK_MS,
} from './lib/synthetic-athlete.mjs';
import { buildGarminCache } from '../js/garmin/cache.js';
import { defaultGarminState } from '../js/garmin/state.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = process.argv.includes('--required');
const shotsArg = process.argv.find((arg) => arg.startsWith('--shots='));
const SHOTS_DIR = shotsArg ? path.resolve(shotsArg.slice('--shots='.length)) : null;
const runtime = await resolveChromium();
if (!runtime) process.exit(required ? 1 : 0);
const { chromium, executablePath } = runtime;
if (SHOTS_DIR) await mkdir(SHOTS_DIR, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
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
const STORAGE_URL = `${base}/#/settings/watches`;

const failures = [];
const ok = (condition, label) => {
  if (condition) console.log(`  ok · ${label}`);
  else { failures.push(label); console.error(`FAIL: ${label}`); }
};

function fixture(theme, android) {
  const state = buildSyntheticAthleteState({ theme });
  state.settings.garminEnabled = android === true;
  for (const key of ['garminActivityRecording', 'garminRestVibrate', 'garminRestWarning', 'garminHrDisplay', 'garminCacheUpcoming']) {
    if (state.settings[key] == null) state.settings[key] = true;
  }
  state.garmin = { ...defaultGarminState(), ...(state.garmin || {}) };
  return state;
}

const MOCK_SCRIPT = ([state, android]) => {
  localStorage.setItem('hybrid_engine_v2_state', JSON.stringify(state));
  if (!android) return;
  const device = {
    id: '1001', name: 'Forerunner 255 Music', status: 'CONNECTED',
    appInstalled: true, partNumber: '006-B3990-00',
  };
  const gh = window.__gh = {
    device,
    selected: null,
    calls: [],
    sent: [],
    statusPayload() {
      return {
        ok: true, sdkState: 'ready', garminConnect: 'installed',
        devices: [device],
        selectedDeviceId: this.selected,
        appInstalled: this.selected ? true : null,
        lastError: null,
      };
    },
    reply(callbackId, payload) {
      const text = JSON.stringify(payload);
      setTimeout(() => {
        const registry = window.__openhybridGarminCB;
        if (registry && typeof registry[callbackId] === 'function') registry[callbackId](text);
      }, 0);
    },
    emitStatus() {
      const sink = window.__openhybridGarminEvent;
      if (typeof sink === 'function') sink(JSON.stringify({ type: 'status', status: this.statusPayload() }));
    },
  };
  window.HybridGarminBridge = {
    status(callbackId) { gh.reply(callbackId, gh.statusPayload()); },
    connect(deviceId, callbackId) {
      gh.calls.push(['connect', String(deviceId ?? '')]);
      if (deviceId) gh.selected = String(deviceId);
      gh.reply(callbackId, { ok: true });
      setTimeout(() => gh.emitStatus(), 5);
    },
    disconnect(callbackId) {
      gh.calls.push(['disconnect']);
      gh.selected = null;
      gh.reply(callbackId, { ok: true });
    },
    refresh(callbackId) {
      gh.calls.push(['refresh']);
      gh.reply(callbackId, { ok: true, devices: [gh.device] });
      setTimeout(() => gh.emitStatus(), 5);
    },
    selectDevice(deviceId, callbackId) {
      gh.calls.push(['selectDevice', String(deviceId)]);
      gh.selected = String(deviceId);
      gh.reply(callbackId, { ok: true });
      setTimeout(() => gh.emitStatus(), 5);
    },
    openApp(callbackId) {
      gh.calls.push(['openApp']);
      gh.reply(callbackId, { ok: true, status: 'PROMPT_SHOWN_ON_DEVICE' });
    },
    send(payload, callbackId) {
      let parsed = null;
      try { parsed = JSON.parse(payload); } catch { /* recorded below */ }
      gh.sent.push(parsed);
      gh.calls.push(['send', parsed?.t || 'invalid']);
      gh.reply(callbackId, { ok: true, status: 'SUCCESS' });
    },
  };
};

async function boot(browser, { width, height = 844, theme, android = false }) {
  const context = await createBrowserContext(browser, {
    viewport: { width, height }, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: theme,
  });
  await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
  await context.addInitScript(MOCK_SCRIPT, [fixture(theme, android), android]);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (m) => { if (m.type() === 'error' && !/frame-ancestors|net::ERR_/.test(m.text())) errors.push(m.text()); });
  await page.goto(STORAGE_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#settingsPageHost #garminStatusCard', { timeout: 12000 });
  await page.waitForTimeout(300);
  return { context, page, errors };
}

async function shot(page, name, anchor = null) {
  if (!SHOTS_DIR) return;
  await page.evaluate((selector) => {
    const host = document.getElementById('settingsPageHost');
    const target = selector ? document.querySelector(selector) : null;
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ block: 'center' });
    } else if (host) {
      host.scrollTop = 0;
    }
  }, anchor);
  await page.waitForTimeout(180);
  const dir = path.join(SHOTS_DIR, name);
  await mkdir(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, 'full.png'), fullPage: false });
  await page.locator('#settingsPageHost').screenshot({ path: path.join(dir, 'settings.png') }).catch(() => {});
}

async function layoutAudit(page, label) {
  const audit = await page.evaluate(() => {
    const host = document.getElementById('settingsPageHost');
    const rows = [...host.querySelectorAll('.s-row')].map((row) => {
      const rect = row.getBoundingClientRect();
      const control = row.querySelector('.s-row__control')?.getBoundingClientRect();
      const hostRect = host.getBoundingClientRect();
      return {
        key: row.getAttribute('data-setting-key') || row.textContent.trim().slice(0, 40),
        rowOverflow: rect.right > hostRect.right + 2,
        controlOverflow: control ? control.right > rect.right + 2 : false,
      };
    });
    return {
      pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      hostOverflow: host.scrollWidth - host.clientWidth,
      rows,
      status: document.getElementById('garminStatusCard')?.getAttribute('data-garmin-state') || '',
      label: document.getElementById('garminStatusLabel')?.textContent?.trim() || '',
      detail: document.getElementById('garminStatusDetail')?.textContent?.trim() || '',
    };
  });
  ok(audit.pageOverflow <= 1, `${label} · no page horizontal overflow (${audit.pageOverflow})`);
  ok(audit.hostOverflow <= 1, `${label} · no Settings horizontal overflow (${audit.hostOverflow})`);
  ok(audit.rows.every((row) => !row.rowOverflow && !row.controlOverflow),
    `${label} · no row/control overflows (${JSON.stringify(audit.rows.filter((row) => row.rowOverflow || row.controlOverflow))})`);
  return audit;
}

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
try {
  // ── 1. Browser PWA: clearly unsupported, fully functional, FIT import kept ─
  for (const scenario of [
    { width: 390, theme: 'dark' }, { width: 320, theme: 'light' }, { width: 390, theme: 'light' },
  ]) {
    const label = `browser/${scenario.width}px/${scenario.theme}`;
    const { context, page, errors } = await boot(browser, { ...scenario, android: false });
    const audit = await layoutAudit(page, label);
    ok(audit.status === 'unsupported', `${label} · unsupported state shown (${audit.status})`);
    ok(/Android/.test(`${audit.label} ${audit.detail}`), `${label} · explains Android app is required`);
    ok(await page.evaluate(() => !!document.querySelector('[data-setting-key="garminEnabled"] input[type="checkbox"]')?.disabled),
      `${label} · Garmin toggle is disabled in browser`);
    ok(await page.evaluate(() => !document.body.textContent.includes('Start on watch')),
      `${label} · no fake watch actions in browser`);
    ok(await page.evaluate(() => /Import FIT files/.test(document.getElementById('settingsPageHost')?.textContent || '')),
      `${label} · existing FIT import row remains`);
    ok(errors.length === 0, `${label} · no page/console errors (${errors.slice(0, 2).join('; ')})`);
    await shot(page, `garmin-browser-unsupported-${scenario.width}-${scenario.theme}`);
    await context.close();
  }

  // 200% text on the narrow phone width must still reflow without overflow.
  {
    const { context, page, errors } = await boot(browser, { width: 320, theme: 'dark', android: false });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(250);
    const audit = await layoutAudit(page, 'browser/320px/200%');
    ok(audit.status === 'unsupported', 'browser/320px/200% · unsupported state still readable');
    ok(errors.length === 0, `browser/320px/200% · no errors (${errors.slice(0, 2).join('; ')})`);
    await shot(page, 'garmin-browser-unsupported-320-200pct');
    await context.close();
  }

  // ── 2. Android-like bridge contract end-to-end through Settings ───────────
  for (const scenario of [{ width: 390, theme: 'dark' }, { width: 320, theme: 'light' }]) {
    const label = `android-mock/${scenario.width}px/${scenario.theme}`;
    const { context, page, errors } = await boot(browser, { ...scenario, android: true });
    // Initial choose-device state.
    await page.waitForFunction(() => document.getElementById('garminStatusCard')?.getAttribute('data-garmin-state') === 'choose_device', null, { timeout: 5000 });
    ok(true, `${label} · device discovery reaches Choose your Garmin watch`);
    ok(await page.evaluate(() => /Forerunner 255 Music/.test(document.getElementById('settingsPageHost')?.textContent || '')),
      `${label} · paired watch row lists Forerunner 255 Music`);
    let audit = await layoutAudit(page, label);
    ok(audit.status === 'choose_device', `${label} · status exposes choose_device`);
    await shot(page, `garmin-android-choose-device-${scenario.width}-${scenario.theme}`);

    // Select watch → connected → config + ping negotiate cache.
    await page.locator('[data-action="garmin-select-device"][data-device-id="1001"]').click();
    await page.waitForFunction(() => document.getElementById('garminStatusCard')?.getAttribute('data-garmin-state') === 'connected', null, { timeout: 5000 });
    await page.waitForFunction(() => (window.__gh?.sent || []).some((m) => m?.t === 'config') && (window.__gh?.sent || []).some((m) => m?.t === 'ping'), null, { timeout: 5000 });
    const sentAfterConnect = await page.evaluate(() => window.__gh.sent.map((m) => m?.t));
    ok(sentAfterConnect.includes('config') && sentAfterConnect.includes('ping'), `${label} · connected pushes config + tiny hello ping (${sentAfterConnect.join(',')})`);
    ok(!sentAfterConnect.includes('cacheStart'), `${label} · cache is not resent before hello reports a stale/missing revision`);
    ok(await page.evaluate(() => document.getElementById('garminStatusDetail')?.textContent?.includes('ready') || document.getElementById('garminStatusLabel')?.textContent?.includes('Watch connected')),
      `${label} · connected status copy is specific to the watch link`);
    ok(await page.evaluate(() => document.querySelector('[data-action="garmin-start-plan"]') !== null),
      `${label} · cached plan exposes Start on watch`);

    // Watch hello at cacheRev 0 → cache transfer (chunked plan messages allowed).
    const cache = buildGarminCache(fixture(scenario.theme, true), { now: new Date(SYNTHETIC_CLOCK_MS) });
    const plan = cache.plans.find((entry) => entry.kind === 'today') || cache.plans[0];
    ok(!!plan, `${label} · fixture cache has a plan`);
    const nowSec = Math.floor(SYNTHETIC_CLOCK_MS / 1000);
    await page.evaluate((hello) => window.__openhybridGarminEvent(JSON.stringify({ type: 'message', payload: hello })), {
      v: 2, t: 'hello', ts: nowSec, app: '1.0.0', proto: 2, unit: 'kg',
      caps: ['v2', 'rir', 'hr', 'activity', 'chunk'], state: 'idle', cacheRev: 0,
    });
    await page.waitForFunction(() => {
      const kinds = (window.__gh?.sent || []).map((m) => m?.t);
      return kinds.includes('cacheStart') && kinds.includes('exercises') && kinds.includes('cacheEnd');
    }, null, { timeout: 5000 });
    const cacheSent = await page.evaluate(() => (window.__gh?.sent || []).filter((m) => ['cacheStart', 'plan', 'planChunk', 'exercises', 'cacheEnd'].includes(m?.t)).map((m) => m?.t));
    ok(cacheSent.some((kind) => kind === 'plan' || kind === 'planChunk'), `${label} · cache sends plans/exercises/end through bridge (${cacheSent.join(',')})`);
    ok(await page.evaluate(() => JSON.parse(localStorage.getItem('hybrid_engine_v2_state')).garmin.cacheRev >= 1),
      `${label} · cache revision persisted on phone`);
    await page.waitForTimeout(250);
    await shot(page, `garmin-android-connected-cached-${scenario.width}-${scenario.theme}`);
    await shot(page, `garmin-android-plans-${scenario.width}-${scenario.theme}`, '[data-action="garmin-start-plan"]');

    // Start on watch → timer adjustment on live progress → done import → ack.
    const planPid = plan.pid;
    await page.locator(`[data-action="garmin-start-plan"][data-pid="${planPid}"]`).click();
    await page.waitForFunction(() => (window.__gh?.sent || []).some((m) => m?.t === 'start' && m?.pid), null, { timeout: 5000 });
    const startMsg = await page.evaluate(() => window.__gh.sent.find((m) => m?.t === 'start'));
    ok(startMsg.wid && startMsg.v === 2, `${label} · Start on watch sends a protocol-v2 start with a stable workout id`);
    const liveWid = startMsg.wid;

    await page.evaluate((progress) => window.__openhybridGarminEvent(JSON.stringify({ type: 'message', payload: progress })), {
      v: 2, t: 'progress', wid: liveWid, pid: planPid, rev: 2, ts: nowSec + 2, unit: 'kg',
      title: plan.title, startedAt: nowSec, phase: 'resting',
      cur: { ex: 0, set: 1, rest: 75, total: 90, rrev: 1, n: 'Incline Dumbbell Press' }, ex: [], hr: 132,
      act: { on: true, rec: true, saved: false },
    });
    await page.waitForSelector('#garminLiveWorkout', { timeout: 5000 });
    ok(await page.evaluate(() => /rest 1:15/.test(document.getElementById('garminLiveWorkout')?.textContent || '')),
      `${label} · live watch card shows observed rest countdown`);
    ok(await page.evaluate(() => /Incline Dumbbell Press/.test(document.getElementById('garminLiveWorkout')?.textContent || '')),
      `${label} · live watch card shows the current exercise name`);
    await shot(page, `garmin-android-live-rest-${scenario.width}-${scenario.theme}`, '#garminLiveWorkout');
    await page.locator('[data-action="garmin-rest-extend"]').click();
    await page.waitForFunction(() => (window.__gh?.sent || []).some((m) => m?.t === 'timer' && m?.action === 'extend'), null, { timeout: 5000 });
    ok(true, `${label} · rest +15s queues a timer adjustment to the watch`);
    await page.locator('[data-action="garmin-rest-skip"]').click();
    await page.waitForFunction(() => (window.__gh?.sent || []).some((m) => m?.t === 'timer' && m?.action === 'skip'), null, { timeout: 5000 });
    ok(true, `${label} · skip rest queues a timer skip`);

    const first = plan.plan.ex[0];
    const firstSet = first.s[0];
    const donePayload = {
      v: 2, t: 'done', wid: liveWid, pid: planPid, rev: 4, ts: nowSec + 120, unit: plan.plan.unit,
      title: plan.title, kind: plan.kind, startedAt: nowSec, endedAt: nowSec + 120,
      ex: [{ k: first.k, n: first.n, s: [{ i: firstSet.i, w: firstSet.w ?? 30, r: firstSet.r ?? 8, rir: 2 }] }],
      hr: { avg: 130, max: 152 }, act: { rec: true, saved: true },
    };
    await page.evaluate((done) => window.__openhybridGarminEvent(JSON.stringify({ type: 'message', payload: done })), donePayload);
    await page.waitForFunction((wid) => (window.__gh?.sent || []).some((m) => m?.t === 'ack' && m?.wid === wid), liveWid, { timeout: 5000 });
    const afterDone = await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('hybrid_engine_v2_state'));
      return {
        receipt: state.garmin.receipts?.[Object.keys(state.garmin.receipts || {})[0]] || null,
        receiptCount: Object.keys(state.garmin.receipts || {}).length,
        liveCard: !!document.getElementById('garminLiveWorkout'),
        lastSync: state.garmin.lastSyncAt,
      };
    });
    ok(afterDone.receiptCount === 1 && afterDone.receipt?.rev === 4, `${label} · done payload is durably receipted`);
    ok(afterDone.lastSync, `${label} · last sync timestamp recorded`);
    ok(afterDone.liveCard === false, `${label} · finished workout clears live watch card`);
    ok(await page.evaluate(() => !!document.getElementById('garminLiveWorkout')) === false, `${label} · UI repainted after import`);
    await shot(page, `garmin-android-synced-${scenario.width}-${scenario.theme}`);

    // Conflict: another finished watch payload with different work for the same
    // scheduled session must preserve both and offer explicit resolution.
    const conflictPayload = {
      ...donePayload,
      wid: 'gw_browser_conflict',
      rev: 5,
      ex: [{ k: first.k, n: first.n, s: [{ i: firstSet.i, w: (firstSet.w ?? 30) + 5, r: firstSet.r ?? 8, rir: 1 }] }],
    };
    await page.evaluate((done) => window.__openhybridGarminEvent(JSON.stringify({ type: 'message', payload: done })), conflictPayload);
    await page.waitForSelector('[data-action="garmin-resolve-conflict"][data-wid="gw_browser_conflict"]', { timeout: 5000 });
    ok(await page.evaluate(() => /Sync conflicts/.test(document.getElementById('settingsPageHost')?.textContent || '')),
      `${label} · conflict card surfaces for explicit resolution`);
    const conflictsBefore = await page.evaluate(() => JSON.parse(localStorage.getItem('hybrid_engine_v2_state')).garmin.conflicts?.length || 0);
    ok(conflictsBefore === 1, `${label} · conflict persisted without overwriting phone session`);
    await shot(page, `garmin-android-conflict-${scenario.width}-${scenario.theme}`, '[data-action="garmin-resolve-conflict"]');
    await page.locator('[data-action="garmin-resolve-conflict"][data-wid="gw_browser_conflict"]').click();
    await page.waitForFunction(() => (window.__gh?.sent || []).some((m) => m?.t === 'ack' && m?.wid === 'gw_browser_conflict'), null, { timeout: 5000 });
    await page.waitForFunction(() => document.querySelectorAll('[data-action="garmin-resolve-conflict"]').length === 0, null, { timeout: 5000 });
    const afterResolve = await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('hybrid_engine_v2_state'));
      return {
        conflicts: state.garmin.conflicts?.length || 0,
        receipts: Object.keys(state.garmin.receipts || {}),
        sessions: Object.keys(state.weeks || {}).filter((key) => key.startsWith('session:')).length,
      };
    });
    ok(afterResolve.conflicts === 0, `${label} · explicit separate import resolves the conflict`);
    ok(afterResolve.receipts.includes('gw_browser_conflict'), `${label} · resolved watch copy has its own receipt/ack`);
    ok(afterResolve.sessions >= 1, `${label} · resolved copy becomes a separate History session`);
    ok(errors.length === 0, `${label} · no page/console errors (${errors.slice(0, 2).join('; ')})`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`\n${failures.length} Garmin Watches check failure(s):`);
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}
console.log('\nGarmin Watches browser check passed.');
