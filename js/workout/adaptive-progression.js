// @ts-check
// =============================================================================
// ADAPTIVE PROGRESSION — unified resistance-training recommendation evaluator.
//
// Builds on the existing owners rather than replacing them:
//   • effortForSet/isFailedSet own recorded RIR/RPE/failure readings;
//   • metric weight-unit owners convert canonical kg ↔ display units;
//   • set shape/load mode facts decide whether the prescription is reps,
//     duration or distance, and weighted, bodyweight, assisted or banded;
//   • TI1 remains the strict evidence gate for authored weighted barbell work.
//
// This module adds the broader, explainable policy for non-barbell work,
// optional prescribed effort ranges, configurable strategies/goals and
// conservative repeated-miss/recovery wording. Output is advisory only: it
// never mutates state, completes sets or edits a plan. Missing effort ratings
// are neutral evidence, never treated as failure.
// =============================================================================
import { isWarmupSet, setModeOf } from '../set-utils.js';
import { effortForSet, isFailedSet } from './effort.js';
import { fromCanonicalWeight, toCanonicalWeight } from '../metrics/weight-unit.js';

export const ADAPTIVE_STRATEGIES = Object.freeze(['double', 'linear', 'rep-first', 'autoregulated']);
export const TRAINING_GOALS = Object.freeze(['strength', 'hypertrophy', 'endurance']);
// Internal recommendation outcomes (not tap intents).
const OUTCOME = Object.freeze({
  REDUCE_ASSISTANCE: 'reduce-assistance',
  REDUCE_LOAD: 'reduce-load',
  REVIEW_VOLUME: 'review-volume',
  CONSIDER_RECOVERY: 'consider-recovery',
});

const EFFORT_MIN_RIR = 0;
const EFFORT_MAX_RIR = 4;
const RECOVERY_NOTE = 'Readiness, sleep and training load are separate signals. This is coaching guidance, not a medical diagnosis.';

