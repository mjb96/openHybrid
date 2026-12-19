// @ts-check
// =============================================================================
// SETTINGS RENDERER (js/settings/render.js)
//
// Composes the registry + store + components into the top-level Settings page
// and every sub-page. Pages do not hand-roll rows: they select registered keys
// and add only the custom controls whose side effects already have an owner in
// settings.js (equipment, data/backup, Health Connect, rest tiers).
// =============================================================================
import { icon } from '../ui/icons.js';
import { formatCount } from '../util.js';
import { APP_VERSION } from '../constants.js';
import { APP_BUILD_ID } from '../build-info.js';
import { moduleEnabled, hybridTrainingEnabled } from '../modules.js';
import { getActiveEquipmentProfile, ensureEquipmentProfiles, EQUIPMENT_KEYS } from '../equipment-profiles.js';
import { latestWeighIn } from '../metrics/bodyweight.js';
import { fromCanonicalWeight } from '../metrics/weight-unit.js';
import { formatPaceValue, normalizePaceUnit } from '../analytics/utils.js';
import { DEFAULT_REST_TIERS } from '../workout/rest-duration.js';
import { normalizeSyncFields } from '../health/health-fields.js';
import { notificationPermissionState, restAlertPermissionState } from '../notifications.js';
import { describeLastBackup } from '../portability/backup-status.js';
import { currentExportAdapter, exportAdapterSummary } from '../portability/export-service.js';
import { automaticBackupSupported } from '../portability/auto-backup.js';
import {
  settingsEntry, settingsForPage, settingsPageForRoute, settingEnabled, settingVisible,
  settingsPageById,
} from './registry.js';
import {
  SETTINGS_CATEGORIES, SETTINGS_CONTROL_ICONS, SETTINGS_CONTROL_TONES, SETTINGS_PAGE_META,
  settingsCategoryForRoute,
} from './categories.js';
import { searchSettings } from './search.js';
import {
  dangerRow, escapeHTML, mountCollapsingTitle, segmentedControl, selectList, settingsGroup,
  settingsPage, settingsRow, stepperControl, textControl, timeControl, toggleControl,
} from './components.js';

const titleCase = (value) => {
  const text = String(value || '');
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
};

/** @param {any} state @param {any} store */
export function workoutSettingsHTML(state, store) {
  const profiles = ensureEquipmentProfiles(state);
  const active = getActiveEquipmentProfile(state);
  const options = profiles.map((profile) => `<option value="${escapeHTML(profile.id)}"${profile.id === active.id ? ' selected' : ''}>${escapeHTML(profile.name)}</option>`).join('');
  return `
    ${settingsGroup({
      label: 'During this workout',
      rows: [
        controlRow('restTimerEnabled', state, store, { icon: 'clock', tone: 'blue' }),
        controlRow('showPlateHints', state, store, { icon: 'scale', tone: 'teal' }),
        controlRow('autoWarmupRamp', state, store, { icon: 'activity', tone: 'orange' }),
        controlRow('keepAwake', state, store, { icon: 'clock', tone: 'green' }),
        controlRow('livePR', state, store, { icon: 'trophy', tone: 'pink' }),
      ],
    })}
    ${settingsGroup({
      label: 'Equipment',
      rows: [
        settingsRow({ label: 'Active gym', icon: 'dumbbell', tone: 'green', control: `<select id="workoutEquipmentProfile" class="s-input s-input--select" aria-label="Active gym">${options}</select>` }),
        settingsRow({ label: 'Rest defaults', icon: 'clock', tone: 'orange', summary: `${Math.round((state?.settings?.restPeriods?.compound || 0) / 60)}:${String((state?.settings?.restPeriods?.compound || 0) % 60).padStart(2, '0')} compound`, nav: true, action: 'open-settings-page', context: 'training.timers' }),
      ],
      footnote: 'Changes save immediately and stay in effect when you close this sheet.',
    })}`;
}

/** @param {any} state @param {any} store */
export function profileSettingsHTML(state, store) {
  const unit = state?.settings?.weightUnit === 'lbs' ? 'lb' : 'kg';
  const latest = latestWeighIn(state?.bodyWeightLog || []);
  return `
    ${settingsGroup({
      label: 'Identity',
      rows: [
        settingsRow({ label: 'Name', icon: 'user', tone: 'blue', control: `<input id="settingsNameInput" class="s-input s-input--wide" type="text" maxlength="30" value="${escapeHTML(state?.settings?.name || '')}" aria-label="Name">` }),
        settingsRow({ label: 'Profile photo', icon: 'user', tone: 'purple', summary: state?.settings?.avatarDataUrl ? 'Photo set' : 'Initials', nav: true, action: 'pick-avatar' }),
      ],
    })}
    ${settingsGroup({
      label: 'Body metrics',
      rows: [
        settingsRow({ label: 'Latest weight', icon: 'scale', tone: 'teal', control: `<span class="s-input-wrap"><input id="settingsBodyWeight" class="s-input" type="number" min="${unit === 'lb' ? 66 : 30}" max="${unit === 'lb' ? 661 : 300}" step="0.1" value="${latest ? fromCanonicalWeight(latest.weight, unit) : (state?.settings?.defaultBodyWeight ? fromCanonicalWeight(state.settings.defaultBodyWeight, unit) : '')}" aria-label="Body weight"><span class="s-input-unit" id="settingsBodyWeightUnit">${unit}</span></span>`, footnote: 'Saves today\'s weigh-in.' }),
        controlRow('heightCm', state, store, { icon: 'scale', tone: 'teal' }),
        controlRow('birthDate', state, store, { icon: 'calendar', tone: 'purple' }),
        controlRow('sex', state, store, { icon: 'user', tone: 'slate' }),
        controlRow('targetWeight', state, store, { icon: 'scale', tone: 'green' }),
        controlRow('rateGoal', state, store, { icon: 'chart', tone: 'green' }),
        settingsRow({ label: 'Weight history', icon: 'chart', tone: 'blue', summary: 'Open the bodyweight log', nav: true, action: 'open-analytics', context: 'bodyweight' }),
        settingsRow({ label: 'Measures', icon: 'scale', tone: 'teal', summary: 'Tape, body fat and photos', nav: true, action: 'open-analytics', context: 'measures' }),
      ],
    })}
    ${settingsGroup({
      label: 'Training goal',
      rows: [
        controlRow('fitnessGoal', state, store, { icon: 'dumbbell', tone: 'blue' }),
        controlRow('fitnessLevel', state, store, { icon: 'chart', tone: 'purple' }),
        controlRow('weightGoal', state, store, { icon: 'scale', tone: 'green' }),
        controlRow('trainingStartDate', state, store, { icon: 'calendar', tone: 'slate' }),
        settingsRow({ label: 'Lift targets', icon: 'trophy', tone: 'orange', summary: `${Object.keys(state?.prGoals || {}).length} set`, footnote: 'Edit individual lift targets in Profile → Stats.' }),
      ],
    })}`;
}

