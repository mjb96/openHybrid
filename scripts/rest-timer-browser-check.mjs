// =============================================================================
// REST TIMER + ROW ACTION PROMINENCE — roadmap Phase 2A
//
//   "Keep rest timing attached to the active exercise/set, with obvious
//    pause/skip/adjust controls."
//   "Completion is the strongest row action."
//   "Make add, swap, reorder, superset, warm-up and plate-math actions
//    contextual instead of equally prominent."
//
// The pause assertions matter most. The bar rendered a decorative "⏸ REST"
// label with no pause behind it — a control that looks real and does nothing
// teaches you to distrust the whole bar. This drives the real timer: pause it,
// prove the clock stops, resume it, prove it moves again.
//
// It also pins the thing pause could most easily break: a hold leaking into the
// next set, so that set's rest never counts down at all.
// =============================================================================
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from './browser-runtime.mjs';
import { enterCockpit } from './cockpit-entry.mjs';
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

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    if ((req.url || '').split('?')[0] === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const rel = (req.url || '/') === '/' ? 'index.html' : decodeURIComponent((req.url || '').split('?')[0]).replace(/^\//, '');
    const file = path.resolve(ROOT, rel);
    if (!file.startsWith(`${ROOT}${path.sep}`) && file !== path.join(ROOT, 'index.html')) throw new Error('unsafe path');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' }); res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = /** @type {import('node:net').AddressInfo} */ (server.address()).port;
const BASE = `http://127.0.0.1:${port}`;
const TZ = 'Australia/Sydney';

const fixture = (theme) => ({
  schemaVersion: 5, currentWeek: '1', activeProgramId: 'hybrid_engine', activeActivationId: 'current',
  settings: { sex: 'male', name: 'Rest', theme, weightUnit: 'kg', distanceUnit: 'km', weekStartDay: 'mon', onboardingComplete: true },
  weeks: {},
});

/** Log the open card's set at `index`, which is what starts a rest period. */
const logSet = (page, index) => page.evaluate((i) => {
  const card = document.querySelector('.cockpit-exercise:not(.collapsed)');
  const row = card?.querySelectorAll('.cockpit-set-row')[i];
  const w = row?.querySelector('.input-weight-node');
  const r = row?.querySelector('.input-reps-node');
  if (w) { w.value = '60'; w.dispatchEvent(new Event('input', { bubbles: true })); }
  if (r) { r.value = '8'; r.dispatchEvent(new Event('input', { bubbles: true })); }
  row?.querySelector('.gym-check')?.click();
}, index);

const clockSeconds = (clock) => {
  const [minutes, seconds] = String(clock || '').split(':').map((part) => parseInt(part, 10) || 0);
  return (minutes * 60) + seconds;
};

const readTimer = (page) => page.evaluate(() => {
  const bar = document.getElementById('cockpitTimerBar');
  const btn = document.getElementById('restPauseBtn');
  const nav = document.querySelector('.bottom-nav');
  const view = document.getElementById('view-workout');
  const barRect = bar?.getBoundingClientRect();
  const navRect = nav?.getBoundingClientRect();
  return {
    active: !!bar?.classList.contains('active'),
    paused: !!bar?.classList.contains('rest-paused'),
    done: !!bar?.classList.contains('rest-done'),
    clock: document.getElementById('cockpitTimerClock')?.textContent?.trim() || '',
    status: document.getElementById('restTimerStatus')?.textContent?.trim() || '',
    label: btn?.textContent?.trim() || '',
    action: btn?.getAttribute('data-action') || '',
    ariaLabel: btn?.getAttribute('aria-label') || '',
    pressed: btn?.getAttribute('aria-pressed') || '',
    next: document.getElementById('restTimerNext')?.textContent?.trim() || '',
    nextHidden: !!document.getElementById('restTimerNext')?.hidden,
    skipVisible: (() => {
      const skip = bar?.querySelector('.rest-skip-btn');
      return !!skip && skip.getBoundingClientRect().height > 0;
    })(),
    fillWidth: Math.round(document.getElementById('restProgressFill')?.getBoundingClientRect().width || 0),
    fillStyle: document.getElementById('restProgressFill')?.style.width || '',
    docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    // The pill is GLOBAL: it floats above the bottom nav so it survives the
    // active card collapsing (which is exactly when the athlete waits for it).
    insideCard: !!bar?.closest('.cockpit-exercise'),
    inWorkoutView: !!bar?.closest('#view-workout'),
    btnHeight: btn ? Math.round(btn.getBoundingClientRect().height) : 0,
    gapToNav: barRect && navRect ? Math.round(navRect.top - barRect.bottom) : null,
    viewOpen: !!view?.classList.contains('rest-dock-open'),
    reserved: view ? parseFloat(getComputedStyle(view).paddingBottom) : 0,
  };
});


/** The shared Undo bar and its relation to the rest dock. */
const readUndo = (page) => page.evaluate(() => {
  const undo = document.getElementById('activityUndoBar');
  const button = undo?.querySelector('[data-action="undo-activity-delete"]');
  const bar = document.getElementById('cockpitTimerBar');
  const rect = (node) => {
    const r = node?.getBoundingClientRect();
    return r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height) } : null;
  };
  return {
    visible: !!undo && !undo.hidden && undo.classList.contains('show'),
    message: undo?.querySelector('#activityUndoMessage')?.textContent?.trim() || '',
    buttonText: button?.textContent?.trim() || '',
    buttonHeight: button ? Math.round(button.getBoundingClientRect().height) : 0,
    undo: rect(undo),
    bar: rect(bar),
    restActive: !!bar?.classList.contains('active'),
    restPaused: !!bar?.classList.contains('rest-paused'),
    restDone: !!bar?.classList.contains('rest-done'),
    gap: undo && bar ? Math.round(bar.getBoundingClientRect().top - undo.getBoundingClientRect().bottom) : null,
  };
});

/** The toast and the rest bar as rectangles, plus the overlap verdict. */
const readToast = (page) => page.evaluate(() => {
  const toast = document.getElementById('sysToast');
  const bar = document.getElementById('cockpitTimerBar');
  if (!toast || !bar) return { missing: true };
  const tr = toast.getBoundingClientRect();
  const br = bar.getBoundingClientRect();
  const opacity = parseFloat(getComputedStyle(toast).opacity) || 0;
  return {
    text: (toast.textContent || '').trim(),
    visible: opacity > 0.5 && tr.height > 0,
    toast: { top: Math.round(tr.top), bottom: Math.round(tr.bottom), left: Math.round(tr.left), right: Math.round(tr.right) },
    bar: { top: Math.round(br.top), bottom: Math.round(br.bottom) },
    viewport: { w: window.innerWidth, h: window.innerHeight },
    overlap: tr.bottom > br.top + 1 && tr.top < br.bottom - 1,
  };
});

/** Drive the real showToast(), not a copy of its positioning rule. */
const showProbeToast = (page, message) => page.evaluate(async (msg) => {
  const { showToast } = await import('/js/toast.js');
  showToast(msg);
}, message);

const hideToast = (page) => page.evaluate(() => {
  document.getElementById('sysToast')?.classList.remove('show');
});

/**
 * Assert the toast is visible and entirely above the running rest bar, inside
 * the viewport. Called in the normal rest, at 200% text, and in a group rest.
 */
