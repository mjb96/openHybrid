// @ts-check
// =============================================================================
// GARMIN SYNC ENGINE + ANDROID SERVICE
//
// Pure host-side message handling lives at the top (tested in Node); the
// singleton service below connects it to the Android companion bridge. All
// durable state is in `appState.garmin` / `weeks` / `settings`; the native SDK
// is only a transport. A watch-finished workout is never acknowledged until
// OpenHybrid has saved exactly one History record (or a duplicate replay).
// =============================================================================
import { buildGarminCache } from './cache.js';
import {
  GARMIN_PROTOCOL_VERSION, GARMIN_MAX_CONFLICTS, GARMIN_MAX_OUTBOX, GARMIN_MAX_RECEIPTS,
  GARMIN_ACK_RETRY_SECONDS,
} from './constants.js';
import {
  applyDoneToOpenHybridState, cloneProtocolValue, doneFingerprint, estimateWireBytes,
  splitPlanForWire, validateIncomingMessage,
} from './protocol.js';
import { ensureGarminState } from './state.js';
import {
  callGarminBridge, getGarminBridge, installGarminEventSink, isGarminBridgeAvailable,
} from './bridge.js';
import { getGarminRuntime, resetGarminRuntime, setGarminRuntime } from './status.js';
import { GARMIN_MAX_WIRE_BYTES } from './constants.js';

const CACHE_OUTBOX_KINDS = ['cacheStart', 'plan', 'planChunk', 'exercises', 'cacheEnd'];
let outboxCounter = 0;

function nowSeconds(nowMs) {
  return Math.floor(nowMs / 1000);
}

function nextOutboxId(nowMs, existing = []) {
  const ids = new Set(existing.map((message) => message.id));
  outboxCounter = (outboxCounter + 1) % 1_000_000;
  let id = `o_${nowMs.toString(36)}_${outboxCounter.toString(36)}`;
  while (ids.has(id)) {
    outboxCounter = (outboxCounter + 1) % 1_000_000;
    id = `o_${nowMs.toString(36)}_${outboxCounter.toString(36)}`;
  }
  return id;
}

function clone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function pruneOutbox(state) {
  const gs = ensureGarminState(state);
  while (gs.outbox.length > GARMIN_MAX_OUTBOX) {
    // Drop the oldest non-ack first; an ack protects completed work. If every
    // message is an ack, the oldest receipt can be re-acked on replay only if
    // the watch still retries; bound storage regardless.
    const idx = gs.outbox.findIndex((message) => message.kind !== 'ack');
    gs.outbox.splice(idx >= 0 ? idx : 0, 1);
  }
}

function enqueueOutbox(state, kind, payload, options = {}) {
  const gs = ensureGarminState(state);
  const nowMs = options.now ?? Date.now();
  if (options.replaceSame) {
    gs.outbox = gs.outbox.filter((message) => message.kind !== kind);
  }
  if (Array.isArray(options.replaceKinds)) {
    const drop = new Set(options.replaceKinds);
    gs.outbox = gs.outbox.filter((message) => !drop.has(message.kind));
  }
  if (options.dedupe) {
    const match = gs.outbox.some((message) => message.kind === kind
      && JSON.stringify(message.payload) === JSON.stringify(payload));
    if (match) return null;
  }
  const message = {
    id: nextOutboxId(nowMs, gs.outbox),
    kind,
    payload: clone(payload),
    createdAt: nowMs,
    attempts: 0,
    nextAttemptAt: 0,
  };
  gs.outbox.push(message);
  pruneOutbox(state);
  return message;
}

/** Queue an ack once per wid/rev; idempotent. */
export function queueAck(state, { wid, rev, ts }, nowMs = Date.now()) {
  const gs = ensureGarminState(state);
  const payload = {
    v: GARMIN_PROTOCOL_VERSION, t: 'ack', wid, rev,
    ts: ts ?? nowSeconds(nowMs), ok: true,
  };
  if (gs.outbox.some((message) => message.kind === 'ack'
    && message.payload.wid === wid && message.payload.rev === rev)) {
    return null;
  }
  return enqueueOutbox(state, 'ack', payload, { now: nowMs });
}

