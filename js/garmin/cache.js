// @ts-check
// =============================================================================
// GARMIN PLAN CACHE BUILDER
//
// Projects OpenHybrid's own program/routine/session/history owners into compact
// watch plans. It never transfers the exercise database: the watch receives up
// to six cached plans plus a small recent/favourite exercise list for
// unplanned workouts and substitutions.
// =============================================================================
import { todayKey, startOfProgramWeek } from '../dates.js';
import { getWeekModifier } from '../schema.js';
import { liftTarget } from '../engine.js';
import { resolveProgramForState } from '../programs/resolve.js';
import { scheduledDayForDate, scheduledDateFor, hasPlan } from '../schedule/week.js';
import { activeOneOffSession } from '../workout/one-off-session.js';
import { routineSourceWeek } from '../routines/model.js';
import { latestExercisePerformance } from '../workout/exercise-history.js';
import { getExerciseNote, getExerciseRestOverride, preferredLoadMode, preferredLoadBasis } from '../workout/exercise-config.js';
import { resolveRestDuration } from '../workout/rest-duration.js';
import { preferredSetMode } from '../workout/set-shape.js';
import { resolvedLoadMode } from '../workout/load-mode.js';
import { defaultBasisForExercise, supportsLoadBasis } from '../workout/load-basis.js';
import { effectiveSetMode } from '../workout/set-shape.js';
import { effortForSet } from '../workout/effort.js';
import { fromCanonicalWeight, normalizeWeightUnit } from '../metrics/weight-unit.js';
import { resolveExercise } from '../exercises/catalog.js';
import { favouriteIds } from '../exercises/favourites.js';
import { isValidWorkingSet } from '../set-utils.js';
import {
  GARMIN_MAX_CACHE_PLANS, GARMIN_CACHE_MAX_JSON_CHARS, GARMIN_MAX_CACHED_EXERCISES, GARMIN_MAX_PLAN_EXERCISES,
  GARMIN_MAX_SETS_PER_EXERCISE, GARMIN_PROTOCOL_VERSION,
} from './constants.js';

const DAY_RE = /^(sun|mon|tue|wed|thu|fri|sat)$/;
const FALLBACK_REPS = 8;

function protocolUnit(state) {
  return normalizeWeightUnit(state?.settings?.weightUnit) === 'lbs' ? 'lb' : 'kg';
}

function displayWeightNumber(kg, unit) {
  const number = Number(kg);
  if (!Number.isFinite(number) || number <= 0) return null;
  const display = fromCanonicalWeight(number, unit === 'lb' ? 'lbs' : 'kg');
  if (display == null) return null;
  return unit === 'lb' ? Math.round(display * 10) / 10 : Math.round(display * 100) / 100;
}

function hashKey(text) {
  const value = hash32(text);
  return value.toString(16).padStart(8, '0');
}

function hash32(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const positive = hash >>> 0;
  return positive === 0 ? 1 : positive;
}

function cleanText(value, fallback = '') {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim() || fallback;
}

function cleanExerciseKey(name) {
  return cleanText(name).slice(0, 60);
}

function targetRepsNumber(text) {
  const match = String(text ?? '').match(/\d+/);
  if (!match) return null;
  const value = parseInt(match[0], 10);
  return Number.isInteger(value) && value >= 1 && value <= 100 ? value : null;
}

function plannedRestSeconds(state, name, row, planRestSec) {
  const override = getExerciseRestOverride(state, name);
  const rest = resolveRestDuration({
    liftName: name,
    setType: row?.type || '',
    planRestSec: Number.isFinite(Number(planRestSec)) && Number(planRestSec) > 0 ? Number(planRestSec) : null,
    setRestSec: row?.restSec,
    restOverrides: state?.settings?.restOverrides || {},
  });
  return Math.max(0, Math.min(600, Math.round(rest)));
}

