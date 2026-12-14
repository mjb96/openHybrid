// @ts-check
// =============================================================================
// CUSTOMIZE SHEET (js/ui/customize-sheet.js)
//
// One bottom sheet for Home and Progress section visibility. Changes apply to
// the live state immediately; the caller re-renders the surface behind the
// sheet.
//
// Progress rows come from `analytics/progress-sections.js`: every top-level
// section has a toggle, a fixed right-hand reorder column and an Open chevron;
// its detail switches are indented underneath. Hiding a section only removes it
// from the Overview — the row stays here and Open still reaches it.
// =============================================================================
import { cardsFor, homePreviewDensity, isCardVisible, moveCard, orderedCards, resetSurface, restoreHomePreviewDensity, setCardVisible, setHomePreviewDensity, subCardsFor } from './customize.js';
import {
  progressSection, progressSectionModuleOff, progressSectionSubtitle,
} from '../analytics/progress-sections.js';
import { openManagedModal, closeManagedModal } from './modal-stack.js';
import { showToast } from '../toast.js';

let _getState = null;
let _save = null;
let _onChange = null;
/** @type {'home'|'progress'} */
let _surface = 'home';
let _initialized = false;

const TITLES = { home: 'Customize Home', progress: 'Customize Progress' };
const SUBTITLES = {
  home: 'Hide cards you do not use. Safety flags, Today and navigation stay visible.',
  progress: 'Show, hide and reorder what\'s on Progress.',
};

function elements() {
  return {
    sheet: document.getElementById('customizeSheet'),
    list: document.getElementById('customizeList'),
    title: document.getElementById('customizeTitle'),
    sub: document.getElementById('customizeSub'),
  };
}

/**
 * One Progress row. The reorder column, the Open chevron and the switch occupy
 * fixed grid tracks, so the arrows land on the same x on every row.
 */
function progressRow(card, { sub = false, order = null } = {}) {
  const state = _getState?.();
  const section = sub ? null : progressSection(card.id);
  const moduleOff = !sub && progressSectionModuleOff(state, card.id);
  const visible = !moduleOff && isCardVisible(state?.settings, _surface, card.id);
  const note = sub
    ? card.note
    : (section ? progressSectionSubtitle(section) : card.note);
  const status = moduleOff ? '<span class="customize-row__status">module off</span>' : '';

  const orderCell = order
    ? `<div class="customize-order">
        <button type="button" class="customize-order__btn" data-customize-move="${card.id}" data-dir="-1"
          aria-label="Move ${card.label} up" ${order.first ? 'disabled' : ''}>↑</button>
        <button type="button" class="customize-order__btn" data-customize-move="${card.id}" data-dir="1"
          aria-label="Move ${card.label} down" ${order.last ? 'disabled' : ''}>↓</button>
      </div>`
    : '<span class="customize-order customize-order--empty" aria-hidden="true"></span>';

  const routeId = section?.routeId;
  const openCell = sub
    ? '<span class="customize-row__open customize-row__open--empty" aria-hidden="true"></span>'
    : routeId
      ? `<button type="button" class="customize-row__open" data-action="open-analytics"
          data-context="${routeId}" data-parent-context="hub" data-customize-open
          aria-label="Open ${card.label}" ${moduleOff ? 'disabled' : ''}>›</button>`
      : `<button type="button" class="customize-row__open" data-action="customize-reveal-section"
          data-section="${card.id}" aria-label="Open ${card.label}" ${moduleOff ? 'disabled' : ''}>›</button>`;

  return `<div class="customize-row customize-row--progress${sub ? ' customize-row--sub' : ''}">
    <div class="customize-row__copy">
      <span class="customize-row__label">${card.label}</span>
      <span class="customize-row__note">${note}${status ? ` · ${status}` : ''}</span>
    </div>
    ${orderCell}
    ${openCell}
    <label class="s-switch${moduleOff ? ' is-disabled' : ''}"${moduleOff ? ' aria-disabled="true"' : ''}>
      <input type="checkbox" data-customize-card="${card.id}" ${visible ? 'checked' : ''} ${moduleOff ? 'disabled' : ''} aria-label="Show ${card.label}">
      <span class="s-switch__track"></span>
    </label>
  </div>`;
}

