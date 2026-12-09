// @ts-check
// HOME TODAY CARD
// A pure, calendar-day-aware presentation model for Home's single primary
// action. It deliberately does not trust the cockpit's last-selected day.
import { dateKey, todayProgramDay } from '../dates.js';
import { plural } from '../util.js';
import { indexSlotsByDate } from '../analytics/weekly-aggregate.js';
import { plannedDayProgress } from '../analytics/plan-progress.js';
import { evaluateSessionCompletion, classifyPlannedSession } from '../workout/completion-policy.js';
import { activeOneOffSession } from '../workout/one-off-session.js';
import { explicitSessionStatus, SESSION_STATUS } from '../workout/session-status.js';
import { buildSessionSummary, sessionSummaryHTML } from './session-summary.js';
import { buildDayRecap } from './week-view.js';
import { sessionExercisePreview } from '../workout/session-preview.js';
import { hasAnyStoredTraining } from '../analytics/logged-days.js';
import { moduleEnabled } from '../modules.js';
import { wellnessHasObservation } from '../metrics/wellness.js';

const DAY_NAMES = Object.freeze({
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday',
  fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
});

// Re-exported for the callers that have always imported it from here; the
// implementation now lives with the other date primitives in `js/dates.js`.
export { todayProgramDay };

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[char]));
}

function firstSentence(value, fallback = '') {
  const text = String(value || '').trim();
  if (!text) return fallback;
  const match = text.match(/^.*?[.!?](?:\s|$)/);
  return (match?.[0] || text).trim();
}

function programSession(program, day) {
  const blueprint = program?.days?.[day] || null;
  const planned = classifyPlannedSession(blueprint);
  return {
    blueprint,
    planned,
    title: blueprint?.title || planned.label,
  };
}

function completionFor(state, program, weekKey, day) {
  return evaluateSessionCompletion(state, program, weekKey, day);
}

// The completed card names what happened, not the whole hybrid prescription:
// a strength-only half drops the run, a run-only half never claims the lift.
function completedDayTitle(state, program, dateISO, fallback) {
  const lookup = (id) => (id && id === state?.activeProgramId ? program : null);
  return buildDayRecap(state, dateISO, undefined, lookup)?.title || fallback;
}

function isOpenCompletion(state, week, day, completion) {
  return explicitSessionStatus(week, day) === SESSION_STATUS.IN_PROGRESS
    || (!!completion?.anyLogged && !completion.finished);
}

function completedToday(state, program, weekKey, todayISO) {
  const week = state?.weeks?.[weekKey] || {};
  for (const day of Object.keys(week.dates || {})) {
    if (week.dates?.[day] !== todayISO) continue;
    const completion = completionFor(state, program, weekKey, day);
    if (completion.finished) return { day, completion };
  }
  return null;
}

function openSessionToday(state, program, weekKey, todayISO) {
  const week = state?.weeks?.[weekKey] || {};
  for (const day of Object.keys(week.dates || {})) {
    if (week.dates?.[day] !== todayISO) continue;
    const completion = completionFor(state, program, weekKey, day);
    if (isOpenCompletion(state, week, day, completion)) return { day, completion };
  }
  return null;
}

function unresolvedProgramSession(state, program, weekKey, todayDay, todayISO) {
  const week = state?.weeks?.[weekKey] || {};
  for (const day of Object.keys(program?.days || {})) {
    if (day === todayDay) continue;
    const completion = completionFor(state, program, weekKey, day);
    if (!isOpenCompletion(state, week, day, completion)) continue;
    const loggedDate = week.dates?.[day] || null;
    if (loggedDate === todayISO) continue;
    return { day, completion, loggedDate };
  }
  return null;
}

// Calendar-date completion from an ARCHIVED/imported slot. Work in the active
// program slot is owned by completionFor(): treating an off-plan lift there as
// an "imported completion" replaced Start/Resume with Review and stranded the
// session (caught by touch-target and performance-baseline). Only a slot the
// active slot cannot see can prove the day is done.
function calendarCompletedToday(state, program, todayISO, activeWeekKey) {
  const index = indexSlotsByDate(state);
  const slots = index.allByDate?.get(todayISO) || [];
  const hasForeignSlot = slots.some((slot) => String(slot.weekKey) !== String(activeWeekKey));
  if (!hasForeignSlot) return null;
  const lookup = (id) => (id && id === state?.activeProgramId ? program : null);
  const summary = buildDayRecap(state, todayISO, index, lookup);
  if (!summary?.hasData) return null;
  return { date: todayISO, slots, summary };
}

