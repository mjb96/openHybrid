// @ts-check
// =============================================================================
// SETTINGS DIRECTORY (js/settings/categories.js)
//
// V3 six-category Settings presentation. Pure metadata: no stored preference,
// route alias, store key or page ID changes here. Existing registry leaves
// (`SETTINGS_PAGES`, plus Profile) appear in exactly one category.
// =============================================================================

/**
 * @typedef {{
 *   id: string,
 *   route: string,
 *   label: string,
 *   icon: string,
 *   tone: string,
 *   intro: string,
 *   leaves: ReadonlyArray<string>,
 * }} SettingsCategory
 */

/** @type {ReadonlyArray<SettingsCategory>} */
export const SETTINGS_CATEGORIES = Object.freeze([
  {
    id: 'athlete',
    route: 'athlete',
    label: 'Athlete',
    icon: 'user',
    tone: 'teal',
    intro: 'Your local profile, training background and goals.',
    leaves: Object.freeze(['profile']),
  },
  {
    id: 'training',
    route: 'training',
    label: 'Training',
    icon: 'dumbbell',
    tone: 'blue',
    intro: 'Logging defaults, rest, scheduling and the equipment you train with.',
    leaves: Object.freeze(['training.workout', 'training.timers', 'training.schedule', 'once.equipment']),
  },
  {
    id: 'personalisation',
    route: 'personalisation',
    label: 'Personalisation',
    icon: 'sparkle',
    tone: 'purple',
    intro: 'Appearance, units and how Home and Progress are arranged.',
    leaves: Object.freeze(['once.look', 'once.units']),
  },
  {
    id: 'notifications',
    route: 'notifications',
    label: 'Notifications & integrations',
    icon: 'bell',
    tone: 'orange',
    intro: 'Reminders, optional modules and services this device can connect to.',
    leaves: Object.freeze([
      'training.reminders',
      'once.modules',
      'connections.integrations',
      'connections.watches',
      'connections.coach',
    ]),
  },
  {
    id: 'data-storage',
    route: 'data-storage',
    label: 'Data & storage',
    icon: 'download',
    tone: 'green',
    intro: 'Backup, import and export for the data kept on this device.',
    leaves: Object.freeze(['data.backup']),
  },
  {
    id: 'app-support',
    route: 'app-support',
    label: 'App & support',
    icon: 'book',
    tone: 'slate',
    intro: 'Version, licences and support information for this installation.',
    leaves: Object.freeze(['about']),
  },
]);

/**
 * Leaf page/target id (`SETTINGS_PAGES[].id` or `profile`) → category id.
 * @type {Readonly<Record<string,string>>}
 */
export const SETTINGS_CATEGORY_BY_PAGE = Object.freeze(
  Object.fromEntries(SETTINGS_CATEGORIES.flatMap((category) =>
    category.leaves.map((leaf) => [leaf, category.id]))),
);

/**
 * Presentation metadata for every Settings leaf, including profile.
 * `keywords` power the local leaf search; optional `module` mirrors the
 * destination module gate so hidden entry points yield no search result.
 * @type {Readonly<Record<string, {icon:string, tone:string, keywords:ReadonlyArray<string>, module?:string}>>}
 */
