// @ts-check
// =============================================================================
// EFFORT PICKER — the compact managed bottom sheet opened by an inline effort
// cell or the secondary Edit effort row in Set options.
//
// It renders from the ONE EFFORT_OPTIONS source in js/workout/effort.js,
// shares the canonical setSetEffort() mutation with every other effort surface,
// and never writes a rating when dismissed. Failure is a separate set flag and
// never invents a numeric RIR. Choosing/clearing a value closes the sheet and
// returns focus to the cell that opened it without focusing a text input.
// =============================================================================
import { escapeHtml } from '../util.js';
import { setSummary } from '../set-utils.js';
import { activeWorkoutDay, activeWorkoutWeekKey } from './one-off-session.js';
import { getSelectedDay, getState } from './context.js';
import { EFFORT_OPTIONS, effortForSet, normalizeEffortMode, normalizeEffortRir } from './effort.js';
import { setSetEffort, toggleSetFailure } from './set-mutations.js';
import { syncEffortCellInDom } from './effort-cell.js';
import { closeManagedModal, openManagedModal } from '../ui/modal-stack.js';

/** @type {{ liftName: string, setIndex: number, returnFocus: any, onSaved: any } | null} */
let _open = null;

function pickerRoot() {
  return document.getElementById('effortPicker');
}

/** @param {string} liftName @param {number} setIndex */
function storedSet(liftName, setIndex) {
  const appState = getState();
  if (!appState) return null;
  const day = activeWorkoutDay(appState, getSelectedDay());
  const weekKey = activeWorkoutWeekKey(appState);
  return appState.weeks?.[weekKey]?.lifts?.[day]?.[liftName]?.[setIndex] || null;
}

function cardFor(liftName) {
  const escaped = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(liftName) : liftName;
  return document.querySelector(`.cockpit-exercise[data-liftname="${escaped}"]`);
}

function rowFor(liftName, setIndex) {
  return cardFor(liftName)?.querySelector?.(`.cockpit-set-row[data-set-index="${Number(setIndex)}"]`) || null;
}

function contextLine(liftName, setIndex, set) {
  const parts = [liftName];
  const prior = rowFor(liftName, setIndex)?.querySelector('.set-prev-col')?.getAttribute('title') || '';
  if (prior.startsWith('Last time:')) parts.push(prior);
  else {
    const summary = setSummary(set);
    if (summary) parts.push(summary);
  }
  return parts.join(' · ');
}

function scaleMarkup(mode) {
  const scale = mode === 'rpe' ? 'rpe' : 'rir';
  return EFFORT_OPTIONS.map((option) => {
    const label = scale === 'rpe' ? option.rpeLabel : option.label;
    const aria = scale === 'rpe' ? option.rpeAriaLabel : option.ariaLabel;
    return `<button type="button" class="effort-picker-option${option.tone === 'danger' ? ' is-danger' : option.tone === 'warning' ? ' is-warning' : ''}" data-action="pick-effort" data-rir="${option.rir}" aria-label="${escapeHtml(aria)}" aria-pressed="false">${escapeHtml(label)}</button>`;
  }).join('');
}