/**
 * The coaching sentence for the ready card. The readiness score lives in its
 * own row (readinessModel), so this never repeats the number.
 */
function readinessGuidance(model, fallback) {
  const rec = model?.rec || {};
  // The score, its confidence and its evidence are the readiness STRIP's job
  // (it is visible while the ready card is collapsed). Guidance stays advice,
  // so the number has exactly one owner inside this card.
  if (rec.badge === 'Getting Started') {
    return 'Log this session to start personalising your guidance.';
  }
  return rec.headline || fallback;
}

/**
 * The readiness read for the Today card: score, status, confidence, the signals
 * it was built from, and (only with two or more signals) the one holding it
 * back. Rendered as one visible row, because the collapsed card used to hide
 * this number inside a detail block the athlete had to open.
 *
 * @param {any} model
 * @param {any} state
 */
function readinessModel(model, state) {
  const ready = model?.ready;
  if (!ready?.hasData || ready.score == null) return null;
  const evidence = Array.isArray(ready.evidence)
    ? ready.evidence
      .filter((item) => item && item.label)
      .map((item) => ({ key: item.key || '', label: String(item.label), score: Number(item.score) }))
    : [];
  const score = Number(ready.score);
  return {
    score,
    status: ready.status || '',
    confidence: ready.confidence || 'none',
    evidence,
    // The limiting signal and the tone are owned by analytics/readiness.js, so
    // Home and the Progress band can never describe the same score differently.
    limiting: ready.limiting || null,
    tone: ready.tone || (score >= 70 ? 'good' : score >= 40 ? 'moderate' : 'rest'),
    // The detail behind the read belongs to the Recovery module. With that
    // module off the row still states the day's read; it just is not a link.
    linked: moduleEnabled(state, 'recovery'),
  };
}

function completedMeta(dayLabel, summary) {
  const finished = summary?.finishedAt ? new Date(summary.finishedAt) : null;
  const time = finished && !Number.isNaN(finished.getTime())
    ? finished.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';
  return [dayLabel, time ? `finished ${time}` : 'workout logged'].filter(Boolean).join(' · ');
}

function baseModel({ state, program, model, briefing, now, offline, tz, todayDay: requestedDay }) {
  const todayDay = requestedDay || todayProgramDay(now, tz);
  return {
    state: 'ready',
    tone: 'ready',
    eyebrow: 'Today',
    day: todayDay,
    dayLabel: DAY_NAMES[todayDay],
    todayLabel: DAY_NAMES[todayDay],
    title: '',
    meta: '',
    guidance: '',
    primary: null,
    secondary: null,
    evidence: briefing?.coach?.evidence || null,
    readiness: readinessModel(model, state),
    offline: !!offline,
    week: String(state?.currentWeek || '1'),
    weightUnit: state?.settings?.weightUnit === 'lbs' ? 'lbs' : 'kg',
    distanceUnit: state?.settings?.distanceUnit === 'mi' ? 'mi' : 'km',
    programName: program?.name || program?.title || '',
    model,
  };
}

/**
 * @param {{
 *  state:any, program?:any, model?:any, briefing?:any,
 *  now?:Date, offline?:boolean, tz?:string, todayDay?:string, noSession?:boolean
 * }} options
 */
