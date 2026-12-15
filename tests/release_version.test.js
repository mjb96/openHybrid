// =============================================================================
// PRODUCTION RELEASE VERSIONING
//
// The owner tags a production milestone `v<package.json version>` on main,
// using strict pre-1.0/stable semver or an `-rc.N` release candidate. versionName
// is the semantic tag; versionCode remains the commit count and must strictly
// exceed the last signed build and every previous GitHub Release. Tags move
// forward on main, so an older branch cannot be released as a newer version.
// =============================================================================
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  LAST_SHIPPED_VERSION_CODE, RELEASE_APPLICATION_ID, RELEASE_CERTIFICATE_SHA256,
  compareVersions, parsePublicVersion, parseReleaseTag, validateBuildOnlyVersion, validateRelease,
} from '../scripts/lib/release-version.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('pre-1.0, stable and rc milestone tags parse to a semantic versionName', () => {
  assert.deepEqual(parseReleaseTag('v0.9.0'),
    { tag: 'v0.9.0', versionName: '0.9.0', major: 0, minor: 9, patch: 0, prerelease: null });
  assert.deepEqual(parseReleaseTag('v1.0.0-rc.1'),
    { tag: 'v1.0.0-rc.1', versionName: '1.0.0-rc.1', major: 1, minor: 0, patch: 0, prerelease: 'rc.1' });
  assert.deepEqual(parseReleaseTag('v12.34.567'),
    { tag: 'v12.34.567', versionName: '12.34.567', major: 12, minor: 34, patch: 567, prerelease: null });
  assert.equal(parsePublicVersion('0.9.0-rc.1').versionName, '0.9.0-rc.1');
});

test('non-semver, malformed or unsupported tags are refused', () => {
  for (const tag of [
    '0.9.0', 'v0.9', 'v0.9.0.1', 'v00.9.0', 'v0.09.0', 'v0.9.00',
    'v0.9.0-rc', 'v0.9.0-rc.0', 'v0.9.0-rc.01', 'v0.9.0-rc1', 'v0.9.0-beta.1',
    'v0.9.0+build', 'v0.9.x', 'v', 'V0.9.0', ' v0.9.0', '',
  ]) {
    assert.equal(parseReleaseTag(tag), null, tag);
  }
});

test('versions compare by core, then rc order, with stable above its candidates', () => {
  assert.ok(compareVersions(parseReleaseTag('v0.9.0'), parseReleaseTag('v0.8.9')) > 0);
  assert.ok(compareVersions(parseReleaseTag('v0.10.0'), parseReleaseTag('v0.9.99')) > 0);
  assert.ok(compareVersions(parseReleaseTag('v1.0.0'), parseReleaseTag('v0.99.99')) > 0);
  assert.equal(compareVersions(parseReleaseTag('v0.9.0'), parseReleaseTag('v0.9.0')), 0);
  assert.ok(compareVersions(parseReleaseTag('v0.9.0-rc.1'), parseReleaseTag('v0.9.0-rc.2')) < 0);
  assert.ok(compareVersions(parseReleaseTag('v0.9.0-rc.2'), parseReleaseTag('v0.9.0')) < 0);
  assert.ok(compareVersions(parseReleaseTag('v0.9.0'), parseReleaseTag('v0.9.1')) < 0);
  assert.ok(compareVersions(parseReleaseTag('v1.0.0-rc.1'), parseReleaseTag('v1.0.0')) < 0);
});

test('the last shipped floor matches the distribution ledger in docs/RELEASES.md', () => {
  const ledger = readFileSync(path.join(ROOT, 'docs/RELEASES.md'), 'utf8');
  const highest = Number(/Highest distributed versionCode:\s*\*\*(\d+)\*\*/.exec(ledger)?.[1]);
  assert.equal(Number.isInteger(highest), true, 'the ledger must state its highest distributed versionCode');
  assert.equal(LAST_SHIPPED_VERSION_CODE, highest,
    'release-version floor must not reset or lag behind the distributed-build ledger');
});

