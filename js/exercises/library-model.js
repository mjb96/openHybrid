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
  browseExercises, countExercises, normaliseExerciseName, resolveExercise,
} from './catalog.js';

/** Rows per page. The catalogue is 5,712 entries; all of it in one DOM is not. */
export const LIBRARY_PAGE_SIZE = 40;

/** Options for the three filter selects, from the same vocabulary the rows use. */
export const LIBRARY_FILTERS = Object.freeze({
  muscleGroups: Object.freeze(Object.entries(MUSCLE_GROUPS).map(([id, group]) => [id, group.label])),
  categories: Object.freeze(Object.entries(EXERCISE_CATEGORY_LABELS)),
  equipment: Object.freeze(Object.entries(EQUIPMENT_LABELS)),
});

/** @param {number|string|undefined} value @param {number} fallback */
function positiveInt(value, fallback) {
  const parsed = Math.floor(Number(value));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * The athlete's own exercises, alphabetically, without blanks, catalogue
 * aliases or case-insensitive duplicates. Imported/legacy states can carry any
 * of those; the library must not render the same lift twice.
 * @param {any} state
 */
export function customExerciseNames(state) {
  const seen = new Set();
  const names = [];
  for (const raw of Array.isArray(state?.customExercises) ? state.customExercises : []) {
    const name = String(raw || '').trim();
    if (!name) continue;
    if (resolveExercise(name)) continue; // already a catalogue row
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names.sort((a, b) => a.localeCompare(b));
}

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
  /** @type {Array<{ item: any, score: number }>} */
  const matches = [];
  for (const item of EXERCISES) {
    const haystacks = [item.name, ...(item.aliases || [])].map(normaliseExerciseName);
    // COVERAGE, not any-word: a multi-word typo must not suggest every exercise
    // that happens to share "barbell". Matching more of the typed words wins.
    const tokenHits = tokens.filter((token) => haystacks.some((haystack) => haystack.includes(token))).length;
    const stemHits = stems.filter((stem) => haystacks.some((haystack) => haystack.includes(stem))).length;
    if (!tokenHits && !stemHits) continue;
    const startsWithTyped = haystacks.some((haystack) =>
      tokens.some((token) => haystack.startsWith(token)) || stems.some((stem) => haystack.startsWith(stem)));
    const score = tokenHits * 10 + stemHits * 3 + (startsWithTyped ? 2 : 0);
    matches.push({ item, score });
  }
  // Relevance first, then a stable alphabetical tiebreak so the same typo
  // always offers the same six rows.
  matches.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
  return matches.slice(0, Math.max(0, Math.floor(limit))).map((match) => match.item);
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
  const pageSize = positiveInt(options.pageSize, LIBRARY_PAGE_SIZE);
  const page = positiveInt(options.page, 1);

  const filters = { query, category, equipment, muscleGroup };
  const total = countExercises(filters);
  const hasQuery = Boolean(query.trim());
  const hasFacet = Boolean(category || equipment || muscleGroup);
  const filtered = Boolean(hasQuery || hasFacet);
  // Custom exercises carry no catalogue muscle/equipment data, so a FACET
  // filter cannot honestly include them (the picker makes the same call). A
  // text query is different: it must find the athlete's own exercises too, or
  // "Create your own" adds a lift the library cannot search for.
  const allCustom = customExerciseNames(state);
  // Custom names are display text, not catalogue-normalised labels: keep their
  // parentheses (so "Sled Drag (custom)" is findable by "custom") but ignore the
  // straight/typographic apostrophe difference.
  const customSearchKey = (value) => String(value || '').toLowerCase().replace(/[’']/g, '').replace(/\s+/g, ' ').trim();
  const queryKey = hasQuery ? customSearchKey(query) : '';
  const custom = !hasQuery
    ? (hasFacet ? [] : allCustom)
    : (hasFacet || !queryKey ? [] : allCustom.filter((name) => customSearchKey(name).includes(queryKey)));
  const all = total + custom.length;

  // The page size is a ROW budget, not a catalogue-only budget. Custom rows
  // lead the unfiltered list (the athlete's own lifts are the ones they look
  // for), and the catalogue fills the rest of the same 40-row page. Appending
  // custom rows after 40 catalogue rows made a newly created exercise land
  // below the fold and made page one 41 rows tall.
  const visibleCustom = custom.slice(0, page * pageSize);
  const catalogueLimit = Math.max(0, page * pageSize - visibleCustom.length);
  const items = browseExercises(filters, catalogueLimit);
  const shown = items.length + visibleCustom.length;
  const hasMore = shown < all;

  return {
    filters,
    page,
    pageSize,
    total,
    shown,
    all,
    items,
    custom: visibleCustom,
    customTotal: custom.length,
    hasMore,
    nextPageSize: Math.min(pageSize, Math.max(0, all - shown)),
    filtered,
    countLabel: shown < all
      ? `${shown} of ${all} exercise${all === 1 ? '' : 's'}`
      : `${all} exercise${all === 1 ? '' : 's'}`,
    libraryCount: EXERCISES.length,
    reviewedCount: EXERCISES.filter((item) => item.instructions.length > 0).length,
    suggestions: all === 0 && query.trim() ? similarExercises(query) : [],
  };
}