/** @param {unknown} value @returns {number|null} */
function num(value) {
  if (value == null || Array.isArray(value) || typeof value === 'boolean') return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

/** @param {unknown} value */
function pick(value, fallback) {
  const text = String(value ?? '').trim().toLowerCase();
  return value != null && String(value).trim() !== '' ? text : fallback;
}

/**
 * Normalize the strategy id. Unknown values keep the product's conservative
 * Double default; `autoregulated` makes prescribed/recorded effort explicit.
 * @param {unknown} value
 */
export function normalizeAdaptiveStrategy(value) {
  const id = pick(value, 'double');
  return ADAPTIVE_STRATEGIES.includes(id) ? id : 'double';
}

/** @param {unknown} value */
export function normalizeTrainingGoal(value) {
  const id = pick(value, 'strength');
  if (id === 'build_muscle' || id === 'hypertrophy' || id === 'bulk') return 'hypertrophy';
  if (id === 'endurance' || id === 'running') return 'endurance';
  return 'strength';
}

/** @param {unknown} value */
export function trainingGoalLabel(value) {
  return { strength: 'Strength', hypertrophy: 'Hypertrophy', endurance: 'Endurance' }[normalizeTrainingGoal(value)];
}

/**
 * Read an optional prescribed effort target from a plan prescription target.
 * Accepts canonical RIR fields or RPE fields; both normalize to an inclusive
 * RIR range (RIR = 10 - RPE). Invalid/conflicting ranges return null so bad
 * imported data can never manufacture a target.
 * @param {any} source
 * @returns {{ rirMin:number, rirMax:number, rpeMin:number, rpeMax:number } | null}
 */
export function normalizeEffortTarget(source) {
  if (!source || typeof source !== 'object') return null;
  const make = (rirMin, rirMax) => {
    if (rirMin == null || rirMax == null) return null;
    if (rirMin < EFFORT_MIN_RIR || rirMin > EFFORT_MAX_RIR || rirMax < EFFORT_MIN_RIR || rirMax > EFFORT_MAX_RIR) return null;
    if (rirMin > rirMax) return null;
    return {
      rirMin: Math.round(rirMin * 100) / 100,
      rirMax: Math.round(rirMax * 100) / 100,
      rpeMin: Math.round((10 - rirMax) * 100) / 100,
      rpeMax: Math.round((10 - rirMin) * 100) / 100,
    };
  };
  if (Object.prototype.hasOwnProperty.call(source, 'rirMin') || Object.prototype.hasOwnProperty.call(source, 'rirMax')) {
    return make(num(source.rirMin), num(source.rirMax));
  }
  const hasRir = Object.prototype.hasOwnProperty.call(source, 'targetRirMin')
    || Object.prototype.hasOwnProperty.call(source, 'targetRirMax');
  if (hasRir) {
    const rawMin = source.targetRirMin;
    const rawMax = source.targetRirMax;
    if ((rawMin == null || rawMin === '') && (rawMax == null || rawMax === '')) return null;
    if (rawMin == null || rawMin === '') return make(num(rawMax), num(rawMax));
    if (rawMax == null || rawMax === '') return make(num(rawMin), num(rawMin));
    return make(num(rawMin), num(rawMax));
  }
  const hasRpe = Object.prototype.hasOwnProperty.call(source, 'targetRpeMin')
    || Object.prototype.hasOwnProperty.call(source, 'targetRpeMax');
  if (hasRpe) {
    const rawMin = source.targetRpeMin;
    const rawMax = source.targetRpeMax;
    if ((rawMin == null || rawMin === '') && (rawMax == null || rawMax === '')) return null;
    const rpeMin = num(rawMin == null || rawMin === '' ? rawMax : rawMin);
    const rpeMax = num(rawMax == null || rawMax === '' ? rawMin : rawMax);
    if (rpeMin == null || rpeMax == null || rpeMin < 6 || rpeMin > 10 || rpeMax < 6 || rpeMax > 10 || rpeMin > rpeMax) return null;
    return make(10 - rpeMax, 10 - rpeMin);
  }
  return null;
}

/**
 * Human-facing target range. Preserves RIR/RPE equivalence explicitly.
 * @param {any} source
 */
export function formatEffortTarget(source) {
  const target = normalizeEffortTarget(source);
  if (!target) return '';
  const fmt = (value) => String(Math.round(value * 100) / 100).replace(/\.0+$/, '');
  const rir = target.rirMin === target.rirMax
    ? `${fmt(target.rirMin)} RIR`
    : `${fmt(target.rirMin)}–${fmt(target.rirMax)} RIR`;
  const rpe = target.rpeMin === target.rpeMax
    ? `${fmt(target.rpeMin)} RPE`
    : `${fmt(target.rpeMin)}–${fmt(target.rpeMax)} RPE`;
  return `${rir} · ${rpe}`;
}

/**
 * Parse the numeric rep target. Fixed integers and increasing ranges only;
 * free text ("max reps", "each side") is intentionally unsupported here and
 * returns null rather than inventing a number.
 * @param {unknown} value
 * @returns {{ low:number, high:number } | null}
 */
export function parseRepTargetRange(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? { low: value, high: value } : null;
  }
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) {
    const n = Number(raw);
    return n > 0 ? { low: n, high: n } : null;
  }
  const range = raw.match(/^(\d+)\s*[-–—]\s*(\d+)$/);
  if (!range) return null;
  const low = Number(range[1]);
  const high = Number(range[2]);
  return low > 0 && high > low ? { low, high } : null;
}

function parseDurationTarget(target) {
  const direct = num(target?.sec);
  if (direct != null && direct > 0) return direct;
  const text = String(target?.reps ?? '').trim();
  if (!text) return null;
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text) > 0 ? Number(text) : null;
  const match = text.match(/^(\d+(?::\d{1,2}){1,2}|\d+(?:\.\d+)?)\s*(?:s|sec|secs|seconds)?$/i);
  if (!match) return null;
  const parts = match[1].split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return parts[0];
}

function parseDistanceTarget(target) {
  const direct = num(target?.dist);
  if (direct != null && direct > 0) return direct;
  const text = String(target?.reps ?? '').trim();
  if (!text) return null;
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text) > 0 ? Number(text) : null;
  return null;
}

/**
 * Resolve the exercise shape from the plan target/sets without guessing from
 * the exercise name (catalogue metadata already fed the field plan).
 */
export function resolveTargetShape(target = {}, sets = []) {
  const mode = String(target?.mode || '').toLowerCase();
  if (mode === 'time' || mode === 'distance') return mode;
  if (num(target?.sec) > 0) return 'time';
  if (num(target?.dist) > 0) return 'distance';
  const shapes = new Set((Array.isArray(sets) ? sets : []).filter((set) => !isWarmupSet(set)).map((set) => setModeOf(set)));
  if (shapes.size === 1) {
    const only = [...shapes][0];
    if (only === 'time' || only === 'distance') return only;
  }
  return 'reps';
}