function previousPerformance(state, name, unit) {
  const latest = latestExercisePerformance(state, name);
  if (!latest) return null;
  const row = Array.isArray(latest.workingSets) ? latest.workingSets[0] : null;
  if (!row) return null;
  const prev = {};
  const weight = displayWeightNumber(row.w, unit);
  if (weight != null) prev.w = weight;
  const mode = row.mode === 'time' || row.mode === 'distance' ? row.mode : 'reps';
  if (mode === 'reps') {
    const reps = parseInt(row.r, 10);
    if (Number.isInteger(reps) && reps > 0) prev.r = reps;
  } else if (mode === 'time') {
    const sec = Number(row.sec);
    if (Number.isFinite(sec) && sec > 0) prev.sec = sec;
  }
  const effort = effortForSet(row);
  if (effort.rated) prev.rir = effort.rir;
  return Object.keys(prev).length ? prev : null;
}

function defaultWeightForTarget(state, name, unit, target) {
  if (resolvedLoadMode({}, name) === 'bodyweight') return null;
  if (Number.isFinite(Number(target?.weight)) && Number(target.weight) > 0) {
    const display = displayWeightNumber(Number(target.weight), unit);
    if (display != null) return display;
  }
  const latest = latestExercisePerformance(state, name);
  const best = latest?.workingSets?.[0];
  if (best && resolvedLoadMode(best, name) === 'weighted') {
    const display = displayWeightNumber(best.w, unit);
    if (display != null) return display;
  }
  return 0;
}

function planSetFromRow(state, row, exerciseName, unit, id, target = null) {
  const mode = effectiveSetMode(row || {}, exerciseName, state);
  const loadMode = resolvedLoadMode(row || {}, exerciseName);
  const set = { i: id };
  if (row?.type && ['W', 'D', 'F'].includes(String(row.type))) set.t = String(row.type);
  if (mode !== 'reps') set.m = mode;
  if (loadMode !== 'weighted') set.ld = loadMode;
  if ((loadMode === 'assisted' || loadMode === 'banded')) {
    if (row?.band && ['L', 'M', 'H'].includes(String(row.band))) set.band = String(row.band);
    else set.band = 'M';
  }
  if (mode === 'reps') {
    const numeric = parseInt(row?.r, 10);
    const targetNumeric = targetRepsNumber(row?.tr) ?? targetRepsNumber(target?.reps);
    const reps = Number.isInteger(numeric) && numeric > 0 ? numeric : (targetNumeric ?? FALLBACK_REPS);
    set.r = reps;
    if (row?.tr || target?.reps) set.tl = cleanText(row?.tr || target.reps).slice(0, 12) || undefined;
    if (!set.tl) delete set.tl;
  } else if (mode === 'time') {
    const sec = Number(row?.sec);
    const fallback = Number(target?.sec);
    set.sec = Number.isFinite(sec) && sec > 0 ? Math.round(sec * 10) / 10
      : (Number.isFinite(fallback) && fallback > 0 ? fallback : 30);
  } else {
    const dist = Number(row?.dist);
    const fallback = Number(target?.dist);
    set.dist = Number.isFinite(dist) && dist >= 1 ? Math.round(dist * 10) / 10
      : (Number.isFinite(fallback) && fallback >= 1 ? fallback : 10);
  }
  if (loadMode === 'weighted') {
    const rowWeight = displayWeightNumber(row?.w, unit);
    set.w = rowWeight != null ? rowWeight : defaultWeightForTarget(state, exerciseName, unit, target);
    if (set.w == null) set.w = 0;
  } else {
    const added = displayWeightNumber(row?.w, unit);
    if (added != null && loadMode !== 'bodyweight') set.w = added;
  }
  const basis = row?.basis && ['each', 'total', 'per-side'].includes(row.basis)
    ? row.basis
    : (supportsLoadBasis(exerciseName) ? defaultBasisForExercise(exerciseName) : null);
  if (basis) set.b = basis;
  return set;
}

function planExerciseFromRows(state, name, rows, unit, exerciseKey, target = null, restSec = null) {
  const key = cleanExerciseKey(exerciseKey || name);
  const display = cleanText(resolveExercise(name)?.name || name, key).slice(0, 60) || key;
  const trimmed = (Array.isArray(rows) ? rows : []).slice(0, GARMIN_MAX_SETS_PER_EXERCISE);
  const sets = trimmed.map((row, index) => planSetFromRow(state, row, name, unit, `e${exerciseKeyIndex(key)}s${index}`, target));
  // The caller rewrites set ids with the real exercise index; this placeholder
  // is replaced below. (Keeps planSetFromRow independent of array position.)
  const exercise = {
    k: key,
    n: display,
    rest: plannedRestSeconds(state, name, trimmed[0] || {}, restSec),
    s: sets,
  };
  const note = getExerciseNote(state, name);
  if (note) exercise.note = note.slice(0, 140);
  const prev = previousPerformance(state, name, unit);
  if (prev) exercise.prev = prev;
  return exercise;
}

