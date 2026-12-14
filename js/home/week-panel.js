// @ts-check
// =============================================================================
// SHARED WEEK PANEL (js/home/week-panel.js)
//
// One seven-day calendar model and renderer shared by Home and Train. It
// preserves V2/V7 week contracts:
//   • the athlete's week-start preference and local dates;
//   • today is marked with the accent disc and aria-current="date";
//   • selection is independent (aria-pressed + surface-2);
//   • finished (check), logged/incomplete (filled pip), planned (outlined pip),
//     missed (dashed ring) and rest (dash) are distinct semantic markers;
//   • selecting a date NEVER starts, replaces or commits a workout — it shows
//     dated evidence inline in the week area while Today stays stable.
//
// PURE model + HTML strings. No DOM, no storage, no state mutation.
// =============================================================================
import { addDaysISO, localDayKey, todayKey } from '../dates.js';
import { escapeHtml } from '../util.js';
import { icon } from '../ui/icons.js';
import { buildHomeWeekStrip, weekProgressLabels } from './week-strip.js';
import {
  HOME_WEEK_HISTORY, buildPastWeekView, buildDayRecap, dayRecapHTML, plannedDayHTML,
  weekOffsetLabel, weekRecapHTML,
} from './week-view.js';
import { scheduledDayForDate, movableDay, moveOptions, weekMoves, defaultDateFor, undoMove } from '../schedule/week.js';
import { classifyPlannedSession } from '../workout/completion-policy.js';
import { showToast } from '../toast.js';

