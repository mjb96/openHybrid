// @ts-check
// =============================================================================
// OPENHYBRID × GARMIN PROTOCOL v2
//
// Small Connect IQ dictionaries between the Android companion SDK and the
// Forerunner 255 watch app. Weights cross the boundary in the plan's declared
// display unit and convert ONCE with OpenHybrid's weight-unit owner. Every
// executed set carries a stable id; the host writes actual work through
// existing set validation, completion, finish and History owners.
//
// Pure: no DOM, storage, timers or native SDK calls.
// =============================================================================
import { normalizeWeightUnit, toCanonicalWeight } from '../metrics/weight-unit.js';
import { validateSetEntry } from '../workout/set-entry.js';
import { finishSession, explicitSessionStatus, SESSION_STATUS } from '../workout/session-status.js';
import { evaluateSessionCompletion } from '../workout/completion-policy.js';
import { buildActivityHistory, strengthActivityId } from '../activities/model.js';
import { createOneOffStrengthSession } from '../workout/one-off-session.js';
import { normalizeEffortRir } from '../workout/effort.js';
import { defaultBasisForExercise, supportsLoadBasis } from '../workout/load-basis.js';
import { resolvedLoadMode } from '../workout/load-mode.js';
import { resolveProgramForState } from '../programs/resolve.js';
import {
  GARMIN_APP_ID, GARMIN_LOAD_BASES, GARMIN_LOAD_MODES, GARMIN_MAX_CACHED_EXERCISES,
  GARMIN_MAX_PLAN_EXERCISES, GARMIN_MAX_RESULT_EXERCISES, GARMIN_MAX_RESULT_SETS,
  GARMIN_MAX_SETS_PER_EXERCISE, GARMIN_MAX_WIRE_BYTES, GARMIN_MAX_DONE_CHUNKS,
  GARMIN_MAX_DONE_CHUNK_EXERCISES, GARMIN_MAX_DONE_CHUNK_SETS,
  GARMIN_MAX_WORKOUT_SETS, GARMIN_PLAN_CHUNK_BYTES, GARMIN_PROTOCOL_VERSION, GARMIN_BANDS,
  GARMIN_SET_MODES, GARMIN_SET_TYPES,
} from './constants.js';

export { GARMIN_APP_ID, GARMIN_PROTOCOL_VERSION };

const ID_RE = /^[A-Za-z0-9_:.@-]{1,80}$/;
const SET_ID_RE = /^[A-Za-z0-9_.:-]{1,32}$/;
const DAY_RE = /^(sun|mon|tue|wed|thu|fri|sat)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PLAN_KINDS = Object.freeze(['today', 'program', 'routine', 'unplanned', 'fixture']);
const WATCH_STATES = Object.freeze(['idle', 'active', 'finished']);
const PROGRESS_PHASES = Object.freeze(['active', 'resting', 'review', 'paused']);

const isObject = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const isInteger = (value) => isFiniteNumber(value) && Number.isInteger(value);
const clone = (value) => (value == null ? value : JSON.parse(JSON.stringify(value)));

/** @param {unknown} unit */
export function normalizeProtocolUnit(unit) {
  return normalizeWeightUnit(unit) === 'lbs' ? 'lb' : 'kg';
}

/** @param {unknown} unit */
export function openHybridWeightUnit(unit) {
  return normalizeProtocolUnit(unit) === 'lb' ? 'lbs' : 'kg';
}

/** @param {unknown} value @param {number} maxLength */
function cleanText(value, maxLength) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || text.length > maxLength || /[\u0000-\u001f\u007f]/.test(text)) return null;
  return text;
}

/** @param {unknown} value */
function cleanId(value) {
  return typeof value === 'string' && ID_RE.test(value) ? value : null;
}

/** Optional short opaque key (empty allowed for a watch with no key yet). */
function cleanWireKey(value) {
  if (value == null) return undefined;
  if (typeof value !== 'string' || value.length > 32) return null;
  if (value === '') return '';
  return /^[A-Za-z0-9_.:-]{1,32}$/.test(value) ? value : null;
}

/** @param {unknown} value */
function cleanSetId(value) {
  return typeof value === 'string' && SET_ID_RE.test(value) ? value : null;
}

/** @param {unknown} value */
function cleanUnit(value) {
  return value === 'kg' || value === 'lb' || value === 'lbs' ? normalizeProtocolUnit(value) : null;
}

/**
 * Conservative wire-size estimate. The real Connect IQ object encoding is
 * compact but has field overhead; 1.25× JSON length is a safe scheduling bound.
 * @param {unknown} value
 */
export function estimateWireBytes(value) {
  try {
    return Math.ceil(JSON.stringify(value).length * 1.25);
  } catch {
    return Infinity;
  }
}

/**
 * @param {any} raw
 * @param {{ requireWeightForWeighted?: boolean }} [options]
 */
export function validateSetRecord(raw, options = {}) {
  if (!isObject(raw)) return { ok: false, reason: 'invalid-set' };
  const id = cleanSetId(raw.i ?? raw.id);
  if (!id) return { ok: false, reason: 'invalid-set-id' };
  const mode = raw.m == null ? 'reps' : raw.m;
  if (!GARMIN_SET_MODES.includes(mode)) return { ok: false, reason: 'invalid-set-mode' };
  const type = raw.t == null ? '' : raw.t;
  if (!GARMIN_SET_TYPES.includes(type)) return { ok: false, reason: 'invalid-set-type' };
  const loadMode = raw.ld == null ? 'weighted' : raw.ld;
  if (!GARMIN_LOAD_MODES.includes(loadMode)) return { ok: false, reason: 'invalid-load-mode' };

  let weight = null;
  if (raw.w != null) {
    if (!isFiniteNumber(raw.w) || raw.w < 0 || raw.w > 1500) return { ok: false, reason: 'invalid-weight' };
    weight = Math.round(raw.w * 1000) / 1000;
  }
  if (loadMode === 'weighted' && options.requireWeightForWeighted !== false && weight == null) {
    return { ok: false, reason: 'missing-weight' };
  }

  const set = { i: id, ld: loadMode };
  if (type) set.t = type;
  if (mode !== 'reps') set.m = mode;
  if (weight != null) set.w = weight;
  if (raw.r != null || mode === 'reps') {
    if (!isInteger(raw.r) || raw.r < 1 || raw.r > 100) return { ok: false, reason: 'invalid-reps' };
    set.r = raw.r;
  }
  if (raw.sec != null || mode === 'time') {
    if (!isFiniteNumber(raw.sec) || raw.sec <= 0 || raw.sec > 86400) return { ok: false, reason: 'invalid-seconds' };
    set.sec = Math.round(raw.sec * 10) / 10;
  }
  if (raw.dist != null || mode === 'distance') {
    if (!isFiniteNumber(raw.dist) || raw.dist < 1 || raw.dist > 100000) return { ok: false, reason: 'invalid-distance' };
    set.dist = Math.round(raw.dist * 10) / 10;
  }
  if (raw.b != null) {
    if (!GARMIN_LOAD_BASES.includes(raw.b)) return { ok: false, reason: 'invalid-basis' };
    set.b = raw.b;
  }
  if (raw.band != null) {
    if (!GARMIN_BANDS.includes(raw.band)) return { ok: false, reason: 'invalid-band' };
    set.band = raw.band;
  }
  if ((loadMode === 'assisted' || loadMode === 'banded') && raw.band != null && !set.band) {
    return { ok: false, reason: 'invalid-band' };
  }
  if (raw.rir != null) {
    const rir = normalizeEffortRir(raw.rir);
    if (rir == null) return { ok: false, reason: 'invalid-rir' };
    set.rir = rir;
  }
  if (raw.fail != null) {
    if (typeof raw.fail !== 'boolean') return { ok: false, reason: 'invalid-failure' };
    if (raw.fail) set.fail = true;
  }
  if (raw.tl != null) {
    const label = cleanText(raw.tl, 12);
    if (!label) return { ok: false, reason: 'invalid-target-label' };
    set.tl = label;
  }
  if (raw.src != null) {
    const src = cleanSetId(raw.src);
    if (!src) return { ok: false, reason: 'invalid-source-id' };
    set.src = src;
  }
  return { ok: true, set };
}

