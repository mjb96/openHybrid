// @ts-check
// =============================================================================
// PROGRESS OVERVIEW STORY (js/analytics/progress-overview.js) — Progress 2.0
//
// The landing's one narrative: what this period added up to, how it moved over
// time, which records were earned and where the muscle work went. Every number
// is composed from an existing owner:
//
//   • period totals/comparison — buildRangeSummary + comparePeriodValues
//   • series                  — collectStrengthHistory (canonical set rules)
//   • recent records          — buildRecordIndex (shared e1RM PR index)
//   • muscle map / rows       — the already-built Muscles band model
//
// PURE. No DOM, no state mutation. The view formats only; it never re-derives.
// =============================================================================
import { addDaysISO, daysBetween, formatDayMonthShort, localDayKey } from '../dates.js';
import { collectStrengthHistory } from './strength-detail.js';
import { buildRangeSummary } from './range-summary.js';
import { buildRecordIndex } from '../strength/pr-index.js';
import { resolveExercise } from '../exercises/catalog.js';
import { comparePeriodValues } from './period-comparison.js';
import { inRange } from './ranges.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const OVERVIEW_METRICS = Object.freeze(['volume', 'sets', 'sessions']);

/** @param {unknown} value @returns {'volume'|'sets'|'sessions'} */
export function normalizeOverviewMetric(value) {
  return value === 'sets' || value === 'sessions' ? value : 'volume';
}

function monthStart(iso) { return `${iso.slice(0, 7)}-01`; }

function monthLabel(iso, withYear) {
  const year = Number(iso.slice(0, 4));
  const month = Number(iso.slice(5, 7));
  return `${MONTHS[month - 1] || month}${withYear ? ` ’${String(year).slice(-2)}` : ''}`;
}

/** Validate a calendar key; invalid/absent input returns null. */
function safeDate(value) { return localDayKey(value); }

/** Split a bounded window into equal-length buckets, aligned to its end. */
function segmentedBuckets(startISO, endISO, requested) {
  const totalDays = Math.max(1, (daysBetween(startISO, endISO) || 0) + 1);
  const count = Math.max(1, Math.min(requested, totalDays));
  const base = Math.floor(totalDays / count);
  const remainder = totalDays % count;
  const out = [];
  let cursor = startISO;
  for (let i = 0; i < count; i += 1) {
    const span = base + (i < remainder ? 1 : 0);
    const end = addDaysISO(cursor, span - 1);
    out.push({
      key: cursor,
      label: formatDayMonthShort(cursor),
      startISO: cursor,
      endISO: end,
    });
    cursor = addDaysISO(end, 1);
  }
  return out;
}

function monthBuckets(startISO, endISO) {
  let cursor = monthStart(startISO);
  const endKey = endISO.slice(0, 7);
  const withYear = startISO.slice(0, 4) !== endISO.slice(0, 4);
  const out = [];
  let guard = 0;
  while (cursor.slice(0, 7) <= endKey && guard < 48) {
    const key = cursor.slice(0, 7);
    const year = Number(cursor.slice(0, 4));
    const month = Number(cursor.slice(5, 7));
    const next = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const start = cursor < startISO ? startISO : cursor;
    const monthEnd = addDaysISO(next, -1);
    const end = monthEnd > endISO ? endISO : monthEnd;
    out.push({
      key,
      label: monthLabel(cursor, withYear),
      startISO: start,
      endISO: end,
    });
    cursor = next;
    guard += 1;
  }
  return out;
}

function yearBuckets(startISO, endISO) {
  const first = Number(startISO.slice(0, 4));
  const last = Number(endISO.slice(0, 4));
  if (!Number.isFinite(first) || !Number.isFinite(last)) return [];
  const out = [];
  for (let year = first; year <= last && out.length < 30; year += 1) {
    out.push({
      key: String(year),
      label: String(year),
      startISO: `${year}-01-01`,
      endISO: `${year}-12-31`,
    });
  }
  return out;
}

/** The bucket plan for a range, chosen from the window length (never > 48). */
export function planOverviewBuckets(range, earliestISO) {
  if (!range || !range.endISO) return [];
  const startISO = safeDate(range.startISO) || safeDate(earliestISO) || safeDate(range.endISO);
  const endISO = safeDate(range.endISO);
  if (!startISO || !endISO) return [];
  if (range.id === '30d') return segmentedBuckets(startISO, endISO, 5);
  if (range.id === '3m') return segmentedBuckets(startISO, endISO, 6);
  if (range.id === '1y') return monthBuckets(startISO, endISO);
  const span = daysBetween(startISO, endISO);
  if (span != null && span <= 120) return segmentedBuckets(startISO, endISO, 6);
  if (span != null && span > 1460) return yearBuckets(startISO, endISO);
  return monthBuckets(startISO, endISO);
}

