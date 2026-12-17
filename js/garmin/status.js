// @ts-check
// Volatile runtime status for the native Garmin connection. Never persisted as
// truth: connection state is observed live from the Android bridge. The
// persisted `appState.garmin` slice owns only cache/outbox/receipts/conflicts.

/** @type {any} */
let runtime = {
  bridgeAvailable: false,
  supported: false,
  sdk: 'unavailable',
  garminConnect: 'unknown',
  devices: [],
  selectedDeviceId: null,
  connection: 'unsupported',
  appInstalled: null,
  watchPending: null,
  lastError: null,
  lastEventAt: 0,
  sending: false,
};

export function defaultGarminRuntime() {
  return {
    bridgeAvailable: false,
    supported: false,
    sdk: 'unavailable',
    garminConnect: 'unknown',
    devices: [],
    selectedDeviceId: null,
    connection: 'unsupported',
    appInstalled: null,
    watchPending: null,
    lastError: null,
    lastEventAt: 0,
    sending: false,
  };
}

/** @param {Partial<any>} patch */
export function setGarminRuntime(patch) {
  runtime = { ...runtime, ...patch };
  return runtime;
}

export function getGarminRuntime() {
  return runtime;
}

export function resetGarminRuntime() {
  runtime = defaultGarminRuntime();
  return runtime;
}

/**
 * User-facing connection classification. Keeps the five facts separate:
 * Android host, Garmin Connect Mobile/SDK, watch link, OpenHybrid watch app and
 * pending data.
 * @param {any} state
 * @param {any} [status]
 */
export function garminConnectionPresentation(state, status = runtime) {
  const enabled = state?.settings?.garminEnabled === true;
  const pending = (Array.isArray(state?.garmin?.outbox) ? state.garmin.outbox.length : 0)
    + (Array.isArray(state?.garmin?.conflicts) ? state.garmin.conflicts.length : 0)
    + (state?.garmin?.active ? 1 : 0);
  if (!status?.bridgeAvailable) {
    return {
      code: 'unsupported',
      tone: 'slate',
      label: 'OpenHybrid for Android required',
      detail: 'Watch sync uses the Garmin Connect Mobile app on an Android phone. This browser build keeps working normally; use FIT import here.',
      pending,
    };
  }
  if (!enabled) {
    return {
      code: 'disabled',
      tone: 'slate',
      label: 'Garmin watch sync is off',
      detail: 'Turn it on to discover your watch and send OpenHybrid workouts. Nothing is sent until you enable it.',
      pending,
    };
  }
  if (status.sdk === 'error' || status.connection === 'error') {
    return {
      code: 'error',
      tone: 'red',
      label: 'Garmin connection error',
      detail: status.lastError || 'Garmin Connect Mobile could not be reached. Open Garmin Connect, then retry.',
      pending,
    };
  }
  if (status.garminConnect === 'not_installed') {
    return {
      code: 'gcm_missing',
      tone: 'orange',
      label: 'Garmin Connect Mobile not installed',
      detail: 'Install and open Garmin Connect, pair your Forerunner 255 there, then return to connect.',
      pending,
    };
  }
  if (status.garminConnect === 'upgrade_needed') {
    return {
      code: 'gcm_upgrade',
      tone: 'orange',
      label: 'Garmin Connect Mobile needs an update',
      detail: 'Update Garmin Connect from the Play Store, open it once, then retry.',
      pending,
    };
  }
  if (status.garminConnect === 'service_error') {
    return {
      code: 'gcm_error',
      tone: 'red',
      label: 'Garmin Connect service unavailable',
      detail: 'Open Garmin Connect Mobile and make sure it is running, then retry.',
      pending,
    };
  }
  if (status.sdk === 'initializing') {
    return { code: 'connecting', tone: 'blue', label: 'Connecting to Garmin Connect…', detail: 'Checking paired watches and the OpenHybrid watch app.', pending };
  }
  if (status.connection === 'gcm_waiting' || status.sdk === 'not_initialized' || status.sdk === 'disconnected') {
    return { code: 'disconnected', tone: 'orange', label: 'Not connected', detail: 'Connect to find your paired watch. Garmin Connect Mobile must be installed and running.', pending };
  }
  if (status.devices?.length && !status.selectedDeviceId) {
    return { code: 'choose_device', tone: 'blue', label: 'Choose your Garmin watch', detail: 'Select the Forerunner paired in Garmin Connect Mobile.', pending };
  }
  if (status.selectedDeviceId && status.connection === 'watch_not_found') {
    return { code: 'watch_not_found', tone: 'orange', label: 'Watch not found', detail: 'Open Garmin Connect Mobile and make sure your watch is paired and nearby.', pending };
  }
  if (status.selectedDeviceId && status.connection === 'watch_offline') {
    return { code: 'watch_offline', tone: 'orange', label: 'Watch offline', detail: 'Your watch is paired but not connected over Bluetooth. Bring it nearby and wake it; pending data stays on the watch and phone.', pending };
  }
  if (status.connection === 'app_missing') {
    return { code: 'app_missing', tone: 'orange', label: 'OpenHybrid watch app not installed', detail: 'Install OH Strength on the watch (sideload the .prg or Connect IQ build), open it once, then retry.', pending };
  }
  if (status.connection === 'connected') {
    return {
      code: 'connected',
      tone: 'green',
      label: 'Watch connected',
      detail: pending > 0 ? `${pending} item${pending === 1 ? '' : 's'} waiting to sync.` : 'OpenHybrid watch app is ready. Workouts sync automatically when the watch reconnects.',
      pending,
    };
  }
  return {
    code: 'connecting',
    tone: 'blue',
    label: 'Checking watch…',
    detail: 'Looking for Garmin Connect Mobile and your paired watch.',
    pending,
  };
}
