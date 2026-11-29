// @ts-check
// =============================================================================
// EXERCISE LIBRARY VIEW (js/exercises/view-library.js) — roadmap §25 / EX1
//
// The standalone browse screen: a pushed face of Train, not a modal inside a
// workout. It answers "what can I do?", where Progress's Main exercises answers
// "how is the lift I train going?".
//
// The screen renders the model and nothing else. Counts, matches and the
// near-miss list come from `library-model.js`; the favourites star and the
// exercise guide are the SAME components the in-workout picker uses, so the two
// surfaces cannot drift.
// =============================================================================
import { escapeHtml } from '../util.js';
import { equipmentLabel, exerciseStatForName, countExercises } from './catalog.js';
import { isE1rmExercise } from '../strength/e1rm.js';
import { favouriteStarHTML } from './favourites.js';
import { buildLibraryModel, LIBRARY_FILTERS } from './library-model.js';
import { weightUnitLabel } from '../workout/units.js';

/**
 * @typedef {Object} LibraryFilters
 * @property {string} query
 * @property {string} category
 * @property {string} equipment
 * @property {string} muscleGroup
 * @property {number} page
 */

/** @returns {LibraryFilters} */
export function emptyLibraryFilters() {
  return { query: '', category: '', equipment: '', muscleGroup: '', page: 1 };
}

function optionsHTML(entries, selected) {
  return entries.map(([id, label]) =>
    `<option value="${escapeHtml(id)}"${id === selected ? ' selected' : ''}>${escapeHtml(String(label))}</option>`).join('');
}

function bestLabel(state, name) {
  if (!isE1rmExercise(name)) return '';
  const stat = exerciseStatForName(state?.exerciseStats, name);
  const best = Math.max(Number(stat?.allTimeMax) || 0, Number(stat?.legacyMax) || 0);
  return best ? `<span class="el-pr">${Math.round(best)}${weightUnitLabel(state)} PR</span>` : '';
}

/**
 * One row. The name is the row's action (open the guide); the star and the
 * badges are siblings, so a tap cannot land on two things.
 */
function rowHTML(state, item) {
  const name = item.name || item;
  const meta = item.name
    ? `${equipmentLabel(item.equipment?.[0] || '') || '—'} · ${(item.movement || '').replaceAll('_', ' ')}`
    : 'Custom exercise';
  return `<div class="el-exercise-row">
    <button type="button" class="el-chip tactile-scale" data-action="ex-lib-info" data-exname="${escapeHtml(name)}">
      <span class="el-chip-copy"><strong>${escapeHtml(name)}</strong><small>${escapeHtml(meta)}</small></span>${bestLabel(state, name)}
    </button>
    ${favouriteStarHTML(state, name)}
  </div>`;
}

/**
 * @param {any} state
 * @param {LibraryFilters} filters
 */
export function libraryScreenHTML(state, filters) {
  const model = buildLibraryModel(state, filters);
  const rows = model.items.map((item) => rowHTML(state, item)).join('')
    + model.custom.map((name) => rowHTML(state, { name })).join('');
  const suggestions = model.suggestions.length
    ? `<div class="el-cat-label">No exact match. These come close:</div>${model.suggestions.map((item) => rowHTML(state, item)).join('')}`
    : '';
  const empty = !model.all && !model.suggestions.length
    ? '<div class="el-empty">No matches. Try another search or clear a filter.</div>'
    : '';
  const more = model.hasMore
    ? `<button type="button" class="el-show-more" data-action="ex-lib-more">Show more of ${model.all}</button>`
    : '';

  return `<div class="library-screen">
    <header class="library-head">
      <button type="button" class="subview-back-btn" data-action="back-to-train-landing" aria-label="Back to Train">
        <span class="subview-back-arrow" aria-hidden="true">←</span><span class="subview-back-label">Back to Train</span>
      </button>
      <h1 class="library-title">Exercises</h1>
      <p class="library-sub">${model.libraryCount.toLocaleString('en-AU')} in the library · ${model.reviewedCount} with a form guide</p>
    </header>
    <div class="el-search-wrap">
      <input type="search" id="exLibSearch" class="el-search" value="${escapeHtml(filters.query)}"
        aria-label="Search exercises" placeholder="Search exercises…" autocomplete="off">
    </div>
    <div class="el-filter-row">
      <label><span class="sr-only">Filter by muscle</span><select id="exLibMuscle">
        <option value="">All muscles</option>${optionsHTML(LIBRARY_FILTERS.muscleGroups, filters.muscleGroup)}
      </select></label>
      <label><span class="sr-only">Filter by movement</span><select id="exLibCategory">
        <option value="">All movements</option>${optionsHTML(LIBRARY_FILTERS.categories, filters.category)}
      </select></label>
      <label><span class="sr-only">Filter by equipment</span><select id="exLibEquipment">
        <option value="">All equipment</option>${optionsHTML(LIBRARY_FILTERS.equipment, filters.equipment)}
      </select></label>
    </div>
    <p id="exLibCount" class="el-result-summary" role="status" aria-live="polite">${escapeHtml(model.countLabel)}</p>
    <div class="el-list" id="exLibList">${rows}${empty}${suggestions}</div>
    ${more}
    <div class="el-custom-row">
      <input type="text" id="exLibNewName" class="el-custom-input" aria-label="New exercise name"
        placeholder="Create your own exercise…" autocomplete="off">
      <button type="button" class="el-custom-add-btn" data-action="ex-lib-create">Create</button>
    </div>
  </div>`;
}

/**
 * Paint the pushed screen. `filters` is owned by the caller (app.js) so the
 * query survives a re-render and Back does not have to remember it.
 * @param {HTMLElement|null} container
 * @param {any} state
 * @param {LibraryFilters} filters
 */
export function paintLibrary(container, state, filters) {
  if (!container) return;
  container.innerHTML = libraryScreenHTML(state, filters);
}

/** Export for the browser check's count assertion (same owner, no re-derivation). */
export function libraryTotal() {
  return countExercises();
}
