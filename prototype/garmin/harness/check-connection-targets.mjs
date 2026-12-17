#!/usr/bin/env node
// @ts-check
// Distinct connection-target check for the prototype:
//   1. browser-installed PWA (real Chromium page, no native bridge)
//   2. existing OpenHybrid Android app (static production shell boundary)
// It records facts and the documented route assessment; it does not add any
// production SDK, permission, bridge or network service.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserContext, resolveChromium, pinClock } from '../../../scripts/browser-runtime.mjs';
import { buildSyntheticAthleteState } from '../../../scripts/lib/synthetic-athlete.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const OUT = process.argv.includes('--out')
  ? process.argv[process.argv.indexOf('--out') + 1]
  : path.join(HERE, '../evidence/connection-targets.json');

const runtime = await resolveChromium();
if (!runtime) { console.error('Chromium unavailable'); process.exit(2); }
const { chromium, executablePath } = runtime;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const server = createServer(async (req, res) => {
  try {
    const rel = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\//, '') || 'index.html';
    const bytes = await readFile(path.join(ROOT, rel));
    res.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' });
    res.end(bytes);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://127.0.0.1:${server.address().port}/index.html`;

const failures = [];
const ok = (condition, label) => {
  if (condition) console.log(`  ok - ${label}`);
  else { failures.push(label); console.error(`FAIL: ${label}`); }
};

// 1) Browser-installed PWA target: real page in Chromium, no native shell.
const browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
let pwaResult;
try {
  const context = await createBrowserContext(browser, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const seed = buildSyntheticAthleteState({ theme: 'dark' });
  await context.addInitScript(pinClock, Date.parse('2026-11-30T09:00:00+11:00'));
  await context.addInitScript((state) => {
    localStorage.setItem('hybrid_engine_v2_state', JSON.stringify(state));
  }, seed);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window._hybridGetProgram === 'function'
    && !!document.querySelector('#homeTodayCard #homePrimaryCta'), null, { timeout: 10000 });
  const globals = await page.evaluate(() => ({
    HybridGarminBridge: typeof /** @type {any} */ (window).HybridGarminBridge,
    ConnectIQ: typeof /** @type {any} */ (window).ConnectIQ,
    HybridHealthBridge: typeof /** @type {any} */ (window).HybridHealthBridge,
    HybridStateMirrorBridge: typeof /** @type {any} */ (window).HybridStateMirrorBridge,
    hasBluetoothApi: typeof navigator.bluetooth,
    secureContext: window.isSecureContext,
    origin: location.origin,
  }));
  ok(globals.HybridGarminBridge === 'undefined', 'browser PWA has no HybridGarminBridge');
  ok(globals.ConnectIQ === 'undefined', 'browser PWA has no ConnectIQ native SDK global');
  ok(globals.HybridHealthBridge === 'undefined' && globals.HybridStateMirrorBridge === 'undefined',
    'browser has no Android native bridges (distinct origin/runtime)');
  ok(errors.length === 0, `browser PWA loads without page errors (${errors.join(' | ') || 'none'})`);
  pwaResult = {
    target: 'browser-installed-pwa',
    runtime: 'Chromium local static server; no native shell',
    localDataWorks: true,
    directGarminConnectIqRoute: 'none documented',
    observations: globals,
    note: 'Connect IQ Mobile SDK is native Android/iOS only. A browser PWA cannot receive Communications messages or pair through Garmin Connect Mobile. A local file import or a future native companion bridge would be a new production design.',
  };
} finally {
  await browser.close();
  server.close();
}

// 2) Existing OpenHybrid Android app target: inspect the actual production shell.
const manifest = await readFile(path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
const gradle = await readFile(path.join(ROOT, 'android/app/build.gradle.kts'), 'utf8');
const mainActivity = await readFile(path.join(ROOT, 'android/app/src/main/java/com/mjb96/openhybrid/MainActivity.kt'), 'utf8');
const permissions = [...manifest.matchAll(/<uses-permission android:name="([^"]+)"/g)].map((m) => m[1]);
const bridges = [...mainActivity.matchAll(/addJavascriptInterface\([^,]+,\s*"([^"]+)"\)/g)].map((m) => m[1]);
ok(!/connectiq|garmin/i.test(gradle), 'production Android Gradle has no Garmin/Connect IQ dependency today');
ok(!/addJavascriptInterface\([^,]+,\s*"[^"]*Garmin/i.test(mainActivity), 'production Android shell registers no Garmin bridge today');
ok(!/uses-permission[^>]*(BLUETOOTH|GARMIN)/i.test(manifest), 'production Android manifest declares no Garmin/BLE permission today');
ok(bridges.includes('HybridStateMirrorBridge') && !bridges.some((name) => /garmin/i.test(name)),
  `existing trusted-origin bridges are distinct (${bridges.join(', ')})`);
const androidResult = {
  target: 'openhybrid-android-app',
  runtime: 'Android WebView shell (same staged assets, https://appassets.androidplatform.net)',
  directGarminConnectIqRouteToday: 'none',
  existingBridges: bridges,
  declaredPermissions: permissions,
  documentedCompanionRoute: {
    dependency: 'com.garmin.connectiq:ciq-companion-app-sdk:2.4.0 (Maven Central)',
    officialSample: 'https://github.com/garmin/connectiq-android-sdk',
    requiredAtRuntime: [
      'Garmin Connect Mobile installed and running on the Android phone',
      'Forerunner 255 paired in Garmin Connect Mobile',
      'Connect IQ app id targeting this watch app',
    ],
    productionChangesNeededForReview: [
      'Add proprietary Garmin Connect IQ companion SDK dependency (Maven Central 2.4.0)',
      'Initialize ConnectIQ in WIRELESS mode and register device/app listeners',
      'Add a narrow trusted-origin JS↔native bridge (HybridGarminBridge or similar) to exchange versioned plan/progress/done/ack dictionaries',
      'Handle Garmin Connect Mobile absent/stopped/revoked-link states and explicit user opt-in',
      'Review AGPL distribution alongside Garmin proprietary SDK; confirm no extra BLE permissions are needed beyond the SDK/GCM model',
      'Add device test on a physical Android phone + physical Forerunner 255; no browser PWA route',
    ],
    status: 'design only — not added to production',
  },
  note: 'The OpenHybrid Android app is the only plausible native host for the documented Connect IQ Android companion SDK. The browser PWA remains a separate local-only target until a production bridge decision is approved.',
};
ok(/appassets\.androidplatform\.net/.test(manifest + gradle + mainActivity), 'Android shell is on its trusted bundled origin');

const result = {
  protocolVersion: 1,
  generatedAt: new Date().toISOString(),
  routes: [
    pwaResult,
    androidResult,
    {
      target: 'simulator-tethered-mock-phone',
      status: 'worked locally (evidence/tethered)',
      route: 'Connect IQ simulator menu adb Connection > Start -> 127.0.0.1:7381 -> local mock phone using wire codec',
      proof: [
        'phone->watch plan dictionary received via Communications.registerForPhoneAppMessages',
        'watch->phone progress and done dictionaries sent via Communications.transmit on SDK 9.3.1',
        'phone ack received; watch logged acked=yes',
        'received done imported into OpenHybrid History with one row (2 sets, 803 kg) and duplicate retry returned same ack',
      ],
      limits: 'Desktop mock phone, not Garmin Connect Mobile or the official Android companion SDK; no physical watch/phone.',
    },
    {
      target: 'physical-watch-garmin-connect-mobile',
      status: 'pending hardware',
      route: 'Sideload .prg to GARMIN/APPS via USB; for full sync native Android companion SDK + GCM paired to the watch',
      limits: 'No physical watch/phone action performed; real HR sensor, button feel, pairing and Garmin Connect Mobile behaviour remain hardware gates.',
    },
  ],
  checks: { failures },
};
await writeFile(OUT, JSON.stringify(result, null, 2));
if (failures.length) {
  console.error(`FAILED: ${failures.length}`);
  process.exit(1);
}
console.log(`Wrote ${OUT}`);
