// =============================================================================
// SETTINGS COMPONENTS BROWSER CHECK — Phase 3, extended with the text-fit gate
//
// Renders the shared components from their real module (not a copy) and
// measures the contract: 64px rows, 36px icon tiles, 44/48px controls, one
// fixed row structure, no horizontal overflow, a collapsing title and a visible
// disabled reason. 320/390/412, light/dark.
//
// Slice 1 of docs/UI_REVIEW.md added the part that used to be invisible:
// a row label or value can be ellipsised INSIDE a row with no document
// overflow, and a 3–4 option segment can wrap to a second line, while every
// existing assertion still passes. So the check now also:
//   • renders a 4-option segment and a long label/value in the probe;
//   • asserts no row label/value is clipped (both axes);
//   • asserts a segmented control stays on one line at default text and never
//     escapes its control at 200%;
//   • asserts the back control never overlaps the page title;
//   • walks EVERY real Settings page (registry owner) and the profile panel at
//     320 and 390, at default and 200% text.
// =============================================================================
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium } from './browser-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runtime = await resolveChromium();
if (!runtime) process.exit(process.argv.includes('--required') ? 1 : 0);
const { chromium, executablePath } = runtime;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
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

const failures = [];
const ok = (condition, label) => {
  if (condition) console.log(`  ok · ${label}`);
  else { failures.push(label); console.error(`FAIL: ${label}`); }
};

/** A seeded athlete so Settings is reachable without onboarding. */
const seed = {
  schemaVersion: 18,
  currentWeek: '1',
  activeProgramId: 'hybrid_engine',
  activeActivationId: 'review',
  settings: {
    name: 'Alex', theme: 'dark', palette: 'midnight', weightUnit: 'kg', distanceUnit: 'km',
    measurementUnit: 'cm', weekStartDay: 'mon', onboardingComplete: true,
    fitnessGoal: 'hybrid', fitnessLevel: 'intermediate', weightGoal: 'cut',
    targetWeight: 76, rateGoal: -0.25, heightCm: 178, birthDate: '1990-04-12', sex: 'male',
    notificationsEnabled: true, notifWeeklySummary: true, notifStreak: true, notifMissedWorkout: true,
    equipmentProfiles: [{
      id: 'eq-review', name: 'Commercial gym',
      equipment: { barbell: true, rack: true, dumbbells: true, cables: true, pullupBar: true, bands: false, kettlebells: false, ezBar: true, treadmill: true },
      bandWeights: { L: 10, M: 20, H: 30 },
      plateSetup: { kg: { bar: 20, plates: [25, 20, 15, 10, 5, 2.5, 1.25] }, lb: { bar: 45, plates: [45, 35, 25, 10, 5, 2.5] } },
    }],
    activeEquipmentProfileId: 'eq-review',
    modules: { running: true, fasting: true, health: true, recovery: true },
    hybridTraining: true,
    restOverrides: { 'Back Squat': 180 },
  },
  bodyWeightLog: [{ date: '2026-11-02', weight: 78.4 }],
  bodyMeasurements: [],
  weeks: {},
  customPrograms: [],
  routines: [],
  programLibrary: { bookmarks: [], completions: [], recentlyViewed: [], personalRatings: {}, activeFilters: {} },
  healthConnect: { connected: false, hrv: [], restingHR: [], sleep: [], steps: [], vo2max: [] },
};

/**
 * Inspect one mounted surface for the four text-fit failures. Runs in the page.
 * @param {string} rootSel
 * @param {{ singleLineSegments: boolean }} options
 */