/**
 * Resolve a row's load mode with explicit set facts first. Callers may pass
 * engine-resolved `loadMode` so athlete preferences and metadata remain the
 * source; this fallback only reads flags already stored on the row.
 */
export function resolveAdaptiveLoadMode(sets = [], fallback = null) {
  if (fallback) return String(fallback);
  for (const set of Array.isArray(sets) ? sets : []) {
    if (!set || typeof set !== 'object') continue;
    const mode = set?.calc?.loadMode || set?.loadMode;
    if (mode) return String(mode);
    if (set.bw === true || set.bw === 'true') return 'bodyweight';
    if (set.assistKg != null && set.assistKg !== '') return 'assisted';
    if (set.band) return 'banded';
  }
  return 'weighted';
}

/**
 * Read recorded effort against an optional prescribed range.
 * Missing ratings are neutral. Conflicting failure/RIR values are ignored
 * rather than used to penalize an athlete.
 */
export function evaluateEffortTarget(sets = [], targetEffort = null) {
  const working = (Array.isArray(sets) ? sets : []).filter((set) => !isWarmupSet(set));
  const ratings = [];
  let failures = 0;
  for (const set of working) {
    const effort = effortForSet(set);
    const failed = isFailedSet(set);
    if (effort.rated && failed && Number(effort.rir) > 1) {
      // A bare failure flag contradicting a clear reserve reading is not
      // allowed to override that recorded rating.
    } else if (failed) {
      failures += 1;
    }
    if (effort.rated && Number.isFinite(Number(effort.rir))) ratings.push(Number(effort.rir));
  }
  const ratedCount = ratings.length;
  const lowRir = ratings.filter((rir) => rir <= 1).length;
  const avgRir = ratedCount ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratedCount) * 100) / 100 : null;
  const minRir = ratedCount ? Math.min(...ratings) : null;
  const maxRir = ratedCount ? Math.max(...ratings) : null;
  const target = normalizeEffortTarget(targetEffort);
  let status = 'unrated';
  if (failures > 0) status = 'harder';
  else if (ratedCount > 0) {
    if (target) {
      const harder = minRir < target.rirMin - 0.25;
      const easier = maxRir > target.rirMax + 0.25;
      status = harder && easier ? 'mixed' : harder ? 'harder' : easier ? 'easier' : 'in-range';
    } else {
      const ratedEnough = ratedCount >= 2 && ratedCount >= Math.ceil(working.length / 2);
      const hardEnough = lowRir >= 2 && lowRir >= Math.ceil(ratedCount / 2);
      if (ratedEnough && hardEnough) status = 'harder';
      else if (ratedEnough && ratedCount >= 2 && avgRir >= 3) status = 'easier';
      else status = 'neutral';
    }
  }
  return {
    ratedCount,
    workingCount: working.length,
    lowRir,
    avgRir,
    minRir,
    maxRir,
    failures,
    target,
    status,
    ratedHalf: ratedCount >= Math.ceil(Math.max(1, working.length) / 2),
  };
}

function displayRound(weightKg, unit, stepKg) {
  const step = Math.max(0.25, Number(stepKg) || 2.5);
  const unitStep = Math.max(0.25, Math.round((Number(fromCanonicalWeight(step, unit)) || 0) * 100) / 100);
  const inUnit = Number(fromCanonicalWeight(weightKg, unit)) || 0;
  const rounded = Math.round(inUnit / unitStep) * unitStep;
  return Math.round(rounded * 100) / 100;
}

function snapCandidate(candidateDisplay, ladder) {
  if (!Array.isArray(ladder) || !ladder.length) return candidateDisplay;
  const values = ladder.map(Number).filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
  if (!values.length) return candidateDisplay;
  const exact = values.find((value) => Math.abs(value - candidateDisplay) < 1e-9);
  if (exact != null) return exact;
  const above = values.find((value) => value > candidateDisplay);
  if (above != null) return above;
  return values[values.length - 1];
}

function effectiveTargetEffort(target) {
  return normalizeEffortTarget({
    targetRirMin: target?.targetRirMin,
    targetRirMax: target?.targetRirMax,
    ...(target?.targetRpeMin != null || target?.targetRpeMax != null
      ? { targetRpeMin: target?.targetRpeMin, targetRpeMax: target?.targetRpeMax }
      : {}),
  });
}

