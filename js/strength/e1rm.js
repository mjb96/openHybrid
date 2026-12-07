// @ts-check
// =============================================================================
// ESTIMATED 1RM — one bounded strength-trend primitive.
//
// openHybrid uses the Epley equation for a directional estimate, not as a measured
// maximal lift or a load prescription. Rep-based 1RM equations are least
// defensible as sets get lighter and longer, so high-repetition work is kept in
// volume/session totals but excluded from e1RM, PR and plateau calculations.
// =============================================================================
import { resolveExercise } from '../exercises/catalog.js';
import { isValidWorkingSet, setModeOf } from '../set-utils.js';
import { normalizeBasis } from '../workout/load-basis.js';
import { resolvedLoadMode } from '../workout/load-mode.js';

/** Highest repetition count openHybrid accepts for an estimated-1RM data point. */
export const MAX_E1RM_REPS = 12;

/**
 * Whether a logged external-load set is suitable for openHybrid's e1RM trend.
 * @param {unknown} weight
 * @param {unknown} reps
 */
export function isE1rmEligible(weight, reps) {
  const w = Number.parseFloat(String(weight ?? ''));
  const r = Number.parseInt(String(reps ?? ''), 10);
  return Number.isFinite(w) && w > 0
    && Number.isInteger(r) && r >= 1 && r <= MAX_E1RM_REPS;
}

/**
 * Epley estimate: load × (1 + repetitions / 30).
 *
 * A SINGLE returns the load itself. Epley's algebraic form gives w × 31/30 at
 * one repetition, which inflated the app's most reliable data point by 3.3% and
 * meant a tested max could never report as the weight actually lifted — a 100 kg
 * single displayed as 103 kg. One rep IS the measurement; there is nothing to
 * estimate from it.
 *
 * Returns 0 when the set is not eligible. Callers treat 0 as "no defensible
 * estimate", never as a real zero-strength result.
 * @param {unknown} weight
 * @param {unknown} reps
 * @returns {number}
 */
export function estimatedE1rm(weight, reps) {
  if (!isE1rmEligible(weight, reps)) return 0;
  const w = Number.parseFloat(String(weight));
  const r = Number.parseInt(String(reps), 10);
  if (r === 1) return w;
  const estimate = w * (1 + r / 30);
  return Number.isFinite(estimate) ? estimate : 0;
}

/**
 * Smallest estimated-1RM difference openHybrid treats as a real change.
 *
 * PR detection was previously spread across five sites using four different
 * rules — two of which counted an exact TIE as a personal record — so one
 * session could be a PR in the recap and not in the cockpit. This is the single
 * threshold they now share.
 *
 * 0.5 is deliberate, not a float-comparison epsilon: e1RM is a directional
 * estimate, so a 0.2 kg "record" is noise dressed as an achievement, and the
 * displayed value is rounded to whole units anyway — a difference too small to
 * see must not fire a trophy.
 */
export const E1RM_PR_EPSILON = 0.5;

/**
 * Is `candidate` a genuine new best over `previousBest`?
 *
 * Requires prior history: the first-ever log of a lift is a BASELINE, not a
 * record, and celebrating it fired a trophy on every exercise of a new user's
 * first session. Beating the previous best by less than the epsilon is not a PR.
 *
 * @param {number} candidate      this session's best estimate
 * @param {number} previousBest   best estimate from strictly prior sessions
 * @returns {boolean}
 */
export function isE1rmPr(candidate, previousBest) {
  const cur = Number(candidate) || 0;
  const prior = Number(previousBest) || 0;
  if (cur <= 0 || prior <= 0) return false;
  return cur > prior + E1RM_PR_EPSILON;
}

/**
 * Exercise/load-mode guard for an e1RM set. Effective body mass, assistance
 * bands and nominal band resistance are not comparable external loads.
 * Unknown custom exercises remain eligible when they carry a normal load.
 * @param {string} exerciseName
 * @param {any} [set]
 */
export function isE1rmExercise(exerciseName, set = {}) {
  if (set?.bw || set?.band || set?.loadMode === 'bodyweight' || set?.loadMode === 'assisted') {
    return false;
  }
  const exercise = resolveExercise(exerciseName);
  if (!exercise) return true;
  return exercise.category !== 'conditioning'
    && !exercise.bodyweight
    && !exercise.equipment.includes('bands');
}