// placeholder index used only while constructing; rewritten immediately by
// buildPlan() so set ids always match the exercise's real index.
function exerciseKeyIndex(_key) {
  return 0;
}

function rewriteSetIds(exercises) {
  exercises.forEach((exercise, exIndex) => {
    exercise.s.forEach((set, setIndex) => {
      set.i = `e${exIndex}s${setIndex}`;
    });
  });
}

function estimatePlanMinutes(exercises) {
  let rest = 0;
  let sets = 0;
  for (const exercise of exercises) {
    sets += exercise.s.length;
    rest += exercise.rest * exercise.s.length;
  }
  if (!sets) return 5;
  return Math.min(600, Math.max(5, Math.round((rest + sets * 40) / 300) * 5));
}

function buildPlanFromExistingWeek(state, weekKey, day, title, kind, target, unit, cacheRev, ts) {
  const week = state.weeks?.[String(weekKey)];
  if (!week || !week.lifts?.[day]) return null;
  const lifts = week.lifts[day];
  const order = Array.isArray(week.liftOrder?.[day]) ? week.liftOrder[day] : Object.keys(lifts);
  const names = [...order.filter((name) => Array.isArray(lifts[name]) && lifts[name].length), ...Object.keys(lifts).filter((name) => !order.includes(name) && Array.isArray(lifts[name]) && lifts[name].length)]
    .slice(0, GARMIN_MAX_PLAN_EXERCISES);
  if (!names.length) return null;
  const exercises = names.map((name) => planExerciseFromRows(state, name, lifts[name], unit, name));
  rewriteSetIds(exercises);
  const plan = {
    v: GARMIN_PROTOCOL_VERSION, t: 'plan', pid: target.pid, rev: cacheRev, ts,
    unit, title: cleanText(title || week.sessionTitle || 'Workout', 'Workout').slice(0, 60), kind,
    ex: exercises,
    est: estimatePlanMinutes(exercises),
  };
  if (target.day && DAY_RE.test(target.day)) plan.day = target.day;
  if (week.dates?.[day] && /^\d{4}-\d{2}-\d{2}$/.test(week.dates[day])) plan.date = week.dates[day];
  return plan;
}

function buildProgramPlan(state, program, weekKey, day, blueprint, unit, cacheRev, ts, kind = 'program') {
  const names = (Array.isArray(blueprint?.lifts) ? blueprint.lifts : [])
    .filter((name) => typeof name === 'string' && name.trim())
    .slice(0, GARMIN_MAX_PLAN_EXERCISES);
  if (!names.length) return null;
  const week = state.weeks?.[String(weekKey)];
  const modifier = getWeekModifier(program, String(weekKey));
  const exercises = names.map((name) => {
    const storedRows = week?.lifts?.[day]?.[name];
    const target = liftTarget(blueprint?.desc, name, modifier, { program, week: String(weekKey), dayKey: day });
    const count = Math.min(GARMIN_MAX_SETS_PER_EXERCISE,
      Math.max(1, Math.round(Number(target?.sets) || (Array.isArray(storedRows) ? storedRows.length : 0) || 1)));
    let rows;
    if (Array.isArray(storedRows) && storedRows.length) {
      rows = storedRows.slice(0, count);
      while (rows.length < count) rows.push({ w: '', r: '', c: false });
    } else {
      rows = Array.from({ length: count }, () => ({
        w: target?.weight != null ? String(target.weight) : '',
        r: '',
        c: false,
        tr: target?.reps != null ? String(target.reps) : undefined,
      }));
    }
    return planExerciseFromRows(state, name, rows, unit, name, target, target?.restSec);
  });
  rewriteSetIds(exercises);
  const plan = {
    v: GARMIN_PROTOCOL_VERSION, t: 'plan', pid: '', rev: cacheRev, ts, unit,
    title: cleanText(blueprint?.title || program?.name || 'Workout', 'Workout').slice(0, 60),
    kind, day, ex: exercises, est: estimatePlanMinutes(exercises),
  };
  const date = scheduledDateFor(state, startOfProgramWeek(todayKey()), day);
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) plan.date = date;
  return plan;
}

