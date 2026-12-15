// @ts-check
// =============================================================================
// SEMANTIC VERSIONING + MILESTONE RELEASE VALIDATION
// (scripts/lib/release-version.mjs)
//
// Public versions use strict MAJOR.MINOR.PATCH (package.json is authoritative;
// `scripts/version.mjs --check` keeps the JS/Android/lockfile mirrors synced).
// A production release is an annotated tag `vMAJOR.MINOR.PATCH` on `main`
// whose version equals the public version source. The Android versionCode stays
// the repository commit count (strictly increasing, never reset) and must
// exceed the last distributed signed build and every previous GitHub Release.
// Internal build/cache identifiers (build-only `0.0.0-main.<versionCode>`,
// `sw.js` cache revision) are deliberately separate from the public version.
//
// Pure functions only; the CLI and workflow supply the commit counts and the
// previous release tag. Errors are returned, never thrown, so the workflow can
// fail closed with a readable message.
// =============================================================================

/** Highest distributed signed build in docs/RELEASES.md (1554, 8 December 2026). Never reset or decrease. */
export const LAST_SHIPPED_VERSION_CODE = 1554;

/** The existing Play/upload identity. Never change these for a milestone. */
export const RELEASE_APPLICATION_ID = 'com.mjb96.openhybrid';
export const RELEASE_CERTIFICATE_SHA256 = '170ad09e2aa5f5c62416239b0e7279ccf4daecf77102c57177b5a0a3fb8a7af0';

const TAG_PATTERN = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const PUBLIC_VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/**
 * Parse a bare public semantic version (`1.1.0`, no leading `v`, strict
 * MAJOR.MINOR.PATCH, no pre-release/build suffixes).
 * @param {unknown} value
 * @returns {{version:string, versionName:string, major:number, minor:number, patch:number}|null}
 */
export function parsePublicVersion(value) {
  const text = typeof value === 'string' ? value : '';
  const match = PUBLIC_VERSION_PATTERN.exec(text);
  if (!match) return null;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  if (![major, minor, patch].every(Number.isSafeInteger)) return null;
  return { version: text, versionName: text, major, minor, patch };
}

/**
 * Verify the public version and every derived mirror stay in lockstep.
 * package.json is the single authoritative source; the others are derived and
 * checked in `npm run verify` (and again in the release guard).
 * @param {{packageVersion:unknown, appVersion:unknown, lockVersion:unknown,
 *   lockRootVersion?:unknown, androidUsesPackageJson?:boolean}} sources
 * @returns {{errors:string[], version:string|null, parsed:{major:number,minor:number,patch:number}|null}}
 */
export function validateVersionSources({
  packageVersion, appVersion, lockVersion, lockRootVersion = lockVersion,
  androidUsesPackageJson = true,
}) {
  const errors = [];
  const parsed = parsePublicVersion(packageVersion);
  if (!parsed) {
    errors.push(`package.json version ${JSON.stringify(packageVersion)} must be strict MAJOR.MINOR.PATCH (no leading v or suffix)`);
  }
  if (appVersion !== packageVersion) {
    errors.push(`js/constants.js APP_VERSION ${JSON.stringify(appVersion)} must match package.json ${JSON.stringify(packageVersion)}`);
  }
  if (lockVersion !== packageVersion) {
    errors.push(`package-lock.json version ${JSON.stringify(lockVersion)} must match package.json ${JSON.stringify(packageVersion)}`);
  }
  if (lockRootVersion !== packageVersion) {
    errors.push(`package-lock.json packages[""].version ${JSON.stringify(lockRootVersion)} must match package.json ${JSON.stringify(packageVersion)}`);
  }
  if (!androidUsesPackageJson) {
    errors.push('android/app/build.gradle.kts default versionName must read package.json (VERSION_NAME still overrides in release builds)');
  }
  return { errors, version: parsed?.version ?? null, parsed: parsed ? { major: parsed.major, minor: parsed.minor, patch: parsed.patch } : null };
}

/**
 * @param {unknown} tag
 * @returns {{tag:string, versionName:string, major:number, minor:number, patch:number}|null}
 */
export function parseReleaseTag(tag) {
  const value = typeof tag === 'string' ? tag : '';
  const match = TAG_PATTERN.exec(value);
  if (!match) return null;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  if (![major, minor, patch].every(Number.isSafeInteger)) return null;
  return { tag: value, versionName: `${major}.${minor}.${patch}`, major, minor, patch };
}