/** The single profile entry on the Athlete category page. */
function profileEntry(state) {
  const name = state?.settings?.name?.trim() || 'Athlete';
  const initials = name === 'Athlete' ? '?' : name.split(/\s+/).map((word) => word[0]?.toUpperCase()).slice(0, 2).join('');
  const goal = state?.settings?.fitnessGoal ? titleCase(String(state.settings.fitnessGoal).replace(/_/g, ' ')) : '';
  const level = state?.settings?.fitnessLevel ? titleCase(String(state.settings.fitnessLevel).replace(/_/g, ' ')) : '';
  const meta = [goal, level].filter(Boolean).join(' · ') || 'Training goal and experience';
  const status = 'All data stays on this phone';
  return `<button type="button" class="settings-profile-card s-profile-card" data-action="open-settings-profile" aria-label="Open Profile for ${escapeHTML(name)}">
    <span class="settings-avatar-large" id="settingsAvatarLarge" aria-hidden="true">${escapeHTML(initials)}</span>
    <span class="settings-profile-card__copy">
      <span class="settings-name-display" id="settingsNameDisplay">${escapeHTML(name)}</span>
      <span class="settings-profile-card__meta">${escapeHTML(meta)}</span>
      <span class="settings-profile-status" id="settingsProfileStatus">${escapeHTML(status)}</span>
    </span>
    <span class="s-row__chevron" aria-hidden="true">›</span>
  </button>`;
}

/** @param {string} pageId @param {any} state @param {any} store */
function pageSummary(pageId, state, store) {
  const values = (...keys) => keys.map((key) => store.summary(key)).filter(Boolean);
  switch (pageId) {
    case 'training.workout': return values('effortTrackingMode', 'restTimerEnabled', 'progressionIncrement').join(' · ') || 'Logging';
    case 'training.timers': return values('restAlertSound', 'restAlertVolume').join(' · ') || 'Rest alerts';
    case 'training.schedule': return values('weekStartDay', 'autoAdvanceWeek').join(' · ') || 'Week and plan';
    case 'training.reminders': return values('notificationsEnabled', 'reminderTime').join(' · ') || 'Off';
    case 'once.units': return values('weightUnit', 'distanceUnit').join(' · ') || 'kg · km';
    case 'once.equipment': return state?.settings?.equipmentProfiles?.find((p) => p.id === state?.settings?.activeEquipmentProfileId)?.name || 'Home';
    case 'once.look': return values('theme', 'palette').join(' · ') || 'Studio';
    case 'once.modules': return `${['running', 'fasting', 'health', 'recovery'].filter((id) => moduleEnabled(state, id)).length} of 4 on`;
    case 'connections.watches': return 'FIT import';
    case 'connections.integrations': return state?.healthConnect?.connected ? 'Health Connect on' : 'Health Connect off';
    case 'connections.coach': return 'Not set up';
    case 'data.backup': return 'Stays on this phone';
    case 'about': return `openHybrid v${APP_VERSION}`;
    default: return '';
  }
}

/** @param {string} pageId @param {any} state @param {any} store */
function navRow(pageId, state, store) {
  const page = settingsPageById(pageId);
  if (!page) return '';
  const meta = SETTINGS_PAGE_META[pageId] || { icon: 'sliders', tone: 'slate' };
  const summary = pageSummary(pageId, state, store);
  return settingsRow({
    label: page.label,
    icon: meta.icon,
    tone: meta.tone,
    summary,
    nav: true,
    action: 'open-settings-page',
    context: pageId,
    ariaLabel: `${page.label}: ${summary}`,
  });
}

/** @param {string} categoryId @param {any} state @param {any} store */
function categorySummary(categoryId, state, store) {
  const summary = (key) => {
    try { return store.summary(key); } catch { return ''; }
  };
  switch (categoryId) {
    case 'athlete': {
      const name = state?.settings?.name?.trim() || 'Athlete';
      return `${name} · ${summary('fitnessGoal') || 'Hybrid'}`;
    }
    case 'training': {
      const gym = summary('activeEquipmentProfileId') || 'Home gym';
      return `${gym} · Workout defaults`;
    }
    case 'personalisation': {
      const parts = [summary('theme'), summary('palette'), summary('weightUnit'), summary('distanceUnit')].filter(Boolean);
      return parts.join(' · ') || 'Appearance and units';
    }
    case 'notifications': {
      const count = ['running', 'fasting', 'health', 'recovery'].filter((id) => moduleEnabled(state, id)).length;
      const health = moduleEnabled(state, 'health')
        ? (state?.healthConnect?.connected ? 'Health Connect on' : 'Health Connect off')
        : 'Health off';
      return `${count} of 4 modules · ${health}`;
    }
    case 'data-storage':
      return 'Stays on this phone';
    case 'app-support':
      return `openHybrid v${APP_VERSION}`;
    default:
      return '';
  }
}

/** @param {string} categoryId @param {any} state @param {any} store */
function categoryRow(categoryId, state, store) {
  const category = SETTINGS_CATEGORIES.find((item) => item.id === categoryId);
  if (!category) return '';
  const summary = categorySummary(category.id, state, store);
  return settingsRow({
    label: category.label,
    icon: category.icon,
    tone: category.tone,
    summary,
    nav: true,
    action: 'open-settings-category',
    context: category.id,
    ariaLabel: `${category.label}: ${summary}`,
  });
}

