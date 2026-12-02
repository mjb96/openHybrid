// @ts-check
// =============================================================================
// EXERCISE LIBRARY DETAIL MODEL (js/exercises/library-detail-model.js)
// — roadmap §25 / EX2
//
// PURE. The pushed library detail's two facts: the athlete's best working set
// and the last time they performed the lift.
//
// There is no second PR rule here. `buildExerciseDetailModel` (the Progress
// drilldown's own model) owns the history scan, the shape-aware best set, the
// all-time "last performed" row and the display-unit conversion. When that
// history has no stored sets but `exerciseStats` still holds a rescued
// pre-catalogue maximum, `exerciseStatForName` supplies it — the same owner the
// library and picker already read for their PR badge.
// =============================================================================
import {
  EXERCISE_CATEGORY_LABELS, MUSCLE_GROUPS, equipmentLabel, exerciseStatForName,
  primaryMuscleGroups, resolveExercise,
} from './catalog.js';
import { buildExerciseDetailModel } from '../analytics/exercise-detail.js';
import { isE1rmExercise } from '../strength/e1rm.js';
import { fromCanonicalWeight } from '../metrics/weight-unit.js';
import { weightUnitLabel } from '../workout/units.js';

/** @param {string} value */
function humanise(value) {
  return String(value || '')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/**
 * @typedef {Object} LibraryDetailBest
 * @property {string} text        display-ready value
 * @property {'reps'|'time'|'distance'|'e1rm'} kind
 * @property {boolean} legacy     true only for a rescued stat with no stored sets
 * @property {string} dateLabel
 * @property {number} e1rm        display-unit estimate when one exists
 */

/**
 * @typedef {Object} LibraryDetailModel
 * @property {string} name
 * @property {any|null} item      resolved catalogue entry, null for a custom lift
 * @property {boolean} custom
 * @property {boolean} reviewed
 * @property {string} categoryLabel
 * @property {string} movementLabel
 * @property {string[]} equipmentLabels
 * @property {string[]} muscleGroupLabels
 * @property {string} unit
 * @property {boolean} hasHistory
 * @property {boolean} hasSetHistory
 * @property {boolean} canOpenProgress
 * @property {LibraryDetailBest|null} best
 * @property {{text:string, dateLabel:string, sets:number}|null} last
 * @property {number} sessions
 */

/**
 * Build the library detail from the models that already own the facts.
 *
 * @param {any} state
 * @param {string} value
 * @param {{ now?: Date }} [options]
 * @returns {LibraryDetailModel|null}
 */
export function buildLibraryDetailModel(state, value, options = {}) {
  const requested = String(value ?? '').trim();
  const item = requested ? resolveExercise(requested) : null;
  const name = item?.name || requested;
  if (!name) return null;

  // `range: 'all'` makes the Progress model's best and latest all-time. The
  // library answers "what is my best / when did I last do this?", not "in the
  // last 12 weeks"; the drilldown keeps its own remembered range when opened.
  const progress = buildExerciseDetailModel(state, name, { range: 'all', now: options.now });
  const unit = weightUnitLabel(state);
  const stat = exerciseStatForName(state?.exerciseStats, name);
  // Bodyweight, assisted, banded and conditioning lifts are not e1RM
  // candidates. `computeExercisePRs` refuses to derive one, but a rescued
  // pre-catalogue field can still carry a number; it must not become "Best
  // estimated 1RM" on a lift whose load is not a bar.
  const allTimeE1rm = isE1rmExercise(name)
    ? Math.max(Number(stat?.allTimeMax) || 0, Number(stat?.legacyMax) || 0)
    : 0;
  const displayE1rm = Math.round(fromCanonicalWeight(allTimeE1rm, unit) || 0);
  const hasSetHistory = Boolean(progress.hasData && progress.latest);

  const setBestE1rm = hasSetHistory && progress.best
    ? Math.round(Number(progress.best.e1rm) || 0)
    : 0;
  // A rescued pre-catalogue maximum can outrank the best set still stored. It
  // is only comparable with a rep shape; a hold/carry keeps its own best.
  const legacyWins = displayE1rm > 0 && (!hasSetHistory
    || (progress.shape === 'reps' && displayE1rm > setBestE1rm));

  /** @type {LibraryDetailBest|null} */
  let best = null;
  if (legacyWins) {
    best = {
      text: `${displayE1rm}${unit}`,
      kind: 'e1rm',
      legacy: true,
      dateLabel: '',
      e1rm: displayE1rm,
    };
  } else if (hasSetHistory) {
    best = {
      text: progress.bestText,
      kind: /** @type {'reps'|'time'|'distance'} */ (progress.shape),
      legacy: false,
      dateLabel: progress.best?.dateLabel || '',
      e1rm: setBestE1rm,
    };
  }

  const last = hasSetHistory
    ? {
      text: progress.latest.top?.text || '',
      dateLabel: progress.latest.dateLabel || '',
      sets: Number(progress.latest.sets) || 0,
    }
    : null;

  const equipmentLabels = item
    ? item.equipment.map((equipment) => equipmentLabel(equipment)).filter(Boolean)
    : [];
  const muscleGroupLabels = item
    ? primaryMuscleGroups(item)
      .map((group) => MUSCLE_GROUPS[group]?.label)
      .filter(Boolean)
    : [];

  return {
    name,
    item,
    custom: !item,
    reviewed: Boolean(item?.instructions?.length),
    categoryLabel: item ? (EXERCISE_CATEGORY_LABELS[item.category] || humanise(item.category)) : '',
    movementLabel: item ? humanise(item.movement) : '',
    equipmentLabels,
    muscleGroupLabels,
    unit,
    hasHistory: Boolean(best || last),
    hasSetHistory,
    // The Progress drilldown reads STORED sets. A rescued stat with no sets has
    // nothing to drill into, so the link is not offered for that case.
    canOpenProgress: hasSetHistory,
    best,
    last,
    sessions: hasSetHistory ? Number(progress.totals?.sessions) || 0 : 0,
  };
}
