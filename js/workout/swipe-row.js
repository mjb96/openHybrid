// @ts-check
// =============================================================================
// SWIPE-TO-REVEAL SET DELETE (js/workout/swipe-row.js)
//
// Gesture mechanics only. Deletion itself stays owned by the existing
// `remove-set` action -> removeCustomSetRow -> set-plan.js -> Undo bar. This
// module translates the existing `.cockpit-set-row` inside its shell to reveal
// the trailing Delete action, one row at a time. It never deletes on a full
// swipe; the athlete must explicitly tap Delete.
// =============================================================================

const REVEAL_CSS_VAR = '--swipe-action-width';
const AXIS_LOCK_PX = 10;
const HORIZONTAL_RATIO = 1.25;
const VELOCITY_OPEN = 0.35;
let _wired = false;
let _onReveal = /** @type {null | (() => void)} */ (null);
/** @type {HTMLElement|null} */
let _openShell = null;
/** @type {null | { pointerId: number, shell: HTMLElement, row: HTMLElement, action: HTMLElement, startX: number, startY: number, lastX: number, lastT: number, startOffset: number, offset: number, axis: 'x'|'y'|null, moved: boolean, revealWidth: number, velocity: number, captureTarget: Element|null }} */
let _drag = null;
/** @type {HTMLElement|null} */
let _clickAfterDrag = null;
let _suppressTimer = null;

function shellFromTarget(target) {
  return target && typeof target.closest === 'function'
    ? /** @type {HTMLElement|null} */ (target.closest('[data-set-row-shell]'))
    : null;
}

function actionFor(shell) {
  return /** @type {HTMLElement|null} */ (shell?.querySelector(':scope > .set-row-delete-action') || null);
}

function rowFor(shell) {
  return /** @type {HTMLElement|null} */ (shell?.querySelector(':scope > .cockpit-set-row') || null);
}

function setActionExposed(shell, exposed) {
  const action = actionFor(shell);
  if (!action) return;
  if (exposed) {
    action.tabIndex = 0;
    action.removeAttribute('aria-hidden');
  } else {
    action.tabIndex = -1;
    action.setAttribute('aria-hidden', 'true');
  }
}

function clearDragging(shell) {
  const row = rowFor(shell);
  shell.classList.remove('is-dragging');
  if (row) {
    row.style.removeProperty('--swipe-x');
    row.style.removeProperty(REVEAL_CSS_VAR);
  }
}

function closeSwipeRow(shell) {
  if (!shell) return;
  if (_drag?.shell === shell) {
    clearDragging(shell);
    _drag = null;
  }
  const deleteAction = actionFor(shell);
  if (deleteAction && document.activeElement === deleteAction) {
    shell.querySelector('.set-num-lbl')?.focus({ preventScroll: true });
  }
  shell.classList.remove('is-revealed');
  setActionExposed(shell, false);
  if (_openShell === shell) _openShell = null;
}

export function closeSwipeRows() {
  const wasOpen = !!_openShell?.isConnected;
  if (_openShell) closeSwipeRow(_openShell);
  if (_drag) {
    clearDragging(_drag.shell);
    _drag = null;
  }
  return wasOpen;
}

function openSwipeRow(shell) {
  if (!shell) return;
  if (_openShell && _openShell !== shell) closeSwipeRow(_openShell);
  _openShell = shell;
  shell.classList.add('is-revealed');
  setActionExposed(shell, true);
  try { _onReveal?.(); } catch (_) {}
}

function closeOtherOpen(shell) {
  if (_openShell && _openShell !== shell) closeSwipeRow(_openShell);
}

function revealWidthFor(shell) {
  const action = actionFor(shell);
  if (!action) return 86;
  const width = action.getBoundingClientRect().width;
  return Number.isFinite(width) && width > 0 ? width : 86;
}

/** @param {PointerEvent} event */
function onPointerDown(event) {
  if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
  // A new pointer sequence is intentional, even when Chromium never emitted
  // a synthetic click for the previous drag.
  clearClickAfterDrag();
  if (_openShell && !_openShell.isConnected) _openShell = null;
  const target = /** @type {Element|null} */ (event.target);
  const action = target && typeof target.closest === 'function' ? target.closest('.set-row-delete-action') : null;
  const shell = shellFromTarget(target);
  // Keep the starting offset on the same row until this resolves as a drag
  // or tap. Moving right then tracks the finger from the revealed position.
  closeOtherOpen(shell);
  if (!shell || action) return;
  const row = rowFor(shell);
  const deleteAction = actionFor(shell);
  if (!row || !deleteAction) return;
  const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  _drag = {
    pointerId: event.pointerId,
    shell,
    row,
    action: deleteAction,
    startX: event.clientX,
    startY: event.clientY,
    lastX: event.clientX,
    lastT: now,
    startOffset: shell.classList.contains('is-revealed') ? -revealWidthFor(shell) : 0,
    offset: shell.classList.contains('is-revealed') ? -revealWidthFor(shell) : 0,
    axis: null,
    moved: false,
    revealWidth: revealWidthFor(shell),
    velocity: 0,
    captureTarget: null,
  };
}

