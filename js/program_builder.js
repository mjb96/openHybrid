// @ts-check
// Mobile-first custom program editor. Stored programs intentionally retain the
// v1 bare-string exercise shape; the deeper per-exercise prescription contract
// remains R20. This surface only exposes behaviour the workout engine supports.

import { goBack } from './navigation/history.js';
import { plural } from './util.js';
import {
  saveStateToLocalStorage, getProgramById, appState, reconcileActiveProgramEdits,
} from './state.js';
import { escapeHtml } from './util.js';
import { trackVisibleViewport } from './ui/visible-viewport.js';
import { getWeekModifier } from './schema.js';
import {
  browseExercises, canonicalExerciseId, EQUIPMENT, EXERCISE_CATEGORIES,
  EXERCISE_CATEGORY_LABELS, MUSCLE_GROUPS, equipmentLabel, normaliseExerciseName,
} from './exercises/catalog.js';
import { openExerciseDetail } from './exercises/detail.js';
import {
  ensureWeeklyMods, setWeekField, markWeekDeload, isDeloadWeek, weekKeys,
  PROGRESSION_SHAPES, DELOAD_CADENCES, planProgressionShape, applyProgressionShape,
  describeProgressionPlan,
} from './programs/progression.js';
import { PROGRESSION_STYLES, normalizeProgressionStyle, resolveProgressionStrategy } from './programs/progression-style.js';
import {
  EDITOR_DAYS, EDITOR_DAY_LABELS, copyProgramDay, dayTrainingSummary,
  previewProgramWeek, programEditorSummary, normaliseProgramName, validateProgramDraft,
  replaceProgramExercise, addProgramExercise, removeProgramExercise,
  moveProgramExercise, makeProgramDayRest,
  captureProgramDraft, restoreProgramDraft,
} from './programs/editor-model.js';
import { closeManagedModal, openManagedModal } from './ui/modal-stack.js';
import { buildExerciseRowHTML, exerciseRowMenuItems } from './programs/exercise-row.js';
import { clearLiftTarget, effortTargetText, setLiftTarget, targetFor } from './programs/editor/prescriptions.js';
import { openActionMenu } from './ui/action-menu.js';
import { displayWeightString, toCanonicalWeight } from './metrics/weight-unit.js';
import { openExerciseOptions } from './workout/exercise-options.js';
import {
  effectiveMusclePriorities, musclePriorityLabel, projectProgramMuscleCredits,
  volumeReferenceForPriority,
} from './analytics/volume-guide.js';
import { MUSCLE_LABELS } from './analytics/calculations/volume-landmarks.js';

let activeBuilderId = null;
let activeSection = 'plan';
let selectedDay = 'mon';
let previewWeek = '1';
let pickerTarget = null;
let pickerViewportTeardown = null;
let reconciliation = { updatedDays: 0, preservedDays: 0 };
// Simple vs Advanced progression editing (Phase 4C). Simple asks the one
// question — how should this get harder — and writes the whole block; Advanced
// is the existing per-week grid, kept intact for weekly targets and deloads.
let progressionMode = 'simple';
/** @type {import('./programs/progression.js').ProgressionShapeId} */
let shapeChoice = 'steady';
let deloadEvery = 0;
// One undo for every plan-changing edit in the editor — remove, replace, add,
// reorder, rest-day, copy-day and progression. Interaction principle 5 prefers
// Undo over repeated confirmation dialogs, and the builder previously had the
// dialogs without the Undo. Single level, in memory, cleared when a different
// programme is opened.
let editorUndo = null;
// Which plan-screen disclosures are open. Kept across re-renders so an edit
// inside Progression/Checks does not collapse the section the athlete is in.
const _openFolds = new Set();

function getProgram() { return getProgramById(activeBuilderId); }

function ensureDays(program) {
  if (!program.days || Array.isArray(program.days)) program.days = {};
  EDITOR_DAYS.forEach((day) => {
    if (!program.days[day] || typeof program.days[day] !== 'object') {
      program.days[day] = { title: 'Rest', badge: 'Rest', color: 'var(--text-muted)', desc: '', runs: 'Rest', lifts: [] };
    }
    if (!Array.isArray(program.days[day].lifts)) program.days[day].lifts = [];
    if (typeof program.days[day].runs !== 'string') program.days[day].runs = 'Rest';
  });
}

function setSaveStatus(label) {
  const status = document.getElementById('builderSaveStatus');
  if (status) status.textContent = label;
}

/** One-row minimum, growing with the wrapped name without a full repaint. */
function resizeProgramNameField(element) {
  if (!(element instanceof HTMLTextAreaElement)) return;
  element.style.height = 'auto';
  element.style.height = `${Math.max(48, element.scrollHeight)}px`;
}

window.addEventListener('resize', () => {
  resizeProgramNameField(document.getElementById('programEditorTitle'));
});

function persistProgram({ reconcile = true } = {}) {
  const program = getProgram();
  if (!program) { setSaveStatus('Couldn’t save — reopen this program'); return false; }
  // Reconcile can touch a lot of stored weeks; a failure here must NEVER abort
  // the caller mid-edit, because handlers persist BEFORE they re-render — an
  // uncaught throw would leave the change unrendered and the editor frozen.
  if (reconcile) {
    try { reconciliation = reconcileActiveProgramEdits(program.id); }
    catch (err) { console.error('Program reconcile failed (edit still applied):', err); }
  }
  setSaveStatus('Saving on this device…');
  // saveStateToLocalStorage is async and resolves to the real local-write result
  // (false when the write is suppressed — e.g. a pending recovery gate — or fails
  // on quota). Report that honestly instead of always claiming "Saved".
  Promise.resolve()
    .then(() => saveStateToLocalStorage(true))
    .then((ok) => setSaveStatus(ok === false
      ? 'Couldn’t save on this device — finish setup or free up storage'
      : 'Saved on this device'))
    .catch((err) => { console.error('Program save failed:', err); setSaveStatus('Couldn’t save — try again'); });
  return true;
}

/**
 * Snapshot the plan before an edit that changes it. Call BEFORE mutating —
 * the snapshot is what "Undo" restores.
 */
function markUndoable(label) {
  const program = getProgram();
  if (program) editorUndo = captureProgramDraft(program, label);
}

function undoLastEdit() {
  const program = getProgram();
  if (!program || !editorUndo) return;
  const label = editorUndo.label;
  restoreProgramDraft(program, editorUndo);
  editorUndo = null;
  // The restored plan is authoritative again; re-run the same guards openBuilder
  // uses so a restore can never leave a malformed day or week table behind.
  ensureDays(program);
  ensureWeeklyMods(program);
  persistProgram();
  renderBuilderUI();
  setSaveStatus(`Undone · ${label}`);
}

/**
 * The undo strip. Rendered above the section body so it is visible from any tab
 * — the edit that needs taking back is often not on the tab you ended up on.
 */