/** @param {any} state */
function dataSummaryPanel(state) {
  const backup = describeLastBackup(state?.lastBackupAt);
  return `<section class="s-data-panel" aria-labelledby="settingsDataPanelTitle">
    <p class="s-data-panel__label">On this installation</p>
    <h2 class="s-data-panel__title" id="settingsDataPanelTitle">Your data</h2>
    <p class="s-data-panel__detail">${escapeHTML(backup.detail)}</p>
    <button type="button" class="s-data-panel__action" data-action="open-settings-page" data-context="data.backup">Manage data</button>
  </section>`;
}

/** @param {any} state @param {any} store @param {string} query */
export function renderSettingsHome(host, state, store, query = '') {
  const rawQuery = String(query || '');
  const needle = rawQuery.trim();
  const results = needle ? searchSettings(state, needle) : [];
  const body = needle
    ? (results.length
      ? settingsGroup({
        label: 'Results',
        id: 'settingsSearchResults',
        rows: results.map((result) => settingsRow({
          label: result.label,
          icon: result.icon,
          tone: result.tone,
          summary: result.summary,
          nav: true,
          action: 'open-settings-result',
          context: result.context,
          ariaLabel: result.ariaLabel,
        })),
      })
      : '<div class="s-empty" role="status"><strong>No settings match that search.</strong><span>Try backup, rest timer or units.</span></div>')
    : `${settingsGroup({
      label: 'Settings categories',
      id: 'settingsDirectory',
      plain: true,
      rows: SETTINGS_CATEGORIES.map((category) => categoryRow(category.id, state, store)),
    })}
    ${dataSummaryPanel(state)}`;
  host.innerHTML = `<div class="s-home${needle ? ' s-home--searching' : ''}">
    <label class="s-search">
      <span class="s-search__icon" aria-hidden="true">${icon('search', { size: 18 })}</span>
      <input id="settingsSearch" type="search" value="${escapeHTML(rawQuery)}" placeholder="Search settings" aria-label="Search settings" autocomplete="off" spellcheck="false">
    </label>
    ${body}
  </div>`;
  return null;
}

/** @param {string} key @param {any} state @param {any} store @param {{icon?:string,tone?:string}} [meta] */
function controlRow(key, state, store, meta = {}) {
  const entry = settingsEntry(key);
  if (!entry || entry.deprecated || entry.type === 'system' || entry.type === 'object') return '';
  if (!settingVisible(state, entry)) return '';
  const enabled = settingEnabled(state, entry);
  const value = store.get(key);
  const label = entry.label;
  const reason = enabled.ok ? '' : (enabled.reason || 'Not available.');
  const base = { key, label, disabled: !enabled.ok, reason };
  let control = '';
  if (entry.type === 'toggle') {
    control = toggleControl({ ...base, checked: value !== false });
  } else if (entry.type === 'select') {
    const optionLabel = (choice) => {
      if (entry.key === 'palette') return choice === 'midnight' ? 'Studio dark' : titleCase(String(choice).replace(/_/g, ' '));
      if (entry.key === 'effortTrackingMode') return ({ off: 'Off', rir: 'RIR', rpe: 'RPE' }[String(choice)] || titleCase(String(choice)));
      // Keep the four-option strategy selector on one line at 320px while the
      // full "Autoregulated (RIR)" name stays in the Program Editor and summary.
      if (entry.key === 'progressionStrategy') return ({ double: 'Double', linear: 'Linear', 'rep-first': 'Rep-first', autoregulated: 'Auto' }[String(choice)] || titleCase(String(choice)));
      return titleCase(String(choice).replace(/_/g, ' '));
    };
    control = segmentedControl({ key, label, value, disabled: !enabled.ok, options: (entry.choices || []).map((choice) => ({ value: choice, label: optionLabel(choice) })) });
  } else if (entry.type === 'number') {
    if (entry.key === 'restAlertVolume') {
      control = stepperControl({ key, label, value: Math.round(Number(value ?? 0.4) * 100), min: 0, max: 100, step: 5, unit: '%', disabled: !enabled.ok });
    } else if (Array.isArray(entry.choices)) {
      control = segmentedControl({ key, label, value, disabled: !enabled.ok, options: entry.choices.map((choice) => ({ value: choice, label: String(choice) })) });
    } else if (entry.key === 'thresholdPaceSeconds') {
      const unit = normalizePaceUnit(state?.settings?.distanceUnit);
      const text = formatPaceValue(value, unit);
      control = `<span class="s-input-wrap"><input id="settingsThresholdPace" class="s-input s-input--time" type="text" value="${escapeHTML(text)}" placeholder="4:30" aria-label="${escapeHTML(label)} in minutes per ${unit}" ${enabled.ok ? '' : 'disabled'}><span class="s-input__unit" id="settingsThresholdPaceUnit">/${unit}</span></span>`;
    } else {
      const unit = entry.key === 'heightCm'
        ? (state?.settings?.measurementUnit === 'in' ? 'in' : 'cm')
        : /Weight|weight|progression/i.test(label)
          ? (state?.settings?.weightUnit === 'lbs' ? 'lb' : 'kg')
          : entry.key === 'sessionMinutes' ? 'min'
            : entry.key === 'fastingDefault' ? 'h' : '';
      // ST6: a canonical-weight setting is STORED in kilograms; the stepper is
      // a display control, so its value, bounds and step are converted here and
      // the write path converts back.
      if (entry.canonicalWeight === true) {
        const toDisplay = (stored) => Number(fromCanonicalWeight(stored, unit) ?? 0);
        control = stepperControl({
          key,
          label,
          value: Number(toDisplay(value == null || value === '' ? 0 : value).toFixed(1)),
          min: Number(toDisplay(entry.min ?? 0).toFixed(1)),
          max: Number(toDisplay(entry.max ?? 999).toFixed(1)),
          step: unit === 'lb' ? 0.5 : (entry.step ?? 0.1),
          unit,
          disabled: !enabled.ok,
        });
      } else {
        control = stepperControl({ key, label, value: Number(value ?? entry.default ?? 0), min: entry.min ?? 0, max: entry.max ?? 999, step: entry.step ?? 1, unit, disabled: !enabled.ok });
      }
    }
  } else if (entry.type === 'time') {
    const v = value || {};
    const text = `${String(v.hour ?? 0).padStart(2, '0')}:${String(v.minute ?? 0).padStart(2, '0')}`;
    const id = entry.key === 'reminderTime' ? 'settingsReminderTime' : entry.key === 'streakAlertTime' ? 'settingsStreakAlertTime' : '';
    control = timeControl({ key, label, value: text, disabled: !enabled.ok, id });
  } else if (entry.type === 'text') {
    const placeholder = entry.key === 'birthDate' ? 'YYYY-MM-DD' : entry.key === 'trainingStartDate' ? 'YYYY-MM-DD' : '';
    control = textControl({ key, label, value: String(value ?? ''), placeholder, disabled: !enabled.ok });
  }
  return settingsRow({
    label,
    settingKey: key,
    icon: meta.icon || SETTINGS_CONTROL_ICONS[key] || 'sliders',
    tone: meta.tone || SETTINGS_CONTROL_TONES[key] || 'slate',
    footnote: entry.footer,
    control,
    disabled: !enabled.ok,
    disabledReason: reason,
  });
}