/**
 * Prepare a cache snapshot and persist its plan snapshots/import mapping in
 * `appState.garmin`. Revisions sent to the watch are monotonic counters so a
 * delayed older cache/config can never replace a newer one on the watch.
 * @param {any} state
 * @param {{ nowMs?: number, cacheUpcoming?: boolean }} [options]
 */
export function prepareGarminCacheState(state, options = {}) {
  const nowMs = options.nowMs ?? Date.now();
  const now = new Date(nowMs);
  const gs = ensureGarminState(state);
  const cache = buildGarminCache(state, { now, cacheUpcoming: options.cacheUpcoming });
  const cacheHash = String(cache.cacheRev);
  if (!gs.cacheRev || gs.cacheHash !== cacheHash) {
    gs.cacheRev = Math.max(1, Number(gs.cacheRev || 0) + 1);
    gs.cacheHash = cacheHash;
  }
  cache.cacheRev = gs.cacheRev;
  const planSnapshots = {};
  for (const entry of cache.plans) {
    entry.rev = gs.cacheRev;
    entry.plan.rev = gs.cacheRev;
    entry.plan.cacheRev = gs.cacheRev;
    planSnapshots[entry.pid] = {
      pid: entry.pid,
      rev: gs.cacheRev,
      ts: Math.floor(nowMs / 1000),
      title: entry.title,
      kind: entry.kind,
      target: clone(entry.target),
      plan: clone(entry.plan),
      cachedAt: now.toISOString(),
    };
  }
  gs.plans = planSnapshots;
  gs.exercises = clone(cache.exercises);
  gs.todayPid = cache.todayPid;
  gs.lastCacheAt = now.toISOString();

  const configHash = String(cache.configRev);
  if (!gs.configRev || gs.configHash !== configHash) {
    gs.configRev = Math.max(1, Number(gs.configRev || 0) + 1);
    gs.configHash = configHash;
  }
  cache.configRev = gs.configRev;
  cache.config.rev = gs.configRev;
  cache.config.ts = Math.floor(nowMs / 1000);
  return cache;
}

/** Queue the config message (small, idempotent; replaces any unsent config). */
export function queueGarminConfig(state, cache, nowMs = Date.now()) {
  return enqueueOutbox(state, 'config', cache.config, { now: nowMs, replaceSame: true });
}

/** Replace any unsent cache transfer with the current complete snapshot. */
export function queueGarminCache(state, cache, nowMs = Date.now()) {
  const prepared = [];
  for (const entry of cache.plans) {
    const split = splitPlanForWire(entry.plan);
    if (split.ok) prepared.push({ entry, messages: split.messages });
  }
  const count = prepared.length;
  enqueueOutbox(state, 'cacheStart', {
    v: GARMIN_PROTOCOL_VERSION, t: 'cacheStart', rev: cache.cacheRev, ts: cache.ts, count,
  }, { now: nowMs, replaceKinds: CACHE_OUTBOX_KINDS });
  for (const { messages } of prepared) {
    for (const message of messages) {
      enqueueOutbox(state, message.t, message, { now: nowMs });
    }
  }
  enqueueOutbox(state, 'exercises', {
    v: GARMIN_PROTOCOL_VERSION, t: 'exercises', rev: cache.cacheRev, ts: cache.ts, items: cache.exercises,
  }, { now: nowMs });
  const cacheEnd = {
    v: GARMIN_PROTOCOL_VERSION, t: 'cacheEnd', rev: cache.cacheRev, ts: cache.ts, count,
  };
  const todayPresent = cache.todayPid && prepared.some(({ entry }) => entry.pid === cache.todayPid);
  if (todayPresent) cacheEnd.today = cache.todayPid;
  enqueueOutbox(state, 'cacheEnd', cacheEnd, { now: nowMs });
}

/**
 * Handle an incoming watch message against appState through the pure protocol
 * owners. Mutates state on accepted messages; the caller persists afterwards.
 * @param {any} state
 * @param {any} raw
 * @param {{ nowMs?: number }} [options]
 */
