// @ts-check
// =============================================================================
// EXERCISE FOCUS (js/workout/exercise-focus.js)
//
// The one presentation model behind the active card's "what am I doing next?"
// block. It reads the ENGINE's progression suggestion, the athlete's previous
// performance and the program's prescription — it never calculates a load of
// its own. The view decides how to draw it; the action names are the existing
// workout actions (`apply-suggested-load` writes the suggestion into blank
// rows without completing them, `use-previous-values` is the existing explicit
// copy path).
// =============================================================================

import { displayWeightString, normalizeWeightUnit } from '../metrics/weight-unit.js';

/**
 * @typedef {Object} ExerciseFocus
 * @property {'suggestion'|'previous'|'target'} kind
 * @property {string} kicker
 * @property {string} value
 * @property {string} why
 * @property {string} previousLine
 * @property {string} action
 * @property {string} actionLabel
 * @property {number|null} weight display units, for `apply-suggested-load`
 * @property {number|null} reps
 * @property {boolean} logAll
 */

/**
 * @param {{
 *   progression?: { weight?: number|string, reps?: number|string, rationale?: string }|null,
 *   previous?: { weight?: number|string, reps?: number|string, sets?: number, dateLabel?: string }|null,
 *   target?: { weight?: number|string, reps?: number|string }|null,
 *   unit?: string,
 * }} input
 * @returns {ExerciseFocus|null}
 */
export function buildExerciseFocus(input = {}) {
  const unit = normalizeWeightUnit(input.unit);
  const progression = input.progression || null;
  const previous = input.previous || null;
  const target = input.target || null;

  // The engine's suggestion already speaks DISPLAY units (the cockpit puts it
  // straight in the field), so it is not converted here.
  const progressionWeight = Number(progression?.weight);
  if (Number.isFinite(progressionWeight) && progressionWeight > 0) {
    const reps = Number(progression?.reps) || 0;
    return {
      kind: 'suggestion',
      kicker: 'Next set',
      value: `${progressionWeight}${unit}${reps > 0 ? ` × ${reps} reps` : ''}`,
      why: String(progression?.rationale || '').trim(),
      previousLine: previousLine(previous, unit),
      action: 'apply-suggested-load',
      actionLabel: `Use ${progressionWeight}${unit}`,
      weight: progressionWeight,
      reps: reps > 0 ? reps : null,
      logAll: true,
    };
  }

  // No current-activation progression (a new programme, an archived history or
  // a genuine hold): previous performance is still useful, but copying it is an
  // explicit choice, exactly like the existing disclosure.
  if (previous) {
    const previousWeight = displayWeightString(previous.weight, unit);
    const reps = parseInt(String(previous.reps ?? ''), 10) || 0;
    if (previousWeight && reps > 0) {
      return {
        kind: 'previous',
        kicker: 'Last time',
        value: `${previousWeight}${unit} × ${reps}${previous.sets > 1 ? ` · ${previous.sets} sets` : ''}`,
        why: 'Open Details below to copy the same loads.',
        previousLine: '',
        // The previous-session disclosure already owns the explicit copy
        // action. Rendering the same action here would put two controls with
        // one job on the same card (and the browser harness is right to refuse
        // the ambiguity).
        action: '',
        actionLabel: '',
        weight: null,
        reps: null,
        logAll: false,
      };
    }
  }

  // A prescribed starting load is actionable even on a first session. It is
  // labelled as the prescription, never as a progression suggestion.
  const targetWeight = Number(target?.weight);
  if (Number.isFinite(targetWeight) && targetWeight > 0) {
    const display = displayWeightString(targetWeight, unit);
    const reps = Number(target?.reps) || 0;
    return {
      kind: 'target',
      kicker: 'Program target',
      value: `${display}${unit}${reps > 0 ? ` × ${reps} reps` : ''}`,
      why: 'Starting load from the plan.',
      previousLine: '',
      action: 'apply-suggested-load',
      actionLabel: `Use ${display}${unit}`,
      weight: Number(display),
      reps: reps > 0 ? reps : null,
      logAll: true,
    };
  }

  return null;
}

/** @param {{ weight?: number|string, reps?: number|string, sets?: number, dateLabel?: string }|null} previous @param {string} unit */
function previousLine(previous, unit) {
  if (!previous) return '';
  const weight = displayWeightString(previous.weight, unit);
  const reps = parseInt(String(previous.reps ?? ''), 10) || 0;
  if (!weight || reps <= 0) return '';
  const sets = Number(previous.sets) || 1;
  const date = String(previous.dateLabel || '').trim();
  return `Last ${weight}${unit} × ${reps}${sets > 1 ? ` · ${sets} sets` : ''}${date ? ` · ${date}` : ''}`;
}
