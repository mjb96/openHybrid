// @ts-check
// Durable, device-local Garmin sync state in `appState.garmin`.
//
// This is not a second state store: it holds the Garmin transport ledger,
// cached plan snapshots, pending acks/outbox and unresolved conflicts beside
// the single OpenHybrid appState. Workout sets still belong to `weeks` and
// preferences live in `settings` through the settings registry.
//
// Pure and dependency-free so state.js, import validation and merge can use it
// without import cycles.
import {
  GARMIN_MAX_CACHE_PLANS, GARMIN_MAX_CACHED_EXERCISES, GARMIN_MAX_CONFLICTS,
  GARMIN_MAX_OUTBOX, GARMIN_MAX_RECEIPTS, GARMIN_PROTOCOL_VERSION,
  GARMIN_MAX_DONE_CHUNKS, GARMIN_MAX_DONE_TRANSFERS,
} from './constants.js';

const ID_RE = /^[A-Za-z0-9_:.@-]{1,80}$/;
const OUTBOX_KINDS = new Set(['config', 'plan', 'planChunk', 'exercises', 'cacheStart', 'cacheEnd', 'ack', 'start', 'timer', 'ping']);
const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const clone = (value) => {
  if (value == null || typeof value !== 'object') return value;
  return JSON.parse(JSON.stringify(value));
};

/** @returns {any} */
export function defaultGarminState() {
  return {
    v: 1,
    deviceId: null,
    lastSyncAt: null,
    lastCacheAt: null,
    cacheRev: 0,
    cacheHash: null,
    configRev: 0,
    configHash: null,
    timerRev: 0,
    plans: {},
    planHistory: [],
    doneTransfers: {},
    exercises: [],
    todayPid: null,
    active: null,
    receipts: {},
    outbox: [],
    conflicts: [],
    lastError: null,
  };
}

function cleanId(value) {
  return typeof value === 'string' && ID_RE.test(value) ? value : null;
}

function cleanDate(value) {
  return typeof value === 'string' && value.length <= 40 && /^\d{4}-\d{2}-\d{2}T/.test(value) ? value : null;
}

function cleanNumber(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const number = Number(value);
  return Number.isFinite(number) && number >= min && number <= max ? number : null;
}

function normalizePlanEntry(pid, raw) {
  const id = cleanId(pid);
  if (!id || !isRecord(raw)) return null;
  const plan = isRecord(raw.plan) && raw.plan.v === GARMIN_PROTOCOL_VERSION && raw.plan.t === 'plan'
    ? clone(raw.plan) : null;
  if (!plan) return null;
  const target = isRecord(raw.target) ? {
    kind: ['program', 'oneoff', 'routine', 'unplanned', 'fixture'].includes(raw.target.kind) ? raw.target.kind : 'unplanned',
    weekKey: typeof raw.target.weekKey === 'string' || typeof raw.target.weekKey === 'number' ? String(raw.target.weekKey).slice(0, 80) : null,
    day: typeof raw.target.day === 'string' && /^(sun|mon|tue|wed|thu|fri|sat)$/.test(raw.target.day) ? raw.target.day : null,
    activationId: typeof raw.target.activationId === 'string' ? raw.target.activationId.slice(0, 100) : null,
    programId: typeof raw.target.programId === 'string' ? raw.target.programId.slice(0, 100) : null,
    routineId: typeof raw.target.routineId === 'string' ? raw.target.routineId.slice(0, 100) : null,
    sessionId: typeof raw.target.sessionId === 'string' ? raw.target.sessionId.slice(0, 100) : null,
  } : { kind: 'unplanned', weekKey: null, day: null, activationId: null, routineId: null, sessionId: null };
  const ph = cleanId(raw.ph) || cleanId(plan.ph) || null;
  if (ph && !plan.ph) plan.ph = ph;
  return {
    pid: id,
    rev: cleanNumber(raw.rev, 1) ?? 1,
    ts: cleanNumber(raw.ts, 1) ?? Date.now() / 1000,
    title: typeof raw.title === 'string' ? raw.title.slice(0, 60) : String(plan.title || 'Workout'),
    kind: typeof raw.kind === 'string' ? raw.kind.slice(0, 24) : 'unplanned',
    ph,
    target,
    plan,
    cachedAt: cleanDate(raw.cachedAt) || new Date().toISOString(),
  };
}