test('the first pre-1.0 milestone must exceed the last automatic signed build', () => {
  const below = validateRelease({ tag: 'v0.9.0', versionCode: LAST_SHIPPED_VERSION_CODE, floor: LAST_SHIPPED_VERSION_CODE });
  assert.match(below.errors.join('\n'), new RegExp(`must exceed the last shipped build ${LAST_SHIPPED_VERSION_CODE}`));

  const above = validateRelease({ tag: 'v0.9.0', versionCode: LAST_SHIPPED_VERSION_CODE + 1, floor: LAST_SHIPPED_VERSION_CODE });
  assert.deepEqual(above.errors, []);
  assert.equal(above.versionName, '0.9.0');
  assert.equal(above.versionCode, LAST_SHIPPED_VERSION_CODE + 1);
  assert.equal(above.prerelease, true, 'pre-1.0.0 milestones are GitHub pre-releases');
});

test('a production tag must equal the public semantic version source', () => {
  const matching = validateRelease({
    tag: 'v0.9.0', versionCode: LAST_SHIPPED_VERSION_CODE + 1, publicVersion: '0.9.0',
  });
  assert.deepEqual(matching.errors, []);
  assert.equal(matching.versionName, '0.9.0');
  assert.equal(matching.prerelease, true, '0.x milestones remain GitHub pre-releases');

  const matchingRc = validateRelease({
    tag: 'v1.0.0-rc.1', versionCode: LAST_SHIPPED_VERSION_CODE + 1, publicVersion: '1.0.0-rc.1',
  });
  assert.deepEqual(matchingRc.errors, []);
  assert.equal(matchingRc.versionName, '1.0.0-rc.1');
  assert.equal(matchingRc.prerelease, true, 'release candidates are GitHub pre-releases');

  const stable = validateRelease({
    tag: 'v1.0.0', versionCode: LAST_SHIPPED_VERSION_CODE + 1, publicVersion: '1.0.0',
  });
  assert.deepEqual(stable.errors, []);
  assert.equal(stable.prerelease, false, 'v1.0.0 is the first stable full GitHub release');

  const mismatch = validateRelease({
    tag: 'v0.10.0', versionCode: LAST_SHIPPED_VERSION_CODE + 1, publicVersion: '0.9.0',
  });
  assert.match(mismatch.errors.join('\n'), /must equal the public application version v0\.9\.0/);
  const rcMismatch = validateRelease({
    tag: 'v0.9.0-rc.1', versionCode: LAST_SHIPPED_VERSION_CODE + 1, publicVersion: '0.9.0',
  });
  assert.match(rcMismatch.errors.join('\n'), /must equal the public application version v0\.9\.0/);
  const badSource = validateRelease({
    tag: 'v0.9.0', versionCode: LAST_SHIPPED_VERSION_CODE + 1, publicVersion: 'v0.9.0',
  });
  assert.match(badSource.errors.join('\n'), /strict MAJOR\.MINOR\.PATCH/);
});

