// @ts-check
// =============================================================================
// RECOVERY CONTEXT (js/workout/recovery-context.js)
//
// One small bridge from the existing readiness/risk owners to the progression
// evaluator's optional `recoverySignal` ('high' | 'watch' | null). It adds no
// score, no store and no new threshold: it only reads the established
// `buildReadinessSnapshot` and `assessOvertrainingRisk` results. Missing data
// stays null; low-confidence readiness never raises risk because the risk owner
// already refuses it.
// =============================================================================
import { buildReadinessSnapshot } from '../analytics/readiness.js';
import { assessOvertrainingRisk } from '../brain/risk.js';

const DEFAULT_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/**
 * Derive the evaluator caution from existing owners. Pure/read-only.
 * @param {any} state
 * @param {{ todayISO?: string }} [options]
 * @returns {'high'|'watch'|null}
 */
export function recoverySignalForState(state, options = {}) {
  if (!state || typeof state !== 'object') return null;
  try {
    const snapshot = buildReadinessSnapshot(state, options.todayISO ? { todayISO: options.todayISO } : {});
    const lm = state.loadMetrics || {};
    const atl = Number(lm.atl) || 0;
    const ctl = Number(lm.ctl) || 0;
    const hasLoad = ctl > 0;
    const acwr = hasLoad && ctl > 0 ? Math.round((atl / ctl) * 100) / 100 : 0;
    const risk = assessOvertrainingRisk({
      load: { atl, ctl, tsb: hasLoad ? ctl - atl : 0, acwr, hasData: hasLoad },
      ready: snapshot.ready,
    }, state, DEFAULT_DAYS);
    if (risk.level === 'high') return 'high';
    if (risk.level === 'watch') return 'watch';
    return null;
  } catch {
    return null;
  }
}