export function handleWatchMessage(state, raw, options = {}) {
  const nowMs = options.nowMs ?? Date.now();
  const gs = ensureGarminState(state);
  if (estimateWireBytes(raw) > GARMIN_MAX_WIRE_BYTES) {
    return { ok: false, reason: 'payload-too-large' };
  }
  const checked = validateIncomingMessage(raw);
  if (!checked.ok) return { ok: false, reason: checked.reason };

  if (checked.hello) {
    const hello = checked.hello;
    const cache = prepareGarminCacheState(state, { nowMs });
    // Config is small and idempotent: always ensure the watch has the current
    // one. Cache is only resent when the watch's committed revision differs.
    queueGarminConfig(state, cache, nowMs);
    let sentCache = false;
    if (hello.cacheRev !== gs.cacheRev || gs.cacheRev <= 0) {
      queueGarminCache(state, cache, nowMs);
      sentCache = true;
    }
    if (hello.pending && hello.wid) {
      const receipt = gs.receipts[hello.wid];
      if (receipt) queueAck(state, { wid: receipt.wid, rev: receipt.rev, ts: undefined }, nowMs);
      else if (gs.conflicts.some((conflict) => conflict.wid === hello.wid)) {
        gs.lastError = 'Watch workout has an unresolved sync conflict.';
      }
    }
    if ((hello.state === 'idle' || hello.state === 'finished') && gs.active) gs.active = null;
    return { ok: true, kind: 'hello', sentCache, cacheRev: gs.cacheRev, queued: gs.outbox.length };
  }

  if (checked.progress) {
    const progress = checked.progress;
    // A replayed/queued progress frame for an already saved workout must not
    // reopen a live workout or replace the final receipt.
    if (gs.receipts[progress.wid]) {
      return { ok: false, reason: 'stale-completed' };
    }
    if (gs.active && gs.active.wid === progress.wid && progress.rev <= gs.active.rev) {
      return { ok: false, reason: 'stale-rev' };
    }
    const rest = progress.cur && progress.cur.rest != null ? {
      remainingSec: progress.cur.rest,
      totalSec: progress.cur.total ?? progress.cur.rest,
      restRev: progress.cur.rrev ?? 0,
      observedAt: nowMs,
    } : null;
    gs.active = {
      wid: progress.wid,
      pid: progress.pid,
      rev: progress.rev,
      phase: progress.phase,
      title: progress.title,
      startedAt: progress.startedAt,
      updatedAt: nowMs,
      cur: progress.cur ? clone(progress.cur) : null,
      rest,
      ex: clone(progress.ex),
      hr: progress.hr ?? null,
      act: progress.act ? clone(progress.act) : null,
    };
    return { ok: true, kind: 'progress', active: gs.active };
  }

  if (checked.done) {
    const done = checked.done;
    const fingerprint = doneFingerprint(done);
    const existingReceipt = gs.receipts[done.wid];
    if (existingReceipt) {
      if (existingReceipt.fingerprint === fingerprint) {
        queueAck(state, { wid: done.wid, rev: done.rev, ts: done.ts }, nowMs);
        return { ok: true, duplicate: true, kind: 'done', receipt: existingReceipt, ackQueued: true };
      }
      return { ok: false, reason: 'conflict-with-saved-session', wid: done.wid };
    }
    const existingConflict = gs.conflicts.find((conflict) => conflict.wid === done.wid);
    if (existingConflict) return { ok: false, reason: 'conflict-pending', conflict: clone(existingConflict) };

    const planEntry = gs.plans[done.pid] ? clone(gs.plans[done.pid]) : null;
    const applied = applyDoneToOpenHybridState(state, done, { planEntry, now: nowMs });
    if (!applied.ok) {
      if (applied.reason === 'conflict' && applied.conflict) {
        const conflict = {
          wid: done.wid,
          pid: done.pid,
          rev: done.rev,
          detectedAt: new Date(nowMs).toISOString(),
          done: clone(checked.done),
          existing: clone(applied.conflict.existing),
          reason: applied.conflict.reason || 'existing-work-differs',
        };
        gs.conflicts.push(conflict);
        while (gs.conflicts.length > GARMIN_MAX_CONFLICTS) gs.conflicts.shift();
        gs.lastError = 'Watch workout conflicts with existing OpenHybrid work; both copies were preserved.';
        return { ok: false, reason: 'conflict', conflict: clone(conflict) };
      }
      gs.lastError = `Garmin import failed: ${applied.reason}`;
      return applied;
    }
    const receipt = {
      wid: done.wid,
      pid: done.pid,
      rev: done.rev,
      fingerprint,
      historyId: applied.historyId || null,
      weekKey: applied.weekKey || null,
      day: applied.day || null,
      savedAt: new Date(nowMs).toISOString(),
      separate: false,
    };
    gs.receipts[done.wid] = receipt;
    const receiptEntries = Object.values(gs.receipts)
      .sort((a, b) => String(a.savedAt).localeCompare(String(b.savedAt)));
    while (receiptEntries.length > GARMIN_MAX_RECEIPTS) {
      const oldest = receiptEntries.shift();
      if (oldest) delete gs.receipts[oldest.wid];
    }
    if (gs.active && gs.active.wid === done.wid) gs.active = null;
    gs.lastSyncAt = new Date(nowMs).toISOString();
    gs.lastError = null;
    queueAck(state, { wid: done.wid, rev: done.rev, ts: done.ts }, nowMs);
    return { ok: true, duplicate: !!applied.duplicate, kind: 'done', ackQueued: true, receipt, applied };
  }

  return { ok: false, reason: 'unexpected-type' };
}

