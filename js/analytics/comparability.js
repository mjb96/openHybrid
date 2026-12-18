// @ts-check
// =============================================================================
// COMPARABILITY — shared equipment-setup buckets for analytics and records
//
// v0.19 introduced optional per-exercise setup profiles. Completed sets are
// stamped with the exact setup they were logged on (legacy sets stay
// unstamped in the null bucket; mixed or malformed sessions fail closed).
// Analytics must never compare performance across different setup buckets,
// different loading conventions, or mixed sessions.
//
// This module is the analytics-side adapter over the existing setup owners:
//   • setup identity/uniformity — js/workout/setup-id.js
//   • setup definitions/labels — js/workout/exercise-setups.js
//   • canonical exercise identity — js/exercises/catalog.js
// =============================================================================
import { isValidWorkingSet } from '../set-utils.js';
import { resolveExercise } from '../exercises/catalog.js';
import { uniformSetupIdForSets } from '../workout/setup-id.js';
import { readExerciseSetupState, resolveExerciseSetupContext } from '../workout/exercise-setups.js';

/** Stable key for one equipment comparability bucket (null = legacy/no setup). */
export function setupBucketKey(setupId) {
  return setupId == null ? 'legacy' : `setup:${setupId}`;
}

/**
 * Resolve a stored setup definition (including archived/removed definitions)
 * to its historical label. Unknown ids remain visibly distinct rather than
 * falling back to "no setup".
 */
export function setupLabelFor(state, exerciseName, setupId) {
  if (setupId == null) return '';
  const read = readExerciseSetupState(state, exerciseName);
  const found = read.setups.find((entry) => entry.id === setupId);
  return found?.name || 'Unrecognised setup';
}

/**
 * The exercise's current active setup context, matching the logger/engine
 * history scope. With no setup definitions the context is the legacy null
 * bucket; with definitions but no active selection it is the explicit
 * no-setup bucket (never silently the legacy bucket).
 */
export function activeSetupContext(state, exerciseName) {
  const context = resolveExerciseSetupContext(state, exerciseName);
  const read = readExerciseSetupState(state, exerciseName);
  const configured = read.setups.length > 0;
  const label = context.setup?.name || '';
  return {
    setupId: context.id ?? null,
    setup: context.setup || null,
    label,
    configured,
    displayLabel: label || (configured ? 'No setup' : ''),
  };
}

/**
 * Group one stored session slot's lift entries by canonical exercise identity
 * and combine the working sets before checking setup uniformity.
 *
 * Combining aliases from the same session mirrors v0.19
 * `exercisePerformanceHistory`: if one session logs the same canonical lift on
 * two different setups (or carries a malformed stamp), the grouped occurrence
 * fails closed (`setup.ok === false`) and must not enter a comparable bucket.
 */
export function slotComparableExerciseGroups(slot) {
  /** @type {Map<string, { identity: string, name: string, storedNames: string[], workingSets: any[] }>} */
  const groups = new Map();
  for (const [storedName, sets] of Object.entries(slot?.lifts || {})) {
    if (!Array.isArray(sets)) continue;
    const working = sets.filter(isValidWorkingSet);
    if (!working.length) continue;
    const canonical = resolveExercise(storedName);
    const identity = canonical?.id || `custom:${storedName}`;
    const name = canonical?.name || storedName;
    let group = groups.get(identity);
    if (!group) {
      group = { identity, name, storedNames: [], workingSets: [] };
      groups.set(identity, group);
    }
    group.storedNames.push(storedName);
    group.workingSets.push(...working);
  }
  return [...groups.values()].map((group) => ({
    ...group,
    setup: uniformSetupIdForSets(group.workingSets),
  }));
}

/** Key for one comparable strength bucket (exercise + setup + convention). */
export function comparableStrengthKey(exerciseId, setupId, cohort) {
  return JSON.stringify([String(exerciseId), setupId == null ? null : String(setupId), String(cohort)]);
}