function buildRoutinePlan(state, routine, unit, cacheRev, ts) {
  const { sourceWeek, sourceDay } = routineSourceWeek(routine);
  if (!sourceDay) return null;
  const dayLifts = sourceWeek.lifts?.[sourceDay] || {};
  const order = Array.isArray(sourceWeek.liftOrder?.[sourceDay]) ? sourceWeek.liftOrder[sourceDay] : Object.keys(dayLifts);
  const names = order.filter((name) => Array.isArray(dayLifts[name]) && dayLifts[name].length)
    .slice(0, GARMIN_MAX_PLAN_EXERCISES);
  if (!names.length) return null;
  const exercises = names.map((name) => {
    const prescription = routine.prescriptions?.[sourceDay]?.[name] || {};
    const rows = dayLifts[name];
    const target = {
      reps: prescription.reps,
      weight: prescription.weight,
      sec: prescription.sec,
      dist: prescription.dist,
    };
    const exercise = planExerciseFromRows(state, name, rows, unit, name, target, prescription.restSec);
    if (prescription.groupId) exercise.g = String(prescription.groupId).slice(0, 24);
    return exercise;
  });
  rewriteSetIds(exercises);
  return {
    v: GARMIN_PROTOCOL_VERSION, t: 'plan',
    pid: `routine:${routine.id}`.slice(0, 80),
    rev: cacheRev, ts, unit,
    title: cleanText(routine.name || 'Routine', 'Routine').slice(0, 60),
    kind: 'routine', ex: exercises, est: estimatePlanMinutes(exercises),
  };
}

function buildExerciseCache(state, plans, unit) {
  const items = [];
  const seen = new Set();
  const add = (name) => {
    if (items.length >= GARMIN_MAX_CACHED_EXERCISES) return;
    const key = cleanExerciseKey(name);
    const display = cleanText(resolveExercise(name)?.name || name, key).slice(0, 60);
    if (!key || !display || seen.has(key)) return;
    seen.add(key);
    const item = { n: display };
    const mode = preferredSetMode(state, name);
    if (mode !== 'reps') item.m = mode;
    const loadMode = preferredLoadMode(state, name);
    if (loadMode !== 'weighted') item.ld = loadMode;
    if (supportsLoadBasis(name)) item.b = preferredLoadBasis(state, name);
    items.push(item);
  };
  for (const raw of favouriteIds(state)) {
    const resolved = resolveExercise(raw);
    add(resolved?.name || raw);
  }
  // Recent performed exercises, newest date first, across every stored week.
  const recent = new Map();
  for (const week of Object.values(state.weeks || {})) {
    if (!week || typeof week !== 'object') continue;
    for (const day of Object.keys(week.lifts || {})) {
      const date = week.dates?.[day] || '';
      for (const [name, rows] of Object.entries(week.lifts?.[day] || {})) {
        if (!Array.isArray(rows) || !rows.some((row) => isValidWorkingSet(row))) continue;
        if (!recent.has(name) || String(date) > recent.get(name)) recent.set(name, String(date));
      }
    }
  }
  [...recent.entries()].sort((a, b) => String(b[1]).localeCompare(String(a[1]))).forEach(([name]) => add(name));
  for (const plan of plans) for (const exercise of plan.ex) add(exercise.k);
  return items;
}

/**
 * Build the complete cache/config snapshot for the phone→watch channel.
 * @param {any} state
 * @param {{ now?: Date, cacheUpcoming?: boolean }} [options]
 */