function renderUndoBar() {
  if (!editorUndo) return '';
  return `
    <div class="program-editor__undobar" role="status">
      <span>${escapeHtml(editorUndo.label)}</span>
      <button class="program-editor__undobar-btn" data-action="b-undo">Undo</button>
    </div>`;
}

export function openBuilder(programId) {
  activeBuilderId = programId;
  const program = getProgram();
  if (!program) return;
  ensureDays(program);
  ensureWeeklyMods(program);
  selectedDay = EDITOR_DAYS.find((day) => dayTrainingSummary(program.days[day]).training) || 'mon';
  activeSection = 'plan';
  previewWeek = '1';
  reconciliation = { updatedDays: 0, preservedDays: 0 };
  // Per-programme state: an Undo from the last programme must never be offered
  // against this one, and Simple is the default entry point for every plan.
  progressionMode = 'simple';
  shapeChoice = 'steady';
  deloadEvery = 0;
  editorUndo = null;
  _openFolds.clear();

  const container = document.getElementById('builderViewContainer');
  if (container) container.style.display = 'block';
  for (const id of ['programLibraryScreen', 'programDetailScreen']) {
    const sibling = document.getElementById(id);
    if (sibling) sibling.style.display = 'none';
  }
  renderBuilderUI();
}

export function captureBuilderPosition() {
  const screen = document.getElementById('builderViewContainer');
  if (screen?.style.display !== 'block') return null;
  const id = activeBuilderId;
  const position = /** @type {const} */ ([activeSection, selectedDay, previewWeek, progressionMode, deloadEvery]);
  const shape = shapeChoice;
  const summary = reconciliation;
  const folds = [..._openFolds];
  return () => {
    if (!getProgramById(id)) return false;
    if (activeBuilderId !== id) editorUndo = null;
    activeBuilderId = id;
    [activeSection, selectedDay, previewWeek, progressionMode, deloadEvery] = position;
    shapeChoice = shape;
    reconciliation = summary;
    _openFolds.clear();
    folds.forEach((fold) => _openFolds.add(fold));
    renderBuilderUI();
    return true;
  };
}

function renderBuilderUI() {
  const program = getProgram();
  const container = document.getElementById('builderViewContainer');
  if (!program || !container) return;
  ensureDays(program);
  ensureWeeklyMods(program);
  const isDay = activeSection === 'day';

  // A render failure for one section must not freeze the whole editor (which is
  // indistinguishable to the user from "my edit didn't apply").
  let body;
  try {
    body = isDay ? renderSchedule(program) : renderPlanScreen(program);
  } catch (err) {
    console.error('Program editor section render failed:', err);
    body = `<section class="program-editor__section-error"><p>This section couldn’t be displayed. Your program is safe — reopen it, and let us know if it keeps happening.</p></section>`;
  }

  container.innerHTML = `
    <div class="program-editor">
      <div class="program-editor__topbar">
        <button class="subview-back-btn program-editor__back" data-action="close-builder">← Plans</button>
        <span id="builderSaveStatus" class="program-editor__save" role="status">Saved on this device</span>
      </div>
      ${isDay ? '' : renderPlanHero(program)}
      ${isDay ? '' : renderSectionNav()}
      ${renderUndoBar()}
      <div class="program-editor__body">${body}</div>
    </div>
  `;
  resizeProgramNameField(document.getElementById('programEditorTitle'));
  for (const node of container.querySelectorAll('.program-editor__fold')) {
    const fold = /** @type {HTMLDetailsElement} */ (node);
    fold.addEventListener('toggle', () => {
      const key = String(fold.id || '').replace('builderFold-', '');
      if (!key) return;
      if (fold.open) _openFolds.add(key); else _openFolds.delete(key);
    });
  }
}

/** The plan's identity, editable inline. */
function renderPlanHero(program) {
  const summary = programEditorSummary(program);
  const active = appState.activeProgramId === program.id;
  return `
    <section class="program-editor__hero" aria-labelledby="programEditorTitleHeading">
      <h1 id="programEditorTitleHeading" class="program-editor__title">Edit plan</h1>
      <div class="program-editor__detail">
        <label class="program-editor__field-label" for="programEditorTitle">Plan name</label>
        <textarea id="programEditorTitle" class="program-editor__title-input" rows="1" maxlength="70"
          data-action="b-program-name" placeholder="Plan name" spellcheck="false">${escapeHtml(program.name || '')}</textarea>
      </div>
      <div class="program-editor__details-grid">
        <div class="program-editor__detail">
          <label class="program-editor__field-label" for="programEditorFocus">Focus</label>
          <input id="programEditorFocus" type="text" maxlength="80" value="${escapeHtml(program.dossier?.focus || '')}" data-action="b-program-focus" placeholder="e.g. Strength + 10K">
        </div>
        <div class="program-editor__detail">
          <label class="program-editor__field-label" for="programEditorWeeks">Length</label>
          <div class="program-editor__weeks-input"><input id="programEditorWeeks" type="number" min="1" max="52" value="${escapeHtml(String(program.totalWeeks || 12))}" data-action="b-program-weeks" aria-label="Plan length in weeks"><span>weeks</span></div>
        </div>
      </div>
      <p class="program-editor__summary" aria-label="Plan summary">${summary.strengthDays} strength day${summary.strengthDays === 1 ? '' : 's'} · ${summary.runDays} run day${summary.runDays === 1 ? '' : 's'} · ${summary.totalExercises} exercise${summary.totalExercises === 1 ? '' : 's'}</p>
      ${active ? `<div class="program-editor__active-note"><strong>Active plan</strong> <span>Changes apply to workouts you haven’t started.</span></div>` : ''}
      <div class="program-editor__rule" aria-hidden="true"></div>
    </section>`;
}

/** Section anchors, not tabs: one scroll, and the day list is the content. */
function renderSectionNav() {
  return `
    <nav class="program-editor__section-nav" aria-label="Plan sections">
      <button type="button" class="program-editor__section-link is-active" data-action="b-section" data-section="schedule">Week</button>
      <button type="button" class="program-editor__section-link" data-action="b-section" data-section="progression">Progression</button>
      <button type="button" class="program-editor__section-link" data-action="b-section" data-section="preview">Checks</button>
    </nav>`;
}

