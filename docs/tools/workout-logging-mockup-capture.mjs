// =============================================================================
// WORKOUT LOGGING / CALCULATION ACCURACY — PROPOSED VISUAL MOCKUPS
//
// Renders the static design mockup HTML into PNGs for review. These images are
// proposals, not shipped app captures. No real athlete data is used.
//
//   node docs/tools/workout-logging-mockup-capture.mjs
// =============================================================================
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolveChromium } from '../../scripts/browser-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SOURCE = path.join(ROOT, 'docs/mockups/workout-logging-calculation/index.html');
const OUT = path.join(ROOT, 'docs/screenshots/workout-logging-calculation/mockups');
await mkdir(OUT, { recursive: true });

const runtime = await resolveChromium();
if (!runtime) {
  console.error('workout logging mockup capture: no Chromium available');
  process.exit(1);
}
const { chromium, executablePath } = runtime;
const browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
try {
  const context = await browser.newContext({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.goto(pathToFileURL(SOURCE).href, { waitUntil: 'load' });
  const screens = await page.locator('.screen').evaluateAll((nodes) => nodes.map((node) => node.id));
  for (const id of screens) {
    const node = page.locator(`#${id}`);
    await node.screenshot({ path: path.join(OUT, `${id}.png`) });
    console.log(`captured ${id}`);
  }
  await context.close();
} finally {
  await browser.close();
}
console.log(`Captured proposal mockups in ${path.relative(ROOT, OUT)}`);
