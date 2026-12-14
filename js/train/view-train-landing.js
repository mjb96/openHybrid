// @ts-check
// =============================================================================
// TRAIN LANDING VIEW (js/train/view-train-landing.js) — V7
//
// Train shares Home's session-sheet renderer, session-preview owner and week
// panel. Layout: title + local date → session sheet with equipment context →
// Choose another workout → week and selected scheduled date → quiet quick
// starts → Exercise library → recent activities and History. At wide widths the
// week and quick starts sit in the side column, with Choose another workout
// directly below the session sheet in the main column.
// Presentation only — every value comes from buildTrainLanding.
// =============================================================================

import { esc } from '../analytics/views/screen-kit.js';
import { icon } from '../ui/icons.js';
import { todayCardHTML } from '../home/today-card.js';
import { observeWeekRail, weekPanelHTML } from '../home/week-panel.js';

let _trainExpanded = false;
let _trainExpandedDate = null;

function fullDateLabel(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(Date.UTC(y, m - 1, d, 12))
    .toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
}

function todayDateISO(model) {
  const todayCell = model?.week?.days?.find((cell) => cell.isToday);
  if (todayCell?.date) return todayCell.date;
  return '';
}

function secondaryHTML(today) {
  const secondary = today?.secondary;
  if (!secondary) return '';
  if (secondary.action === today.primary?.action && secondary.action === 'open-program-workout-picker') return '';
  const attrs = [
    `data-action="${esc(secondary.action)}"`,
    secondary.target ? `data-target="${esc(secondary.target)}"` : '',
    secondary.day ? `data-day="${esc(secondary.day)}"` : '',
    secondary.date ? `data-date="${esc(secondary.date)}"` : '',
  ].filter(Boolean).join(' ');
  return `<div class="v7-alt-links"><button type="button" class="v7-quiet tl-today__secondary" ${attrs}>${esc(secondary.label)} ${icon('chevron-right', { size: 16 })}</button></div>`;
}

function quickStartHTML(actions) {
  if (!actions?.length) return '';
  return `<section class="tl-section v7-train-tools" aria-labelledby="trainQuickStartTitle">
    <h2 id="trainQuickStartTitle" class="v7-support-title tl-section__title">Quick start</h2>
    <div class="tl-quick v7-quick-start">
      ${actions.map((item) => `<button type="button" class="tl-quick__item v7-quick-link" data-action="${esc(item.action)}" aria-label="${esc(item.hint)}">
        <span class="tl-quick__icon v7-quick-link__icon">${icon(item.icon, { size: 20 })}</span>
        <span class="tl-quick__label">${esc(item.label)}</span>
      </button>`).join('')}
    </div>
  </section>`;
}

function libraryHTML() {
  return `<section class="tl-section v7-train-library" aria-labelledby="trainLibraryTitle">
    <h2 id="trainLibraryTitle" class="v7-support-title">Exercise library</h2>
    <button type="button" class="v7-row v7-row--button tl-section__more tl-library-row" data-action="open-exercise-library">
      <span class="v7-row__icon" aria-hidden="true">${icon('book', { size: 20 })}</span>
      <span class="v7-row__copy"><strong>Exercise library</strong><small>Find a lift or view technique</small></span>
      <span class="v7-row__arrow" aria-hidden="true">${icon('chevron-right', { size: 16 })}</span>
    </button>
  </section>`;
}

