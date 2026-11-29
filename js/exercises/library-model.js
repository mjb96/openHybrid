// @ts-check
// =============================================================================
// EXERCISE LIBRARY MODEL (js/exercises/library-model.js) — roadmap §25 / EX1
//
// PURE. The browse screen's numbers: what matches, how much is shown, whether
// there is more, and what to offer when nothing matches.
//
// The count is never re-derived. `countExercises` and `browseExercises` read the
// same `filterExercises`, so the figure under the search field and the rows
// below it cannot disagree — the defect this screen exists to fix.
// =============================================================================
import {
  EQUIPMENT_LABELS, EXERCISES, EXERCISE_CATEGORY_LABELS, MUSCLE_GROUPS,
  browseExercises, countExercises, normaliseExerciseName,
} from './catalog.js';

/** Rows per page. The catalogue is 5,712 entries; all of it in one DOM is not. */
export const LIBRARY_PAGE_SIZE = 40;

/** Options for the three filter selects, from the same vocabulary the rows use. */
export const LIBRARY_FILTERS = Object.freeze({
  muscleGroups: Object.freeze(Object.entries(MUSCLE_GROUPS).map(([id, group]) => [id, group.label])),
  categories: Object.freeze(Object.entries(EXERCISE_CATEGORY_LABELS)),
  equipment: Object.freeze(Object.entries(EQUIPMENT_LABELS)),
});

/**
 * Names that share a meaningful word with a query that found nothing. This is a
 * near-miss list, not a second search: it only runs when the exact search is
 * empty, so a typo never buries the real results.
 * @param {string} query
 * @param {number} limit
 */
export function similarExercises(query, limit = 6) {
  const tokens = normaliseExerciseName(query).split(' ').filter((token) => token.length >= 3);
  if (!tokens.length) return [];
  // A typo too many is the common no-match, so retry with the last letter of
  // each word dropped ("benchh" → "bench") before giving up on the athlete.
  const stems = tokens.map((token) => token.slice(0, -1)).filter((stem) => stem.length >= 3);
  const matches = [];
  for (const item of EXERCISES) {
    const name = normaliseExerciseName(item.name);
    const hit = tokens.some((token) => name.includes(token))
      || stems.some((stem) => name.includes(stem));
    if (hit) matches.push(item);
    if (matches.length >= limit) break;
  }
  return matches;
}

/**
 * @param {any} state
 * @param {{query?:string, category?:string, equipment?:string, muscleGroup?:string, page?:number, pageSize?:number}} [options]
 */
export function buildLibraryModel(state, options = {}) {
  const query = String(options.query || '');
  const category = String(options.category || '');
  const equipment = String(options.equipment || '');
  const muscleGroup = String(options.muscleGroup || '');
  const pageSize = Number(options.pageSize) || LIBRARY_PAGE_SIZE;
  const page = Math.max(1, Number(options.page) || 1);

  const filters = { query, category, equipment, muscleGroup };
  const total = countExercises(filters);
  const items = browseExercises(filters, page * pageSize);
  const filtered = Boolean(query.trim() || category || equipment || muscleGroup);
  // Custom exercises carry no catalogue muscle/equipment data, so a filter
  // cannot honestly include them (the picker makes the same call).
  const custom = filtered ? [] : [...(state?.customExercises || [])].sort();
  const all = total + custom.length;
  const shown = items.length + custom.length;

  return {
    filters,
    page,
    pageSize,
    total,
    shown,
    all,
    items,
    custom,
    hasMore: shown < all,
    countLabel: shown < all
      ? `${shown} of ${all} exercise${all === 1 ? '' : 's'}`
      : `${all} exercise${all === 1 ? '' : 's'}`,
    libraryCount: EXERCISES.length,
    reviewedCount: EXERCISES.filter((item) => item.instructions.length > 0).length,
    suggestions: total === 0 && query.trim() ? similarExercises(query) : [],
  };
}
