// @ts-check
// Contract checks for the Forerunner 255 button model and refinement pass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFile(path.join(ROOT, rel), 'utf8');

test('button model documents research, all five buttons and the state matrix', async () => {
  const doc = await read('docs/garmin/BUTTON_MODEL.md');
  for (const label of ['LIGHT', 'UP', 'DOWN', 'START', 'BACK / LAP', 'HOLD UP', 'SELECT']) {
    assert.ok(doc.includes(label), `button model must name ${label}`);
  }
  for (const state of ['Welcome', 'Home plan list', 'Ready / plan overview', 'Active (set pending)',
    'Rest countdown', 'Paused', 'Review', 'Finished — pending sync', 'Edit weight',
    'RIR picker', 'Logged sets list', 'Discard confirmation']) {
    assert.ok(doc.includes(state), `button model must cover ${state}`);
  }
  assert.match(doc, /developer\.garmin\.com\/connect-iq\/api-docs\/Toybox\/WatchUi\/BehaviorDelegate/);
  assert.match(doc, /Forerunner 255 Series Owner.s Manual/);
  assert.match(doc, /Evidence|Verification against the matrix/);
});

test('delegate handles UP/DOWN at press/release, debounces menu and never intercepts LIGHT', async () => {
  const app = await read('garmin/connectiq/source/App.mc');
  assert.match(app, /function onKeyPressed\(/);
  assert.match(app, /function onKeyReleased\(/);
  assert.match(app, /key == WatchUi\.KEY_UP/);
  assert.match(app, /key == WatchUi\.KEY_DOWN/);
  assert.match(app, /function onMenu\(\)/);
  assert.match(app, /repeatUpMode\(\)/);
  assert.match(app, /function invokeMenu\(\)/);
  assert.match(app, /now - _lastMenuCallMs < 450/);
  assert.match(app, /function menuOnHold\(\)/);
  assert.match(app, /_holdLongHandled = true/);
  assert.match(app, /factor = 4/);
  // LIGHT and any non-UP/DOWN key must fall through to the platform.
  assert.match(app, /return false;\s*\}\s*\n\s*function onKeyReleased/);
  assert.doesNotMatch(app, /KEY_LIGHT/);
});

test('controller implements repeat policy, ready paging, last-set correction focus and safe BACK', async () => {
  const controller = await read('garmin/connectiq/source/Controller.mc');
  assert.match(controller, /function repeatUpMode\(\)/);
  assert.match(controller, /function repeatDownMode\(\)/);
  assert.match(controller, /function repeatAccelerates\(\)/);
  assert.match(controller, /function readyPageCount\(\)/);
  assert.match(controller, /"readyPage" => 0/);
  assert.match(controller, /_ui\["loggedScroll"\] = focus >= 5 \? focus - 4 : 0/);
  assert.match(controller, /_ui\["overviewScroll"\] = active\["cursorEx"\] >= 4 \? active\["cursorEx"\] - 3 : 0/);
  assert.match(controller, /if \(same\(_state\["phase"\], "review"\)\) \{ resumeLogging\(\); \}/);
  assert.match(controller, /putUiNoteTone\("Last set undone", "ok"\)/);
  assert.match(controller, /putUiNoteTone\("Set skipped", "info"\)/);
  // Failure toggling must target the last logged set, never a pending current set.
  const toggle = controller.slice(controller.indexOf('function toggleFailure()'), controller.indexOf('// ---- exercise picker'));
  assert.match(toggle, /findLastLoggedSet\(\)/);
  assert.ok(toggle.indexOf('findLastLoggedSet()') < toggle.indexOf('cur["done"] == true'));
});

test('view uses chord-safe rounded selection, aligned pairs, tone-aware notices and edit-target label', async () => {
  const view = await read('garmin/connectiq/source/View.mc');
  assert.match(view, /function selectionWidth\(/);
  assert.match(view, /fillRoundedRectangle/);
  assert.match(view, /function drawPair\(/);
  assert.match(view, /function drawNotice\(/);
  assert.match(view, /function noteColor\(/);
  assert.match(view, /function chordSafeWidth\(/);
  assert.match(view, /activeLog\[editExIdx\]\["n"\]/);
  assert.match(view, /drawRestRing/);
  assert.match(view, /COL_WARN : COL_ACCENT/);
  assert.doesNotMatch(view, /drawArc\(130, 130, 112, Graphics\.ARC_CLOCKWISE, 90, 90 - sweep\);\s*\n\s*\}\s*\n\s*dc\.setPenWidth\(1\);\s*\n\s*\}\s*\n\s*function drawResting/);
});

test('simulator-only button fixture is isolated from the production entry point', async () => {
  const manifest = await read('garmin/connectiq/manifest-button-demo.xml');
  const jungle = await read('garmin/connectiq/monkey.button-demo.jungle');
  const prod = await read('garmin/connectiq/manifest.xml');
  const demo = await read('garmin/connectiq/source/Demo.mc');
  assert.match(manifest, /entry="ButtonDemoApp"/);
  assert.match(manifest, /<iq:product id="fr255m"\/>/);
  assert.match(jungle, /manifest-button-demo\.xml/);
  assert.match(prod, /entry="OpenHybridApp"/);
  assert.doesNotMatch(prod, /ButtonDemoApp/);
  assert.match(demo, /class ButtonDemoApp extends OHBaseApp/);
  assert.match(demo, /new WatchUi\.KeyEvent\(key, WatchUi\.PRESS_TYPE_DOWN\)/);
  assert.match(demo, /OH\|button-journey-complete/);
});
