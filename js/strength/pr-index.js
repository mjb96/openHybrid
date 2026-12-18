// @ts-check
// =============================================================================
// E1RM PR INDEX (js/strength/pr-index.js)
//
// ONE all-time, date-strict reader for estimated-1RM PR events, shared by the
// annual recap, Records table/feed and Progress comparisons. A PR is a DATE
// that beats every earlier date for the same canonical lift within the same
// comparable evidence bucket:
//   • exact equipment setup bucket (legacy unstamped sets stay separate from
//     stamped setups; mixed/malformed sessions fail closed), and
//   • calculation convention cohort (legacy vs normalized frozen snapshots).
// The first-ever date is a baseline, a tie is not a record (`isE1rmPr` owns the
// epsilon), and two sessions on one date contribute one event per bucket.
// =============================================================================
import { E1RM_PR_EPSILON, estimatedE1rmForSet, isE1rmPr } from './e1rm.js';
import { setCalculationCohort } from '../workout/set-calculator.js';
import { indexSlotsByDate } from '../analytics/weekly-aggregate.js';
import {
  setupBucketKey, setupLabelFor, slotComparableExerciseGroups,
} from '../analytics/comparability.js';

/**
 * @param {Map<string, any[]>} allByDate deduplicated slot index
 * @param {{ year?: number|string|null, setupLabel?: ((lift:string, setupId:string|null)=>string)|null }} [options]
 * @returns {Array<{ lift: string, e1rm: number, date: string, previousBest: number, setupId?: string, setupLabel?: string }>}
 *   Date-ascending events (unsorted for display; callers choose a presentation
 *   order). `year` filters which events are RETURNED, not the running baseline:
 *   a 2025 best still sets the bar for 2026's first record.
 */
export function collectE1rmPrEvents(allByDate, { year = null, setupLabel = null } = {}) {
  /** @type {Map<string, Map<string, Map<string, Map<string, number>>>>} */
  const bestByLift = new Map();

  for (const [date, slots] of allByDate || []) {
    for (const slot of slots || []) {
      for (const group of slotComparableExerciseGroups(slot)) {
        // Mixed or malformed setups are not comparable evidence for any bucket.
        if (!group.setup.ok) continue;
        const identity = group.name;
        const setupKey = setupBucketKey(group.setup.setupId);
        const liftMap = bestByLift.get(identity) || new Map();
        const dates = liftMap.get(setupKey) || new Map();
        const cohorts = dates.get(date) || new Map();
        for (const set of group.workingSets) {
          const estimate = estimatedE1rmForSet(identity, set);
          if (!(estimate > 0)) continue;
          const cohort = setCalculationCohort(set);
          if (estimate > (cohorts.get(cohort) || 0)) cohorts.set(cohort, estimate);
        }
        if (cohorts.size) {
          dates.set(date, cohorts);
          liftMap.set(setupKey, dates);
          bestByLift.set(identity, liftMap);
        }
      }
    }
  }

  const prefix = year == null ? null : `${year}-`;
  const events = [];
  for (const [lift, bySetup] of bestByLift) {
    // Stable order: legacy first, then setup ids and convention buckets. This
    // keeps event order deterministic when one lift has multiple setup lines.
    const setupKeys = [...bySetup.keys()].sort((a, b) => (a === 'legacy' ? -1 : b === 'legacy' ? 1 : a.localeCompare(b)));
    for (const setupKey of setupKeys) {
      const dates = bySetup.get(setupKey);
      const setupId = setupKey === 'legacy' ? null : setupKey.slice('setup:'.length);
      const ordered = [...dates.entries()].sort((a, b) => a[0].localeCompare(b[0]));
      const priorByCohort = new Map();
      for (const [date, cohorts] of ordered) {
        let strongestEvent = null;
        for (const [cohort, best] of cohorts) {
          const priorBest = priorByCohort.get(cohort) || 0;
          if (isE1rmPr(best, priorBest) && (!strongestEvent || best > strongestEvent.best)) {
            strongestEvent = { best, priorBest };
          }
          if (best > priorBest) priorByCohort.set(cohort, best);
        }
        if (strongestEvent && (prefix == null || date.startsWith(prefix))) {
          const event = {
            lift, date,
            e1rm: Math.round(strongestEvent.best * 10) / 10,
            previousBest: Math.round(strongestEvent.priorBest * 10) / 10,
          };
          if (setupId != null) {
            event.setupId = setupId;
            const label = typeof setupLabel === 'function' ? setupLabel(lift, setupId) : '';
            if (label) event.setupLabel = label;
          }
          events.push(event);
        }
      }
    }
  }
  return events;
}

/**
 * The all-time table plus the dated feed. Both come from the same scan, so the
 * feed can never contradict the table. With setup stamps the table carries one
 * row per canonical lift + setup bucket; legacy unstamped sets stay separate.
 * @param {any} state
 * @param {{ feedLimit?: number }} [options]
 */
export function buildRecordIndex(state, { feedLimit = 60 } = {}) {
  const allByDate = indexSlotsByDate(state).allByDate;
  const allEvents = collectE1rmPrEvents(allByDate, {
    setupLabel: (lift, setupId) => setupLabelFor(state, lift, setupId),
  });

  const rowKey = (lift, setupId) => `${lift}\u0001${setupId == null ? '' : setupId}`;
  /** @type {Map<string, any>} */
  const byKey = new Map();
  for (const [date, slots] of allByDate) {
    for (const slot of slots || []) {
      for (const group of slotComparableExerciseGroups(slot)) {
        if (!group.setup.ok) continue;
        let best = 0;
        for (const set of group.workingSets) {
          const estimate = estimatedE1rmForSet(group.name, set);
          if (estimate > best) best = estimate;
        }
        if (best <= 0) continue;
        const setupId = group.setup.setupId;
        const key = rowKey(group.name, setupId);
        const row = byKey.get(key) || {
          lift: group.name,
          ...(setupId != null ? { setupId, setupLabel: setupLabelFor(state, group.name, setupId) } : {}),
          bestE1rm: 0,
          bestDate: null,
          prCount: 0,
        };
        if (best > row.bestE1rm) {
          row.bestE1rm = best;
          row.bestDate = date;
        }
        byKey.set(key, row);
      }
    }
  }
  for (const event of allEvents) {
    const row = byKey.get(rowKey(event.lift, event.setupId ?? null));
    if (row) row.prCount += 1;
  }

  const rows = [...byKey.values()]
    .map((row) => ({ ...row, bestE1rm: Math.round(row.bestE1rm * 10) / 10 }))
    .sort((a, b) => b.bestE1rm - a.bestE1rm
      || a.lift.localeCompare(b.lift)
      || String(a.setupLabel || '').localeCompare(String(b.setupLabel || '')));
  const feed = [...allEvents]
    .sort((a, b) => b.date.localeCompare(a.date)
      || a.lift.localeCompare(b.lift)
      || String(a.setupId || '').localeCompare(String(b.setupId || '')));
  return {
    rows,
    // Complete dated event list for range/period consumers; `feed` is only a
    // presentation slice and must never be used to decide whether a historical
    // window contains PRs.
    allEvents: feed,
    feed: feed.slice(0, feedLimit),
    feedTotal: feed.length,
    hasData: rows.length > 0,
    epsilon: E1RM_PR_EPSILON,
  };
}