/**
 * Resolve a conflict without losing either copy: import the watch result as a
 * separate one-off session, leave the existing phone session untouched, then
 * acknowledge the watch. (Discarding either copy remains an explicit export
 * action rather than a silent automatic decision.)
 * @param {any} state
 * @param {string} wid
 * @param {{ mode?: string, nowMs?: number }} [options]
 */
export function resolveWatchConflict(state, wid, options = {}) {
  const nowMs = options.nowMs ?? Date.now();
  const gs = ensureGarminState(state);
  const conflict = gs.conflicts.find((entry) => entry.wid === wid);
  if (!conflict) return { ok: false, reason: 'conflict-not-found' };
  if ((options.mode || 'separate') !== 'separate') return { ok: false, reason: 'unsupported-resolution' };
  const planEntry = gs.plans[conflict.pid] ? clone(gs.plans[conflict.pid]) : null;
  const applied = applyDoneToOpenHybridState(state, conflict.done, {
    planEntry, now: nowMs, forceNewSession: true,
  });
  if (!applied.ok) {
    gs.lastError = `Garmin conflict resolution failed: ${applied.reason}`;
    return applied;
  }
  const fingerprint = doneFingerprint(conflict.done);
  const receipt = {
    wid: conflict.wid,
    pid: conflict.pid,
    rev: conflict.rev,
    fingerprint,
    historyId: applied.historyId || null,
    weekKey: applied.weekKey || null,
    day: applied.day || null,
    savedAt: new Date(nowMs).toISOString(),
    separate: true,
  };
  gs.receipts[receipt.wid] = receipt;
  const receiptEntries = Object.values(gs.receipts)
    .sort((a, b) => String(a.savedAt).localeCompare(String(b.savedAt)));
  while (receiptEntries.length > GARMIN_MAX_RECEIPTS) {
    const oldest = receiptEntries.shift();
    if (oldest) delete gs.receipts[oldest.wid];
  }
  gs.conflicts = gs.conflicts.filter((entry) => entry.wid !== wid);
  if (gs.active && gs.active.wid === wid) gs.active = null;
  gs.lastSyncAt = new Date(nowMs).toISOString();
  gs.lastError = null;
  queueAck(state, { wid: conflict.wid, rev: conflict.rev, ts: undefined }, nowMs);
  return { ok: true, applied, receipt, ackQueued: true };
}

/** First due outbox message, or null. */
export function nextDueOutboxMessage(state, nowMs = Date.now()) {
  const gs = ensureGarminState(state);
  return gs.outbox.find((message) => Number(message.nextAttemptAt || 0) <= nowMs) || null;
}

/** Remove a sent outbox message. */
export function markOutboxSent(state, id) {
  const gs = ensureGarminState(state);
  const before = gs.outbox.length;
  gs.outbox = gs.outbox.filter((message) => message.id !== id);
  return gs.outbox.length !== before;
}