/**
 * @param {Array<{ date: string, volumeKg: number, workingSets: number, sessions?: number }>} records
 * @param {Array<{ key: string, label: string, startISO: string, endISO: string }>} buckets
 */
function seriesFromRecords(records, buckets) {
  return buckets.map((bucket) => {
    let volumeKg = 0;
    let workingSets = 0;
    let sessions = 0;
    for (const record of records) {
      if (record.date < bucket.startISO || record.date > bucket.endISO) continue;
      volumeKg += Number(record.volumeKg) || 0;
      workingSets += Number(record.workingSets) || 0;
      sessions += 1;
    }
    return {
      key: bucket.key,
      label: bucket.label,
      startISO: bucket.startISO,
      endISO: bucket.endISO,
      volumeKg: Math.round(volumeKg),
      workingSets,
      sessions,
    };
  });
}

function compareFor(current, previous, key) {
  if (previous == null) return null;
  const currentValue = Number(current?.[key]) || 0;
  const previousValue = Number(previous?.[key]) || 0;
  const comparison = comparePeriodValues({ currentValue, previousValue, isCurrentWeek: false });
  return {
    currentValue,
    previousValue,
    direction: comparison.direction,
    percentageChange: comparison.percentageChange,
    isComparable: comparison.isComparable,
    absoluteChange: comparison.absoluteChange,
  };
}

/**
 * Build the Progress overview story.
 *
 * @param {any} state
 * @param {{
 *   range: any,
 *   previous?: any,
 *   summary?: any,
 *   previousSummary?: any,
 *   todayISO?: string,
 *   models?: { muscles?: any, exercises?: any },
 * }} options
 */
export function buildProgressOverview(state, options) {
  const range = options?.range;
  if (!range) throw new Error('buildProgressOverview: range is required');
  const summary = options.summary || buildRangeSummary(state, { range });
  const previousSummary = options.previous
    ? (options.previousSummary || buildRangeSummary(state, { range: options.previous }))
    : null;

  const history = collectStrengthHistory(state || { weeks: {} }, { today: range.endISO });
  const records = history.records.filter((record) => inRange(record.date, range));
  const earliest = records[0]?.date || range.startISO || null;
  const buckets = planOverviewBuckets(range, earliest);
  const series = seriesFromRecords(records, buckets);

  const comparisons = {
    volume: compareFor(summary, previousSummary, 'volumeKg'),
    sets: compareFor(summary, previousSummary, 'workingSets'),
    sessions: compareFor(summary, previousSummary, 'sessions'),
  };

  // Record cards: recent PR events inside the selected range, else the
  // athlete's all-time bests as an honest "Personal bests" fallback. The model
  // keeps canonical e1rm values; the view converts once at the unit boundary.
  let recordIndex = null;
  try {
    recordIndex = buildRecordIndex(state || { weeks: {} });
  } catch { recordIndex = null; }
  const recent = (recordIndex?.feed || [])
    .filter((event) => inRange(event.date, range))
    .slice(0, 6)
    .map((event) => {
      const canonical = resolveExercise(event.lift);
      return {
        kind: 'pr',
        isEstimate: true,
        lift: event.lift,
        liftId: canonical?.id || `custom:${event.lift}`,
        e1rm: event.e1rm,
        previousBest: event.previousBest,
        date: event.date,
        prCount: 1,
      };
    });
  const bests = recent.length
    ? recent
    : (recordIndex?.rows || []).slice(0, 3).map((row) => ({
      kind: 'best',
      isEstimate: true,
      lift: row.lift,
      liftId: resolveExercise(row.lift)?.id || `custom:${row.lift}`,
      e1rm: row.bestE1rm,
      previousBest: null,
      date: row.bestDate,
      prCount: row.prCount,
    }));

  const muscleModel = options.models?.muscles || null;
  const topMuscles = Array.isArray(muscleModel?.muscles)
    ? muscleModel.muscles.slice(0, 5).map((row) => ({
      key: row.key,
      label: row.label,
      sets: row.sets,
      sharePct: row.sharePct,
      deltaPct: row.deltaPct,
      status: row.status,
      sessions: row.sessions,
    }))
    : [];

  return {
    range,
    unit: state?.settings?.weightUnit === 'lbs' ? 'lbs' : 'kg',
    summary,
    previousSummary,
    hasData: !!summary?.hasData,
    comparisons,
    hasStrengthSeries: records.length > 0,
    strengthSessionCount: records.length,
    series,
    metrics: {
      volume: summary.volumeKg,
      sets: summary.workingSets,
      sessions: summary.strengthSessions,
    },
    records: { cards: bests, isFallback: recent.length === 0, total: recordIndex?.feedTotal || 0 },
    trainingMap: {
      hasData: !!muscleModel?.hasData,
      totalSets: muscleModel?.totalSets || 0,
      muscles: topMuscles,
      bodyMap: muscleModel?.bodyMap || null,
    },
  };
}