function normalizeReceipt(raw) {
  if (!isRecord(raw)) return null;
  const wid = cleanId(raw.wid);
  if (!wid || typeof raw.fingerprint !== 'string' || raw.fingerprint.length > 10000) return null;
  return {
    wid,
    pid: cleanId(raw.pid),
    rev: cleanNumber(raw.rev, 1) ?? 1,
    fingerprint: raw.fingerprint,
    historyId: typeof raw.historyId === 'string' ? raw.historyId.slice(0, 160) : null,
    weekKey: typeof raw.weekKey === 'string' ? raw.weekKey.slice(0, 80) : null,
    day: typeof raw.day === 'string' ? raw.day.slice(0, 16) : null,
    savedAt: cleanDate(raw.savedAt) || new Date().toISOString(),
    separate: raw.separate === true,
  };
}

function normalizeConflict(raw) {
  if (!isRecord(raw)) return null;
  const wid = cleanId(raw.wid);
  if (!wid || !isRecord(raw.done)) return null;
  return {
    wid,
    pid: cleanId(raw.pid),
    rev: cleanNumber(raw.rev, 1) ?? 1,
    detectedAt: cleanDate(raw.detectedAt) || new Date().toISOString(),
    done: clone(raw.done),
    existing: isRecord(raw.existing) ? clone(raw.existing) : null,
    reason: typeof raw.reason === 'string' ? raw.reason.slice(0, 80) : 'existing-work-differs',
  };
}

function normalizeOutboxMessage(raw) {
  if (!isRecord(raw)) return null;
  const id = cleanId(raw.id);
  if (!id || !OUTBOX_KINDS.has(raw.kind) || !isRecord(raw.payload)) return null;
  return {
    id,
    kind: raw.kind,
    payload: clone(raw.payload),
    createdAt: cleanNumber(raw.createdAt, 0) ?? Date.now(),
    attempts: Math.max(0, Math.floor(cleanNumber(raw.attempts, 0) ?? 0)),
    nextAttemptAt: cleanNumber(raw.nextAttemptAt, 0) ?? 0,
  };
}