/** Record a failed send with bounded exponential backoff (no unbounded growth). */
export function markOutboxFailed(state, id, options = {}) {
  const nowMs = options.nowMs ?? Date.now();
  const gs = ensureGarminState(state);
  const message = gs.outbox.find((entry) => entry.id === id);
  if (!message) return null;
  message.attempts = Math.max(0, Number(message.attempts || 0)) + 1;
  const base = options.baseSeconds ?? GARMIN_ACK_RETRY_SECONDS;
  const delaySeconds = Math.min(300, Math.ceil(base * (2 ** Math.min(4, message.attempts - 1))));
  message.nextAttemptAt = nowMs + delaySeconds * 1000;
  if (typeof options.error === 'string') gs.lastError = options.error.slice(0, 200);
  return message;
}

/** Queue a phone-initiated start command. */
export function queueStartOnWatch(state, pid, wid, nowMs = Date.now()) {
  const gs = ensureGarminState(state);
  if (!gs.plans[pid]) return { ok: false, reason: 'unknown-plan' };
  const payload = {
    v: GARMIN_PROTOCOL_VERSION, t: 'start', pid, wid,
    rev: 1, ts: nowSeconds(nowMs),
  };
  enqueueOutbox(state, 'start', payload, { now: nowMs, replaceSame: true });
  return { ok: true, message: payload };
}

/** Queue a phone rest-timer adjustment for the active watch workout. */
export function queueTimerAdjustment(state, action, nowMs = Date.now()) {
  const gs = ensureGarminState(state);
  const active = gs.active;
  if (!active || !active.wid) return { ok: false, reason: 'no-active-workout' };
  gs.timerRev = Math.max(0, Number(gs.timerRev || 0)) + 1;
  const payload = {
    v: GARMIN_PROTOCOL_VERSION, t: 'timer', wid: active.wid,
    rev: gs.timerRev, ts: nowSeconds(nowMs), action,
  };
  enqueueOutbox(state, 'timer', payload, { now: nowMs, replaceSame: true });
  return { ok: true, message: payload };
}

function deriveConnection(status) {
  if (!status || typeof status !== 'object') return 'disconnected';
  if (status.connection) return status.connection;
  if (status.sdkState === 'initializing') return 'disconnected';
  if (status.sdkState !== 'ready') return status.sdkState === 'error' ? 'error' : 'disconnected';
  const devices = Array.isArray(status.devices) ? status.devices : [];
  const selected = devices.find((device) => String(device.id) === String(status.selectedDeviceId || ''));
  if (!selected) return devices.length ? 'disconnected' : 'watch_not_found';
  if (selected.status === 'CONNECTED') {
    if (selected.appInstalled === true) return 'connected';
    if (selected.appInstalled === false) return 'app_missing';
    return 'connecting';
  }
  if (selected.status === 'NOT_PAIRED') return 'watch_not_found';
  return 'watch_offline';
}

export class GarminSyncService {
  /**
   * @param {{ getState: () => any, save: (suppressToast?: boolean) => any, notify?: () => void, win?: any }} options
   */
  constructor(options) {
    this.getState = options.getState;
    this.saveState = options.save;
    this.notify = options.notify || (() => {});
    this.win = options.win || (typeof window !== 'undefined' ? window : null);
    this.uninstallSink = null;
    this._sending = false;
    this._retryTimer = null;
    this._initialized = false;
  }

  state() {
    return this.getState();
  }

  emit() {
    try { this.notify(); } catch { /* UI refresh must not break sync */ }
    if (this.win?.document?.dispatchEvent) {
      try { this.win.document.dispatchEvent(new this.win.CustomEvent('garmin:changed')); } catch { /* test shim */ }
    }
  }

  persist() {
    try { return this.saveState(true); } catch { return false; }
  }

  bridge() {
    return getGarminBridge(this.win);
  }

  init() {
    if (this._initialized) return;
    this._initialized = true;
    const available = isGarminBridgeAvailable(this.win);
    setGarminRuntime({ bridgeAvailable: available, supported: available, connection: available ? 'disconnected' : 'unsupported' });
    if (available) {
      this.uninstallSink = installGarminEventSink((event) => this.onNativeEvent(event), this.win);
    }
    const state = this.state();
    if (available && state?.settings?.garminEnabled) {
      void this.connect();
    } else if (available) {
      this.emit();
    }
  }

