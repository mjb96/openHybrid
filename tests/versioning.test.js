// =============================================================================
// SEMANTIC VERSIONING — single source, mirrors, UI display and policy guards
// =============================================================================
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION } from '../js/constants.js';
import { renderSettingsPage } from '../js/settings/render.js';
import {
  parsePublicVersion, validateVersionSources,
} from '../scripts/lib/release-version.mjs';
import { readVersionSources } from '../scripts/version.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

test('public versions parse strict MAJOR.MINOR.PATCH and reject prefixes/suffixes', () => {
  assert.deepEqual(parsePublicVersion('1.1.0'),
    { version: '1.1.0', versionName: '1.1.0', major: 1, minor: 1, patch: 0 });
  assert.equal(parsePublicVersion('10.20.30').major, 10);
  for (const invalid of ['v1.1.0', '1.1', '1.1.0.0', '01.1.0', '1.01.0', '1.1.00', '1.1.0-rc.1', '1.1.0+build', '', null, 110]) {
    assert.equal(parsePublicVersion(invalid), null, JSON.stringify(invalid));
  }
});

test('the repository version sources are synced and the current baseline is semver', () => {
  const sources = readVersionSources();
  const result = validateVersionSources(sources);
  assert.deepEqual(result.errors, []);
  assert.equal(result.version, sources.packageVersion);
  assert.equal(sources.appVersion, sources.packageVersion);
  assert.equal(sources.lockVersion, sources.packageVersion);
  assert.equal(sources.lockRootVersion, sources.packageVersion);
  assert.equal(sources.androidUsesPackageJson, true);
  assert.equal(APP_VERSION, sources.packageVersion, 'runtime APP_VERSION is the checked package version');
  const baseline = parsePublicVersion(sources.packageVersion);
  assert.ok(baseline && (baseline.major > 1 || (baseline.major === 1 && baseline.minor >= 1)),
    `next production baseline must be at least 1.1.0, got ${sources.packageVersion}`);
});

test('a drifted APP_VERSION, lockfile or Android default fails the source check', () => {
  const base = {
    packageVersion: '1.1.0', appVersion: '1.1.0', lockVersion: '1.1.0',
    lockRootVersion: '1.1.0', androidUsesPackageJson: true,
  };
  assert.deepEqual(validateVersionSources(base).errors, []);
  assert.match(validateVersionSources({ ...base, packageVersion: 'v1.1.0' }).errors.join('\n'), /strict MAJOR\.MINOR\.PATCH/);
  assert.match(validateVersionSources({ ...base, appVersion: '1.0.0' }).errors.join('\n'), /js\/constants\.js APP_VERSION/);
  assert.match(validateVersionSources({ ...base, lockVersion: '1.0.0' }).errors.join('\n'), /package-lock\.json version/);
  assert.match(validateVersionSources({ ...base, lockRootVersion: '1.0.0' }).errors.join('\n'), /packages\[""\]\.version/);
  assert.match(validateVersionSources({ ...base, androidUsesPackageJson: false }).errors.join('\n'), /android\/app\/build\.gradle\.kts/);
});

test('the Android Gradle default reads package.json while release builds use the guard VERSION_NAME', () => {
  const gradle = read('android/app/build.gradle.kts');
  assert.match(gradle, /rootProject\.file\("\.\.\/package\.json"\)\s*\.readText\(\)/);
  assert.match(gradle, /versionName\s*=\s*System\.getenv\("VERSION_NAME"\)\s*\?:\s*packageVersion/);
  assert.doesNotMatch(gradle, /versionName\s*=\s*System\.getenv\("VERSION_NAME"\)\s*\?:\s*"1\.0\.0"/);
});

test('the version check CLI passes on the repository', () => {
  const result = spawnSync(process.execPath, ['scripts/version.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /version check passed: openHybrid \d+\.\d+\.\d+/);
});

test('App & support shows the installed running version prominently and About repeats it', () => {
  const state = { settings: {}, healthConnect: {}, prGoals: {} };
  const store = { summary: () => '' };
  const support = { innerHTML: '', querySelector: () => null };
  renderSettingsPage(support, 'app-support', state, store);
  assert.match(support.innerHTML, /class="s-data-panel s-version-panel"/);
  assert.match(support.innerHTML, /id="settingsInstalledVersionTitle"[^>]*>openHybrid v[0-9]+\.[0-9]+\.[0-9]+</);
  assert.match(support.innerHTML, new RegExp(`openHybrid v${APP_VERSION.replace(/\./g, '\\.')}`));
  assert.match(support.innerHTML, /This is the version running on this device/);
  assert.match(support.innerHTML, /data-context="about"/);

  const about = { innerHTML: '', querySelector: () => null };
  renderSettingsPage(about, 'about', state, store);
  assert.match(about.innerHTML, /Installed version/);
  assert.match(about.innerHTML, new RegExp(`openHybrid v${APP_VERSION.replace(/\./g, '\\.')}`));
  assert.match(about.innerHTML, /The version running on this device/);
});
