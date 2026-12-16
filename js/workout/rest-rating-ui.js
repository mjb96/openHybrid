// @ts-check
// =============================================================================
// REST RATING UI (C4) — the quiet in-dock "Rate set N" / value + "Edit" action
// and its inline effort scale.
//
// The panel is deliberately non-modal inside the rest dock: the clock keeps
// running and stays legible, and Pause / adjust / Skip remain usable while the
// athlete chooses. It keeps the dock's measured clearance in sync and follows
// the same history owner as sheets so browser/Android Back dismisses it.
// Writing happens only through set-mutations.rateRestSet(), which revalidates
// exact workout/set identity before changing the one set's effort fields.
// =============================================================================
import {
  getState,
  getSelectedDay,
  workoutContextReady,
} from './context.js';
import { activeWorkoutDay, activeWorkoutWeekKey } from './one-off-session.js';
import { workoutSessionKey } from './session-identity.js';
import {
  getRestId,
  getRestSource,
  invalidateRestSource,
  isRestTimerActive,
  refreshRestDockLayout,
  restBelongsToSession,
  restHasKnownSession,
  subscribeRestTimer,
} from '../timers.js';
import {
  resolveRestRatingSource,
  restRatingSelectedValue,
} from './rest-rating.js';
import { rateRestSet } from './set-mutations.js';
import { modalStackDepth } from '../ui/modal-stack.js';
import { pushNavigation, retireNavigation } from '../navigation/history.js';

/** @type {{ source: any, restId: string|null, returnFocus: any, saving: boolean } | null} */
let _open = null;
/** @type {any} */
let _history = null;
let _initialized = false;
let _scaleBuilt = false;

function activeWorkoutKey(state) {
  if (!state) return '';
  const weekKey = activeWorkoutWeekKey(state);
  const day = activeWorkoutDay(state, getSelectedDay());
  return workoutSessionKey(state, weekKey, day) || '';
}

function ensureScale() {
  if (_scaleBuilt) return;
  const scale = document.getElementById('restRatingScale');
  const setOptions = document.getElementById('setSheetRir');
  if (!scale || !setOptions) return;
  for (const option of setOptions.querySelectorAll('button[data-rir]')) {
    const button = /** @type {HTMLButtonElement} */ (option.cloneNode(true));
    button.dataset.action = 'pick-rest-rating';
    button.setAttribute('aria-pressed', 'false');
    button.classList.remove('is-active');
    scale.appendChild(button);
  }
  _scaleBuilt = true;
}

function currentRestResolution() {
  if (!workoutContextReady() || !isRestTimerActive()) return null;
  const state = getState();
  if (!state) return null;
  const source = getRestSource();
  if (!source) return null;
  if (!restHasKnownSession() || !restBelongsToSession(activeWorkoutKey(state))) return null;
  const resolved = resolveRestRatingSource(state, source);
  return resolved.ok ? resolved : null;
}