function inspectSurface(rootSel, options) {
  const root = document.querySelector(rootSel);
  if (!root) return { missing: true };
  const clipped = [];
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const textNodes = [...root.querySelectorAll('.s-row__label, .s-row__value, .s-row__reason, .s-row__footnote, .s-group__label, .s-page__title')];
  for (const el of textNodes) {
    if (!visible(el)) continue;
    const horizontal = el.scrollWidth > el.clientWidth + 1;
    const vertical = el.scrollHeight > el.clientHeight + 1;
    if (horizontal || vertical) {
      clipped.push({
        className: typeof el.className === 'string' ? el.className : el.tagName.toLowerCase(),
        text: (el.textContent || '').trim().slice(0, 60),
        scrollWidth: el.scrollWidth, clientWidth: el.clientWidth,
        scrollHeight: el.scrollHeight, clientHeight: el.clientHeight,
      });
    }
  }

  const segments = [...root.querySelectorAll('.s-segmented')].filter(visible).map((seg) => {
    const chips = [...seg.querySelectorAll('.s-segmented__chip')].filter(visible);
    const tops = new Set(chips.map((chip) => Math.round(chip.getBoundingClientRect().top)));
    const segRect = seg.getBoundingClientRect();
    const escaped = chips.some((chip) => {
      const r = chip.getBoundingClientRect();
      return r.left < segRect.left - 1 || r.right > segRect.right + 1;
    });
    const control = seg.closest('.s-row__control');
    const controlRect = control ? control.getBoundingClientRect() : null;
    const outsideControl = controlRect
      ? (segRect.left < controlRect.left - 1 || segRect.right > controlRect.right + 1)
      : false;
    return {
      count: chips.length,
      rows: tops.size,
      height: Math.round(segRect.height),
      width: Math.round(segRect.width),
      chipWidths: chips.map((chip) => Math.round(chip.getBoundingClientRect().width)),
      escaped,
      outsideControl,
      labels: chips.map((chip) => (chip.textContent || '').trim()).join('|'),
    };
  });

  const controlRows = [...root.querySelectorAll('.s-row')].filter((row) => row.querySelector('.s-row__control')).map((row) => {
    const control = row.querySelector('.s-row__control');
    const rowRect = row.getBoundingClientRect();
    const controlRect = control.getBoundingClientRect();
    const label = row.querySelector('.s-row__label');
    return {
      label: label ? (label.textContent || '').trim() : '',
      outsideRow: controlRect.left < rowRect.left - 1 || controlRect.right > rowRect.right + 1,
      labelWidth: label ? Math.round(label.getBoundingClientRect().width) : null,
    };
  });

  const overlaps = [];
  const pairs = [
    ['.s-back', '.s-page__title'],
    ['.settings-back-btn', '.settings-header-title'],
  ];
  for (const [backSel, titleSel] of pairs) {
    const back = root.querySelector(backSel);
    const title = root.querySelector(titleSel);
    if (!back || !title || !visible(back) || !visible(title)) continue;
    const a = back.getBoundingClientRect();
    const b = title.getBoundingClientRect();
    const intersect = a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1;
    if (intersect) overlaps.push({ back: backSel, title: titleSel, backRect: [Math.round(a.left), Math.round(a.right)], titleRect: [Math.round(b.left), Math.round(b.right)] });
  }

  return {
    clipped,
    segments,
    controlRows,
    overlaps,
    docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    singleLineSegments: options.singleLineSegments,
  };
}

const inspect = (page, rootSel, options = { singleLineSegments: true }) => page.evaluate(
  `(${inspectSurface.toString()})(${JSON.stringify(rootSel)}, ${JSON.stringify(options)})`,
);
const describe = (data) => JSON.stringify(data);