/** Plan → Week: seven day rows, each opening the day editor. */
function renderPlanScreen(program) {
  const weekKey = appState.currentWeek || '1';
  const weekPreview = previewProgramWeek(program, weekKey);
  const rows = EDITOR_DAYS.map((key) => {
    const day = program.days[key] || {};
    const item = dayTrainingSummary(day);
    const preview = weekPreview.find((entry) => entry.key === key);
    const sets = (preview?.lifts || []).reduce((n, lift) => n + (Number(lift.sets) || 0), 0);
    const meta = item.training
      ? [
        item.lifts ? `${item.lifts} exercise${item.lifts === 1 ? '' : 's'}` : '',
        sets ? `${sets} ${plural(sets, 'set')}` : '',
        item.hasRun ? 'run' : '',
      ].filter(Boolean).join(' · ')
      : 'Rest day';
    return `<button type="button" class="program-editor__day program-editor__day-row${item.training ? ' has-training' : ''}"
              data-action="b-select-day" data-day="${key}">
      <span class="program-editor__day-row-day">${EDITOR_DAY_LABELS[key].slice(0, 3)}</span>
      <span class="program-editor__day-row-body"><strong>${escapeHtml(String(day.title || 'Rest'))}</strong><small>${escapeHtml(meta)}</small></span>
      <span class="program-editor__day-row-chevron" aria-hidden="true">›</span>
    </button>`;
  }).join('');

  return `
    <section id="builderSection-schedule" aria-labelledby="builderPlanTitle">
      <div class="program-editor__section-heading">
        <div><div class="program-editor__eyebrow">WEEK</div><h2 id="builderPlanTitle">Your week</h2><p>Tap a day to edit its session, exercises and targets.</p></div>
      </div>
      <div class="program-editor__day-list">${rows}</div>
    </section>
    <details class="program-editor__fold" id="builderFold-progression"${_openFolds.has('progression') ? ' open' : ''}>
      <summary>Progression</summary>
      ${renderProgression(program)}
    </details>
    <details class="program-editor__fold" id="builderFold-preview"${_openFolds.has('preview') ? ' open' : ''}>
      <summary>Checks &amp; preview</summary>
      ${renderPreview(program)}
    </details>
  `;
}

// NOTE: the rest/training toggle below MUST carry data-day. Both its handlers
// are guarded by `&& day`, so without it the button silently did nothing at all
// — it was dead from the day it was written, and only driving the editor in a
// browser surfaced it.
function renderSchedule(program) {
  const day = program.days[selectedDay];
  const summary = dayTrainingSummary(day);
  return `
    <section aria-labelledby="builderScheduleTitle">
      <div class="program-editor__day-topbar">
        <button type="button" class="program-editor__back" data-action="b-close-day">‹ Week</button>
        <h2 id="builderScheduleTitle" class="program-editor__day-topbar-title">${EDITOR_DAY_LABELS[selectedDay]}</h2>
      </div>

      <article class="program-editor__day-card">
        <div class="program-editor__day-heading">
          <div><span>${EDITOR_DAY_LABELS[selectedDay]}</span><strong>${escapeHtml(summary.label)}</strong></div>
          <button class="program-editor__rest-toggle${summary.training ? '' : ' is-rest'}" data-day="${selectedDay}" data-action="${summary.training ? 'b-mark-rest' : 'b-mark-training'}">${summary.training ? 'Make rest day' : 'Add training'}</button>
        </div>

        <label class="program-editor__field"><span>Session name</span><input type="text" maxlength="70" value="${escapeHtml(day.title || '')}" data-action="b-day-title" data-day="${selectedDay}" placeholder="e.g. Upper strength"></label>
        <label class="program-editor__field"><span>Run / cardio <small>Optional</small></span><input type="text" maxlength="120" value="${escapeHtml(day.runs || 'Rest')}" data-action="b-day-runs" data-day="${selectedDay}" placeholder="e.g. 5 km easy or 6 × 800 m"></label>

        <div class="program-editor__list-heading"><div><span>Exercises</span><small>${day.lifts.length} in workout order</small></div><button class="program-editor__add" data-action="b-open-picker" data-day="${selectedDay}">+ Add exercise</button></div>
        <div class="program-editor__exercise-list">
          ${day.lifts.length ? day.lifts.map((name, index) => buildExerciseRowHTML(
            selectedDay, name, index, day.lifts.length, appState,
            { target: rowTarget(program, selectedDay, name) },
          )).join('') : `
            <button class="program-editor__empty" data-action="b-open-picker" data-day="${selectedDay}"><strong>No exercises yet</strong><span>Add the first exercise to this session</span></button>
          `}
        </div>

        <div class="program-editor__copy-row">
          <label><span>Copy another day</span><select id="builderCopySource" aria-label="Day to copy">${EDITOR_DAYS.filter((key) => key !== selectedDay).map((key) => `<option value="${key}">${EDITOR_DAY_LABELS[key]} · ${escapeHtml(dayTrainingSummary(program.days[key]).label)}</option>`).join('')}</select></label>
          <button class="btn-pad" data-action="b-copy-day" data-day="${selectedDay}">Copy</button>
        </div>
      </article>
    </section>
  `;
}

function renderProgression(program) {
  const simple = progressionMode === 'simple';
  const explicitStyle = program.progressionStyle;
  const progressionStyle = resolveProgressionStrategy({
    programStyle: explicitStyle,
    globalStyle: appState.settings?.progressionStrategy,
  });
  const defaultNote = explicitStyle
    ? ' This plan-wide style applies ahead of individual exercise preferences.'
    : ' No plan-wide style is set: each exercise preference applies, then your app default.';
  return `
    <section id="builderSection-progression" aria-labelledby="builderProgressionTitle">
      <div class="program-editor__section-heading">
        <div>
          <div class="program-editor__eyebrow">WEEK BY WEEK</div>
          <h2 id="builderProgressionTitle">Progression</h2>
          <p>Weekly targets apply to exercises that do not have their own target. Tap an exercise's target in Schedule to set one. A deload week halves every working set, including per-exercise targets.</p>
        </div>
      </div>
      <div class="program-editor__coach-style">
        <div class="program-editor__eyebrow">COACH PROGRESSION</div>
        <p>How the suggested next load responds when you complete the target.${defaultNote}</p>
        <div class="program-editor__shape-list" role="radiogroup" aria-label="Coach progression style">
          ${PROGRESSION_STYLES.map((style) => `
            <button class="program-editor__shape${style.id === progressionStyle ? ' is-active' : ''}"
                    role="radio" aria-checked="${style.id === progressionStyle}"
                    data-action="b-prog-style" data-style="${escapeHtml(style.id)}">
              <strong>${escapeHtml(style.label)}</strong>
              <span>${escapeHtml(style.blurb)}</span>
            </button>`).join('')}
        </div>
        ${explicitStyle ? '<button type="button" class="program-editor__style-reset" data-action="b-prog-style-reset">Use app default instead</button>' : ''}
      </div>
      <div class="program-editor__mode" role="tablist" aria-label="Progression editing mode">
        <button class="program-editor__mode-btn${simple ? ' is-active' : ''}" role="tab" aria-selected="${simple}"
                data-action="b-prog-mode" data-mode="simple">Simple</button>
        <button class="program-editor__mode-btn${simple ? '' : ' is-active'}" role="tab" aria-selected="${!simple}"
                data-action="b-prog-mode" data-mode="advanced">Advanced</button>
      </div>
      ${simple ? renderSimpleProgression(program) : `
        <p class="program-editor__mode-note">Every week, edited directly. ${escapeHtml(String(weekKeys(program).length))} weeks.</p>
        <div class="program-editor__week-list">
          ${weekKeys(program).map((week) => renderWeekRow(program, week)).join('')}
        </div>`}
    </section>
  `;
}

