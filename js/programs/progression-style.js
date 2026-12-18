// @ts-check
// =============================================================================
// PROGRESSION STYLES (js/programs/progression-style.js)
//
// One shared vocabulary for how the coach turns a completed session into the
// next target. Pure data + validation so the engine, adaptive evaluator, the
// program editor, Settings and the docs cannot drift apart.
//
//   double        — chase the rep target, then add load (the conservative default)
//   linear        — straight progression: a clean session adds load; a miss holds
//   rep-first     — build two reps past the target at the same load, then add load
//   autoregulated — optional prescribed effort + recorded ratings steer load/reps;
//                   when ratings are absent it falls back to Double's completed-work rule
//
// Precedence (highest first):
//   1. Specialised authored progression models (J&T / Shed PPLUL) own their lifts
//      and are never replaced by the generic strategy.
//   2. An explicit exercise prescription target (sets / reps / effort range)
//      overrides the week-wide target for that exercise.
//   3. An explicit programme strategy (`program.progressionStyle`) overrides the
//      athlete's global default setting.
//   4. The global Settings default (`settings.progressionStrategy`) applies when
//      the programme has not chosen a style.
//   5. Double progression is the last-resort default.
// Loading-model rules (assisted work progresses by reducing assistance, timed
// holds add seconds, carries add metres, bodyweight/banded work adds reps)
// always shape the physical step after the strategy chooses the direction.
// =============================================================================

export const DEFAULT_PROGRESSION_STYLE = 'double';

export const PROGRESSION_STYLES = Object.freeze([
  {
    id: 'double',
    label: 'Double progression',
    blurb: 'Chase the rep target, then add load.',
    detail: 'If any working set misses the rep target, keep the load and chase one more rep. Once every set reaches the target, add one equipment-feasible step and reset to the range floor.',
  },
  {
    id: 'linear',
    label: 'Linear',
    blurb: 'Add load whenever every set hits the target; hold on a miss.',
    detail: 'Fixed reps. A clean session adds one equipment-feasible step at the target reps; any missed set holds the same load until the prescription is completed.',
  },
  {
    id: 'rep-first',
    label: 'Rep-first',
    blurb: 'Build two reps past the target before adding load.',
    detail: 'Keep the load and add reps until every working set reaches the target + 2, then add one equipment-feasible step and reset to the range floor.',
  },
  {
    id: 'autoregulated',
    label: 'Autoregulated (RIR/RPE)',
    blurb: 'Let recorded effort and an optional prescribed effort range steer the step.',
    detail: 'With enough valid ratings, effort clearly easier than the prescribed range can add load once the range floor is met; in-range effort adds load once the target is met; harder effort holds. Missing, invalid or conflicting ratings are neutral and fall back to the completed-work rule.',
  },
]);

const STYLE_IDS = new Set(PROGRESSION_STYLES.map((style) => style.id));

/** @param {unknown} value */
export function isProgressionStyle(value) {
  return typeof value === 'string' && STYLE_IDS.has(value);
}

/**
 * Normalize a single value. Unknown values keep the conservative Double
 * default. Use resolveProgressionStrategy when precedence matters.
 * @param {unknown} value
 * @returns {'double'|'linear'|'rep-first'|'autoregulated'}
 */
export function normalizeProgressionStyle(value) {
  return isProgressionStyle(value) ? /** @type {any} */ (String(value)) : DEFAULT_PROGRESSION_STYLE;
}

/**
 * Resolve the effective strategy with explicit precedence. Empty/invalid
 * values are treated as "not chosen" rather than silently counting as Double,
 * so a global Settings default still applies when a plan has no explicit style.
 *
 * @param {{
 *   override?: unknown,
 *   programStyle?: unknown,
 *   globalStyle?: unknown,
 * }} [input]
 * @returns {'double'|'linear'|'rep-first'|'autoregulated'}
 */
export function resolveProgressionStrategy(input = {}) {
  if (isProgressionStyle(input.override)) return /** @type {any} */ (String(input.override));
  if (isProgressionStyle(input.programStyle)) return /** @type {any} */ (String(input.programStyle));
  if (isProgressionStyle(input.globalStyle)) return /** @type {any} */ (String(input.globalStyle));
  return DEFAULT_PROGRESSION_STYLE;
}

/**
 * @param {unknown} value
 */
export function progressionStyleLabel(value) {
  const id = normalizeProgressionStyle(value);
  return PROGRESSION_STYLES.find((style) => style.id === id)?.label || 'Double progression';
}
