// @ts-check
// OpenHybrid × Garmin Connect IQ protocol v1 (prototype, local only).
// The watch app is prototype/garmin/connectiq; this module is the phone/host
// side used by local tests and the demo harness. It intentionally has no
// production bridge or network code. All goals, units and persistence stay in
// OpenHybrid's existing owners; weights cross the boundary in the declared
// display unit and convert once with js/metrics/weight-unit.js.

import {
  normalizeWeightUnit,
  toCanonicalWeight,
  displayWeightString,
} from '../../../js/metrics/weight-unit.js';
import { validateSetEntry } from '../../../js/workout/set-entry.js';
import { finishSession, explicitSessionStatus, SESSION_STATUS } from '../../../js/workout/session-status.js';
import { evaluateSessionCompletion } from '../../../js/workout/completion-policy.js';
import { buildActivityHistory, strengthActivityId } from '../../../js/activities/model.js';

export const PROTOCOL_VERSION = 1;
export const STALE_PLAN_SECONDS = 6 * 60 * 60;
export const FIXTURE_SESSION_ID = 'str_fixture_fr255_upper_a';

/** @param {unknown} unit */
export function normalizeProtocolUnit(unit) {
  return normalizeWeightUnit(unit) === 'lbs' ? 'lb' : 'kg';
}

/** @param {unknown} unit */
export function openHybridWeightUnit(unit) {
  return normalizeProtocolUnit(unit) === 'lb' ? 'lbs' : 'kg';
}

export const FIXTURE_EXERCISES = Object.freeze([
  Object.freeze({
    name: 'Bench Press',
    restSec: 90,
    sets: Object.freeze([{ reps: 8, weight: 60 }, { reps: 8, weight: 60 }]),
  }),
  Object.freeze({
    name: 'Dumbbell Row',
    restSec: 60,
    sets: Object.freeze([{ reps: 10, weight: 24 }, { reps: 10, weight: 24 }]),
  }),
]);

/** Bundled two-exercise fixture (kg, 2 exercises × 2 sets). */
export function makeFixturePlan(nowSeconds = Math.floor(Date.now() / 1000)) {
  return {
    v: PROTOCOL_VERSION,
    t: 'plan',
    sid: FIXTURE_SESSION_ID,
    rev: 1,
    ts: nowSeconds,
    unit: 'kg',
    title: 'Upper A',
    ex: FIXTURE_EXERCISES.map((exercise) => ({
      n: exercise.name,
      rest: exercise.restSec,
      s: exercise.sets.map((set) => ({ r: set.reps, w: set.weight })),
    })),
  };
}

function isObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isInteger(value) {
  return isFiniteNumber(value) && Number.isInteger(value);
}

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return null;
  const text = value;
  if (!text.length || text.length > maxLength) return null;
  // Reject control characters; printable ASCII is enough for the prototype wire.
  if (/[\u0000-\u001f\u007f]/.test(text)) return null;
  return text;
}

function cleanSid(value) {
  const sid = cleanText(value, 64);
  if (!sid || /\s/.test(sid)) return null;
  return sid;
}

function cleanUnit(value) {
  if (value !== 'kg' && value !== 'lb' && value !== 'lbs') return null;
  return normalizeProtocolUnit(value);
}

function cleanSets(rawSets, maxSets = 20) {
  if (!Array.isArray(rawSets) || rawSets.length < 1 || rawSets.length > maxSets) return null;
  /** @type {{r:number,w:number}[]} */
  const sets = [];
  for (const raw of rawSets) {
    if (!isObject(raw)) return null;
    if (!isInteger(raw.r) || raw.r < 1 || raw.r > 100) return null;
    if (!isFiniteNumber(raw.w) || raw.w < 0 || raw.w > 1500) return null;
    sets.push({ r: raw.r, w: raw.w });
  }
  return sets;
}

/**
 * Validate and normalise a versioned plan message. Weights are display-unit
 * values in `plan.unit`; reject unknown versions/units and malformed payloads.
 * @param {any} msg
 */