function validateExerciseEntry(raw, index) {
  if (!isObject(raw)) return { ok: false, reason: 'invalid-exercise' };
  const name = cleanText(raw.k ?? raw.n, 60);
  const display = cleanText(raw.n ?? raw.k, 60);
  if (!name || !display) return { ok: false, reason: 'invalid-exercise-name' };
  const restRaw = raw.rest ?? 0;
  if (!isFiniteNumber(restRaw) || restRaw < 0 || restRaw > 600) return { ok: false, reason: 'invalid-rest' };
  const rawSets = raw.s;
  if (!Array.isArray(rawSets) || rawSets.length < 1 || rawSets.length > GARMIN_MAX_SETS_PER_EXERCISE) {
    return { ok: false, reason: 'invalid-sets' };
  }
  const sets = [];
  const seenIds = new Set();
  for (const rawSet of rawSets) {
    const checked = validateSetRecord(rawSet);
    if (!checked.ok) return checked;
    if (seenIds.has(checked.set.i)) return { ok: false, reason: 'duplicate-set-id' };
    seenIds.add(checked.set.i);
    sets.push(checked.set);
  }
  const exercise = { k: name, n: display, rest: Math.round(restRaw), s: sets };
  if (raw.note != null) {
    const note = cleanText(raw.note, 140);
    if (!note) return { ok: false, reason: 'invalid-note' };
    exercise.note = note;
  }
  if (raw.g != null) {
    const group = cleanText(raw.g, 24);
    if (!group) return { ok: false, reason: 'invalid-group' };
    exercise.g = group;
  }
  if (raw.prev != null) {
    if (!isObject(raw.prev)) return { ok: false, reason: 'invalid-previous' };
    const prev = {};
    if (raw.prev.w != null) {
      if (!isFiniteNumber(raw.prev.w) || raw.prev.w < 0 || raw.prev.w > 1500) return { ok: false, reason: 'invalid-previous' };
      prev.w = raw.prev.w;
    }
    if (raw.prev.r != null) {
      if (!isInteger(raw.prev.r) || raw.prev.r < 1 || raw.prev.r > 100) return { ok: false, reason: 'invalid-previous' };
      prev.r = raw.prev.r;
    }
    if (raw.prev.sec != null) {
      if (!isFiniteNumber(raw.prev.sec) || raw.prev.sec <= 0 || raw.prev.sec > 86400) return { ok: false, reason: 'invalid-previous' };
      prev.sec = raw.prev.sec;
    }
    if (raw.prev.rir != null) {
      const rir = normalizeEffortRir(raw.prev.rir);
      if (rir == null) return { ok: false, reason: 'invalid-previous' };
      prev.rir = rir;
    }
    if (Object.keys(prev).length) exercise.prev = prev;
  }
  return { ok: true, exercise, index };
}

/**
 * Validate a plan message. Weight values are display-unit values in `unit`.
 * @param {any} raw
 */
export function validatePlanMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'plan') return { ok: false, reason: 'not-plan' };
  const pid = cleanId(raw.pid);
  if (!pid) return { ok: false, reason: 'invalid-plan-id' };
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isFiniteNumber(raw.ts) || raw.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  const unit = cleanUnit(raw.unit);
  if (!unit) return { ok: false, reason: 'invalid-unit' };
  const title = cleanText(raw.title, 60);
  if (!title) return { ok: false, reason: 'invalid-title' };
  const kind = raw.kind == null ? 'unplanned' : raw.kind;
  if (!PLAN_KINDS.includes(kind)) return { ok: false, reason: 'invalid-kind' };
  if (!Array.isArray(raw.ex) || raw.ex.length < 1 || raw.ex.length > GARMIN_MAX_PLAN_EXERCISES) {
    return { ok: false, reason: 'invalid-exercises' };
  }
  const ex = [];
  const exerciseKeys = new Set();
  let totalSets = 0;
  for (let i = 0; i < raw.ex.length; i += 1) {
    const checked = validateExerciseEntry(raw.ex[i], i);
    if (!checked.ok) return checked;
    if (exerciseKeys.has(checked.exercise.k)) return { ok: false, reason: 'duplicate-exercise-key' };
    exerciseKeys.add(checked.exercise.k);
    totalSets += checked.exercise.s.length;
    if (totalSets > GARMIN_MAX_WORKOUT_SETS) return { ok: false, reason: 'too-many-sets' };
    ex.push(checked.exercise);
  }
  const plan = {
    v: GARMIN_PROTOCOL_VERSION, t: 'plan', pid, rev: raw.rev, ts: raw.ts, unit, title, kind, ex,
  };
  if (raw.ph != null) {
    const ph = cleanId(raw.ph);
    if (!ph || ph.length > 32) return { ok: false, reason: 'invalid-plan-hash' };
    plan.ph = ph;
  }
  if (raw.day != null) {
    if (typeof raw.day !== 'string' || !DAY_RE.test(raw.day)) return { ok: false, reason: 'invalid-day' };
    plan.day = raw.day;
  }
  if (raw.date != null) {
    if (typeof raw.date !== 'string' || !DATE_RE.test(raw.date)) return { ok: false, reason: 'invalid-date' };
    plan.date = raw.date;
  }
  if (raw.est != null) {
    if (!isFiniteNumber(raw.est) || raw.est < 0 || raw.est > 600) return { ok: false, reason: 'invalid-estimate' };
    plan.est = raw.est;
  }
  if (raw.cacheRev != null) {
    if (!isFiniteNumber(raw.cacheRev) || raw.cacheRev < 0) return { ok: false, reason: 'invalid-cache-revision' };
    plan.cacheRev = raw.cacheRev;
  }
  return { ok: true, plan };
}

/**
 * Split an oversized plan into chunk messages. A normal plan stays one message.
 * Chunks preserve metadata and split the exercise array; the watch reassembles
 * all indices before accepting the plan, so an interrupted transfer cannot
 * replace a cached plan with a partial one.
 * @param {any} rawPlan
 * @param {number} [maxBytes]
 */
export function splitPlanForWire(rawPlan, maxBytes = GARMIN_PLAN_CHUNK_BYTES) {
  const checked = validatePlanMessage(rawPlan);
  if (!checked.ok) return { ok: false, reason: checked.reason };
  const plan = checked.plan;
  if (estimateWireBytes(plan) <= maxBytes) return { ok: true, messages: [plan], chunks: 1 };

  /** @type {any} */
  const meta = { ...plan };
  delete meta.ex;
  delete meta.t;
  delete meta.v;
  const cid = `${plan.pid}:${plan.rev}`.slice(0, 80);

  /** @type {any[][]} */
  const pieces = [];
  for (const exercise of plan.ex) {
    const singleEstimate = estimateWireBytes({ ...meta, t: 'planChunk', v: 2, cid, i: 0, n: 99, plan: meta, ex: [exercise] });
    if (singleEstimate <= maxBytes) {
      pieces.push([exercise]);
      continue;
    }
    // A single long exercise: split its set array in order. Reassembly
    // concatenates sets for the same exercise key.
    let current = [];
    for (const set of exercise.s) {
      const candidate = { ...exercise, s: [...current, set] };
      if (current.length && estimateWireBytes({ ...meta, t: 'planChunk', v: 2, cid, i: 0, n: 99, plan: meta, ex: [candidate] }) > maxBytes) {
        pieces.push([{ ...exercise, s: current }]);
        current = [set];
      } else {
        current.push(set);
      }
    }
    if (current.length) pieces.push([{ ...exercise, s: current }]);
  }

  /** @type {any[][]} */
  const groups = [];
  let currentGroup = [];
  for (const piece of pieces) {
    const candidate = [...currentGroup, ...piece];
    const bytes = estimateWireBytes({ ...meta, t: 'planChunk', v: 2, cid, i: 0, n: 99, plan: meta, ex: candidate });
    if (currentGroup.length && bytes > maxBytes) {
      groups.push(currentGroup);
      currentGroup = [...piece];
    } else {
      currentGroup = candidate;
    }
  }
  if (currentGroup.length) groups.push(currentGroup);
  if (groups.length > 12) return { ok: false, reason: 'plan-too-large' };
  const messages = groups.map((group, index) => ({
    v: GARMIN_PROTOCOL_VERSION,
    t: 'planChunk',
    cid,
    i: index,
    n: groups.length,
    plan: meta,
    ex: group,
  }));
  return { ok: true, messages, chunks: messages.length };
}