export function buildTodayCardModel(options) {
  const {
    state, program = null, model = null, briefing = null,
    now = new Date(), offline = false, tz = undefined, todayDay = null, noSession = false,
  } = options;
  const todayISO = dateKey(now, tz);
  const card = baseModel({ state, program, model, briefing, now, offline, tz, todayDay });
  const weekKey = card.week;

  // A one-off strength session is the most explicit unfinished intent. Keep it
  // resumable even after midnight; starting another activity must not bury it.
  const oneOff = activeOneOffSession(state);
  if (oneOff) {
    const day = oneOff.week.sessionDay || card.day;
    const completion = completionFor(state, program, oneOff.key, day);
    const startedToday = oneOff.week.dates?.[day] === todayISO;
    card.state = startedToday ? 'in_progress' : 'unresolved';
    card.tone = 'progress';
    card.day = day;
    card.dayLabel = DAY_NAMES[day] || card.dayLabel;
    card.eyebrow = startedToday ? 'In progress' : `Unfinished ${card.dayLabel}`;
    card.title = oneOff.week.sessionTitle || 'Strength Workout';
    card.meta = startedToday
      ? (completion.progressLabel || 'Workout started')
      : `Today is ${card.todayLabel} · ${completion.progressLabel || 'workout started'}`;
    card.guidance = startedToday
      ? 'Your work is saved. Pick up where you left off.'
      : `Started ${oneOff.week.dates?.[day] || 'earlier'} · finish or discard it before starting today's session.`;
    card.primary = { action: 'start-today-workout', label: 'Resume workout' };
    return card;
  }

  if (!program) {
    card.state = 'no_plan';
    card.tone = 'quiet';
    card.eyebrow = 'Set up your training';
    card.title = 'No active plan';
    card.meta = 'Choose a plan to put the right session here each day.';
    card.guidance = 'Your existing workout history is safe and still available in Progress.';
    card.primary = { action: 'switch-tab', target: 'program', label: 'Choose a plan' };
    card.evidence = null;
    card.readiness = null;
    return card;
  }

  const todayCompleted = completedToday(state, program, weekKey, todayISO);
  if (todayCompleted) {
    const session = programSession(program, todayCompleted.day);
    card.state = 'completed';
    card.tone = 'complete';
    card.eyebrow = 'Completed';
    card.day = todayCompleted.day;
    card.dayLabel = DAY_NAMES[todayCompleted.day] || card.dayLabel;
    // Name what happened, not the whole hybrid prescription.
    card.title = completedDayTitle(state, program, todayISO, session.title);
    card.summary = buildSessionSummary(state, weekKey, todayCompleted.day);
    card.meta = completedMeta(card.dayLabel, card.summary);
    card.guidance = 'Today’s work is safely logged. Recover now; the details remain editable.';
    card.primary = { action: 'open-today-summary', day: todayCompleted.day, label: 'Review workout' };
    card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
    return card;
  }

  const todayOpen = openSessionToday(state, program, weekKey, todayISO);
  if (todayOpen) {
    const session = programSession(program, todayOpen.day);
    card.state = 'in_progress';
    card.tone = 'progress';
    card.eyebrow = 'In progress';
    card.day = todayOpen.day;
    card.dayLabel = DAY_NAMES[todayOpen.day] || card.dayLabel;
    card.title = session.title;
    card.meta = todayOpen.completion.progressLabel || session.planned.label;
    card.guidance = 'Your work is saved. Pick up where you left off.';
    card.primary = { action: 'select-program-workout', day: todayOpen.day, label: 'Resume workout' };
    card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
    return card;
  }

  const unresolved = unresolvedProgramSession(state, program, weekKey, card.day, todayISO);
  if (unresolved) {
    const session = programSession(program, unresolved.day);
    card.state = 'unresolved';
    card.tone = 'progress';
    card.day = unresolved.day;
    card.dayLabel = DAY_NAMES[unresolved.day] || unresolved.day;
    card.eyebrow = `Unfinished ${card.dayLabel}`;
    card.title = session.title;
    card.meta = `Today is ${card.todayLabel} · ${unresolved.completion.progressLabel}`;
    card.guidance = `Finish or discard ${card.dayLabel}'s workout before starting today's session.`;
    card.primary = { action: 'select-program-workout', day: unresolved.day, label: 'Resume workout' };
    return card;
  }

  const todaySession = programSession(program, card.day);
  const todayCompletion = completionFor(state, program, weekKey, card.day);
  const todaySlotDate = state?.weeks?.[weekKey]?.dates?.[card.day] || null;
  // Work already stored in today's program slot belongs to today; work stored in
  // the same weekday slot under a frozen week belongs to ITS date. The old code
  // ignored that and could mark today "completed" from last week's session.
  const todaySlotIsToday = !todaySlotDate || todaySlotDate === todayISO;
  card.title = todaySession.title;
  // The header chip already states the program week; repeating it here was a
  // third copy on one screen.
  card.meta = `${card.dayLabel} · ${todaySession.planned.label}`;

  // Imported/archived work on today's real date. It can never be found by
  // scanning weeks[currentWeek], so without this the card offered "Start
  // workout" while the week rail already showed today as done.
  const calendarDone = calendarCompletedToday(state, program, todayISO, weekKey);
  if (calendarDone && !(todaySlotIsToday && todayCompletion.anyLogged)) {
    // Same modality-aware rule as the week rail: a walk does not satisfy a run
    // day and a run does not satisfy a lifting day. Activity that does not meet
    // the plan stays visible as a note, and the planned session stays startable.
    const calendarProgress = !noSession && !todaySession.planned.isRest
      ? plannedDayProgress({
        state, program, blueprint: todaySession.blueprint, slots: calendarDone.slots,
      })
      : null;
    if (!calendarProgress || calendarProgress.logged) {
      card.state = 'completed';
      card.tone = 'complete';
      card.eyebrow = 'Completed';
      card.title = calendarDone.summary.title || card.title;
      card.summary = calendarDone.summary;
      card.meta = completedMeta(card.dayLabel, card.summary);
      card.guidance = 'Today’s work is safely logged. Recover now; the details remain editable.';
      card.primary = { action: 'home-open-day-activity', date: todayISO, label: 'Review activity' };
      card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
      return card;
    }
    card.calendarActivityNote = calendarProgress.hasStrength
      ? 'strength work already logged today'
      : calendarProgress.hasRun ? 'run already logged today' : 'walk already logged today';
  }

  if (todaySlotIsToday && todayCompletion.finished) {
    card.state = 'completed';
    card.tone = 'complete';
    card.eyebrow = 'Completed';
    card.title = completedDayTitle(state, program, todayISO, card.title);
    card.summary = buildSessionSummary(state, weekKey, card.day);
    card.meta = completedMeta(card.dayLabel, card.summary);
    card.guidance = 'Today’s work is safely logged. Recover now; the details remain editable.';
    card.primary = { action: 'open-today-summary', day: card.day, label: 'Review workout' };
    card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
    return card;
  }

  if (todaySlotIsToday && isOpenCompletion(state, state?.weeks?.[weekKey] || {}, card.day, todayCompletion)) {
    card.state = 'in_progress';
    card.tone = 'progress';
    card.eyebrow = 'In progress';
    card.meta = todayCompletion.progressLabel || card.meta;
    card.guidance = 'Your work is saved. Pick up where you left off.';
    card.primary = { action: 'select-program-workout', day: card.day, label: 'Resume workout' };
    card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
    return card;
  }

  if (card.calendarActivityNote) card.meta += ` · ${card.calendarActivityNote}`;

  // The day's plan was moved elsewhere; today itself is rest (HM2).
  if (noSession) {
    card.state = 'rest';
    card.tone = 'rest';
    card.eyebrow = 'Recovery day';
    card.meta = `${card.dayLabel} · Week ${weekKey}`;
    card.guidance = firstSentence(model?.rec?.advice, 'Your workout moved to another day. Recover now, or choose another workout.');
    restDayActions(card, state);
    return card;
  }

  if (todaySession.planned.isRest) {
    card.state = 'rest';
    card.tone = 'rest';
    card.eyebrow = 'Recovery day';
    card.meta = `${card.dayLabel} · Week ${weekKey}`;
    card.guidance = firstSentence(model?.rec?.advice, 'Planned recovery. Move easy if you like, then let the work absorb.');
    restDayActions(card, state);
    return card;
  }

  card.preview = sessionExercisePreview(state, program, card.day);
  card.guidance = readinessGuidance(model, 'Follow the planned session and log how it feels.');
  if (!hasAnyStoredTraining(state)) {
    card.eyebrow = 'First session';
    card.guidance = 'This first session sets your baseline — use a comfortable load and log how it feels.';
  }
  // What the session actually costs today, from the same liftTarget the cockpit
  // honours (a deload's halved sets included). Only lifts: a run day keeps its
  // prescription text in the meta, and inventing a duration would be a guess.
  const liftCount = card.preview.length;
  const setCount = card.preview.reduce((total, item) => total + (Number(item.sets) || 0), 0);
  if (liftCount) {
    card.meta += ` · ${liftCount} lift${liftCount === 1 ? '' : 's'}`;
    if (setCount > 0) card.meta += ` · ${setCount} ${plural(setCount, 'set')}`;
  }
  // Strength can start its existing session clock immediately. A run must
  // still open its own panel so tracking or manual logging is an explicit tap.
  card.primary = !liftCount
    ? { action: 'select-program-workout', day: card.day, label: 'Open run session' }
    : !todaySlotIsToday
      ? { action: 'select-program-workout', day: card.day, label: 'Open workout' }
      : { action: 'start-today-workout', day: card.day, label: 'Start workout' };
  card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
  return card;
}

