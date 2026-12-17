// @ts-check
// =============================================================================
// GARMIN ANDROID BRIDGE CLIENT (web side)
//
// The browser PWA has no Garmin object; calls fail softly. In the Android shell
// `window.HybridGarminBridge` exposes fixed methods. Callback ids use the
// conservative shared alphabet validated by native BridgeSafe.kt. Native
// events arrive through a fixed, escaped callback global installed only here.
// =============================================================================

export const GARMIN_CALLBACK_REGISTRY = '__openhybridGarminCB';
export const GARMIN_EVENT_GLOBAL = '__openhybridGarminEvent';
const CALLBACK_RE = /^[A-Za-z0-9_-]{1,64}$/;
let callbackCounter = 0;

/** @param {any} [win] */
export function getGarminBridge(win = typeof window !== 'undefined' ? window : null) {
  const bridge = win && win.HybridGarminBridge;
  if (!bridge || typeof bridge !== 'object') return null;
  for (const method of ['status', 'connect', 'disconnect', 'refresh', 'selectDevice', 'openApp', 'send']) {
    if (typeof bridge[method] !== 'function') return null;
  }
  return bridge;
}

/** @param {any} [win] */
export function isGarminBridgeAvailable(win = typeof window !== 'undefined' ? window : null) {
  return !!getGarminBridge(win);
}

function nextCallbackId(win) {
  const registry = win[GARMIN_CALLBACK_REGISTRY] || (win[GARMIN_CALLBACK_REGISTRY] = {});
  callbackCounter = (callbackCounter + 1) % 1_000_000;
  let id = `g_${Date.now().toString(36)}_${callbackCounter.toString(36)}`;
  while (registry[id] || !CALLBACK_RE.test(id)) {
    callbackCounter = (callbackCounter + 1) % 1_000_000;
    id = `g_${Date.now().toString(36)}_${callbackCounter.toString(36)}`;
  }
  return id;
}

/**
 * Call one fixed native bridge method. Resolves with the parsed JSON payload
 * native returns through BridgeSafe.callbackScript. Never accepts a callback
 * id from caller input.
 * @param {string} method
 * @param {any[]} [args]
 * @param {{ timeoutMs?: number, win?: any }} [options]
 */
export function callGarminBridge(method, args = [], options = {}) {
  const win = options.win || (typeof window !== 'undefined' ? window : null);
  const bridge = getGarminBridge(win);
  if (!bridge || !['status', 'connect', 'disconnect', 'refresh', 'selectDevice', 'openApp', 'send'].includes(method)) {
    return Promise.reject(new Error('Garmin bridge unavailable'));
  }
  return new Promise((resolve, reject) => {
    const registry = win[GARMIN_CALLBACK_REGISTRY] || (win[GARMIN_CALLBACK_REGISTRY] = {});
    const id = nextCallbackId(win);
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      delete registry[id];
      reject(new Error(`Garmin bridge timeout: ${method}`));
    }, options.timeoutMs ?? 8000);
    registry[id] = (payload) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        resolve(parsed);
      } catch {
        reject(new Error('Garmin bridge returned invalid JSON'));
      }
    };
    try {
      bridge[method](...args, id);
    } catch (error) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      delete registry[id];
      reject(error instanceof Error ? error : new Error('Garmin bridge call failed'));
    }
  });
}

/**
 * Install the fixed native event sink. Returns an uninstall function. The
 * event payload is JSON text produced by native BridgeSafe escaping.
 * @param {(event:any) => void} handler
 * @param {any} [win]
 */
export function installGarminEventSink(handler, win = typeof window !== 'undefined' ? window : null) {
  if (!win || typeof handler !== 'function') return () => {};
  const previous = win[GARMIN_EVENT_GLOBAL];
  const sink = (payload) => {
    try {
      const event = typeof payload === 'string' ? JSON.parse(payload) : payload;
      if (event && typeof event === 'object') handler(event);
    } catch {
      /* malformed native event is ignored; the next status/refresh recovers */
    }
  };
  win[GARMIN_EVENT_GLOBAL] = sink;
  return () => {
    if (win[GARMIN_EVENT_GLOBAL] !== sink) return;
    if (previous === undefined) delete win[GARMIN_EVENT_GLOBAL];
    else win[GARMIN_EVENT_GLOBAL] = previous;
  };
}