/** @param {any} raw */
export function validatePlanChunkMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'planChunk') return { ok: false, reason: 'not-plan-chunk' };
  const cid = cleanId(raw.cid);
  if (!cid) return { ok: false, reason: 'invalid-chunk-id' };
  if (!isInteger(raw.i) || raw.i < 0 || raw.i > 11) return { ok: false, reason: 'invalid-chunk-index' };
  if (!isInteger(raw.n) || raw.n < 1 || raw.n > 12) return { ok: false, reason: 'invalid-chunk-count' };
  if (!isObject(raw.plan) || raw.plan.ex != null || raw.plan.t != null) return { ok: false, reason: 'invalid-chunk-plan' };
  const probe = validatePlanMessage({ ...raw.plan, v: GARMIN_PROTOCOL_VERSION, t: 'plan', ex: raw.ex });
  if (!probe.ok) return probe;
  const meta = { ...probe.plan };
  delete meta.v;
  delete meta.t;
  delete meta.ex;
  return {
    ok: true,
    message: {
      v: GARMIN_PROTOCOL_VERSION, t: 'planChunk', cid, i: raw.i, n: raw.n, plan: meta, ex: probe.plan.ex,
    },
  };
}

/**
 * Reassemble plan chunks (host-side helper for tests/validation). Mirrors the
 * watch's all-or-nothing staging: any missing index yields `incomplete`.
 * @param {any[]} rawChunks
 */
export function assemblePlanChunks(rawChunks) {
  if (!Array.isArray(rawChunks) || !rawChunks.length) return { ok: false, reason: 'no-chunks' };
  const checked = rawChunks.map(validatePlanChunkMessage);
  const invalid = checked.find((result) => !result.ok);
  if (invalid) return invalid;
  const chunks = checked.map((result) => result.message);
  const cid = chunks[0].cid;
  const total = chunks[0].n;
  if (chunks.some((chunk) => chunk.cid !== cid || chunk.n !== total)) return { ok: false, reason: 'chunk-mismatch' };
  if (new Set(chunks.map((chunk) => chunk.i)).size !== total) return { ok: false, reason: 'incomplete-chunks' };
  const ordered = [...chunks].sort((a, b) => a.i - b.i);
  const meta = ordered[0].plan;
  if (ordered.some((chunk) => JSON.stringify(chunk.plan) !== JSON.stringify(meta))) return { ok: false, reason: 'chunk-mismatch' };
  /** @type {any[]} */
  const merged = [];
  /** @type {Map<string, any>} */
  const byKey = new Map();
  for (const chunk of ordered) {
    for (const exercise of chunk.ex) {
      const existing = byKey.get(exercise.k);
      if (existing) {
        existing.s = [...existing.s, ...exercise.s];
      } else {
        const copy = { ...exercise, s: [...exercise.s] };
        byKey.set(exercise.k, copy);
        merged.push(copy);
      }
    }
  }
  return validatePlanMessage({ ...meta, v: GARMIN_PROTOCOL_VERSION, t: 'plan', ex: merged });
}

/** @param {any} raw */
export function validatePingMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'ping') return { ok: false, reason: 'not-ping' };
  return { ok: true, message: { v: GARMIN_PROTOCOL_VERSION, t: 'ping', ts: raw.ts ?? 0 } };
}

/** @param {any} raw */
export function validateConfigMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'config') return { ok: false, reason: 'not-config' };
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isFiniteNumber(raw.ts) || raw.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  const unit = cleanUnit(raw.unit);
  if (!unit) return { ok: false, reason: 'invalid-unit' };
  for (const key of ['restVib', 'restWarn', 'hr', 'activity', 'cacheUpcoming']) {
    if (typeof raw[key] !== 'boolean') return { ok: false, reason: `invalid-${key}` };
  }
  const config = {
    v: GARMIN_PROTOCOL_VERSION, t: 'config', rev: raw.rev, ts: raw.ts, unit,
    restVib: raw.restVib, restWarn: raw.restWarn, hr: raw.hr, activity: raw.activity,
    cacheUpcoming: raw.cacheUpcoming,
  };
  const ck = cleanWireKey(raw.ck);
  if (ck === null) return { ok: false, reason: 'invalid-config-key' };
  if (ck !== undefined) config.ck = ck;
  return { ok: true, config };
}

/** @param {any} raw */
export function validateExercisesMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'exercises') return { ok: false, reason: 'not-exercises' };
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!Array.isArray(raw.items) || raw.items.length > GARMIN_MAX_CACHED_EXERCISES) return { ok: false, reason: 'invalid-items' };
  const items = [];
  for (const rawItem of raw.items) {
    if (!isObject(rawItem)) return { ok: false, reason: 'invalid-item' };
    const n = cleanText(rawItem.n, 60);
    if (!n) return { ok: false, reason: 'invalid-exercise-name' };
    const item = { n };
    if (rawItem.m != null) {
      if (!['reps', 'time', 'distance'].includes(rawItem.m)) return { ok: false, reason: 'invalid-mode' };
      if (rawItem.m !== 'reps') item.m = rawItem.m;
    }
    if (rawItem.ld != null) {
      if (!GARMIN_LOAD_MODES.includes(rawItem.ld)) return { ok: false, reason: 'invalid-load-mode' };
      if (rawItem.ld !== 'weighted') item.ld = rawItem.ld;
    }
    if (rawItem.b != null) {
      if (!GARMIN_LOAD_BASES.includes(rawItem.b)) return { ok: false, reason: 'invalid-basis' };
      item.b = rawItem.b;
    }
    items.push(item);
  }
  return { ok: true, message: { v: GARMIN_PROTOCOL_VERSION, t: 'exercises', rev: raw.rev, ts: raw.ts ?? 0, items } };
}

/** @param {any} raw */
export function validateCacheStartMessage(raw) {
  if (!isObject(raw) || raw.v !== GARMIN_PROTOCOL_VERSION || raw.t !== 'cacheStart') {
    return { ok: false, reason: 'not-cache-start' };
  }
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isInteger(raw.count) || raw.count < 0 || raw.count > 6) return { ok: false, reason: 'invalid-count' };
  const message = { v: GARMIN_PROTOCOL_VERSION, t: 'cacheStart', rev: raw.rev, ts: raw.ts ?? 0, count: raw.count };
  const key = cleanWireKey(raw.key);
  if (key === null) return { ok: false, reason: 'invalid-cache-key' };
  if (key !== undefined) message.key = key;
  return { ok: true, message };
}

/** @param {any} raw */
export function validateCacheEndMessage(raw) {
  if (!isObject(raw) || raw.v !== GARMIN_PROTOCOL_VERSION || raw.t !== 'cacheEnd') {
    return { ok: false, reason: 'not-cache-end' };
  }
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isInteger(raw.count) || raw.count < 0 || raw.count > 6) return { ok: false, reason: 'invalid-count' };
  const message = { v: GARMIN_PROTOCOL_VERSION, t: 'cacheEnd', rev: raw.rev, ts: raw.ts ?? 0, count: raw.count };
  if (raw.today != null) {
    const today = cleanId(raw.today);
    if (!today) return { ok: false, reason: 'invalid-today-plan' };
    message.today = today;
  }
  const key = cleanWireKey(raw.key);
  if (key === null) return { ok: false, reason: 'invalid-cache-key' };
  if (key !== undefined) message.key = key;
  return { ok: true, message };
}