function recentHTML(recent) {
  if (!recent?.length) {
    return `<section class="tl-section tl-recent-section" aria-labelledby="trainRecentTitle">
      <div class="v7-section-head"><h2 id="trainRecentTitle" class="v7-support-title">Recent</h2><button type="button" class="v7-quiet tl-section__more" data-action="open-activities">History ${icon('chevron-right', { size: 16 })}</button></div>
      <p class="v7-empty-line small">No dated activities yet. Logged workouts and runs appear here.</p>
    </section>`;
  }
  return `<section class="tl-section tl-recent-section" aria-labelledby="trainRecentTitle">
    <div class="v7-section-head"><h2 id="trainRecentTitle" class="v7-support-title">Recent</h2><button type="button" class="v7-quiet tl-section__more" data-action="open-activities">History ${icon('chevron-right', { size: 16 })}</button></div>
    ${recent.map((row) => `<button type="button" class="tl-recent__row v7-row v7-row--button" data-action="open-activity-detail" data-activity-id="${esc(row.id)}">
      <span class="v7-row__icon" aria-hidden="true">${icon(row.kind === 'run' ? 'run' : 'dumbbell', { size: 20 })}</span>
      <span class="v7-row__copy tl-recent__body">
        <strong class="tl-recent__title">${esc(row.title)}</strong>
        <small class="tl-recent__meta">${esc(row.dateLabel)}${row.subtitle ? ` · ${esc(row.subtitle)}` : ''}</small>
      </span>
      <span class="v7-row__arrow tl-recent__arrow" aria-hidden="true">${icon('chevron-right', { size: 16 })}</span>
    </button>`).join('')}
  </section>`;
}

function toggleTrainSheet(container, button) {
  const card = button.closest('.today-card');
  if (!card || !card.classList.contains('is-collapsible')) return false;
  const expanded = card.classList.contains('is-collapsed');
  _trainExpanded = !!expanded;
  card.classList.toggle('is-collapsed', !_trainExpanded);
  for (const control of card.querySelectorAll('[data-action="toggle-today-card"]')) {
    control.setAttribute('aria-expanded', String(_trainExpanded));
  }
  if (!_trainExpanded && button.getBoundingClientRect().top < 0) {
    try { button.scrollIntoView({ block: 'nearest' }); } catch (_) { /* ignore */ }
  }
  const status = container.querySelector('.v7-week-status');
  if (status) status.textContent = _trainExpanded ? 'All exercises shown' : 'Exercise preview collapsed';
  return true;
}

/**
 * @param {HTMLElement|null} container
 * @param {ReturnType<import('./train-landing.js').buildTrainLanding>} model
 */
export function renderTrainLanding(container, model) {
  if (!container || !model) return;
  const dateISO = todayDateISO(model);
  if (_trainExpandedDate !== dateISO) {
    _trainExpandedDate = dateISO;
    _trainExpanded = false;
  }
  const today = model.today;
  const expanded = (today.state === 'ready') && _trainExpanded;
  const sheet = todayCardHTML(today, {
    surface: 'train',
    expanded,
    previewDensity: 'standard',
  });
  const weekHtml = model.weekPanel
    ? weekPanelHTML(model.weekPanel)
    : '';
  container.innerHTML = `
    <header class="tl-head v7-header">
      <h1 class="tl-title">Train</h1>
    </header>
    <div class="v7-context"><strong id="trainDateLabel">${esc(fullDateLabel(dateISO))}</strong></div>
    <div class="v7-layout-wrap">
    <div class="v7-layout">
      <div class="v7-session-col">
        <div class="tl-today-mount">${sheet}</div>
        ${secondaryHTML(today)}
      </div>
      <aside class="v7-aside-col" aria-label="Schedule and quick starts">
        <section class="home-week v7-week" id="trainWeek" aria-labelledby="trainWeekLabel">
          <div class="home-week__rail" id="trainWeekRail">${weekHtml}</div>
        </section>
        ${quickStartHTML(model.quickStart)}
      </aside>
      <div class="v7-tail-col">
        ${libraryHTML()}
        ${recentHTML(model.recent)}
      </div>
    </div>
    </div>
    <span class="v7-week-status sr-only" role="status" aria-live="polite"></span>`;

  observeWeekRail(container);

  container.onclick = (event) => {
    const target = /** @type {HTMLElement|null} */ (event.target instanceof Element ? event.target : null);
    const toggle = target?.closest?.('[data-action="toggle-today-card"]');
    if (toggle) {
      event.preventDefault();
      toggleTrainSheet(container, toggle);
    }
  };
}
