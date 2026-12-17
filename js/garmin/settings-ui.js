// @ts-check
// =============================================================================
// GARMIN SETTINGS → WATCHES PAGE (Studio components only)
//
// Replaces the old FIT-only Watches page with live Garmin watch management while
// retaining the FIT import action. Browser builds render the same page with a
// clear unsupported-platform explanation and never pretend to be connected.
// =============================================================================
import { escapeHTML, settingsGroup, settingsRow, toggleControl } from '../settings/components.js';
import { readSetting, settingEnabled, settingsEntry } from '../settings/registry.js';
import { defaultGarminState } from './state.js';
import { getGarminRuntime, garminConnectionPresentation } from './status.js';
import { isGarminBridgeAvailable } from './bridge.js';

function formatWhen(iso) {
  if (!iso || typeof iso !== 'string') return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Never';
  try {
    return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function latestReceipt(gs) {
  const receipts = Object.values(gs?.receipts || {});
  if (!receipts.length) return null;
  return receipts.sort((a, b) => String(b.savedAt || '').localeCompare(String(a.savedAt || '')))[0];
}

function planCounts(entry) {
  const ex = Array.isArray(entry?.plan?.ex) ? entry.plan.ex : [];
  let sets = 0;
  for (const exercise of ex) sets += Array.isArray(exercise.s) ? exercise.s.length : 0;
  return { exercises: ex.length, sets };
}

function toggleRow(key, state, store, meta) {
  const entry = settingsEntry(key);
  if (!entry) return '';
  const enabled = settingEnabled(state, entry);
  const value = readSetting(state, entry) === true;
  const control = toggleControl({
    key, label: entry.label, checked: value, disabled: !enabled.ok, reason: enabled.reason,
  });
  return settingsRow({
    label: entry.label,
    settingKey: key,
    icon: meta.icon,
    tone: meta.tone,
    footnote: entry.footer,
    control,
    disabled: !enabled.ok,
    disabledReason: enabled.ok ? '' : (enabled.reason || 'Not available.'),
  });
}

function statusCard(state, runtime) {
  const presentation = garminConnectionPresentation(state, runtime);
  const enabled = state?.settings?.garminEnabled === true;
  let action = '';
  if (presentation.code === 'choose_device') {
    action = '';
  } else if (presentation.code === 'connected') {
    action = '<button type="button" class="s-action" data-action="garmin-sync-now">Sync now</button>';
  } else if (presentation.code !== 'unsupported' && presentation.code !== 'disabled') {
    action = `<button type="button" class="s-action" data-action="garmin-connect">${presentation.code === 'disconnected' ? 'Connect' : 'Retry'}</button>`;
  }
  return `<div class="s-status garmin-status-card garmin-tone--${escapeHTML(presentation.tone)}" id="garminStatusCard" role="status" data-garmin-state="${escapeHTML(presentation.code)}">
    <span class="garmin-status-dot" aria-hidden="true"></span>
    <span class="garmin-status-copy">
      <strong id="garminStatusLabel">${escapeHTML(presentation.label)}</strong>
      <small id="garminStatusDetail">${escapeHTML(presentation.detail)}</small>
    </span>
    ${action}
  </div>`;
}

function conflictCards(state) {
  const conflicts = Array.isArray(state?.garmin?.conflicts) ? state.garmin.conflicts : [];
  if (!conflicts.length) return '';
  return settingsGroup({
    label: 'Sync conflicts — action needed',
    rows: conflicts.map((conflict) => {
      const done = conflict.done || {};
      const exercises = Array.isArray(done.ex) ? done.ex.length : 0;
      const sets = Array.isArray(done.ex)
        ? done.ex.reduce((count, ex) => count + (Array.isArray(ex.s) ? ex.s.length : 0), 0) : 0;
      return settingsRow({
        id: `garminConflict-${conflict.wid}`,
        label: `Watch: ${done.title || 'Workout'}`,
        icon: 'info',
        tone: 'orange',
        summary: `${sets} set${sets === 1 ? '' : 's'} · ${exercises} exercise${exercises === 1 ? '' : 's'}`,
        footnote: 'OpenHybrid already has different work in that session. Both copies are safe. Import the watch workout as a separate History entry; the existing session stays untouched.',
        control: `<button type="button" class="s-action" data-action="garmin-resolve-conflict" data-wid="${escapeHTML(conflict.wid)}">Import as separate</button>`,
      });
    }),
    footnote: 'Nothing is discarded automatically. The watch keeps its pending copy until a resolution succeeds.',
  });
}

function liveWorkoutCard(state, runtime) {
  const active = state?.garmin?.active;
  if (!active) return '';
  const now = Date.now();
  const rest = active.rest && typeof active.rest === 'object'
    ? Math.max(0, Math.round(Number(active.rest.remainingSec || 0) - (now - Number(active.rest.observedAt || now)) / 1000))
    : null;
  const phaseLabel = {
    active: 'Logging', resting: 'Resting', review: 'Review', paused: 'Paused',
  }[active.phase] || String(active.phase || 'Active');
  const ex = active.cur && Number.isInteger(active.cur.ex) ? active.cur.ex : null;
  const set = active.cur && Number.isInteger(active.cur.set) ? active.cur.set : null;
  const exName = typeof active.cur?.n === 'string' && active.cur.n ? active.cur.n : '';
  const position = exName
    ? ` · ${exName}${set != null ? ` · set ${set}` : ''}`
    : (ex != null && set != null ? ` · exercise ${ex}, set ${set}` : '');
  const restLabel = rest != null ? ` · rest ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}` : '';
  const controls = rest != null
    ? `<div class="garmin-live-actions">
        <button type="button" class="s-action" data-action="garmin-rest-shorten">−15s</button>
        <button type="button" class="s-action" data-action="garmin-rest-extend">+15s</button>
        <button type="button" class="s-action" data-action="garmin-rest-skip">Skip rest</button>
      </div>`
    : '';
  return settingsGroup({
    label: 'Workout on watch',
    rows: [
      `<div class="garmin-live-card" id="garminLiveWorkout">
        <div class="garmin-live-card__head">
          <strong>${escapeHTML(active.title || 'Workout')}</strong>
          <span class="garmin-live-phase">${escapeHTML(phaseLabel)}</span>
        </div>
        <small>Updated ${escapeHTML(formatWhen(new Date(active.updatedAt || now).toISOString()))} · ${escapeHTML(String((active.ex || []).reduce((count, group) => count + (Array.isArray(group.s) ? group.s.length : 0), 0)))} sets logged${escapeHTML(position + restLabel)}</small>
        ${controls}
      </div>`,
    ],
    footnote: 'The watch owns the countdown. These controls send an adjustment to the watch — the phone never runs a second independent rest timer.',
  });
}

function cachedPlansGroup(state, runtime) {
  const gs = state?.garmin || defaultGarminState();
  const entries = Object.values(gs.plans || {}).sort((a, b) => {
    if (a.pid === gs.todayPid) return -1;
    if (b.pid === gs.todayPid) return 1;
    return String(a.title).localeCompare(String(b.title));
  });
  const rows = entries.map((entry) => {
    const counts = planCounts(entry);
    const isToday = entry.pid === gs.todayPid;
    const kindLabel = entry.kind === 'program' ? 'Program' : entry.kind === 'routine' ? 'Routine' : 'Workout';
    const lead = isToday ? 'Today' : kindLabel;
    const when = entry.plan?.date ? ` · ${entry.plan.date}` : (!isToday && entry.cachedAt ? ` · cached ${formatWhen(entry.cachedAt)}` : '');
    const canStart = runtime.bridgeAvailable && state?.settings?.garminEnabled === true && runtime.connection === 'connected';
    const control = canStart
      ? `<button type="button" class="s-action" data-action="garmin-start-plan" data-pid="${escapeHTML(entry.pid)}">Start on watch</button>`
      : '';
    return settingsRow({
      label: entry.title,
      icon: isToday ? 'calendar' : 'dumbbell',
      tone: isToday ? 'teal' : 'blue',
      summary: `${lead} · ${counts.exercises} ex · ${counts.sets} sets${when}`,
      control,
    });
  });
  if (!rows.length) {
    rows.push(settingsRow({
      label: 'No plans cached yet',
      icon: 'calendar',
      tone: 'slate',
      footnote: 'Connect and sync to cache today\'s scheduled workout, upcoming sessions and recent routines. You can still start an unplanned workout from the watch using cached recent/favourite exercises.',
    }));
  }
  return settingsGroup({
    label: 'Workouts on watch',
    rows,
    footnote: runtime.connection === 'connected'
      ? `Up to 6 plans are cached on the watch (${entries.length} now). Start on watch sends a start command; the watch can also start any cached plan directly.`
      : 'Connect your watch to send new plans or start one from here. Cached plans stay on the watch while disconnected.',
  });
}

/** @param {any} state @param {any} store */
export function garminWatchPage(state, store) {
  const runtime = getGarminRuntime();
  const bridgeAvailable = runtime.bridgeAvailable || isGarminBridgeAvailable();
  const gs = state?.garmin || defaultGarminState();
  const enabled = state?.settings?.garminEnabled === true;
  const selectedId = gs.deviceId || runtime.selectedDeviceId || '';
  const devices = Array.isArray(runtime.devices) ? runtime.devices : [];
  const selected = devices.find((device) => String(device.id) === String(selectedId))
    || (selectedId ? { id: selectedId, name: 'Saved watch', status: 'UNKNOWN', appInstalled: null } : null);
  const deviceRows = devices.length
    ? devices.map((device) => {
      const isSelected = String(device.id) === String(selectedId);
      const statusLabel = device.status === 'CONNECTED' ? 'Connected'
        : device.status === 'NOT_CONNECTED' ? 'Paired · offline'
          : device.status === 'NOT_PAIRED' ? 'Not paired in Garmin Connect'
            : 'Status unknown';
      const appLabel = device.appInstalled === true ? 'Watch app ready'
        : device.appInstalled === false ? 'Watch app not installed'
          : 'Watch app status unknown';
      return settingsRow({
        id: `garminDevice-${device.id}`,
        label: device.name || 'Garmin watch',
        icon: 'activity',
        tone: isSelected ? 'teal' : 'slate',
        summary: `${isSelected ? 'Selected · ' : ''}${statusLabel} · ${appLabel}`,
        footnote: device.partNumber ? `Part ${device.partNumber}` : '',
        control: isSelected
          ? '<span class="garmin-selected">Using</span>'
          : `<button type="button" class="s-action" data-action="garmin-select-device" data-device-id="${escapeHTML(String(device.id))}">Use</button>`,
      });
    })
    : [settingsRow({
      label: selected ? selected.name || 'Saved watch' : 'No watch discovered yet',
      icon: 'activity',
      tone: 'slate',
      summary: selected ? (enabled && bridgeAvailable ? 'Connect to check status' : 'Saved selection') : (bridgeAvailable ? 'Connect to discover paired watches' : 'Requires OpenHybrid for Android'),
      footnote: selected ? `Selected device ${escapeHTML(String(selected.id))}` : 'Garmin Connect Mobile must be installed and running, with your Forerunner paired there.',
    })];

  const appStatus = (() => {
    if (!bridgeAvailable) return 'Not available in this browser';
    if (!enabled) return 'Turn sync on first';
    if (runtime.appInstalled === true) return 'Watch app ready';
    if (runtime.appInstalled === false) return 'Not installed';
    return runtime.connection === 'connected' ? 'Installed' : 'Check after connecting';
  })();

  const pendingCount = (Array.isArray(gs.outbox) ? gs.outbox.length : 0)
    + (Array.isArray(gs.conflicts) ? gs.conflicts.length : 0);
  const lastSync = formatWhen(gs.lastSyncAt);
  const latest = latestReceipt(gs);
  const latestTitle = latest?.pid ? (gs.plans?.[latest.pid]?.title || 'Watch workout') : null;
  const cachedCount = Object.keys(gs.plans || {}).length;

  const statusRows = [
    statusCard(state, runtime),
    toggleRow('garminEnabled', state, store, { icon: 'activity', tone: 'teal' }),
    settingsRow({
      label: 'Watch',
      icon: 'activity',
      tone: selected ? 'teal' : 'slate',
      summary: selected ? `${selected.name || 'Garmin watch'}${runtime.connection === 'connected' ? ' · Connected' : ''}` : 'None selected',
      footnote: 'Paired in Garmin Connect Mobile. openHybrid uses Garmin\'s official Android companion SDK.',
    }),
    settingsRow({
      label: 'OpenHybrid watch app',
      icon: 'activity',
      tone: runtime.appInstalled === true ? 'green' : runtime.appInstalled === false ? 'orange' : 'slate',
      summary: appStatus,
      footnote: runtime.appInstalled === false
        ? 'Sideload garmin/OpenHybrid.prg to GARMIN/APPS over USB or install an approved Connect IQ build, open OH Strength once on the watch, then retry.'
        : 'OH Strength for Forerunner 255 Music (Connect IQ watch app). Opens from the watch app list.',
      control: bridgeAvailable && enabled && runtime.connection === 'connected' && runtime.appInstalled === true
        ? '<button type="button" class="s-action" data-action="garmin-open-app">Open on watch</button>'
        : '',
    }),
    settingsRow({
      label: 'Last sync',
      icon: 'clock',
      tone: gs.lastSyncAt ? 'green' : 'slate',
      summary: lastSync,
      footnote: gs.lastSyncAt
        ? `A watch workout reached OpenHybrid History${latestTitle ? ` · ${latestTitle}` : ''}.`
        : 'No watch workout has synced yet.',
    }),
    settingsRow({
      label: 'Pending transfers',
      icon: pendingCount ? 'activity' : 'check',
      tone: pendingCount ? 'orange' : 'slate',
      summary: pendingCount ? `${pendingCount} pending` : 'None',
      footnote: pendingCount ? 'Queued messages, pending watch confirmations or conflicts. They survive disconnects and restarts.' : 'Completed watch workouts stay on the watch until confirmed.',
    }),
    settingsRow({
      label: 'Actions',
      icon: 'activity',
      tone: 'blue',
      control: bridgeAvailable && enabled
        ? `<span class="s-inline-actions">
            <button type="button" class="s-action" data-action="garmin-refresh">Refresh</button>
            <button type="button" class="s-action" data-action="garmin-cache-refresh">Resend plans</button>
            ${runtime.connection === 'connected' ? '<button type="button" class="s-action s-action--danger" data-action="garmin-disconnect">Disconnect</button>' : ''}
          </span>`
        : '',
      footnote: `${cachedCount} cached plan${cachedCount === 1 ? '' : 's'} stored for fast reconnect.`,
    }),
  ];

  const behaviourRows = [
    toggleRow('garminActivityRecording', state, store, { icon: 'activity', tone: 'green' }),
    toggleRow('garminRestVibrate', state, store, { icon: 'clock', tone: 'orange' }),
    toggleRow('garminRestWarning', state, store, { icon: 'clock', tone: 'orange' }),
    toggleRow('garminHrDisplay', state, store, { icon: 'heart', tone: 'red' }),
    toggleRow('garminCacheUpcoming', state, store, { icon: 'calendar', tone: 'blue' }),
  ];

  const troubleshooting = settingsGroup({
    label: 'Setup & troubleshooting',
    rows: [
      settingsRow({
        label: '1 · Install Garmin Connect',
        icon: 'download',
        tone: 'blue',
        footnote: 'On the Pixel, install Garmin Connect Mobile, sign in and pair the Forerunner 255. Keep Garmin Connect running while syncing.',
      }),
      settingsRow({
        label: '2 · Install OH Strength on the watch',
        icon: 'activity',
        tone: 'teal',
        footnote: 'Connect the watch by USB and copy OpenHybrid.prg into GARMIN/APPS, or install the approved Connect IQ build. Open OH Strength once so it can receive workouts.',
      }),
      settingsRow({
        label: '3 · Enable and connect',
        icon: 'activity',
        tone: 'green',
        footnote: 'Turn on Garmin watch sync above, tap Connect and grant Garmin Connect prompts on the phone/watch. Keep both devices nearby for the first sync.',
      }),
      settingsRow({
        label: 'If a sync stalls',
        icon: 'info',
        tone: 'orange',
        footnote: 'Open Garmin Connect Mobile, wake the watch and open OH Strength, then tap Refresh or Resend plans. Pending watch workouts are never cleared by disconnecting, restarting or re-pairing.',
      }),
    ],
  });

  return `
    ${settingsGroup({
      label: 'Garmin watch',
      rows: statusRows,
      footnote: bridgeAvailable
        ? 'Live sync uses Garmin Connect Mobile on this Android phone. No cloud account, backend or extra Bluetooth permission is added by openHybrid.'
        : 'This browser build cannot pair with a Garmin watch. Install openHybrid for Android to sync workouts; FIT files still import below.',
    })}
    ${bridgeAvailable ? settingsGroup({ label: 'Paired watches', rows: deviceRows, footnote: 'Only watches paired in Garmin Connect Mobile appear here. Forerunner 255 Music is the verified target; other models are not yet claimed.' }) : ''}
    ${liveWorkoutCard(state, runtime)}
    ${conflictCards(state)}
    ${cachedPlansGroup(state, runtime)}
    ${settingsGroup({
      label: 'Watch behaviour',
      rows: behaviourRows,
      footnote: 'Saved immediately and sent to the watch as configuration. Preferences take effect when the watch receives the update; workout logging works offline with the last confirmed config.',
    })}
    ${settingsGroup({
      label: 'FIT files',
      rows: [settingsRow({
        label: 'Import FIT files',
        icon: 'download',
        tone: 'blue',
        summary: 'Garmin, Wahoo, Coros, Zwift',
        nav: true,
        action: 'import-fit-files',
        footnote: 'Reads a .FIT file from this phone as an archived activity. Separate from live Garmin watch sync.',
      })],
    })}
    ${troubleshooting}
  `;
}