  onNativeEvent(event) {
    if (!event || typeof event !== 'object') return;
    if (event.type === 'status') {
      this.applyNativeStatus(event.status || {});
      this.emit();
      void this.onConnectionChanged();
    } else if (event.type === 'devices') {
      setGarminRuntime({ devices: Array.isArray(event.devices) ? event.devices : [], lastEventAt: Date.now() });
      this.emit();
    } else if (event.type === 'message') {
      void this.receiveWatchMessage(event.payload);
    } else if (event.type === 'error') {
      setGarminRuntime({ lastError: String(event.message || event.code || 'Garmin bridge error'), lastEventAt: Date.now() });
      this.emit();
    }
  }

  applyNativeStatus(status) {
    if (!status || typeof status !== 'object') return;
    const devices = Array.isArray(status.devices) ? status.devices : getGarminRuntime().devices;
    const selectedDeviceId = status.selectedDeviceId ?? getGarminRuntime().selectedDeviceId;
    const selected = devices.find((device) => String(device.id) === String(selectedDeviceId));
    const merged = {
      ...status,
      devices,
      selectedDeviceId,
      bridgeAvailable: true,
      supported: true,
      sdk: status.sdkState || getGarminRuntime().sdk || 'disconnected',
      garminConnect: status.garminConnect || getGarminRuntime().garminConnect || 'unknown',
      appInstalled: status.appInstalled ?? selected?.appInstalled ?? null,
      lastError: status.lastError ?? null,
      lastEventAt: Date.now(),
      connection: deriveConnection({ ...status, devices, selectedDeviceId }),
    };
    setGarminRuntime(merged);
    if (selected && status.selectedDeviceId) {
      const state = this.state();
      if (state) {
        const gs = ensureGarminState(state);
        if (gs.deviceId !== String(selected.id)) {
          gs.deviceId = String(selected.id);
          this.persist();
        }
      }
    }
  }

  async onConnectionChanged() {
    const runtime = getGarminRuntime();
    const state = this.state();
    if (!state || !state.settings?.garminEnabled) return;
    if (runtime.connection === 'connected') {
      await this.sendConfigAndCache({ forceCache: false });
      this.flushOutbox();
    }
  }

  async connect(deviceId = undefined) {
    if (!this.bridge()) {
      setGarminRuntime({ bridgeAvailable: false, supported: false, connection: 'unsupported' });
      this.emit();
      return { ok: false, reason: 'unsupported' };
    }
    const state = this.state();
    if (!state?.settings?.garminEnabled) return { ok: false, reason: 'disabled' };
    const gs = ensureGarminState(state);
    const wanted = deviceId !== undefined ? deviceId : gs.deviceId;
    setGarminRuntime({ sdk: 'initializing', connection: 'disconnected', lastError: null });
    this.emit();
    try {
      const result = await callGarminBridge('connect', [String(wanted || '')], { win: this.win });
      if (result?.error) {
        setGarminRuntime({ sdk: 'error', connection: 'error', lastError: String(result.error) });
      }
      await this.refreshStatus();
      return result || { ok: true };
    } catch (error) {
      setGarminRuntime({ sdk: 'error', connection: 'error', lastError: error instanceof Error ? error.message : String(error) });
      this.emit();
      return { ok: false, reason: 'bridge-error' };
    }
  }

  async disconnect() {
    try {
      if (this.bridge()) await callGarminBridge('disconnect', [], { win: this.win });
    } catch { /* bridge may already be gone */ }
    if (this._retryTimer) { clearTimeout(this._retryTimer); this._retryTimer = null; }
    setGarminRuntime({ sdk: 'not_initialized', connection: 'disconnected', appInstalled: null });
    this.emit();
    return { ok: true };
  }

  async refreshStatus() {
    if (!this.bridge()) return;
    try {
      const status = await callGarminBridge('status', [], { win: this.win });
      if (status) this.applyNativeStatus(status);
      this.emit();
    } catch (error) {
      setGarminRuntime({ lastError: error instanceof Error ? error.message : String(error) });
      this.emit();
    }
  }

  async refreshDevices() {
    if (!this.bridge()) return { ok: false, reason: 'unsupported' };
    try {
      const result = await callGarminBridge('refresh', [], { win: this.win });
      await this.refreshStatus();
      setGarminRuntime({ devices: Array.isArray(result?.devices) ? result.devices : getGarminRuntime().devices });
      this.emit();
      return result || { ok: true };
    } catch (error) {
      setGarminRuntime({ lastError: error instanceof Error ? error.message : String(error) });
      this.emit();
      return { ok: false, reason: 'bridge-error' };
    }
  }

