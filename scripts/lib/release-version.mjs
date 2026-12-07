// @ts-check
// =============================================================================
// MILESTONE RELEASE VERSIONING (scripts/lib/release-version.mjs)
//
// A milestone is an annotated tag `vMAJOR.MINOR.PATCH` on `main`. The
// versionName is the semantic tag without the leading `v`; the Android
// versionCode stays the repository commit count, which is strictly increasing
// for tags that move forward along main. The last automatically shipped build
// before milestone releases was versionCode 1546 (1.0.1546), so the first
// milestone must be greater and every later release must exceed the previous
// GitHub Release.
//
// Pure functions only; the CLI and workflow supply the commit counts and the
// previous release tag. Errors are returned, never thrown, so the workflow can
// fail closed with a readable message.
// =============================================================================

/** Last automatically signed build before milestone releases (7 December 2026; release 1.0.1547 after #487). */
export const LAST_SHIPPED_VERSION_CODE = 1547;

/** The existing Play/upload identity. Never change these for a milestone. */
export const RELEASE_APPLICATION_ID = 'com.mjb96.openhybrid';
export const RELEASE_CERTIFICATE_SHA256 = '170ad09e2aa5f5c62416239b0e7279ccf4daecf77102c57177b5a0a3fb8a7af0';

const TAG_PATTERN = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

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
 * Validate one milestone against the last shipped build and the previous
 * GitHub Release. The caller must already have proven the tag is on main.
 *
 * @param {{tag:string, versionCode:number, previous?:PreviousRelease|null,
 *   floor?:number}} input
 * @returns {{errors:string[], versionName:string|null, versionCode:number, prerelease:boolean}}
 */
export function validateRelease({ tag, versionCode, previous = null, floor = LAST_SHIPPED_VERSION_CODE }) {
  const errors = [];
  const parsed = parseReleaseTag(tag);
  if (!parsed) {
    errors.push(`tag ${String(tag)} must match vMAJOR.MINOR.PATCH with no leading zeros`);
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