function normalizePlanHistory(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const list = [];
  for (const entry of raw) {
    const normalized = normalizePlanEntry(entry?.pid, entry);
    if (!normalized) continue;
    const key = `${normalized.pid}:${normalized.rev}:${normalized.ph || ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(normalized);
  }
  return list.slice(-12);
}

function normalizeDoneTransfer(raw) {
  if (!isRecord(raw)) return null;
  const wid = cleanId(raw.wid);
  const pid = cleanId(raw.pid);
  const cid = typeof raw.cid === 'string' && /^[A-Za-z0-9_:.@-]{1,120}$/.test(raw.cid) ? raw.cid : null;
  if (!wid || !pid || !cid) return null;
  const rev = cleanNumber(raw.rev, 1);
  const n = cleanNumber(raw.n, 1, GARMIN_MAX_DONE_CHUNKS);
  if (rev == null || n == null || !Number.isInteger(n)) return null;
  if (!isRecord(raw.meta) || !isRecord(raw.chunks)) return null;
  const chunks = {};
  for (const [key, chunk] of Object.entries(raw.chunks)) {
    const index = Number(key);
    if (!Number.isInteger(index) || index < 0 || index >= n || !isRecord(chunk)) continue;
    if (typeof JSON.stringify(chunk) !== 'string' || JSON.stringify(chunk).length > 8000) continue;
    if (chunk.t !== 'doneChunk' || chunk.v !== GARMIN_PROTOCOL_VERSION) continue;
    const cloneChunk = clone(chunk);
    chunks[String(index)] = cloneChunk;
  }
  return {
    wid,
    pid,
    rev,
    ts: cleanNumber(raw.ts, 1) ?? 1,
    cid,
    n,
    meta: clone(raw.meta),
    chunks,
    updatedAt: cleanNumber(raw.updatedAt, 0) ?? 0,
  };
}

/** Normalise/untrusted-copy the Garmin slice, bounding every collection. */
export function normalizeGarminState(raw) {
  const base = defaultGarminState();
  if (!isRecord(raw)) return base;
  const plans = {};
  if (isRecord(raw.plans)) {
    for (const [pid, entry] of Object.entries(raw.plans).slice(0, GARMIN_MAX_CACHE_PLANS)) {
      const normalized = normalizePlanEntry(pid, entry);
      if (normalized) plans[normalized.pid] = normalized;
    }
  }
  const planHistory = normalizePlanHistory(raw.planHistory);
  const doneTransfers = {};
  if (isRecord(raw.doneTransfers)) {
    const transfers = Object.values(raw.doneTransfers)
      .map(normalizeDoneTransfer)
      .filter(Boolean)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, GARMIN_MAX_DONE_TRANSFERS);
    for (const transfer of transfers) doneTransfers[transfer.wid] = transfer;
  }
  const exercises = [];
  if (Array.isArray(raw.exercises)) {
    for (const item of raw.exercises.slice(0, GARMIN_MAX_CACHED_EXERCISES)) {
      if (!isRecord(item) || typeof item.n !== 'string' || !item.n.trim() || item.n.length > 60) continue;
      exercises.push({
        n: item.n.trim(),
        m: item.m === 'time' || item.m === 'distance' ? item.m : 'reps',
        ld: ['weighted', 'bodyweight', 'assisted', 'banded'].includes(item.ld) ? item.ld : 'weighted',
        b: ['each', 'total', 'per-side'].includes(item.b) ? item.b : null,
      });
    }
  }
  const receipts = {};
  if (isRecord(raw.receipts)) {
    for (const entry of Object.values(raw.receipts)) {
      const normalized = normalizeReceipt(entry);
      if (normalized) receipts[normalized.wid] = normalized;
    }
  }
  const receiptList = Object.values(receipts)
    .sort((a, b) => String(a.savedAt).localeCompare(String(b.savedAt)))
    .slice(-GARMIN_MAX_RECEIPTS);
  const boundedReceipts = Object.fromEntries(receiptList.map((entry) => [entry.wid, entry]));

  const outbox = Array.isArray(raw.outbox)
    ? raw.outbox.map(normalizeOutboxMessage).filter(Boolean).slice(-GARMIN_MAX_OUTBOX)
    : [];
  const conflicts = Array.isArray(raw.conflicts)
    ? raw.conflicts.map(normalizeConflict).filter(Boolean).slice(-GARMIN_MAX_CONFLICTS)
    : [];
  const active = isRecord(raw.active) && cleanId(raw.active.wid) ? clone(raw.active) : null;
  if (active) {
    active.wid = cleanId(active.wid);
    active.pid = cleanId(active.pid);
    active.rev = cleanNumber(active.rev, 1) ?? 1;
    active.updatedAt = cleanNumber(active.updatedAt, 0) ?? 0;
  }
  return {
    v: 1,
    deviceId: cleanId(raw.deviceId),
    lastSyncAt: cleanDate(raw.lastSyncAt),
    lastCacheAt: cleanDate(raw.lastCacheAt),
    cacheRev: cleanNumber(raw.cacheRev, 0) ?? 0,
    cacheHash: typeof raw.cacheHash === 'string' ? raw.cacheHash.slice(0, 80) : null,
    configRev: cleanNumber(raw.configRev, 0) ?? 0,
    configHash: typeof raw.configHash === 'string' ? raw.configHash.slice(0, 80) : null,
    timerRev: cleanNumber(raw.timerRev, 0) ?? 0,
    plans,
    planHistory,
    doneTransfers,
    exercises,
    todayPid: cleanId(raw.todayPid),
    active,
    receipts: boundedReceipts,
    outbox,
    conflicts,
    lastError: typeof raw.lastError === 'string' ? raw.lastError.slice(0, 200) : null,
  };
}

/** @param {any} state */
export function ensureGarminState(state) {
  if (!state || typeof state !== 'object') return defaultGarminState();
  if (!isRecord(state.garmin)) {
    state.garmin = defaultGarminState();
    return state.garmin;
  }
  if (state.garmin.v !== 1) {
    state.garmin = normalizeGarminState(state.garmin);
  }
  return state.garmin;
}

/**
 * Sanitizer for full backup import. Device-link state and receipts are kept as
 * data (a replace restore may legitimately recover unresolved transfers), but
 * every shape is bounded and malformed records are dropped.
 * @param {any} raw
 */
export function sanitizeGarminStateForImport(raw) {
  if (!isRecord(raw)) return null;
  return normalizeGarminState(raw);
}