/**
 * Simple progression — 4C's "broad progression" for the Simple editor.
 *
 * One question ("how should this get harder?") instead of a grid that asks for
 * 3 numbers × every week before the programme exists. It writes the same
 * `weeklyVolModifiers` the Advanced grid writes, so nothing new is stored and the
 * ADR gate on per-lift prescription DATA is untouched.
 *
 * The resulting block is described BEFORE it is applied, and applying it offers
 * an Undo, because this is the one edit that rewrites every week at once.
 */
function renderSimpleProgression(program) {
  const plan = planProgressionShape(program, shapeChoice, { deloadEvery });
  const preview = describeProgressionPlan(plan);
  return `
    <div class="program-editor__simple">
      <div class="program-editor__shape-list" role="radiogroup" aria-label="How this program gets harder">
        ${PROGRESSION_SHAPES.map((shape) => `
          <button class="program-editor__shape${shape.id === shapeChoice ? ' is-active' : ''}"
                  role="radio" aria-checked="${shape.id === shapeChoice}"
                  data-action="b-prog-shape" data-shape="${escapeHtml(shape.id)}">
            <strong>${escapeHtml(shape.label)}</strong>
            <span>${escapeHtml(shape.blurb)}</span>
          </button>`).join('')}
      </div>

      <label class="program-editor__field program-editor__deload-field">
        <span>Recovery weeks</span>
        <select data-action="b-prog-deload" aria-label="Deload cadence">
          ${DELOAD_CADENCES.map((cadence) => `
            <option value="${cadence.value}" ${cadence.value === deloadEvery ? 'selected' : ''}>${escapeHtml(cadence.label)}</option>`).join('')}
        </select>
      </label>

      <div class="program-editor__shape-preview" role="status">
        <div class="program-editor__eyebrow">THIS WOULD GIVE YOU</div>
        <p>${escapeHtml(preview)}</p>
      </div>

      <div class="program-editor__shape-actions">
        <button class="program-editor__apply" data-action="b-prog-apply">Apply to all ${escapeHtml(String(plan.length))} weeks</button>
      </div>
      <p class="program-editor__mode-note">Applying overwrites every week. Switch to Advanced to fine-tune one week at a time.</p>
    </div>
  `;
}

function renderWeekRow(program, week) {
  const modifier = program.weeklyVolModifiers[week] || { sets: 3, reps: 10, intensityLabel: '' };
  const deload = isDeloadWeek(modifier);
  return `
    <article class="program-editor__week${deload ? ' is-deload' : ''}">
      <div class="program-editor__week-title"><strong>Week ${week}</strong>${deload ? '<span>DELOAD</span>' : ''}${Number(week) > 1 ? `<button data-action="b-copy-week" data-wk="${week}">Copy W${Number(week) - 1}</button>` : ''}</div>
      <div class="program-editor__week-fields">
        <label><span>Sets</span><input type="number" min="1" max="12" value="${escapeHtml(String(modifier.sets))}" data-action="b-week-sets" data-wk="${week}"></label>
        <label><span>Reps</span><input type="text" maxlength="24" value="${escapeHtml(String(modifier.reps))}" data-action="b-week-reps" data-wk="${week}" placeholder="8–10"></label>
        <label class="program-editor__phase-field"><span>Phase</span><input type="text" maxlength="50" value="${escapeHtml(String(modifier.intensityLabel || ''))}" data-action="b-week-label" data-wk="${week}" placeholder="Build, Peak…"></label>
      </div>
      <button class="program-editor__deload${deload ? ' is-active' : ''}" data-action="b-week-deload" data-wk="${week}" ${deload ? 'disabled' : ''}>${deload ? 'Deload applied ✓' : 'Make this a deload'}</button>
    </article>
  `;
}

function renderPreview(program) {
  const issues = validateProgramDraft(program);
  const days = previewProgramWeek(program, previewWeek).filter((day) => day.lifts.length || day.run);
  const volumeProjection = renderProgramVolumeProjection(program);
  return `
    <section id="builderSection-preview" aria-labelledby="builderPreviewTitle">
      <div class="program-editor__section-heading program-editor__preview-heading">
        <div><div class="program-editor__eyebrow">LOGGER PREVIEW</div><h2 id="builderPreviewTitle">What you will train</h2><p>Targets below use the same resolver as the workout logger.</p></div>
        <label><span>Week</span><select data-action="b-preview-week">${weekKeys(program).map((week) => `<option value="${week}" ${week === previewWeek ? 'selected' : ''}>${week}</option>`).join('')}</select></label>
      </div>
      ${issues.length ? `<div class="program-editor__issues" role="status">${issues.map((issue) => `<button data-action="b-open-issue" data-day="${issue.day || ''}" data-field="${issue.field || ''}" class="is-${issue.level}">${issue.level === 'error' ? 'Fix' : 'Check'} · ${escapeHtml(issue.message)}</button>`).join('')}</div>` : `<div class="program-editor__valid">Ready to train · no schedule issues found</div>`}
      ${volumeProjection}
      <div class="program-editor__preview-list">
        ${days.length ? days.map((day) => `<article class="program-editor__preview-day"><div><span>${day.label}</span><strong>${escapeHtml(day.title)}</strong></div>${day.run ? `<p class="program-editor__preview-run">Run · ${escapeHtml(day.run)}</p>` : ''}<ul>${day.lifts.map((lift) => `<li><span>${escapeHtml(lift.name)}</span><strong>${escapeHtml(String(lift.sets))} × ${escapeHtml(String(lift.reps))}</strong></li>`).join('')}</ul></article>`).join('') : `<div class="program-editor__empty-static"><strong>No training sessions yet</strong><span>Add a workout in Schedule.</span></div>`}
      </div>
      ${reconciliation.preservedDays ? `<p class="program-editor__preserved">${reconciliation.preservedDays} started or logged workout slot${reconciliation.preservedDays === 1 ? ' was' : 's were'} preserved while this plan changed.</p>` : ''}
    </section>
  `;
}