test('a milestone must be newer than the previous release in both senses', () => {
  const previous = { tag: 'v0.8.0', versionCode: 1600 };
  assert.deepEqual(validateRelease({ tag: 'v0.9.0', versionCode: 1601, previous }),
    { errors: [], versionName: '0.9.0', versionCode: 1601, prerelease: true });

  const rcFlow = [
    ['v0.9.0-rc.1', { tag: 'v0.8.0', versionCode: 1600 }],
    ['v0.9.0-rc.2', { tag: 'v0.9.0-rc.1', versionCode: 1601 }],
    ['v0.9.0', { tag: 'v0.9.0-rc.2', versionCode: 1602 }],
    ['v1.0.0-rc.1', { tag: 'v0.9.0', versionCode: 1603 }],
    ['v1.0.0', { tag: 'v1.0.0-rc.1', versionCode: 1604 }],
  ];
  let count = 1601;
  for (const [tag, prev] of rcFlow) {
    const result = validateRelease({ tag, versionCode: count, previous: prev });
    assert.deepEqual(result.errors, [], `${tag} after ${prev.tag}`);
    count += 1;
  }

  const stable = validateRelease({ tag: 'v1.0.0', versionCode: 2000, previous: { tag: 'v0.9.0', versionCode: 1900 } });
  assert.deepEqual(stable.errors, []);
  assert.equal(stable.prerelease, false, 'v1.0.0 and later are full releases');

  const olderTag = validateRelease({ tag: 'v0.7.9', versionCode: 1601, previous });
  assert.match(olderTag.errors.join('\n'), /must be a later semantic version than v0\.8\.0/);

  const sameTag = validateRelease({ tag: 'v0.8.0', versionCode: 1601, previous });
  assert.match(sameTag.errors.join('\n'), /must be a later semantic version/);

  const rcAfterStable = validateRelease({ tag: 'v1.0.0-rc.1', versionCode: 1700, previous: { tag: 'v1.0.0', versionCode: 1699 } });
  assert.match(rcAfterStable.errors.join('\n'), /must be a later semantic version/);

  const nonIncreasing = validateRelease({ tag: 'v0.9.0', versionCode: 1600, previous });
  assert.match(nonIncreasing.errors.join('\n'), /must exceed the previous release 1600/);
});

test('an invalid previous release tag or count fails closed', () => {
  const badTag = validateRelease({ tag: 'v0.9.0', versionCode: 1700, previous: { tag: 'release-0.8', versionCode: 1600 } });
  assert.match(badTag.errors.join('\n'), /previous release tag release-0\.8 is not a vMAJOR\.MINOR\.PATCH/);

  const badCount = validateRelease({ tag: 'v0.9.0', versionCode: 1700, previous: { tag: 'v0.8.0', versionCode: 0 } });
  assert.match(badCount.errors.join('\n'), /has no valid versionCode/);
});

test('build-only main uses a non-release versionName and still enforces the floor', () => {
  const atFloor = validateBuildOnlyVersion({ versionCode: LAST_SHIPPED_VERSION_CODE, floor: LAST_SHIPPED_VERSION_CODE });
  assert.match(atFloor.errors.join('\n'), /must exceed the last shipped build/);

  const above = validateBuildOnlyVersion({ versionCode: LAST_SHIPPED_VERSION_CODE + 1, floor: LAST_SHIPPED_VERSION_CODE });
  assert.deepEqual(above.errors, []);
  assert.equal(above.versionName, `0.0.0-main.${LAST_SHIPPED_VERSION_CODE + 1}`);
  assert.equal(above.prerelease, false, 'a build-only main artifact is not a GitHub release');

  const previous = { tag: 'v0.9.0', versionCode: 1600 };
  assert.match(validateBuildOnlyVersion({ versionCode: 1600, previous }).errors.join('\n'), /must exceed the previous release 1600/);
  assert.deepEqual(validateBuildOnlyVersion({ versionCode: 1601, previous }).errors, []);
});

test('the fixed release identity matches the Android project', () => {
  const gradle = readFileSync(path.join(ROOT, 'android/app/build.gradle.kts'), 'utf8');
  assert.match(gradle, new RegExp(`applicationId = "${RELEASE_APPLICATION_ID}"`));
  assert.match(RELEASE_CERTIFICATE_SHA256, /^[0-9a-f]{64}$/);
});

test('the CLI refuses an invalid tag before resolving any previous release', () => {
  const invalid = spawnSync(process.execPath, ['scripts/release-version.mjs', '0.9.0'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /must match vMAJOR\.MINOR\.PATCH or vMAJOR\.MINOR\.PATCH-rc\.N/);
});

test('the CLI refuses a tag that differs from package.json before any API call', () => {
  const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const next = parsePublicVersion(pkg.version);
  const other = `v${next.major}.${next.minor + 1}.${next.patch}`;
  const mismatch = spawnSync(process.execPath, ['scripts/release-version.mjs', other], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(mismatch.status, 1);
  assert.match(mismatch.stderr, new RegExp(`must equal the public application version v${pkg.version.replace(/\./g, '\\.')}`));
});