/** @param {string} pageId @param {any} state @param {any} store */
function genericGroups(pageId, state, store) {
  const entries = settingsForPage(pageId);
  const groups = [];
  const seen = new Set();
  const add = (label, keys) => {
    const rows = keys.filter((key) => !seen.has(key)).map((key) => {
      seen.add(key);
      return controlRow(key, state, store);
    }).filter(Boolean);
    if (rows.length) groups.push(settingsGroup({ label, rows }));
  };
  if (pageId === 'training.workout') {
    add('Workout logging', ['effortTrackingMode', 'rateWarmupEffort', 'completeSetOnEffort']);
    add('Logging', ['previousValuesScope', 'progressionIncrement', 'showPlateHints', 'keepAwake', 'livePR']);
    add('Progression', ['progressionStrategy', 'progressionGoal', 'recoveryAwareProgression']);
    add('Warm-up', ['autoWarmupRamp']);
    add('Rest timer', ['restTimerEnabled']);
    const rest = state?.settings?.restPeriods || DEFAULT_REST_TIERS;
    groups.push(settingsGroup({
      label: 'Rest defaults',
      rows: [settingsRow({
        label: 'Rest by exercise type',
        icon: 'clock', tone: 'orange',
        summary: `${Math.round((rest.compound || 0) / 60)}:${String((rest.compound || 0) % 60).padStart(2, '0')} compound`,
        nav: true, action: 'open-settings-page', context: 'training.timers',
      })],
    }));
    const overrideEntries = Object.entries(state?.settings?.restOverrides || {});
    const overrideRows = overrideEntries.length
      ? overrideEntries.map(([lift, seconds]) => settingsRow({
        label: lift,
        icon: 'clock',
        tone: 'slate',
        summary: `${Math.floor(Number(seconds) / 60)}:${String(Number(seconds) % 60).padStart(2, '0')} · Custom`,
        control: `<button type="button" class="s-action" data-action="reset-rest-override" data-lift="${escapeHTML(lift)}">Default</button>`,
      }))
      : [settingsRow({ label: 'No overrides', icon: 'clock', tone: 'slate', footnote: 'The ± buttons in the rest timer remember a per-exercise rest.' })];
    groups.push(settingsGroup({
      label: 'Rest overrides',
      rows: overrideRows,
      footnote: 'Default uses the tier above; Custom is this lift only. Reset reverts one lift.',
    }));
    groups.push(settingsGroup({
      label: 'Exercise options',
      rows: [
        settingsRow({ label: 'Exercise options', icon: 'dumbbell', tone: 'blue', summary: `${Object.keys(state?.settings?.exercisePrefs || {}).length} custom`, footnote: 'Shape, load default, progression, setups and notes are edited from the exercise card.' }),
      ],
    }));
  } else if (pageId === 'training.schedule') {
    add('Week', ['autoAdvanceWeek', 'weekStartDay']);
    add('Plan shape', ['weeklyFrequency', 'sessionMinutes']);
    const priorities = Object.keys(state?.settings?.musclePriorities || {}).length;
    groups.push(settingsGroup({
      label: 'Focus',
      rows: [settingsRow({ label: 'Muscle priorities', icon: 'chart', tone: 'green', summary: `${priorities} muscle${priorities === 1 ? '' : 's'}`, footnote: 'Set from Strength → Volume Guide.' })],
    }));
  } else if (pageId === 'training.reminders') {
    add('Workout reminders', ['notificationsEnabled', 'reminderTime']);
    add('Other alerts', ['notifWeeklySummary', 'notifStreak', 'streakAlertTime', 'notifMissedWorkout']);
    if (moduleEnabled(state, 'fasting')) add('Fasting', ['notifFastingStage']);
    const permission = notificationPermissionState();
    if (state?.settings?.notificationsEnabled && permission !== 'granted') {
      const denied = permission === 'denied' || permission === 'unsupported';
      groups.unshift(settingsRow({
        id: 'settingsNotifPermission',
        label: permission === 'denied' ? 'Notifications blocked' : 'Allow notifications',
        icon: 'info',
        tone: 'red',
        footnote: permission === 'denied'
          ? 'Allow notifications for openHybrid in your device settings, then return here.'
          : permission === 'unsupported'
            ? 'This browser cannot show reminders.'
            : 'Reminders need notification permission.',
        control: permission === 'default'
          ? '<button type="button" class="s-action" data-action="request-notifications">Allow</button>'
          : '',
        disabledReason: denied ? 'Permission is blocked at the device level.' : '',
      }));
    }
    const status = document.getElementById('settingsNotifStatus')?.textContent?.trim() || '';
    if (status) groups.push(`<p class="s-group__footnote" id="settingsNotifStatus">${escapeHTML(status)}</p>`);
    else groups.push('<p class="s-group__footnote" id="settingsNotifStatus">Enable to receive daily training reminders.</p>');
  } else if (pageId === 'once.units') {
    add('Units', ['weightUnit', 'distanceUnit', 'measurementUnit']);
    if (moduleEnabled(state, 'running')) add('Running', ['thresholdPaceSeconds']);
  } else if (pageId === 'once.look') {
    add('Theme', ['theme', 'palette', 'reducedMotion']);
    groups.push('<p class="s-group__footnote">Palettes shape dark mode; Light keeps its own palette.</p>');
    add('Text & feedback', ['textSize', 'haptics']);
    groups.push(settingsGroup({
      label: 'Layout',
      rows: [
        settingsRow({ label: 'Home layout', icon: 'home', tone: 'blue', summary: 'Cards and order', nav: true, action: 'open-customize', context: 'home' }),
        settingsRow({ label: 'Progress layout', icon: 'chart', tone: 'green', summary: 'Sections and order', nav: true, action: 'open-customize', context: 'progress' }),
      ],
      footnote: 'The Home header sliders button opens the same Home layout sheet.',
    }));
  } else if (pageId === 'training.timers') {
    add('Rest alerts', ['restAlertSound', 'restAlertVolume']);
  } else if (pageId === 'once.modules') {
    add('Presentation', ['hybridTraining']);
    add('Feature modules', ['modules.running', 'modules.fasting', 'modules.health', 'modules.recovery']);
    if (moduleEnabled(state, 'fasting')) add('Fasting', ['fastingDefault']);
  } else {
    add('Settings', entries.map((entry) => entry.key));
  }
  return groups.join('');
}