/** @param {any} raw */
export function validateHelloMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'hello') return { ok: false, reason: 'not-hello' };
  if (!isFiniteNumber(raw.ts) || raw.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  const app = cleanText(raw.app, 20);
  if (!app) return { ok: false, reason: 'invalid-app-version' };
  if (!isInteger(raw.proto) || raw.proto !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  const unit = cleanUnit(raw.unit);
  if (!unit) return { ok: false, reason: 'invalid-unit' };
  if (!Array.isArray(raw.caps) || raw.caps.length > 8) return { ok: false, reason: 'invalid-capabilities' };
  const caps = [];
  for (const cap of raw.caps) {
    const clean = cleanText(cap, 20);
    if (!clean) return { ok: false, reason: 'invalid-capabilities' };
    if (!caps.includes(clean)) caps.push(clean);
  }
  const state = raw.state == null ? 'idle' : raw.state;
  if (!WATCH_STATES.includes(state)) return { ok: false, reason: 'invalid-state' };
  const hello = {
    v: GARMIN_PROTOCOL_VERSION, t: 'hello', ts: raw.ts, app, proto: raw.proto, unit, caps, state,
    cacheRev: isInteger(raw.cacheRev) && raw.cacheRev >= 0 ? raw.cacheRev : 0,
  };
  if (raw.pending === true) hello.pending = true;
  const wid = cleanId(raw.wid);
  if (wid) hello.wid = wid;
  const pid = cleanId(raw.pid);
  if (pid) hello.pid = pid;
  if (isInteger(raw.rev) && raw.rev >= 1) hello.rev = raw.rev;
  const cacheKey = cleanWireKey(raw.cacheKey);
  if (cacheKey === null) return { ok: false, reason: 'invalid-cache-key' };
  if (cacheKey !== undefined) hello.cacheKey = cacheKey;
  if (isInteger(raw.configRev) && raw.configRev >= 0) hello.configRev = raw.configRev;
  const configKey = cleanWireKey(raw.configKey);
  if (configKey === null) return { ok: false, reason: 'invalid-config-key' };
  if (configKey !== undefined) hello.configKey = configKey;
  if (isInteger(raw.timerRev) && raw.timerRev >= 0) hello.timerRev = raw.timerRev;
  return { ok: true, hello };
}

/** @param {any} raw */
export function validateStartMessage(raw) {
  if (!isObject(raw) || raw.v !== GARMIN_PROTOCOL_VERSION || raw.t !== 'start') {
    return { ok: false, reason: 'not-start' };
  }
  const pid = cleanId(raw.pid);
  const wid = cleanId(raw.wid);
  if (!pid || !wid) return { ok: false, reason: 'invalid-ids' };
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isFiniteNumber(raw.ts) || raw.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  return { ok: true, message: { v: GARMIN_PROTOCOL_VERSION, t: 'start', pid, wid, rev: raw.rev, ts: raw.ts } };
}

/** @param {any} raw */
export function validateTimerMessage(raw) {
  if (!isObject(raw) || raw.v !== GARMIN_PROTOCOL_VERSION || raw.t !== 'timer') {
    return { ok: false, reason: 'not-timer' };
  }
  const wid = cleanId(raw.wid);
  if (!wid) return { ok: false, reason: 'invalid-workout-id' };
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!['extend', 'shorten', 'skip', 'set'].includes(raw.action)) return { ok: false, reason: 'invalid-timer-action' };
  const message = { v: GARMIN_PROTOCOL_VERSION, t: 'timer', wid, rev: raw.rev, ts: raw.ts ?? 0, action: raw.action };
  if (!['extend', 'shorten', 'skip'].includes(raw.action)) {
    if (!isFiniteNumber(raw.sec) || raw.sec < 0 || raw.sec > 600) return { ok: false, reason: 'invalid-rest-seconds' };
    message.sec = Math.round(raw.sec);
  }
  return { ok: true, message };
}

function validateResultExercises(rawEx, {
  requireAny = true,
  maxExercises = GARMIN_MAX_RESULT_EXERCISES,
  maxTotalSets = GARMIN_MAX_RESULT_SETS,
  maxSetsPerExercise = GARMIN_MAX_SETS_PER_EXERCISE,
  maxChunkExercises = null,
  maxChunkSets = null,
} = {}) {
  if (!Array.isArray(rawEx) || rawEx.length > maxExercises) return null;
  if (maxChunkExercises != null && rawEx.length > maxChunkExercises) return null;
  const ex = [];
  const keys = new Set();
  const allSetIds = new Set();
  let totalSets = 0;
  for (const raw of rawEx) {
    if (!isObject(raw)) return null;
    const name = cleanText(raw.k ?? raw.n, 60);
    const display = cleanText(raw.n ?? raw.k, 60);
    if (!name || !display || keys.has(name)) return null;
    keys.add(name);
    if (!Array.isArray(raw.s) || raw.s.length > maxSetsPerExercise) return null;
    if (requireAny && raw.s.length === 0) return null;
    if (maxChunkSets != null && raw.s.length > maxChunkSets) return null;
    if (raw.s.length === 0) {
      ex.push({ k: name, n: display, s: [] });
      continue;
    }
    const sets = [];
    for (const rawSet of raw.s) {
      const checked = validateSetRecord(rawSet);
      if (!checked.ok) return null;
      // Stable set IDs are unique across the whole result, not just per
      // exercise: added sets and substitutions share the a-* / e*-* namespace.
      if (allSetIds.has(checked.set.i)) return null;
      allSetIds.add(checked.set.i);
      sets.push(checked.set);
    }
    totalSets += sets.length;
    if (totalSets > maxTotalSets) return null;
    if (maxChunkSets != null && totalSets > maxChunkSets) return null;
    ex.push({ k: name, n: display, s: sets });
  }
  if (requireAny && totalSets < 1) return null;
  return ex;
}

/** @param {any} raw */
export function validateProgressMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'progress') return { ok: false, reason: 'not-progress' };
  const wid = cleanId(raw.wid);
  const pid = cleanId(raw.pid);
  if (!wid || !pid) return { ok: false, reason: 'invalid-ids' };
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isFiniteNumber(raw.ts) || raw.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  const unit = cleanUnit(raw.unit);
  if (!unit) return { ok: false, reason: 'invalid-unit' };
  const title = cleanText(raw.title, 60);
  if (!title) return { ok: false, reason: 'invalid-title' };
  if (!isFiniteNumber(raw.startedAt) || raw.startedAt <= 0) return { ok: false, reason: 'invalid-start' };
  if (!PROGRESS_PHASES.includes(raw.phase)) return { ok: false, reason: 'invalid-phase' };
  const ex = validateResultExercises(raw.ex ?? [], { requireAny: false });
  if (!ex) return { ok: false, reason: 'invalid-results' };
  const progress = {
    v: GARMIN_PROTOCOL_VERSION, t: 'progress', wid, pid, rev: raw.rev, ts: raw.ts, unit, title,
    startedAt: raw.startedAt, phase: raw.phase, ex,
  };
  if (isObject(raw.cur)) {
    const cur = {};
    if (isInteger(raw.cur.ex) && raw.cur.ex >= 1 && raw.cur.ex <= GARMIN_MAX_RESULT_EXERCISES) cur.ex = raw.cur.ex;
    if (isInteger(raw.cur.set) && raw.cur.set >= 1 && raw.cur.set <= GARMIN_MAX_SETS_PER_EXERCISE) cur.set = raw.cur.set;
    if (isFiniteNumber(raw.cur.rest) && raw.cur.rest >= 0 && raw.cur.rest <= 600) cur.rest = Math.round(raw.cur.rest);
    if (isFiniteNumber(raw.cur.total) && raw.cur.total >= 0 && raw.cur.total <= 600) cur.total = Math.round(raw.cur.total);
    if (isInteger(raw.cur.rrev) && raw.cur.rrev >= 0) cur.rrev = raw.cur.rrev;
    if (typeof raw.cur.n === 'string') {
      const exerciseName = cleanText(raw.cur.n, 60);
      if (exerciseName) cur.n = exerciseName;
    }
    if (Object.keys(cur).length) progress.cur = cur;
  }
  if (isInteger(raw.hr) && raw.hr >= 20 && raw.hr <= 250) progress.hr = raw.hr;
  if (isObject(raw.act)) {
    const act = {};
    for (const key of ['rec', 'on', 'saved']) {
      if (typeof raw.act[key] === 'boolean') act[key] = raw.act[key];
    }
    if (Object.keys(act).length) progress.act = act;
  }
  return { ok: true, progress };
}

/** Shared metadata validation for done and doneChunk. */
function validateDoneMetaFields(raw) {
  const unit = cleanUnit(raw.unit);
  if (!unit) return { ok: false, reason: 'invalid-unit' };
  const title = cleanText(raw.title, 60);
  if (!title) return { ok: false, reason: 'invalid-title' };
  if (!isFiniteNumber(raw.startedAt) || raw.startedAt <= 0) return { ok: false, reason: 'invalid-start' };
  if (!isFiniteNumber(raw.endedAt) || raw.endedAt <= 0 || raw.endedAt < raw.startedAt) {
    return { ok: false, reason: 'invalid-end' };
  }
  const kind = raw.kind == null ? 'unplanned' : raw.kind;
  if (!PLAN_KINDS.includes(kind)) return { ok: false, reason: 'invalid-kind' };
  const meta = { unit, title, kind, startedAt: raw.startedAt, endedAt: raw.endedAt };
  if (raw.skipped != null) {
    if (!isInteger(raw.skipped) || raw.skipped < 0 || raw.skipped > GARMIN_MAX_RESULT_SETS) {
      return { ok: false, reason: 'invalid-skipped-count' };
    }
    if (raw.skipped) meta.skipped = raw.skipped;
  }
  if (raw.hr != null) {
    if (!isObject(raw.hr)) return { ok: false, reason: 'invalid-hr' };
    const avg = raw.hr.avg;
    const max = raw.hr.max;
    if (!isFiniteNumber(avg) || avg < 20 || avg > 250 || !isFiniteNumber(max) || max < 20 || max > 250 || avg > max) {
      return { ok: false, reason: 'invalid-hr' };
    }
    meta.hr = { avg: Math.round(avg), max: Math.round(max) };
  }
  if (raw.act != null) {
    if (!isObject(raw.act)) return { ok: false, reason: 'invalid-activity' };
    const act = {};
    if (typeof raw.act.rec === 'boolean') act.rec = raw.act.rec;
    if (typeof raw.act.saved === 'boolean') act.saved = raw.act.saved;
    meta.act = act;
  }
  if (raw.ph != null) {
    const ph = cleanId(raw.ph);
    if (!ph || ph.length > 32) return { ok: false, reason: 'invalid-plan-hash' };
    meta.ph = ph;
  }
  if (raw.pv != null) {
    if (!isInteger(raw.pv) || raw.pv < 1) return { ok: false, reason: 'invalid-plan-revision' };
    meta.pv = raw.pv;
  }
  return { ok: true, meta };
}

