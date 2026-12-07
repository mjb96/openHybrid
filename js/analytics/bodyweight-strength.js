// @ts-check
// =============================================================================
// BODYWEIGHT + STRENGTH CONTEXT (TI5)
//
// A dated strength comparison beside the same 21-day bodyweight trend. This is
// deliberately a read-only evidence join, not a new analytics engine:
//   • bodyweight fit and window come from js/metrics/bodyweight.js
//   • dated performances come from js/workout/exercise-history.js
//   • per-set e1RM and the similar/higher/lower reducer come from js/strength/e1rm.js
//
// It never writes, changes a goal or claims that one trend caused the other.
// =============================================================================
import { addDaysISO, daysBetween } from '../dates.js';
import { canonicalExerciseId, resolveExercise } from '../exercises/catalog.js';
import { normalizeWeighIns } from '../metrics/bodyweight.js';
import { classifyEstimateChange, estimatedE1rmForSet } from '../strength/e1rm.js';
import { isValidWorkingSet } from '../set-utils.js';
import { normalizeBasis } from '../workout/load-basis.js';
import { resolvedLoadMode } from '../workout/load-mode.js';
import { exercisePerformanceHistory } from '../workout/exercise-history.js';

/** Whole-string finite integer; partial strings and booleans are not evidence. */
function strictInteger(value) {
  if (typeof value === 'number') return Number.isInteger(value) ? value : null;
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!/^[+-]?\d+$/.test(text)) return null;
  const number = Number(text);
  return Number.isInteger(number) ? number : null;
}

/** Explicit finish: a finished status or a saved finish snapshot. */
function explicitlyFinished(week, day) {
  const status = week?.sessionStatus?.[day];
  if (status === 'in_progress') return false;
  if (status === 'finished') return true;
  const finishedAt = week?.sessionSummary?.[day]?.finishedAt;
  return typeof finishedAt === 'string' && Number.isFinite(Date.parse(finishedAt));
}

/** @param {any} program @param {string} day @param {string} id */
function plannedNameFor(program, day, id) {
  const lifts = program?.days?.[day]?.lifts;
  if (!Array.isArray(lifts)) return '';
  for (const lift of lifts) {
    const name = typeof lift === 'string' ? lift : lift?.name;
    if (typeof name === 'string' && canonicalExerciseId(name) === id) return name;
  }
  return '';
}

/** @param {any} log */
function validWeighIns(log) {
  return normalizeWeighIns(log);
}

/**
 * @param {any} state
 * @param {{ now?: number, rate?: any, program?: any }} [options]
 */