function restDayActions(card, state) {
  const choose = { action: 'open-program-workout-picker', label: 'Choose another workout' };
  if (moduleEnabled(state, 'recovery')) {
    const today = dateKey();
    const wellnessDone = (state.wellnessLog || []).some(
      (entry) => entry?.date === today && wellnessHasObservation(entry),
    );
    card.primary = {
      action: 'open-wellness-checkin',
      label: wellnessDone ? 'Review wellness check-in' : 'Log wellness check-in',
    };
    card.secondary = choose;
  } else {
    card.primary = { ...choose, label: 'Choose a workout' };
    card.secondary = null;
  }
}

function actionAttrs(action) {
  if (!action) return '';
  return [
    `data-action="${esc(action.action)}"`,
    action.target ? `data-target="${esc(action.target)}"` : '',
    action.day ? `data-day="${esc(action.day)}"` : '',
    action.date ? `data-date="${esc(action.date)}"` : '',
  ].filter(Boolean).join(' ');
}

/**
 * Only a fresh, actionable "ready" day collapses into the week surface.
 * In-progress, completed, rest, no-plan and unresolved states keep the full
 * card: they either carry a warning or are the moment the whole context matters.
 *
 * @param {{state?: string}|null|undefined} card
 * @returns {boolean}
 */