/**
 * Validate a final completed workout from the watch.
 * @param {any} raw
 */
export function validateDoneMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'done') return { ok: false, reason: 'not-done' };
  const wid = cleanId(raw.wid);
  const pid = cleanId(raw.pid);
  if (!wid || !pid) return { ok: false, reason: 'invalid-ids' };
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isFiniteNumber(raw.ts) || raw.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  const meta = validateDoneMetaFields(raw);
  if (!meta.ok) return meta;
  const ex = validateResultExercises(raw.ex, { requireAny: true });
  if (!ex) return { ok: false, reason: 'invalid-results' };
  const done = {
    v: GARMIN_PROTOCOL_VERSION, t: 'done', wid, pid, rev: raw.rev, ts: raw.ts,
    ...meta.meta, ex,
  };
  return { ok: true, done };
}

/** Canonical chunk transfer id for a completed workout. */
export function doneChunkId(wid, rev) {
  return `${wid}:${rev}`;
}

const DONE_CID_RE = /^[A-Za-z0-9_:.@-]{1,120}$/;

/**
 * Validate one bounded completed-workout chunk. The watch always sends done
 * payloads as chunks (n>=1) so no legitimately recorded workout exceeds the
 * phone message limit. Each chunk repeats the full metadata; reassembly is
 * all-or-nothing and order independent.
 * @param {any} raw
 */
export function validateDoneChunkMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'doneChunk') return { ok: false, reason: 'not-done-chunk' };
  const wid = cleanId(raw.wid);
  const pid = cleanId(raw.pid);
  if (!wid || !pid) return { ok: false, reason: 'invalid-ids' };
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isFiniteNumber(raw.ts) || raw.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  if (typeof raw.cid !== 'string' || !DONE_CID_RE.test(raw.cid) || raw.cid !== doneChunkId(wid, raw.rev)) {
    return { ok: false, reason: 'invalid-chunk-id' };
  }
  if (!isInteger(raw.i) || raw.i < 0 || raw.i >= GARMIN_MAX_DONE_CHUNKS) return { ok: false, reason: 'invalid-chunk-index' };
  if (!isInteger(raw.n) || raw.n < 1 || raw.n > GARMIN_MAX_DONE_CHUNKS) return { ok: false, reason: 'invalid-chunk-count' };
  if (raw.i >= raw.n) return { ok: false, reason: 'invalid-chunk-index' };
  if (!isObject(raw.meta)) return { ok: false, reason: 'invalid-chunk-meta' };
  const meta = validateDoneMetaFields(raw.meta);
  if (!meta.ok) return meta;
  if (!Array.isArray(raw.ex) || raw.ex.length < 1 || raw.ex.length > GARMIN_MAX_DONE_CHUNK_EXERCISES) {
    return { ok: false, reason: 'invalid-chunk-exercises' };
  }
  const ex = validateResultExercises(raw.ex, {
    requireAny: true,
    maxExercises: GARMIN_MAX_DONE_CHUNK_EXERCISES,
    maxTotalSets: GARMIN_MAX_DONE_CHUNK_SETS,
    maxChunkExercises: GARMIN_MAX_DONE_CHUNK_EXERCISES,
    maxChunkSets: GARMIN_MAX_DONE_CHUNK_SETS,
  });
  if (!ex) return { ok: false, reason: 'invalid-chunk-results' };
  const chunk = {
    v: GARMIN_PROTOCOL_VERSION, t: 'doneChunk', wid, pid, rev: raw.rev, ts: raw.ts,
    cid: raw.cid, i: raw.i, n: raw.n, meta: meta.meta, ex,
  };
  return { ok: true, chunk };
}

/**
 * Reassemble a complete set of bounded done chunks into one validated done
 * payload. Missing, duplicate-index or mismatched chunks fail closed.
 * @param {any[]} rawChunks
 */
export function assembleDoneChunks(rawChunks) {
  if (!Array.isArray(rawChunks) || !rawChunks.length) return { ok: false, reason: 'no-chunks' };
  const checked = rawChunks.map(validateDoneChunkMessage);
  const invalid = checked.find((result) => !result.ok);
  if (invalid) return invalid;
  const chunks = checked.map((result) => result.chunk);
  const first = chunks[0];
  if (chunks.some((chunk) => chunk.wid !== first.wid || chunk.pid !== first.pid
    || chunk.rev !== first.rev || chunk.ts !== first.ts || chunk.cid !== first.cid
    || chunk.n !== first.n)) {
    return { ok: false, reason: 'chunk-mismatch' };
  }
  if (chunks.length !== first.n) return { ok: false, reason: 'incomplete-chunks' };
  if (new Set(chunks.map((chunk) => chunk.i)).size !== first.n) return { ok: false, reason: 'incomplete-chunks' };
  const ordered = [...chunks].sort((a, b) => a.i - b.i);
  const metaJson = JSON.stringify(first.meta);
  if (ordered.some((chunk) => JSON.stringify(chunk.meta) !== metaJson)) {
    return { ok: false, reason: 'chunk-mismatch' };
  }
  const merged = [];
  const byKey = new Map();
  for (const chunk of ordered) {
    for (const exercise of chunk.ex) {
      const existing = byKey.get(exercise.k);
      if (existing) {
        existing.s = [...existing.s, ...exercise.s];
      } else {
        const copy = { ...exercise, s: [...exercise.s] };
        byKey.set(exercise.k, copy);
        merged.push(copy);
      }
    }
  }
  const doneResult = validateDoneMessage({
    v: GARMIN_PROTOCOL_VERSION, t: 'done', wid: first.wid, pid: first.pid, rev: first.rev, ts: first.ts,
    ...first.meta, ex: merged,
  });
  if (!doneResult.ok) return doneResult;
  return { ok: true, done: doneResult.done };
}

/**
 * Split a validated done payload into the same bounded chunk shape the watch
 * emits (max 2 exercise entries and 12 sets per chunk). Used by tests and
 * failure-injection fixtures; the watch has an equivalent splitter.
 * @param {any} rawDone
 */
export function splitDoneForWire(rawDone) {
  const checked = validateDoneMessage(rawDone);
  if (!checked.ok) return checked;
  const done = checked.done;
  const meta = {
    unit: done.unit, title: done.title, kind: done.kind,
    startedAt: done.startedAt, endedAt: done.endedAt,
  };
  for (const key of ['skipped', 'hr', 'act', 'ph', 'pv']) {
    if (done[key] !== undefined) meta[key] = clone(done[key]);
  }
  /** @type {Array<{ex:any[], sets:number}>} */
  const groups = [];
  let current = { ex: [], sets: 0 };
  const flush = () => {
    if (current.ex.length) { groups.push(current); current = { ex: [], sets: 0 }; }
  };
  for (const exercise of done.ex) {
    for (let offset = 0; offset < exercise.s.length; offset += GARMIN_MAX_DONE_CHUNK_SETS) {
      const slice = {
        k: exercise.k,
        n: exercise.n,
        s: exercise.s.slice(offset, offset + GARMIN_MAX_DONE_CHUNK_SETS),
      };
      if (current.ex.length >= GARMIN_MAX_DONE_CHUNK_EXERCISES
        || (current.ex.length > 0 && current.sets + slice.s.length > GARMIN_MAX_DONE_CHUNK_SETS)) {
        flush();
      }
      current.ex.push(slice);
      current.sets += slice.s.length;
    }
  }
  flush();
  if (groups.length < 1 || groups.length > GARMIN_MAX_DONE_CHUNKS) {
    return { ok: false, reason: 'workout-too-large-to-chunk' };
  }
  const cid = doneChunkId(done.wid, done.rev);
  const messages = groups.map((group, index) => ({
    v: GARMIN_PROTOCOL_VERSION, t: 'doneChunk', wid: done.wid, pid: done.pid, rev: done.rev, ts: done.ts,
    cid, i: index, n: groups.length, meta: clone(meta), ex: group.ex,
  }));
  return { ok: true, messages, chunks: messages.length };
}

