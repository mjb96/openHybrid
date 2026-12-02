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
//
// `paintLibrary` is the one full paint (opening the screen). Search, filters,
// Show more and Create use `updateLibrary`, which replaces only the count,
// rows and paging control — replacing the whole screen on every keystroke
// destroyed the input's focus and caret.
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

/** @param {Partial<LibraryFilters>|null|undefined} filters @returns {LibraryFilters} */
function normaliseFilters(filters) {
  return { ...emptyLibraryFilters(), ...(filters || {}) };
}

function optionsHTML(entries, selected) {
  return entries.map(([id, label]) =>
    `<option value="${escapeHtml(id)}"${id === selected ? ' selected' : ''}>${escapeHtml(String(label))}</option>`).join('');
}

function bestLabel(state, name) {
  if (!isE1rmExercise(name)) return '';
  const stat = exerciseStatForName(state?.exerciseStats, name);
  const best = Math.max(Number(stat?.allTimeMax) || 0, Number(stat?.legacyMax) || 0);
  return best ? `<span class="el-pr">${Math.round(best)}${escapeHtml(weightUnitLabel(state))} PR</span>` : '';
}

/**
 * One row. The name is the row's action (open the guide); the star and the
 * badges are siblings, so a tap cannot land on two things.
 */
function rowHTML(state, item) {
  const name = item.name || item;
  const meta = item.custom
    ? 'Custom exercise'
    : `${equipmentLabel(item.equipment?.[0] || '') || '—'} · ${(item.movement || '').replaceAll('_', ' ')}`;
  return `<div class="el-exercise-row">
    <button type="button" class="el-chip tactile-scale" data-action="el-info" data-exname="${escapeHtml(name)}">
      <span class="el-chip-copy"><strong>${escapeHtml(name)}</strong><small>${escapeHtml(meta)}</small></span>${bestLabel(state, name)}
    </button>
    ${favouriteStarHTML(state, name, { action: 'ex-lib-favourite' })}
  </div>`;
}

function customSectionHTML(state, model) {
  if (!model.custom.length) return '';
  return `<div class="el-cat-label">Your exercises · ${model.customTotal}</div>`
    + model.custom.map((name) => rowHTML(state, { name, custom: true })).join('');
}

function suggestionsHTML(state, model) {
  if (!model.suggestions.length) return '';
  const query = model.filters.query.trim();
  return `<div class="el-cat-label">No exact match${query ? ` for “${escapeHtml(query)}”` : ''}. These come close:</div>`
    + model.suggestions.map((item) => rowHTML(state, item)).join('');
}

function emptyHTML(model) {
  if (model.all || model.suggestions.length) return '';
  return model.filtered
    ? '<div class="el-empty">No matches. Try another search or clear a filter.</div>'
    : '<div class="el-empty">No exercises in the library yet.</div>';
}

function listHTML(state, model) {
  return customSectionHTML(state, model)
    + model.items.map((item) => rowHTML(state, item)).join('')
    + emptyHTML(model)
    + suggestionsHTML(state, model);
}

/** The paging control. It names the real number of rows this tap adds. */
function moreHTML(model) {
  if (!model.hasMore) return '';
  const more = Math.max(1, Number(model.nextPageSize) || model.pageSize);
  return `<button type="button" class="el-show-more" data-action="ex-lib-more"
    aria-label="Show ${more} more exercise${more === 1 ? '' : 's'} (${model.shown} of ${model.all} shown)">
    Show ${more} more
  </button>`;
}

/**
 * @param {any} state
 * @param {Partial<LibraryFilters>} [filters]
 */
export function libraryScreenHTML(state, filters) {
  const f = normaliseFilters(filters);
  const model = buildLibraryModel(state, f);

  return `<div class="library-screen">
    <header class="library-head">
      <button type="button" class="subview-back-btn" data-action="back-to-train-landing" aria-label="Back to Train">
        <span class="subview-back-arrow" aria-hidden="true">←</span><span class="subview-back-label">Back to Train</span>
      </button>
      <h1 class="library-title">Exercises</h1>
      <p class="library-sub">${model.libraryCount.toLocaleString('en-AU')} in the library · ${model.reviewedCount} with a form guide</p>
    </header>
    <div class="el-search-wrap">
      <input type="search" id="exLibSearch" class="el-search" value="${escapeHtml(f.query)}"
        aria-label="Search exercises" placeholder="Search…" autocomplete="off"
        enterkeyhint="search" autocapitalize="none" spellcheck="false">
    </div>
    <div class="el-filter-row">
      <label><span class="sr-only">Filter by muscle</span><select id="exLibMuscle" aria-label="Filter by muscle">
        <option value="">All muscles</option>${optionsHTML(LIBRARY_FILTERS.muscleGroups, f.muscleGroup)}
      </select></label>
      <label><span class="sr-only">Filter by movement</span><select id="exLibCategory" aria-label="Filter by movement">
        <option value="">All movements</option>${optionsHTML(LIBRARY_FILTERS.categories, f.category)}
      </select></label>
      <label><span class="sr-only">Filter by equipment</span><select id="exLibEquipment" aria-label="Filter by equipment">
        <option value="">All equipment</option>${optionsHTML(LIBRARY_FILTERS.equipment, f.equipment)}
      </select></label>
    </div>
    <p id="exLibCount" class="el-result-summary" role="status" aria-live="polite">${escapeHtml(model.countLabel)}</p>
    <div class="el-list" id="exLibList">${listHTML(state, model)}</div>
    <div id="exLibMore">${moreHTML(model)}</div>
    <div class="el-custom-row">
      <input type="text" id="exLibNewName" class="el-custom-input" aria-label="New exercise name"
        placeholder="New exercise…" autocomplete="off" enterkeyhint="done">
      <button type="button" class="el-custom-add-btn" data-action="ex-lib-create" aria-label="Create custom exercise">Create</button>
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

/**
 * Repaint the mutable middle of the screen without touching the search field,
 * the filter selects or the Create input. Keeps the caret, the keyboard and the
 * athlete's place.
 * @param {HTMLElement|null} container
 * @param {any} state
 * @param {Partial<LibraryFilters>} filters
 * @param {{ focusSelector?: string, focusName?: string }} [options]
 */
export function updateLibrary(container, state, filters, options = {}) {
  if (!container) return;
  const f = normaliseFilters(filters);
  const model = buildLibraryModel(state, f);

  const count = container.querySelector('#exLibCount');
  if (count) count.textContent = model.countLabel;

  const list = container.querySelector('#exLibList');
  if (list) list.innerHTML = listHTML(state, model);

  const more = container.querySelector('#exLibMore');
  if (more) more.innerHTML = moreHTML(model);

  if (options.focusName) {
    const wanted = options.focusName;
    const row = [...container.querySelectorAll('[data-action="el-info"][data-exname]')]
      .find((node) => node.getAttribute('data-exname') === wanted);
    if (row instanceof HTMLElement) row.focus();
  } else if (options.focusSelector) {
    const target = container.querySelector(options.focusSelector);
    if (target instanceof HTMLElement) target.focus();
    else {
      const search = container.querySelector('#exLibSearch');
      if (search instanceof HTMLElement) search.focus();
    }
  }
}

/** Export for the browser check's count assertion (same owner, no re-derivation). */
export function libraryTotal() {
  return countExercises();
}