/** @param {any} state @param {any} store */
function equipmentPage(state, store) {
  const profiles = ensureEquipmentProfiles(state);
  const active = getActiveEquipmentProfile(state);
  const unit = state?.settings?.weightUnit === 'lbs' ? 'lb' : 'kg';
  const profileOptions = profiles.map((profile) => `<option value="${escapeHTML(profile.id)}"${profile.id === active.id ? ' selected' : ''}>${escapeHTML(profile.name)}</option>`).join('');
  const equipmentRows = EQUIPMENT_KEYS.map((key) => {
    const label = {
      barbell: 'Barbell & plates', rack: 'Power rack', dumbbells: 'Dumbbells', cables: 'Cables',
      pullupBar: 'Pull-up bar', bands: 'Resistance bands', kettlebells: 'Kettlebells', ezBar: 'EZ bar', treadmill: 'Treadmill',
    }[key] || titleCase(key);
    return settingsRow({
      label, icon: 'dumbbell', tone: 'green',
      control: `<label class="s-switch"><input type="checkbox" data-equipment="${key}" ${active.equipment?.[key] ? 'checked' : ''} aria-label="${escapeHTML(label)}"><span class="s-switch__track" aria-hidden="true"></span></label>`,
    });
  }).join('');
  return `
    ${settingsGroup({
      label: 'Gym profiles',
      rows: [
        settingsRow({ label: 'Active profile', icon: 'dumbbell', tone: 'green', control: `<select id="settingsEquipmentProfile" class="s-input s-input--select" aria-label="Equipment profile">${profileOptions}</select>` }),
        settingsRow({ label: 'Name', icon: 'book', tone: 'slate', control: `<input id="settingsEquipmentProfileName" class="s-input" type="text" value="${escapeHTML(active.name)}" maxlength="32" aria-label="Equipment profile name">` }),
        settingsRow({ label: 'Manage profiles', icon: 'plus', tone: 'blue', footnote: 'Add another gym, rename this one, or delete it.', control: `<span class="s-inline-actions"><button type="button" class="s-action" data-action="equipment-profile-add">Add</button><button type="button" class="s-action s-action--danger" data-action="equipment-profile-delete">Delete</button></span>` }),
      ],
    })}
    ${settingsGroup({ label: 'Available equipment', rows: [equipmentRows], footnote: 'Select everything available in this profile.' })}
    ${settingsGroup({
      label: 'Barbell plates',
      rows: [
        settingsRow({ label: 'Bar weight', icon: 'scale', tone: 'teal', control: `<span class="s-input-wrap"><input id="settingsPlateBar" class="s-input" type="number" min="1" step="0.5" value="${active.plateSetup?.[unit === 'lb' ? 'lb' : 'kg']?.bar ?? ''}" aria-label="Bar weight"><span class="s-input__unit" id="settingsPlateBarUnit">${unit}</span></span>` }),
        settingsRow({ label: 'Plates', icon: 'scale', tone: 'teal', control: `<input id="settingsPlates" class="s-input s-input--wide" type="text" value="${escapeHTML((active.plateSetup?.[unit === 'lb' ? 'lb' : 'kg']?.plates || []).join(', '))}" aria-label="Plates">` }),
        settingsRow({ label: 'Pairs you own', icon: 'slate', tone: 'slate', footnote: 'Leave blank for unlimited; 0 means none.', control: `<span class="s-plate-counts" id="settingsPlateCounts"></span>` }),
        settingsRow({ label: 'Reset plates', icon: 'activity', tone: 'slate', control: '<button type="button" class="s-action" data-action="equipment-plates-reset">Reset</button>' }),
      ],
    })}
    ${settingsGroup({
      label: 'Dumbbells & bands',
      rows: [
        settingsRow({ label: `Dumbbells (${unit})`, icon: 'dumbbell', tone: 'orange', control: `<input id="settingsDumbbells" class="s-input s-input--wide" type="text" value="${escapeHTML((active.dumbbells?.[unit === 'lb' ? 'lb' : 'kg'] || []).join(', '))}" aria-label="Dumbbell weights">` }),
        settingsRow({ label: 'Light band', icon: 'activity', tone: 'green', control: `<input id="settingsBandLight" class="s-input" type="number" min="0" step="0.5" value="${active.bandWeights?.L ?? 10}" aria-label="Light band weight">` }),
        settingsRow({ label: 'Medium band', icon: 'activity', tone: 'orange', control: `<input id="settingsBandMed" class="s-input" type="number" min="0" step="0.5" value="${active.bandWeights?.M ?? 20}" aria-label="Medium band weight">` }),
        settingsRow({ label: 'Heavy band', icon: 'activity', tone: 'red', control: `<input id="settingsBandHeavy" class="s-input" type="number" min="0" step="0.5" value="${active.bandWeights?.H ?? 30}" aria-label="Heavy band weight">` }),
      ],
    })}
    ${settingsGroup({
      label: 'Machine stacks',
      rows: [
        settingsRow({ label: 'Exercise', icon: 'dumbbell', tone: 'purple', control: '<select id="settingsStackExercise" class="s-input s-input--select" aria-label="Machine exercise"></select>' }),
        settingsRow({ label: 'Weights', icon: 'scale', tone: 'purple', control: '<input id="settingsStackWeights" class="s-input s-input--wide" type="text" placeholder="5, 10, 15, 20" aria-label="Machine stack weights">' }),
        settingsRow({ label: 'Save stack', icon: 'plus', tone: 'purple', control: '<button type="button" class="s-action" data-action="save-machine-stack">Save</button>' }),
        `<div id="settingsStackList" class="s-stack-list"></div>`,
      ],
    })}`;
}