/** @param {any} raw */
export function validateAckMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (raw.t !== 'ack') return { ok: false, reason: 'not-ack' };
  const wid = cleanId(raw.wid);
  if (!wid) return { ok: false, reason: 'invalid-workout-id' };
  if (!isInteger(raw.rev) || raw.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (raw.ok !== true) return { ok: false, reason: 'not-ok' };
  if (!isFiniteNumber(raw.ts) || raw.ts < 0) return { ok: false, reason: 'invalid-timestamp' };
  return { ok: true, ack: { v: GARMIN_PROTOCOL_VERSION, t: 'ack', wid, rev: raw.rev, ts: raw.ts, ok: true } };
}

/**
 * Validate any incoming message without applying it.
 * @param {any} raw
 */
export function validateIncomingMessage(raw) {
  if (!isObject(raw)) return { ok: false, reason: 'not-object' };
  if (raw.v !== GARMIN_PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  switch (raw.t) {
    case 'hello': return validateHelloMessage(raw);
    case 'progress': return validateProgressMessage(raw);
    case 'done': return validateDoneMessage(raw);
    case 'doneChunk': return validateDoneChunkMessage(raw);
    case 'ack': return validateAckMessage(raw);
    case 'plan': return validatePlanMessage(raw);
    case 'planChunk': return validatePlanChunkMessage(raw);
    case 'ping': return validatePingMessage(raw);
    case 'config': return validateConfigMessage(raw);
    case 'exercises': return validateExercisesMessage(raw);
    case 'cacheStart': return validateCacheStartMessage(raw);
    case 'cacheEnd': return validateCacheEndMessage(raw);
    case 'start': return validateStartMessage(raw);
    case 'timer': return validateTimerMessage(raw);
    default: return { ok: false, reason: 'unsupported-type' };
  }
}

/** Stable fingerprint of a final done payload; every actually-performed field is included. */
export function doneFingerprint(done) {
  const sets = (ex) => ex.s.map((set) => {
    const out = { i: set.i, ld: set.ld };
    for (const key of ['t', 'm', 'w', 'r', 'sec', 'dist', 'b', 'band', 'rir', 'fail', 'tl', 'src']) {
      if (set[key] !== undefined) out[key] = set[key];
    }
    return out;
  });
  return JSON.stringify({
    v: done.v, t: done.t, wid: done.wid, pid: done.pid, rev: done.rev, unit: done.unit,
    title: done.title, kind: done.kind, startedAt: done.startedAt, endedAt: done.endedAt,
    skipped: done.skipped ?? 0, hr: done.hr ?? null, act: done.act ?? null,
    ph: done.ph ?? null, pv: done.pv ?? null,
    ex: done.ex.map((exercise) => ({ k: exercise.k, n: exercise.n, s: sets(exercise) })),
  });
}

/** Fingerprint of existing logged results for duplicate/conflict comparison. */
function existingResultFingerprint(week, day, unit) {
  const lifts = week?.lifts?.[day] || {};
  const order = Array.isArray(week?.liftOrder?.[day]) ? week.liftOrder[day] : Object.keys(lifts);
  const names = [...order.filter((name) => Object.hasOwn(lifts, name)), ...Object.keys(lifts).filter((name) => !order.includes(name))];
  const ex = [];
  for (const name of names) {
    const rows = Array.isArray(lifts[name]) ? lifts[name].filter((row) => row && row.c === true) : [];
    if (!rows.length) continue;
    const sets = rows.map((row) => {
      const loadMode = resolvedLoadMode(row, name);
      const mode = row.mode === 'time' || row.mode === 'distance' ? row.mode : 'reps';
      const out = { i: row.gid || null, ld: loadMode, m: mode === 'reps' ? undefined : mode };
      if (row.type) out.t = row.type;
      if (row.w !== '' && row.w != null && Number.isFinite(Number(row.w))) {
        out.w = Math.round(Number(row.w) * 100) / 100;
      }
      if (mode === 'reps') out.r = parseInt(row.r, 10) || 0;
      if (mode === 'time') out.sec = Number(row.sec) || 0;
      if (mode === 'distance') out.dist = Number(row.dist) || 0;
      if (row.basis) out.b = row.basis;
      if (loadMode === 'assisted' || loadMode === 'banded') out.band = row.band || 'M';
      if (row.rir != null) out.rir = row.rir;
      if (row.failure === true) out.fail = true;
      return out;
    });
    ex.push({ k: name, n: name, s: sets });
  }
  return JSON.stringify(ex.map((entry) => ({
    k: entry.k,
    s: entry.s.map((set) => {
      const out = {};
      for (const key of ['i', 'ld', 't', 'm', 'w', 'r', 'sec', 'dist', 'b', 'band', 'rir', 'fail']) {
        if (set[key] !== undefined) out[key] = set[key];
      }
      return out;
    }),
  })));
}

function expectedFingerprint(done) {
  const normalized = validateDoneMessage(done);
  if (!normalized.ok) return null;
  const canonical = normalized.done;
  return JSON.stringify(canonical.ex.map((exercise) => ({
    k: exercise.k,
    s: exercise.s.map((set) => {
      const out = {};
      const loadMode = set.ld || 'weighted';
      if (set.src) out.i = set.src;
      out.ld = loadMode;
      if (set.t) out.t = set.t;
      if (set.m) out.m = set.m;
      const w = set.w == null ? null : (normalizeProtocolUnit(canonical.unit) === 'lb'
        ? Math.round(set.w * 0.45359237 * 100) / 100
        : Math.round(set.w * 100) / 100);
      if (w != null) out.w = w;
      if (set.r != null) out.r = set.r;
      if (set.sec != null) out.sec = set.sec;
      if (set.dist != null) out.dist = set.dist;
      if (set.b) out.b = set.b;
      if (loadMode === 'assisted' || loadMode === 'banded') out.band = set.band || 'M';
      if (set.rir != null) out.rir = set.rir;
      if (set.fail) out.fail = true;
      return out;
    }),
  })));
}

/**
 * Convert one wire set to the stored OpenHybrid shape. Uses the existing entry
 * validation owner; blank weight is allowed for bodyweight/assisted/banded.
 * @param {any} rawSet
 * @param {string} exerciseName
 * @param {string} unit
 * @param {any} [planSet]
 */
export function wireSetToStored(rawSet, exerciseName, unit, planSet = null) {
  const checked = validateSetRecord(rawSet);
  if (!checked.ok) return { ok: false, reason: checked.reason };
  const set = checked.set;
  const mode = set.m || 'reps';
  const loadMode = set.ld || 'weighted';
  const value = mode === 'reps' ? String(set.r) : mode === 'time' ? String(set.sec) : String(set.dist);
  const entry = validateSetEntry({
    weight: set.w == null ? '' : String(set.w),
    reps: mode === 'reps' ? value : '',
    value,
    mode,
    type: set.t || '',
    loadMode,
  });
  if (!entry.ok) return { ok: false, reason: 'invalid-set' };
  /** @type {any} */
  const stored = { c: true };
  if (mode !== 'reps') stored.mode = mode;
  if (mode === 'reps') stored.r = String(set.r);
  else if (mode === 'time') stored.sec = String(set.sec);
  else stored.dist = String(set.dist);
  if (set.w != null) {
    const canonical = toCanonicalWeight(set.w, openHybridWeightUnit(unit));
    if (canonical == null) return { ok: false, reason: 'invalid-weight' };
    stored.w = String(canonical);
  } else {
    // Bodyweight/assisted sets do not invent a load here. The existing model
    // treats a blank w with loadMode/bw as honest bodyweight work (zero
    // external-load tonnage) rather than silently adding body mass.
    stored.w = '';
  }
  if (set.t) stored.type = set.t;
  if (loadMode !== 'weighted') stored.loadMode = loadMode;
  if (loadMode === 'bodyweight') stored.bw = true;
  if ((loadMode === 'assisted' || loadMode === 'banded') && (set.band || planSet?.band)) {
    stored.band = set.band || planSet.band;
  }
  const basis = set.b || planSet?.b || (supportsLoadBasis(exerciseName) ? defaultBasisForExercise(exerciseName) : null);
  if (basis) stored.basis = basis;
  if (set.rir != null) {
    stored.rir = set.rir;
    stored.rpe = Math.round((10 - set.rir) * 100) / 100;
  }
  if (set.fail) stored.failure = true;
  if (set.src || set.i) stored.gid = set.src || set.i;
  return { ok: true, stored, wire: set };
}

function plannedStoredRow(planSet, exerciseName, unit) {
  const converted = wireSetToStored({ ...planSet, src: planSet.i }, exerciseName, unit, planSet);
  if (!converted.ok) return null;
  const row = { ...converted.stored, c: false };
  delete row.rir;
  delete row.rpe;
  delete row.failure;
  // Keep the target shape/value as a planned blank row, mirroring the logger's
  // scaffold. History only counts completed sets.
  return row;
}

function createOneOffForWatch(state, done, planEntry, now) {
  // Attribute a delayed/offline sync to when the workout actually started on
  // the watch, not when the phone happened to reconnect. The receipt still
  // records the phone's savedAt time.
  const workoutNow = Number.isFinite(done.startedAt) && done.startedAt > 0
    ? new Date(done.startedAt * 1000)
    : new Date(now);
  const session = createOneOffStrengthSession(state, {
    kind: 'empty',
    title: done.title,
    now: workoutNow,
  });
  const week = session.week;
  week.sessionTitle = done.title;
  week.garmin = { wid: done.wid, pid: done.pid };
  const day = session.day;
  const unit = planEntry?.plan?.unit || done.unit;
  /** @type {Record<string, any[]>} */
  const lifts = {};
  /** @type {string[]} */
  const order = [];
  /** @type {Record<string, any>} */
  const meta = {};
  const plan = planEntry?.plan || null;
  if (plan && Array.isArray(plan.ex)) {
    for (const exercise of plan.ex) {
      const rows = [];
      for (const planSet of exercise.s) {
        const row = plannedStoredRow(planSet, exercise.k, unit) || { w: '', r: '', c: false };
        row.gid = planSet.i;
        rows.push(row);
      }
      lifts[exercise.k] = rows;
      order.push(exercise.k);
      if (exercise.g) meta[exercise.k] = { groupId: exercise.g };
    }
  }
  week.lifts = { [day]: lifts };
  week.liftOrder = { [day]: order };
  week.liftMeta = { [day]: meta };
  return { key: session.key, day, sessionId: session.sessionId, week };
}

// The helper above closes over weekKey; wrap it so the exported function has one
// explicit call path for both existing and newly-created sessions.
function applyToExistingWeek(state, weekKey, day, done, planEntry, program, now) {
  const week = state.weeks[weekKey];
  const unit = done.unit;
  const plan = planEntry?.plan || null;
  const planExByKey = new Map();
  if (plan && Array.isArray(plan.ex)) for (const exercise of plan.ex) planExByKey.set(exercise.k, exercise);
  const dayLifts = week.lifts?.[day];
  if (!dayLifts || typeof dayLifts !== 'object') return { ok: false, reason: 'missing-session-lifts' };
  if (!week.liftOrder) week.liftOrder = {};
  if (!Array.isArray(week.liftOrder[day])) week.liftOrder[day] = Object.keys(dayLifts);
  if (!week.liftMeta) week.liftMeta = {};
  if (!week.liftMeta[day]) week.liftMeta[day] = {};

  /** @type {{key:string,sets:any[]}[]} */
  const converted = [];
  for (const exercise of done.ex) {
    const key = exercise.k || exercise.n;
    const planExercise = planExByKey.get(key) || null;
    const planSetById = new Map();
    if (planExercise) for (const s of planExercise.s) planSetById.set(s.i, s);
    const storedSets = [];
    for (const wireSet of exercise.s) {
      const targetPlanSet = planSetById.get(wireSet.i) || planSetById.get(wireSet.src) || null;
      // Validate the incoming shape, then convert to canonical storage.
      const stored = wireSetToStored({ ...wireSet, src: wireSet.i }, key, unit, targetPlanSet);
      if (!stored.ok) return stored;
      storedSets.push({ wire: stored.wire, stored: stored.stored });
    }
    converted.push({ key, sets: storedSets });
  }

  // Preserve unrelated session rows and exercise order; write only the actual
  // completed slots (plus append added sets/exercises).
  for (const exercise of converted) {
    const key = exercise.key;
    if (!Array.isArray(dayLifts[key])) {
      dayLifts[key] = [];
      if (!week.liftOrder[day].includes(key)) week.liftOrder[day].push(key);
    }
    const rows = dayLifts[key];
    const planExercise = planExByKey.get(key) || null;
    const planIndex = plan && Array.isArray(plan.ex) ? plan.ex.findIndex((entry) => entry.k === key) : -1;
    const planSetIndex = new Map();
    if (planExercise) planExercise.s.forEach((s, index) => planSetIndex.set(s.i, index));
    for (const item of exercise.sets) {
      const wireSet = item.wire;
      let target = -1;
      const parsed = /^e(\d+)s(\d+)$/.exec(wireSet.i || '');
      if (parsed) {
        const exMatches = planIndex < 0 ? true : Number(parsed[1]) === planIndex;
        const idx = Number(parsed[2]);
        if (exMatches && Number.isInteger(idx) && idx >= 0 && idx < rows.length) target = idx;
      }
      if (target < 0 && wireSet.src && planSetIndex.has(wireSet.src)) {
        target = planSetIndex.get(wireSet.src);
      }
      if (target < 0) {
        // Added sets keep their own stable ID and must never overwrite a
        // skipped/blank planned slot. Reuse an uncompleted row already holding
        // this gid (e.g. watch materialised one-off), otherwise append.
        const gid = wireSet.src || wireSet.i;
        const sameGid = rows.findIndex((row) => row && row.c !== true && row.gid === gid);
        target = sameGid >= 0 ? sameGid : rows.length;
      }
      if (target < rows.length) {
        const prior = rows[target] && typeof rows[target] === 'object' ? rows[target] : {};
        rows[target] = { ...prior, ...item.stored };
      } else {
        rows.push(item.stored);
      }
    }
    if (planExercise?.g && !week.liftMeta[day][key]?.groupId) {
      week.liftMeta[day][key] = { ...(week.liftMeta[day][key] || {}), groupId: planExercise.g };
    }
  }

  const stats = week.gymStats?.[day] || {};
  const elapsed = Math.max(0, Math.round(done.endedAt - done.startedAt));
  if (!String(stats.time || '').trim() && elapsed > 0) {
    stats.time = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
  }
  if (done.hr && !stats.avgHR) stats.avgHR = String(done.hr.avg);
  if (done.hr && !stats.maxHR) stats.maxHR = String(done.hr.max);
  if (!week.gymStats) week.gymStats = {};
  week.gymStats[day] = stats;

  const programResolved = program || resolveProgramForState(state, week.programId || state.activeProgramId) || null;
  const completion = evaluateSessionCompletion(state, programResolved, weekKey, day);
  if (!completion.anyLogged) return { ok: false, reason: 'no-working-sets' };
  const finish = finishSession(week, day, completion, now);
  if (!finish.ok) return { ok: false, reason: 'finish-failed' };
  const historyId = strengthActivityId(weekKey, day, week.sessionId);
  const row = buildActivityHistory(state, { programLookup: program ? () => program : undefined })
    .find((entry) => entry.id === historyId) || null;
  return {
    ok: true,
    weekKey,
    day,
    sessionId: week.sessionId || null,
    historyId,
    row,
    completion,
    sessionStatus: week.sessionStatus?.[day] ?? null,
    summary: week.sessionSummary?.[day] ?? null,
    created: false,
  };
}

function existingSessionLooksLikePlan(week, day, planEntry, program) {
  const plan = planEntry?.plan;
  if (!plan) return true;
  const lifts = week?.lifts?.[day] || {};
  const existingKeys = Object.keys(lifts);
  const planKeys = plan.ex.map((ex) => ex.k);
  if (existingKeys.some((key) => !planKeys.includes(key))) return false;
  // Any completed set triggers the separate duplicate/conflict path.
  for (const key of existingKeys) {
    if (Array.isArray(lifts[key]) && lifts[key].some((row) => row && row.c === true)) return false;
  }
  // Typed-ahead edits must not be overwritten by the watch. Compare planned
  // values against the cached snapshot in display units.
  for (const exercise of plan.ex) {
    const rows = lifts[exercise.k];
    if (!Array.isArray(rows)) return false;
    if (rows.length !== exercise.s.length) return false;
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i] || {};
      const planSet = exercise.s[i];
      // An untouched scaffold row carries no chosen values; it is safe to fill.
      const blank = row.c !== true
        && !String(row.w ?? '').trim() && !String(row.r ?? '').trim()
        && !String(row.sec ?? '').trim() && !String(row.dist ?? '').trim();
      if (blank) continue;
      const mode = row.mode === 'time' || row.mode === 'distance' ? row.mode : 'reps';
      if (mode !== (planSet.m || 'reps')) return false;
      if (planSet.w != null && String(row.w ?? '').trim()) {
        const storedKg = Number(row.w);
        if (!Number.isFinite(storedKg)) return false;
        const canonical = toCanonicalWeight(planSet.w, openHybridWeightUnit(plan.unit));
        if (canonical == null || Math.abs(storedKg - canonical) > 0.011) return false;
      }
      if (mode === 'reps' && String(row.r ?? '').trim() && String(row.r) !== String(planSet.r ?? '')) return false;
      if (mode === 'time' && String(row.sec ?? '').trim() && Number(row.sec) !== Number(planSet.sec)) return false;
      if (mode === 'distance' && String(row.dist ?? '').trim() && Number(row.dist) !== Number(planSet.dist)) return false;
      if (row.type && (row.type || '') !== (planSet.t || '')) return false;
    }
  }
  return true;
}