/** @param {PointerEvent} event */
function onPointerMove(event) {
  const drag = _drag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;
  if (!drag.axis) {
    if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return;
    if (Math.abs(dy) >= Math.abs(dx) * HORIZONTAL_RATIO || Math.abs(dx) < AXIS_LOCK_PX) {
      drag.axis = 'y';
      return;
    }
    drag.axis = 'x';
    closeOtherOpen(drag.shell);
    // Starting a horizontal drag on an input must not leave a caret/selection
    // moving with the row. The typed value is kept; only blur occurs.
    const active = /** @type {HTMLElement|null} */ (typeof document !== 'undefined' ? document.activeElement : null);
    if (active && drag.shell.contains(active) && typeof active.blur === 'function') {
      try { active.blur(); } catch (_) {}
    }
    drag.revealWidth = revealWidthFor(drag.shell);
    drag.startOffset = drag.shell.classList.contains('is-revealed') ? -drag.revealWidth : 0;
    drag.row.style.setProperty(REVEAL_CSS_VAR, `${drag.revealWidth}px`);
    drag.shell.classList.add('is-dragging');
    try {
      drag.shell.setPointerCapture?.(event.pointerId);
      drag.captureTarget = drag.shell;
    } catch (_) {}
  }
  if (drag.axis !== 'x') return;
  if (event.cancelable) event.preventDefault();
  const raw = drag.startOffset + dx;
  drag.offset = Math.max(-drag.revealWidth, Math.min(0, raw));
  if (Math.abs(dx) > 4) drag.moved = true;
  drag.row.style.setProperty('--swipe-x', `${drag.offset}px`);
  const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  const dt = now - drag.lastT;
  if (dt > 0) drag.velocity = (event.clientX - drag.lastX) / dt;
  drag.lastX = event.clientX;
  drag.lastT = now;
}

function clearClickAfterDrag() {
  _clickAfterDrag = null;
  if (_suppressTimer) clearTimeout(_suppressTimer);
  _suppressTimer = null;
}

function suppressDragClick(shell) {
  clearClickAfterDrag();
  _clickAfterDrag = shell;
  _suppressTimer = setTimeout(clearClickAfterDrag, 400);
}

/** @param {PointerEvent} event */
function finishDrag(event, cancelled = false) {
  const drag = _drag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  _drag = null;
  if (drag.captureTarget) {
    try { drag.shell.releasePointerCapture?.(event.pointerId); } catch (_) {}
  }
  drag.shell.classList.remove('is-dragging');
  drag.row.style.removeProperty('--swipe-x');
  drag.row.style.removeProperty(REVEAL_CSS_VAR);
  if (drag.axis !== 'x') return;
  const shouldOpen = !cancelled && (
    drag.offset <= -drag.revealWidth * 0.5
    || (drag.velocity < -VELOCITY_OPEN && drag.offset < -4)
  );
  if (shouldOpen) openSwipeRow(drag.shell);
  else closeSwipeRow(drag.shell);
  if (drag.moved && !cancelled) suppressDragClick(drag.shell);
}

/** @param {PointerEvent} event */
function onPointerUp(event) {
  finishDrag(event, false);
}

/** @param {PointerEvent} event */
function onPointerCancel(event) {
  finishDrag(event, true);
}

function onKeyDown(event) {
  if (event.key === 'Escape' && !event.defaultPrevented && closeSwipeRows()) {
    event.preventDefault();
    event.stopPropagation();
  }
}

function onClickCapture(event) {
  const target = /** @type {Element|null} */ (event.target);
  const shell = shellFromTarget(target);
  if (event.detail > 0 && _clickAfterDrag && shell === _clickAfterDrag) {
    clearClickAfterDrag();
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  if (_openShell && (shell !== _openShell || !target?.closest('.set-row-delete-action'))) {
    closeSwipeRow(_openShell);
  }
}

function onDragStartCapture(event) {
  const target = /** @type {Element|null} */ (event.target);
  // Exercise cards are draggable for header-handle reordering; a native drag
  // started from a set row fires pointercancel and would abort the swipe. The
  // browser retargets dragstart to the draggable card, so an active horizontal
  // row drag is the reliable predicate in addition to the DOM ancestry check.
  if (_drag?.axis === 'x' || (target && typeof target.closest === 'function' && target.closest('.set-row-shell'))) {
    event.preventDefault();
    event.stopPropagation();
  }
}

/**
 * Wire the document-level swipe controller once. `onReveal` lets the app mark
 * the first-use hint as learned when a row is swiped open.
 * @param {{ onReveal?: () => void }} [options]
 */
export function initSwipeRows(options = {}) {
  if (options.onReveal) _onReveal = options.onReveal;
  if (_wired || typeof document === 'undefined' || typeof window === 'undefined') return;
  _wired = true;
  document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: false });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('pointercancel', onPointerCancel, { passive: true });
  document.addEventListener('click', onClickCapture, true);
  document.addEventListener('dragstart', onDragStartCapture, true);
  document.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('focusin', (event) => {
    if (_openShell && shellFromTarget(event.target) !== _openShell) closeSwipeRow(_openShell);
  });
  window.addEventListener('popstate', closeSwipeRows);
  window.addEventListener('pagehide', closeSwipeRows);
}

/** Test seam — restore the module to a fresh wiring state without side effects. */
export function __resetSwipeRowsForTests() {
  closeSwipeRows();
  _drag = null;
  clearClickAfterDrag();
  _wired = false;
  _onReveal = null;
}

/** Read-only state for tests/checks. */
export function openSwipeShell() { return _openShell; }