/** @param {any} state */
function dataPage(state) {
  const backup = describeLastBackup(state?.lastBackupAt);
  const raw = (() => { try { return localStorage.getItem('hybrid_engine_v2_state') || ''; } catch { return ''; } })();
  const kb = raw ? Math.max(1, Math.round(new Blob([raw]).size / 1024)) : 0;
  const saveMethod = exportAdapterSummary(currentExportAdapter());
  const autoBackupRows = automaticBackupSupported() ? [
    settingsRow({ id: 'settingsAutoBackupFolderRow', label: 'Backup folder', icon: 'download', tone: 'blue', control: '<button type="button" class="s-action" id="settingsAutoBackupFolderBtn" data-action="auto-backup-folder">Choose</button>' }),
    settingsRow({ id: 'settingsAutoBackupNowRow', label: 'Manual backup', icon: 'download', tone: 'green', control: '<button type="button" class="s-action" id="settingsAutoBackupNowBtn" data-action="auto-backup-now" style="display:none;">Back up now</button>' }),
    settingsRow({ id: 'settingsAutoBackupDisableRow', label: 'Automatic backup', icon: 'activity', tone: 'slate', control: '<button type="button" class="s-action" id="settingsAutoBackupDisableBtn" data-action="auto-backup-disable" style="display:none;">Turn off</button>' }),
  ] : [];
  return `
    ${settingsGroup({
      label: 'Backup',
      rows: [
        settingsRow({ label: 'Create backup', icon: 'download', tone: 'teal', summary: 'OHB archive · training, settings and GPS routes', nav: true, action: 'export-data' }),
        settingsRow({ label: 'Last export activity', icon: 'clock', tone: backup.stale ? 'orange' : 'green', summary: backup.detail }),
        settingsRow({ label: 'Save method', icon: 'download', tone: 'slate', summary: saveMethod }),
      ],
      footnote: 'Backup archives do not include progress photo images. Use Progress → Measures → Export photos for the separate photo ZIP. Both files are unencrypted.',
    })}
    ${settingsGroup({
      label: 'Automatic backup',
      rows: [
        `<div class="s-status" id="settingsAutoBackupStatus"><span class="auto-backup-status__indicator" id="settingsAutoBackupIndicator" aria-hidden="true"></span><span><strong id="settingsAutoBackupLabel">Checking automatic backup…</strong><small id="settingsAutoBackupDetail"></small></span></div>`,
        ...autoBackupRows,
      ],
      footnote: 'On Android, complete portable OHB backups including GPS routes can be stored unencrypted in a folder you choose. Photo images use the separate ZIP.',
    })}
    ${settingsGroup({
      label: 'Other exports',
      rows: [
        settingsRow({ label: 'Training context (JSON)', icon: 'book', tone: 'purple', summary: 'Compact, no personal data', nav: true, action: 'export-training-context' }),
        settingsRow({ label: 'Training context & AI brief', icon: 'book', tone: 'purple', summary: 'Range · Markdown · AI prompt', nav: true, action: 'open-training-context-sheet' }),
        settingsRow({ label: 'Spreadsheet (CSV)', icon: 'download', tone: 'green', summary: 'Workout history', nav: true, action: 'export-csv' }),
        settingsRow({ label: 'Bodyweight (CSV)', icon: 'scale', tone: 'teal', summary: 'Date and weight', nav: true, action: 'export-bodyweight-csv' }),
        settingsRow({ label: 'Measurements (CSV)', icon: 'scale', tone: 'teal', summary: 'Tape and body fat', nav: true, action: 'export-measurements-csv' }),
      ],
      footnote: 'These are separate from the backup archive and are not designed to restore the whole app.',
    })}
    ${settingsGroup({
      label: 'Import',
      rows: [
        settingsRow({ label: 'Import backup', icon: 'download', tone: 'blue', summary: 'Merge or replace · OHB or JSON', nav: true, action: 'import-data' }),
        settingsRow({ label: 'Download previous import backup', icon: 'download', tone: 'orange', summary: 'The copy taken before your last import', nav: true, action: 'download-import-backup' }),
        settingsRow({ label: 'Restore previous import backup', icon: 'activity', tone: 'orange', nav: true, action: 'restore-import-backup', id: 'settingsRestoreBackupBtn' }),
        settingsRow({ label: 'Import from another app', icon: 'download', tone: 'green', summary: 'OpenGym · Strong · Hevy CSV', nav: true, action: 'import-external-csv' }),
        settingsRow({ label: 'Import FIT files', icon: 'activity', tone: 'orange', summary: 'Garmin · Wahoo · Coros · Zwift', nav: true, action: 'import-fit-files' }),
      ],
      footnote: 'Merge adds what is missing; replace backs up your current data first. Strength sets, cardio runs and weigh-ins import. Re-importing the same file is safe.',
    })}
    ${settingsGroup({
      label: 'Storage',
      rows: [settingsRow({ label: 'App state text', icon: 'download', tone: 'slate', summary: kb ? `${kb.toLocaleString('en-AU')} KB · routes and photos are separate` : 'Empty' })],
    })}
    ${settingsGroup({
      label: 'Danger zone',
      rows: [dangerRow({ label: 'Reset all data', description: 'Delete every workout, run, route, measurement, setting and progress photo. Export a backup archive and the separate photo ZIP first.', action: 'reset-all-data' })],
    })}
    <input type="file" id="settingsImportFile" aria-label="Choose backup file to import" accept=".ohb,.json,application/vnd.openhybrid.backup,application/json,application/octet-stream,text/plain" class="hidden-input">
    <input type="file" id="settingsExternalCsvFile" aria-label="Choose a workout CSV" accept=".csv,text/csv" class="hidden-input">
    <input type="file" id="settingsFitFiles" aria-label="Choose FIT activity files" accept=".fit" multiple class="hidden-input">`;
}