export const WEEK_DAYS = Object.freeze(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
export const DAY_SHORT = Object.freeze({ mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' });
export const DAY_FULL = Object.freeze({ mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' });

export const WEEK_MARK_LABEL = Object.freeze({
  finished: 'Finished',
  logged: 'Logged · not finished',
  planned: 'Planned',
  missed: 'Planned · no workout logged',
  rest: 'Rest',
  empty: 'No scheduled session',
});

const DAY_KEYS = WEEK_DAYS;

function shortDate(dateISO) {
  const [y, m, d] = String(dateISO || '').split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(Date.UTC(y, m - 1, d, 12))
    .toLocaleDateString('en-AU', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

function weekdayOf(dateISO, fallbackKey = 'mon') {
  const [y, m, d] = String(dateISO || '').split('-').map(Number);
  if (!y || !m || !d) return fallbackKey;
  const dow = new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();
  return DAY_KEYS[(dow + 6) % 7];
}

function markForCurrentCell(cell, program) {
  if (!program) return 'empty';
  if (cell.done) return cell.finished ? 'finished' : 'logged';
  if (cell.status === 'missed') return 'missed';
  if (cell.planned) return 'planned';
  return 'rest';
}

function titleForCurrentCell(cell, program) {
  if (!program) return 'No scheduled session';
  const blueprint = cell.programDay ? program.days?.[cell.programDay] : null;
  const title = String(blueprint?.title || '').trim();
  if (title) return title;
  if (cell.planned || cell.done) return 'Workout';
  return 'Rest day';
}

function cellAriaLabel({ fullDay, date, title, markLabel, isToday }) {
  return `${fullDay} ${shortDate(date)}, ${title}, ${markLabel}${isToday ? ', today' : ''}`;
}

function findMoveUndo(state, weekStart, date, todayISO) {
  if (!state || !weekStart || !date) return null;
  const moves = weekMoves(state, weekStart);
  for (const [day, movedDate] of Object.entries(moves)) {
    if (!movedDate) continue;
    const defaultDate = defaultDateFor(weekStart, day);
    if (movedDate === date || defaultDate === date) {
      return { day, date: movedDate, defaultDate };
    }
  }
  return null;
}

/**
 * Build the shared week panel model for Home or Train.
 *
 * @param {{
 *   state: any, program?: any, today: string|Date, offset?: number, selectedDate?: string|null,
 *   surface?: 'home'|'train', programLookup?: (id: string) => any, suppressNext?: boolean,
 *   weightUnit?: string, distanceUnit?: string, pastView?: any, strip?: any,
 * }} options
 */
export function buildWeekPanel(options) {
  const {
    state, program = null, today,
    surface = 'home',
    programLookup = undefined,
    suppressNext = false,
  } = options || {};
  const todayISO = localDayKey(today) || localDayKey(new Date());
  const requestedOffset = Math.max(-HOME_WEEK_HISTORY, Math.min(0, Number(options?.offset) || 0));
  const weekStartDay = state?.settings?.weekStartDay === 'sun' ? 'sun' : 'mon';
  const strip = options?.strip || buildHomeWeekStrip({ state, program, days: [...DAY_KEYS], today: todayISO });
  const offset = requestedOffset;
  const pastView = offset < 0
    ? (options?.pastView || buildPastWeekView(state, {
      startISO: addDaysISO(strip.weekStart, offset * 7),
      offset,
      programLookup: programLookup || undefined,
    }))
    : null;

  /** @type {any[]} */
  let cells = [];
  if (pastView) {
    cells = pastView.cells.map((cell) => {
      const mark = cell.done ? (cell.finished ? 'finished' : 'logged') : 'empty';
      const title = cell.done ? (cell.recap?.title || 'Workout') : 'No activity logged';
      const markLabel = cell.done ? WEEK_MARK_LABEL[mark] : 'No activity logged';
      const dayKey = cell.day;
      return {
        day: dayKey,
        label: DAY_SHORT[dayKey] || cell.label,
        fullDay: DAY_FULL[dayKey] || cell.label,
        date: cell.date,
        dayNumber: String(Number(String(cell.date || '').slice(-2)) || ''),
        mark,
        markLabel,
        title,
        status: cell.done ? 'done' : 'rest',
        planned: false,
        moved: false,
        logged: !!cell.logged,
        finished: !!cell.finished,
        isToday: false,
        selected: false,
        disabled: false,
        ariaLabel: cellAriaLabel({
          fullDay: DAY_FULL[dayKey] || cell.label,
          date: cell.date,
          title,
          markLabel,
          isToday: false,
        }),
        raw: cell,
      };
    });
  } else {
    cells = strip.days.map((cell) => {
      const dayKey = cell.day;
      const mark = markForCurrentCell(cell, program);
      const markLabel = WEEK_MARK_LABEL[mark] || WEEK_MARK_LABEL.rest;
      const title = titleForCurrentCell(cell, program);
      const isToday = cell.date === todayISO;
      return {
        day: dayKey,
        label: DAY_SHORT[dayKey] || cell.label,
        fullDay: DAY_FULL[dayKey] || cell.label,
        date: cell.date,
        dayNumber: String(Number(String(cell.date || '').slice(-2)) || ''),
        mark,
        markLabel,
        title,
        status: cell.status,
        planned: !!cell.planned,
        moved: !!cell.moved,
        logged: !!cell.logged,
        finished: !!cell.finished,
        isToday,
        selected: false,
        disabled: false,
        ariaLabel: cellAriaLabel({
          fullDay: DAY_FULL[dayKey] || cell.label,
          date: cell.date,
          title,
          markLabel,
          isToday,
        }),
        raw: cell,
      };
    });
  }

  const hasCell = (date) => !!date && cells.some((cell) => cell.date === date);
  const explicitSelected = hasCell(options?.selectedDate) ? options.selectedDate : null;
  const selectedDate = offset === 0
    ? (explicitSelected || todayISO)
    : (explicitSelected || null);
  for (const cell of cells) cell.selected = !!selectedDate && cell.date === selectedDate;

  const labels = !pastView ? weekProgressLabels(strip) : { logged: '', finished: '' };
  const doneCount = pastView ? pastView.doneCount : 0;
  const counts = pastView
    ? {
      finished: '',
      logged: doneCount ? `${doneCount} day${doneCount === 1 ? '' : 's'}` : 'No training',
      showLogged: true,
      showFinished: false,
    }
    : {
      finished: labels.finished,
      logged: labels.logged,
      showFinished: !!labels.finished,
      showLogged: !(!!labels.finished && strip.loggedCount === strip.finishedCount),
    };

  const nextPlanned = !pastView && program ? strip.nextPlanned : null;
  const nextText = nextPlanned
    ? `Next up: ${DAY_SHORT[weekdayOf(nextPlanned.date, nextPlanned.day)]} ${shortDate(nextPlanned.date)}${nextPlanned.title ? ` · ${nextPlanned.title}` : ''}`
    : (program ? 'No more planned sessions this week' : '');
  const showNext = !pastView && !!nextText && !suppressNext;

  // ── Inline dated detail ───────────────────────────────────────────────────
  const idPrefix = surface === 'train' ? 'train' : '';
  const weightUnit = options?.weightUnit === 'lbs' ? 'lbs' : 'kg';
  const distanceUnit = options?.distanceUnit === 'mi' ? 'mi' : 'km';
  let detailKind = 'none';
  let detailHTML = '';

  if (pastView && !selectedDate) {
    detailKind = 'weekRecap';
    detailHTML = weekRecapHTMLFor(pastView, { weightUnit, distanceUnit }, idPrefix);
  } else if (selectedDate) {
    const cell = cells.find((entry) => entry.date === selectedDate);
    const isCurrent = offset === 0;
    const isTodaySel = isCurrent && selectedDate === todayISO;
    const moveUndo = isCurrent ? findMoveUndo(state, strip.weekStart, selectedDate, todayISO) : null;
    const undoHTML = moveUndo
      ? `<button type="button" class="v7-quiet" data-action="undo-move" data-day="${escapeHtml(moveUndo.day)}" data-week-start="${escapeHtml(strip.weekStart || '')}">Undo move</button>`
      : '';

    if (isCurrent && isTodaySel) {
      detailKind = 'today';
      detailHTML = `<div class="home-week__detail-block week-detail" data-home-date="${escapeHtml(selectedDate)}">
        <p class="week-detail__line small">${escapeHtml(`Today · ${cell?.markLabel || WEEK_MARK_LABEL.rest}`)}</p>
        <strong class="week-detail__title">${escapeHtml(cell?.title || 'Today')}</strong>
        ${undoHTML ? `<div class="week-detail__actions">${undoHTML}</div>` : ''}
      </div>`;
    } else if (isCurrent) {
      const recap = buildDayRecap(state, selectedDate, undefined, programLookup);
      const scheduled = program ? scheduledDayForDate(state, program, selectedDate) : null;
      const markLabel = cell?.markLabel || WEEK_MARK_LABEL.rest;
      if (recap?.hasData) {
        detailKind = 'dayRecap';
        detailHTML = dayRecapHTMLFor({ date: selectedDate, recap }, {
          weightUnit, distanceUnit,
          statusLabel: markLabel,
          backAction: 'home-week-today',
          backLabel: 'Back to today',
        }, idPrefix) + (undoHTML ? `<div class="week-detail__actions">${undoHTML}</div>` : '');
      } else if (scheduled) {
        detailKind = 'planned';
        const blueprint = program?.days?.[scheduled.day] || {};
        const planned = classifyPlannedSession(blueprint);
        const runningOff = state?.settings?.modules?.running === false;
        const gatedRun = surface === 'train' && planned.hasRun && !planned.hasGym && runningOff;
        const isPast = selectedDate < todayISO;
        const movable = !isPast && movableDay(state, program, scheduled.day, strip.weekStart).ok;
        const canMove = movable && moveOptions(state, program, scheduled.day, {
          today: todayISO,
          isDateLogged: (date) => !!buildDayRecap(state, date, undefined, programLookup)?.hasData,
          weekStart: strip.weekStart,
        }).some((choice) => !choice.disabled);
        detailHTML = plannedDayHTMLFor({
          date: selectedDate,
          day: scheduled.day,
          title: blueprint.title || (scheduled.moved ? 'Moved workout' : 'Workout'),
          lifts: blueprint.lifts,
          runs: blueprint.runs,
        }, {
          statusLabel: gatedRun ? 'Running module off' : markLabel,
          surface,
          scheduledDay: gatedRun ? null : scheduled.day,
          canMove,
          moveDay: scheduled.day,
          backAction: 'home-week-today',
          backLabel: 'Back to today',
        }, idPrefix) + (undoHTML ? `<div class="week-detail__actions">${undoHTML}</div>` : '');
      } else {
        detailKind = 'rest';
        detailHTML = `<div class="home-week__detail-block week-detail" data-home-date="${escapeHtml(selectedDate)}">
          <p class="week-detail__line small">${escapeHtml(`${DAY_SHORT[cell?.day || weekdayOf(selectedDate)] || ''} ${shortDate(selectedDate)} · ${markLabel}`)}</p>
          <strong class="week-detail__title">${escapeHtml(cell?.title || 'Rest day')}</strong>
          <div class="week-detail__actions">
            ${undoHTML}
            <button type="button" class="v7-quiet" data-action="home-week-today">Back to today</button>
          </div>
        </div>`;
      }
    } else {
      // A historical date selected inside a previous week: observational only.
      const recap = buildDayRecap(state, selectedDate, undefined, programLookup);
      if (recap?.hasData) {
        detailKind = 'dayRecap';
        detailHTML = dayRecapHTMLFor({ date: selectedDate, recap }, {
          weightUnit, distanceUnit,
          statusLabel: cell?.markLabel || 'Finished',
          backAction: 'home-week-recap',
          backLabel: 'Back to week',
        }) + `<div class="week-detail__actions"><button type="button" class="v7-quiet" data-action="home-week-today">Back to this week</button></div>`;
      } else {
        detailKind = 'empty';
        detailHTML = `<div class="home-week__detail-block week-detail" data-home-date="${escapeHtml(selectedDate)}">
          <p class="week-detail__line small">${escapeHtml(`${DAY_SHORT[cell?.day || weekdayOf(selectedDate)] || ''} ${shortDate(selectedDate)} · No activity logged`)}</p>
          <strong class="week-detail__title">No activity logged</strong>
          <p class="week-detail__meta small">Nothing was logged on this date. Past days are shown exactly as recorded.</p>
          <div class="week-detail__actions">
            <button type="button" class="v7-quiet" data-action="home-week-recap">Back to week</button>
            <button type="button" class="v7-quiet" data-action="home-week-today">Back to this week</button>
          </div>
        </div>`;
      }
    }
  }

  return {
    surface,
    offset,
    label: weekOffsetLabel(offset),
    range: pastView ? pastView.range : (strip.range || 'Your seven-day plan'),
    streak: strip,
    pastView,
    cells,
    counts,
    nextPlanned,
    nextText,
    showNext,
    selectedDate,
    detailKind,
    detailHTML,
    canPrev: offset > -HOME_WEEK_HISTORY,
    canNext: offset < 0,
    weekStart: strip.weekStart,
  };
}

function dayRecapHTMLFor(cell, options, idPrefix) {
  const html = dayRecapHTML(cell, options);
  if (!idPrefix || !html) return html;
  return html.replace(/id="homeDayRecapTitle"/g, `id="${idPrefix}DayRecapTitle"`);
}

function plannedDayHTMLFor(cell, options, idPrefix) {
  const html = plannedDayHTML(cell, options);
  if (!idPrefix || !html) return html;
  return html.replace(/id="homeDayPlanTitle"/g, `id="${idPrefix}DayPlanTitle"`);
}

function weekRecapHTMLFor(view, options, idPrefix) {
  const html = weekRecapHTML(view, options);
  if (!idPrefix || !html) return html;
  return html.replace(/id="homeWeekRecapTitle"/g, `id="${idPrefix}WeekRecapTitle"`);
}

function weekCellHTML(cell) {
  const classes = ['home-week-day', `home-week-day--${escapeHtml(cell.status)}`, `day-mark--${escapeHtml(cell.mark)}`];
  if (cell.isToday) classes.push('is-today');
  if (cell.selected) classes.push('is-selected');
  if (cell.surface === 'train') classes.push('tl-week__day');
  const marker = cell.mark === 'finished' ? icon('check', { size: 14 }) : '';
  return `<button type="button" class="${classes.join(' ')}" data-home-date="${escapeHtml(cell.date || '')}" data-day="${escapeHtml(cell.day)}" data-mark-kind="${escapeHtml(cell.mark)}" aria-label="${escapeHtml(cell.ariaLabel)}" aria-pressed="${cell.selected}"${cell.isToday ? ' aria-current="date"' : ''}>
      <span class="home-week-day__name">${escapeHtml(cell.label)}</span>
      <span class="home-week-day__date">${escapeHtml(cell.dayNumber)}</span>
      <span class="home-week-day__mark" data-mark="${escapeHtml(cell.mark)}" aria-hidden="true">${marker}</span>
    </button>`;
}

/**
 * Render the full inner content of the week rail mount.
 * @param {ReturnType<typeof buildWeekPanel>} panel
 * @param {{ idPrefix?: string }} [options]
 */
export function weekPanelHTML(panel, options = {}) {
  if (!panel) return '';
  const prefix = options.idPrefix || '';
  const id = (name) => (prefix ? `${prefix}${String(name).replace(/^home/, '')}` : name);
  const cells = panel.cells.map((cell) => weekCellHTML({ ...cell, surface: panel.surface })).join('');
  const prevDisabled = panel.canPrev ? '' : 'disabled';
  const nextDisabled = panel.canNext ? '' : 'disabled';
  return `<div class="home-week__rail-inner">
    <div class="home-week__head">
      <div class="home-week__titles">
        <h2 class="home-week__title" id="${id('homeWeekLabel')}">${escapeHtml(panel.label)}</h2>
        <p class="home-week__range" id="${id('homeWeekRange')}">${escapeHtml(panel.range)}</p>
      </div>
      <div class="home-week__nav" role="group" aria-label="Week navigation">
        <button type="button" class="home-week__nav-btn" data-action="home-week-prev" aria-label="Previous week" ${prevDisabled}>${icon('chevron-left', { size: 20 })}</button>
        <button type="button" class="home-week__nav-btn" data-action="home-week-next" aria-label="Next week" ${nextDisabled}>${icon('chevron-right', { size: 20 })}</button>
      </div>
    </div>
    <p class="home-week__meta">
      <span class="home-week__count home-week__count--finished" id="${id('homeWeekFinished')}"${panel.counts.showFinished ? '' : ' hidden'}>${escapeHtml(panel.counts.finished)}</span>
      <span class="home-week__count" id="${id('homeWeekCount')}"${panel.counts.showLogged ? '' : ' hidden'}>${escapeHtml(panel.counts.logged)}</span>
    </p>
    <div class="home-week__days" id="${id('homeWeekDays')}" role="group" aria-label="Week dates">${cells}</div>
    <p class="home-week__next" id="${id('homeWeekNext')}"${panel.showNext ? '' : ' hidden'}>${escapeHtml(panel.showNext ? panel.nextText : '')}</p>
    <div class="home-week__detail" id="${id('homeWeekDetail')}" aria-live="polite">${panel.detailHTML}</div>
  </div>`;
}

// =============================================================================
// In-document week state and interactions (shared by Home and Train).
// Presentation only: never enters appState, an export or a training record.
// =============================================================================
const WEEK_UI = {
  home: { day: null, offset: 0, selectedDate: null },
  train: { day: null, offset: 0, selectedDate: null },
};

/** @param {'home'|'train'} surface */
export function getWeekPanelUi(surface, todayISO = todayKey()) {
  const key = surface === 'train' ? 'train' : 'home';
  const state = WEEK_UI[key];
  if (state.day !== todayISO) {
    state.day = todayISO;
    state.offset = 0;
    state.selectedDate = null;
  }
  return { offset: state.offset, selectedDate: state.selectedDate };
}

/** @param {'home'|'train'} surface */
export function resetWeekPanelUi(surface, todayISO = todayKey()) {
  const key = surface === 'train' ? 'train' : 'home';
  WEEK_UI[key] = { day: todayISO, offset: 0, selectedDate: null };
}

/** @param {'home'|'train'} surface */
export function setWeekPanelUi(surface, patch, todayISO = todayKey()) {
  const key = surface === 'train' ? 'train' : 'home';
  const state = WEEK_UI[key];
  if (state.day !== todayISO) {
    state.day = todayISO;
    state.offset = 0;
    state.selectedDate = null;
  }
  if (patch && typeof patch === 'object') {
    if ('offset' in patch) {
      state.offset = Math.max(-HOME_WEEK_HISTORY, Math.min(0, Number(patch.offset) || 0));
    }
    if ('selectedDate' in patch) {
      state.selectedDate = patch.selectedDate || null;
    }
  }
  return { offset: state.offset, selectedDate: state.selectedDate };
}

const WEEK_ACTIONS = new Set([
  'home-week-prev', 'home-week-next', 'home-week-today', 'home-week-recap',
  'undo-move', 'home-open-day-activity',
]);

let _weekWiring = null;

/**
 * Restore keyboard focus after a week-panel re-render. Prefer the explicit
 * selection/action target; if that control is now disabled or gone, fall back
 * to the selected date cell, the first date cell or the heading.
 * @param {'home'|'train'} surface
 * @param {{ action?: string, date?: string }} [focus]
 */
export function focusWeekPanel(surface, focus = {}) {
  if (typeof document === 'undefined') return;
  const root = document.querySelector(surface === 'train' ? '#trainLanding' : '#view-home');
  if (!root) return;
  let target = null;
  if (focus?.date) {
    target = root.querySelector(`.home-week-day[data-home-date="${String(focus.date).replace(/[^0-9-]/g, '')}"]`);
  }
  if (!target && focus?.action) {
    target = root.querySelector(`[data-action="${String(focus.action).replace(/[^a-z0-9-]/g, '')}"]:not(:disabled)`);
  }
  if (!target || target.hasAttribute?.('disabled')) {
    target = root.querySelector('.home-week-day[aria-pressed="true"]')
      || root.querySelector('.home-week-day')
      || root.querySelector('.home-week__title');
  }
  if (!target) return;
  try { /** @type {HTMLElement} */ (target).focus({ preventScroll: true }); } catch (_) { /* ignore */ }
  const targetEl = /** @type {HTMLElement} */ (target);
  if (targetEl.classList?.contains('home-week-day')) {
    try { targetEl.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) { /* ignore */ }
  }
}

/**
 * Wire the shared week interactions once at boot. Home and Train each supply a
 * render callback; selecting a date, paging weeks and Undo never start, replace
 * or commit a workout by themselves.
 *
 * @param {{
 *   getState: () => any,
 *   programLookup: (id: string) => any,
 *   saveState: (suppress?: boolean) => any,
 *   rerender: (surface: 'home'|'train', focus?: { action?: string, date?: string }) => void,
 * }} deps
 */
export function initWeekPanelInteractions(deps) {
  if (typeof document === 'undefined' || _weekWiring) {
    _weekWiring = deps;
    return;
  }
  _weekWiring = deps;

  const surfaceFor = (target) => {
    if (target?.closest?.('#view-home')) return 'home';
    if (target?.closest?.('#trainLanding')) return 'train';
    return null;
  };

  document.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement|null} */ (event.target instanceof Element ? event.target : null);
    if (!target) return;
    const surface = surfaceFor(target);
    if (!surface) return;
    const today = todayKey();

    const actionEl = target.closest('[data-action]');
    const action = actionEl?.getAttribute('data-action') || '';
    const cell = target.closest('.home-week-day[data-home-date]');

    if (cell && !cell.hasAttribute('disabled')) {
      const date = cell.getAttribute('data-home-date');
      if (!date) return;
      event.preventDefault();
      setWeekPanelUi(surface, { selectedDate: date === today && getWeekPanelUi(surface, today).offset === 0 ? null : date }, today);
      deps.rerender(surface, { date });
      return;
    }
    if (!action || !WEEK_ACTIONS.has(action)) return;
    if (action === 'home-open-day-activity') {
      const date = actionEl?.getAttribute('data-date');
      if (!date) return;
      event.preventDefault();
      document.dispatchEvent(new CustomEvent('app:open-activities', { detail: { date, trigger: actionEl } }));
      return;
    }
    event.preventDefault();
    const current = getWeekPanelUi(surface, today);
    if (action === 'home-week-prev') {
      setWeekPanelUi(surface, { offset: current.offset - 1, selectedDate: null }, today);
      deps.rerender(surface, { action });
    } else if (action === 'home-week-next') {
      setWeekPanelUi(surface, { offset: current.offset + 1, selectedDate: null }, today);
      deps.rerender(surface, { action });
    } else if (action === 'home-week-today') {
      setWeekPanelUi(surface, { offset: 0, selectedDate: null }, today);
      deps.rerender(surface, { date: today });
    } else if (action === 'home-week-recap') {
      setWeekPanelUi(surface, { selectedDate: null }, today);
      deps.rerender(surface, { action: 'home-week-recap' });
    } else if (action === 'undo-move') {
      const state = deps.getState?.();
      const day = actionEl?.getAttribute('data-day') || '';
      const weekStart = actionEl?.getAttribute('data-week-start') || '';
      if (!state || !day || !weekStart) return;
      const undone = undoMove(state, day, weekStart, null);
      if (!undone) { showToast('The move could not be undone', true); return; }
      deps.saveState?.(true);
      try { document.dispatchEvent(new CustomEvent('app:training-changed')); } catch (_) { /* no DOM */ }
      deps.rerender(surface, { date: defaultDateFor(weekStart, day) || today });
      showToast('Workout move undone');
    }
  });
}