export function validatePlanMessage(msg) {
  if (!isObject(msg)) return { ok: false, reason: 'not-object' };
  if (msg.v !== PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (msg.t !== 'plan') return { ok: false, reason: 'not-plan' };
  const sid = cleanSid(msg.sid);
  if (!sid) return { ok: false, reason: 'invalid-session-id' };
  if (!isInteger(msg.rev) || msg.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isFiniteNumber(msg.ts) || msg.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  const unit = cleanUnit(msg.unit);
  if (!unit) return { ok: false, reason: 'invalid-unit' };
  const title = cleanText(msg.title, 60);
  if (!title) return { ok: false, reason: 'invalid-title' };
  if (!Array.isArray(msg.ex) || msg.ex.length < 1 || msg.ex.length > 12) return { ok: false, reason: 'invalid-exercises' };
  const ex = [];
  for (const rawEx of msg.ex) {
    if (!isObject(rawEx)) return { ok: false, reason: 'invalid-exercise' };
    const name = cleanText(rawEx.n, 40);
    if (!name) return { ok: false, reason: 'invalid-exercise-name' };
    if (!isFiniteNumber(rawEx.rest) || rawEx.rest < 0 || rawEx.rest > 600) return { ok: false, reason: 'invalid-rest' };
    const rest = Math.round(rawEx.rest);
    const sets = cleanSets(rawEx.s);
    if (!sets) return { ok: false, reason: 'invalid-sets' };
    ex.push({ n: name, rest, s: sets });
  }
  return {
    ok: true,
    plan: { v: PROTOCOL_VERSION, t: 'plan', sid, rev: msg.rev, ts: msg.ts, unit, title, ex },
  };
}

/** @param {any} msg */
export function validateAckMessage(msg) {
  if (!isObject(msg)) return { ok: false, reason: 'not-object' };
  if (msg.v !== PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (msg.t !== 'ack') return { ok: false, reason: 'not-ack' };
  const sid = cleanSid(msg.sid);
  if (!sid) return { ok: false, reason: 'invalid-session-id' };
  if (!isInteger(msg.rev) || msg.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (msg.ok !== true) return { ok: false, reason: 'not-ok' };
  if (!isFiniteNumber(msg.ts)) return { ok: false, reason: 'invalid-timestamp' };
  return { ok: true, ack: { v: PROTOCOL_VERSION, t: 'ack', sid, rev: msg.rev, ts: msg.ts, ok: true } };
}

function validateExerciseResults(rawEx) {
  if (!Array.isArray(rawEx) || rawEx.length > 12) return null;
  const ex = [];
  let setCount = 0;
  for (const raw of rawEx) {
    if (!isObject(raw)) return null;
    const name = cleanText(raw.n, 40);
    if (!name) return null;
    const sets = cleanSets(raw.s);
    if (!sets) return null;
    setCount += sets.length;
    ex.push({ n: name, s: sets });
  }
  if (setCount < 1) return null;
  return ex;
}

/** @param {any} msg */
export function validateProgressMessage(msg) {
  if (!isObject(msg)) return { ok: false, reason: 'not-object' };
  if (msg.v !== PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (msg.t !== 'progress') return { ok: false, reason: 'not-progress' };
  const sid = cleanSid(msg.sid);
  if (!sid) return { ok: false, reason: 'invalid-session-id' };
  if (!isInteger(msg.rev) || msg.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isFiniteNumber(msg.ts) || msg.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  const unit = cleanUnit(msg.unit);
  if (!unit) return { ok: false, reason: 'invalid-unit' };
  const title = cleanText(msg.title, 60);
  if (!title) return { ok: false, reason: 'invalid-title' };
  const ex = validateExerciseResults(msg.ex);
  if (!ex) return { ok: false, reason: 'invalid-results' };
  let cur = null;
  if (isObject(msg.cur)) {
    if (!isInteger(msg.cur.ex) || msg.cur.ex < 1) return { ok: false, reason: 'invalid-cursor' };
    if (!isInteger(msg.cur.set) || msg.cur.set < 1) return { ok: false, reason: 'invalid-cursor' };
    if (!isFiniteNumber(msg.cur.rest) || msg.cur.rest < 0) return { ok: false, reason: 'invalid-cursor' };
    cur = { ex: msg.cur.ex, set: msg.cur.set, rest: Math.round(msg.cur.rest) };
  }
  return { ok: true, progress: { v: PROTOCOL_VERSION, t: 'progress', sid, rev: msg.rev, ts: msg.ts, unit, title, cur, ex } };
}

/** @param {any} msg */
export function validateDoneMessage(msg) {
  if (!isObject(msg)) return { ok: false, reason: 'not-object' };
  if (msg.v !== PROTOCOL_VERSION) return { ok: false, reason: 'unsupported-version' };
  if (msg.t !== 'done') return { ok: false, reason: 'not-done' };
  const sid = cleanSid(msg.sid);
  if (!sid) return { ok: false, reason: 'invalid-session-id' };
  if (!isInteger(msg.rev) || msg.rev < 1) return { ok: false, reason: 'invalid-revision' };
  if (!isFiniteNumber(msg.ts) || msg.ts <= 0) return { ok: false, reason: 'invalid-timestamp' };
  const unit = cleanUnit(msg.unit);
  if (!unit) return { ok: false, reason: 'invalid-unit' };
  const title = cleanText(msg.title, 60);
  if (!title) return { ok: false, reason: 'invalid-title' };
  if (!isFiniteNumber(msg.startedAt) || msg.startedAt <= 0) return { ok: false, reason: 'invalid-start' };
  if (!isFiniteNumber(msg.endedAt) || msg.endedAt <= 0 || msg.endedAt < msg.startedAt) return { ok: false, reason: 'invalid-end' };
  const ex = validateExerciseResults(msg.ex);
  if (!ex) return { ok: false, reason: 'invalid-results' };
  return {
    ok: true,
    done: {
      v: PROTOCOL_VERSION, t: 'done', sid, rev: msg.rev, ts: msg.ts, unit, title,
      startedAt: msg.startedAt, endedAt: msg.endedAt, ex,
    },
  };
}

/** @param {any} plan @param {number} [nowSeconds] */
export function isStalePlan(plan, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!isObject(plan) || !isFiniteNumber(plan.ts)) return false;
  return nowSeconds - plan.ts > STALE_PLAN_SECONDS;
}

/**
 * Pure mirror of the watch's plan acceptance rules.
 * @param {{plan:any, phase:string}} current
 * @param {any} rawPlan
 */
export function decideIncomingPlan(current, rawPlan) {
  const checked = validatePlanMessage(rawPlan);
  if (!checked.ok) return { accept: false, reason: checked.reason };
  const plan = checked.plan;
  const phase = current?.phase || 'waiting';
  const active = current?.plan;
  if (phase === 'active' || phase === 'resting' || phase === 'review') {
    return { accept: false, reason: 'busy' };
  }
  if (phase === 'finished' && !current?.acked) {
    return { accept: false, reason: 'pending-sync' };
  }
  if (active && active.sid === plan.sid && plan.rev <= active.rev) {
    return { accept: false, reason: 'stale-rev' };
  }
  return { accept: true, plan };
}

/** Stable JSON for duplicate/conflict detection (keys inserted in fixed order). */
export function doneFingerprint(done) {
  return JSON.stringify({
    v: done.v, t: done.t, sid: done.sid, rev: done.rev, unit: done.unit, title: done.title,
    startedAt: done.startedAt, endedAt: done.endedAt,
    ex: done.ex.map((exercise) => ({
      n: exercise.n,
      s: exercise.s.map((set) => ({ r: set.r, w: set.w })),
    })),
  });
}

/**
 * In-memory gate for host-side stale updates. A retried final done with the
 * same revision/fingerprint must still be acknowledged idempotently; older
 * progress/done revisions are ignored.
 */
export class WatchMessageGate {
  constructor() {
    /** @type {Map<string, number>} */
    this.lastRev = new Map();
  }

  /**
   * @param {any} raw
   * @returns {{accept:boolean, reason?:string, message?:any}}
   */
  accept(raw) {
    if (!isObject(raw)) return { accept: false, reason: 'not-object' };
    if (raw.t === 'progress') {
      const checked = validateProgressMessage(raw);
      if (!checked.ok) return { accept: false, reason: checked.reason };
      const prev = this.lastRev.get(checked.progress.sid) ?? 0;
      if (checked.progress.rev <= prev) return { accept: false, reason: 'stale-rev' };
      this.lastRev.set(checked.progress.sid, checked.progress.rev);
      return { accept: true, message: checked.progress };
    }
    if (raw.t === 'done') {
      const checked = validateDoneMessage(raw);
      if (!checked.ok) return { accept: false, reason: checked.reason };
      const prev = this.lastRev.get(checked.done.sid) ?? 0;
      // A retry of the same final rev is idempotent at the ledger layer; do not
      // reject a duplicate final as stale here. A lower rev is genuinely stale.
      if (checked.done.rev < prev) return { accept: false, reason: 'stale-rev' };
      this.lastRev.set(checked.done.sid, checked.done.rev);
      return { accept: true, message: checked.done };
    }
    return { accept: false, reason: 'unsupported-type' };
  }
}

/**
 * Validate and apply a completed watch session to an OpenHybrid state through
 * the existing set validation, session identity, completion/finish and History
 * owners. The programme/plan blueprint is never edited: only the session's
 * actual logged set rows are written.
 *
 * @param {any} state OpenHybrid appState-shaped object (mutated on success)
 * @param {any} rawDone
 * @param {{ program?: any, now?: number }} [options]
 */
export function applyDoneToOpenHybridState(state, rawDone, options = {}) {
  const checked = validateDoneMessage(rawDone);
  if (!checked.ok) return { ok: false, reason: checked.reason };
  const done = checked.done;
  if (!state || typeof state !== 'object' || !state.weeks || typeof state.weeks !== 'object') {
    return { ok: false, reason: 'invalid-state' };
  }
  const weekKey = Object.keys(state.weeks).find((key) => {
    const week = state.weeks[key];
    return week && typeof week === 'object' && week.sessionId === done.sid;
  });
  if (!weekKey) return { ok: false, reason: 'unknown-session' };
  const week = state.weeks[weekKey];
  const day = week.sessionDay || (week.dates && Object.keys(week.dates)[0]) || null;
  if (!day) return { ok: false, reason: 'missing-session-day' };
  if (!week.lifts || !week.lifts[day] || typeof week.lifts[day] !== 'object') {
    return { ok: false, reason: 'missing-session-lifts' };
  }

  // Validate every set with OpenHybrid's one validation owner before mutating.
  /** @type {{name:string, sets:any[]}[]} */
  const converted = [];
  const displayUnit = openHybridWeightUnit(done.unit);
  for (const exercise of done.ex) {
    if (!Object.hasOwn(week.lifts[day], exercise.n)) {
      return { ok: false, reason: `unknown-exercise:${exercise.n}` };
    }
    const sets = [];
    for (const set of exercise.s) {
      const entry = validateSetEntry({
        weight: String(set.w),
        reps: String(set.r),
        mode: 'reps',
        loadMode: 'weighted',
      });
      if (!entry.ok) return { ok: false, reason: `invalid-set:${exercise.n}` };
      const canonical = toCanonicalWeight(set.w, displayUnit);
      if (canonical == null) return { ok: false, reason: `invalid-weight:${exercise.n}` };
      sets.push({
        w: String(canonical),
        r: String(set.r),
        c: true,
        // A planned target, when present, remains on the row; never invent one.
        ...(typeof set.tr === 'string' && set.tr ? { tr: set.tr } : {}),
      });
    }
    converted.push({ name: exercise.n, sets });
  }

  // Idempotent/safe against an already-finished session slot.
  const alreadyFinished = explicitSessionStatus(week, day) === SESSION_STATUS.FINISHED;
  if (alreadyFinished) {
    const currentRows = week.lifts[day];
    const matches = converted.every((exercise) => {
      const rows = (currentRows[exercise.name] || []).filter((row) => row && row.c === true);
      if (rows.length !== exercise.sets.length) return false;
      return rows.every((row, index) => String(row.w) === exercise.sets[index].w
        && String(row.r) === exercise.sets[index].r);
    });
    if (matches) {
      const historyId = strengthActivityId(weekKey, day, week.sessionId);
      const row = buildActivityHistory(state, { programLookup: options.program ? () => options.program : undefined })
        .find((entry) => entry.id === historyId) || null;
      return { ok: true, duplicate: true, weekKey, day, sessionId: done.sid, historyId, row, state };
    }
    return { ok: false, reason: 'session-already-finished-with-different-data' };
  }

  // Write actual completed sets into the session's rows. Blank planned rows are
  // filled in order; extra watch sets are appended; untouched plan blueprints
  // (program.prescriptions / routines) are not modified.
  const prior = week.lifts[day];
  for (const exercise of converted) {
    const existing = Array.isArray(prior[exercise.name]) ? prior[exercise.name] : [];
    const nextRows = existing.map((row) => (row && typeof row === 'object' ? { ...row } : { w: '', r: '', c: false }));
    let writeIndex = 0;
    for (const actual of exercise.sets) {
      let target = -1;
      for (let i = writeIndex; i < nextRows.length; i++) {
        if (!nextRows[i].c) { target = i; break; }
      }
      if (target < 0) {
        nextRows.push(actual);
        target = nextRows.length - 1;
      } else {
        nextRows[target] = { ...nextRows[target], ...actual };
      }
      writeIndex = target + 1;
    }
    prior[exercise.name] = nextRows;
  }

  const completion = evaluateSessionCompletion(state, options.program || null, weekKey, day);
  if (!completion.anyLogged) return { ok: false, reason: 'no-working-sets' };
  const finish = finishSession(week, day, completion, options.now ?? Date.now());
  if (!finish.ok) return { ok: false, reason: 'finish-failed' };

  const historyId = strengthActivityId(weekKey, day, week.sessionId);
  const row = buildActivityHistory(state, { programLookup: options.program ? () => options.program : undefined })
    .find((entry) => entry.id === historyId) || null;
  return {
    ok: true,
    duplicate: false,
    weekKey,
    day,
    sessionId: week.sessionId,
    historyId,
    row,
    completion,
    sessionStatus: week.sessionStatus?.[day] ?? null,
    summary: week.sessionSummary?.[day] ?? null,
    state,
  };
}

/**
 * Local durable receipt + idempotency ledger for the test companion.
 * Keeps completed sessions by sessionId; replaying the same payload returns
 * the same ack and never creates a second History entry.
 */
export class CompletionLedger {
  constructor(entries = []) {
    /** @type {Map<string, any>} */
    this.entries = new Map();
    for (const entry of entries || []) {
      if (entry && entry.sid) this.entries.set(entry.sid, entry);
    }
    this.gate = new WatchMessageGate();
  }

  export() {
    return [...this.entries.values()];
  }

  /**
   * @param {any} rawDone
   * @param {{ state:any, program?:any, now?:number, nowSeconds?:number }} context
   */
  acceptDone(rawDone, context) {
    const checked = validateDoneMessage(rawDone);
    if (!checked.ok) return { ok: false, reason: checked.reason };
    const done = checked.done;
    const fingerprint = doneFingerprint(done);
    const existing = this.entries.get(done.sid);
    if (existing) {
      if (existing.fingerprint !== fingerprint) {
        return { ok: false, reason: 'conflict-with-saved-session', sid: done.sid };
      }
      const ack = {
        v: PROTOCOL_VERSION, t: 'ack', sid: done.sid, rev: done.rev,
        ts: context.nowSeconds ?? Math.floor(Date.now() / 1000), ok: true,
      };
      return { ok: true, duplicate: true, ack, entry: existing, historyId: existing.historyId };
    }
    // Stale progress/final rev check (a new final with rev lower than a seen
    // progress rev is stale). The ledger is the source of truth for retries.
    if (done.rev < (this.gate.lastRev.get(done.sid) ?? 0)) {
      return { ok: false, reason: 'stale-rev' };
    }
    const applied = applyDoneToOpenHybridState(context.state, done, context);
    if (!applied.ok) return applied;
    this.gate.lastRev.set(done.sid, Math.max(this.gate.lastRev.get(done.sid) ?? 0, done.rev));
    const entry = {
      sid: done.sid,
      rev: done.rev,
      fingerprint,
      historyId: applied.historyId,
      weekKey: applied.weekKey,
      day: applied.day,
      savedAt: new Date((context.now ?? Date.now())).toISOString(),
      summary: applied.summary,
    };
    this.entries.set(done.sid, entry);
    const ack = {
      v: PROTOCOL_VERSION, t: 'ack', sid: done.sid, rev: done.rev,
      ts: context.nowSeconds ?? Math.floor(Date.now() / 1000), ok: true,
    };
    return { ok: true, duplicate: false, ack, entry, historyId: applied.historyId, applied };
  }

  /** Observe a progress update with stale-revision protection. */
  acceptProgress(rawProgress) {
    if (isObject(rawProgress)) {
      const sid = rawProgress.sid;
      const rev = rawProgress.rev;
      if (typeof sid === 'string' && isInteger(rev)) {
        const prev = this.gate.lastRev.get(sid) ?? 0;
        if (rev <= prev) return { accept: false, reason: 'stale-rev' };
        this.gate.lastRev.set(sid, rev);
      }
    }
    const checked = validateProgressMessage(rawProgress);
    if (!checked.ok) return { accept: false, reason: checked.reason };
    return { accept: true, progress: checked.progress };
  }
}

export { displayWeightString };
