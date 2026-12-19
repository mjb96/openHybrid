// @ts-check
// =============================================================================
// READINESS SNAPSHOT (js/analytics/readiness.js)
//
// The ONE readiness calculation. Home's Today card, the Progress Readiness band
// and the Recovery screen all read this module, so the three surfaces cannot
// disagree about the same athlete on the same day.
//
// The inputs are exactly the signals the scoring model already understands:
// today's wellness check-in, the latest sleep/HRV/resting-HR readings, and the
// persisted EWMA load metrics. Freshness is part of the reading: sleep/HRV/
// resting HR older than two days are EXCLUDED rather than silently reused, and
// every component carries its evidence so a view can name what is limiting.
//
// PURE. No DOM, no state mutation.
// =============================================================================
import { localDayKey, todayKey } from '../dates.js';
import { computeReadiness, readinessColor } from './scoring/readiness-scoring.js';
import { buildLoadBaselineEvidence, BUILDING_BASELINE_MESSAGE } from '../metrics/training-load.js';

/**
 * HRV status from the Health Connect log: latest vs a 30-day mean.
 * Moved here from the Home dashboard model so every readiness reader shares it.
 * @param {any} log
 */
export function hrvStatusFrom(log) {
  if (!Array.isArray(log) || log.length < 2) return null;
  const sorted = [...log].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const latest = sorted[0].rmssd;
  const window = sorted.slice(0, Math.min(30, sorted.length));
  const mean = window.reduce((sum, entry) => sum + entry.rmssd, 0) / window.length;
  if (!mean) return null;
  const ratio = latest / mean;
  let status = 'baseline';
  if (ratio >= 1.10) status = 'elevated';
  else if (ratio >= 0.92) status = 'baseline';
  else if (ratio >= 0.80) status = 'suppressed';
  else status = 'low';
  return { status, latest, mean, date: sorted[0]?.date || null };
}

/**
 * The one signal holding a multi-signal read back, if any. A single signal is
 * never called "limiting" — there is nothing to compare it against.
 * @param {{ evidence?: Array<{ key?: string, label?: string, score?: number }> }} ready
 */
export function limitingSignal(ready) {
  const evidence = Array.isArray(ready?.evidence)
    ? ready.evidence.filter((item) => item && item.label)
    : [];
  if (evidence.length < 2) return null;
  const weakest = evidence.reduce((low, item) => (
    Number.isFinite(Number(item.score)) && Number(item.score) < Number(low.score) ? item : low
  ), evidence[0]);
  return Number.isFinite(Number(weakest?.score)) && Number(weakest.score) < 60
    ? String(weakest.label)
    : null;
}

/**
 * @param {any} state
 * @param {{ todayISO?: string }} [options]
 */
export function buildReadinessSnapshot(state, options = {}) {
  const today = localDayKey(options.todayISO || new Date()) || todayKey();
  const hc = state?.healthConnect || {};
  const loadMetrics = state?.loadMetrics || {};
  const atl = parseFloat(loadMetrics.atl) || 0;
  const ctl = parseFloat(loadMetrics.ctl) || 0;

  const todayWellness = (state?.wellnessLog || []).find((entry) => entry?.date === today) || null;
  const sleepLog = Array.isArray(hc.sleep)
    ? [...hc.sleep].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : [];
  const sleepHours = sleepLog[0]?.totalHours || 0;
  const hrvStat = hrvStatusFrom(hc.hrv);
  const restingHrValues = Array.isArray(hc.restingHR) ? hc.restingHR : [];
  const latestRestingHr = [...restingHrValues]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  const signalDates = {
    hrv: hrvStat?.date,
    sleep: sleepLog[0]?.date,
    load: today,
    restingHr: latestRestingHr?.date,
    wellness: todayWellness?.date,
  };

  // M1.4 — the dated load baseline is an evidence gate. Until it is sufficient
  // the ATL/CTL load component is excluded from readiness rather than producing
  // an alarming 15/100 after a beginner's first session.
  const baseline = buildLoadBaselineEvidence(state, { throughDate: today });
  const loadUsable = baseline.sufficient === true;
  const effectiveAtl = loadUsable ? atl : 0;
  const effectiveCtl = loadUsable ? ctl : 0;

  const readyRaw = computeReadiness({
    hrvStat,
    sleepHours,
    atl: effectiveAtl,
    ctl: effectiveCtl,
    todayWellness,
    restingHrValues,
    signalDates,
    asOf: today,
  });
  const baselineBuilding = !loadUsable && readyRaw.score == null;
  let ready;
  if (baselineBuilding) {
    ready = {
      ...readyRaw,
      score: null,
      components: {},
      status: 'Building your baseline',
      recommendation: BUILDING_BASELINE_MESSAGE,
      available: [],
      confidence: 'none',
      inputCount: 0,
      evidence: [],
      limiting: null,
      tone: 'none',
      color: readinessColor(null),
      hasData: false,
      scope: 'building your baseline',
      baseline,
      baselineBuilding: true,
      baselineSufficient: false,
      baselineStatus: baseline.status,
      loadExcluded: atl > 0 || ctl > 0,
    };
  } else {
    const score = readyRaw.score;
    ready = {
      ...readyRaw,
      color: readinessColor(score),
      hasData: score !== null,
      limiting: limitingSignal(readyRaw),
      // Presentation tone shared by Home and Progress: the same score never reads
      // "good" on one surface and "moderate" on the other.
      tone: score == null ? 'none' : score >= 70 ? 'good' : score >= 40 ? 'moderate' : 'rest',
      baseline,
      baselineBuilding: false,
      baselineSufficient: loadUsable,
      baselineStatus: baseline.status,
      loadExcluded: !loadUsable && (atl > 0 || ctl > 0),
    };
  }

  // Readiness WITHOUT the ACWR load component (E3): the Hybrid Score's Recovery
  // pillar uses this so ACWR isn't counted twice (Recovery + the Load pillar).
  const readyNoLoadRaw = computeReadiness({
    hrvStat,
    sleepHours,
    atl: 0, ctl: 0,   // 0 → the load component drops out (that's the point)
    todayWellness,
    restingHrValues,
    signalDates,
    asOf: today,
  });
  const readyNoLoad = {
    ...readyNoLoadRaw,
    color: readinessColor(readyNoLoadRaw.score),
    hasData: readyNoLoadRaw.score !== null,
    baseline,
    baselineBuilding: !loadUsable && readyNoLoadRaw.score == null,
    baselineSufficient: loadUsable,
    baselineStatus: baseline.status,
  };

  return {
    todayISO: today,
    ready,
    readyNoLoad,
    atl,
    ctl,
    baseline,
    baselineSufficient: loadUsable,
    hasLoad: loadUsable && ctl > 0,
    signals: {
      todayWellness,
      sleepHours,
      sleepDate: sleepLog[0]?.date || null,
      hrvStat,
      restingHrValues,
      latestRestingHr: latestRestingHr || null,
      signalDates,
    },
  };
}