function homeRow(card) {
  const state = _getState?.();
  const visible = isCardVisible(state?.settings, _surface, card.id);
  return `<div class="customize-row">
    <div class="customize-row__copy">
      <span class="customize-row__label">${card.label}</span>
      <span class="customize-row__note">${card.note}</span>
    </div>
    <label class="s-switch">
      <input type="checkbox" data-customize-card="${card.id}" ${visible ? 'checked' : ''} aria-label="Show ${card.label}">
      <span class="s-switch__track"></span>
    </label>
  </div>`;
}

/**
 * The Home preview density choice. Sits above the card-visibility switches; a
 * stacked label/control at narrow widths and large text so the two options never
 * collide. Saving on selection uses the same local Customize Home adapter.
 */
function homePreviewRow() {
  const density = homePreviewDensity(_getState?.()?.settings);
  return `<div class="customize-row customize-row--preview">
    <label class="customize-row__copy" for="customizePreviewDensity">
      <span class="customize-row__label">Home preview</span>
      <span class="customize-row__note">How many exercises show before expanding</span>
    </label>
    <select id="customizePreviewDensity" class="customize-preview-select" data-customize-density aria-label="Home preview">
      <option value="standard" ${density === 'standard' ? 'selected' : ''}>Standard · 3 exercises</option>
      <option value="compact" ${density === 'compact' ? 'selected' : ''}>Compact · 2 exercises</option>
    </select>
    <p class="customize-preview-error" data-diagnostic="previewDensity" role="alert" hidden>Couldn’t save Home preview.</p>
  </div>`;
}

function render() {
  const { sheet, list, title, sub } = elements();
  if (!sheet || !list) return;
  const state = _getState?.();
  const cards = cardsFor(_surface);
  if (title) title.textContent = TITLES[_surface] || 'Customize';
  if (sub) sub.textContent = SUBTITLES[_surface] || SUBTITLES.home;

  if (_surface === 'progress') {
    // Bands in the athlete's order, each followed by its own detail switches.
    const ordered = orderedCards('progress', state?.settings);
    list.innerHTML = ordered.map((card, index) => progressRow(card, {
      order: { first: index === 0, last: index === ordered.length - 1 },
    }) + subCardsFor(card.id).map((detail) => progressRow(detail, { sub: true })).join('')).join('');
  } else {
    list.innerHTML = homePreviewRow() + cards.map(homeRow).join('');
  }
}

/** @param {'home'|'progress'} surface */
export function openCustomizeSheet(surface = 'home') {
  const { sheet } = elements();
  if (!sheet || !_getState) return;
  _surface = surface === 'progress' ? 'progress' : 'home';
  render();
  sheet.classList.add('active');
  document.getElementById('customizeBackdrop')?.classList.add('active');
  openManagedModal(sheet, { initialFocus: '#customizeSheet .sheet-close-btn' });
}

export function closeCustomizeSheet() {
  const { sheet } = elements();
  if (!sheet) return;
  sheet.classList.remove('active');
  document.getElementById('customizeBackdrop')?.classList.remove('active');
  closeManagedModal(sheet);
}

function handleChange(target) {
  const id = target?.getAttribute?.('data-customize-card');
  if (!id || !_getState) return;
  const state = _getState();
  setCardVisible(state.settings, _surface, id, !!target.checked);
  _save?.(true);
  _onChange?.(_surface);
}