function effortSummary(effort, targetEffort) {
  if (effort.status === 'unrated') return 'Effort was not rated, so this uses completed work only.';
  const target = targetEffort ? formatEffortTarget({
    targetRirMin: targetEffort.rirMin, targetRirMax: targetEffort.rirMax,
  }) : '';
  if (effort.failures > 0) return 'A set was marked as failure.';
  if (target && effort.status === 'harder') return `Prescribed ${target}, but recorded effort was harder (${effort.avgRir} RIR average).`;
  if (target && effort.status === 'easier') return `Prescribed ${target}, and recorded effort was easier (${effort.avgRir} RIR average).`;
  if (target && effort.status === 'in-range') return `Recorded effort stayed within the prescribed ${target}.`;
  if (target && effort.status === 'mixed') return `Recorded effort crossed the prescribed ${target}.`;
  if (effort.status === 'harder') return `${effort.lowRir} rated sets were at 1 RIR or fewer.`;
  if (effort.status === 'easier') return `Recorded effort averaged ${effort.avgRir} RIR.`;
  return 'Recorded effort was moderate.';
}

function makeDecision(base, patch) {
  return { ...base, ...patch };
}

/**
 * Evaluate one exercise's next-session recommendation.
 *
 * @param {{
 *   exerciseName?: string,
 *   target?: any,
 *   sets?: any[],
 *   previous?: Array<{ date?: string, sets?: any[] }>,
 *   strategy?: string,
 *   goal?: string,
 *   unit?: 'kg'|'lbs'|string,
 *   incrementKg?: number,
 *   loadMode?: string,
 *   shape?: string,
 *   ladder?: number[],
 *   date?: string,
 *   recoverySignal?: 'high'|'watch'|null,
 * }} input
 */