/** Health Connect field switches are only live once the athlete has connected. */
function hcToggle(state, field, id, label) {
  const connected = state?.healthConnect?.connected === true;
  const fields = normalizeSyncFields(state?.healthConnect?.syncFields);
  return `<label class="s-switch${connected ? '' : ' is-disabled'}">
    <input type="checkbox" id="${id}" data-hc-field="${field}" ${fields[field] ? 'checked' : ''} ${connected ? '' : 'disabled'} aria-label="${label}">
    <span class="s-switch__track"></span>
  </label>`;
}
function hcDisabled(state) {
  const connected = state?.healthConnect?.connected === true;
  return connected ? {} : { disabled: true, disabledReason: 'Connect Health Connect first.' };
}

/** @param {any} state */
function integrationsPage(state) {
  if (!moduleEnabled(state, 'health')) {
    return settingsGroup({ label: 'Health Connect', rows: [settingsRow({ label: 'Health module is off', icon: 'heart', tone: 'red', footnote: 'Turn Health Connect on in Modules to sync steps, sleep, HRV and resting heart rate.' })] });
  }
  return `
    ${settingsGroup({
      label: 'Health Connect',
      rows: [
        `<div class="s-status hc-status-card" id="hcStatusCard"><span class="hc-status-indicator" id="hcStatusIndicator"></span><span class="hc-status-text"><span class="hc-status-label" id="hcStatusLabel">Not connected</span><span class="hc-last-sync text-xs text-muted" id="hcLastSync"></span></span><button type="button" class="s-action" id="hcConnectBtn" data-action="hc-toggle-connect">Connect</button></div>`,
        settingsRow({ label: 'Daily step goal', icon: 'activity', tone: 'green', control: `<span class="s-input-wrap"><input id="settingsStepGoal" class="s-input" type="text" inputmode="numeric" value="${formatCount(state?.healthConnect?.stepGoal || 10000)}" aria-label="Daily step goal"><span class="s-input__unit">steps</span></span>` }),
        settingsRow({ label: 'Sync now', icon: 'activity', tone: 'blue', control: '<button type="button" class="s-action" id="hcSyncNowBtn" data-action="hc-sync-now" style="display:none;">Sync</button>', ...(state?.healthConnect?.connected === true ? {} : { disabled: true, disabledReason: 'Connect Health Connect first.' }) }),
      ],
    })}
    ${settingsGroup({
      label: 'Data types',
      rows: [
        settingsRow({ label: 'Daily steps', icon: 'activity', tone: 'green', control: hcToggle(state, 'steps', 'hcSyncSteps', 'Sync daily steps'), ...hcDisabled(state) }),
        settingsRow({ label: 'Resting heart rate', icon: 'heart', tone: 'red', control: hcToggle(state, 'restingHR', 'hcSyncRhr', 'Sync resting heart rate'), ...hcDisabled(state) }),
        settingsRow({ label: 'Heart rate variability', icon: 'heart', tone: 'purple', control: hcToggle(state, 'hrv', 'hcSyncHrv', 'Sync HRV'), ...hcDisabled(state) }),
        settingsRow({ label: 'Sleep duration', icon: 'clock', tone: 'blue', control: hcToggle(state, 'sleep', 'hcSyncSleep', 'Sync sleep'), ...hcDisabled(state) }),
      ],
      footnote: 'Requires the openHybrid Android app with Health Connect permission granted. Data stays on this phone.',
    })}
    ${settingsGroup({
      label: 'Other integrations',
      rows: [
        settingsRow({ label: 'Watches', icon: 'activity', tone: 'slate', summary: 'Garmin, Wahoo, Coros, Zwift', nav: true, action: 'import-fit-files' }),
      ],
    })}`;
}

/** Prominent installed-build version on the App & support category page. */
function installedVersionPanel() {
  return `<section class="s-data-panel s-version-panel" aria-labelledby="settingsInstalledVersionTitle">
    <p class="s-data-panel__label">Installed on this device</p>
    <h2 class="s-data-panel__title" id="settingsInstalledVersionTitle">openHybrid v${escapeHTML(APP_VERSION)}</h2>
    <p class="s-version-panel__build">Internal build <span id="settingsInstalledBuildId">${escapeHTML(APP_BUILD_ID)}</span></p>
    <p class="s-data-panel__detail">This public version and internal build identify the app running on this device. Nothing here fetches a newer release automatically.</p>
  </section>`;
}

/** @param {any} state */
function aboutPage(state) {
  return `
    ${settingsGroup({
      label: 'App',
      rows: [
        settingsRow({ label: 'Installed version', icon: 'book', tone: 'slate', summary: `openHybrid v${APP_VERSION}`, footnote: 'The version running on this device.' }),
        settingsRow({ label: 'Internal build', icon: 'book', tone: 'slate', summary: APP_BUILD_ID, footnote: 'Identifies the exact bundled application build.' }),
        settingsRow({ label: 'Source code', icon: 'book', tone: 'blue', summary: 'GitHub · AGPL-3.0', nav: true, href: 'https://github.com/mjb96/openHybrid' }),
        settingsRow({ label: 'Licences', icon: 'book', tone: 'slate', summary: 'AGPL-3.0 · third-party notices', nav: true, action: 'open-licenses' }),
      ],
    })}
    ${settingsGroup({
      label: 'Support',
      rows: [
        settingsRow({ label: 'Diagnostics', icon: 'activity', tone: 'green', summary: 'Local only · no account' }),
      ],
      footnote: 'Your data never leaves this phone unless you export it.',
    })}`;
}

/** Render a category directory page (V3 presentation route). */
function renderSettingsCategory(host, category, state, store) {
  let body;
  if (category.leaves.length === 1 && category.leaves[0] === 'profile') {
    body = `<div class="s-profile-entry-wrap">${profileEntry(state)}</div>`;
  } else {
    const rows = category.leaves
      .filter((leafId) => {
        const meta = SETTINGS_PAGE_META[leafId];
        return !meta?.module || moduleEnabled(state, meta.module);
      })
      .map((leafId) => navRow(leafId, state, store))
      .filter(Boolean);
    body = `${category.id === 'app-support' ? installedVersionPanel() : ''}${settingsGroup({
      label: `${category.label} settings`,
      id: `settings-category-${category.id}`,
      plain: true,
      rows,
    })}`;
  }
  host.innerHTML = settingsPage({
    title: category.label,
    backLabel: 'Settings',
    backAction: 'back-to-settings',
    intro: category.intro,
    groups: [body],
  });
  const pageEl = host.querySelector('.s-page');
  if (pageEl) mountCollapsingTitle(pageEl);
  return pageEl;
}