async function handleDensityChange(target) {
  const value = target?.value === 'compact' ? 'compact' : 'standard';
  const state = _getState?.();
  if (!state) return;
  const sheet = target.closest('#customizeSheet');
  const error = sheet?.querySelector('[data-diagnostic="previewDensity"]') || elements().list?.querySelector('[data-diagnostic="previewDensity"]');
  const previous = state.settings?.ui?.home?.previewDensity;
  if (error) error.hidden = true;
  setHomePreviewDensity(state.settings, value);
  let saved = false;
  try {
    const result = await Promise.resolve(_save?.(true));
    saved = result !== false;
  } catch (_) { saved = false; }
  if (!saved) {
    restoreHomePreviewDensity(state.settings, previous);
    if (target) target.value = homePreviewDensity(state.settings);
    if (error) error.hidden = false;
    showToast('Couldn’t save Home preview', true);
    // Restore the surface behind the sheet to the prior saved choice.
    _onChange?.(_surface);
    return;
  }
  // Re-render Home behind the sheet; the sheet and this control (focus) are
  // left in place so the selected option stays under the pointer.
  _onChange?.(_surface);
}

async function handleReset() {
  const state = _getState?.();
  if (!state) return;
  const surface = _surface;
  const beforeUi = state.settings?.ui ? JSON.parse(JSON.stringify(state.settings.ui)) : {};
  resetSurface(state.settings, surface);
  let saved = false;
  try {
    const result = await Promise.resolve(_save?.(true));
    saved = result !== false;
  } catch (_) { saved = false; }
  if (!saved) {
    if (state.settings) state.settings.ui = beforeUi;
    showToast('Couldn’t save changes', true);
    render();
    _onChange?.(surface);
    return;
  }
  render();
  _onChange?.(surface);
}

/**
 * Open a section that has no detail screen (Pulse, Balance): reveal it on the
 * Overview and scroll to it. A hidden section is still reachable from here,
 * which is what makes "hidden" different from "deleted".
 * @param {string} id
 */
function revealSection(id) {
  const state = _getState?.();
  if (!state) return;
  setCardVisible(state.settings, 'progress', id, true);
  _save?.(true);
  closeCustomizeSheet();
  _onChange?.('progress');
  setTimeout(() => {
    try {
      document.querySelector(`#analytics-hub [data-band="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (_) { /* no-op in a non-browser test shell */ }
  }, 60);
}

/** Wire once at boot. */
export function initCustomizeSheet(getStateFn, saveFn, onChangeFn) {
  _getState = getStateFn;
  _save = saveFn;
  _onChange = onChangeFn;
  if (_initialized) return;
  _initialized = true;

  document.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement|null} */ (event.target instanceof Element ? event.target.closest('[data-action], [data-customize-move]') : null);
    if (!target) return;
    const action = target.getAttribute('data-action') || (target.hasAttribute('data-customize-move') ? 'move-customize' : null);
    if (action === 'move-customize') {
      target.setAttribute('data-customize-id', target.getAttribute('data-customize-move') || '');
      target.setAttribute('data-customize-dir', target.getAttribute('data-dir') || '-1');
    }
    if (action === 'open-customize') {
      openCustomizeSheet(target.getAttribute('data-surface') === 'progress' ? 'progress' : 'home');
    } else if (action === 'close-customize') {
      closeCustomizeSheet();
    } else if (action === 'reset-customize') {
      handleReset();
    } else if (action === 'customize-reveal-section') {
      revealSection(target.getAttribute('data-section') || '');
    } else if (action === 'move-customize') {
      const id = target.getAttribute('data-customize-id') || '';
      const direction = Number(target.getAttribute('data-customize-dir')) === 1 ? 1 : -1;
      const state = _getState?.();
      if (state && id) {
        moveCard(state.settings, id, direction);
        _save?.(true);
        render();
        _onChange?.(_surface);
      }
    }
    // An Open chevron with a real route lets the app router navigate. Close the
    // sheet first; the event continues to bubble to app.js's delegated handler.
    if (target.hasAttribute('data-customize-open')) closeCustomizeSheet();
  });

  document.addEventListener('change', (event) => {
    const target = /** @type {HTMLElement|null} */ (event.target instanceof Element ? event.target.closest('[data-customize-card], [data-customize-density]') : null);
    if (!target) return;
    if (target.hasAttribute('data-customize-density')) handleDensityChange(target);
    else handleChange(target);
  });
}