/**
 * Apply a completed watch workout through OpenHybrid's existing ownership
 * boundaries. Mutates `state` only on success. The caller owns the durable
 * receipt/ack ledger; this function is safe to call after validating the done
 * message and checking the ledger.
 *
 * @param {any} state
 * @param {any} rawDone
 * @param {{ planEntry?: any, program?: any, now?: number, forceNewSession?: boolean }} [options]
 */
export function applyDoneToOpenHybridState(state, rawDone, options = {}) {
  const checked = validateDoneMessage(rawDone);
  if (!checked.ok) return { ok: false, reason: checked.reason };
  const done = checked.done;
  if (!state || typeof state !== 'object' || !state.weeks || typeof state.weeks !== 'object') {
    return { ok: false, reason: 'invalid-state' };
  }
  const now = options.now ?? Date.now();
  const planEntry = options.planEntry || null;
  const program = options.program || null;

  // Find an existing target: explicit cached plan target, or an earlier
  // materialised one-off stamped with this watchdog workout id.
  let weekKey = null;
  let day = null;
  let existingWeek = null;
  if (!options.forceNewSession) {
    const target = planEntry?.target || null;
    if (target && (target.kind === 'program' || target.kind === 'oneoff') && target.weekKey && target.day) {
      const candidate = state.weeks[String(target.weekKey)];
      if (candidate && candidate.lifts?.[target.day]) {
        if (target.kind !== 'oneoff' || !target.sessionId || candidate.sessionId === target.sessionId) {
          weekKey = String(target.weekKey);
          day = target.day;
          existingWeek = candidate;
        }
      }
    }
    if (!existingWeek) {
      for (const [key, week] of Object.entries(state.weeks)) {
        if (week && typeof week === 'object' && (/** @type {any} */ (week).garmin?.wid === done.wid)) {
          const sessionDay = /** @type {any} */ (week).sessionDay
            || Object.keys(/** @type {any} */ (week).lifts || {})[0]
            || null;
          if (sessionDay && /** @type {any} */ (week).lifts?.[sessionDay]) {
            weekKey = key;
            day = sessionDay;
            existingWeek = week;
            break;
          }
        }
      }
    }
  }

  if (existingWeek && !options.forceNewSession) {
    // Existing completed work: identical replay is a duplicate; anything else
    // is preserved as a conflict for explicit resolution.
    const hasCompleted = Object.values(existingWeek.lifts?.[day] || {}).some((rows) =>
      Array.isArray(rows) && rows.some((row) => row && row.c === true));
    const finished = explicitSessionStatus(existingWeek, day) === SESSION_STATUS.FINISHED;
    // Build expected canonical rows without mutating, then compare.
    if (hasCompleted || finished) {
      const existing = existingResultFingerprint(existingWeek, day, done.unit);
      const expected = done.ex.map((exercise) => ({
        k: exercise.k,
        s: exercise.s.map((wireSet) => {
          const stored = wireSetToStored({ ...wireSet, src: wireSet.i }, exercise.k, done.unit);
          if (!stored.ok) return { invalid: true };
          const s = stored.stored;
          const out = { i: s.gid || wireSet.i, ld: s.loadMode || 'weighted' };
          if (s.type) out.t = s.type;
          if (s.mode) out.m = s.mode;
          if (s.w !== '' && s.w != null) out.w = Math.round(Number(s.w) * 100) / 100;
          if (s.r != null) out.r = Number(s.r);
          if (s.sec != null) out.sec = Number(s.sec);
          if (s.dist != null) out.dist = Number(s.dist);
          if (s.basis) out.b = s.basis;
          if (out.ld === 'assisted' || out.ld === 'banded') out.band = s.band || 'M';
          if (s.rir != null) out.rir = s.rir;
          if (s.failure === true) out.fail = true;
          return out;
        }),
      }));
      const expectedJson = JSON.stringify(expected.map((entry) => ({
        k: entry.k,
        s: entry.s.map((set) => {
          const out = {};
          for (const key of ['i', 'ld', 't', 'm', 'w', 'r', 'sec', 'dist', 'b', 'band', 'rir', 'fail']) {
            if (set[key] !== undefined) out[key] = set[key];
          }
          return out;
        }),
      })));
      if (existing === expectedJson) {
        const historyId = strengthActivityId(weekKey, day, existingWeek.sessionId);
        const row = buildActivityHistory(state, { programLookup: program ? () => program : undefined })
          .find((entry) => entry.id === historyId) || null;
        return {
          ok: true, duplicate: true, alreadyApplied: true, weekKey, day,
          sessionId: existingWeek.sessionId || null, historyId, row,
          sessionStatus: existingWeek.sessionStatus?.[day] ?? null,
          summary: existingWeek.sessionSummary?.[day] ?? null,
        };
      }
      return {
        ok: false, reason: 'conflict',
        conflict: {
          wid: done.wid, pid: done.pid, rev: done.rev, done: clone(done),
          existing: { weekKey, day, historyId: strengthActivityId(weekKey, day, existingWeek.sessionId) },
          reason: 'existing-work-differs',
        },
      };
    }
    const pristine = existingSessionLooksLikePlan(existingWeek, day, planEntry, program);
    if (!pristine) {
      return {
        ok: false, reason: 'conflict',
        conflict: {
          wid: done.wid, pid: done.pid, rev: done.rev, done: clone(done),
          existing: { weekKey, day, historyId: null },
          reason: 'existing-draft-differs',
        },
      };
    }
    const applied = applyToExistingWeek(state, weekKey, day, done, planEntry, program, now);
    if (applied.ok) applied.duplicate = false;
    return applied;
  }

  // New one-off session for a routine/unplanned/rolled-session result.
  const created = createOneOffForWatch(state, done, planEntry, now);
  const applied = applyToExistingWeek(state, created.key, created.day, done, planEntry, program, now);
  if (!applied.ok) {
    // Roll back the transient one-off on failure.
    delete state.weeks[created.key];
    if (state.activeStrengthSessionKey === created.key) delete state.activeStrengthSessionKey;
    return applied;
  }
  applied.created = true;
  applied.sessionId = created.sessionId;
  if (state.activeStrengthSessionKey === created.key) delete state.activeStrengthSessionKey;
  return applied;
}

/**
 * In-memory host-side stale-revision gate for live progress. Final done retries
 * are ledger-checked by the sync service; older progress is ignored.
 */
export class WatchMessageGate {
  constructor() {
    /** @type {Map<string, number>} */
    this.lastProgressRev = new Map();
  }

  /** @param {any} raw */
  acceptProgress(raw) {
    const checked = validateProgressMessage(raw);
    if (!checked.ok) return { accept: false, reason: checked.reason };
    const progress = checked.progress;
    const previous = this.lastProgressRev.get(progress.wid) ?? 0;
    if (progress.rev <= previous) return { accept: false, reason: 'stale-rev' };
    this.lastProgressRev.set(progress.wid, progress.rev);
    return { accept: true, progress };
  }
}

export { clone as cloneProtocolValue };