/**
 * Render a pushed page. Returns the page element (or null for the directory).
 * Category routes render their leaf directory without changing leaf routes.
 * @param {HTMLElement} host
 * @param {string} route
 * @param {any} state
 * @param {any} store
 */
export function renderSettingsPage(host, route, state, store) {
  const category = settingsCategoryForRoute(route);
  if (category) return renderSettingsCategory(host, category, state, store);
  const page = settingsPageForRoute(route);
  if (!page) {
    renderSettingsHome(host, state, store, '');
    return null;
  }
  let body = '';
  let intro = '';
  let footer = '';
  if (page.id === 'once.equipment') body = equipmentPage(state, store);
  else if (page.id === 'data.backup') body = dataPage(state);
  else if (page.id === 'connections.integrations') body = integrationsPage(state);
  else if (page.id === 'connections.watches') body = settingsGroup({
    label: 'Watches',
    rows: [settingsRow({
      label: 'Import FIT files', icon: 'download', tone: 'blue',
      summary: 'Garmin, Wahoo, Coros, Zwift', nav: true, action: 'import-fit-files',
    })],
    footnote: 'Watches import as FIT files. Nothing pairs over Bluetooth, and the files are read on this phone.',
  });
  else if (page.id === 'connections.coach') body = settingsGroup({ label: 'AI Coach', rows: [settingsRow({ label: 'Not set up', icon: 'sparkle', tone: 'purple', footnote: 'openHybrid has no AI provider or API key. Use Data & backup → Training context to take a compact summary to any external tool.' })] });
  else if (page.id === 'about') body = aboutPage(state);
  else {
    body = genericGroups(page.id, state, store);
    if (page.id === 'training.timers') body += timersPage(state, store);
  }
  if (['training.workout', 'training.timers', 'training.schedule', 'training.reminders', 'once.look', 'once.modules'].includes(page.id)) {
    body += `<button type="button" class="s-reset-page" data-action="reset-settings-page" data-page="${escapeHTML(page.id)}">Reset ${escapeHTML(page.label)} to defaults</button>`;
  }
  host.innerHTML = settingsPage({
    title: page.label,
    backLabel: 'Settings',
    backAction: 'back-to-settings',
    groups: [body],
    intro,
    footer,
  });
  const pageEl = host.querySelector('.s-page');
  if (pageEl) mountCollapsingTitle(pageEl);
  return pageEl;
}

/** @param {any} state @param {any} store */
function timersPage(state, store) {
  const rest = state?.settings?.restPeriods || DEFAULT_REST_TIERS;
  const fmt = (seconds) => `${Math.floor((Number(seconds) || 0) / 60)}:${String((Number(seconds) || 0) % 60).padStart(2, '0')}`;
  const input = (id, label, value) => `<input id="${id}" class="s-input" type="text" inputmode="text" autocapitalize="off" spellcheck="false" value="${escapeHTML(fmt(value))}" aria-label="${label}">`;
  const alert = restAlertPermissionState();
  const alertVisible = alert.supported && state?.settings?.restTimerEnabled !== false;
  const notificationBlocked = alert.notifications !== 'granted' || alert.channel === 'blocked';
  const exactMissing = alert.exact !== 'granted' || alert.approximate === true;
  const alertLabel = notificationBlocked
    ? 'Background rest alerts blocked'
    : exactMissing ? 'Background rest alerts' : 'Background rest alerts on';
  const alertNote = notificationBlocked
    ? (alert.notifications !== 'granted'
      ? 'Allow openHybrid notifications in Android settings.'
      : 'Allow the Rest Timer notification channel in Android settings.')
    : exactMissing
      ? 'Android may delay the alert. Allow exact alarms for reliable timing.'
      : 'One notification when a background rest ends.';
  const canAskNotifications = alert.notifications !== 'granted' && alert.asked !== true;
  const canOpenSettings = alert.channel === 'blocked' || exactMissing;
  const alertAction = canAskNotifications || canOpenSettings
    ? `<button type="button" class="s-action" data-action="request-rest-alert-permissions">${notificationBlocked && canAskNotifications ? 'Allow' : notificationBlocked ? 'Settings' : 'Allow exact'}</button>`
    : '';
  const alertRow = alertVisible
    ? settingsRow({
      label: alertLabel,
      icon: 'clock',
      tone: notificationBlocked ? 'red' : exactMissing ? 'orange' : 'green',
      footnote: alertNote,
      control: alertAction,
    })
    : '';
  return `
    ${alertRow ? settingsGroup({ label: 'Background alerts', rows: [alertRow] }) : ''}
    ${settingsGroup({
      label: 'Rest tiers',
      rows: [
        `<div class="s-preset-row" role="group" aria-label="Rest presets">
          <button type="button" class="s-segmented__chip" data-action="rest-preset" data-preset="efficient" aria-pressed="false">Efficient</button>
          <button type="button" class="s-segmented__chip" data-action="rest-preset" data-preset="hypertrophy" aria-pressed="false">Standard</button>
          <button type="button" class="s-segmented__chip" data-action="rest-preset" data-preset="strength" aria-pressed="false">Strength</button>
        </div>`,
        settingsRow({ label: 'Warm-up', icon: 'activity', tone: 'green', control: input('settingsRestWarmup', 'Warm-up rest', rest.warmup) }),
        settingsRow({ label: 'Compound', icon: 'dumbbell', tone: 'red', control: input('settingsRestCompound', 'Compound rest', rest.compound) }),
        settingsRow({ label: 'Accessory', icon: 'dumbbell', tone: 'orange', control: input('settingsRestAccessory', 'Accessory rest', rest.accessory) }),
        settingsRow({ label: 'Isolation', icon: 'dumbbell', tone: 'green', control: input('settingsRestIsolation', 'Isolation rest', rest.isolation) }),
      ],
      footnote: 'The timer ± buttons remember a per-exercise override. These are the defaults.',
    })}
`;
}