export function isTodayCardCollapsible(card) {
  return card?.state === 'ready';
}

function previewTarget(item) {
  return item?.sets && item?.reps ? `${item.sets}×${item.reps}` : (item?.reps || '');
}

function previewLast(item, unit) {
  return item?.last ? `last ${item.last.weight} ${unit} × ${item.last.reps}` : '';
}

function previewListHTML(card) {
  // One ordered list owns both the compact glimpse and the full workout.
  // Only presentation hides rows 4+; the model never truncates the session.
  return (card.preview || []).map((item, index) => {
    const last = previewLast(item, card.weightUnit);
    return `<li class="today-card__preview-row${index >= 3 ? ' today-card__preview-row--more' : ''}"><span class="today-card__preview-num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span> <span class="today-card__preview-name">${esc(item.name)}</span> <span class="today-card__preview-target">${esc(previewTarget(item))}</span>${last ? `<span class="today-card__preview-last">${esc(last)}</span>` : ''}</li>`;
  }).join('');
}

const READINESS_CONFIDENCE_LABEL = Object.freeze({
  low: 'Limited signal',
  moderate: 'Developing read',
});

/**
 * The visible readiness row. It sits directly below the primary action so the
 * collapsed ready card never hides the day's read behind the chevron, and it is
 * a link to the recovery detail only when that module is on.
 *
 * @param {any} card
 */
function readinessHTML(card) {
  const r = card?.readiness;
  if (!r) return '';
  // `ready.status` is already confidence-aware ("Limited signal", "Developing
  // read", "Ready"), so it is the one label; appending the confidence again
  // said "Developing read · developing read".
  const status = r.status || READINESS_CONFIDENCE_LABEL[r.confidence] || '';
  const hint = r.limiting
    ? `<span class="today-card__readiness-hint">${esc(r.limiting)} is limiting</span>`
    : '';
  const label = [
    `Readiness ${r.score}`,
    status,
    r.limiting ? `${r.limiting} is limiting` : '',
  ].filter(Boolean).join(', ');
  const inner = `<span class="today-card__readiness-score" aria-hidden="true">${esc(String(r.score))}</span>
      <span class="today-card__readiness-copy">
        <span class="today-card__readiness-status">${esc(status)}</span>
        ${hint}
      </span>`;
  const classes = `today-card__readiness today-card__readiness--${esc(r.tone)}`;
  if (!r.linked) {
    return `<div class="${classes}" role="group" aria-label="${esc(label)}">${inner}</div>`;
  }
  return `<button type="button" class="${classes}" data-action="open-analytics" data-context="recovery-score" aria-label="${esc(`${label} — open readiness details`)}">
      ${inner}
      <span class="today-card__readiness-arrow" aria-hidden="true">›</span>
    </button>`;
}