function renderProgramVolumeProjection(program) {
  const projection = projectProgramMuscleCredits(program, previewWeek);
  const priorities = effectiveMusclePriorities(appState, projection);
  const rows = Object.entries(projection.muscles)
    .map(([id, values]) => {
      const priority = priorities[id] || 'track';
      const reference = volumeReferenceForPriority(id, priority);
      return { id, name: MUSCLE_LABELS[id] || id, priority, reference, ...values };
    })
    .filter((row) => row.total > 0)
    .sort((a, b) => Number(a.priority === 'track') - Number(b.priority === 'track') || b.total - a.total || a.name.localeCompare(b.name));

  if (!rows.length) {
    return `<section class="program-editor__volume"><div class="program-editor__section-heading"><div><div class="program-editor__eyebrow">MUSCLE VOLUME</div><h3>Projected coverage</h3><p>Add mapped strength exercises to preview estimated set credits.</p></div></div></section>`;
  }

  return `<section class="program-editor__volume" aria-labelledby="builderVolumeTitle">
    <div class="program-editor__section-heading"><div><div class="program-editor__eyebrow">MUSCLE VOLUME</div><h3 id="builderVolumeTitle">Projected coverage</h3><p>Week ${escapeHtml(previewWeek)} · direct and supporting set credits</p></div></div>
    ${projection.deload ? '<div class="program-editor__volume-note">Planned deload · lower volume is expected and will not trigger a warning.</div>' : ''}
    <div class="program-editor__volume-list">${rows.map((row) => {
      const ceiling = Math.max(row.total, row.reference?.max || 0, 1);
      const directWidth = Math.min(100, row.direct / ceiling * 100);
      const indirectWidth = Math.min(100 - directWidth, row.indirect / ceiling * 100);
      const referenceText = row.reference
        ? `${row.reference.min}–${row.reference.max} general reference`
        : 'Tracked without a target';
      return `<div class="program-editor__volume-row">
        <div class="program-editor__volume-head"><span><strong>${escapeHtml(row.name)}</strong><small>${musclePriorityLabel(row.priority)}</small></span><b>${row.total.toFixed(row.total % 1 ? 1 : 0)}</b></div>
        <div class="program-editor__volume-track" aria-label="${escapeHtml(row.name)}: ${row.direct.toFixed(1)} direct and ${row.indirect.toFixed(1)} indirect credits"><span class="is-direct" style="width:${directWidth}%"></span><span class="is-indirect" style="width:${indirectWidth}%"></span></div>
        <div class="program-editor__volume-meta"><span>${row.direct.toFixed(row.direct % 1 ? 1 : 0)} direct · ${row.indirect.toFixed(row.indirect % 1 ? 1 : 0)} indirect</span><span>${referenceText}</span></div>
      </div>`;
    }).join('')}</div>
    <p class="program-editor__volume-caveat">Projection uses the same sets prescribed by the logger. References are general guidance, not personal minimum or recovery limits.</p>
  </section>`;
}

/**
 * What the Schedule row shows for one lift: the athlete's own target when set,
 * otherwise the week's default. `own` is what the row labels.
 */
function rowTarget(program, day, name) {
  const own = targetFor(program, day, name);
  if (own) return { sets: own.sets, reps: own.reps, own: true, effort: effortTargetText(own) };
  const mod = getWeekModifier(program, appState.currentWeek || '1') || {};
  if (!mod.sets && !mod.reps) return null;
  return { sets: mod.sets || 3, reps: mod.reps == null ? '8' : mod.reps, own: false };
}

/** Which row the target sheet is editing. */
let targetEdit = null;

function ensureTargetSheet() {
  let root = document.getElementById('builderTargetSheet');
  if (root) return root;
  root = document.createElement('div');
  root.id = 'builderTargetSheet';
  root.className = 'modal-overlay program-editor__target-overlay';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-labelledby', 'builderTargetTitle');
  root.setAttribute('data-modal-root', '');
  root.setAttribute('data-modal-close-action', 'b-close-target');
  root.setAttribute('inert', '');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `
    <div class="modal-content program-editor__target-sheet">
      <div class="program-editor__target-head">
        <h2 id="builderTargetTitle">Exercise target</h2>
        <button type="button" data-action="b-close-target" aria-label="Close target">×</button>
      </div>
      <div class="program-editor__target-body" tabindex="-1">
        <p id="builderTargetDefault" class="program-editor__target-default"></p>
        <div class="program-editor__target-grid">
          <label><span>Sets</span><input id="bTargetSets" type="number" min="1" max="12" step="1" inputmode="numeric"></label>
          <label><span>Reps</span><input id="bTargetReps" type="text" maxlength="24" placeholder="6-8" autocomplete="off"></label>
          <label><span>Rest (sec)</span><input id="bTargetRest" type="number" min="0" max="900" step="5" inputmode="numeric" placeholder="Week default"></label>
          <label><span id="bTargetWeightLabel">Starting load</span><input id="bTargetWeight" type="number" min="0" max="500" step="0.5" inputmode="decimal" placeholder="None"></label>
          <label><span>Target RIR min</span><input id="bTargetRirMin" type="number" min="0" max="4" step="0.5" inputmode="decimal" placeholder="Optional"></label>
          <label><span>Target RIR max</span><input id="bTargetRirMax" type="number" min="0" max="4" step="0.5" inputmode="decimal" placeholder="Optional"></label>
        </div>
        <p class="program-editor__target-hint">The week's deload still halves these sets. Rest and starting load are suggestions the logger uses. Optional effort target uses RIR (e.g. 1–2, which is RPE 8–9); leave blank when no effort range is prescribed. A plan effort range here takes priority over any exercise preference.</p>
      </div>
      <div class="program-editor__target-actions">
        <button type="button" class="program-editor__target-clear" data-action="b-target-clear">Use week default</button>
        <button type="button" class="program-editor__target-save" data-action="b-target-save">Save target</button>
      </div>
    </div>`;
  document.body.appendChild(root);
  return root;
}

function openLiftTargetSheet(day, index) {
  const program = getProgram();
  const name = program?.days?.[day]?.lifts?.[index];
  if (!program || !name) return;
  targetEdit = { day, index, name };
  const own = targetFor(program, day, name);
  const mod = getWeekModifier(program, appState.currentWeek || '1') || {};
  const root = ensureTargetSheet();
  const title = root.querySelector('#builderTargetTitle');
  if (title) title.textContent = name;
  const hint = root.querySelector('#builderTargetDefault');
  if (hint) {
    hint.textContent = `Week default: ${mod.sets || 3} × ${mod.reps == null ? '8' : mod.reps}${own ? ' · this exercise has its own target' : ''}`;
  }
  // Weight is STORED in kilograms (ST6); the field shows/accepts the athlete's
  // display unit. A 225 lb starting load must persist as 102.06 kg, not 225.
  const unit = appState.settings?.weightUnit === 'lbs' ? 'lbs' : 'kg';
  const set = (id, value) => {
    const input = /** @type {HTMLInputElement|null} */ (root.querySelector(id));
    if (input) input.value = value == null ? '' : String(value);
  };
  set('#bTargetSets', own?.sets ?? mod.sets ?? 3);
  set('#bTargetReps', own?.reps ?? mod.reps ?? '8');
  set('#bTargetRest', own?.restSec ?? '');
  set('#bTargetWeight', own?.weight != null ? displayWeightString(own.weight, unit) : '');
  set('#bTargetRirMin', own?.targetRirMin ?? '');
  set('#bTargetRirMax', own?.targetRirMax ?? '');
  const weightLabel = root.querySelector('#bTargetWeightLabel');
  if (weightLabel) weightLabel.textContent = `Starting load (${unit})`;
  const body = root.querySelector('.program-editor__target-body');
  if (body) body.scrollTop = 0;
  root.classList.add('active');
  openManagedModal(root, { initialFocus: '#bTargetSets' });
}