/** A set-aware convenience used by every persisted-workout consumer. */
export function estimatedE1rmForSet(exerciseName, set) {
  if (!isE1rmExercise(exerciseName, set)) return 0;
  return estimatedE1rm(set?.w, set?.r);
}

/** Whole-string decimal; `80kg`, booleans, arrays and exponent notation are not loads. */
function strictDecimal(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!/^\d+(?:\.\d+)?$/.test(text)) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

/** Whole-string integer; fractional reps and partial strings are malformed. */
function strictInteger(value) {
  if (typeof value === 'number') return Number.isInteger(value) ? value : null;
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!/^[+-]?\d+$/.test(text)) return null;
  const number = Number(text);
  return Number.isInteger(number) ? number : null;
}

/**
 * The shared comparable weighted-set contract for bodyweight/strength context.
 * Ineligible sets are omitted; one high-rep, timed, bodyweight or malformed set
 * must not erase valid evidence from the same occurrence.
 *
 * @param {string} exerciseName
 * @param {any} set
 * @param {{ requireTr?: boolean }} [options]
 * @returns {null | { set:any, tr:number|null, reps:number, weight:number, basis:string, estimate:number }}
 */
export function comparableWeightedSet(exerciseName, set, { requireTr = false } = {}) {
  if (!set || typeof set !== 'object' || Array.isArray(set)) return null;
  if (set.role) return null;
  if (!isValidWorkingSet(set)) return null;
  if (setModeOf(set) !== 'reps') return null;
  if (resolvedLoadMode(set, exerciseName) !== 'weighted') return null;
  const reps = strictInteger(set.r);
  if (reps == null || reps < 1 || reps > MAX_E1RM_REPS) return null;
  const weight = strictDecimal(set.w);
  if (weight == null || !(weight > 0)) return null;
  const tr = strictInteger(set.tr);
  if (requireTr && (tr == null || tr < 1)) return null;
  if (!requireTr && set.tr != null && String(set.tr).trim() !== '' && tr == null) return null;
  if (tr != null && tr < 1) return null;
  const estimate = estimatedE1rmForSet(exerciseName, set);
  if (!(estimate > 0)) return null;
  return {
    set,
    tr,
    reps,
    weight,
    basis: normalizeBasis(set.basis),
    estimate,
  };
}

/**
 * Median of a numeric population. Returns null for an empty/invalid sample.
 * The caller supplies one estimate per date, never one per set.
 * @param {Array<number|string>} values
 */
export function medianEstimate(values) {
  const numbers = (Array.isArray(values) ? values : [])
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value))
    .sort((a, b) => a - b);
  if (!numbers.length) return null;
  const middle = Math.floor(numbers.length / 2);
  return numbers.length % 2
    ? numbers[middle]
    : (numbers[middle - 1] + numbers[middle]) / 2;
}

/** The smallest change openHybrid treats as a real estimate move. */
export const ESTIMATE_SIMILAR_ABS_KG = 1;
export const ESTIMATE_SIMILAR_PCT = 0.03;

/**
 * Compare two half-period populations of per-date estimates.
 *
 * This is the one reducer shared by the programme block review and the later
 * bodyweight/strength context. It deliberately uses the earlier median to size
 * the similar-estimate band, so a lone high day cannot change the verdict.
 *
 * @param {Array<number|string>} earlierEstimates one value per date
 * @param {Array<number|string>} laterEstimates one value per date
 * @returns {{ earlierMedian:number, laterMedian:number, delta:number,
 *   threshold:number, direction:'higher'|'similar'|'lower' }|null}
 */
export function classifyEstimateChange(earlierEstimates, laterEstimates) {
  const earlierMedian = medianEstimate(earlierEstimates);
  const laterMedian = medianEstimate(laterEstimates);
  if (earlierMedian == null || laterMedian == null || earlierMedian <= 0) return null;
  const delta = laterMedian - earlierMedian;
  const threshold = Math.max(ESTIMATE_SIMILAR_ABS_KG, earlierMedian * ESTIMATE_SIMILAR_PCT);
  const direction = Math.abs(delta) <= threshold
    ? 'similar'
    : delta > 0 ? 'higher' : 'lower';
  return { earlierMedian, laterMedian, delta, threshold, direction };
}