/**
 * @param {any} card
 * @param {{expanded?: boolean, canMove?: boolean, moveDay?: string}} [options]
 */
export function todayCardHTML(card, options = {}) {
  const collapsible = isTodayCardCollapsible(card);
  const expanded = collapsible ? options.expanded === true : true;
  const collapsed = collapsible && !expanded;
  const offline = card.offline
    ? `<p class="today-card__offline" role="status"><span aria-hidden="true"></span>Offline · logging still saves on this device</p>`
    : '';
  const secondary = card.secondary
    ? `<button id="homeChooseWorkout" class="today-card__secondary" ${actionAttrs(card.secondary)}>${esc(card.secondary.label)}</button>`
    : '';
  const liftCount = card.preview?.length || 0;
  const controls = liftCount ? 'homeTodayWorkoutList homeTodayCardDetail' : 'homeTodayCardDetail';
  // The overlay makes the whole head a toggle without nesting the heading (or
  // any other block content) inside a button.
  const toggle = collapsible
    ? `<button type="button" class="today-card__toggle" data-action="toggle-today-card"
        aria-expanded="${expanded}" aria-controls="${controls}"
        aria-label="${expanded ? 'Hide' : 'Show'} workout details">
        <span class="today-card__chevron" aria-hidden="true"></span>
      </button>`
    : '';
  const classes = ['today-card', `today-card--${esc(card.tone)}`];
  if (collapsible) classes.push('is-collapsible');
  if (collapsed) classes.push('is-collapsed');
  const summary = card.state === 'completed' && card.summary
    ? sessionSummaryHTML(card.summary, { weightUnit: card.weightUnit, distanceUnit: card.distanceUnit })
    : '';
  const preview = previewListHTML(card);
  const move = options.canMove && options.moveDay
    ? `<button type="button" class="today-card__link" data-action="move-day" data-day="${esc(options.moveDay)}">Move this workout…</button>`
    : '';
  const showAll = collapsible && liftCount > 3
    ? `<button type="button" class="today-card__show-all" data-action="toggle-today-card" aria-expanded="${expanded}" aria-controls="${controls}"><span class="today-card__show-all-label">Show all ${liftCount} exercises</span><span class="today-card__show-less-label">Show fewer exercises</span><span class="today-card__chevron" aria-hidden="true"></span></button>`
    : '';
  const readiness = readinessHTML(card);
  const evidence = card.readiness?.evidence?.length >= 2
    ? `<p class="today-card__readiness-evidence">Read from ${card.readiness.evidence.map((item) => esc(item.label)).join(' · ')}.</p>`
    : '';

  return `<article class="${classes.join(' ')}" data-today-state="${esc(card.state)}" aria-labelledby="homeTodayTitle">
    <div class="today-card__head">
      <span class="today-card__eyebrow">${esc(card.eyebrow === 'Today' ? 'Today’s workout' : card.eyebrow)}</span>
      <h2 id="homeTodayTitle" class="today-card__title">${esc(card.title)}</h2>
      <p class="today-card__meta">${esc(card.meta)}</p>
      ${toggle}
    </div>
    ${offline}
    <div class="today-card__actions">
      <button id="homePrimaryCta" class="today-card__primary btn-action-block btn-green" ${actionAttrs(card.primary)}>${esc(card.primary?.label || 'Continue')}</button>
    </div>
    ${preview ? `<ol class="today-card__preview today-card__preview--workout" id="homeTodayWorkoutList" aria-label="Today's lifts">${preview}</ol>${showAll}` : ''}
    ${readiness}
    ${summary}
    <div class="today-card__detail" id="homeTodayCardDetail">
      <p class="today-card__guidance">${esc(card.guidance)}</p>
      ${evidence}
      ${move}
    </div>
    ${secondary}
  </article>`;
}