function closeLiftTargetSheet() {
  const root = document.getElementById('builderTargetSheet');
  if (!root) return;
  root.classList.remove('active');
  closeManagedModal(root);
  targetEdit = null;
}

function saveLiftTarget() {
  const program = getProgram();
  if (!program || !targetEdit) return;
  const root = document.getElementById('builderTargetSheet');
  const value = (id) => /** @type {HTMLInputElement|null} */ (root?.querySelector(id))?.value ?? '';
  const unit = appState.settings?.weightUnit === 'lbs' ? 'lbs' : 'kg';
  markUndoable(`Target for ${targetEdit.name}`);
  setLiftTarget(program, targetEdit.day, targetEdit.name, {
    sets: value('#bTargetSets'),
    reps: value('#bTargetReps'),
    restSec: value('#bTargetRest'),
    weight: toCanonicalWeight(value('#bTargetWeight'), unit),
    targetRirMin: value('#bTargetRirMin'),
    targetRirMax: value('#bTargetRirMax'),
  });
  persistProgram();
  closeLiftTargetSheet();
  renderBuilderUI();
}

function clearLiftTargetFromSheet() {
  const program = getProgram();
  if (!program || !targetEdit) return;
  markUndoable(`Removed ${targetEdit.name}'s target`);
  clearLiftTarget(program, targetEdit.day, targetEdit.name);
  persistProgram();
  closeLiftTargetSheet();
  renderBuilderUI();
}

function ensurePicker() {
  let root = document.getElementById('builderExercisePicker');
  if (root) return root;
  root = document.createElement('div');
  root.id = 'builderExercisePicker';
  root.className = 'modal-overlay program-editor__picker-overlay';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-labelledby', 'builderExercisePickerTitle');
  root.setAttribute('data-modal-root', '');
  root.setAttribute('data-modal-close-action', 'b-close-picker');
  root.setAttribute('inert', '');
  root.setAttribute('aria-hidden', 'true');
  const categoryOptions = EXERCISE_CATEGORIES.map((key) => `<option value="${key}">${EXERCISE_CATEGORY_LABELS[key]}</option>`).join('');
  const equipmentOptions = EQUIPMENT.map((key) => `<option value="${key}">${escapeHtml(equipmentLabel(key))}</option>`).join('');
  const muscleOptions = Object.entries(MUSCLE_GROUPS).map(([key, group]) => `<option value="${key}">${escapeHtml(group.label)}</option>`).join('');
  root.innerHTML = `<div class="modal-content program-editor__picker">
    <div class="program-editor__picker-head"><div><div class="program-editor__eyebrow">EXERCISE LIBRARY</div><h2 id="builderExercisePickerTitle">Add exercise</h2></div><button data-action="b-close-picker" aria-label="Close exercise picker">×</button></div>
    <label class="program-editor__picker-search"><span class="sr-only">Search exercises</span><input id="builderExerciseSearch" type="search" autocomplete="off" placeholder="Search bench, squat, row…"></label>
    <div class="program-editor__picker-filters">
      <label><span class="sr-only">Filter by muscle</span><select id="builderExerciseMuscle"><option value="">All muscles</option>${muscleOptions}</select></label>
      <label><span class="sr-only">Filter by movement</span><select id="builderExerciseCategory"><option value="">All movements</option>${categoryOptions}</select></label>
      <label><span class="sr-only">Filter by equipment</span><select id="builderExerciseEquipment"><option value="">All equipment</option>${equipmentOptions}</select></label>
    </div>
    <p id="builderExerciseSummary" class="program-editor__picker-summary" role="status" aria-live="polite"></p>
    <div id="builderExerciseResults" class="program-editor__picker-results"></div>
  </div>`;
  document.body.appendChild(root);
  return root;
}

function openExercisePicker(day, index = null) {
  pickerTarget = { day, index: Number.isInteger(index) ? index : null };
  const root = ensurePicker();
  const title = root.querySelector('#builderExercisePickerTitle');
  if (title) title.textContent = pickerTarget.index == null ? 'Add exercise' : 'Replace exercise';
  const search = /** @type {HTMLInputElement|null} */ (root.querySelector('#builderExerciseSearch'));
  const category = /** @type {HTMLSelectElement|null} */ (root.querySelector('#builderExerciseCategory'));
  const equipment = /** @type {HTMLSelectElement|null} */ (root.querySelector('#builderExerciseEquipment'));
  const muscle = /** @type {HTMLSelectElement|null} */ (root.querySelector('#builderExerciseMuscle'));
  if (search) search.value = '';
  if (category) category.value = '';
  if (equipment) equipment.value = '';
  if (muscle) muscle.value = '';
  // Initial/recent choices are shown immediately; the results list starts at the
  // top so the first match sits directly below the search field.
  renderPickerResults('');
  const results = root.querySelector('#builderExerciseResults');
  if (results) results.scrollTop = 0;
  root.classList.add('active');
  if (pickerViewportTeardown) { pickerViewportTeardown(); pickerViewportTeardown = null; }
  pickerViewportTeardown = trackVisibleViewport(typeof window !== 'undefined' ? window : undefined);
  // Size the picker to the REAL visible viewport so its scrollable results end
  // above the on-screen keyboard, and keep it correct as the keyboard toggles.
  // The managed modal owns dialog semantics, background scroll-lock, focus entry
  // (into the search field), focus trapping, Escape and Android Back.
  openManagedModal(root, { initialFocus: '#builderExerciseSearch' });
}

function closeExercisePicker() {
  if (pickerViewportTeardown) { pickerViewportTeardown(); pickerViewportTeardown = null; }
  const root = document.getElementById('builderExercisePicker');
  if (!root) { pickerTarget = null; return; }
  root.classList.remove('active');
  closeManagedModal(root);
  pickerTarget = null;
}

function renderPickerResults(query) {
  const target = document.getElementById('builderExerciseResults');
  if (!target) return;
  const category = /** @type {HTMLSelectElement|null} */ (document.getElementById('builderExerciseCategory'))?.value || '';
  const equipment = /** @type {HTMLSelectElement|null} */ (document.getElementById('builderExerciseEquipment'))?.value || '';
  const muscleGroup = /** @type {HTMLSelectElement|null} */ (document.getElementById('builderExerciseMuscle'))?.value || '';
  const allMatches = browseExercises({ query, category, equipment, muscleGroup }, 500);
  const matches = allMatches.slice(0, 80);
  // A typed custom name has no catalogue muscle data, so it cannot honestly be
  // offered while a muscle filter is narrowing the list — same rule the existing
  // category/equipment filters already follow.
  const custom = String(query || '').trim() && !category && !equipment && !muscleGroup
    ? `<button class="program-editor__custom-exercise" data-action="b-pick-custom" data-name="${escapeHtml(String(query).trim().slice(0, 80))}"><span><strong>Use “${escapeHtml(String(query).trim().slice(0, 80))}”</strong><small>Create a custom exercise name</small></span><b>+</b></button>`
    : '';
  target.innerHTML = `${matches.map((item) => `<div class="program-editor__picker-result">
    <button data-action="b-pick-exercise" data-name="${escapeHtml(item.name)}"><span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.movement.replaceAll('_', ' '))} · ${escapeHtml(item.equipment.map(equipmentLabel).join(', '))}</small></span><b>+</b></button>
    <button class="program-editor__picker-info" data-action="b-exercise-info" data-name="${escapeHtml(item.name)}" aria-label="View details for ${escapeHtml(item.name)}">i</button>
  </div>`).join('')}${custom}${!matches.length && !custom ? '<p class="program-editor__picker-empty">No matches. Try another search or clear a filter.</p>' : ''}`;
  const summary = document.getElementById('builderExerciseSummary');
  if (summary) {
    const visible = allMatches.length > matches.length ? `Showing ${matches.length} of ${allMatches.length}` : `${allMatches.length}`;
    const muscleLabel = muscleGroup ? MUSCLE_GROUPS[muscleGroup]?.label : '';
    summary.textContent = `${visible} exercise${allMatches.length === 1 ? '' : 's'}${muscleLabel ? ` · ${muscleLabel}` : ''}${equipment ? ` · ${equipmentLabel(equipment)}` : ''}`;
  }
}

