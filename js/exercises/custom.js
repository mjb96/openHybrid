// @ts-check
// =============================================================================
// CUSTOM EXERCISE NAMES (js/exercises/custom.js) — roadmap §25 / EX1
//
// A typed name is the one place an athlete can add a new exercise. The rule is
// the same everywhere (library, picker, program editor): sanitise FIRST, then
// refuse a name the catalogue already owns, then refuse a duplicate. Pure, so
// the decision can be tested without a DOM or a live app state.
// =============================================================================
import { resolveExercise, sanitizeExerciseName } from './catalog.js';

/**
 * @typedef {{ ok: boolean, reason: 'added'|'empty'|'catalogue'|'duplicate', name: string, exercise?: any }} CustomExercisePlan
 */

/**
 * @param {string} rawName
 * @param {string[]} [existing] the athlete's current custom names
 * @returns {CustomExercisePlan}
 */
export function planCustomExercise(rawName, existing = []) {
  const name = sanitizeExerciseName(rawName);
  if (!name) return { ok: false, reason: 'empty', name: '' };

  // A catalogue name (or one of its aliases) is already a real library row.
  // Adding a second, custom copy would split history and favourites.
  const exercise = resolveExercise(name);
  if (exercise) {
    return { ok: false, reason: 'catalogue', name: exercise.name, exercise };
  }

  const key = name.toLowerCase();
  const duplicate = (Array.isArray(existing) ? existing : [])
    .map((entry) => sanitizeExerciseName(entry))
    .find((entry) => entry && entry.toLowerCase() === key);
  if (duplicate) return { ok: false, reason: 'duplicate', name: duplicate };

  return { ok: true, reason: 'added', name };
}