const assertToastClear = async (page, tag, label) => {
  await page.waitForTimeout(400);
  const t = await readToast(page);
  console.log(`${tag} toast/${label}:`, JSON.stringify(t));
  if (t.missing) { fail(`${tag}: toast/rest elements are missing (${label})`); return; }
  if (!t.visible) fail(`${tag}: the probe toast did not show (${label})`);
  if (t.overlap) fail(`${tag}: the toast overlaps the rest bar (${label}; toast ${t.toast.top}-${t.toast.bottom}, bar ${t.bar.top}-${t.bar.bottom})`);
  if (t.toast.bottom > t.bar.top - 2) fail(`${tag}: the toast does not clear the rest bar by 2px (${label}; ${t.toast.bottom} vs ${t.bar.top})`);
  if (t.toast.left < 0 || t.toast.right > t.viewport.w || t.toast.top < 0 || t.toast.bottom > t.viewport.h) {
    fail(`${tag}: the toast escapes the viewport (${label}; ${JSON.stringify(t.toast)} in ${t.viewport.w}x${t.viewport.h})`);
  }
  await hideToast(page);
};

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
const failures = [];
const fail = (m) => failures.push(m);
try {
  for (const [width, theme] of [[320, 'dark'], [390, 'light'], [412, 'dark']]) {
    const tag = `${width}px/${theme}`;
    const context = await createBrowserContext(browser, { viewport: { width, height: 900 }, timezoneId: TZ, colorScheme: theme });
    // This fixture seeds on every navigation; the timer's own reload contract
    // is separate from the workout fixture. The next-set assertion below reads
    // the row the reloaded DOM actually marks, so it cannot accept a stale one.
    await context.addInitScript(([k, v]) => localStorage.setItem(k, v), ['hybrid_engine_v2_state', JSON.stringify(fixture(theme))]);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && !/frame-ancestors.*ignored.*meta/i.test(m.text()) && !/net::ERR_/.test(m.text())) errors.push(m.text());
    });
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await enterCockpit(page);

    // ---- the tick is the ONLY completion action ---------------------------
    // The row used to carry a second, louder completion button ("Log S1").
    // That is gone: the set number now opens the set sheet, and the check is
    // the single way to finish a set. A quiet number must still be a real 44px
    // target, because it is the only route to set type/load/rest/note.
    const weight = await page.evaluate(() => {
      const row = document.querySelector('.cockpit-exercise:not(.collapsed) .cockpit-set-row');
      const number = row?.querySelector('.set-num-lbl');
      const check = row?.querySelector('.gym-check');
      const px = (v) => parseFloat(String(v).replace('px', '')) || 0;
      const ns = number && getComputedStyle(number);
      const cs = check && getComputedStyle(check);
      return {
        numberAction: number?.getAttribute('data-action') || '',
        numberBorder: ns ? px(ns.borderTopWidth) : 0,
        checkBorder: cs ? px(cs.borderTopWidth) : 0,
        numberFilled: ns ? !/^rgba\(0, 0, 0, 0\)$|transparent/.test(ns.backgroundColor) : false,
        numberH: number ? Math.round(number.getBoundingClientRect().height) : 0,
        numberW: number ? Math.round(number.getBoundingClientRect().width) : 0,
        quickLogButtons: row ? row.querySelectorAll('[data-action="quick-log"]').length : -1,
      };
    });
    console.log(`${tag} prominence:`, JSON.stringify(weight));
    if (weight.numberAction !== 'open-set-sheet') {
      fail(`${tag}: the set number should open the set sheet, found data-action="${weight.numberAction}"`);
    }
    if (weight.quickLogButtons !== 0) {
      fail(`${tag}: a second completion button is back (${weight.quickLogButtons} quick-log controls)`);
    }
    if (weight.numberFilled) fail(`${tag}: the set number is filled — it outshouts the completion tick`);
    if (weight.checkBorder <= weight.numberBorder) {
      fail(`${tag}: the completion tick (${weight.checkBorder}px border) is not drawn more strongly than the set number (${weight.numberBorder}px)`);
    }
    if (weight.numberH < 44 || weight.numberW < 44) {
      fail(`${tag}: the set number fell to ${weight.numberW}×${weight.numberH}px, below the 44px target`);
    }

    // ---- + Warmup is contextual --------------------------------------------
    // Visibility, not presence: the control is hidden by CSS, so it stays in
    // the DOM. Counting nodes would pass whether or not it was ever hidden.
    const warmupVisible = () => page.evaluate(() => {
      const btn = document.querySelector('.cockpit-exercise:not(.collapsed) [data-action="append-warmup-set"]');
      return !!btn && btn.getBoundingClientRect().height > 0;
    });
    const dropVisible = () => page.evaluate(() => {
      const btn = document.querySelector('.cockpit-exercise:not(.collapsed) [data-action="append-drop-set"]');
      return !!btn && btn.getBoundingClientRect().height > 0;
    });
    if (!await warmupVisible()) fail(`${tag}: + Warmup hidden before any work is logged, when it is exactly what you want`);
    if (await dropVisible()) fail(`${tag}: + Drop offered before any working set exists`);

    // ---- logging a set starts a rest, attached to the exercise -------------
    await logSet(page, 0);
    await page.waitForTimeout(600);
    let t = await readTimer(page);
    console.log(`${tag} rest-start:`, JSON.stringify(t));
    if (!t.active) {
      // Report the console errors BEFORE bailing — a dead render shows up here
      // as a dozen confusing assertion failures unless its cause comes with it.
      fail(`${tag}: no rest timer started after logging a set`);
      if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
      await context.close();
      continue;
    }
    // The pill must NOT be nested in the exercise card: reparenting it there
    // made it vanish the moment that card collapsed, which is precisely when
    // the athlete is waiting for the next set.
    if (t.insideCard) fail(`${tag}: the rest pill is still nested inside an exercise card`);
    if (!t.inWorkoutView) fail(`${tag}: the rest pill left the workout view`);
    if (t.label !== '⏸') fail(`${tag}: unexpected rest glyph "${t.label}"`);
    if (!/pause/i.test(t.ariaLabel)) fail(`${tag}: the rest control does not name its action ("${t.ariaLabel}")`);
    if (t.btnHeight < 44) fail(`${tag}: the pause control is ${t.btnHeight}px, below the 44px target`);
    if (t.status !== 'Rest') fail(`${tag}: running status is "${t.status}", expected Rest`);
    if (t.gapToNav !== 8) fail(`${tag}: dock sits ${t.gapToNav}px above the nav, expected 8px`);
    if (!t.viewOpen) fail(`${tag}: the workout scroller did not reserve the rest dock`);
    if (t.reserved < 77) fail(`${tag}: reserved dock clearance is ${t.reserved}px, too small for the dock`);
    if (t.docOverflow !== 0) fail(`${tag}: the running rest bar overflows the page by ${t.docOverflow}px`);

    // ---- the dock names the row the cockpit already marks next -------------
    const nextSet = await page.evaluate(() => {
      const card = document.querySelector('.cockpit-exercise:not(.collapsed)');
      const row = card?.querySelector('.cockpit-set-row.is-next');
      return {
        exercise: card?.querySelector('.cockpit-ex-name')?.textContent?.trim() || '',
        label: row?.querySelector('.set-num-lbl')?.textContent?.trim() || '',
        weight: row?.querySelector('.input-weight-node')?.value?.trim() || '',
        reps: row?.querySelector('.input-reps-node')?.value?.trim() || '',
      };
    });
    console.log(`${tag} next-context:`, JSON.stringify(nextSet));
    if (t.nextHidden) fail(`${tag}: the next-set line is hidden during a rest`);
    if (!/^Next: /.test(t.next)) fail(`${tag}: the rest bar does not name the next set (${t.next})`);
    if (!t.next.includes(nextSet.exercise)) fail(`${tag}: next-set line omits the exercise (${t.next})`);
    if (!t.next.includes(nextSet.label)) fail(`${tag}: next-set line omits the set label (${t.next})`);
    if (nextSet.weight && !t.next.includes(nextSet.weight)) fail(`${tag}: next-set line omits the existing weight (${t.next})`);
    if (nextSet.reps && !t.next.includes(nextSet.reps)) fail(`${tag}: next-set line omits the existing reps (${t.next})`);

    // Editing the next row must refresh the dock, not leave a stale target.
    await page.evaluate(() => {
      const row = document.querySelector('.cockpit-exercise:not(.collapsed) .cockpit-set-row.is-next');
      const weight = row?.querySelector('.input-weight-node');
      const reps = row?.querySelector('.input-reps-node');
      if (weight) { weight.value = '62.5'; weight.dispatchEvent(new Event('change', { bubbles: true })); }
      if (reps) { reps.value = '6'; reps.dispatchEvent(new Event('change', { bubbles: true })); }
    });
    await page.waitForTimeout(250);
    const editedContext = await readTimer(page);
    console.log(`${tag} next-context edited:`, editedContext.next);
    if (!editedContext.next.includes('62.5 kg') || !editedContext.next.includes('× 6')) {
      fail(`${tag}: editing the next row did not refresh the rest context (${editedContext.next})`);
    }

    // The row's load meaning must survive the hand-off. These attributes are
    // what the real row renders; no second prescription is calculated here.
    await page.evaluate(() => {
      const row = document.querySelector('.cockpit-exercise:not(.collapsed) .cockpit-set-row.is-next');
      row?.setAttribute('data-load-basis', 'each');
      row?.querySelector('.input-weight-node')?.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(100);
    const basisContext = await readTimer(page);
    if (!basisContext.next.includes('each')) fail(`${tag}: the rest context dropped the per-hand load basis (${basisContext.next})`);
    await page.evaluate(() => {
      const row = document.querySelector('.cockpit-exercise:not(.collapsed) .cockpit-set-row.is-next');
      row?.setAttribute('data-load-mode', 'bodyweight');
      row?.removeAttribute('data-load-basis');
      row?.querySelector('.input-weight-node')?.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(100);
    const bodyweightContext = await readTimer(page);
    if (!bodyweightContext.next.includes('bodyweight') || bodyweightContext.next.includes('62.5 kg')) {
      fail(`${tag}: bodyweight context presented effective mass as an external load (${bodyweightContext.next})`);
    }
    await page.evaluate(() => {
      const row = document.querySelector('.cockpit-exercise:not(.collapsed) .cockpit-set-row.is-next');
      row?.setAttribute('data-load-mode', 'weighted');
      row?.querySelector('.input-weight-node')?.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(100);
    const restoredContext = await readTimer(page);
    if (!restoredContext.next.includes('62.5 kg × 6')) {
      fail(`${tag}: restoring the weighted row did not restore its context (${restoredContext.next})`);
    }

    if (await warmupVisible()) fail(`${tag}: + Warmup still offered at equal prominence after a working set was logged`);
    if (!await dropVisible()) fail(`${tag}: + Drop missing after a working set was logged`);

    // ---- a first-ever set must not toast over the rest ---------------------
    // It is not a record. The row's tick and (absence of a) badge are the
    // feedback; a "Baseline set" toast used to cover the countdown.
    const baselineToast = await page.evaluate(() => ({
      text: (document.getElementById('sysToast')?.textContent || '').trim(),
      show: !!document.getElementById('sysToast')?.classList.contains('show'),
    }));
    if (/Baseline set/i.test(baselineToast.text)) {
      fail(`${tag}: a first-ever set still announces a baseline toast (${baselineToast.text})`);
    }

    // ---- every toast clears the running rest bar ---------------------------
    await showProbeToast(page, 'Rest timer overlap probe');
    await assertToastClear(page, tag, 'rest');

    // 200% text wraps the pill and can make it taller; the offset is measured,
    // so the toast must still clear it.
    const zoomStyle = await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(250);
    const zoomed = await readTimer(page);
    console.log(`${tag} 200%:`, JSON.stringify({ next: zoomed.next, overflow: zoomed.docOverflow, reserved: zoomed.reserved }));
    if (zoomed.docOverflow !== 0) fail(`${tag}: 200% rest bar overflow is ${zoomed.docOverflow}px`);
    if (zoomed.nextHidden || !/^Next: /.test(zoomed.next)) fail(`${tag}: 200% rest bar lost the next-set context`);
    await showProbeToast(page, 'A long rest-timer overlap probe at two hundred percent text');
    await assertToastClear(page, tag, '200%');
    await zoomStyle.evaluate((el) => el.remove());
    await page.waitForTimeout(200);

    // ---- a reload resumes the same rest ------------------------------------
    // The bar is pure wall-clock state. Losing it on reload meant the athlete
    // had to guess the remaining time, which is the opposite of a rest timer.
    const beforeReload = t.clock;
    // Spend real time resting before the reload, so the assertion can tell
    // "resumed from an absolute end time" apart from "restarted the clock".
    await page.waitForTimeout(1500);
    // Measure the reload, don't guess it. A fixed 6 s allowance failed on a
    // loaded CI runner where reload + cockpit entry took just over that; the
    // honest bound is "the clock lost about as long as the reload really took".
    const reloadStartedAt = Date.now();
    await page.reload({ waitUntil: 'load' });
    await enterCockpit(page);
    await page.waitForSelector('#cockpitTimerBar.active');
    const reloadSeconds = Math.round((Date.now() - reloadStartedAt) / 1000);
    const restored = await readTimer(page);
    // The persisted snapshot is the contract: while a rest is running it holds
    // an ABSOLUTE `endsAt`. Comparing against a wall-clock allowance from the
    // pre-reload reading let a loaded runner fail by one display second (the
    // interval rounds to whole seconds at both ends). Judge the restored clock
    // against the end time the app actually stored instead, with a two-second
    // allowance for the 250 ms tick and the one-second display granularity.
    const restoredAt = Date.now();
    const snapshot = await page.evaluate((key) => {
      try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
    }, 'hybrid_restTimer_v1');
    console.log(`${tag} reload:`, JSON.stringify({ beforeReload, after: restored.clock, paused: restored.paused, reloadSeconds, next: restored.next, endsIn: snapshot?.endsAt ? Math.round((snapshot.endsAt - restoredAt) / 1000) : null }));
    if (!restored.active) fail(`${tag}: reloading lost the running rest timer`);
    if (restored.paused) fail(`${tag}: the restored rest came back paused`);
    const restoredNextSet = await page.evaluate(() => {
      const card = document.querySelector('.cockpit-exercise:not(.collapsed)');
      const row = card?.querySelector('.cockpit-set-row.is-next');
      return {
        exercise: card?.querySelector('.cockpit-ex-name')?.textContent?.trim() || '',
        label: row?.querySelector('.set-num-lbl')?.textContent?.trim() || '',
      };
    });
    if (restored.nextHidden || !restored.next.includes(restoredNextSet.exercise)
      || !restored.next.includes(restoredNextSet.label)) {
      fail(`${tag}: the restored rest lost its next-set context (${restored.next})`);
    }
    const clockSeconds = (clock) => {
      const [m, sec] = String(clock).split(':').map((n) => parseInt(n, 10) || 0);
      return (m * 60) + sec;
    };
    if (clockSeconds(restored.clock) >= clockSeconds(beforeReload)) {
      fail(`${tag}: the restored rest ignored time spent reloading (${beforeReload} -> ${restored.clock})`);
    }
    if (!snapshot || !Number.isFinite(snapshot.endsAt) || snapshot.endsAt <= 0) {
      fail(`${tag}: the storage snapshot the reload restored from is not an absolute end time (${JSON.stringify(snapshot)})`);
    } else {
      const expected = Math.max(0, Math.round((snapshot.endsAt - restoredAt) / 1000));
      if (Math.abs(clockSeconds(restored.clock) - expected) > 2) {
        fail(`${tag}: the restored rest disagrees with the stored end time (${restored.clock} vs ~${expected}s remaining)`);
      }
    }
    await page.waitForTimeout(1500);
    if ((await readTimer(page)).clock === restored.clock) {
      fail(`${tag}: the restored rest never resumed counting`);
    }

    // ---- pause actually holds the clock ------------------------------------
    await page.click('#restPauseBtn');
    await page.waitForTimeout(150);
    t = await readTimer(page);
    if (!t.paused) fail(`${tag}: pressing pause did not put the bar in a paused state`);
    if (t.pressed !== 'true') fail(`${tag}: paused but aria-pressed is "${t.pressed}"`);
    if (!/resume/i.test(t.ariaLabel)) fail(`${tag}: paused but the control still says "${t.ariaLabel}"`);
    if (t.status !== 'Paused') fail(`${tag}: paused status is "${t.status}"`);
    if (t.nextHidden || !/^Next: /.test(t.next)) fail(`${tag}: pausing lost the next-set context`);

    const held = t.clock;
    await page.waitForTimeout(1800);
    const stillHeld = (await readTimer(page)).clock;
    console.log(`${tag} pause: ${held} -> ${stillHeld} after 1.8s`);
    if (stillHeld !== held) fail(`${tag}: the clock kept running while paused (${held} -> ${stillHeld})`);

    // A paused adjustment changes the held remaining but must not start the
    // clock or silently resume the rest.
    await page.click('[data-action="rest-adjust"][data-delta="15"]');
    await page.waitForTimeout(120);
    const adjustedPaused = await readTimer(page);
    await page.waitForTimeout(1300);
    const stillPaused = await readTimer(page);
    console.log(`${tag} paused-adjust:`, JSON.stringify({ before: stillHeld, adjusted: adjustedPaused.clock, later: stillPaused.clock, paused: stillPaused.paused }));
    if (!adjustedPaused.paused || !stillPaused.paused) fail(`${tag}: +15 while paused resumed the rest`);
    if (!/resume/i.test(stillPaused.ariaLabel)) fail(`${tag}: paused adjustment left the control as "${stillPaused.ariaLabel}"`);
    if (stillPaused.clock !== adjustedPaused.clock) {
      fail(`${tag}: paused adjustment kept counting (${adjustedPaused.clock} -> ${stillPaused.clock})`);
    }

    // ---- resume moves it again ---------------------------------------------
    await page.click('#restPauseBtn');
    await page.waitForTimeout(1600);
    t = await readTimer(page);
    console.log(`${tag} resume:`, JSON.stringify({ clock: t.clock, paused: t.paused }));
    if (t.paused) fail(`${tag}: still paused after pressing resume`);
    if (t.clock === stillHeld) fail(`${tag}: the clock did not resume counting (stuck at ${t.clock})`);
    if (t.status !== 'Rest') fail(`${tag}: resumed status is "${t.status}"`);

    // ---- a hold must not leak into the next set ----------------------------
    await page.click('#restPauseBtn');           // hold it again
    await page.waitForTimeout(150);
    await logSet(page, 1);                        // next set starts a new rest
    await page.waitForTimeout(300);
    t = await readTimer(page);
    const afterNew = t.clock;
    await page.waitForTimeout(1600);
    const movedOn = (await readTimer(page)).clock;
    console.log(`${tag} next-set:`, JSON.stringify({ paused: t.paused, afterNew, movedOn, next: t.next }));
    if (t.paused) fail(`${tag}: the next set's rest started already paused`);
    if (movedOn === afterNew) fail(`${tag}: the next set's rest never counted down (stuck at ${afterNew})`);
    if (t.next === editedContext.next) fail(`${tag}: the next-set context did not move after ticking the set (${t.next})`);
    if (!/^Next: |^Final set/.test(t.next)) fail(`${tag}: the next-set context lost its owner after a tick (${t.next})`);

    // ---- expiry shows 0:00 / Rest complete, and the completion action clears it
    // Drive the live countdown to zero through its own controls rather than
    // waiting three minutes. The state machine must keep the dock visible with
    // a completed label, then remove both the dock and its reserved space.
    await page.evaluate(() => {
      for (let index = 0; index < 20; index += 1) {
        document.querySelector('[data-action="rest-adjust"][data-delta="-15"]')?.click();
      }
    });
    await page.waitForTimeout(500);
    t = await readTimer(page);
    console.log(`${tag} expiry:`, JSON.stringify({
      clock: t.clock, status: t.status, done: t.done, active: t.active,
      action: t.action, ariaLabel: t.ariaLabel, fillStyle: t.fillStyle,
      fillWidth: t.fillWidth, skipVisible: t.skipVisible, next: t.next,
    }));
    if (!t.active) fail(`${tag}: the dock disappeared at expiry instead of showing completion`);
    if (!t.done) fail(`${tag}: the dock did not enter its completed state`);
    if (t.clock !== '0:00') fail(`${tag}: expiry clock is "${t.clock}", expected 0:00`);
    if (t.status !== 'Rest complete') fail(`${tag}: expiry status is "${t.status}"`);
    if (t.action !== 'dismiss-rest') fail(`${tag}: the completed control still performs "${t.action}", not dismiss`);
    if (!/dismiss/i.test(t.ariaLabel)) fail(`${tag}: the completed control is labelled "${t.ariaLabel}"`);
    if (t.label !== '✓') fail(`${tag}: the completed control shows "${t.label}", not a done glyph`);
    if (t.skipVisible) fail(`${tag}: the completed dock still offers Skip as a second dismiss action`);
    if (t.fillStyle !== '0%' || t.fillWidth > 1) {
      fail(`${tag}: the completed progress fill agrees with ${t.clock} but reads ${t.fillStyle} / ${t.fillWidth}px`);
    }
    const completedSnapshot = await page.evaluate((key) => localStorage.getItem(key), 'hybrid_restTimer_v1');
    if (completedSnapshot) fail(`${tag}: a completed rest left a stale persisted end time`);

    // Completed -> +15 must revive the real countdown, not just the controls.
    await page.click('[data-action="rest-adjust"][data-delta="15"]');
    await page.waitForTimeout(120);
    const revivedStart = await readTimer(page);
    await page.waitForTimeout(1300);
    const revivedLater = await readTimer(page);
    console.log(`${tag} revived:`, JSON.stringify({
      start: revivedStart.clock, later: revivedLater.clock, done: revivedLater.done,
      action: revivedLater.action, skipVisible: revivedLater.skipVisible, fill: revivedLater.fillStyle,
    }));
    if (revivedStart.done || revivedLater.done) fail(`${tag}: +15 left the rest in its completed state`);
    if (revivedLater.action !== 'rest-pause' || !revivedLater.skipVisible) {
      fail(`${tag}: +15 did not restore the running controls (${revivedLater.action}, skip=${revivedLater.skipVisible})`);
    }
    if (clockSeconds(revivedLater.clock) >= clockSeconds(revivedStart.clock)) {
      fail(`${tag}: +15 restored appearance but not the countdown (${revivedStart.clock} -> ${revivedLater.clock})`);
    }
    const revivedSnapshot = await page.evaluate((key) => {
      try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
    }, 'hybrid_restTimer_v1');
    if (!revivedSnapshot || !Number.isFinite(revivedSnapshot.endsAt) || revivedSnapshot.endsAt <= Date.now()) {
      fail(`${tag}: a revived rest did not persist a future absolute end time`);
    }

    // Reducing the revived timer to zero is the manual completion path: it must
    // produce the same truthful controls and clear the persisted/native end.
    await page.evaluate(() => {
      for (let index = 0; index < 20; index += 1) {
        document.querySelector('[data-action="rest-adjust"][data-delta="-15"]')?.click();
      }
    });
    await page.waitForTimeout(400);
    const doneAgain = await readTimer(page);
    console.log(`${tag} adjusted-to-zero:`, JSON.stringify({
      clock: doneAgain.clock, done: doneAgain.done, action: doneAgain.action,
      fill: doneAgain.fillStyle, skipVisible: doneAgain.skipVisible,
    }));
    if (!doneAgain.done || doneAgain.clock !== '0:00') fail(`${tag}: reducing to zero did not produce completion`);
    if (doneAgain.action !== 'dismiss-rest') fail(`${tag}: adjusted completion still performs "${doneAgain.action}"`);
    if (doneAgain.fillStyle !== '0%' || doneAgain.fillWidth > 1) fail(`${tag}: adjusted completion fill is ${doneAgain.fillStyle}`);
    if (doneAgain.skipVisible) fail(`${tag}: adjusted completion kept a second Skip dismiss action`);
    const adjustedSnapshot = await page.evaluate((key) => localStorage.getItem(key), 'hybrid_restTimer_v1');
    if (adjustedSnapshot) fail(`${tag}: reducing to zero left a stale persisted end time`);

    await page.click('#restPauseBtn');
    await page.waitForTimeout(250);
    t = await readTimer(page);
    if (t.active) fail(`${tag}: the completed Done action did not dismiss the rest`);
    if (t.paused) fail(`${tag}: dismissed but still flagged paused`);
    if (t.status !== 'Rest') fail(`${tag}: hidden dock status is "${t.status}"`);
    if (!t.nextHidden) fail(`${tag}: dismissed rest kept its next-set line visible`);
    if (t.viewOpen) fail(`${tag}: Done left the workout dock clearance behind`);

    // ---- + Drop seeds a lighter drop row -----------------------------------
    // The shortcut belongs to the set it follows: it must not appear before
    // work, and it must copy the shape/reps while discounting only a free
    // weight. A 20% drop is a starting point, never a hidden prescription.
    const loggedCard = page.locator('.cockpit-exercise.has-logged-work').first();
    if (await loggedCard.evaluate((card) => card.classList.contains('collapsed'))) {
      await loggedCard.locator('.cockpit-header-clickzone').click();
    }
    const dropBtn = loggedCard.locator('[data-action="append-drop-set"]');
    const dropBtnHeight = await dropBtn.evaluate((btn) => Math.round(btn.getBoundingClientRect().height));
    if (dropBtnHeight < 44) fail(`${tag}: + Drop is ${dropBtnHeight}px, below the 44px target`);
    await dropBtn.click();
    await loggedCard.locator('.cockpit-set-row.type-dropset').waitFor();
    const drop = await loggedCard.evaluate((card) => {
      const row = card.querySelector('.cockpit-set-row.type-dropset');
      const weight = row?.querySelector('.input-weight-node');
      return {
        weight: parseFloat(weight?.value || '0'),
        pill: row?.getAttribute('data-set-type') || '',
        label: row?.querySelector('.set-num-lbl')?.textContent?.trim() || '',
      };
    });
    console.log(`${tag} drop:`, JSON.stringify(drop));
    if (!(drop.weight > 0)) fail(`${tag}: the seeded drop row has no weight`);
    if (!(drop.weight < 60)) fail(`${tag}: the seeded drop row (${drop.weight}) is not lighter than the source set`);
    if (drop.pill !== 'D' || drop.label !== 'D') fail(`${tag}: the seeded row is not marked as a drop set (${JSON.stringify(drop)})`);

    // ---- a drop row never starts a rest / advances a round -----------------
    // Global rule (not just circuits): a drop is part of the set just done.
    const dropRow = loggedCard.locator('.cockpit-set-row.type-dropset');
    await dropRow.locator('.gym-check').click();
    await page.waitForTimeout(350);
    let dropState = await readTimer(page);
    if (dropState.active) fail(`${tag}: ticking a drop row started a rest`);
    if (dropState.viewOpen) fail(`${tag}: a suppressed drop rest reserved dock clearance`);

    // Untick so the circuit round test can use the same row from a clean state.
    await dropRow.locator('.gym-check').click();
    await page.waitForTimeout(200);

    const pair = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.cockpit-exercise')];
      const first = cards.find((card) => card.classList.contains('has-logged-work'));
      const second = cards.find((card) => card !== first && card.getAttribute('data-liftname'));
      return {
        first: first?.getAttribute('data-liftname') || '',
        second: second?.getAttribute('data-liftname') || '',
      };
    });
    if (!pair.first || !pair.second) {
      fail(`${tag}: could not find two exercises to form a circuit`);
    } else {
      await page.evaluate((name) => {
        const card = [...document.querySelectorAll('.cockpit-exercise')]
          .find((candidate) => candidate.getAttribute('data-liftname') === name);
        card?.querySelector('[data-action="show-ss-panel"]')?.click();
      }, pair.first);
      await page.waitForSelector('.ss-link-panel');
      const joined = await page.evaluate((partner) => {
        const button = [...document.querySelectorAll('.ss-link-panel [data-action="link-superset"]')]
          .find((candidate) => candidate.getAttribute('data-partner') === partner);
        if (!button) return false;
        button.click();
        return true;
      }, pair.second);
      if (!joined) fail(`${tag}: the circuit panel did not offer the partner`);
      await page.waitForSelector('.superset-group');
      await page.waitForTimeout(250);

      const progressBefore = await page.evaluate(() => document.querySelector('.superset-group-progress')?.textContent?.trim() || '');
      await page.evaluate((name) => {
        const card = [...document.querySelectorAll('.cockpit-exercise')]
          .find((candidate) => candidate.getAttribute('data-liftname') === name);
        card?.querySelector('.cockpit-set-row.type-dropset .gym-check')?.click();
      }, pair.first);
      await page.waitForTimeout(400);
      const circuitDrop = await page.evaluate(() => ({
        active: !!document.getElementById('cockpitTimerBar')?.classList.contains('active'),
        complete: !!document.querySelector('.superset-group')?.classList.contains('is-complete'),
        progress: document.querySelector('.superset-group-progress')?.textContent?.trim() || '',
      }));
      console.log(`${tag} drop-in-circuit:`, JSON.stringify({ progressBefore, ...circuitDrop }));
      if (circuitDrop.active) fail(`${tag}: ticking a drop row in a circuit started a rest`);
      if (circuitDrop.complete) fail(`${tag}: a drop row marked the circuit complete`);
      if (circuitDrop.progress !== progressBefore) {
        fail(`${tag}: a drop row advanced the circuit round (${progressBefore} -> ${circuitDrop.progress})`);
      }
    }

    // ---- a GROUP rest must clear the toast too -----------------------------
    if (pair.first && pair.second) {
      await page.evaluate((name) => {
        const card = [...document.querySelectorAll('.cockpit-exercise')]
          .find((candidate) => candidate.getAttribute('data-liftname') === name);
        const row = card?.querySelector('.cockpit-set-row');
        if (!row) return;
        const w = row.querySelector('.input-weight-node');
        const r = row.querySelector('.input-reps-node');
        if (w) { w.value = '40'; w.dispatchEvent(new Event('input', { bubbles: true })); }
        if (r) { r.value = '8'; r.dispatchEvent(new Event('input', { bubbles: true })); }
        row.querySelector('.gym-check')?.click();
      }, pair.second);
      await page.waitForTimeout(700);
      const groupTimer = await readTimer(page);
      console.log(`${tag} group-rest:`, JSON.stringify(groupTimer));
      if (!groupTimer.active) fail(`${tag}: ticking the circuit's second member did not start the group rest`);
      else {
        if (groupTimer.nextHidden || !/^Next: /i.test(groupTimer.next)) {
          fail(`${tag}: the group rest lost the next-set context (${groupTimer.next})`);
        }
        await showProbeToast(page, 'Group rest overlap probe');
        await assertToastClear(page, tag, 'group rest');
        await page.click('[data-action="dismiss-rest"]');
        await page.waitForTimeout(200);
      }
    }

    if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)) {
      fail(`${tag}: page-level horizontal overflow`);
    }
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  // ---- the last set has no stale next target -----------------------------
  {
    const tag = 'final-set/390px/light';
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: TZ, colorScheme: 'light' });
    await context.addInitScript(([k, v]) => localStorage.setItem(k, v), ['hybrid_engine_v2_state', JSON.stringify(fixture('light'))]);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await enterCockpit(page);
    // Fill and tick every remaining row through the real completion path. The
    // final tick must not point the dock back at an already-completed set.
    await page.evaluate(() => {
      document.querySelectorAll('.cockpit-set-row').forEach((row) => {
        if (row.querySelector('.gym-check')?.checked) return;
        const weight = row.querySelector('.input-weight-node');
        const reps = row.querySelector('.input-reps-node');
        if (weight) { weight.value = '60'; weight.dispatchEvent(new Event('input', { bubbles: true })); }
        if (reps) { reps.value = '8'; reps.dispatchEvent(new Event('input', { bubbles: true })); }
        row.querySelector('.gym-check')?.click();
      });
    });
    await page.waitForTimeout(800);
    const finalTimer = await readTimer(page);
    console.log('final-set:', JSON.stringify({ active: finalTimer.active, done: finalTimer.done, next: finalTimer.next }));
    if (!finalTimer.active) fail(`${tag}: the last set did not start a rest`);
    if (finalTimer.next !== 'Final set — finish when ready') {
      fail(`${tag}: the last set shows a stale next target (${finalTimer.next})`);
    }
    if (finalTimer.docOverflow !== 0) fail(`${tag}: the final rest bar overflows the page by ${finalTimer.docOverflow}px`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  // ---- a rest belongs to its workout, not to the next day ----------------
  {
    const tag = 'workout-switch/390px/light';
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: 'light' });
    const state = buildSyntheticAthleteState({ theme: 'light' });
    await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
    await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 });
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(600);
    await enterCockpit(page, { day: 'mon' });
    const start = page.locator('#startWorkoutBtn');
    if (await start.isVisible()) await start.click();
    await page.waitForSelector('#cockpitActiveHead:not([hidden])');
    await page.click('.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="0"] .gym-check');
    await page.waitForTimeout(600);
    const started = await readTimer(page);
    if (!started.active) fail(`${tag}: the test rest did not start`);

    for (const target of ['home', 'analytics', 'workout']) {
      await page.click(`.nav-item[data-target="${target}"]`);
      await page.waitForTimeout(400);
      const tabTimer = await readTimer(page);
      if (!tabTimer.active) fail(`${tag}: switching to ${target} dismissed the rest`);
    }

    const openPicker = async () => {
      await page.click('#trainLanding .tl-today__secondary');
      await page.waitForSelector('#programWorkoutPicker.active');
    };
    await openPicker();
    await page.click('#programWorkoutPicker [data-action="close-program-workout-picker"]');
    await page.waitForTimeout(350);
    if (!(await readTimer(page)).active) fail(`${tag}: cancelling the workout picker dismissed the rest`);

    await openPicker();
    await page.click('#programWorkoutPicker [data-action="select-program-workout"][data-day="mon"]');
    await page.waitForSelector('#cockpitActiveHead:not([hidden])', { timeout: 15000 });
    await page.waitForTimeout(350);
    if (!(await readTimer(page)).active) fail(`${tag}: re-opening the same workout dismissed the rest`);

    await page.click('[data-action="back-to-train-landing"]');
    await page.waitForTimeout(350);
    await openPicker();
    await page.click('#programWorkoutPicker [data-action="select-program-workout"][data-day="tue"]');
    await page.waitForTimeout(800);
    const switched = await readTimer(page);
    const switchedState = await page.evaluate(() => ({
      title: document.getElementById('cockpitWorkoutTitle')?.textContent?.trim() || '',
      persisted: localStorage.getItem('hybrid_restTimer_v1'),
      monday: JSON.parse(localStorage.getItem('hybrid_engine_v2_state') || '{}').weeks?.['5']?.lifts?.mon?.['Barbell Bench Press']?.[0]?.c === true,
    }));
    console.log(`${tag}:`, JSON.stringify({ active: switched.active, next: switched.next, title: switchedState.title, persisted: switchedState.persisted, monday: switchedState.monday }));
    if (switched.active) fail(`${tag}: switching to Tuesday kept Monday's rest timer`);
    if (!switched.nextHidden) fail(`${tag}: switching to Tuesday kept a stale next-set line`);
    if (switchedState.persisted) fail(`${tag}: switching to Tuesday left the rest snapshot persisted`);
    if (switchedState.title !== 'Lower Strength') fail(`${tag}: the switch did not open Lower Strength (${switchedState.title})`);
    if (!switchedState.monday) fail(`${tag}: switching workouts lost Monday's completed set`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  // ---- direct day change and same-weekday/new-week cleanup ---------------
  {
    const tag = 'day-week-switch/390px/light';
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: 'light' });
    const state = buildSyntheticAthleteState({ theme: 'light' });
    await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
    await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 });
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(600);
    await enterCockpit(page, { day: 'mon' });
    const start = page.locator('#startWorkoutBtn');
    if (await start.isVisible()) await start.click();
    await page.waitForSelector('#cockpitActiveHead:not([hidden])');
    await page.click('.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="0"] .gym-check');
    await page.waitForTimeout(600);

    // A direct day change bypasses the picker and must use the same identity
    // check. The selector is hidden under an active programme, so invoke the
    // real delegated set-day action directly.
    await page.evaluate(() => document.querySelector('[data-action="set-day"][data-day="tue"]')?.click());
    await page.waitForTimeout(450);
    if ((await readTimer(page)).active) fail(`${tag}: a direct day change kept the previous rest`);
    await page.evaluate(() => document.querySelector('[data-action="set-day"][data-day="mon"]')?.click());
    await page.waitForTimeout(450);
    await page.click('.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="1"] .gym-check');
    await page.waitForTimeout(600);
    if (!(await readTimer(page)).active) fail(`${tag}: the second Monday rest did not start`);

    // Confirm the week advance: same weekday, new session identity.
    await page.evaluate(() => {
      const modal = document.getElementById('weekAdvanceModal');
      modal?.setAttribute('data-pending-week', '6');
      document.querySelector('[data-action="confirm-week-advance"]')?.click();
    });
    await page.waitForTimeout(800);
    const advanced = await readTimer(page);
    const after = await page.evaluate(() => {
      const stored = JSON.parse(localStorage.getItem('hybrid_engine_v2_state') || '{}');
      const sets = stored.weeks?.['5']?.lifts?.mon?.['Barbell Bench Press'] || [];
      return {
        week: stored.currentWeek,
        persisted: localStorage.getItem('hybrid_restTimer_v1'),
        nextHidden: document.getElementById('restTimerNext')?.hidden,
        completed: sets.filter((set) => set.c).length,
      };
    });
    console.log(`${tag}:`, JSON.stringify({ active: advanced.active, week: after.week, persisted: after.persisted, completed: after.completed }));
    if (advanced.active) fail(`${tag}: a confirmed week advance kept the previous rest`);
    if (!after.nextHidden) fail(`${tag}: a confirmed week advance kept a stale next-set line`);
    if (after.persisted) fail(`${tag}: a confirmed week advance left the rest snapshot persisted`);
    if (after.week !== '6') fail(`${tag}: the confirmed advance did not move to week 6 (${after.week})`);
    if (after.completed !== 2) fail(`${tag}: the week advance lost the two completed Monday sets (${after.completed})`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  // ---- restored rest ownership and ambiguous legacy context --------------
  {
    const tag = 'restored-keyed/390px/light';
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: 'light' });
    const state = buildSyntheticAthleteState({ theme: 'light' });
    const rest = {
      v: 1, id: 'rest-restored-thu', lift: 'Barbell Bench Press', working: true,
      duration: 180, total: 180, paused: false,
      sessionKey: 'program:act_synthetic_hybrid:5:thu',
      remaining: 120, endsAt: SYNTHETIC_CLOCK_MS + 120_000, savedAt: SYNTHETIC_CLOCK_MS,
    };
    await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
    await context.addInitScript(([k, v]) => localStorage.setItem(k, v), ['hybrid_restTimer_v1', JSON.stringify(rest)]);
    await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 });
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(500);
    const restored = await readTimer(page);
    if (!restored.active) fail(`${tag}: the keyed rest did not restore`);
    if (!restored.nextHidden || restored.next) fail(`${tag}: restored rest showed next context before reconciliation (${restored.next})`);
    await enterCockpit(page, { day: 'mon' });
    await page.waitForTimeout(500);
    const mismatched = await readTimer(page);
    const persisted = await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'));
    if (mismatched.active) fail(`${tag}: selecting a different workout kept the restored rest`);
    if (persisted) fail(`${tag}: selecting a different workout kept the restored snapshot`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  {
    const tag = 'restored-legacy/390px/light';
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: 'light' });
    const state = buildSyntheticAthleteState({ theme: 'light' });
    const rest = {
      v: 1, id: 'rest-legacy', lift: 'Barbell Bench Press', working: true,
      duration: 180, total: 180, paused: false,
      remaining: 120, endsAt: SYNTHETIC_CLOCK_MS + 120_000, savedAt: SYNTHETIC_CLOCK_MS,
    };
    await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
    await context.addInitScript(([k, v]) => localStorage.setItem(k, v), ['hybrid_restTimer_v1', JSON.stringify(rest)]);
    await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 });
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(500);
    const restored = await readTimer(page);
    if (!restored.active) fail(`${tag}: the legacy rest did not restore`);
    if (!restored.nextHidden || restored.next) fail(`${tag}: legacy rest invented next context (${restored.next})`);
    await enterCockpit(page, { day: 'mon' });
    await page.waitForTimeout(500);
    const sameSession = await readTimer(page);
    if (!sameSession.active) fail(`${tag}: selecting the same boot workout dismissed the legacy rest`);
    if (!sameSession.nextHidden) fail(`${tag}: legacy rest showed ambiguous next context (${sameSession.next})`);
    await page.evaluate(() => document.querySelector('[data-action="set-day"][data-day="tue"]')?.click());
    await page.waitForTimeout(450);
    const switched = await readTimer(page);
    const persisted = await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'));
    if (switched.active) fail(`${tag}: a different explicit workout kept the legacy rest`);
    if (persisted) fail(`${tag}: a different explicit workout kept the legacy snapshot`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  // ---- direct day paths: Quick Activity and Today Summary -----------------
  {
    const tag = 'quick-activity-day/390px/light';
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: 'light' });
    const state = buildSyntheticAthleteState({ theme: 'light' });
    await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
    await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 });
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(600);
    // Start a rest on Tuesday, then enter Quick Activity for today (Monday).
    await enterCockpit(page, { day: 'tue' });
    const start = page.locator('#startWorkoutBtn');
    if (await start.isVisible()) await start.click();
    await page.waitForSelector('#cockpitActiveHead:not([hidden])');
    await page.click('.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="0"] .gym-check');
    await page.waitForTimeout(600);
    if (!(await readTimer(page)).active) fail(`${tag}: the Tuesday rest did not start`);
    // The header entry is hidden while the active header is shown; invoke the
    // same delegated action rather than skipping the path.
    await page.evaluate(() => document.querySelector('[data-action="open-quick-start"]')?.click());
    await page.waitForSelector('#quickStartSheet.active');
    await page.click('#quickStartSheet [data-action="qs-run"]');
    await page.waitForTimeout(700);
    const after = await readTimer(page);
    const persisted = await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'));
    console.log(`${tag}:`, JSON.stringify({ active: after.active, persisted }));
    if (after.active) fail(`${tag}: Quick Activity for another day kept the strength rest`);
    if (persisted) fail(`${tag}: Quick Activity left the strength rest snapshot persisted`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  {
    const tag = 'today-summary-day/390px/light';
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: 'light' });
    const state = buildSyntheticAthleteState({ theme: 'light' });
    await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
    await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 });
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(600);
    await enterCockpit(page, { day: 'tue' });
    const start = page.locator('#startWorkoutBtn');
    if (await start.isVisible()) await start.click();
    await page.waitForSelector('#cockpitActiveHead:not([hidden])');
    await page.click('.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="0"] .gym-check');
    await page.waitForTimeout(600);
    await page.click('.nav-item[data-target="home"]');
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const button = document.createElement('button');
      button.setAttribute('data-action', 'open-today-summary');
      button.setAttribute('data-day', 'mon');
      button.style.display = 'none';
      document.body.appendChild(button);
      button.click();
      button.remove();
    });
    await page.waitForTimeout(600);
    const after = await readTimer(page);
    const persisted = await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'));
    console.log(`${tag}:`, JSON.stringify({ active: after.active, persisted }));
    if (after.active) fail(`${tag}: Today Summary for another day kept the strength rest`);
    if (persisted) fail(`${tag}: Today Summary left the strength rest snapshot persisted`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  // ---- set-removal Undo clears every rest state --------------------------
  {
    const tag = 'set-undo/390px/light';
    const context = await createBrowserContext(browser, { viewport: { width: 390, height: 900 }, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: 'light' });
    const state = buildSyntheticAthleteState({ theme: 'light' });
    await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
    await context.addInitScript(pinClock, SYNTHETIC_CLOCK_MS);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 });
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(600);
    await enterCockpit(page, { day: 'mon' });
    const start = page.locator('#startWorkoutBtn');
    if (await start.isVisible()) await start.click();
    await page.waitForSelector('#cockpitActiveHead:not([hidden])');
    await page.click('.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="0"] .gym-check');
    await page.waitForTimeout(600);

    const rowCount = () => page.evaluate(() => document.querySelectorAll('.cockpit-exercise:not(.collapsed) .cockpit-set-row').length);
    const openSetSheet = async (index) => {
      await page.click(`.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="${index}"] .set-num-lbl`);
      await page.waitForSelector('#setSheet.active');
      await page.waitForTimeout(350);
    };
    const removeAndCheck = async (label, expected) => {
      const before = await rowCount();
      await openSetSheet(1);
      await page.click('#setSheet [data-action="set-sheet-remove"]');
      await page.waitForTimeout(400);
      const undo = await readUndo(page);
      console.log(`${tag} ${label}:`, JSON.stringify({ visible: undo.visible, gap: undo.gap, paused: undo.restPaused, done: undo.restDone, button: undo.buttonHeight }));
      if (!undo.visible) fail(`${tag} ${label}: the shared Undo bar did not show`);
      if (undo.message !== 'Set removed') fail(`${tag} ${label}: Undo message is "${undo.message}"`);
      if (undo.buttonText.toLowerCase() !== 'undo') fail(`${tag} ${label}: Undo button is "${undo.buttonText}"`);
      if (undo.buttonHeight < 44) fail(`${tag} ${label}: Undo target is ${undo.buttonHeight}px`);
      if (undo.gap == null || undo.gap < 8) fail(`${tag} ${label}: Undo overlaps the rest dock (gap ${undo.gap}px)`);
      if (expected === 'paused' && !undo.restPaused) fail(`${tag} ${label}: the paused rest was not preserved`);
      if (expected === 'done' && !undo.restDone) fail(`${tag} ${label}: the completed rest was not preserved`);
      if (expected === 'active' && (!undo.restActive || undo.restPaused || undo.restDone)) fail(`${tag} ${label}: the active rest changed state`);

      // A one-time measurement must not survive a taller dock or a shorter
      // viewport. Grow the next-set line, then resize while Undo is visible.
      if (expected === 'active') {
        const initialHeight = undo.bar?.height || 0;
        await page.evaluate(async () => {
          const { setRestNextSetContext } = await import('/js/timers.js');
          setRestNextSetContext('Next: Barbell Bench Press · S4 · 82.5 kg × 5 · an intentionally long context line');
        });
        await page.waitForTimeout(450);
        const grown = await readUndo(page);
        if ((grown.bar?.height || 0) <= initialHeight) {
          fail(`${tag} ${label}: the test dock did not grow (${initialHeight} -> ${grown.bar?.height})`);
        }
        if (grown.gap == null || grown.gap < 8) fail(`${tag} ${label}: Undo did not follow a taller dock (gap ${grown.gap}px)`);
        await page.setViewportSize({ width: 320, height: 700 });
        await page.waitForTimeout(450);
        const resized = await readUndo(page);
        console.log(`${tag} ${label} resized:`, JSON.stringify({ gap: resized.gap, undo: resized.undo, bar: resized.bar }));
        if (resized.gap == null || resized.gap < 8) fail(`${tag} ${label}: Undo did not follow a viewport resize (gap ${resized.gap}px)`);
        await page.setViewportSize({ width: 390, height: 900 });
        await page.waitForTimeout(450);
      }

      await page.click('#activityUndoBar [data-action="undo-activity-delete"]');
      await page.waitForTimeout(450);
      const after = await rowCount();
      if (after !== before) fail(`${tag} ${label}: Undo did not restore the set (${before} -> ${after})`);
      const restored = await readTimer(page);
      if (expected === 'paused' && !restored.paused) fail(`${tag} ${label}: Undo resumed the paused rest`);
      if (expected === 'done' && !restored.done) fail(`${tag} ${label}: Undo cleared the completed rest`);
      if (expected === 'active' && !restored.active) fail(`${tag} ${label}: Undo dismissed the active rest`);
    };

    await removeAndCheck('active', 'active');

    await page.click('#restPauseBtn');
    await page.waitForTimeout(200);
    await removeAndCheck('paused', 'paused');

    await page.click('#restPauseBtn');
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      for (let index = 0; index < 20; index += 1) {
        document.querySelector('[data-action="rest-adjust"][data-delta="-15"]')?.click();
      }
    });
    await page.waitForTimeout(450);
    await removeAndCheck('completed', 'done');

    await page.click('#restPauseBtn');
    await page.waitForTimeout(250);
    const dismissed = await readTimer(page);
    if (dismissed.active) fail(`${tag}: the completed rest did not dismiss`);
    if (!dismissed.nextHidden) fail(`${tag}: the dismissed rest kept its next-set line`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  // =========================================================================
  // C4 — RATE A SET DURING REST
  // =========================================================================
  const c4Boot = async ({ width = 390, height = 900, theme = 'light', zoom = false } = {}) => {
    const context = await createBrowserContext(browser, {
      viewport: { width, height }, timezoneId: SYNTHETIC_TIMEZONE, colorScheme: theme,
    });
    // Tap budget counter. An init script (re)installs it after every navigation
    // so a reload inside a scenario cannot silently drop the listener.
    await context.addInitScript(() => {
      window.__c4Clicks = 0;
      document.addEventListener('click', () => { window.__c4Clicks += 1; }, true);
    });
    const state = buildSyntheticAthleteState({ theme });
    await context.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [SYNTHETIC_STORAGE_KEY, JSON.stringify(state)]);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && !/frame-ancestors.*ignored.*meta/i.test(m.text()) && !/net::ERR_/.test(m.text())) errors.push(m.text());
    });
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 });
    await page.evaluate(() => document.querySelector('.celebration-overlay')?.click());
    await page.waitForTimeout(450);
    await enterCockpit(page, { day: 'mon' });
    const start = page.locator('#startWorkoutBtn');
    if (await start.isVisible()) await start.click();
    await page.waitForSelector('#cockpitActiveHead:not([hidden])');
    if (zoom) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.waitForTimeout(200);
    return { context, page, errors };
  };
  const c4LogSet = async (page, index) => {
    await page.evaluate((i) => {
      const card = document.querySelector('.cockpit-exercise:not(.collapsed)');
      const row = card?.querySelectorAll('.cockpit-set-row')[i];
      const weight = row?.querySelector('.input-weight-node');
      const reps = row?.querySelector('.input-reps-node');
      if (weight) { weight.value = '82.5'; weight.dispatchEvent(new Event('input', { bubbles: true })); }
      if (reps) { reps.value = '5'; reps.dispatchEvent(new Event('input', { bubbles: true })); }
      row?.querySelector('.gym-check')?.click();
    }, index);
  };
  const c4Sets = (page) => page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem('hybrid_engine_v2_state') || '{}');
    return stored.weeks?.['5']?.lifts?.mon?.['Barbell Bench Press'] || [];
  });
  const c4Dock = (page) => page.evaluate(() => {
    const bar = document.getElementById('cockpitTimerBar');
    const row = document.getElementById('restRatingRow');
    const btn = document.getElementById('restRateBtn');
    const value = document.getElementById('restRatingValue');
    const panel = document.getElementById('restRatingPanel');
    const clock = document.getElementById('cockpitTimerClock');
    const skip = bar?.querySelector('.rest-skip-btn');
    const rect = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), height: Math.round(r.height) };
    };
    const clockRect = rect(clock);
    const hit = clockRect ? document.elementFromPoint((clockRect.left + clockRect.right) / 2, (clockRect.top + clockRect.bottom) / 2) : null;
    return {
      active: !!bar?.classList.contains('active'),
      paused: !!bar?.classList.contains('rest-paused'),
      done: !!bar?.classList.contains('rest-done'),
      status: document.getElementById('restTimerStatus')?.textContent?.trim() || '',
      clock: clock?.textContent?.trim() || '',
      clockRect,
      clockHit: !!hit && (hit === clock || !!clock?.contains?.(hit)),
      rowHidden: !!row?.hidden,
      value: value?.hidden ? '' : (value?.textContent?.trim() || ''),
      buttonText: btn?.textContent?.trim() || '',
      buttonLabel: btn?.getAttribute('aria-label') || '',
      expanded: btn?.getAttribute('aria-expanded') || '',
      panelHidden: !!panel?.hidden,
      panelTitle: document.getElementById('restRatingTitle')?.textContent?.trim() || '',
      panelSub: document.getElementById('restRatingSub')?.textContent?.trim() || '',
      error: document.getElementById('restRatingError')?.hidden ? '' : (document.getElementById('restRatingError')?.textContent?.trim() || ''),
      skip: rect(skip),
      focusedId: document.activeElement?.id || '',
      focusedTag: document.activeElement?.tagName || '',
      focusedClass: document.activeElement?.className || '',
      focusedRir: document.activeElement?.getAttribute?.('data-rir') || '',
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      barHeight: Math.round(bar?.getBoundingClientRect().height || 0),
      reserved: parseFloat(getComputedStyle(document.getElementById('view-workout')).paddingBottom),
    };
  });

  {
    // ---- lifecycle at 390 Light: rate, edit, cancel, pause + reload --------
    const tag = 'c4-lifecycle/390px/light';
    const { context, page, errors } = await c4Boot({ width: 390, theme: 'light' });
    await c4LogSet(page, 0);
    await page.waitForTimeout(350);
    await c4LogSet(page, 1);
    await page.waitForTimeout(450);
    const initial = await c4Dock(page);
    const stateBefore = await c4Sets(page);
    const restBefore = await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'));
    console.log(`${tag} rest-start:`, JSON.stringify({ active: initial.active, rowHidden: initial.rowHidden, button: initial.buttonText, panelHidden: initial.panelHidden, clock: initial.clock }));
    if (!initial.active) fail(`${tag}: logging set 2 did not start a rest`);
    if (initial.panelHidden !== true) fail(`${tag}: the rating prompt opened automatically`);
    if (initial.rowHidden || initial.buttonText !== 'Rate set 2') fail(`${tag}: expected quiet "Rate set 2", found hidden=${initial.rowHidden} "${initial.buttonText}"`);
    if (initial.value) fail(`${tag}: an unrated set showed a recorded value (${initial.value})`);
    if (stateBefore[0].rir != null || stateBefore[0].rpe != null || stateBefore[1].rir != null || stateBefore[1].rpe != null) {
      fail(`${tag}: logging sets invented an effort rating`);
    }

    // Rating from the dock costs two taps (Rate set → value).
    await page.evaluate(() => { window.__c4Clicks = 0; });
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    await page.waitForTimeout(120);
    const opened = await c4Dock(page);
    const clockSeconds = (value) => {
      const [m, s] = String(value || '').split(':').map((part) => parseInt(part, 10) || 0);
      return (m * 60) + s;
    };
    const openClock = clockSeconds(opened.clock);
    console.log(`${tag} panel:`, JSON.stringify({ title: opened.panelTitle, sub: opened.panelSub, clock: opened.clock, clockVisible: !!opened.clockRect && opened.clockRect.height > 0, clockHit: opened.clockHit, reset: false }));
    if (opened.panelHidden) fail(`${tag}: Rate set did not open the rating panel`);
    if (opened.panelTitle !== 'Reps left in set 2') fail(`${tag}: rating title is "${opened.panelTitle}"`);
    if (opened.panelSub !== 'Barbell Bench Press') {
      fail(`${tag}: rating sheet copy lost context (${opened.panelSub})`);
    }
    if (opened.clockRect?.height <= 0 || opened.clockRect.top < 0 || opened.clockRect.bottom > 900) {
      fail(`${tag}: the rest clock is not legible while rating (${JSON.stringify(opened.clockRect)})`);
    }
    if (!opened.clockHit) fail(`${tag}: the rest dock covers the running clock while rating`);
    // The clock keeps running, and opening the panel never rewrote the rest.
    await page.waitForTimeout(1300);
    const ticking = await c4Dock(page);
    if (clockSeconds(ticking.clock) > openClock || ticking.clock === opened.clock) {
      fail(`${tag}: the rest clock stopped while the rating panel was open (${opened.clock} -> ${ticking.clock})`);
    }
    if ((await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'))) !== restBefore) {
      fail(`${tag}: opening/observing the rating panel rewrote the running rest`);
    }
    await page.click('#restRatingScale [data-rir="2"]');
    await page.waitForTimeout(280);
    const ratingClicks = await page.evaluate(() => window.__c4Clicks);
    const saved = await c4Dock(page);
    const setsAfter = await c4Sets(page);
    const restAfter = await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'));
    console.log(`${tag} saved:`, JSON.stringify({ button: saved.buttonText, value: saved.value, focus: saved.focusedId, tag: saved.focusedTag, rir: setsAfter[1]?.rir, rpe: setsAfter[1]?.rpe, clicks: ratingClicks, restPaused: saved.paused, restDone: saved.done }));
    if (ratingClicks !== 2) fail(`${tag}: rating during rest took ${ratingClicks} taps, expected 2 (Rate set + value)`);
    if (!saved.panelHidden) fail(`${tag}: saving the rating left the panel open`);
    if (saved.buttonText !== 'Edit' || !/^Edit rating for set 2/.test(saved.buttonLabel) || saved.value !== '2 reps left') {
      fail(`${tag}: rated dock did not show the value + Edit (${saved.value} / ${saved.buttonText} / ${saved.buttonLabel})`);
    }
    if (saved.focusedId !== 'restRateBtn' || saved.focusedTag === 'INPUT') {
      fail(`${tag}: Save did not return focus to the dock control without an input (${saved.focusedId} / ${saved.focusedTag})`);
    }
    if (setsAfter[1]?.rir !== 2 || setsAfter[1]?.rpe !== 8) fail(`${tag}: choosing 2 RIR stored ${JSON.stringify({ rir: setsAfter[1]?.rir, rpe: setsAfter[1]?.rpe })}`);
    if (setsAfter[1]?.c !== true) fail(`${tag}: rating changed completion`);
    for (const index of [0, 2, 3]) {
      if (setsAfter[index] && (setsAfter[index].rir != null || setsAfter[index].rpe != null)) {
        fail(`${tag}: rating set 2 filled/changed set ${index + 1} (${JSON.stringify(setsAfter[index])})`);
      }
    }
    if (restAfter !== restBefore) fail(`${tag}: saving a rating rewrote the running rest snapshot`);
    if (!saved.active || saved.done || saved.paused) fail(`${tag}: saving a rating changed/changed rest state (${JSON.stringify({ active: saved.active, done: saved.done, paused: saved.paused })})`);
    if (clockSeconds(saved.clock) > clockSeconds(ticking.clock) || clockSeconds(saved.clock) >= 180) {
      fail(`${tag}: saving a rating restarted the rest clock (${ticking.clock} -> ${saved.clock})`);
    }
    const nextRow = await page.evaluate(() => {
      const card = document.querySelector('.cockpit-exercise:not(.collapsed)');
      const next = card?.querySelector('.cockpit-set-row.is-next');
      return {
        index: next?.getAttribute('data-set-index') || '',
        checked: [...card.querySelectorAll('.cockpit-set-row .gym-check')].map((box) => box.checked),
      };
    });
    if (nextRow.index !== '2' || nextRow.checked[0] !== true || nextRow.checked[1] !== true || nextRow.checked[2] !== false) {
      fail(`${tag}: rating disturbed completion/next input (${JSON.stringify(nextRow)})`);
    }

    // A rated set reopens the existing scale with its active value for Edit.
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    const editOpen = await page.evaluate(() => ({
      title: document.getElementById('restRatingTitle')?.textContent?.trim() || '',
      active: [...document.querySelectorAll('#restRatingScale [data-rir].is-active')].map((b) => b.getAttribute('data-rir')),
      pressed: [...document.querySelectorAll('#restRatingScale [aria-pressed="true"]')].map((b) => b.getAttribute('data-rir')),
      count: document.querySelectorAll('#restRatingScale button').length,
    }));
    if (editOpen.title !== 'Reps left in set 2' || editOpen.count !== 9
      || JSON.stringify(editOpen.active) !== JSON.stringify(['2']) || JSON.stringify(editOpen.pressed) !== JSON.stringify(['2'])) {
      fail(`${tag}: Edit did not reopen the scale on 2 (${JSON.stringify(editOpen)})`);
    }
    await page.click('#restRatingScale [data-rir="3.5"]');
    await page.waitForTimeout(240);
    const edited = await c4Sets(page);
    const editSaved = await c4Dock(page);
    if (edited[1]?.rir !== 3.5 || edited[1]?.rpe !== 6.5) fail(`${tag}: Edit did not replace the rating (${JSON.stringify({ rir: edited[1]?.rir, rpe: edited[1]?.rpe })})`);
    if (editSaved.value !== '3.5 reps left' || editSaved.buttonText !== 'Edit') fail(`${tag}: Edit did not refresh the recorded value (${editSaved.value})`);

    // Cancel leaves the stored rating and rest untouched, and returns focus.
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    await page.click('#restRatingCancel');
    await page.waitForTimeout(180);
    const cancelled = await c4Dock(page);
    if (!cancelled.panelHidden) fail(`${tag}: Cancel did not close the rating panel`);
    if (cancelled.focusedId !== 'restRateBtn') fail(`${tag}: Cancel lost prior workout focus (${cancelled.focusedId})`);
    if ((await c4Sets(page))[1]?.rir !== 3.5) fail(`${tag}: Cancel changed the stored rating`);
    if (!cancelled.active) fail(`${tag}: Cancel ended the rest`);

    // Pausing, rating, and reloading keeps the exact paused rest and rating.
    await page.click('#restPauseBtn');
    await page.waitForTimeout(200);
    const pausedBefore = await c4Dock(page);
    const pausedSnapshot = await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'));
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    await page.click('#restRatingScale [data-rir="1"]');
    await page.waitForTimeout(220);
    const pausedAfter = await c4Dock(page);
    const pausedRestAfter = await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'));
    if (!pausedAfter.paused || pausedAfter.clock !== pausedBefore.clock
      || ((await c4Sets(page))[1]?.rir !== 1) || pausedRestAfter !== pausedSnapshot) {
      fail(`${tag}: rating during paused rest changed the held rest (${pausedBefore.clock} -> ${pausedAfter.clock}, paused=${pausedAfter.paused})`);
    }
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#homeWeekDays [data-home-date]', { state: 'attached', timeout: 30000 });
    await enterCockpit(page, { day: 'mon' });
    await page.waitForSelector('#cockpitActiveHead:not([hidden])');
    await page.waitForTimeout(450);
    const reloaded = await c4Dock(page);
    const reloadedSets = await c4Sets(page);
    console.log(`${tag} reloaded:`, JSON.stringify({ active: reloaded.active, paused: reloaded.paused, clock: reloaded.clock, value: reloaded.value, button: reloaded.buttonText, rir: reloadedSets[1]?.rir, other: [reloadedSets[0]?.rir, reloadedSets[2]?.rir, reloadedSets[3]?.rir] }));
    if (!reloaded.active || !reloaded.paused) fail(`${tag}: reload lost the paused rest (${JSON.stringify({ active: reloaded.active, paused: reloaded.paused })})`);
    if (reloaded.clock !== pausedBefore.clock) fail(`${tag}: reload changed the paused rest time (${pausedBefore.clock} -> ${reloaded.clock})`);
    if (reloaded.rowHidden || reloaded.value !== '1 rep left' || reloaded.buttonText !== 'Edit') {
      fail(`${tag}: reload lost the recorded rating action (${reloaded.value} / ${reloaded.buttonText})`);
    }
    if (reloadedSets[1]?.rir !== 1 || reloadedSets[1]?.rpe !== 9) fail(`${tag}: reload lost the recorded 1 RIR on set 2 (${JSON.stringify(reloadedSets[1])})`);
    if ([0, 2, 3].some((index) => reloadedSets[index] && reloadedSets[index].rir != null)) {
      fail(`${tag}: reload spread the rating to another set`);
    }

    // Dismiss the paused rest; set options still work without a running rest.
    await page.click('#cockpitTimerBar .rest-skip-btn');
    await page.waitForTimeout(250);
    const afterDismiss = await c4Dock(page);
    if (afterDismiss.active || !afterDismiss.rowHidden) fail(`${tag}: Skip left the rest/rater behind`);
    await page.evaluate(() => { window.__c4Clicks = 0; });
    await page.click('.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="1"] .set-num-lbl');
    await page.waitForSelector('#setSheet.active');
    await page.waitForTimeout(350);
    await page.click('#setSheetRir [data-rir="2.5"]');
    await page.waitForTimeout(220);
    await page.click('#setSheet .sheet-close-btn');
    await page.waitForTimeout(250);
    const optionsClicks = await page.evaluate(() => window.__c4Clicks);
    const afterOptions = await c4Sets(page);
    const noRest = await c4Dock(page);
    console.log(`${tag} taps:`, JSON.stringify({ rest: ratingClicks, setOptions: optionsClicks }));
    if (optionsClicks !== 3) fail(`${tag}: set-options rating took ${optionsClicks} taps, expected 3`);
    if (ratingClicks >= optionsClicks) fail(`${tag}: rating during rest did not cost fewer taps than set options (${ratingClicks} vs ${optionsClicks})`);
    if (afterOptions[1]?.rir !== 2.5 || afterOptions[1]?.rpe !== 7.5) fail(`${tag}: set options stopped updating effort without a rest (${afterOptions[1]?.rir})`);
    if (noRest.active) fail(`${tag}: rating through set options started a rest`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  {
    // ---- 320 / 200%: clock, Tab, Back, Skip and saving in the expanded dock
    const tag = 'c4-320-200/320px/dark';
    const { context, page, errors } = await c4Boot({ width: 320, height: 900, theme: 'dark', zoom: true });
    await c4LogSet(page, 0);
    await page.waitForTimeout(350);
    await c4LogSet(page, 1);
    await page.waitForTimeout(500);
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    await page.waitForTimeout(450);
    const opened = await c4Dock(page);
    const scale = await page.evaluate(() => {
      const group = document.getElementById('restRatingScale');
      const panel = document.getElementById('restRatingPanel');
      const buttons = [...document.querySelectorAll('#restRatingScale button, #restRatingCancel')];
      const rects = buttons.map((b) => b.getBoundingClientRect());
      return {
        configured: group.querySelectorAll('[data-rir]').length,
        minW: Math.round(Math.min(...rects.map((r) => r.width))),
        minH: Math.round(Math.min(...rects.map((r) => r.height))),
        overflow: group.scrollWidth - group.clientWidth,
        panelOverflow: panel.scrollWidth - panel.clientWidth,
        columns: getComputedStyle(group).gridTemplateColumns.split(/\s+/).filter(Boolean).length,
      };
    });
    console.log(`${tag} layout:`, JSON.stringify({ ...scale, clock: opened.clock, clockRect: opened.clockRect, clockHit: opened.clockHit, skip: opened.skip, barHeight: opened.barHeight, reserved: opened.reserved, overflow: opened.overflow }));
    if (opened.overflow !== 0) fail(`${tag}: 320/200 rating panel overflows the page by ${opened.overflow}px`);
    if (!opened.clockRect || opened.clockRect.height <= 0 || opened.clockRect.top < 0 || opened.clockRect.bottom > 900) fail(`${tag}: clock is not legible at 320/200% (${JSON.stringify(opened.clockRect)})`);
    if (!opened.clockHit) fail(`${tag}: rating panel covers the clock at 320/200%`);
    if (!opened.skip || opened.skip.width < 44 || opened.skip.height < 44 || opened.skip.top < 0 || opened.skip.bottom > 900) {
      fail(`${tag}: Skip is not available at 320/200% (${JSON.stringify(opened.skip)})`);
    }
    if (scale.configured !== 9 || scale.overflow > 1 || scale.panelOverflow > 1) fail(`${tag}: effort scale overflow at 320/200% (${JSON.stringify(scale)})`);
    if (scale.minW < 44 || scale.minH < 44) fail(`${tag}: an effort/cancel target is ${scale.minW}×${scale.minH}px at 320/200%`);
    if (opened.reserved < opened.barHeight + 8) fail(`${tag}: dock clearance ${opened.reserved}px is below bar height ${opened.barHeight}px + 8`);
    const beforeTick = clockSeconds(opened.clock);
    await page.waitForTimeout(1250);
    const afterTick = await c4Dock(page);
    if (clockSeconds(afterTick.clock) >= beforeTick) fail(`${tag}: clock did not keep running at 320/200% (${opened.clock} -> ${afterTick.clock})`);

    // Tab reaches the scale and the dock controls; Shift+Tab reaches Skip.
    const startFocus = await page.evaluate(() => document.activeElement?.id || '');
    if (startFocus !== 'restRatingPanel') fail(`${tag}: opening did not focus the rating dialog (${startFocus})`);
    await page.keyboard.press('Tab');
    const tab1 = await page.evaluate(() => document.activeElement?.getAttribute?.('data-rir') || '');
    if (tab1 !== '0') fail(`${tag}: Tab did not reach the first effort choice (${tab1})`);
    for (let i = 0; i < 8; i += 1) await page.keyboard.press('Tab');
    const tab9 = await page.evaluate(() => document.activeElement?.getAttribute?.('data-rir') || '');
    if (tab9 !== '4') fail(`${tag}: Tab did not reach the last effort choice (${tab9})`);
    await page.keyboard.press('Tab');
    const tabCancel = await page.evaluate(() => document.activeElement?.id || '');
    if (tabCancel !== 'restRatingCancel') fail(`${tag}: Tab did not reach Cancel (${tabCancel})`);
    await page.keyboard.press('Shift+Tab');
    const tabBack = await page.evaluate(() => document.activeElement?.getAttribute?.('data-rir') || '');
    if (tabBack !== '4') fail(`${tag}: Shift+Tab did not walk the scale (${tabBack})`);
    await page.evaluate(() => document.getElementById('restRatingPanel')?.focus());
    await page.keyboard.press('Shift+Tab');
    const prevFocus = await page.evaluate(() => ({ id: document.activeElement?.id || '', cls: document.activeElement?.className || '' }));
    if (prevFocus.id !== 'restRateBtn') fail(`${tag}: Shift+Tab from the panel did not reach Rate set (${prevFocus.id || prevFocus.cls})`);
    await page.keyboard.press('Shift+Tab');
    const skipFocus = await page.evaluate(() => document.activeElement?.className || '');
    if (!/rest-skip-btn/.test(skipFocus)) fail(`${tag}: keyboard cannot reach Skip at 320/200% (${skipFocus})`);

    // Save at 320/200%, then Escape closes Edit without changing rest/data.
    await page.click('#restRatingScale [data-rir="2"]');
    await page.waitForTimeout(240);
    const saved = await c4Dock(page);
    if (saved.value !== '2 reps left' || saved.buttonText !== 'Edit' || saved.focusedId !== 'restRateBtn') {
      fail(`${tag}: save at 320/200% did not show Edit/value and return focus (${JSON.stringify({ value: saved.value, button: saved.buttonText, focus: saved.focusedId })})`);
    }
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(220);
    const escaped = await c4Dock(page);
    if (!escaped.panelHidden || escaped.focusedId !== 'restRateBtn' || !escaped.active) {
      fail(`${tag}: Escape did not close the panel safely (${JSON.stringify({ hidden: escaped.panelHidden, focus: escaped.focusedId, active: escaped.active })})`);
    }
    if ((await c4Sets(page))[1]?.rir !== 2) fail(`${tag}: Escape changed the stored rating`);

    // Browser Back dismisses the panel, not the workout/rest.
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    await page.evaluate(() => history.back());
    await page.waitForFunction(() => document.getElementById('restRatingPanel')?.hidden === true, null, { timeout: 3000 });
    await page.waitForTimeout(120);
    const backClosed = await c4Dock(page);
    if (!backClosed.active || backClosed.focusedId !== 'restRateBtn') {
      fail(`${tag}: Back did not close only the rating panel (${JSON.stringify({ active: backClosed.active, focus: backClosed.focusedId })})`);
    }
    if ((await c4Sets(page))[1]?.rir !== 2) fail(`${tag}: Back changed the stored rating`);

    // Android Back follows the same history entry.
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    const backResult = await page.evaluate(() => window.__onAndroidBack?.());
    await page.waitForFunction(() => document.getElementById('restRatingPanel')?.hidden === true, null, { timeout: 3000 });
    if (backResult !== 'handled') fail(`${tag}: native Back did not handle the rating panel (${backResult})`);
    if (!(await c4Dock(page)).active) fail(`${tag}: native Back dismissed the rest`);

    // Skip remains available while the panel is open and writes nothing.
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    await page.click('#cockpitTimerBar .rest-skip-btn');
    await page.waitForTimeout(350);
    const skipped = await c4Dock(page);
    if (skipped.active || !skipped.panelHidden || !skipped.rowHidden) {
      fail(`${tag}: Skip while rating did not close the panel/rest (${JSON.stringify({ active: skipped.active, panelHidden: skipped.panelHidden, rowHidden: skipped.rowHidden })})`);
    }
    if ((await c4Sets(page))[1]?.rir !== 2) fail(`${tag}: Skip changed the stored rating`);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  {
    // ---- edited, removed source rows and expired rest ----------------------
    const tag = 'c4-source-safety/390px/dark';
    {
      const { context, page, errors } = await c4Boot({ width: 390, theme: 'dark' });
      await c4LogSet(page, 0);
      await page.waitForTimeout(350);
      await c4LogSet(page, 1);
      await page.waitForTimeout(450);
      await page.click('#restRateBtn');
      await page.waitForSelector('#restRatingPanel:not([hidden])');
      // Edit the source row's reps through the real change path while open.
      await page.evaluate(() => {
        const row = document.querySelector('.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="1"]');
        const reps = row?.querySelector('.input-reps-node');
        if (reps) {
          reps.value = '6';
          reps.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
      await page.waitForTimeout(300);
      const editedOpen = await c4Dock(page);
      if (editedOpen.panelHidden || !/changed/i.test(editedOpen.error)) {
        fail(`${tag} edited: an edited source row did not surface a safe message (${JSON.stringify({ hidden: editedOpen.panelHidden, error: editedOpen.error })})`);
      }
      await page.click('#restRatingScale [data-rir="2"]');
      await page.waitForTimeout(220);
      const editedSets = await c4Sets(page);
      if (editedSets.some((set) => set && (set.rir != null || set.rpe != null))) {
        fail(`${tag} edited: a stale source row received a rating (${JSON.stringify(editedSets.map((set) => set?.rir))})`);
      }
      if ((await c4Dock(page)).panelHidden) fail(`${tag} edited: failed save dismissed the panel without cancel`);
      await page.click('#restRatingCancel');
      await page.waitForTimeout(220);
      const editedClosed = await c4Dock(page);
      if (!editedClosed.panelHidden || !editedClosed.rowHidden) {
        fail(`${tag} edited: Cancel did not hide the stale rating action (${JSON.stringify({ panel: editedClosed.panelHidden, row: editedClosed.rowHidden })})`);
      }
      if (!editedClosed.active) fail(`${tag} edited: editing the source row ended the rest`);
      if (editedClosed.focusedTag === 'INPUT') fail(`${tag} edited: Cancel landed focus on an input`);
      if (errors.length) fail(`${tag} edited: browser errors: ${errors.join(' | ')}`);
      await context.close();
    }
    {
      const { context, page, errors } = await c4Boot({ width: 390, theme: 'dark' });
      await c4LogSet(page, 0);
      await page.waitForTimeout(350);
      await c4LogSet(page, 1);
      await page.waitForTimeout(450);
      const restRaw = await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'));
      await page.click('.cockpit-exercise:not(.collapsed) .cockpit-set-row[data-set-index="1"] .set-num-lbl');
      await page.waitForSelector('#setSheet.active');
      await page.waitForTimeout(350);
      await page.click('#setSheet [data-action="set-sheet-remove"]');
      await page.waitForTimeout(500);
      const removed = await c4Dock(page);
      const setsRemoved = await c4Sets(page);
      console.log(`${tag} removed:`, JSON.stringify({ active: removed.active, rowHidden: removed.rowHidden, button: removed.buttonText, sets: setsRemoved.length }));
      if (!removed.active) fail(`${tag} removed: removing the source row ended the rest`);
      if (!removed.rowHidden) fail(`${tag} removed: the dock still offered a rating for a removed row (${removed.buttonText})`);
      if (setsRemoved.length !== 3) fail(`${tag} removed: source row was not removed (${setsRemoved.length} rows)`);
      if (setsRemoved.some((set) => set && (set.rir != null || set.rpe != null))) {
        fail(`${tag} removed: removing a source row wrote a rating elsewhere`);
      }
      const withoutSource = restRaw && JSON.stringify({ ...JSON.parse(restRaw), source: null });
      if ((await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'))) !== withoutSource) {
        fail(`${tag} removed: removing the source row changed more than the rest's rating source`);
      }
      if (errors.length) fail(`${tag} removed: browser errors: ${errors.join(' | ')}`);
      await context.close();
    }
    {
      const { context, page, errors } = await c4Boot({ width: 390, theme: 'dark' });
      await c4LogSet(page, 0);
      await page.waitForTimeout(350);
      await c4LogSet(page, 1);
      await page.waitForTimeout(450);
      await page.click('#restRateBtn');
      await page.waitForSelector('#restRatingPanel:not([hidden])');
      // Let the rest expire through the real adjust controls while choosing.
      await page.evaluate(() => {
        for (let index = 0; index < 20; index += 1) {
          document.querySelector('[data-action="rest-adjust"][data-delta="-15"]')?.click();
        }
      });
      await page.waitForTimeout(500);
      const expiredOpen = await c4Dock(page);
      if (!expiredOpen.done || expiredOpen.status !== 'Rest complete' || expiredOpen.clock !== '0:00' || expiredOpen.panelHidden) {
        fail(`${tag} expired: rest expiry did not keep a safe open panel state (${JSON.stringify({ done: expiredOpen.done, status: expiredOpen.status, clock: expiredOpen.clock, panel: expiredOpen.panelHidden })})`);
      }
      await page.click('#restRatingScale [data-rir="2"]');
      await page.waitForTimeout(280);
      const expiredSaved = await c4Dock(page);
      const expiredSets = await c4Sets(page);
      console.log(`${tag} expired:`, JSON.stringify({ done: expiredSaved.done, active: expiredSaved.active, clock: expiredSaved.clock, value: expiredSaved.value, rir: expiredSets[1]?.rir, persisted: await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1')) }));
      if (expiredSets[1]?.rir !== 2 || expiredSets[1]?.rpe !== 8) fail(`${tag} expired: rating after expiry did not save to set 2 (${expiredSets[1]?.rir})`);
      if (expiredSets[0]?.rir != null) fail(`${tag} expired: rating leaked to set 1`);
      if (!expiredSaved.done || !expiredSaved.active || expiredSaved.clock !== '0:00') {
        fail(`${tag} expired: saving a rating restarted/revived the expired rest (${JSON.stringify({ done: expiredSaved.done, active: expiredSaved.active, clock: expiredSaved.clock })})`);
      }
      if (await page.evaluate(() => localStorage.getItem('hybrid_restTimer_v1'))) {
        fail(`${tag} expired: saving a rating persisted a rest after expiry`);
      }
      if (expiredSaved.buttonText !== 'Edit' || expiredSaved.focusedId !== 'restRateBtn') {
        fail(`${tag} expired: saved action/focus is wrong (${expiredSaved.buttonText} / ${expiredSaved.focusedId})`);
      }
      await page.click('#restPauseBtn');
      await page.waitForTimeout(250);
      if ((await c4Dock(page)).active) fail(`${tag} expired: the completed dock did not dismiss`);
      if (errors.length) fail(`${tag} expired: browser errors: ${errors.join(' | ')}`);
      await context.close();
    }
  }

  {
    // ---- offline rating is local and does not need the network -------------
    const tag = 'c4-offline/390px/light';
    const { context, page, errors } = await c4Boot({ width: 390, theme: 'light' });
    await context.setOffline(true);
    await c4LogSet(page, 0);
    await page.waitForTimeout(350);
    await c4LogSet(page, 1);
    await page.waitForTimeout(450);
    await page.click('#restRateBtn');
    await page.waitForSelector('#restRatingPanel:not([hidden])');
    await page.click('#restRatingScale [data-rir="2"]');
    await page.waitForTimeout(250);
    const offlineSets = await c4Sets(page);
    const offlineDock = await c4Dock(page);
    if (offlineSets[1]?.rir !== 2 || offlineSets[1]?.rpe !== 8
      || offlineDock.value !== '2 reps left' || offlineDock.buttonText !== 'Edit'
      || !offlineDock.active) {
      fail(`${tag}: offline rating did not save and keep the rest (${JSON.stringify({ rir: offlineSets[1]?.rir, value: offlineDock.value, active: offlineDock.active })})`);
    }
    await context.setOffline(false);
    if (errors.length) fail(`${tag}: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

if (failures.length) {
  failures.forEach((f) => console.error(`FAIL: ${f}`)); process.exit(1);
}
console.log('Rest timer + row action contract passed.');