function sameExercise(a, b) {
  const aId = canonicalExerciseId(a);
  const bId = canonicalExerciseId(b);
  return aId && bId ? aId === bId : normaliseExerciseName(a) === normaliseExerciseName(b);
}

function chooseExercise(name) {
  const program = getProgram();
  if (!program || !pickerTarget || !String(name || '').trim()) return;
  const lifts = program.days[pickerTarget.day].lifts;
  const duplicate = lifts.some((existing, index) => index !== pickerTarget.index && sameExercise(existing, name));
  if (duplicate) {
    const results = document.getElementById('builderExerciseResults');
    if (results) results.insertAdjacentHTML('afterbegin', `<p class="program-editor__picker-error">${escapeHtml(name)} is already in this workout.</p>`);
    return;
  }
  // Central mutation helpers keep day.lifts (the canonical name/order source) in
  // sync with the day's duplicated desc/workoutPreview representations so a
  // replaced exercise can't linger in a preview and a replacement inherits the
  // old slot's prescription where the description carried one.
  const day = program.days[pickerTarget.day];
  markUndoable(pickerTarget.index == null
    ? `Added ${name}`
    : `Replaced ${day.lifts[pickerTarget.index]} with ${name}`);
  if (pickerTarget.index == null) addProgramExercise(day, name);
  else replaceProgramExercise(day, pickerTarget.index, name, { program, dayKey: pickerTarget.day });
  persistProgram();
  closeExercisePicker();
  renderBuilderUI();
}

function setDayField(day, field, value) {
  const program = getProgram();
  if (!program) return;
  program.days[day][field] = value;
  persistProgram();
}

function moveLift(day, index, direction) {
  const program = getProgram();
  const target = program?.days?.[day];
  const name = target?.lifts?.[index];
  const snapshot = captureProgramDraft(program, `Moved ${name}`);
  if (!moveProgramExercise(target, index, index + direction)) return;
  editorUndo = snapshot; // only after the move actually happened
  persistProgram();
  renderBuilderUI();
}

// These three used to open a confirmation modal each. They now snapshot and let
// the athlete take the edit back, per interaction principle 5 — a dialog asks a
// question before the fact and still leaves a mistake permanent, while Undo
// answers the case a confirmation was actually protecting against. All three
// change the PLAN only; logged workouts live in `state.weeks` and are untouched
// either way.
function removeLift(day, index) {
  const program = getProgram();
  const lifts = program?.days?.[day]?.lifts;
  if (!Array.isArray(lifts) || !lifts[index]) return;
  markUndoable(`Removed ${lifts[index]}`);
  removeProgramExercise(program.days[day], index, { program, dayKey: day });
  persistProgram();
  renderBuilderUI();
}

function makeRestDay(day) {
  const program = getProgram();
  if (!program) return;
  markUndoable(`${EDITOR_DAY_LABELS[day]} is now a rest day`);
  makeProgramDayRest(program.days[day], { program, dayKey: day });
  persistProgram();
  renderBuilderUI();
}

function copyDay(targetDay) {
  const program = getProgram();
  const select = /** @type {HTMLSelectElement|null} */ (document.getElementById('builderCopySource'));
  const sourceDay = select?.value;
  if (!program || !sourceDay) return;
  markUndoable(`Copied ${EDITOR_DAY_LABELS[sourceDay]} over ${EDITOR_DAY_LABELS[targetDay]}`);
  if (copyProgramDay(program, sourceDay, targetDay)) {
    persistProgram();
    renderBuilderUI();
  } else {
    editorUndo = null; // nothing changed, so there is nothing to offer back
  }
}

function copyPreviousWeek(week) {
  const program = getProgram();
  const prior = program?.weeklyVolModifiers?.[String(Number(week) - 1)];
  if (!program || !prior) return;
  program.weeklyVolModifiers[week] = { ...prior };
  persistProgram();
  renderBuilderUI();
}

function closeBuilder() {
  closeExercisePicker();
  const container = document.getElementById('builderViewContainer');
  if (container) container.style.display = 'none';
  const library = document.getElementById('programLibraryScreen');
  if (library) library.style.display = 'block';
  document.dispatchEvent(new CustomEvent('app:library-updated'));
}

