// @ts-check
// =============================================================================
// EXERCISE LIBRARY DETAIL VIEW (js/exercises/view-library-detail.js)
// — roadmap §25 / EX2
//
// The pushed face behind a library row. It answers two questions with the
// athlete's own history — "what is my best?" and "when did I last do this?" —
// and hands the full story to the existing Progress drilldown. It is a string
// builder, so an unreviewed catalogue entry or a custom name can be tested
// without a browser.
// =============================================================================
import { escapeHtml, plural } from '../util.js';
import { canonicalExerciseId } from './catalog.js';
import { buildLibraryDetailModel } from './library-detail-model.js';

/** The best card's heading states the quantity, not just "best". */
function bestTitle(best) {
  if (!best) return 'Best';
  if (best.kind === 'e1rm') return 'Best estimated 1RM';
  if (best.kind === 'time') return 'Best hold';
  if (best.kind === 'distance') return 'Best carry';
  return 'Best working set';
}

function bestMetaHTML(model) {
  const best = model.best;
  if (!best) return '';
  const parts = [];
  if (best.dateLabel) parts.push(best.dateLabel);
  if (best.legacy) parts.push('Earlier history · individual sets not stored');
  else if (best.kind === 'reps' && best.e1rm > 0) {
    parts.push(`est. 1RM ${best.e1rm}${model.unit}`);
  }
  return parts.length ? `<p class="exercise-detail-meta">${escapeHtml(parts.join(' · '))}</p>` : '';
}

function bestCardHTML(model) {
  if (!model.best) return '';
  return `<article class="exercise-detail-card" data-exercise-best>
    <p class="exercise-detail-label">${escapeHtml(bestTitle(model.best))}</p>
    <p class="exercise-detail-value">${escapeHtml(model.best.text)}</p>
    ${bestMetaHTML(model)}
  </article>`;
}

function lastCardHTML(model) {
  if (model.last) {
    const sets = Number(model.last.sets) || 0;
    const meta = [model.last.dateLabel, sets ? `${sets} ${plural(sets, 'set')}` : '']
      .filter(Boolean).join(' · ');
    return `<article class="exercise-detail-card" data-exercise-last>
      <p class="exercise-detail-label">Last performed</p>
      <p class="exercise-detail-value">${escapeHtml(model.last.text)}</p>
      ${meta ? `<p class="exercise-detail-meta">${escapeHtml(meta)}</p>` : ''}
    </article>`;
  }
  if (model.hasHistory) {
    // A rescued pre-catalogue best is real, but its individual sets are not in
    // the log. Saying so beats inventing a date or a "last time" to match it.
    return `<article class="exercise-detail-card" data-exercise-last="none">
      <p class="exercise-detail-label">Last performed</p>
      <p class="exercise-detail-value exercise-detail-value--quiet">Not in your logged history</p>
      <p class="exercise-detail-meta">Only your earlier best is preserved.</p>
    </article>`;
  }
  return '';
}

function factsHTML(model) {
  if (model.custom) {
    return '<p class="exercise-detail-meta">Your own exercise · no catalogue metadata</p>';
  }
  // The three vocabularies overlap ("Legs" is a category AND a muscle group;
  // Sled Push has "Conditioning" twice). Repeating a word in a two-line facts
  // block reads like a rendering bug, so the same label appears once.
  const category = model.categoryLabel;
  const movement = model.movementLabel.toLowerCase() === category.toLowerCase()
    ? ''
    : model.movementLabel;
  const muscleGroups = model.muscleGroupLabels
    .filter((label) => label.toLowerCase() !== category.toLowerCase())
    .join(' · ');
  const first = [category, movement].filter(Boolean).join(' · ');
  const second = [muscleGroups, model.equipmentLabels.join(', ')].filter(Boolean).join(' · ');
  return [first, second]
    .filter(Boolean)
    .map((line, index) => `<p class="exercise-detail-meta${index ? ' exercise-detail-meta--quiet' : ''}">${escapeHtml(line)}</p>`)
    .join('');
}

function guideNoteHTML(model) {
  if (model.custom) return '<p class="exercise-detail-note">This is your own exercise, so there is no catalogue form guide.</p>';
  if (model.reviewed) return '';
  return '<p class="exercise-detail-note">Form guide not reviewed yet. Muscles and equipment come from the catalogue; authored steps and safety notes are not available.</p>';
}

function actionsHTML(model) {
  const actions = [];
  if (model.canOpenProgress) {
    const entity = canonicalExerciseId(model.name) || `custom:${model.name}`;
    actions.push(`<button type="button" class="exercise-detail-cta" data-action="open-analytics"
      data-context="exercise" data-entity="${escapeHtml(entity)}" data-entity-name="${escapeHtml(model.name)}"
      aria-label="Open ${escapeHtml(model.name)} in Progress">Open in Progress <span aria-hidden="true">→</span></button>`);
  }
  if (model.reviewed) {
    actions.push(`<button type="button" class="exercise-detail-cta exercise-detail-cta--quiet" data-action="el-info"
      data-exname="${escapeHtml(model.name)}" aria-label="Open the form guide for ${escapeHtml(model.name)}">Open form guide</button>`);
  }
  if (!actions.length) return '';
  return `<div class="exercise-detail-actions">${actions.join('')}</div>`;
}

/**
 * The whole face. It is one string so the security contract (a hostile custom
 * name never becomes markup) is a unit test, not a browser assertion.
 * @param {any} state
 * @param {string} value
 */
export function libraryDetailHTML(state, value) {
  const model = buildLibraryDetailModel(state, value);
  const back = `<button type="button" class="subview-back-btn" data-action="back-to-exercise-library" aria-label="Back to the exercise library">
    <span class="subview-back-arrow" aria-hidden="true">←</span><span class="subview-back-label">Back to Exercises</span>
  </button>`;

  if (!model) {
    return `<div class="library-screen exercise-detail-screen">
      ${back}
      <div class="exercise-detail-empty"><strong>Exercise not found</strong><p>That exercise is no longer available.</p></div>
    </div>`;
  }

  const body = model.hasHistory
    ? `${bestCardHTML(model)}${lastCardHTML(model)}`
    : `<div class="exercise-detail-empty" data-exercise-empty>
        <strong>No completed sets yet</strong>
        <p>Log this exercise in a workout and your best and last performed will appear here.</p>
      </div>`;

  return `<div class="library-screen exercise-detail-screen" data-exercise-detail-name="${escapeHtml(model.name)}">
    <header class="exercise-detail-head">
      ${back}
      <p class="exercise-detail-eyebrow">${model.custom ? 'CUSTOM EXERCISE' : 'EXERCISE'}</p>
      <h1 class="exercise-detail-title" id="trainExerciseTitle">${escapeHtml(model.name)}</h1>
      ${factsHTML(model)}
    </header>
    <section class="exercise-detail-performance" aria-label="Your history with ${escapeHtml(model.name)}">
      ${body}
    </section>
    ${actionsHTML(model)}
    ${guideNoteHTML(model)}
  </div>`;
}

/**
 * Paint the pushed face. The screen is loaded on demand with the library, so
 * this module is never on the boot path.
 * @param {HTMLElement|null} container
 * @param {any} state
 * @param {string} value
 */
export function paintLibraryDetail(container, state, value) {
  if (!container) return;
  container.innerHTML = libraryDetailHTML(state, value);
}