/** Assert the shared contract for one surface and record every failure. */
function assertSurface(label, data, { singleLineSegments = true } = {}) {
  if (!data || data.missing) { failures.push(`${label}: surface not found`); return; }
  if (data.clipped.length) {
    console.error(`FAIL: ${label}: clipped text`, describe(data.clipped));
    failures.push(`${label}: ${data.clipped.length} clipped label/value element(s)`);
  } else {
    console.log(`  ok · ${label}: no clipped label/value`);
  }
  for (const seg of data.segments) {
    const rowsOk = singleLineSegments ? seg.rows === 1 : true;
    // 44px chip + a 1-2px border: a taller segment means a chip wrapped its own
    // text inside a single row, which is the same clipping failure visually.
    const heightOk = singleLineSegments ? seg.height <= 48 : true;
    const inside = !seg.escaped && !seg.outsideControl;
    if (!rowsOk || !heightOk || !inside) {
      console.error(`FAIL: ${label}: segmented ${seg.labels}`, describe(seg));
      failures.push(`${label}: segmented "${seg.labels}" ${rowsOk ? '' : `wrapped to ${seg.rows} rows; `}${heightOk ? '' : `grew to ${seg.height}px; `}${inside ? '' : 'escaped its control'}`);
    }
  }
  if (data.segments.length) console.log(`  ok · ${label}: ${data.segments.length} segmented control(s) fit${singleLineSegments ? ' one line' : ''}`);
  for (const row of data.controlRows) {
    if (row.outsideRow) {
      console.error(`FAIL: ${label}: control outside its row (${row.label})`);
      failures.push(`${label}: control outside its row (${row.label})`);
    }
    if (row.labelWidth != null && row.labelWidth < 80) {
      console.error(`FAIL: ${label}: label squeezed to ${row.labelWidth}px (${row.label})`);
      failures.push(`${label}: label squeezed to ${row.labelWidth}px (${row.label})`);
    }
  }
  if (data.overlaps.length) {
    console.error(`FAIL: ${label}: back/title overlap`, describe(data.overlaps));
    failures.push(`${label}: back control overlaps the title`);
  }
  if (data.docOverflow > 1) failures.push(`${label}: document overflows by ${data.docOverflow}px`);
}

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
try {
  // ── 1. The component probe: contract + the four new failures ───────────────
  for (const [width, theme] of [[320, 'light'], [390, 'dark'], [412, 'dark']]) {
    const context = await createBrowserContext(browser, { viewport: { width, height: 844 }, colorScheme: theme });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      const c = await import('/js/settings/components.js');
      const rows = [
        c.settingsRow({ id: 'probe-workout', label: 'Workout', icon: 'dumbbell', tone: 'blue', summary: 'Default · 2:00', nav: true, action: 'noop', context: 'workout' }),
        c.settingsRow({ id: 'probe-toggle', label: 'Keep screen awake', icon: 'clock', tone: 'green', footnote: 'Only while the workout is open', control: c.toggleControl({ key: 'keepAwake', label: 'Keep screen awake', checked: true }) }),
        c.settingsRow({ id: 'probe-segment', label: 'Theme', icon: 'sparkle', tone: 'purple', control: c.segmentedControl({ key: 'theme', label: 'Theme', value: 'dark', options: [{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }] }) }),
        c.settingsRow({ id: 'probe-long-segment', label: 'Training days per week', icon: 'calendar', tone: 'purple', control: c.segmentedControl({ key: 'weeklyFrequency', label: 'Training days per week', value: 'some', options: [{ value: 'low', label: 'Low' }, { value: 'some', label: 'Some' }, { value: 'high', label: 'High' }, { value: 'daily', label: 'Daily' }] }) }),
        c.settingsRow({ id: 'probe-palette', label: 'Palette', icon: 'sparkle', tone: 'purple', control: c.segmentedControl({ key: 'palette', label: 'Palette', value: 'midnight', options: [{ value: 'midnight', label: 'Midnight' }, { value: 'slate', label: 'Slate' }, { value: 'forest', label: 'Forest' }, { value: 'ember', label: 'Ember' }] }) }),
        c.settingsRow({ id: 'probe-long-value', label: 'Last manual backup', icon: 'clock', tone: 'green', summary: 'No manual backup yet — export a JSON copy when you are ready.', nav: true, action: 'noop' }),
        c.settingsRow({ id: 'probe-stepper', label: 'Session length', icon: 'clock', tone: 'orange', control: c.stepperControl({ key: 'sessionMinutes', label: 'Session length', value: 45, min: 15, max: 90, step: 5, unit: 'min' }) }),
        c.settingsRow({ id: 'probe-slider', label: 'Alert volume', icon: 'activity', tone: 'pink', control: c.sliderRow({ key: 'restAlertVolume', label: 'Alert volume', value: 40, min: 0, max: 100, unit: '%' }) }),
        c.settingsRow({ id: 'probe-time', label: 'Reminder time', icon: 'calendar', tone: 'teal', control: c.timeControl({ key: 'reminderTime', label: 'Reminder time', value: '07:30' }) }),
        c.settingsRow({ id: 'probe-text', label: 'Name', icon: 'user', tone: 'slate', control: c.textControl({ key: 'name', label: 'Name', value: 'Alex' }) }),
        c.settingsRow({ id: 'probe-disabled', label: 'Streak alert time', icon: 'clock', tone: 'red', disabled: true, disabledReason: 'Turn streak alerts on first.', control: c.timeControl({ key: 'streakAlertTime', label: 'Streak alert time', value: '20:00', disabled: true }) }),
        c.dangerRow({ label: 'Delete all data', description: 'Cannot be undone', action: 'noop-danger' }),
      ];
      const pageHtml = c.settingsPage({
        title: 'Units & language',
        backLabel: 'Settings',
        backAction: 'noop-back',
        intro: 'How sets are logged and what the logger remembers.',
        groups: [
          c.settingsGroup({ label: 'Logging', rows, footnote: 'Changes save instantly.' }),
          c.settingsGroup({ label: 'Theme', rows: [c.selectList({ key: 'theme', label: 'Theme', value: 'dark', options: [{ value: 'dark', label: 'Dark', description: 'Navy' }, { value: 'light', label: 'Light', description: 'Daylight' }] })] }),
        ],
        footer: 'Reset to defaults lives at the bottom of the page.',
      });
      const host = document.createElement('div');
      host.id = 'settingsComponentProbe';
      host.style.cssText = 'position:fixed;inset:0;z-index:2000;background:var(--bg-deep);';
      host.innerHTML = pageHtml;
      document.body.appendChild(host);
      c.mountCollapsingTitle(host.querySelector('.s-page'));
    });

    const probe = await page.$eval('#settingsComponentProbe', (host) => {
      const size = (sel) => [...host.querySelectorAll(sel)].map((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height) };
      });
      const rows = size('.s-row');
      const icons = size('.s-icon:not(.s-icon--empty)');
      const toggles = size('.s-switch');
      const segments = size('.s-segmented__chip');
      const steppers = size('.s-stepper__btn');
      const inputs = size('.s-time, .s-input');
      const back = size('.s-back');
      return {
        rows,
        icons,
        toggles,
        segments,
        steppers,
        inputs,
        back,
        disabledReason: host.querySelector('#probe-disabled .s-row__reason')?.textContent?.trim() || '',
        disabledToggle: host.querySelector('#probe-disabled input')?.disabled ?? null,
        selectedChecks: host.querySelectorAll('.s-select-item.is-selected .s-select-item__check').length,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        overflowBy: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        rowCopyColumns: new Set(rows.map((r) => r.w)).size,
      };
    });
    console.log(`settings components ${width}px/${theme}:`, JSON.stringify(probe));

    ok(probe.rows.every((r) => r.h >= 64), `${width}px: every row is at least 64px`);
    ok(probe.icons.every((r) => r.w === 36 && r.h === 36), `${width}px: icon tiles are 36px`);
    ok(probe.toggles.every((r) => r.w >= 48 && r.h >= 48), `${width}px: toggles have a 48px hit area`);
    ok(probe.segments.every((r) => r.h >= 44), `${width}px: segmented options are 44px`);
    ok(probe.steppers.every((r) => r.w >= 48 && r.h >= 48), `${width}px: stepper buttons are 48px`);
    ok(probe.inputs.every((r) => r.h >= 48), `${width}px: text/time inputs are 48px`);
    ok(probe.back.every((r) => r.w >= 48 && r.h >= 48), `${width}px: the back control is 48px`);
    ok(probe.disabledReason === 'Turn streak alerts on first.', `${width}px: the disabled row states its reason`);
    ok(probe.disabledToggle === true, `${width}px: the disabled control is really disabled`);
    ok(probe.selectedChecks === 1, `${width}px: exactly one select-list check is visible`);
    ok(!probe.overflow, `${width}px: no horizontal overflow (${probe.overflowBy}px)`);

    const probeFit = await inspect(page, '#settingsComponentProbe');
    assertSurface(`${width}px probe`, probeFit);

    const collapse = await page.evaluate(() => {
      const pageEl = document.querySelector('#settingsComponentProbe .s-page');
      const body = pageEl.querySelector('.s-page__body');
      const before = getComputedStyle(pageEl.querySelector('.s-page__title')).fontSize;
      body.style.maxHeight = '220px';
      body.style.overflowY = 'auto';
      body.scrollTop = 40;
      body.dispatchEvent(new Event('scroll'));
      return new Promise((resolve) => setTimeout(() => resolve({
        before,
        after: getComputedStyle(pageEl.querySelector('.s-page__title')).fontSize,
        scrolled: pageEl.classList.contains('is-scrolled'),
      }), 320));
    });
    ok(collapse.scrolled && collapse.before !== collapse.after, `${width}px: the large title collapses on scroll (${collapse.before} → ${collapse.after})`);
    if (errors.length) failures.push(`${width}px: browser errors: ${errors.join(' | ')}`);
    await context.close();
  }

  // ── 2. Every real Settings page and the profile panel ──────────────────────
  for (const width of [320, 390]) {
    for (const scale of [1, 2]) {
      const textLabel = scale === 2 ? '200% text' : 'default text';
      const context = await createBrowserContext(browser, { viewport: { width, height: 844 }, colorScheme: 'dark' });
      await context.addInitScript(([key, value]) => localStorage.setItem(key, value), ['hybrid_engine_v2_state', JSON.stringify(seed)]);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(String(error)));
      await page.goto(base, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.bottom-nav', { timeout: 15000 });
      await page.waitForTimeout(350);
      await page.click('#homeSettingsBtn');
      await page.waitForSelector('#settingsOverlay.active', { timeout: 10000 });
      await page.waitForSelector('#settingsPageHost .s-home');
      await page.waitForTimeout(250);
      if (scale === 2) {
        await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
        await page.waitForTimeout(250);
      }
      const where = `${width}px ${textLabel}`;

      // Settings root (profile card, search, page rows).
      const homeFit = await inspect(page, '#settingsPageHost');
      assertSurface(`${where} settings home`, homeFit);
      const rootHeader = await page.evaluate(() => {
        const back = document.querySelector('#settingsRootHeader .settings-back-btn');
        const title = document.querySelector('#settingsRootHeader .settings-header-title');
        if (!back || !title) return { overlap: true, missing: true };
        const a = back.getBoundingClientRect();
        const b = title.getBoundingClientRect();
        return {
          overlap: a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1,
          titleRight: Math.round(b.right), viewport: innerWidth,
        };
      });
      if (rootHeader.missing) failures.push(`${where}: the root header is missing its back or title`);
      else if (rootHeader.overlap) failures.push(`${where}: the root header back/title overlap`);
      else console.log(`  ok · ${where}: the root header back/title do not overlap`);
      if (!rootHeader.missing && rootHeader.titleRight > rootHeader.viewport) failures.push(`${where}: the root title escapes the viewport`);

      const pageIds = await page.evaluate(async () => {
        const m = await import('/js/settings/registry.js');
        return m.SETTINGS_PAGES.map((entry) => entry.id);
      });
      ok(pageIds.length >= 13, `${where}: the registry lists ${pageIds.length} Settings pages`);

      for (const pageId of pageIds) {
        const row = page.locator(`#settingsPageHost [data-action="open-settings-page"][data-context="${pageId}"]`).first();
        if (!(await row.count())) {
          failures.push(`${where}: ${pageId} has no row on the Settings home`);
          continue;
        }
        await row.click();
        await page.waitForSelector('#settingsPageHost .s-page');
        await page.waitForTimeout(120);
        const pageFit = await inspect(page, '#settingsPageHost', { singleLineSegments: scale === 1 });
        assertSurface(`${where} ${pageId}`, pageFit, { singleLineSegments: scale === 1 });
        const header = await page.evaluate(() => {
          const pageEl = document.querySelector('#settingsPageHost .s-page');
          const headerEl = pageEl?.querySelector('.s-page__header');
          const title = pageEl?.querySelector('.s-page__title');
          if (!headerEl || !title) return { missing: true };
          const h = headerEl.getBoundingClientRect();
          const t = title.getBoundingClientRect();
          return { inside: t.left >= h.left - 1 && t.right <= h.right + 1 && t.top >= h.top - 1 && t.bottom <= h.bottom + 1, title: t.right, header: h.right };
        });
        if (header.missing || !header.inside) failures.push(`${where} ${pageId}: the title leaves the header box`);
        await page.click('#settingsPageHost .s-back');
        await page.waitForSelector('#settingsPageHost .s-home');
        await page.waitForTimeout(80);
      }

      // Profile panel (a separate panel, same shared components).
      await page.locator('#settingsPageHost [data-action="open-settings-profile"]').first().click();
      await page.waitForSelector('#settingsProfilePanel.active');
      await page.waitForTimeout(200);
      const profileFit = await inspect(page, '#settingsProfilePanel', { singleLineSegments: scale === 1 });
      assertSurface(`${where} profile`, profileFit, { singleLineSegments: scale === 1 });
      const profileHeader = await page.evaluate(() => {
        const panel = document.getElementById('settingsProfilePanel');
        const back = panel?.querySelector('.settings-back-btn');
        const title = panel?.querySelector('.settings-header-title');
        if (!back || !title) return { missing: true };
        const a = back.getBoundingClientRect();
        const b = title.getBoundingClientRect();
        return { overlap: a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1 };
      });
      if (profileHeader.missing || profileHeader.overlap) failures.push(`${where} profile: the header back/title overlap`);
      await page.click('#settingsProfilePanel [data-action="back-to-settings"]');
      await page.waitForSelector('#settingsPanel.active');

      if (errors.length) failures.push(`${where}: browser errors: ${errors.join(' | ')}`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure}`));
  process.exit(1);
}
console.log('Settings components browser contract passed.');
