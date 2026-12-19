// @ts-check
// HOME TODAY CARD — V7 decision-first session sheet.
// A pure, calendar-day-aware presentation model for the single primary
// action shared by Home and Train. It deliberately does not trust the
// cockpit's last-selected day. Train and Home read the same model, so they
// cannot disagree about today's session, action or state.
import { dateKey, todayProgramDay } from '../dates.js';
import { dayCustomActivityTitle, strengthTitleFor } from '../activities/titles.js';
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
import { resolveProgramPhase } from '../programs/phase.js';
import { strengthSessionTitle } from '../workout/planned-session.js';
import { buildActivityHistory } from '../activities/model.js';
import { icon } from '../ui/icons.js';

const DAY_NAMES = Object.freeze({
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday',
  fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
});
const DAY_SHORT = Object.freeze({ mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' });

// Re-exported for the callers that have always imported it from here; the
// implementation now lives with the other date primitives in `js/dates.js`.
export { todayProgramDay };

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
  }[char]));
}

function shortDate(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(Date.UTC(y, m - 1, d, 12))
    .toLocaleDateString('en-AU', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

function shortDayMonth(iso) {
  return shortDate(iso);
}

function weekdayShort(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(Date.UTC(y, m - 1, d, 12))
    .toLocaleDateString('en-AU', { weekday: 'short', timeZone: 'UTC' });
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
 * Readiness model for the Recovery & wellness group. Confidence is the lead
 * statement; the score and evidence support it (never imply clearance).
 */
function readinessModel(model, state) {
  const ready = model?.ready;
  if (ready?.baselineBuilding) {
    return {
      baselineBuilding: true,
      score: null,
      status: ready.status || 'Building your baseline',
      message: ready.recommendation || 'Keep logging your workouts so we can learn your usual training load.',
      confidence: 'none',
      evidence: [],
      limiting: null,
      tone: 'none',
      linked: moduleEnabled(state, 'recovery'),
    };
  }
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
    limiting: ready.limiting || null,
    tone: ready.tone || (score >= 70 ? 'good' : score >= 40 ? 'moderate' : 'rest'),
    linked: moduleEnabled(state, 'recovery'),
  };
}

/** Read the active equipment profile name without mutating settings. */
function equipmentNameFor(state) {
  const profiles = Array.isArray(state?.settings?.equipmentProfiles) ? state.settings.equipmentProfiles : [];
  const activeId = state?.settings?.activeEquipmentProfileId;
  const active = profiles.find((profile) => profile && profile.id === activeId) || profiles[0];
  const name = typeof active?.name === 'string' ? active.name.trim() : '';
  return name || 'My gym';
}

function weekContextFor(state, program) {
  if (!program) return '';
  const weekNumber = Number.parseInt(String(state?.currentWeek || '1'), 10) || 1;
  const totalWeeks = Number(program.totalWeeks);
  let text = `Week ${weekNumber}`;
  if (Number.isFinite(totalWeeks) && totalWeeks > 0 && weekNumber <= totalWeeks) text += ` of ${totalWeeks}`;
  try {
    const phase = resolveProgramPhase(program, weekNumber, state);
    if (phase?.authoredLabel) text += ` · ${phase.authoredLabel}`;
  } catch (_) { /* phase is presentation only */ }
  return text;
}

function baseModel({ state, program, model, briefing, now, offline, tz, todayDay: requestedDay }) {
  const todayDay = requestedDay || todayProgramDay(now, tz);
  return {
    state: 'ready',
    tone: 'ready',
    eyebrow: 'Today',
    icon: 'dumbbell',
    day: todayDay,
    dayLabel: DAY_NAMES[todayDay],
    todayLabel: DAY_NAMES[todayDay],
    title: '',
    meta: '',
    metaParts: [],
    guidance: '',
    description: '',
    primary: null,
    secondary: null,
    evidence: briefing?.coach?.evidence || null,
    readiness: readinessModel(model, state),
    offline: !!offline,
    week: String(state?.currentWeek || '1'),
    weekContext: weekContextFor(state, program),
    equipmentName: equipmentNameFor(state),
    weightUnit: state?.settings?.weightUnit === 'lbs' ? 'lbs' : 'kg',
    distanceUnit: state?.settings?.distanceUnit === 'mi' ? 'mi' : 'km',
    programName: program?.name || program?.title || '',
    model,
  };
}

function setMeta(card, parts) {
  const clean = (Array.isArray(parts) ? parts : [parts]).map((part) => String(part || '').trim()).filter(Boolean);
  card.metaParts = clean;
  card.meta = clean.join(' · ');
}

function stripEndurance(summary) {
  if (!summary) return summary;
  return { ...summary, distanceKm: 0, runCount: 0, walkKm: 0, walkCount: 0 };
}

/**
 * Same-date activities that remain distinct from the strength record. A walk or
 * run logged alongside a strength-only session is a separate exact record; a
 * planned hybrid day keeps its combined session identity.
 */
function separateActivityFor(state, dateISO, { hasPlannedRun = false } = {}) {
  if (!dateISO || hasPlannedRun) return null;
  let rows = [];
  try { rows = buildActivityHistory(state) || []; } catch (_) { rows = []; }
  const runs = rows.filter((row) => row?.kind === 'run' && row.localDate === dateISO && row.run?.type !== 'walk');
  const walks = rows.filter((row) => row?.kind === 'run' && row.localDate === dateISO && row.run?.type === 'walk');
  const list = runs.length ? runs : walks;
  if (!list.length) return null;
  const noun = runs.length ? 'run' : 'walk';
  const title = String(list[0].title || (noun === 'run' ? 'Run' : 'Walk')).trim();
  const label = `View the separate ${noun}`;
  const action = list.length === 1
    ? { action: 'open-activity-detail', activityId: list[0].id, label }
    : { action: 'home-open-day-activity', date: dateISO, label };
  return {
    kind: noun,
    title,
    count: list.length,
    description: `${title} logged separately.`,
    action,
  };
}

function nextPlannedText(nextPlanned) {
  if (!nextPlanned?.date) return '';
  return `Next up · ${weekdayShort(nextPlanned.date)} ${shortDate(nextPlanned.date)}${nextPlanned.title ? ` · ${nextPlanned.title}` : ''}`;
}

/**
 * @param {{
 *  state:any, program?:any, model?:any, briefing?:any,
 *  now?:Date, offline?:boolean, tz?:string, todayDay?:string, noSession?:boolean,
 *  nextPlanned?: {date:string, day:string, title:string}|null,
 * }} options
 */
export function buildTodayCardModel(options) {
  const {
    state, program = null, model = null, briefing = null,
    now = new Date(), offline = false, tz = undefined, todayDay = null, noSession = false,
    nextPlanned = null,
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
    const startedDate = oneOff.week.dates?.[day] || '';
    card.state = startedToday ? 'in_progress' : 'unresolved';
    card.tone = 'progress';
    card.icon = 'clock';
    card.day = day;
    card.dayLabel = DAY_NAMES[day] || card.dayLabel;
    card.eyebrow = startedToday ? 'In progress' : `Unfinished ${card.dayLabel}`;
    card.title = strengthTitleFor(state, oneOff.key, day, oneOff.week.sessionTitle || 'Strength Workout');
    card.meta = startedToday
      ? (completion.progressLabel || 'Workout started')
      : `Started ${shortDate(startedDate) || 'earlier'} · ${completion.progressLabel || 'workout started'}`;
    card.metaParts = card.meta ? [card.meta] : [];
    card.guidance = startedToday
      ? 'Your work is saved. Pick up where you left off.'
      : `Started ${startedDate || 'earlier'} · finish or discard it before starting today's session.`;
    card.description = startedToday ? '' : card.guidance;
    card.primary = { action: 'start-today-workout', label: 'Resume workout' };
    return card;
  }

  if (!program) {
    const first = !hasAnyStoredTraining(state);
    card.state = 'no_plan';
    card.tone = 'quiet';
    card.icon = 'dumbbell';
    card.eyebrow = first ? 'First workout' : 'Today';
    card.title = first ? 'Start training' : 'No active plan';
    card.meta = first
      ? 'Choose a plan or start an empty workout.'
      : 'Choose a plan to schedule your training.';
    card.metaParts = [card.meta];
    card.guidance = 'Your existing workout history is safe and still available in Progress.';
    card.primary = { action: 'switch-tab', target: 'program', label: 'Choose a plan' };
    card.evidence = null;
    card.readiness = null;
    return card;
  }

  const todayCompleted = completedToday(state, program, weekKey, todayISO);
  if (todayCompleted) {
    const session = programSession(program, todayCompleted.day);
    const summary = buildSessionSummary(state, weekKey, todayCompleted.day);
    const blueprint = session.blueprint;
    const planned = session.planned;
    const plannedRun = !!planned.hasRun;
    const strengthWork = summary.sets > 0 || (planned.hasGym && !!summary.duration);
    const separate = strengthWork ? separateActivityFor(state, todayISO, { hasPlannedRun: plannedRun }) : null;
    card.state = 'completed';
    card.tone = 'complete';
    card.icon = 'check';
    card.eyebrow = 'Finished today';
    card.day = todayCompleted.day;
    card.dayLabel = DAY_NAMES[todayCompleted.day] || card.dayLabel;
    if (strengthWork) {
      const runLogged = summary.runCount > 0;
      card.title = dayCustomActivityTitle(state, weekKey, todayCompleted.day)
        || strengthSessionTitle(session.title, blueprint, runLogged)
        || completedDayTitle(state, program, todayISO, session.title);
      card.summary = separate ? stripEndurance(summary) : summary;
    } else {
      card.title = completedDayTitle(state, program, todayISO, session.title);
      card.summary = summary;
    }
    const countParts = [];
    if (card.summary?.sets > 0) countParts.push(`${card.summary.sets} working set${card.summary.sets === 1 ? '' : 's'} logged`);
    if (card.summary?.exercises > 0) countParts.push(`${card.summary.exercises} exercise${card.summary.exercises === 1 ? '' : 's'}`);
    if (!countParts.length) {
      const finished = card.summary?.finishedAt ? new Date(card.summary.finishedAt) : null;
      const time = finished && !Number.isNaN(finished.getTime()) ? finished.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
      countParts.push(card.summary?.distanceKm > 0 ? 'Activity logged' : 'Workout logged');
      if (time) countParts.push(`finished ${time}`);
    }
    setMeta(card, countParts);
    card.guidance = 'Today’s work is safely logged. Recover now; the details remain editable.';
    card.separateActivity = separate;
    card.description = separate ? separate.description : '';
    card.primary = { action: 'open-today-summary', day: todayCompleted.day, label: 'Review workout' };
    card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
    return card;
  }

  const todayOpen = openSessionToday(state, program, weekKey, todayISO);
  if (todayOpen) {
    const session = programSession(program, todayOpen.day);
    card.state = 'in_progress';
    card.tone = 'progress';
    card.icon = 'clock';
    card.eyebrow = 'In progress';
    card.day = todayOpen.day;
    card.dayLabel = DAY_NAMES[todayOpen.day] || card.dayLabel;
    card.title = dayCustomActivityTitle(state, weekKey, todayOpen.day) || session.title;
    setMeta(card, [card.programName, card.weekContext, todayOpen.completion.progressLabel || session.planned.label]);
    card.guidance = 'Your work is saved. Pick up where you left off.';
    card.description = '';
    card.primary = { action: 'select-program-workout', day: todayOpen.day, label: 'Resume workout' };
    card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
    return card;
  }

  const unresolved = unresolvedProgramSession(state, program, weekKey, card.day, todayISO);
  if (unresolved) {
    const session = programSession(program, unresolved.day);
    card.state = 'unresolved';
    card.tone = 'progress';
    card.icon = 'clock';
    card.day = unresolved.day;
    card.dayLabel = DAY_NAMES[unresolved.day] || unresolved.day;
    card.eyebrow = `Unfinished ${card.dayLabel}`;
    card.title = dayCustomActivityTitle(state, weekKey, unresolved.day) || session.title;
    card.meta = `Started ${shortDate(unresolved.loggedDate) || 'earlier'} · ${unresolved.completion.progressLabel}`;
    card.metaParts = [card.meta];
    card.guidance = `Finish or discard ${card.dayLabel}'s workout before starting today's session.`;
    card.description = card.guidance;
    card.primary = { action: 'select-program-workout', day: unresolved.day, label: 'Resume workout' };
    return card;
  }

  const todaySession = programSession(program, card.day);
  const todayCompletion = completionFor(state, program, weekKey, card.day);
  const todaySlotDate = state?.weeks?.[weekKey]?.dates?.[card.day] || null;
  const todaySlotIsToday = !todaySlotDate || todaySlotDate === todayISO;
  card.title = dayCustomActivityTitle(state, weekKey, card.day) || todaySession.title;
  card.metaParts = [];

  // Imported/archived work on today's real date. It can never be found by
  // scanning weeks[currentWeek], so without this the card offered "Start
  // workout" while the week rail already showed today as done.
  const calendarDone = calendarCompletedToday(state, program, todayISO, weekKey);
  if (calendarDone && !(todaySlotIsToday && todayCompletion.anyLogged)) {
    const calendarProgress = !noSession && !todaySession.planned.isRest
      ? plannedDayProgress({
        state, program, blueprint: todaySession.blueprint, slots: calendarDone.slots,
      })
      : null;
    if (!calendarProgress || calendarProgress.logged) {
      const summary = calendarDone.summary;
      const hasStrength = (summary?.sets || 0) > 0;
      const strengthSlot = hasStrength
        ? calendarDone.slots.find((slot) => (slot.stats?.workingSets || 0) > 0)
        : null;
      const plannedRun = !!todaySession.planned.hasRun;
      const separate = hasStrength ? separateActivityFor(state, todayISO, { hasPlannedRun: plannedRun }) : null;
      card.state = 'completed';
      card.tone = 'complete';
      card.icon = 'check';
      card.eyebrow = 'Finished today';
      card.title = hasStrength
        ? (strengthSlot?.customTitle || dayCustomActivityTitle(state, weekKey, card.day) || strengthSlot?.sessionTitle || strengthSessionTitle(todaySession.title, todaySession.blueprint, summary.runCount > 0) || calendarDone.summary.title || card.title)
        : (dayCustomActivityTitle(state, weekKey, card.day) || calendarDone.summary.title || card.title);
      card.summary = separate ? stripEndurance(summary) : summary;
      setMeta(card, [
        card.summary?.sets > 0 ? `${card.summary.sets} working set${card.summary.sets === 1 ? '' : 's'} logged` : '',
        card.summary?.exercises > 0 ? `${card.summary.exercises} exercise${card.summary.exercises === 1 ? '' : 's'}` : '',
      ]);
      if (!card.metaParts.length) card.meta = completedMeta(card.dayLabel, card.summary);
      card.guidance = 'Today’s work is safely logged. Recover now; the details remain editable.';
      card.separateActivity = separate;
      card.description = separate ? separate.description : '';
      card.primary = { action: 'home-open-day-activity', date: todayISO, label: 'Review activity' };
      card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
      return card;
    }
    card.calendarActivityNote = calendarProgress.hasStrength
      ? 'strength work already logged today'
      : calendarProgress.hasRun ? 'run already logged today' : 'walk already logged today';
  }

  if (todaySlotIsToday && todayCompletion.finished) {
    const summary = buildSessionSummary(state, weekKey, card.day);
    const plannedRun = !!todaySession.planned.hasRun;
    const strengthWork = summary.sets > 0 || (todaySession.planned.hasGym && !!summary.duration);
    const separate = strengthWork ? separateActivityFor(state, todayISO, { hasPlannedRun: plannedRun }) : null;
    card.state = 'completed';
    card.tone = 'complete';
    card.icon = 'check';
    card.eyebrow = 'Finished today';
    if (strengthWork) {
      const runLogged = summary.runCount > 0;
      card.title = dayCustomActivityTitle(state, weekKey, card.day)
        || strengthSessionTitle(todaySession.title, todaySession.blueprint, runLogged)
        || completedDayTitle(state, program, todayISO, card.title);
      card.summary = separate ? stripEndurance(summary) : summary;
    } else {
      card.title = completedDayTitle(state, program, todayISO, card.title);
      card.summary = summary;
    }
    setMeta(card, [
      card.summary?.sets > 0 ? `${card.summary.sets} working set${card.summary.sets === 1 ? '' : 's'} logged` : '',
      card.summary?.exercises > 0 ? `${card.summary.exercises} exercise${card.summary.exercises === 1 ? '' : 's'}` : '',
    ]);
    if (!card.metaParts.length) card.meta = completedMeta(card.dayLabel, card.summary);
    card.guidance = 'Today’s work is safely logged. Recover now; the details remain editable.';
    card.separateActivity = separate;
    card.description = separate ? separate.description : '';
    card.primary = { action: 'open-today-summary', day: card.day, label: 'Review workout' };
    card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
    return card;
  }

  if (todaySlotIsToday && isOpenCompletion(state, state?.weeks?.[weekKey] || {}, card.day, todayCompletion)) {
    card.state = 'in_progress';
    card.tone = 'progress';
    card.icon = 'clock';
    card.eyebrow = 'In progress';
    setMeta(card, [card.programName, card.weekContext, todayCompletion.progressLabel]);
    card.guidance = 'Your work is saved. Pick up where you left off.';
    card.primary = { action: 'select-program-workout', day: card.day, label: 'Resume workout' };
    card.secondary = { action: 'open-program-workout-picker', label: 'Choose another workout' };
    return card;
  }

  // The day's plan was moved elsewhere; today itself is rest (HM2).
  if (noSession) {
    card.state = 'rest';
    card.tone = 'rest';
    card.icon = 'moon';
    card.eyebrow = 'Today · planned recovery';
    card.title = 'Rest day';
    card.meta = nextPlanned ? nextPlannedText(nextPlanned) : 'No more planned sessions this week';
    card.metaParts = [card.meta];
    card.guidance = firstSentence(model?.rec?.advice, 'Your workout moved to another day. Recover now, or choose another workout.');
    card.nextPlanned = nextPlanned || null;
    restDayActions(card, state);
    return card;
  }

  if (todaySession.planned.isRest) {
    card.state = 'rest';
    card.tone = 'rest';
    card.icon = 'moon';
    card.eyebrow = 'Today · planned recovery';
    card.title = 'Rest day';
    card.meta = nextPlanned ? nextPlannedText(nextPlanned) : 'No more planned sessions this week';
    card.metaParts = [card.meta];
    card.guidance = firstSentence(model?.rec?.advice, 'Planned recovery. Move easy if you like, then let the work absorb.');
    card.nextPlanned = nextPlanned || null;
    restDayActions(card, state);
    return card;
  }

  const preview = sessionExercisePreview(state, program, card.day);
  card.preview = preview;
  const liftCount = preview.length;
  const setCount = preview.reduce((total, item) => total + (Number(item.sets) || 0), 0);
  const firstSession = !hasAnyStoredTraining(state);
  const first = firstSession;

  // A run-only session with the Running module off: no gated control, no
  // invented strength work. Fall through the same honest rest-like decision.
  if (!liftCount && todaySession.planned.hasRun && !moduleEnabled(state, 'running')) {
    card.state = 'rest';
    card.tone = 'rest';
    card.icon = 'moon';
    card.eyebrow = 'Today';
    card.title = 'No strength workout scheduled';
    card.meta = nextPlanned?.date
      ? `Next planned strength workout · ${DAY_SHORT[nextPlanned.day] || weekdayShort(nextPlanned.date)} ${shortDate(nextPlanned.date)}`
      : 'No more planned sessions this week';
    card.metaParts = [card.meta];
    card.guidance = '';
    card.nextPlanned = nextPlanned || null;
    card.runDisabled = true;
    restDayActions(card, state);
    return card;
  }

  const runText = !liftCount ? String(todaySession.blueprint?.runs || '').trim() : '';
  const parts = [];
  if (card.programName) parts.push(card.programName);
  if (card.weekContext) parts.push(card.weekContext);
  if (liftCount) {
    parts.push(`${liftCount} exercise${liftCount === 1 ? '' : 's'}`);
    if (setCount > 0) parts.push(`${setCount} ${plural(setCount, 'set')}`);
  } else if (runText && !/^rest$/i.test(runText)) {
    parts.push(runText);
  }
  if (card.calendarActivityNote) parts.push(card.calendarActivityNote);
  // A run day that is not a strength day keeps its planned identity. The
  // background reworded the eyebrow only for the card, never the schedule.
  const isRunDay = !todaySession.planned.hasGym && todaySession.planned.hasRun;
  card.eyebrow = first
    ? (liftCount ? 'First planned workout' : 'First planned session')
    : (isRunDay ? 'Today’s planned session' : 'Today’s planned workout');
  card.icon = isRunDay ? 'run' : 'dumbbell';
  setMeta(card, parts);
  card.guidance = firstSession
    ? 'This first session sets your baseline — use a comfortable load and log how it feels.'
    : (firstSentence(model?.rec?.advice, 'Follow the planned session and log how it feels.'));
  card.description = firstSession ? card.guidance : '';
  card.firstSession = first;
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

function completedMeta(dayLabel, summary) {
  const finished = summary?.finishedAt ? new Date(summary.finishedAt) : null;
  const time = finished && !Number.isNaN(finished.getTime())
    ? finished.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';
  return [dayLabel, time ? `finished ${time}` : 'workout logged'].filter(Boolean).join(' · ');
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
    action.activityId ? `data-activity-id="${esc(action.activityId)}"` : '',
  ].filter(Boolean).join(' ');
}

/**
 * Only a fresh, actionable "ready" day collapses its prescription preview.
 * In-progress, completed, rest, no-plan and unresolved states keep the full
 * decision visible.
 *
 * @param {{state?: string}|null|undefined} card
 * @returns {boolean}
 */
export function isTodayCardCollapsible(card) {
  return card?.state === 'ready';
}

function previewTarget(item) {
  const sets = Number(item?.sets) || 0;
  const reps = String(item?.reps ?? '').trim();
  if (sets > 0 && reps) return `${sets} × ${reps}`;
  if (sets > 0) return `${sets} ${sets === 1 ? 'set' : 'sets'}`;
  return reps || '—';
}

function previewDetailHTML(item, unit) {
  const unitLabel = unit === 'lbs' ? 'lb' : unit;
  if (item?.weight != null) return `<span class="today-card__preview-detail">Plan load ${esc(item.weight)} ${esc(unitLabel)}</span>`;
  if (item?.last) return `<span class="today-card__preview-detail today-card__preview-detail--last">Last logged ${esc(item.last.weight)} ${esc(unitLabel)} × ${esc(item.last.reps)} · ${esc(shortDayMonth(item.last.date))}</span>`;
  return '';
}

function previewListHTML(card, limit) {
  return (card.preview || []).map((item, index) => {
    const detail = previewDetailHTML(item, card.weightUnit);
    return `<li class="today-card__preview-row${index >= limit ? ' today-card__preview-row--more' : ''}"><span class="today-card__preview-num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span> <span class="today-card__preview-name">${esc(item.name)}</span> <span class="today-card__preview-target">${esc(previewTarget(item))}</span>${detail}</li>`;
  }).join('');
}

export function readinessRowHTML(card) {
  const r = card?.readiness;
  if (!r) return '';
  if (r.baselineBuilding) {
    const status = r.status || 'Building your baseline';
    const message = r.message || 'Keep logging your workouts so we can learn your usual training load.';
    const label = `Readiness — ${status}. ${message}`;
    const inner = `<span class="v7-row__icon" aria-hidden="true">${icon('activity', { size: 20 })}</span>
      <span class="v7-row__copy">
        <strong class="today-card__readiness-status">${esc(status)}</strong>
        <small class="today-card__readiness-meta">${esc(message)}</small>
      </span>`;
    const classes = 'today-card__readiness v7-row v7-row--button today-card__readiness--none';
    if (!r.linked) {
      return `<div class="${classes}" role="group" aria-label="${esc(label)}">${inner}</div>`;
    }
    return `<button type="button" class="${classes}" data-action="open-analytics" data-context="recovery-score" aria-label="${esc(`${label} — open readiness details`)}">
      ${inner}
      <span class="v7-row__arrow" aria-hidden="true">${icon('chevron-right', { size: 16 })}</span>
    </button>`;
  }
  const status = r.status || ({ low: 'Limited signal', moderate: 'Developing read' }[r.confidence] || '');
  const hint = r.limiting
    ? `<span class="today-card__readiness-hint">${esc(r.limiting)} is limiting</span>`
    : '';
  const label = [
    `Readiness ${r.score}`,
    status,
    r.limiting ? `${r.limiting} is limiting` : '',
  ].filter(Boolean).join(', ');
  const inner = `<span class="v7-row__icon" aria-hidden="true">${icon('activity', { size: 20 })}</span>
      <span class="v7-row__copy">
        <strong class="today-card__readiness-status">${esc(status)}</strong>
        <small class="today-card__readiness-meta">Readiness · <span class="today-card__readiness-score" aria-hidden="true">${esc(String(r.score))}</span> / 100 · View recorded signals</small>
        ${hint}
      </span>`;
  const classes = `today-card__readiness v7-row v7-row--button today-card__readiness--${esc(r.tone)}`;
  const evidence = card?.readiness?.evidence?.length >= 2
    ? `<p class="today-card__readiness-evidence">Read from ${card.readiness.evidence.map((item) => esc(item.label)).join(' · ')}.</p>`
    : '';
  if (!r.linked) {
    return `<div class="${classes}" role="group" aria-label="${esc(label)}">${inner}</div>${evidence}`;
  }
  return `<button type="button" class="${classes}" data-action="open-analytics" data-context="recovery-score" aria-label="${esc(`${label} — open readiness details`)}">
      ${inner}
      <span class="v7-row__arrow" aria-hidden="true">${icon('chevron-right', { size: 16 })}</span>
    </button>${evidence}`;
}

function metaHTML(card, options = {}) {
  const parts = Array.isArray(card.metaParts) && card.metaParts.length
    ? [...card.metaParts]
    : (card.meta ? [card.meta] : []);
  if (options.surface === 'train' && card.equipmentName && card.state === 'ready' && (card.preview?.length || 0) > 0) {
    parts.push(card.equipmentName);
  }
  if (!parts.length) return '';
  return parts.map((part, index) => {
    const cls = index === 0 && card.programName && part === card.programName ? ' class="plan"' : '';
    const bullet = index > 0 ? '<span class="today-card__bullet" aria-hidden="true"> · </span>' : '';
    return `${bullet}<span${cls}>${esc(part)}</span>`;
  }).join('');
}

/**
 * @param {any} card
 * @param {{expanded?: boolean, canMove?: boolean, moveDay?: string, workoutOptionsExpanded?: boolean,
 *   previewDensity?: 'standard'|'compact', surface?: 'home'|'train'}} [options]
 */
export function todayCardHTML(card, options = {}) {
  const collapsible = isTodayCardCollapsible(card);
  const expanded = collapsible ? options.expanded === true : true;
  const collapsed = collapsible && !expanded;
  const surface = options.surface === 'train' ? 'train' : 'home';
  // Standard shows up to three prescribed rows collapsed; Compact shows two.
  // Both expand the same ordered list in place.
  const limit = options.previewDensity === 'compact' ? 2 : 3;
  const offline = card.offline
    ? `<p class="today-card__offline today-card__status-copy" role="status">${esc('Offline · logging still saves on this device')}</p>`
    : '';
  const secondary = card.secondary;
  const liftCount = card.preview?.length || 0;
  const idPrefix = surface === 'train' ? 'train' : 'home';
  const listId = `${idPrefix}TodayWorkoutList`;
  const titleId = `${idPrefix}TodayTitle`;
  const controls = listId;
  const classes = ['today-card', 'today-card--session', `today-card--${esc(card.tone)}`];
  if (collapsible) classes.push('is-collapsible');
  if (collapsed) classes.push('is-collapsed');
  if (surface === 'train') classes.push('tl-today', 'today-card--train');
  const summary = card.state === 'completed' && card.summary
    ? sessionSummaryHTML(card.summary, { weightUnit: card.weightUnit, distanceUnit: card.distanceUnit })
    : '';
  const preview = previewListHTML(card, limit);
  const showAll = collapsible && liftCount > limit
    ? `<button type="button" class="today-card__show-all v7-disclosure today-card__disclosure" data-action="toggle-today-card" aria-expanded="${expanded}" aria-controls="${controls}"><span class="today-card__disclosure-label"><span class="today-card__show-all-label">Show all ${liftCount} exercises</span><span class="today-card__show-less-label">Show fewer exercises</span></span>${icon('chevron-down', { size: 16, cls: 'today-card__chevron today-card__disclosure-chevron' })}</button>`
    : '';
  const statusText = card.eyebrow || 'Today';
  const kickerIcon = card.icon ? icon(card.icon, { size: 16 }) : '';
  const description = card.description
    ? `<p class="today-card__status-copy">${esc(card.description)}</p>`
    : '';
  const separate = card.separateActivity
    ? `<p class="today-card__record-line"><button type="button" class="v7-quiet" ${actionAttrs(card.separateActivity.action)}>${esc(card.separateActivity.action?.label || 'View the separate activity')} ${icon('chevron-right', { size: 16 })}</button></p>`
    : '';
  const optionsExpanded = collapsible && options.workoutOptionsExpanded === true;
  const optionDay = esc(options.moveDay || card.primary?.day || card.day);
  const homeOptions = surface === 'home' && collapsible
    ? `<div class="today-card__options-group">
      <div class="today-card__more today-card__more--disclosure"><button type="button" class="today-card__options today-card__disclosure" data-action="workout-options" data-day="${esc(card.primary?.day || card.day)}" aria-expanded="${optionsExpanded}" aria-controls="homeWorkoutOptions"><span class="today-card__disclosure-label">Workout options</span>${icon('chevron-down', { size: 16, cls: 'today-card__options-chevron today-card__disclosure-chevron' })}</button></div>
      <div class="today-card__options-panel" id="homeWorkoutOptions" role="group" aria-label="Workout options"${optionsExpanded ? '' : ' hidden'}>
        <button type="button" class="today-card__option" data-action="open-program-workout-picker"><span>Choose another workout</span>${icon('chevron-right', { size: 16 })}</button>
        ${options.canMove ? `<button type="button" class="today-card__option" data-action="move-day" data-day="${optionDay}"><span>Move this workout…</span>${icon('chevron-right', { size: 16 })}</button>` : ''}
      </div>
    </div>`
    : '';
  const homeSecondary = surface === 'home' && !collapsible && secondary
    ? `<div class="today-card__more"><button type="button" class="v7-quiet today-card__secondary"${secondary.action === 'open-program-workout-picker' ? ' id="homeChooseWorkout"' : ''} ${actionAttrs(secondary)}>${esc(secondary.label)} ${icon('chevron-right', { size: 16 })}</button></div>`
    : '';
  const idAttr = surface === 'train' ? 'id="trainTodayCard"' : 'id="homeTodayCardArticle"';
  return `<article ${idAttr} class="${classes.join(' ')}" data-today-state="${esc(card.state)}" aria-labelledby="${titleId}">
    <div class="today-card__head">
      <p class="today-card__eyebrow v7-kicker${surface === 'train' ? ' tl-today__eyebrow' : ''}"><span class="v7-kicker__icon" aria-hidden="true">${kickerIcon}</span><span>${esc(statusText)}</span>${surface === 'train' && (card.state === 'in_progress' || card.state === 'unresolved') ? '<span class="tl-today__pip" aria-hidden="true"></span>' : ''}</p>
      <h2 id="${titleId}" class="today-card__title${surface === 'train' ? ' tl-today__title' : ''}">${esc(card.title)}</h2>
      ${card.meta ? `<p class="today-card__meta">${metaHTML(card, options)}</p>` : ''}
      ${description}
      ${offline}
    </div>
    <div class="today-card__actions">
      <button id="${surface === 'train' ? 'trainPrimaryCta' : 'homePrimaryCta'}" class="today-card__primary btn-action-block btn-green${surface === 'train' ? ' tl-today__primary' : ''}" ${actionAttrs(card.primary)}>${esc(card.primary?.label || 'Continue')}${surface === 'train' ? '' : ''}</button>
    </div>
    ${preview ? `<div class="v7-prescription">
      <div class="v7-prescription__head"><h3>Prescription</h3><span>Sets × reps</span></div>
      <ol class="today-card__preview today-card__preview--workout" id="${listId}" aria-label="Today's lifts">${preview}</ol>
      ${showAll}
    </div>` : ''}
    ${separate}
    ${summary}
    ${homeOptions}
    ${homeSecondary}
  </article>`;
}

// Kept as a tiny named export for existing callers/tests that want the plain
// two-digit day/month label used by prior "last logged" copy.
export { shortDayMonth };