  async selectDevice(deviceId) {
    const state = this.state();
    if (!state) return { ok: false };
    const gs = ensureGarminState(state);
    gs.deviceId = String(deviceId || '') || null;
    this.persist();
    setGarminRuntime({ selectedDeviceId: gs.deviceId });
    if (this.bridge() && state.settings?.garminEnabled) {
      try { await callGarminBridge('selectDevice', [String(deviceId || '')], { win: this.win }); } catch { /* events/refresh report */ }
      await this.refreshStatus();
    }
    this.emit();
    return { ok: true };
  }

  async openWatchApp() {
    if (!this.bridge()) return { ok: false, reason: 'unsupported' };
    try {
      const result = await callGarminBridge('openApp', [], { win: this.win });
      this.emit();
      return result || { ok: true };
    } catch (error) {
      setGarminRuntime({ lastError: error instanceof Error ? error.message : String(error) });
      this.emit();
      return { ok: false, reason: 'bridge-error' };
    }
  }

  async sendConfigAndCache({ forceCache = false } = {}) {
    const state = this.state();
    if (!state) return null;
    const nowMs = Date.now();
    const cache = prepareGarminCacheState(state, { nowMs });
    queueGarminConfig(state, cache, nowMs);
    if (forceCache) {
      queueGarminCache(state, cache, nowMs);
    } else {
      // A tiny ping asks a running watch app to answer hello with its committed
      // cache revision. The cache is only transferred when the watch needs it.
      enqueueOutbox(state, 'ping', { v: GARMIN_PROTOCOL_VERSION, t: 'ping', ts: Math.floor(nowMs / 1000) }, {
        now: nowMs, replaceSame: true,
      });
    }
    this.persist();
    this.emit();
    return cache;
  }

  async refreshCache({ send = true } = {}) {
    const state = this.state();
    if (!state) return null;
    const nowMs = Date.now();
    const before = String(state.garmin?.cacheHash || '');
    const cache = prepareGarminCacheState(state, { nowMs });
    queueGarminConfig(state, cache, nowMs);
    if (send) queueGarminCache(state, cache, nowMs);
    if (before !== String(state.garmin.cacheHash || '')) state.garmin.lastCacheAt = new Date(nowMs).toISOString();
    this.persist();
    this.emit();
    this.flushOutbox();
    return cache;
  }

  async receiveWatchMessage(raw) {
    const state = this.state();
    if (!state) return { ok: false, reason: 'no-state' };
    const result = handleWatchMessage(state, raw, { nowMs: Date.now() });
    if (result.ok || result.reason === 'conflict') this.persist();
    if (result.kind === 'hello') {
      const runtime = getGarminRuntime();
      const hello = validateIncomingMessage(raw);
      if (hello.ok && hello.hello) {
        setGarminRuntime({
          watchPending: hello.hello.pending ? { wid: hello.hello.wid || null, pid: hello.hello.pid || null, at: Date.now() } : null,
          lastEventAt: Date.now(),
        });
      }
      void runtime;
    }
    this.emit();
    this.flushOutbox();
    return result;
  }

  outboxLoopActive() {
    return !!this._sending;
  }

  flushOutbox() {
    if (this._sending) return;
    const state = this.state();
    const runtime = getGarminRuntime();
    if (!state || !this.bridge() || runtime.connection !== 'connected') return;
    this._sending = true;
    setGarminRuntime({ sending: true });
    const run = async () => {
      try {
        while (true) {
          const nowMs = Date.now();
          const message = nextDueOutboxMessage(state, nowMs);
          if (!message) break;
          if (estimateWireBytes(message.payload) > GARMIN_MAX_WIRE_BYTES) {
            markOutboxFailed(state, message.id, { nowMs, error: 'Message exceeds the watch message limit.' });
            this.persist();
            break;
          }
          let result;
          try {
            result = await callGarminBridge('send', [JSON.stringify(message.payload)], { win: this.win });
          } catch (error) {
            result = { ok: false, error: error instanceof Error ? error.message : String(error) };
          }
          const ok = result?.ok === true || result?.status === 'SUCCESS' || result?.messageStatus === 'SUCCESS';
          if (ok) {
            markOutboxSent(state, message.id);
            this.persist();
          } else {
            const error = result?.error || result?.status || result?.messageStatus || 'Garmin send failed';
            markOutboxFailed(state, message.id, { nowMs: Date.now(), error });
            this.persist();
            break;
          }
        }
      } finally {
        this._sending = false;
        setGarminRuntime({ sending: false });
        this.emit();
      }
      this.scheduleRetry();
    };
    void run();
  }