export function evaluateAdaptiveProgression(input = {}) {
  const unit = input.unit === 'lbs' ? 'lbs' : 'kg';
  const target = input.target && typeof input.target === 'object' ? input.target : {};
  const allSets = Array.isArray(input.sets) ? input.sets : [];
  const working = allSets.filter((set) => set && typeof set === 'object' && !isWarmupSet(set));
  const shape = input.shape || resolveTargetShape(target, working);
  const loadMode = resolveAdaptiveLoadMode(working, input.loadMode);
  const strategy = normalizeAdaptiveStrategy(input.strategy);
  const goal = normalizeTrainingGoal(input.goal);
  const incrementKg = num(input.incrementKg) > 0 ? Number(input.incrementKg) : 2.5;
  const targetSets = Math.max(1, Math.round(num(target.sets) || working.length || 1));
  const targetEffort = effectiveTargetEffort(target);
  const base = {
    ok: true,
    action: 'baseline',
    outcome: 'baseline',
    mode: shape,
    loadMode,
    strategy,
    goal,
    weight: null,
    inputWeight: null,
    reps: null,
    durationSec: null,
    distanceM: null,
    assistKg: null,
    displayedWeight: null,
    valueLabel: '',
    summary: '',
    reason: '',
    rationale: '',
    confidence: 'low',
    evidence: {
      workingSets: working.length,
      targetSets,
      targetEffort: targetEffort ? { ...targetEffort } : null,
      effort: null,
      previousMisses: 0,
    },
  };
  if (!working.length) {
    return makeDecision(base, {
      outcome: 'baseline',
      reason: 'No comparable completed sets yet — today sets your baseline.',
    });
  }
  if (working.length < targetSets) {
    return makeDecision(base, {
      action: 'insufficient-evidence',
      outcome: 'insufficient-evidence',
      reason: `Only ${working.length} of ${targetSets} prescribed sets are complete. No change is suggested until the prescription is finished.`,
      confidence: 'low',
    });
  }
  const effort = evaluateEffortTarget(working, targetEffort);
  const effortText = effortSummary(effort, targetEffort);
  const evidence = {
    ...base.evidence,
    effort,
    priorMisses: 0,
    previousMisses: 0,
  };

  // Target extent by shape.
  let targetLow = 0;
  let targetHigh = 0;
  let targetValue = 0;
  if (shape === 'time') {
    targetValue = parseDurationTarget(target);
    if (!(targetValue > 0)) {
      return makeDecision(base, {
        action: 'insufficient-evidence', outcome: 'insufficient-evidence',
        reason: 'No numeric duration target is prescribed yet — keep today as a reference.',
      });
    }
    targetLow = targetHigh = targetValue;
  } else if (shape === 'distance') {
    targetValue = parseDistanceTarget(target);
    if (!(targetValue > 0)) {
      return makeDecision(base, {
        action: 'insufficient-evidence', outcome: 'insufficient-evidence',
        reason: 'No numeric distance target is prescribed yet — keep today as a reference.',
      });
    }
    targetLow = targetHigh = targetValue;
  } else {
    const range = parseRepTargetRange(target.reps);
    if (!range) {
      return makeDecision(base, {
        action: 'insufficient-evidence', outcome: 'insufficient-evidence',
        reason: 'No numeric rep target is prescribed yet — keep today as a reference.',
      });
    }
    targetLow = range.low;
    targetHigh = range.high;
  }

  // Read actual values (reps, seconds or metres). A mixed shape or mixed
  // loading mode cannot be compared without inventing an equivalence.
  const modes = new Set(working.map((set) => setModeOf(set)));
  if (modes.size > 1) {
    return makeDecision(base, {
      action: 'uncomparable', outcome: 'maintain-load',
      reason: 'These sets mix rep, timed and distance shapes, so no automatic change is suggested.',
      evidence,
    });
  }
  const values = [];
  const weights = [];
  const assists = [];
  for (const set of working) {
    if (shape === 'time') {
      const sec = num(set.sec);
      if (sec == null || sec <= 0) {
        return makeDecision(base, {
          action: 'insufficient-evidence', outcome: 'insufficient-evidence',
          reason: 'A completed timed set has no usable duration — no change is suggested.',
          evidence,
        });
      }
      values.push(sec);
    } else if (shape === 'distance') {
      const dist = num(set.dist);
      if (dist == null || dist <= 0) {
        return makeDecision(base, {
          action: 'insufficient-evidence', outcome: 'insufficient-evidence',
          reason: 'A completed distance set has no usable distance — no change is suggested.',
          evidence,
        });
      }
      values.push(dist);
    } else {
      const reps = num(set.r);
      if (reps == null || reps <= 0 || !Number.isInteger(reps)) {
        return makeDecision(base, {
          action: 'insufficient-evidence', outcome: 'insufficient-evidence',
          reason: 'A completed set has no usable repetition count — no change is suggested.',
          evidence,
        });
      }
      values.push(reps);
    }
    const w = num(set.w);
    if (w != null && w > 0) weights.push(w);
    const assist = num(set.assistKg);
    if (assist != null && assist > 0) assists.push(assist);
  }
  const uniqueWeights = [...new Set(weights)];
  if (uniqueWeights.length > 1 && loadMode === 'weighted') {
    return makeDecision(base, {
      action: 'uncomparable', outcome: 'maintain-load',
      reason: 'Working sets used different loads, so no single next load is recommended from them.',
      evidence,
    });
  }
  const actualMin = Math.min(...values);
  const actualMax = Math.max(...values);
  const hit = values.every((value) => value >= targetHigh);
  const missed = !hit;
  const topWeight = uniqueWeights.length ? uniqueWeights[0] : null;
  const assistKg = assists.length ? Math.min(...assists) : null;
  const extraEvidence = {
    ...evidence,
    actualMin,
    actualMax,
    targetLow,
    targetHigh,
    topWeight,
    assistKg,
    effortStatus: effort.status,
  };

  const formatSummary = (patch) => {
    const displayedWeight = patch.weight != null
      ? Math.round((Number(fromCanonicalWeight(patch.weight, unit)) || 0) * 100) / 100
      : null;
    let summary = '';
    if (patch.action === OUTCOME.REDUCE_ASSISTANCE && patch.assistKg != null) {
      const assistDisplay = Math.round((Number(fromCanonicalWeight(patch.assistKg, unit)) || 0) * 100) / 100;
      summary = `Assist ${assistDisplay} ${unit}${patch.reps ? ` × ${patch.reps}` : ''}`;
    } else if (displayedWeight != null && displayedWeight > 0) {
      summary = `${displayedWeight} ${unit}${patch.reps != null ? ` × ${patch.reps}` : ''}`;
    } else if (patch.action === 'rep-up' || patch.action === 'hold' || patch.action === 'load-up') {
      if (shape === 'time') summary = `${patch.durationSec != null ? patch.durationSec : targetValue} sec`;
      else if (shape === 'distance') summary = `${patch.distanceM != null ? patch.distanceM : targetValue} m`;
      else if (patch.reps != null) summary = `${patch.reps} ${patch.reps === 1 ? 'rep' : 'reps'}`;
    } else if (patch.action === OUTCOME.REDUCE_LOAD && displayedWeight != null) {
      summary = `${displayedWeight} ${unit}`;
    } else {
      summary = 'Keep the plan';
    }
    return {
      ...patch,
      displayedWeight,
      summary,
      valueLabel: summary,
      reason: patch.reason || '',
      rationale: patch.reason || '',
      evidence: { ...extraEvidence, ...(patch.evidence || {}) },
    };
  };

  const reasonFor = (text) => {
    if (!targetEffort && effort.failures === 0) return text;
    return `${text} ${effortText}`;
  };

  // Optional caller-supplied recovery flag (existing risk/recovery owners own
  // the underlying signals). Never diagnoses; suggests only.
  const recoveryHigh = input.recoverySignal === 'high';
  const recoveryWatch = input.recoverySignal === 'watch';

  const missesFromPrevious = countPreviousMisses({
    previous: input.previous,
    shape,
    loadMode,
    targetLow,
    targetHigh,
    targetSets,
    targetEffort,
  });

  if (missed) {
    const repeatCount = 1 + missesFromPrevious;
    if (recoveryHigh && (effort.status === 'harder' || missesFromPrevious >= 1)) {
      return makeDecision(base, formatSummary({
        action: 'consider-recovery',
        outcome: 'consider-recovery',
        reason: `${repeatCount} comparable sessions missed the target while fatigue signals are already elevated. Consider a lighter or recovery-focused session and review sleep and training load before adding volume. ${RECOVERY_NOTE}`,
        confidence: 'moderate',
        evidence: { ...extraEvidence, previousMisses: repeatCount },
      }));
    }
    if (missesFromPrevious >= 2) {
      if (effort.status === 'harder' || recoveryWatch) {
        if (loadMode === 'weighted' && topWeight != null && topWeight > incrementKg) {
          const next = topWeight - incrementKg;
          return makeDecision(base, formatSummary({
            action: 'reduce-load',
            outcome: 'reduce-load',
            weight: next,
            reps: targetHigh,
            reason: `Target was missed in ${repeatCount} comparable sessions with hard effort or fatigue signals. Consider reducing load by one step to ${displayRound(next, unit, incrementKg)} ${unit} and rebuilding the prescription.`,
            confidence: 'moderate',
            evidence: { ...extraEvidence, previousMisses: repeatCount },
          }));
        }
        return makeDecision(base, formatSummary({
          action: 'review-volume',
          outcome: 'review-volume',
          reason: `Target was missed in ${repeatCount} comparable sessions with hard effort. Keep today's values and review training volume and recovery before changing the plan.`,
          confidence: 'moderate',
          evidence: { ...extraEvidence, previousMisses: repeatCount },
        }));
      }
      return makeDecision(base, formatSummary({
        action: 'review-volume',
        outcome: 'review-volume',
        reason: `Target was missed in ${repeatCount} comparable sessions at the same load. Keep the plan steady and review volume and recovery before changing it.`,
        confidence: 'moderate',
        evidence: { ...extraEvidence, previousMisses: repeatCount },
      }));
    }
    if (strategy === 'linear') {
      return makeDecision(base, formatSummary({
        action: 'hold', outcome: 'maintain-load', weight: topWeight, reps: targetHigh,
        reason: reasonFor(`Linear progression: keep the load and aim for ${targetHigh} reps on each set.`),
        confidence: effort.ratedCount ? 'moderate' : 'low',
      }));
    }
    if (shape === 'time') {
      return makeDecision(base, formatSummary({
        action: 'hold', outcome: 'maintain-load', durationSec: targetValue,
        reason: `Build towards ${targetValue} sec before increasing duration.${targetEffort ? ` ${effortText}` : ''}`,
        confidence: effort.ratedCount ? 'moderate' : 'low',
      }));
    }
    if (shape === 'distance') {
      return makeDecision(base, formatSummary({
        action: 'hold', outcome: 'maintain-load', distanceM: targetValue,
        reason: `Build towards ${targetValue} m before increasing distance.${targetEffort ? ` ${effortText}` : ''}`,
        confidence: effort.ratedCount ? 'moderate' : 'low',
      }));
    }
    if (strategy === 'rep-first') {
      const nextReps = Math.min(targetHigh, actualMin + 1);
      return makeDecision(base, formatSummary({
        action: 'rep-up', outcome: 'increase-reps', weight: topWeight, reps: nextReps,
        reason: reasonFor(`Chase ${nextReps} reps at ${topWeight != null ? `${displayRound(topWeight, unit, incrementKg)} ${unit}` : 'this load'} before adding load.`),
      }));
    }
    const nextReps = Math.min(targetHigh, actualMin + 1);
    return makeDecision(base, formatSummary({
      action: 'rep-up', outcome: 'increase-reps', weight: topWeight, reps: nextReps,
      reason: reasonFor(`Your lowest set was ${actualMin} reps. Aim for ${nextReps} reps next time.`),
      confidence: effort.ratedCount ? 'moderate' : 'low',
    }));
  }

  // The target was met.
  const hard = effort.status === 'harder' || effort.status === 'mixed';
  const easier = effort.status === 'easier';
  if (hard) {
    if (shape === 'time') {
      return makeDecision(base, formatSummary({
        action: 'hold', outcome: 'maintain-load', durationSec: targetValue,
        reason: reasonFor(`Keep ${targetValue} sec and consolidate before adding duration.`),
      }));
    }
    if (shape === 'distance') {
      return makeDecision(base, formatSummary({
        action: 'hold', outcome: 'maintain-load', distanceM: targetValue,
        reason: reasonFor(`Keep ${targetValue} m and consolidate before adding distance.`),
      }));
    }
    return makeDecision(base, formatSummary({
      action: 'hold', outcome: 'maintain-load', weight: topWeight, reps: targetHigh,
      reason: reasonFor(topWeight != null
        ? `Keep ${displayRound(topWeight, unit, incrementKg)} ${unit} and repeat ${targetHigh} reps.`
        : `Keep ${targetHigh} reps and repeat the target.`),
    }));
  }

  if (shape === 'time') {
    const step = Math.max(5, Math.round((targetValue * 0.05) / 5) * 5);
    const next = Math.round((targetValue + step) * 10) / 10;
    return makeDecision(base, formatSummary({
      action: 'rep-up', outcome: 'increase-reps', durationSec: next,
      reason: reasonFor(`Completed ${targetValue} sec on every set. Build toward ${next} sec next session.`),
      confidence: effort.ratedCount ? 'moderate' : 'low',
    }));
  }
  if (shape === 'distance') {
    const step = Math.max(1, Math.round(targetValue * 0.05 * 10) / 10);
    const next = Math.round((targetValue + step) * 10) / 10;
    return makeDecision(base, formatSummary({
      action: 'rep-up', outcome: 'increase-reps', distanceM: next,
      reason: reasonFor(`Completed ${targetValue} m on every set. Build toward ${next} m next session.`),
      confidence: effort.ratedCount ? 'moderate' : 'low',
    }));
  }

  // Reps target met. Assisted work progresses by reducing assistance.
  if (loadMode === 'assisted') {
    if (assistKg != null) {
      const nextAssist = Math.max(0, Math.round((assistKg - incrementKg) * 100) / 100);
      return makeDecision(base, formatSummary({
        action: 'reduce-assistance', outcome: 'reduce-assistance', assistKg: nextAssist, reps: targetHigh,
        reason: reasonFor(`All ${working.length} sets reached ${targetHigh} reps${assistKg ? ` with ${Math.round((Number(fromCanonicalWeight(assistKg, unit)) || 0) * 100) / 100} ${unit} assistance` : ''}. Reduce assistance one step and repeat ${targetHigh} reps.`),
        confidence: effort.ratedCount ? 'moderate' : 'low',
      }));
    }
    return makeDecision(base, formatSummary({
      action: 'hold', outcome: 'maintain-load', reps: targetHigh,
      reason: reasonFor(`Completed ${targetHigh} reps on every set. Keep the band tier steady and consolidate before reducing assistance.`),
      confidence: effort.ratedCount ? 'moderate' : 'low',
    }));
  }

  // Non-weighted reps (bodyweight/banded): add reps; weighted: add load when
  // the goal/strategy margin is satisfied.
  if (loadMode !== 'weighted') {
    const nextReps = Math.max(targetHigh, actualMin) + 1;
    return makeDecision(base, formatSummary({
      action: 'rep-up', outcome: 'increase-reps', weight: topWeight, reps: nextReps,
      reason: reasonFor(`Completed ${targetHigh} reps on every set. Aim for ${nextReps} reps next session.`),
      confidence: effort.ratedCount ? 'moderate' : 'low',
    }));
  }

  // Goal-specific margin: endurance and hypertrophy build a small rep buffer
  // before another load jump when the prescription allows reps beyond the top.
  const margin = goal === 'endurance' ? 2 : goal === 'hypertrophy' ? 1 : 0;
  if (margin > 0 && strategy !== 'linear' && actualMin < targetHigh + margin) {
    const nextReps = Math.min(targetHigh + margin, actualMin + 1);
    return makeDecision(base, formatSummary({
      action: 'rep-up', outcome: 'increase-reps', weight: topWeight, reps: nextReps,
      reason: reasonFor(`${goal === 'endurance' ? 'Endurance' : 'Hypertrophy'} focus: build to ${targetHigh + margin} reps at ${displayRound(topWeight, unit, incrementKg)} ${unit} before adding load.`),
      confidence: effort.ratedCount ? 'moderate' : 'low',
    }));
  }
  if (strategy === 'rep-first' && actualMin < targetHigh + 2) {
    const nextReps = Math.min(targetHigh + 2, actualMin + 1);
    return makeDecision(base, formatSummary({
      action: 'rep-up', outcome: 'increase-reps', weight: topWeight, reps: nextReps,
      reason: reasonFor(`Rep-first — build to ${targetHigh + 2} reps at ${displayRound(topWeight, unit, incrementKg)} ${unit} before adding load.`),
    }));
  }
  if (strategy === 'linear' && goal === 'endurance' && !easier) {
    return makeDecision(base, formatSummary({
      action: 'hold', outcome: 'maintain-load', weight: topWeight, reps: targetHigh,
      reason: reasonFor(`Keep ${displayRound(topWeight, unit, incrementKg)} ${unit} at ${targetHigh} reps; load stays steady until effort is clearly easier.`),
    }));
  }

  const displayCurrent = Number(fromCanonicalWeight(topWeight, unit)) || 0;
  const displayStep = Math.round((Number(fromCanonicalWeight(incrementKg, unit)) || (unit === 'lbs' ? 5 : 2.5)) * 100) / 100;
  const nextDisplay = snapCandidate(Math.round((displayCurrent + displayStep) * 100) / 100, input.ladder);
  if (!(nextDisplay > displayCurrent)) {
    return makeDecision(base, formatSummary({
      action: 'hold', outcome: 'maintain-load', weight: topWeight, reps: targetHigh,
      reason: reasonFor(`No available load step above ${displayRound(topWeight, unit, incrementKg)} ${unit}. Keep the load and repeat ${targetHigh} reps.`),
    }));
  }
  return makeDecision(base, formatSummary({
    action: 'load-up', outcome: 'increase-load', weight: toCanonicalWeight(nextDisplay, unit), reps: targetHigh,
    reason: reasonFor(`All ${working.length} sets reached ${targetHigh} reps at ${displayRound(topWeight, unit, incrementKg)} ${unit}. Add load to ${nextDisplay} ${unit} and reset to ${targetHigh} reps.`),
    confidence: effort.ratedCount ? 'moderate' : 'low',
  }));

}

function countPreviousMisses({ previous, shape, loadMode, targetLow, targetHigh, targetSets, targetEffort }) {
  if (!Array.isArray(previous)) return 0;
  let misses = 0;
  for (const occurrence of previous.slice(0, 2)) {
    const sets = Array.isArray(occurrence?.sets) ? occurrence.sets.filter((set) => !isWarmupSet(set)) : [];
    if (!sets.length || sets.length < targetSets) break;
    if (shape === 'time') {
      const values = sets.map((set) => num(set.sec)).filter((n) => n != null && n > 0);
      if (!values.length || !values.every((value) => value >= targetHigh)) { misses += 1; continue; }
      break;
    }
    if (shape === 'distance') {
      const values = sets.map((set) => num(set.dist)).filter((n) => n != null && n > 0);
      if (!values.length || !values.every((value) => value >= targetHigh)) { misses += 1; continue; }
      break;
    }
    const reps = sets.map((set) => num(set.r)).filter((n) => n != null && n > 0);
    if (!reps.length || !reps.every((value) => value >= targetHigh)) { misses += 1; continue; }
    break;
  }
  return misses;
}