export function buildBodyweightStrengthContext(state, { rate = null, program = null } = {}) {
  const empty = { enough: false, rate, start: null, end: null, mid: null, rows: [], small: false };
  if (!rate?.enough || !rate.from || !rate.to) return empty;
  const weighIns = validWeighIns(state?.bodyWeightLog)
    .filter((entry) => entry.date <= rate.to);
  if (!weighIns.length) return empty;
  const start = rate.from > weighIns[0].date ? rate.from : weighIns[0].date;
  const end = rate.to < weighIns[weighIns.length - 1].date ? rate.to : weighIns[weighIns.length - 1].date;
  if (!start || !end || start > end) return empty;
  const mid = addDaysISO(start, Math.floor(daysBetween(start, end) / 2));
  if (!mid) return empty;

  const names = new Map();
  for (const week of Object.values(state?.weeks || {})) {
    for (const dayLifts of Object.values(week?.lifts || {})) {
      if (!dayLifts || typeof dayLifts !== 'object' || Array.isArray(dayLifts)) continue;
      for (const name of Object.keys(dayLifts)) {
        const id = canonicalExerciseId(name);
        if (!id || names.has(id)) continue;
        const exercise = resolveExercise(id);
        if (!exercise || !Array.isArray(exercise.equipment) || !exercise.equipment.includes('barbell')) continue;
        names.set(id, exercise.name || name);
      }
    }
  }
  for (const day of Object.values(program?.days || {})) {
    for (const lift of day?.lifts || []) {
      const name = typeof lift === 'string' ? lift : lift?.name;
      if (typeof name !== 'string') continue;
      const id = canonicalExerciseId(name);
      if (!id || names.has(id)) continue;
      const exercise = resolveExercise(id);
      if (!exercise || !Array.isArray(exercise.equipment) || !exercise.equipment.includes('barbell')) continue;
      names.set(id, exercise.name || name);
    }
  }

  /** @type {Map<string, any>} */
  const cohorts = new Map();
  for (const [id, displayName] of names) {
    const performances = exercisePerformanceHistory(state, displayName, { scope: 'all' });
    for (const row of performances) {
      if (!row?.date || row.date < start || row.date > end) continue;
      if (Array.isArray(row.storedExerciseNames) && row.storedExerciseNames.length !== 1) continue;
      const week = state?.weeks?.[row.weekKey];
      if (!week || !explicitlyFinished(week, row.day)) continue;
      const oneOff = !!week.sessionId && (week.sessionKind === 'empty' || week.sessionKind === 'copy');
      let scopeKey = '';
      let slotOrder = '';
      if (oneOff) {
        const routineId = week.sourceRoutineId;
        if (!routineId) continue;
        scopeKey = `one:${routineId}`;
        slotOrder = `1:${routineId}`;
      } else {
        if (row.activationId !== state?.activeActivationId || row.programId !== state?.activeProgramId) continue;
        const plannedName = plannedNameFor(program, row.day, id);
        if (!plannedName) continue;
        scopeKey = `prog:${row.programId}:${row.day}`;
        slotOrder = `0:${row.day}`;
      }
      const profile = week.equipmentProfileId || null;
      const activeProfile = state?.settings?.activeEquipmentProfileId || null;
      if (profile && activeProfile && profile !== activeProfile) continue;

      const sets = Array.isArray(row.workingSets) ? row.workingSets.filter(isValidWorkingSet) : [];
      if (!sets.length) continue;
      const trValues = [];
      const repValues = [];
      const bases = new Set();
      let maxEstimate = 0;
      let bestWeight = 0;
      let bestReps = 0;
      let valid = true;
      for (const set of sets) {
        if (resolvedLoadMode(set, displayName) !== 'weighted') { valid = false; break; }
        bases.add(normalizeBasis(set.basis));
        const tr = strictInteger(set?.tr);
        const reps = strictInteger(set?.r);
        trValues.push(tr);
        repValues.push(reps);
        const estimate = estimatedE1rmForSet(displayName, set);
        if (!(estimate > 0)) { valid = false; break; }
        if (estimate > maxEstimate) {
          maxEstimate = estimate;
          bestWeight = Number(set?.w) || 0;
          bestReps = reps || 0;
        }
      }
      if (!valid || bases.size !== 1 || !(maxEstimate > 0)) continue;
      let repCeiling = null;
      if (oneOff) {
        if (trValues.every((value) => value != null)) {
          if (new Set(trValues).size !== 1) continue;
          repCeiling = trValues[0];
        } else if (trValues.every((value) => value == null)) {
          if (repValues.some((value) => value == null) || new Set(repValues).size !== 1) continue;
          repCeiling = repValues[0];
        } else {
          continue;
        }
      } else {
        if (trValues.some((value) => value == null) || new Set(trValues).size !== 1) continue;
        repCeiling = trValues[0];
      }
      if (!(repCeiling > 0)) continue;
      const basis = [...bases][0];
      const cohortKey = `${id}|${scopeKey}|${repCeiling}|${basis}`;
      if (!cohorts.has(cohortKey)) {
        cohorts.set(cohortKey, {
          cohortKey,
          exerciseId: id,
          exercise: displayName,
          scopeKey,
          slotOrder,
          repCeiling,
          basis,
          dates: new Map(),
        });
      }
      const cohort = cohorts.get(cohortKey);
      const existing = cohort.dates.get(row.date);
      if (!existing || maxEstimate > existing.e1rm) {
        cohort.dates.set(row.date, {
          date: row.date,
          e1rm: maxEstimate,
          weight: bestWeight,
          reps: bestReps,
          activityId: row.activityId || '',
        });
      }
    }
  }

  /** @type {Map<string, any>} */
  const byExercise = new Map();
  for (const cohort of cohorts.values()) {
    const dates = [...cohort.dates.values()].sort((a, b) => a.date.localeCompare(b.date));
    if (dates.length < 3) continue;
    const first = dates[0].date;
    const last = dates[dates.length - 1].date;
    if (daysBetween(first, last) < 10) continue;
    const earlier = dates.filter((entry) => entry.date <= mid);
    const later = dates.filter((entry) => entry.date > mid);
    if (!earlier.length || !later.length) continue;
    const change = classifyEstimateChange(
      earlier.map((entry) => entry.e1rm),
      later.map((entry) => entry.e1rm),
    );
    if (!change) continue;
    const candidate = {
      ...cohort,
      dates,
      earlier,
      later,
      earlierCount: earlier.length,
      laterCount: later.length,
      total: dates.length,
      minCount: Math.min(earlier.length, later.length),
      first: change.earlierMedian,
      last: change.laterMedian,
      direction: change.direction,
      halfNote: earlier.length === 1
        ? 'One workout in the earlier half'
        : later.length === 1 ? 'One workout in the later half' : '',
    };
    const existing = byExercise.get(candidate.exerciseId);
    if (!existing || candidate.minCount > existing.minCount
      || (candidate.minCount === existing.minCount && candidate.total > existing.total)
      || (candidate.minCount === existing.minCount && candidate.total === existing.total
        && candidate.slotOrder < existing.slotOrder)) {
      byExercise.set(candidate.exerciseId, candidate);
    }
  }

  const rows = [...byExercise.values()]
    .sort((a, b) => b.total - a.total || a.exerciseId.localeCompare(b.exerciseId))
    .slice(0, 2);
  return {
    enough: true,
    rate,
    start,
    end,
    mid,
    rows,
    small: isSmallBodyweightChange(rate),
  };
}

/** The small-direction rule is shared by the view and its tests. */
export function isSmallBodyweightChange(rate) {
  return Math.abs(Number(rate?.pct) || 0) < 0.25;
}