export function buildGarminCache(state, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const ts = Math.floor(now.getTime() / 1000);
  const unit = protocolUnit(state);
  const today = todayKey();
  const weekStart = startOfProgramWeek(today);
  const program = resolveProgramForState(state, state?.activeProgramId || null);
  const cacheUpcoming = options.cacheUpcoming ?? state?.settings?.garminCacheUpcoming !== false;
  const plans = [];
  /** @type {any[]} */
  const rawPlans = [];
  const todayWeekKey = String(state?.currentWeek || '1');
  let todayPid = null;

  const timestamp = now.toISOString();
  let planChars = 0;
  const pushPlan = (plan, target, title, kind) => {
    if (!plan || plans.length >= GARMIN_MAX_CACHE_PLANS) return null;
    let pid = cleanText(target.pid || plan.pid || '').slice(0, 80);
    if (!pid) return null;
    plan.pid = pid;
    plan.rev = 0; // filled after cache revision is known
    // Stable identity of the plan template content (independent of revisions
    // and send timestamps). Done payloads carry this so a workout started from
    // an older cached plan is never attributed to a newer plan revision.
    const planForHash = { ...plan, ts: 0, rev: 0, cacheRev: 0 };
    delete planForHash.ph;
    plan.ph = hashKey(JSON.stringify(planForHash));
    const estimate = JSON.stringify(plan).length;
    // Always keep the first (highest-priority/today) plan, then stop adding
    // lower-priority plans once the conservative watch-state budget is full.
    if (plans.length > 0 && planChars + estimate > GARMIN_CACHE_MAX_JSON_CHARS) return null;
    const entry = {
      pid, rev: 0, ts, title: cleanText(title, plan.title || 'Workout').slice(0, 60), kind,
      target, plan, cachedAt: timestamp,
    };
    plans.push(entry);
    planChars += estimate;
    return entry;
  };

  // 1) Active in-progress watch/phone one-off session, if it has no completed work yet.
  const activeOneOff = activeOneOffSession(state);
  if (activeOneOff) {
    const { key, week } = activeOneOff;
    const day = week.sessionDay || Object.keys(week.lifts || {})[0];
    const lifts = day ? week.lifts?.[day] || {} : {};
    const logged = Object.values(lifts).some((rows) => Array.isArray(rows) && rows.some((row) => row && row.c === true));
    const finished = week.sessionStatus?.[day] === 'finished';
    if (day && !logged && !finished) {
      const target = {
        pid: `session:${week.sessionId || key}`.slice(0, 80),
        kind: 'oneoff', weekKey: String(key), day,
        sessionId: week.sessionId || null,
        activationId: null, routineId: null,
      };
      const plan = buildPlanFromExistingWeek(state, key, day, week.sessionTitle || 'Workout', 'today', target, unit, 1, ts);
      if (plan) {
        const entry = pushPlan(plan, target, week.sessionTitle || 'Workout', 'today');
        if (entry) todayPid = entry.pid;
      }
    }
  }

  // 2) Today's scheduled program strength day (if not already logged/finished).
  if (program && !todayPid) {
    const scheduled = scheduledDayForDate(state, program, today);
    if (scheduled && DAY_RE.test(scheduled.day)) {
      const blueprint = program.days?.[scheduled.day];
      const hasGym = Array.isArray(blueprint?.lifts) && blueprint.lifts.length > 0;
      const week = state.weeks?.[todayWeekKey];
      const lifts = week?.lifts?.[scheduled.day] || {};
      const logged = Object.values(lifts).some((rows) => Array.isArray(rows) && rows.some((row) => row && row.c === true));
      const finished = week?.sessionStatus?.[scheduled.day] === 'finished';
      if (hasGym && !logged && !finished) {
        const target = {
          pid: `program:${week?.activationId || state.activeActivationId || 'default'}:${todayWeekKey}:${scheduled.day}`.slice(0, 80),
          kind: 'program', weekKey: todayWeekKey, day: scheduled.day,
          activationId: week?.activationId || state.activeActivationId || null,
          programId: week?.programId || state.activeProgramId || null,
          routineId: null, sessionId: week?.sessionId || null,
        };
        const plan = buildProgramPlan(state, program, todayWeekKey, scheduled.day, blueprint, unit, 1, ts, 'today');
        if (plan) {
          plan.pid = target.pid;
          delete plan.day;
          delete plan.date;
          const entry = pushPlan(plan, target, plan.title, 'today');
          if (entry) todayPid = entry.pid;
        }
      }
    }
  }

  // 3) Upcoming program strength days (today + 1..6 days in this calendar week).
  if (program && cacheUpcoming) {
    const scheduledDates = [];
    for (const day of ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']) {
      if (!hasPlan(program, day)) continue;
      const blueprint = program.days?.[day];
      if (!Array.isArray(blueprint?.lifts) || !blueprint.lifts.length) continue;
      const date = scheduledDateFor(state, weekStart, day);
      if (!date || date <= today) continue;
      scheduledDates.push({ day, date });
    }
    scheduledDates.sort((a, b) => a.date.localeCompare(b.date));
    for (const { day } of scheduledDates) {
      if (plans.length >= Math.min(4, GARMIN_MAX_CACHE_PLANS)) break;
      if (day === 'mon' && todayWeekKey) { /* still cache if not duplicate */ }
      const blueprint = program.days[day];
      const target = {
        pid: `program:${state.activeActivationId || 'default'}:${todayWeekKey}:${day}`.slice(0, 80),
        kind: 'program', weekKey: todayWeekKey, day,
        activationId: state.activeActivationId || null,
        programId: state.activeProgramId || null,
        routineId: null, sessionId: state.weeks?.[todayWeekKey]?.sessionId || null,
      };
      if (plans.some((entry) => entry.pid === target.pid)) continue;
      const plan = buildProgramPlan(state, program, todayWeekKey, day, blueprint, unit, 1, ts, 'program');
      if (plan) {
        plan.pid = target.pid;
        pushPlan(plan, target, plan.title, 'program');
      }
    }
  }

  // 4) Reusable routines (most recently updated first). These can be freely
  // cached because they are templates, never a live planned session.
  if (cacheUpcoming) {
    const routines = (Array.isArray(state.routines) ? [...state.routines] : [])
      .filter((routine) => routine && routine.kind === 'routine' && Array.isArray(routine.days ? Object.keys(routine.days) : []))
      .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')))
      .slice(0, 6);
    for (const routine of routines) {
      if (plans.length >= GARMIN_MAX_CACHE_PLANS) break;
      const target = {
        pid: `routine:${routine.id}`.slice(0, 80),
        kind: 'routine', weekKey: null, day: null, activationId: null,
        routineId: routine.id, sessionId: null,
      };
      if (plans.some((entry) => entry.pid === target.pid)) continue;
      const plan = buildRoutinePlan(state, routine, unit, 1, ts);
      if (plan) pushPlan(plan, target, routine.name || 'Routine', 'routine');
    }
  }

  const exercises = buildExerciseCache(state, plans.map((entry) => entry.plan), unit);

  // A content-addressed cache revision: unchanged plans do not trigger a
  // needless transfer, and an edited routine/program changes the revision.
  // Exclude the volatile send timestamp from the content hash so polling the
  // same unchanged state never fabricates a new cache revision/transfer.
  const contentForHash = {
    unit,
    today: todayPid,
    plans: plans.map((entry) => ({
      pid: entry.pid,
      target: entry.target,
      plan: { ...entry.plan, ts: 0, rev: 0, cacheRev: 0 },
    })),
    exercises,
  };
  const cacheRev = hash32(JSON.stringify(contentForHash));
  const cacheKey = hashKey(JSON.stringify(contentForHash));
  for (const entry of plans) {
    entry.rev = cacheRev;
    entry.plan.rev = cacheRev;
    entry.plan.cacheRev = cacheRev;
  }

  const settings = state.settings || {};
  const configBase = {
    unit,
    restVib: settings.garminRestVibrate !== false,
    restWarn: settings.garminRestWarning !== false,
    hr: settings.garminHrDisplay !== false,
    activity: settings.garminActivityRecording !== false,
    cacheUpcoming,
  };
  const configRev = hash32(JSON.stringify(configBase));
  const configKey = hashKey(JSON.stringify(configBase));
  const config = {
    v: GARMIN_PROTOCOL_VERSION, t: 'config', rev: configRev, ts, ck: configKey, ...configBase,
  };

  return {
    cacheRev,
    cacheKey,
    ts,
    unit,
    todayPid,
    plans,
    exercises,
    configRev,
    configKey,
    config,
    rawPlans,
  };
}