function updateScaleSelection(resolved) {
  const scale = document.getElementById('restRatingScale');
  if (!scale) return;
  const selected = restRatingSelectedValue(resolved.set);
  scale.querySelectorAll('[data-rir]').forEach((button) => {
    const value = Number(button.getAttribute('data-rir'));
    const active = selected != null && Number.isFinite(value) && value === selected;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function setRatingError(message) {
  const error = document.getElementById('restRatingError');
  if (!error) return;
  const wasHidden = !!error.hidden;
  error.textContent = message || '';
  error.hidden = !message;
  if (wasHidden !== !!error.hidden) refreshRestDockLayout();
}

function paintControl(resolved, panelOpen) {
  const row = document.getElementById('restRatingRow');
  const valueEl = document.getElementById('restRatingValue');
  const button = document.getElementById('restRateBtn');
  if (!row || !valueEl || !button) return false;
  const before = [
    row.hidden,
    valueEl.hidden,
    valueEl.textContent,
    button.textContent,
    button.getAttribute('aria-label'),
    button.getAttribute('aria-expanded'),
  ].join('\u0000');
  row.hidden = false;
  const value = resolved.value || '';
  valueEl.textContent = value;
  valueEl.hidden = !value;
  const setNumber = resolved.setNumber;
  if (value) {
    button.textContent = 'Edit';
    button.setAttribute('aria-label', `Edit rating for set ${setNumber}`);
  } else {
    button.textContent = `Rate set ${setNumber}`;
    button.setAttribute('aria-label', `Rate set ${setNumber}`);
  }
  button.setAttribute('aria-expanded', panelOpen ? 'true' : 'false');
  const after = [
    row.hidden,
    valueEl.hidden,
    valueEl.textContent,
    button.textContent,
    button.getAttribute('aria-label'),
    button.getAttribute('aria-expanded'),
  ].join('\u0000');
  return before !== after;
}

function hideControl() {
  const row = document.getElementById('restRatingRow');
  const valueEl = document.getElementById('restRatingValue');
  const button = document.getElementById('restRateBtn');
  if (!row || !valueEl || !button) return false;
  const wasHidden = !!row.hidden;
  const hadValue = !valueEl.hidden || valueEl.textContent !== '';
  row.hidden = true;
  valueEl.textContent = '';
  valueEl.hidden = true;
  button.setAttribute('aria-expanded', 'false');
  button.textContent = 'Rate set';
  button.setAttribute('aria-label', 'Rate set');
  return !wasHidden || hadValue;
}

/**
 * Refresh the dock's rating action from the exact rest source and current
 * state. Safe to call after any mutation/render/input; only schedules dock
 * layout when its painted state changed.
 */
export function syncRestRatingControl() {
  initRestRatingUI();
  const row = document.getElementById('restRatingRow');
  const button = document.getElementById('restRateBtn');
  if (!row || !button) return false;
  const state = workoutContextReady() ? getState() : null;
  const restActive = isRestTimerActive();
  const ownsSession = restActive && restHasKnownSession()
    && restBelongsToSession(activeWorkoutKey(state));
  if (_open) {
    if (!restActive || !ownsSession) {
      closeRestRating({ restoreFocus: false });
    } else {
      const resolved = state && getRestSource()
        ? resolveRestRatingSource(state, _open.source)
        : { ok: false, reason: 'changed' };
      if (resolved.ok) {
        const changed = paintControl(resolved, true);
        updateScaleSelection(resolved);
        setRatingError('');
        if (changed) refreshRestDockLayout();
        return true;
      }
      invalidateRestSource();
      button.setAttribute('aria-expanded', 'true');
      const reason = /** @type {any} */ (resolved).reason;
      setRatingError(
        reason === 'missing'
          ? 'That set is no longer available. Close and rate it from Set options.'
          : reason === 'session'
            ? 'This workout changed. Close and rate it from Set options.'
            : 'That set changed. Close and rate it from Set options.',
      );
      return false;
    }
  }
  const source = ownsSession ? getRestSource() : null;
  const resolved = state && source ? resolveRestRatingSource(state, source) : { ok: false, reason: 'missing' };
  if (resolved.ok) {
    const changed = paintControl(resolved, false);
    if (changed) refreshRestDockLayout();
    return true;
  }
  if (source) invalidateRestSource();
  const changed = hideControl();
  if (changed) refreshRestDockLayout();
  return false;
}

/**
 * Open the in-dock rating panel for the exact source set of the active rest.
 * The rest clock and controls stay live and reachable; nothing is written.
 */
export function openRestRating() {
  initRestRatingUI();
  const resolved = currentRestResolution();
  if (!resolved) {
    syncRestRatingControl();
    return false;
  }
  const button = document.getElementById('restRateBtn');
  const panel = document.getElementById('restRatingPanel');
  const title = document.getElementById('restRatingTitle');
  const sub = document.getElementById('restRatingSub');
  const restId = getRestId();
  if (!button || !panel || !title || !sub || !restId) return false;
  if (_open) {
    try { panel.focus?.({ preventScroll: true }); } catch (_) { /* best effort */ }
    return true;
  }
  // Make the invoking dock control the captured prior focus so closing the
  // panel returns there and never to an input that would raise the keyboard.
  try { button.focus({ preventScroll: true }); } catch (_) { /* best effort */ }
  _open = {
    source: {
      weekKey: resolved.weekKey,
      day: resolved.day,
      liftName: resolved.liftName,
      setIndex: resolved.setIndex,
      setCount: resolved.setCount,
      sessionKey: resolved.sessionKey,
      signature: resolved.signature,
      row: resolved.set,
    },
    restId,
    returnFocus: button,
    saving: false,
  };
  title.textContent = `Reps left in set ${resolved.setNumber}`;
  sub.textContent = resolved.liftName;
  updateScaleSelection(resolved);
  setRatingError('');
  panel.hidden = false;
  button.setAttribute('aria-expanded', 'true');
  try { panel.focus({ preventScroll: true }); } catch (_) { /* best effort */ }
  _history = pushNavigation({
    back: () => {
      closeRestRating({ restoreFocus: true });
      return true;
    },
    label: `Rate set ${resolved.setNumber}`,
    owner: 'js/workout/rest-rating-ui.js',
  });
  refreshRestDockLayout();
  return true;
}

/**
 * Save one scale value for the exact open source, then close and return focus
 * to the dock control. Revalidates rest identity and the source row first.
 * @param {Element|null} target
 */
export async function pickRestRating(target) {
  if (!_open || _open.saving || !target) return false;
  const state = workoutContextReady() ? getState() : null;
  if (!state
    || !isRestTimerActive()
    || getRestId() !== _open.restId
    || !restHasKnownSession()
    || !restBelongsToSession(activeWorkoutKey(state))) {
    setRatingError('This rest has ended. Close and rate the set from Set options.');
    return false;
  }
  if (!getRestSource()) {
    setRatingError('That set changed. Close and rate it from Set options.');
    return false;
  }
  const open = _open;
  open.saving = true;
  const result = await rateRestSet(open.source, target.getAttribute('data-rir'));
  open.saving = false;
  if (_open !== open) return result.ok;
  if (!result.ok) {
    const reason = /** @type {any} */ (result).reason;
    if (reason === 'storage') {
      setRatingError('Rating could not be saved on this device. Try again.');
      return false;
    }
    setRatingError(
      reason === 'invalid'
        ? 'Choose reps left to save.'
        : reason === 'session'
          ? 'This workout changed. Close and rate it from Set options.'
          : reason === 'missing'
            ? 'That set is no longer available. Close and rate it from Set options.'
            : 'That set changed. Close and rate it from Set options.',
    );
    return false;
  }
  const returnFocus = _open.returnFocus;
  const source = _open.source;
  try {
    const escape = (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
      ? CSS.escape(source.liftName)
      : String(source.liftName).replace(/"/g, '\\"');
    const card = document.querySelector(`.cockpit-exercise[data-liftname="${escape}"]`);
    const row = card?.querySelectorAll?.('.cockpit-set-row')?.[source.setIndex];
    row?.setAttribute?.('data-rir', String(result.rir));
  } catch (_) { /* the stored state is authoritative */ }
  closeRestRating({ restoreFocus: false });
  syncRestRatingControl();
  const focusTarget = (returnFocus && returnFocus.isConnected !== false)
    ? returnFocus
    : document.getElementById('restRateBtn');
  try { focusTarget?.focus?.({ preventScroll: true }); } catch (_) { /* best effort */ }
  return true;
}

/**
 * Close the rating panel without changing any training or rest state.
 * @param {{ restoreFocus?: boolean }} [options]
 */
export function closeRestRating({ restoreFocus = true } = {}) {
  if (!_open) return false;
  const open = _open;
  _open = null;
  const panel = document.getElementById('restRatingPanel');
  if (panel) panel.hidden = true;
  setRatingError('');
  const button = document.getElementById('restRateBtn');
  button?.setAttribute?.('aria-expanded', 'false');
  const history = _history;
  _history = null;
  if (history) {
    try { retireNavigation(history); } catch (_) { /* history may be unavailable */ }
  }
  if (restoreFocus) syncRestRatingControl();
  if (restoreFocus) {
    const target = (open.returnFocus && open.returnFocus.isConnected !== false)
      ? open.returnFocus
      : button;
    const visible = target && target.hidden !== true
      && !(target.getClientRects && target.getClientRects().length === 0)
      && !target.closest?.('[hidden]');
    if (visible) {
      try { target.focus({ preventScroll: true }); } catch (_) { /* best effort */ }
    } else if (isRestTimerActive()) {
      const fallback = document.getElementById('restPauseBtn');
      try { fallback?.focus?.({ preventScroll: true }); } catch (_) { /* best effort */ }
    }
  }
  refreshRestDockLayout();
  return true;
}

function onRestTimerChange(reason) {
  if (reason === 'dismiss') {
    if (_open) closeRestRating({ restoreFocus: false });
    syncRestRatingControl();
    return;
  }
  if ((reason === 'start' || reason === 'restore') && _open) {
    closeRestRating({ restoreFocus: false });
  }
  syncRestRatingControl();
}

function onKeydown(event) {
  if (!_open || event.key !== 'Escape' || event.defaultPrevented) return;
  if (modalStackDepth() > 0) return;
  event.preventDefault();
  closeRestRating({ restoreFocus: true });
}

export function initRestRatingUI() {
  ensureScale();
  if (_initialized) return;
  _initialized = true;
  subscribeRestTimer(onRestTimerChange);
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', onKeydown);
  }
}

export function isRestRatingOpen() { return !!_open; }
