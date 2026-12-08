// @ts-check
// =============================================================================
// PREVIOUS-VALUE FILL — which fields may copy from the last session.
//
// "Use previous values" is a convenience, never a rewrite. It must not turn a
// hold into a weighted rep, put a barbell load on a bodyweight row, or touch a
// completed/special row. The old writer copied the weight BEFORE checking the
// set shape, so a reps history could stamp a number into a time/distance row
// that cannot hold a load.
//
// PURE. No DOM, no state mutation. The workout router applies the returned
// changes through its one draft writer.
// =============================================================================
import { isCompletedSet, isWarmupSet, setModeOf } from '../set-utils.js';
import { resolvedLoadMode } from './load-mode.js';
import { defaultBasisForExercise, normalizeBasis } from './load-basis.js';

const blank = (value) => value == null || String(value).trim() === '';
const positive = (value) => {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
};

/**
 * @typedef {object} PreviousFill
 * @property {boolean} changed
 * @property {'missing'|'completed'|'special-row'|'special-role'|'mode'|'none'} reason
 * @property {{ w?: string, r?: string, sec?: number, dist?: string }} changes
 */

/**
 * Resolve the fields one stored set may inherit from its prior performance.
 *
 * Eligible rows are uncompleted regular working sets. The prior set must have
 * the same value shape (reps / time / distance). A load is copied only into a
 * weighted row whose load basis still means the same thing; reps/time/distance
 * remain available when only the load is incompatible.
 *
 * @param {any} current the stored draft/row
 * @param {any} prior the prior working set for the same exercise identity
 * @param {{ mode?: string, loadMode?: string, basis?: string, exerciseName?: string }} [options]
 *   live row facts. `mode`/`loadMode`/`basis` come from the rendered row when
 *   available so a blank scaffold is judged by what it will accept.
 * @returns {PreviousFill}
 */
export function previousValueFill(current, prior, options = {}) {
  /** @type {PreviousFill} */
  const none = { changed: false, reason: 'none', changes: {} };
  if (!current || !prior || typeof current !== 'object' || typeof prior !== 'object') {
    return { ...none, reason: 'missing' };
  }
  if (isCompletedSet(current)) return { ...none, reason: 'completed' };
  if (isWarmupSet(current) || current.type === 'D' || current.type === 'F' || current.failure === true) {
    return { ...none, reason: 'special-row' };
  }
  if (current.role) {
    return { ...none, reason: 'special-role' };
  }

  const rowMode = ['reps', 'time', 'distance'].includes(options.mode)
    ? options.mode : setModeOf(current);
  if (rowMode !== setModeOf(prior)) return { ...none, reason: 'mode' };

  const exerciseName = options.exerciseName || '';
  const rowLoadMode = ['bodyweight', 'weighted', 'assisted', 'banded'].includes(options.loadMode)
    ? options.loadMode : resolvedLoadMode(current, exerciseName);
  const priorLoadMode = resolvedLoadMode(prior, exerciseName);
  const rowBasis = normalizeBasis(
    ['each', 'per-side', 'total'].includes(options.basis)
      ? options.basis
      : (current.basis || defaultBasisForExercise(exerciseName)),
  );
  const priorBasis = normalizeBasis(prior.basis || 'total');

  /** @type {{ w?: string, r?: string, sec?: number, dist?: string }} */
  const changes = {};

  // A load is evidence about a specific meaning of the number (per hand, per
  // side, total) and a specific resistance mode. Copy it only when both still
  // match; never let an assisted/banded/bodyweight value become free weight.
  if (rowLoadMode === 'weighted' && priorLoadMode === 'weighted'
    && rowBasis === priorBasis && blank(current.w) && positive(prior.w) > 0) {
    changes.w = String(prior.w);
  }

  if (rowMode === 'time') {
    if (blank(current.sec) && positive(prior.sec) > 0) changes.sec = Number(prior.sec);
  } else if (rowMode === 'distance') {
    if (blank(current.dist) && positive(prior.dist) > 0) changes.dist = String(prior.dist);
  } else if (blank(current.r) && positive(prior.r) > 0) {
    changes.r = String(prior.r);
  }

  if (!Object.keys(changes).length) return none;
  return { changed: true, reason: 'none', changes };
}