export const SETTINGS_PAGE_META = Object.freeze({
  profile: {
    icon: 'user', tone: 'teal', module: '',
    keywords: ['profile', 'athlete', 'name', 'avatar', 'photo', 'identity', 'body', 'weight', 'height', 'birth', 'goals', 'training goal', 'experience', 'sex', 'measurements'],
  },
  'training.workout': {
    icon: 'dumbbell', tone: 'blue', module: '',
    keywords: ['workout', 'logging', 'defaults', 'previous values', 'progression', 'plate hints', 'warm up', 'warmup', 'keep awake', 'live pr', 'rest timer', 'exercise options'],
  },
  'training.timers': {
    icon: 'clock', tone: 'orange', module: '',
    keywords: ['timer', 'timer alerts', 'rest timer', 'rest alert', 'sound', 'volume', 'background alerts', 'rest tiers', 'presets'],
  },
  'training.schedule': {
    icon: 'calendar', tone: 'purple', module: '',
    keywords: ['plan', 'schedule', 'week', 'week start', 'auto advance', 'training days', 'session length', 'frequency', 'muscle priorities'],
  },
  'training.reminders': {
    icon: 'gauge', tone: 'pink', module: '',
    keywords: ['reminders', 'notifications', 'notify', 'alerts', 'weekly summary', 'streak', 'missed session', 'fasting nudges', 'reminder time'],
  },
  'once.units': {
    icon: 'scale', tone: 'teal', module: '',
    keywords: ['units', 'language', 'kg', 'lbs', 'pounds', 'km', 'miles', 'distance', 'measurement', 'cm', 'inches', 'pace', 'threshold pace'],
  },
  'once.equipment': {
    icon: 'dumbbell', tone: 'green', module: '',
    keywords: ['equipment', 'gym', 'profiles', 'kit', 'plates', 'barbell', 'dumbbells', 'bands', 'machine stacks', 'rack'],
  },
  'once.look': {
    icon: 'sparkle', tone: 'blue', module: '',
    keywords: ['look', 'home', 'appearance', 'theme', 'dark', 'light', 'studio', 'palette', 'motion', 'reduced motion', 'text size', 'haptics', 'home layout', 'progress layout'],
  },
  'once.modules': {
    icon: 'sliders', tone: 'orange', module: '',
    keywords: ['modules', 'running', 'fasting', 'health', 'recovery', 'hybrid', 'feature modules'],
  },
  'connections.watches': {
    icon: 'activity', tone: 'teal', module: '',
    keywords: ['watches', 'watch', 'garmin', 'wahoo', 'coros', 'zwift', 'fit', 'import fit'],
  },
  'connections.integrations': {
    icon: 'heart', tone: 'red', module: 'health',
    keywords: ['integrations', 'health connect', 'health', 'steps', 'sleep', 'hrv', 'heart rate', 'sync'],
  },
  'connections.coach': {
    icon: 'sparkle', tone: 'purple', module: '',
    keywords: ['ai coach', 'coach', 'ai', 'training context'],
  },
  'data.backup': {
    icon: 'download', tone: 'slate', module: '',
    keywords: ['data', 'backup', 'storage', 'export', 'import', 'restore', 'reset', 'csv', 'json', 'transfer', 'portability'],
  },
  about: {
    icon: 'book', tone: 'slate', module: '',
    keywords: ['about', 'app', 'support', 'version', 'source', 'licence', 'licenses', 'privacy', 'diagnostics'],
  },
});

/** Per-setting control icons (shared by leaf controls and search results). */
export const SETTINGS_CONTROL_ICONS = Object.freeze({
  effortTrackingMode: 'sliders', rateWarmupEffort: 'activity', completeSetOnEffort: 'check',
  restTimerEnabled: 'clock', previousValuesScope: 'clipboard', progressionIncrement: 'chart',
  showPlateHints: 'scale', autoWarmupRamp: 'activity', keepAwake: 'clock', livePR: 'trophy',
  restAlertSound: 'activity', restAlertVolume: 'activity', autoAdvanceWeek: 'calendar',
  weekStartDay: 'calendar', weeklyFrequency: 'calendar', sessionMinutes: 'clock',
  notificationsEnabled: 'gauge', reminderTime: 'clock', notifWeeklySummary: 'chart',
  notifStreak: 'flame', notifMissedWorkout: 'calendar', streakAlertTime: 'clock',
  notifFastingStage: 'flame', weightUnit: 'scale', distanceUnit: 'run', measurementUnit: 'scale',
  thresholdPaceSeconds: 'run', theme: 'sparkle', palette: 'sparkle', reducedMotion: 'activity',
  hybridTraining: 'activity', fastingDefault: 'flame', recoveryAwareProgression: 'activity',
});

/** Per-setting control tones (shared by leaf controls and search results). */
export const SETTINGS_CONTROL_TONES = Object.freeze({
  effortTrackingMode: 'blue', rateWarmupEffort: 'orange', completeSetOnEffort: 'green',
  restTimerEnabled: 'blue', previousValuesScope: 'purple', progressionIncrement: 'green',
  showPlateHints: 'teal', autoWarmupRamp: 'orange', keepAwake: 'blue', livePR: 'pink',
  restAlertSound: 'orange', restAlertVolume: 'orange', autoAdvanceWeek: 'purple',
  weekStartDay: 'purple', weeklyFrequency: 'purple', sessionMinutes: 'purple',
  notificationsEnabled: 'pink', reminderTime: 'pink', notifWeeklySummary: 'pink',
  notifStreak: 'orange', notifMissedWorkout: 'red', streakAlertTime: 'orange',
  notifFastingStage: 'orange', weightUnit: 'teal', distanceUnit: 'blue', measurementUnit: 'teal',
  thresholdPaceSeconds: 'blue', theme: 'blue', palette: 'purple', reducedMotion: 'green',
  hybridTraining: 'green', fastingDefault: 'orange', recoveryAwareProgression: 'green',
});

/** @param {string} id */
export function settingsCategoryById(id) {
  const wanted = String(id || '');
  return SETTINGS_CATEGORIES.find((category) => category.id === wanted) || null;
}

/** @param {string} route */
export function settingsCategoryForRoute(route) {
  const wanted = String(route || '');
  return SETTINGS_CATEGORIES.find((category) => category.route === wanted || category.id === wanted) || null;
}

/** @param {string} pageId */
export function settingsCategoryForPage(pageId) {
  const categoryId = SETTINGS_CATEGORY_BY_PAGE[String(pageId || '')];
  return categoryId ? settingsCategoryById(categoryId) : null;
}