/**
 * @param {{major:number, minor:number, patch:number}} a
 * @param {{major:number, minor:number, patch:number}} b
 * @returns {number} negative when a < b, zero when equal, positive when a > b
 */
export function compareVersions(a, b) {
  return (a.major - b.major) || (a.minor - b.minor) || (a.patch - b.patch);
}

/**
 * @typedef {Object} PreviousRelease
 * @property {string} tag
 * @property {number} versionCode
 */

/**
 * Validate one milestone against the public version source, the last shipped
 * build and the previous GitHub Release. The caller must already have proven
 * the tag is on main.
 *
 * @param {{tag:string, versionCode:number, previous?:PreviousRelease|null,
 *   floor?:number, publicVersion?:string|null}} input
 * @returns {{errors:string[], versionName:string|null, versionCode:number, prerelease:boolean}}
 */
export function validateRelease({ tag, versionCode, previous = null, floor = LAST_SHIPPED_VERSION_CODE, publicVersion = null }) {
  const errors = [];
  const parsed = parseReleaseTag(tag);
  if (!parsed) {
    errors.push(`tag ${String(tag)} must match vMAJOR.MINOR.PATCH with no leading zeros`);
  }
  if (publicVersion != null) {
    const publicParsed = parsePublicVersion(publicVersion);
    if (!publicParsed) {
      errors.push(`public version ${JSON.stringify(publicVersion)} must be strict MAJOR.MINOR.PATCH`);
    } else if (parsed && parsed.versionName !== publicParsed.versionName) {
      errors.push(`tag ${tag} must equal the public application version v${publicParsed.versionName} from package.json`);
    }
  }
  if (!Number.isInteger(versionCode) || versionCode < 1) {
    errors.push('versionCode must be a positive integer commit count');
  } else if (versionCode <= floor) {
    errors.push(`versionCode ${versionCode} must exceed the last shipped build ${floor}`);
  }

  if (previous) {
    const previousParsed = parseReleaseTag(previous.tag);
    if (!previousParsed) {
      errors.push(`previous release tag ${String(previous.tag)} is not a vMAJOR.MINOR.PATCH tag`);
    } else if (parsed && compareVersions(parsed, previousParsed) <= 0) {
      errors.push(`tag ${tag} must be a later semantic version than ${previous.tag}`);
    }
    if (!Number.isInteger(previous.versionCode) || previous.versionCode < 1) {
      errors.push(`previous release ${String(previous.tag)} has no valid versionCode`);
    } else if (Number.isInteger(versionCode) && versionCode <= previous.versionCode) {
      errors.push(`versionCode ${versionCode} must exceed the previous release ${previous.versionCode}`);
    }
  }

  return {
    errors,
    versionName: parsed ? parsed.versionName : null,
    versionCode,
    // Pre-1.0.0 milestones are GitHub pre-releases and must not be marked
    // "latest" (Android/Play and the website still treat them as milestones).
    prerelease: parsed ? parsed.major === 0 : false,
  };
}


/**
 * Validate a signed build-only run on the approved main commit. There is no
 * milestone tag and no publication: the versionCode must still strictly exceed
 * the last signed build and the latest GitHub Release so newly distributed
 * build-only artifacts cannot collide with a milestone.
 *
 * @param {{versionCode:number, previous?:PreviousRelease|null, floor?:number}} input
 * @returns {{errors:string[], versionName:string|null, versionCode:number, prerelease:boolean}}
 */
export function validateBuildOnlyVersion({ versionCode, previous = null, floor = LAST_SHIPPED_VERSION_CODE }) {
  const errors = [];
  if (!Number.isInteger(versionCode) || versionCode < 1) {
    errors.push('versionCode must be a positive integer commit count');
  } else if (versionCode <= floor) {
    errors.push(`versionCode ${versionCode} must exceed the last shipped build ${floor}`);
  }
  if (previous) {
    if (!Number.isInteger(previous.versionCode) || previous.versionCode < 1) {
      errors.push(`previous release ${String(previous.tag)} has no valid versionCode`);
    } else if (Number.isInteger(versionCode) && versionCode <= previous.versionCode) {
      errors.push(`versionCode ${versionCode} must exceed the previous release ${previous.versionCode}`);
    }
  }
  return {
    errors,
    versionName: Number.isInteger(versionCode) && versionCode > 0 ? `0.0.0-main.${versionCode}` : null,
    versionCode,
    prerelease: false,
  };
}