document.addEventListener('click', async (event) => {
  const target = /** @type {HTMLElement|null} */ (event.target instanceof Element ? event.target.closest('[data-action]') : null);
  if (!target) return;
  const action = target.dataset.action;
  const day = target.dataset.day;
  const index = Number.parseInt(target.dataset.i || '', 10);

  if (action === 'b-close-picker') closeExercisePicker();
  else if (action === 'b-exercise-info') openExerciseDetail(target.dataset.name || '');
  else if (action === 'b-pick-exercise' || action === 'b-pick-custom') chooseExercise(target.dataset.name || '');
  // The target sheet lives at body level (managed modal), like the picker, so
  // its actions must be routed before the builder-container guard.
  else if (action === 'b-close-target') closeLiftTargetSheet();
  else if (action === 'b-target-save') saveLiftTarget();
  else if (action === 'b-target-clear') clearLiftTargetFromSheet();
  // The row menu is appended to <body>, so it is outside the builder container.
  // While the editor is open it is the editor's menu and its actions must route.
  else if (!target.closest('#builderViewContainer')
    && !(target.closest('.action-menu') && document.getElementById('builderViewContainer')?.style.display !== 'none')) return;
  else if (action === 'close-builder' && !goBack('plan-editor')) closeBuilder();
  else if (action === 'b-section') {
    const section = target.dataset.section || 'schedule';
    // One scroll: the chips are anchors, not tabs. Returning from a day first
    // puts the plan screen back in the DOM, then the anchor scrolls to it.
    activeSection = 'plan';
    if (section !== 'schedule') _openFolds.add(section);
    renderBuilderUI();
    if (section !== 'schedule') {
      const anchor = document.getElementById(`builderSection-${section}`);
      if (anchor) {
        try { anchor.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* best effort */ }
      }
    }
  }
  else if (action === 'b-close-day') { activeSection = 'plan'; renderBuilderUI(); }
  else if (action === 'b-select-day' && day) { selectedDay = day; activeSection = 'day'; renderBuilderUI(); }
  else if (action === 'b-open-picker' && day) openExercisePicker(day, Number.isNaN(index) ? null : index);
  else if (action === 'b-lift-target' && day && Number.isInteger(index)) openLiftTargetSheet(day, index);
  else if (action === 'b-row-menu' && day && Number.isInteger(index)) {
    const program = getProgram();
    const name = program?.days?.[day]?.lifts?.[index];
    if (name) {
      openActionMenu(target, exerciseRowMenuItems({
        day, index, count: program.days[day].lifts.length, name,
      }), { label: 'Exercise actions' });
    }
  }
  else if (action === 'b-move-up' && day) moveLift(day, index, -1);
  else if (action === 'b-move-down' && day) moveLift(day, index, 1);
  else if (action === 'b-remove-lift' && day) removeLift(day, index);
  else if (action === 'b-exercise-settings' && day && Number.isInteger(index)) {
    // Preferences are keyed by the canonical exercise name, exactly like the
    // cockpit. The sheet re-renders the builder when it closes so a newly set
    // note/link appears on the row immediately.
    const program = getProgram();
    const name = program?.days?.[day]?.lifts?.[index];
    if (name) openExerciseOptions(name, { onClose: () => renderBuilderUI() });
  }
  else if (action === 'b-mark-rest' && day) makeRestDay(day);
  else if (action === 'b-mark-training' && day) {
    const program = getProgram();
    if (program) { program.days[day].title = 'Training'; persistProgram(); renderBuilderUI(); openExercisePicker(day); }
  }
  else if (action === 'b-copy-day' && day) copyDay(day);
  else if (action === 'b-copy-week') copyPreviousWeek(target.dataset.wk || '');
  else if (action === 'b-week-deload') {
    const program = getProgram();
    if (program) { markWeekDeload(program, target.dataset.wk); persistProgram(); renderBuilderUI(); }
  }
  else if (action === 'b-prog-mode') {
    progressionMode = target.dataset.mode === 'advanced' ? 'advanced' : 'simple';
    renderBuilderUI();
  }
  else if (action === 'b-prog-style') {
    const program = getProgram();
    if (program) {
      program.progressionStyle = normalizeProgressionStyle(target.dataset.style);
      persistProgram({ reconcile: false });
      renderBuilderUI();
    }
  }
  else if (action === 'b-prog-style-reset') {
    const program = getProgram();
    if (program) {
      delete program.progressionStyle;
      persistProgram({ reconcile: false });
      renderBuilderUI();
    }
  }
  else if (action === 'b-prog-shape') {
    const picked = PROGRESSION_SHAPES.find((shape) => shape.id === target.dataset.shape);
    shapeChoice = /** @type {any} */ (picked?.id || 'steady');
    renderBuilderUI(); // preview only — nothing is written until Apply
  }
  else if (action === 'b-prog-apply') {
    const program = getProgram();
    if (program) {
      markUndoable('Progression applied to every week');
      applyProgressionShape(program, shapeChoice, { deloadEvery });
      persistProgram();
      renderBuilderUI();
    }
  }
  else if (action === 'b-undo') undoLastEdit();
  else if (action === 'b-open-issue') {
    if (day) { selectedDay = day; activeSection = 'schedule'; renderBuilderUI(); }
    else if (target.dataset.field === 'name') document.getElementById('programEditorTitle')?.focus();
    else { activeSection = 'schedule'; renderBuilderUI(); }
  }
});

document.addEventListener('input', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
  if (target.id === 'builderExerciseSearch') { renderPickerResults(target.value); return; }
  if (!target.closest('#builderViewContainer')) return;
  const action = target.dataset.action;
  const program = getProgram();
  if (!program) return;
  if (action === 'b-program-name') {
    const raw = target.value;
    const next = normaliseProgramName(raw);
    if (next !== raw) {
      const caret = target.selectionStart ?? raw.length;
      target.value = next;
      const nextCaret = Math.max(0, Math.min(next.length, caret - (raw.length - next.length)));
      target.setSelectionRange(nextCaret, nextCaret);
    }
    if (target instanceof HTMLTextAreaElement) resizeProgramNameField(target);
    program.name = target.value;
    persistProgram({ reconcile: false });
  }
  else if (action === 'b-program-focus') {
    if (!program.dossier) program.dossier = {};
    program.dossier.focus = target.value;
    persistProgram({ reconcile: false });
  }
  else if (action === 'b-day-title') setDayField(target.dataset.day, 'title', target.value);
  else if (action === 'b-day-runs') setDayField(target.dataset.day, 'runs', target.value);
  else if (action === 'b-week-sets') { setWeekField(program, target.dataset.wk, 'sets', target.value); persistProgram(); }
  else if (action === 'b-week-reps') { setWeekField(program, target.dataset.wk, 'reps', target.value); persistProgram(); }
  else if (action === 'b-week-label') { setWeekField(program, target.dataset.wk, 'intensityLabel', target.value); persistProgram(); }
});

// Enter commits the single-line name and leaves the field; a newline never
// reaches saved plan data. Shift+Enter deliberately behaves the same way.
document.addEventListener('keydown', (event) => {
  const target = event.target;
  if (target instanceof HTMLTextAreaElement
    && target.dataset.action === 'b-program-name'
    && event.key === 'Enter') {
    event.preventDefault();
    target.blur();
  }
});

document.addEventListener('change', (event) => {
  const target = /** @type {HTMLInputElement|HTMLSelectElement|null} */ (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement ? event.target : null);
  if (target?.id === 'builderExerciseCategory' || target?.id === 'builderExerciseEquipment' || target?.id === 'builderExerciseMuscle') {
    const search = /** @type {HTMLInputElement|null} */ (document.getElementById('builderExerciseSearch'));
    renderPickerResults(search?.value || '');
    return;
  }
  if (!target?.closest('#builderViewContainer')) return;
  const program = getProgram();
  if (!program) return;
  if (target.dataset.action === 'b-program-weeks') {
    const minimum = appState.activeProgramId === program.id ? Math.max(1, Number(appState.currentWeek) || 1) : 1;
    program.totalWeeks = Math.max(minimum, Math.min(52, Math.round(Number(target.value) || 12)));
    ensureWeeklyMods(program);
    persistProgram();
    renderBuilderUI();
  } else if (target.dataset.action === 'b-preview-week') {
    previewWeek = target.value;
    renderBuilderUI();
  } else if (target.dataset.action === 'b-prog-deload') {
    // Preview only, like the shape buttons — the block is not written until Apply.
    deloadEvery = Math.max(0, Math.round(Number(target.value) || 0));
    renderBuilderUI();
  }
});