  scheduleRetry() {
    if (this._retryTimer) { clearTimeout(this._retryTimer); this._retryTimer = null; }
    const state = this.state();
    const runtime = getGarminRuntime();
    if (!state || runtime.connection !== 'connected' || !this.bridge()) return;
    const gs = ensureGarminState(state);
    if (!gs.outbox.length) return;
    const nextAt = Math.min(...gs.outbox.map((message) => Number(message.nextAttemptAt || 0)));
    const delay = Math.max(1000, Math.min(60_000, nextAt - Date.now() || 1000));
    this._retryTimer = setTimeout(() => {
      this._retryTimer = null;
      this.flushOutbox();
    }, delay);
  }

  async syncNow() {
    const state = this.state();
    if (!state) return { ok: false };
    const cache = await this.refreshCache({ send: true });
    if (state.settings?.garminEnabled && this.bridge()) {
      if (getGarminRuntime().connection !== 'connected') await this.connect();
      else await this.refreshStatus();
      this.flushOutbox();
    }
    return { ok: true, cacheRev: cache?.cacheRev || 0 };
  }

  async startOnWatch(pid) {
    const state = this.state();
    if (!state) return { ok: false, reason: 'no-state' };
    const nowMs = Date.now();
    let suffix = outboxCounter.toString(36);
    outboxCounter = (outboxCounter + 1) % 1_000_000;
    const wid = `gw_${nowMs.toString(36)}_${suffix}`.slice(0, 80);
    const result = queueStartOnWatch(state, pid, wid, nowMs);
    if (!result.ok) return result;
    this.persist();
    this.emit();
    this.flushOutbox();
    return { ok: true, wid };
  }

  async sendTimerAction(action) {
    const state = this.state();
    if (!state) return { ok: false };
    const result = queueTimerAdjustment(state, action, Date.now());
    if (!result.ok) return result;
    this.persist();
    this.emit();
    this.flushOutbox();
    return result;
  }

  async resolveConflict(wid) {
    const state = this.state();
    if (!state) return { ok: false };
    const result = resolveWatchConflict(state, wid, { mode: 'separate', nowMs: Date.now() });
    if (result.ok) this.persist();
    this.emit();
    this.flushOutbox();
    return result;
  }

  async onSettingsChanged(keys = []) {
    if (!Array.isArray(keys) || !keys.length) return;
    const state = this.state();
    if (!state) return;
    const garminKeys = keys.filter((key) => key.startsWith('garmin'));
    if (!garminKeys.length && !keys.includes('weightUnit')) return;
    if (garminKeys.includes('garminEnabled')) {
      if (state.settings?.garminEnabled) await this.connect();
      else await this.disconnect();
    }
    if (garminKeys.length || keys.includes('weightUnit')) {
      const cache = prepareGarminCacheState(state, { nowMs: Date.now() });
      queueGarminConfig(state, cache, Date.now());
      if (keys.includes('weightUnit') || garminKeys.includes('garminCacheUpcoming')) {
        queueGarminCache(state, cache, Date.now());
      }
      this.persist();
      this.emit();
      this.flushOutbox();
    }
  }

  async onResume() {
    const state = this.state();
    if (!state?.settings?.garminEnabled || !this.bridge()) return;
    await this.refreshStatus();
    this.flushOutbox();
  }

  dispose() {
    if (this._retryTimer) clearTimeout(this._retryTimer);
    this._retryTimer = null;
    if (this.uninstallSink) this.uninstallSink();
    this.uninstallSink = null;
    this._initialized = false;
  }
}

let _service = null;

export function initGarminSyncService(options) {
  if (_service) _service.dispose();
  _service = new GarminSyncService(options);
  _service.init();
  return _service;
}

export function getGarminSyncService() {
  return _service;
}

export function resetGarminSyncForTests() {
  if (_service) _service.dispose();
  _service = null;
  resetGarminRuntime();
}
