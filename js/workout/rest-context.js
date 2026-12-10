// @ts-check
// =============================================================================
// REST NEXT-SET CONTEXT (js/workout/rest-context.js)
//
// Presentation only. The rest dock shows the row the cockpit already marks as
// next (`refreshNextSetState`); this module only formats the values that row
// already carries. It must never derive a load, rep target or prescription.
// =============================================================================

const clean = (value) => String(value ?? '').trim();

/**
 * Format only values the next row already carries. Missing values are omitted
 * rather than guessed; a blank row therefore shows the exercise and set only.
 *
 * @param {{
 *   mode?: string,
 *   weight?: string|number|null,
 *   reps?: string|number|null,
 *   time?: string|number|null,
 *   distance?: string|number|null,
 *   unit?: string,
 * }} input
 */
export function formatRestNextSetTarget(input = {}) {
  const mode = clean(input.mode) || 'reps';
  const unit = input.unit === 'lbs' ? 'lbs' : 'kg';
  const weight = clean(input.weight);
  const reps = clean(input.reps);
  const time = clean(input.time);
  const distance = clean(input.distance);
  if (!weight && !reps && !time && !distance) return '';

  if (mode === 'time') {
    return [weight ? `${weight} ${unit}` : '', time].filter(Boolean).join(' · ');
  }
  if (mode === 'distance') {
    return [weight ? `${weight} ${unit}` : '', distance ? `${distance} m` : ''].filter(Boolean).join(' · ');
  }
  if (weight && reps) return `${weight} ${unit} × ${reps}`;
  if (weight) return `${weight} ${unit}`;
  return `${reps} reps`;
}

/**
 * The one line rendered under the rest clock. The set label comes from the
 * existing row (`S3`, `W2`), so warm-ups and working sets keep their own name.
 *
 * @param {{
 *   exercise?: string,
 *   setLabel?: string,
 *   mode?: string,
 *   weight?: string|number|null,
 *   reps?: string|number|null,
 *   time?: string|number|null,
 *   distance?: string|number|null,
 *   unit?: string,
 * }} input
 */
export function formatRestNextSetContext(input = {}) {
  const exercise = clean(input.exercise);
  if (!exercise) return '';
  const label = clean(input.setLabel);
  const target = formatRestNextSetTarget(input);
  return [`Next: ${exercise}`, label, target].filter(Boolean).join(' · ');
}

export function finalRestNextSetContext() {
  return 'Final set — finish when ready';
}