function render() {
  if (!_open) return;
  const root = pickerRoot();
  const set = storedSet(_open.liftName, _open.setIndex);
  if (!root || !set) return;
  const state = getState();
  const scaleMode = normalizeEffortMode(state?.settings?.effortTrackingMode) === 'rpe' ? 'rpe' : 'rir';
  const title = document.getElementById('effortPickerTitle');
  const sub = document.getElementById('effortPickerSub');
  const scale = document.getElementById('effortPickerScale');
  const error = document.getElementById('effortPickerError');
  const number = _open.setIndex + 1;
  if (title) title.textContent = scaleMode === 'rpe' ? `Effort for set ${number}` : `Reps left in set ${number}`;
  if (sub) sub.textContent = contextLine(_open.liftName, _open.setIndex, set);
  if (error) { error.textContent = ''; error.hidden = true; }
  if (scale) {
    scale.setAttribute('aria-label', scaleMode === 'rpe' ? 'Effort scale, RPE 10 to 6' : 'Reps in reserve');
    scale.innerHTML = scaleMarkup(scaleMode);
    const effort = effortForSet(set);
    const selected = effort.rated ? normalizeEffortRir(effort.rir) : null;
    scale.querySelectorAll('[data-rir]').forEach((button) => {
      const value = Number(button.getAttribute('data-rir'));
      const active = selected != null && Number.isFinite(value) && value === selected;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }
  const failure = document.getElementById('effortPickerFailure');
  if (failure) {
    failure.classList.toggle('is-active', !!set.failure);
    failure.setAttribute('aria-pressed', set.failure ? 'true' : 'false');
  }
  const clear = /** @type {HTMLButtonElement|null} */ (document.getElementById('effortPickerClear'));
  if (clear) clear.disabled = !effortForSet(set).rated;
}

function focusRestoreTarget(open) {
  const target = open?.returnFocus;
  const visible = target && target.isConnected !== false
    && (typeof target.getClientRects !== 'function' || target.getClientRects().length > 0);
  if (visible) {
    try { target.focus({ preventScroll: true }); } catch (_) { /* best effort */ }
    return;
  }
  // If the opener disappeared (for example Set options hid Edit effort after a
  // clear while Off), keep focus inside the parent sheet rather than dropping it.
  const sheet = document.getElementById('setSheet');
  if (sheet?.classList.contains('active')) {
    const fallback = /** @type {HTMLElement|null} */ (sheet.querySelector('.sheet-close-btn'));
    try { fallback?.focus({ preventScroll: true }); } catch (_) { /* best effort */ }
  }
}

/**
 * Open the picker for one current-workout set.
 * @param {string} liftName
 * @param {number} setIndex
 * @param {{ returnFocus?: any, onSaved?: ((detail: any) => void)|null }} [options]
 */
export function openEffortPicker(liftName, setIndex, options = {}) {
  const root = pickerRoot();
  if (!root || !liftName || !Number.isInteger(Number(setIndex)) || Number(setIndex) < 0) return false;
  const index = Number(setIndex);
  if (!storedSet(liftName, index)) return false;
  if (_open) closeEffortPicker({ restoreFocus: false });
  _open = {
    liftName,
    setIndex: index,
    returnFocus: options.returnFocus || null,
    onSaved: typeof options.onSaved === 'function' ? options.onSaved : null,
  };
  render();
  root.classList.add('active');
  document.getElementById('effortPickerBackdrop')?.classList.add('active');
  openManagedModal(root, {
    initialFocus: '#effortPickerScale .effort-picker-option.is-active, #effortPickerScale .effort-picker-option',
    onRequestClose: () => closeEffortPicker(),
  });
  return true;
}

/** Close the picker without changing any rating. */
export function closeEffortPicker({ restoreFocus = true } = {}) {
  if (!_open) return false;
  const open = _open;
  _open = null;
  const root = pickerRoot();
  root?.classList.remove('active');
  document.getElementById('effortPickerBackdrop')?.classList.remove('active');
  closeManagedModal(root);
  if (restoreFocus) focusRestoreTarget(open);
  return true;
}

export function refreshEffortPicker() {
  if (_open) render();
}

export function isEffortPickerOpen() {
  return !!_open;
}

function setPickerError(message) {
  const error = document.getElementById('effortPickerError');
  if (!error) return;
  error.textContent = message || '';
  error.hidden = !message;
}

/**
 * Choose one scale value. Saves immediately and closes; an explicit clear is a
 * separate action so tapping the active value is idempotent, never a surprise
 * toggle. Returns the canonical mutation result.
 * @param {number|string|null|undefined} rawRir
 */
export function pickEffortValue(rawRir) {
  if (!_open) return { ok: false, reason: 'missing' };
  const open = _open;
  const result = setSetEffort(open.liftName, open.setIndex, rawRir);
  if (!result.ok) {
    setPickerError('Choose an effort value from the scale to save.');
    return result;
  }
  const state = getState();
  const mode = normalizeEffortMode(state?.settings?.effortTrackingMode);
  const updated = storedSet(open.liftName, open.setIndex);
  if (updated) syncEffortCellInDom(open.liftName, open.setIndex, updated, mode);
  closeEffortPicker({ restoreFocus: false });
  try {
    open.onSaved?.({ liftName: open.liftName, setIndex: open.setIndex, cleared: false, rir: result.rir, rpe: result.rpe });
  } catch (error) { console.warn('Effort saved callback failed:', error); }
  focusRestoreTarget(open);
  return result;
}

/** Clear the rating (leave unrated) distinct from RIR 0. */
export function clearEffortRating() {
  if (!_open) return { ok: false, reason: 'missing' };
  const open = _open;
  const result = setSetEffort(open.liftName, open.setIndex, null);
  if (!result.ok) return result;
  const state = getState();
  const mode = normalizeEffortMode(state?.settings?.effortTrackingMode);
  const updated = storedSet(open.liftName, open.setIndex);
  if (updated) syncEffortCellInDom(open.liftName, open.setIndex, updated, mode);
  closeEffortPicker({ restoreFocus: false });
  try {
    open.onSaved?.({ liftName: open.liftName, setIndex: open.setIndex, cleared: true, rir: null, rpe: null });
  } catch (error) { console.warn('Effort cleared callback failed:', error); }
  focusRestoreTarget(open);
  return result;
}

/** Failure is a separate set flag; it never invents a numeric RIR or closes the picker. */
export function toggleEffortPickerFailure() {
  if (!_open) return false;
  toggleSetFailure(_open.liftName, _open.setIndex);
  const set = storedSet(_open.liftName, _open.setIndex);
  const failure = document.getElementById('effortPickerFailure');
  if (failure) {
    failure.classList.toggle('is-active', !!set?.failure);
    failure.setAttribute('aria-pressed', set?.failure ? 'true' : 'false');
  }
  return true;
}
