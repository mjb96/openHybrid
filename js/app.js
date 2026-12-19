// ==========================================
// CLEANED CORE PROTOCOL ROUTER (app.js)
// ==========================================
import { captureReturn, goBack, initNavigationHistory, navigationOrigin, pushNavigation, retireNavigation } from './navigation/history.js';
import { destinationById, TAB_TARGETS } from './navigation/destinations.js';
import { plural } from './util.js';
import { devWarn } from './debug.js';
import { captureBuilderPosition, openBuilder } from './program_builder.js';
import { capturePlansLibrary, closeBrowse, initProgramLibrary, updateLibraryState, renderLibrary, handleLibraryAction, returnToLibrary, showLibraryTab, openProgramDetail } from './programs/library.js';
import { capturePlanDetail, handleDetailAction, renderProgramDetail, currentPlanId } from './programs/detail.js';
import { openPlanStartingSheet } from './programs/create-sheet.js';
import { copyProgramAsText, handleProgramTextAction } from './programs/copy-program.js';
import { buildPlanFile, inspectPlanFile, createImportedProgram, findDuplicatePrograms, planImportPreviewLines, planFilename } from './programs/program-json.js';
import { buildRoutineFile, inspectRoutineFile, createImportedRoutine, findDuplicateRoutines, routineImportPreviewLines, routineFilename } from './routines/routine-json.js';
import { openPlanPasteSheet } from './programs/plan-paste-sheet.js';
import { isOpenGymPlan, parseOpenGymPlan, createOpenGymProgram } from './programs/opengym-plan.js';
import { saveTextExport, exportResultMessage } from './portability/export-service.js';
import { openActionMenu, closeActionMenu, isActionMenuOpen } from './ui/action-menu.js';
import { openCompareModal, closeCompareModal, pickCompareB, renderComparePicker, handleCompareSearch } from './programs/compare-ui.js';
import { getCatalogEntry } from './programs/catalog.js';
import { activateProgramWithConfirm, resumeActivationWithConfirm } from './programs/activation.js';
import { priorActivationSummaries, resumeActivation } from './state/activation-identity.js';
import { escapeHtml, programProgressPct, safeCssColor } from './util.js';
import { getWeekModifier } from './schema.js';
import { resolveProgramPhase } from './programs/phase.js';

import {
  appState, activeTab, selectedDay, DEFAULT_DAYS,
  setActiveTab, setSelectedDay, setAppState,
  getProgramById, getActiveProgramIssue, createCustomProgram, duplicateCustomProgram, deleteCustomProgram,
  planHasRecordedRuns, archiveCustomProgram,
  isCustomProgram, findPrimaryCustomization, adoptLegacyPrimaryCustomization, ensureActiveProgramEditable,
  determineDefaultCalendarDay,
  verifyWeekStorageSchema,
  reseedActiveProgramIntoWeek,
  startProgramActivation,
  saveStateToLocalStorage,
  scheduleLocalSave,
  pullEngineDataFromStorage,
  triggerCSVExport,
  triggerBodyweightCSVExport,
  triggerMeasurementsCSVExport,
  showToast,
  savePersonalRating,
  getPersonalRating,
  isBookmarked,
  isProgramCompleted,
  saveNewCustomExerciseToLibrary,
} from './state.js';
import { confirmModal, multilineTextPromptModal, textPromptModal } from './ui/confirm-modal.js';
import { paintIcons, icon as svgIcon } from './ui/icons.js';
import { closeManagedModal, initModalStack, openManagedModal, refreshModalStack, requestCloseTopModal, suspendManagedModal } from './ui/modal-stack.js';
import { trackFocusVisibility, trackVisibleViewport } from './ui/visible-viewport.js';
import { applyModuleVisibility, moduleEnabled } from './modules.js';

import { initEngine, paceSecondsPerKm } from './engine.js';
import { initHome, renderHome, openFastingDetail, answerCoachOnHome, closeHomeWorkoutOptions } from './home.js';
import { computeDashboardModel } from './home/dashboard-model.js';
import { scheduledDayForDate } from './schedule/week.js';
import { buildTrainLanding } from './train/train-landing.js';
import { renderTrainLanding } from './train/view-train-landing.js';
import { focusWeekPanel, getWeekPanelUi, initWeekPanelInteractions } from './home/week-panel.js';
import { initAnalytics, renderAnalytics, saveThresholdPace, saveThresholdPaceForUnit, saveBodyweightGoal, setBodyweightRangeAction, analyticsContext, captureAnalyticsPosition, setAnalyticsContext, shareScoreCard } from './analytics.js';
import { openAllLiftsSheet } from './analytics/all-lifts-sheet.js';
import { buildLighterWeekPreview, applyLighterWeekPreview } from './analytics/block-deload.js';
import { buildBlockReview } from './analytics/block-review.js';
import { evaluateLighterWeek, isTargetWeekTouched } from './analytics/lighter-week.js';
import {
  activeLighterWeekPreview, clearLighterWeekSheet, renderLighterWeekSheet,
  renderLighterWeekUnavailable, setLighterWeekStatus,
} from './analytics/views/view-lighter-week.js';
import { backdatedNoon } from './workout/backdated-session.js';
import { renderBlockReview } from './analytics/views/view-block-review.js';
import { openRecordsSheet } from './analytics/records-sheet.js';
import { openProgressCompareSheet } from './analytics/compare-sheet.js';
import { setupIdFromBucketKey } from './analytics/comparability.js';
import { showMeasurementTrend } from './analytics/views/view-bodyweight.js';
import { initBodyweightSheet, openBodyweightSheet, closeBodyweightSheet, stepBodyweight, useLastBodyweight, saveBodyweightSheet, deleteBodyweightEntry } from './bodyweight-sheet.js';
import {
  initMeasurementsSheet, openMeasurementsSheet, closeMeasurementsSheet, saveMeasurementsSheet,
  deleteMeasurementEntry, setMeasurementUnit,
} from './measurements-sheet.js';
import { initSessionRecap, openSessionRecap, closeSessionRecap, isSessionRecapOpen, sharePRFromRecap, shareWorkoutFromRecap, recapHistoryDestination } from './session-recap.js';
import { initDragDrop } from './dragdrop.js';
import {
  initWorkout, renderWorkout, scrollCockpitToActiveExercise,
  updateInputState, commitWorkoutUIState, toggleGymCheckLoggingState,
  appendCustomSetRow, removeCustomSetRow,
  toggleAccordionManual,
  openAddExerciseModal, closeAddExerciseModal, confirmAddExercise,
  openConfirmResetModal, closeConfirmResetModal, executeResetActiveDayMetrics,
  openFinishSessionModal, closeFinishSessionModal,
  handleExerciseSearch, addExerciseToDayFromLibrary,
  activeWorkoutSwitchStatus, resolveWorkoutBeforeProgramSwitch,
  activeWorkoutTimerKey, getActiveWorkoutGuard, flushActiveWorkoutForRestart, clearPRAnnouncements,
  restoreWorkoutFocusAfterRestDismiss, dismissWorkoutSwipeRow, reconcileWorkoutAfterRollback,
} from './workout.js';

import { startWorkoutTimer, dismissRestTimer, toggleRestPause, checkActiveTimerOnLoad, restoreRestTimer, isRestTimerActive, restBelongsToSession, getWorkoutTimerSessionKey, restHasKnownSession, getRestSource } from './timers.js';
import { closeSwapModal, toggleExerciseFavourite } from './workout/exercise-picker.js';
import { updateFavouriteStar } from './exercises/favourites.js';
import { releaseWorkoutWakeLock, initWorkoutWakeLock } from './workout/keep-awake.js';
import { saveMapToDB } from './db.js';
import { initGarminRunImport, initGarminGymImport } from './garmin.js';
import { openFitImportFlow } from './activities/import-dialog.js';
import { initRunLogger, openRunLogger, closeRunLogger, saveManualRun } from './run-logger.js';
import { initOnboarding, shouldShowOnboarding, startOnboarding, handleOnboardingAction } from './onboarding.js';
import { initSexGate, syncSexGate, handleSexGateAction } from './profile/sex-gate.js';
import {
  initSettings, openSettings, closeSettings, backToSettings, backSettingsRoute, hasSettingsDeepLink, initializeSettingsDeepLink,
  saveName, saveBodyWeight, setWeightUnit,
  setProgressionIncrement, setPreviousValuesScope, setDistanceUnit, setTheme, setPalette, setReducedMotion, stepCurrentWeek, setAutoAdvanceWeek, applySyncedSettings,
  exportData, exportTrainingContext, openTrainingContextOptions, triggerImport, handleImportFile, restoreImportBackup, confirmResetAllData,
  downloadImportBackup,
  triggerExternalCsvImport, handleExternalCsvFile, triggerFitImport, handleFitFiles, toggleModule, toggleHybridTraining,
  selectEquipmentProfile, addEquipmentProfileFromUI, saveEquipmentProfileName,
  deleteActiveEquipmentProfile,
  applySettingsOnBoot,
  hcToggleConnect, hcSyncNow, saveStepGoal, hcToggleSyncField,
  setFitnessGoal, setWeightGoal, setFitnessLevel, setWeekStartDay, setFastingDefault,
  saveReminderTime, setNotifToggle, saveStreakAlertTime, toggleEquipment, saveBandWeights,
  savePlateSetup, savePlateCounts, resetPlateSetup, setShowPlateHints, setAutoWarmupRamp,
  setKeepAwake, setLivePR, setNotificationsEnabled,
  saveDumbbells, saveMachineStack, removeMachineStack,
  saveRestPeriods, applyRestPreset, setRestTimerEnabledSetting, setRestAlertSoundSetting,
  setRestAlertVolumeSetting, resetRestOverrides,
  openAvatarPicker, handleAvatarFile,
  selectAutomaticBackupFolder, backupNow, turnOffAutomaticBackup,
} from './settings.js';
import { initAthleteProfile, renderAthleteProfile, handleProfileAction } from './athlete-profile.js';
import { initActivities, openActivities, closeActivities, closeActivityMenu, isActivitiesOpen, renderActivities, handleActivityAction, requestActivitiesBack } from './activities.js';
import { initCustomizeSheet } from './ui/customize-sheet.js';
import { initGpsTracker, startTracking, pauseTracking, resumeTracking, stopTracking, cancelTracking, onWorkoutTabActivated } from './gps-tracker.js';
import { renderRunMap } from './workout-map.js';
import { orderedLiftNames } from './workout-order.js';
import { isCompletedSet } from './set-utils.js';
import { setCalendarWeekStart, strengthDayStats } from './analytics/weekly-aggregate.js';
import { fromCanonicalWeight } from './metrics/weight-unit.js';
import { dateKey, todayKey, todayProgramDay, startOfProgramWeek, localDayKey, daysBetween, addDaysISO } from './dates.js';
import { resolveDateToSlot, resolveSlotDate } from './analytics/logged-days.js';
import { newRunSessionId, runDaySummary, upsertRunSession, findImportedRunSession } from './state/run-sessions.js';
import { FASTING_ACTIONS, handleFastingClickAction } from './fasting/fasting-actions.js';
import { initNotifications, requestNotificationPermission, requestRestAlertPermissions } from './notifications.js';
import { buildProgramSessionChoices } from './workout/program-session-picker.js';
import { buildActivityHistory, findUniqueActivity } from './activities/model.js';
import {
  clearActiveOneOffSession, createOneOffStrengthSession, activeOneOffSession,
} from './workout/one-off-session.js';
import { classifyPlannedSession } from './workout/completion-policy.js';
import { markSessionInProgress } from './workout/session-status.js';
import { initAutomaticBackups, checkDailyAutomaticBackup } from './portability/auto-backup.js';
import { buildRoutineFromSession, routineSourceWeek } from './routines/model.js';
import { shareSummaryCard, yearReviewShareRows } from './analytics/share-card.js';
import { buildYearInReview, yearReviewYear } from './brain/year-review.js';
import {
  createFolder, deleteFolder, ensureRoutines, findFolder, findRoutine, hasRoutineCapacity,
  MAX_ROUTINE_NOTE, MAX_ROUTINES, moveFolder, moveRoutineToFolder, orderedFolders, removeRoutine,
  renameFolder, restoreFolder, ROUTINE_CATEGORIES, routineCategoryLabel, setRoutineCategory,
  updateRoutineNote,
} from './routines/store.js';
import { showUndo } from './ui/undo-bar.js';

document.addEventListener('app:modules-changed', () => {
  try { hydrateCurrentView(); } catch (err) { console.warn('Module view refresh failed.', err); }
});

document.addEventListener('app:equipment-changed', () => {
  try { hydrateCurrentView(); } catch (err) { console.warn('Equipment view refresh failed.', err); }
});

let bootingIntoSettings = hasSettingsDeepLink();

/**
 * M1.3 — a failed local write rolls the store back synchronously. Reconcile
 * every derived visible surface, timer and PR side effect from the restored
 * canonical state so the screen can never keep showing an unpersisted change.
 */
document.addEventListener('app:state-save-failed', (event) => {
  try {
    clearPRAnnouncements();
    if (isRestTimerActive()) {
      const source = getRestSource();
      if (source) {
        const set = appState.weeks?.[source.weekKey]?.lifts?.[source.day]?.[source.liftName]?.[source.setIndex];
        if (!isCompletedSet(set)) dismissRestTimer();
      }
    }
    try { reconcileRestWorkoutSession(); } catch (err) { console.warn('Rest reconcile after failed save:', err); }
    // Targeted reconciliation: never replace an explicit open draft with a full
    // view render. The workout cockpit updates ticks/PR/stats in place (typed
    // row values and open pickers survive); an open wellness edit form keeps
    // its selections; other views repaint from the restored state.
    if (activeTab === 'workout') {
      reconcileWorkoutAfterRollback();
    } else if (activeTab === 'analytics') {
      const wellnessDraftOpen = !!document.querySelector('#wellnessFormSection .wellness-checkin-form');
      if (!wellnessDraftOpen && !bootingIntoSettings) hydrateCurrentView();
    } else if (!bootingIntoSettings) {
      hydrateCurrentView();
    }
    if (isActivitiesOpen()) renderActivities();
    document.dispatchEvent(new CustomEvent('app:state-rolled-back', { detail: event?.detail || null }));
  } catch (err) {
    console.warn('Failed to reconcile UI after state rollback:', err);
  }
});

document.addEventListener('app:storage-loaded', () => {
  try {
    // Calendar weeks (analytics, Home's rail, History, every "this week" total)
    // follow the athlete's week-start preference. Re-applied here so a boot,
    // an import/restore or a Settings change all land on the SAME week model
    // before anything re-renders. Program weeks are unaffected by design.
    setCalendarWeekStart(appState.settings?.weekStartDay);
    reconcileRestWorkoutSession();
    if (!bootingIntoSettings) hydrateCurrentView();
  } catch (err) {
    console.warn('UI Hydration pending full app initialization.', err);
  }
});

// Cross-tab settings sync writes through the registry instead of a setter, so
// the week-start projection is re-applied here too (and the visible surface
// repaints). Scoped to that one key: other settings have their own handlers.
document.addEventListener('settings:changed', (event) => {
  const keys = event.detail?.keys;
  if (!Array.isArray(keys)) return;
  try {
    // Theme/palette/text-size/motion are display-only: a change made in another
    // tab must repaint this one even when the value itself came from storage.
    applySyncedSettings(keys);
    if (keys.includes('weekStartDay')) {
      setCalendarWeekStart(appState.settings?.weekStartDay);
      hydrateCurrentView();
    }
    if (keys.some((key) => key === 'effortTrackingMode' || key === 'rateWarmupEffort' || key === 'completeSetOnEffort')) {
      try { renderWorkout(); } catch (err) { console.warn('Workout effort refresh failed:', err); }
    }
  } catch (err) {
    console.warn('Settings refresh failed after a settings sync.', err);
  }
});

document.addEventListener('onboarding:finished', () => {
  // Land on Home immediately so the Morning Briefing renders now and consumes
  // the _justOnboarded flag here — otherwise the welcome celebration fires
  // lazily on whatever Home render happens next (e.g. after the first workout),
  // stacking confetti over the session recap.
  try { switchGlobalAppTab('home'); } catch (err) { console.warn('Post-onboarding home landing failed.', err); }
});

document.addEventListener('app:library-updated', () => {
  try {
    updateLibraryState(appState);
    renderLibrary();
  } catch (err) {
    console.warn('Library render failed after builder closed.', err);
  }
});

document.addEventListener('app:navigate', (e) => {
  const target = e.detail?.target;
  if (!target) { devWarn('app:navigate fired with no detail.target — ignoring.', e.detail); return; }
  if (target === 'custom:today-summary') openTodaySummaryModal();
  else if (target === 'custom:fasting') openFastingDetail();
  else if (target === 'custom:settings') openSettings();
  else openAnalyticsView(target);
});

document.addEventListener('app:open-metric', (e) => {
  const metricId = e.detail?.metricId;
  if (!metricId) return;
  openAnalyticsView('running-metric', null, { entity: metricId });
});


function analyticsDestination(context) {
  let route = destinationById(`progress/${context}`);
  while (route?.module && !moduleEnabled(appState, route.module)) route = destinationById(route.parent);
  return route?.id.slice('progress/'.length) || 'hub';
}

function primaryLabel(tab = activeTab) {
  if (tab === 'analytics') return destinationById(`progress/${analyticsContext()}`)?.label || 'Progress';
  if (tab === 'workout') return destinationById(`train/${getTrainFace()}`)?.label || 'Train';
  if (tab === 'program') {
    const face = Object.entries({
      'plans/editor': 'builderViewContainer', 'plans/detail': 'programDetailScreen', 'plans/browse': 'plansBrowseScreen',
    }).find(([, id]) => document.getElementById(id)?.getClientRects().length);
    if (face) return destinationById(face[0]).label;
  }
  return destinationById(TAB_TARGETS[tab])?.label || 'Home';
}

function rememberPrimary(trigger) {
  const tab = activeTab;
  const root = trigger?.closest('#shellResume') ? document.getElementById('app-root') : document.getElementById(`view-${tab}`);
  const position = captureReturn(root, trigger);
  const analytics = tab === 'analytics' && captureAnalyticsPosition();
  const train = tab === 'workout' && {
    face: _trainFace, filters: _libraryFilters, name: _libraryDetailName, session: activeWorkoutTimerKey(),
    datedWorkoutPreview: _datedWorkoutPreview,
  };
  const plans = tab === 'program' && capturePlansPosition();
  return () => {
    if (analytics) {
      analytics();
      const available = analyticsDestination(analyticsContext());
      if (available !== analyticsContext()) setAnalyticsContext(available);
    }
    if (train) {
      _libraryFilters = train.filters;
      _libraryDetailName = train.name;
    }
    const trainFace = train?.face === 'cockpit' && train.session !== activeWorkoutTimerKey()
      ? 'landing' : train?.face;
    switchGlobalAppTab(tab, {
      resetScroll: false,
      trainFace,
      deferTrainDetail: train?.face === 'exercise',
      datedWorkoutPreview: trainFace === 'cockpit' && train.datedWorkoutPreview,
    });
    if (plans) plans();
    syncWorkoutResume();
    if (train?.face === 'library') void renderTrainLibrary().then(position);
    else if (train?.face === 'exercise') void renderTrainExerciseDetail().then(position);
    else position();
  };
}

function pushPrimary(owner, enter, trigger, { onBack, onForward, label = primaryLabel() } = {}) {
  refreshModalStack();
  const origin = rememberPrimary(trigger);
  let forward;
  pushNavigation({
    owner, label,
    back: () => { forward = rememberPrimary(); origin(); onBack?.(); },
    forward: () => { onForward?.(); if (forward) forward(); else enter(); },
  });
  enter();
  syncWorkoutResume();
}

function focusAnalyticsEntry() {
  const control = /** @type {HTMLElement|null} */ (document.querySelector('#view-analytics .subview-back-btn'));
  if (control?.getClientRects().length) control.focus({ preventScroll: true });
}

export function openAnalyticsView(context, scrollToId, contextOptions = {}) {
  const target = analyticsDestination(context);
  const enter = () => {
    setAnalyticsContext(target, {
      ...contextOptions,
      origin: contextOptions.origin || (contextOptions.parentContext ? undefined : (activeTab === 'home' ? 'home' : 'insights')),
    });
    switchGlobalAppTab('analytics');
    focusAnalyticsEntry();
  };
  pushPrimary('analytics', enter, contextOptions.trigger);
  // Optional deep-link to a sub-section (e.g. the rest-day mission → the wellness
  // check-in form, which otherwise sits several screens below the recovery hero).
  if (scrollToId) {
    setTimeout(() => {
      if (activeTab !== 'analytics' || analyticsContext() !== target) return;
      const section = document.getElementById(scrollToId);
      try { section?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
      if (section?.hasAttribute('tabindex')) section.focus({ preventScroll: true });
    }, 60);
  }
}

function syncWorkoutResume() {
  const strip = document.getElementById('shellResume');
  if (!strip) return;
  const progress = activeTab === 'analytics' && analyticsContext() === 'hub';
  const plans = activeTab === 'program' && document.getElementById('plansHome')?.style.display !== 'none'
    && document.getElementById('programLibraryScreen')?.style.display !== 'none';
  const timer = getWorkoutTimerSessionKey();
  const resumable = (timer && timer === activeWorkoutTimerKey()) || activeWorkoutSwitchStatus().unresolved;
  strip.hidden = !(progress || plans) || !resumable;
}

function syncPrimaryNavigation(targetViewID) {
  document.querySelectorAll('.nav-item[data-target]').forEach((item) => {
    const isActive = item.getAttribute('data-target') === targetViewID;
    item.classList.toggle('active', isActive);
    if (isActive) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
}

export function switchGlobalAppTab(targetViewID, options = {}) {
  // Profile is no longer a tab: it is a sub-page of the Settings route.
  if (targetViewID === 'profile') { openSettings('profile'); return; }
  if (document.documentElement.classList.contains('settings-route')) {
    closeSettings({ replaceHash: true });
  }
  if (activeTab === 'workout' && _trainFace === 'cockpit') dismissWorkoutSwipeRow();
  if (activeTab === 'workout' && _trainFace === 'cockpit' && !options.skipWorkoutCommit && !_datedWorkoutPreview) {
    try { commitWorkoutUIState(); } catch(e) { console.warn(e); }
  }
  
  document.querySelectorAll('.view-container').forEach(v => v.classList.remove('active'));
  
  setActiveTab(targetViewID);
  if (options.trainFace) setTrainFace(options.trainFace);
  if (targetViewID !== 'workout' || _trainFace !== 'cockpit' || options.datedWorkoutPreview != null) {
    _datedWorkoutPreview = targetViewID === 'workout' && _trainFace === 'cockpit' && options.datedWorkoutPreview === true;
  }
  // The wake lock belongs to the workout surface, not to the session clock:
  // leaving the cockpit must let the screen sleep even while a session is open.
  if (targetViewID !== 'workout') releaseWorkoutWakeLock();
  
  const targetPanel = document.getElementById('view-' + targetViewID);
  if (targetPanel) targetPanel.classList.add('active');
  
  syncPrimaryNavigation(targetViewID);
  
  if (!options.deferHydration) hydrateCurrentView({ deferTrainDetail: options.deferTrainDetail });
  syncWorkoutResume();
  if (options.resetScroll !== false) window.scrollTo(0, 0);
}

// Quick-start bottom sheet. The visible entry point lives in Train so planned
// and unplanned training no longer compete as separate global destinations.
function toggleQuickStart(show) {
  const sheet = document.getElementById('quickStartSheet');
  const back  = document.getElementById('quickStartBackdrop');
  if (sheet) sheet.classList.toggle('active', show);
  if (back)  back.classList.toggle('active', show);
}

/** Last session key the app reconciled, used to classify legacy snapshots. */
let _lastReconciledSessionKey = null;

/**
 * A rest belongs to the workout identity that started it, not to a weekday
 * string. Compare the timer's stored workoutSessionKey with the app's current
 * activeWorkoutTimerKey; a changed week, activation, one-off or day clears the
 * dock, persisted end and native mirror. Tabs and the same session leave it.
 *
 * Legacy snapshots have no key. Their ownership is unknown: suppress their next
 * context, preserve them until an explicit session change is observed, and
 * dismiss them when that change is genuinely different.
 *
 * @param {{ previousKey?: string|null, nextKey?: string|null }} [change]
 */
function reconcileRestWorkoutSession(change = {}) {
  const currentKey = change.nextKey ?? activeWorkoutTimerKey();
  const previousKey = change.previousKey ?? _lastReconciledSessionKey;
  _lastReconciledSessionKey = currentKey;
  if (!isRestTimerActive()) return;
  if (!restHasKnownSession()) {
    if (previousKey && currentKey && String(previousKey) !== String(currentKey)) dismissRestTimer();
    return;
  }
  if (!restBelongsToSession(currentKey)) dismissRestTimer();
}

/** Change selectedDay and reconcile any rest against the new session. */
function setSelectedDayReconciled(day) {
  const previousKey = activeWorkoutTimerKey();
  setSelectedDay(day);
  reconcileRestWorkoutSession({ previousKey, nextKey: activeWorkoutTimerKey() });
}

export function setCockpitActiveDay(dayKey) {
  // Only commit live cockpit inputs when the cockpit is actually on screen.
  // Opening a session from the Train landing used to commit the hidden
  // cockpit's blank scaffolding, which marked the day in_progress before the
  // athlete had even started it.
  const cockpit = document.getElementById('trainCockpit');
  const cockpitVisible = !!cockpit && !cockpit.hidden;
  if (activeTab === 'workout' && cockpitVisible) {
    if (!_datedWorkoutPreview) {
      try { commitWorkoutUIState(); } catch(e) { console.warn(e); }
    }
    _datedWorkoutPreview = false;
  }
  const previousKey = activeWorkoutTimerKey();
  setSelectedDay(dayKey);
  reconcileRestWorkoutSession({ previousKey, nextKey: activeWorkoutTimerKey() });
  document.querySelectorAll('#cockpitDaySelectorBar .day-pill').forEach(p => {
    p.classList.toggle('active', p.getAttribute('data-day') === dayKey);
  });
  if (activeTab === 'workout') safeRenderExecution(renderWorkout, "Workout View Render");
}

// Which face of Train is showing. The landing is the default entry; the
// cockpit opens on an explicit action (or when a caller launches straight into
// logging, e.g. Home's "Start workout"). Reset to the landing whenever Train is
// entered from the nav, so the tab always answers "what am I doing today?"
// before it answers "log this set".
let _trainFace = 'landing';
// The dated week preview stays observational until cockpit input or Start.
let _datedWorkoutPreview = false;

export function setTrainFace(face) {
  _trainFace = face === 'cockpit' ? 'cockpit'
    : face === 'library' ? 'library'
      : face === 'exercise' ? 'exercise'
        : 'landing';
  applyTrainFace();
}

export function getTrainFace() { return _trainFace; }

// ── Exercise library (roadmap §25 / EX1) ────────────────────────────────────
// Search, filters and the page live here rather than in the view, so a repaint
// (a star, a Create) keeps the athlete's place. Back to Train resets them.
// Loaded on demand: the library is not on the boot path, and a static import
// made the whole screen part of every start. The shape is the same one
// `emptyLibraryFilters()` returns; the view validates what it is given.
let _libraryFilters = { query: '', category: '', equipment: '', muscleGroup: '', page: 1 };
let _libraryModule = null;
// The pushed detail face. Its name survives a repaint (Back to Exercises, or a
// tab re-entry) so the screen can be rebuilt without a second navigation.
let _libraryDetailName = '';
let _libraryDetailModule = null;

async function libraryModule() {
  _libraryModule ||= await import('./exercises/view-library.js');
  return _libraryModule;
}

async function libraryDetailModule() {
  _libraryDetailModule ||= await import('./exercises/view-library-detail.js');
  return _libraryDetailModule;
}

function resetLibraryFilters() {
  _libraryFilters = { query: '', category: '', equipment: '', muscleGroup: '', page: 1 };
}

async function renderTrainLibrary() {
  const screen = document.getElementById('trainLibraryScreen');
  if (!screen) return;
  const { paintLibrary } = await libraryModule();
  paintLibrary(screen, appState, _libraryFilters);
  const label = `Back to ${navigationOrigin('train-library') || 'Train'}`;
  const back = screen.querySelector('[data-action="back-to-train-landing"]');
  back?.setAttribute('aria-label', label);
  const text = back?.querySelector('.subview-back-label');
  if (text) text.textContent = label;
  paintIcons(screen);
}

/**
 * Repaint only the count/rows/paging. Search and filter controls are left in
 * place so typing never loses the caret or dismisses the mobile keyboard.
 * @param {{ focusSelector?: string, focusName?: string }} [options]
 */
async function updateTrainLibrary(options = {}) {
  const screen = document.getElementById('trainLibraryScreen');
  if (!screen) return;
  const { updateLibrary } = await libraryModule();
  updateLibrary(screen, appState, _libraryFilters, options);
  paintIcons(screen);
}

export function openExerciseLibrary(trigger) {
  let picker = suspendManagedModal(trigger);
  if (!picker) {
    closeAddExerciseModal();
    closeSwapModal();
  }
  pushPrimary('train-library', () => {
    resetLibraryFilters();
    switchGlobalAppTab('workout', { trainFace: 'library' });
    void renderTrainLibrary().then(() => {
      if (activeTab === 'workout' && _trainFace === 'library') {
        document.getElementById('exLibSearch')?.focus({ preventScroll: true });
      }
    }).catch((error) => {
      console.warn('Could not open the exercise library.', error);
      showToast('Could not open the exercise library', true);
    });
  }, trigger, {
    label: picker?.label,
    onBack: () => picker?.resume(),
    onForward: () => { if (picker) picker = suspendManagedModal(document.activeElement); },
  });
}

async function renderTrainExerciseDetail() {
  const screen = document.getElementById('trainExerciseScreen');
  const name = _libraryDetailName;
  if (!screen || !name) return;
  const { paintLibraryDetail } = await libraryDetailModule();
  if (activeTab === 'workout' && _trainFace === 'exercise' && _libraryDetailName === name) {
    paintLibraryDetail(screen, appState, name);
  }
}

/**
 * Open the pushed exercise detail from a library row. The library's filters and
 * page stay exactly as they were, so Back returns to the list the athlete left
 * rather than to a fresh screen.
 * @param {string} name
 */
export function openLibraryExerciseDetail(name, trigger) {
  const wanted = String(name || '').trim();
  if (!wanted) return;
  pushPrimary('train-exercise', () => {
    _libraryDetailName = wanted;
    switchGlobalAppTab('workout', { trainFace: 'exercise', deferTrainDetail: true });
    void renderTrainExerciseDetail().then(() => {
      if (activeTab === 'workout' && _trainFace === 'exercise' && _libraryDetailName === wanted) {
        document.querySelector('#trainExerciseScreen [data-action="back-to-exercise-library"]')
          ?.focus({ preventScroll: true });
      }
    }).catch((error) => {
      console.warn('Could not open the exercise detail.', error);
      showToast('Could not open that exercise', true);
    });
  }, trigger);
}

/** Back from the detail to the list, with focus on the row that was opened. */
async function backToExerciseLibrary() {
  const name = _libraryDetailName;
  setTrainFace('library');
  try {
    await renderTrainLibrary();
    const screen = document.getElementById('trainLibraryScreen');
    const row = screen && [...screen.querySelectorAll('[data-action="open-exercise-detail"][data-exname]')]
      .find((node) => node.getAttribute('data-exname') === name);
    if (row instanceof HTMLElement) row.focus({ preventScroll: true });
    else document.getElementById('exLibSearch')?.focus({ preventScroll: true });
  } catch (error) {
    console.warn('Could not return to the exercise library.', error);
    showToast('Could not return to the exercise library', true);
  }
}

/** Create the exercise typed into the library's own input. */
async function createLibraryExercise() {
  const input = /** @type {HTMLInputElement|null} */ (document.getElementById('exLibNewName'));
  const plan = saveNewCustomExerciseToLibrary(input?.value || '');
  if (!plan.ok) {
    if (plan.reason === 'empty') showToast('Give the exercise a name', true);
    else if (plan.reason === 'catalogue') showToast(`“${plan.name}” is already in the library`, true);
    else if (plan.reason === 'duplicate') showToast(`“${plan.name}” is already in your exercises`, true);
    return;
  }
  if (input) input.value = '';
  const hadFilters = Boolean(_libraryFilters.query.trim() || _libraryFilters.category
    || _libraryFilters.equipment || _libraryFilters.muscleGroup);
  resetLibraryFilters();
  if (hadFilters) {
    await renderTrainLibrary();
    const screen = document.getElementById('trainLibraryScreen');
    const row = screen && [...screen.querySelectorAll('[data-action="open-exercise-detail"][data-exname]')]
      .find((node) => node.getAttribute('data-exname') === plan.name);
    row?.focus();
  } else {
    await updateTrainLibrary({ focusName: plan.name });
  }
  showToast(`“${plan.name}” added to your exercises`);
}

function applyTrainFace() {
  const landing = document.getElementById('trainLanding');
  const cockpit = document.getElementById('trainCockpit');
  const library = document.getElementById('trainLibraryScreen');
  const exercise = document.getElementById('trainExerciseScreen');
  if (!landing || !cockpit) return;
  landing.hidden = _trainFace !== 'landing';
  cockpit.hidden = _trainFace !== 'cockpit';
  if (library) library.hidden = _trainFace !== 'library';
  if (exercise) exercise.hidden = _trainFace !== 'exercise';
}

function renderTrainLandingView() {
  const container = document.getElementById('trainLanding');
  if (!container) return;
  const program = getProgramById(appState.activeProgramId);
  const dayKey = scheduledDayForDate(appState, program, todayKey())?.day || _todayProgramDay();
  const model = computeDashboardModel(appState, DEFAULT_DAYS, program, dayKey);
  const weekUi = getWeekPanelUi('train', todayKey());
  renderTrainLanding(container, buildTrainLanding({
    state: appState,
    program,
    model,
    weekOffset: weekUi.offset,
    selectedDate: weekUi.selectedDate,
    programLookup: (id) => getProgramById(id),
  }));
  paintIcons(container);
}

export function launchActiveWorkoutCockpit(trigger, previewDay = null) {
  const enter = () => {
    if (previewDay) setCockpitActiveDay(previewDay);
    switchGlobalAppTab('workout', { trainFace: 'cockpit', datedWorkoutPreview: !!previewDay });
    const back = document.querySelector('#trainCockpit [data-action="back-to-train-landing"]');
    const label = `Back to ${navigationOrigin('cockpit') || 'Train'}`;
    back?.setAttribute('aria-label', label);
    const text = back?.querySelector('.subview-back-label');
    if (text) text.textContent = label;
  };
  if (activeTab === 'workout' && _trainFace === 'cockpit') enter();
  else pushPrimary('cockpit', enter, trigger);
  if (!previewDay) setCockpitActiveDay(selectedDay);
}

/**
 * The ONE tap that turns "a workout is open" into "a session is running".
 *
 * The cockpit's own Start button and every programmatic start (a routine) must
 * run this same sequence: start the session clock for the active session key,
 * redraw so the Start CTA is replaced by the sticky active header, and bring the
 * first exercise into view. `startWorkoutTimer` alone is not enough — the very
 * next workspace render re-evaluates the CTA, so the clock key has to be bound
 * before that render happens.
 */
export function beginActiveWorkoutSession() {
  _datedWorkoutPreview = false;
  startWorkoutTimer(activeWorkoutTimerKey());
  try { renderWorkout(); } catch (err) { console.warn(err); }
  try { scrollCockpitToActiveExercise(); } catch (_) { /* best-effort */ }
}

// Was a local, timezone-naive copy of the same lookup; `todayProgramDay`
// (js/dates.js) resolves the calendar day first, which is what the rest of the
// app does.
const _todayProgramDay = () => todayProgramDay();

export function openProgramWorkoutPicker() {
  const sheet = document.getElementById('programWorkoutPicker');
  const backdrop = document.getElementById('programWorkoutPickerBackdrop');
  const list = document.getElementById('programWorkoutPickerList');
  const program = getProgramById(appState.activeProgramId);
  if (!sheet || !list) return;
  const title = document.getElementById('programWorkoutPickerTitle');
  if (title) title.textContent = 'Choose a workout';
  const choices = program ? buildProgramSessionChoices(appState, program, _todayProgramDay()) : [];
  const programmed = program
    ? `<div class="program-workout-picker__section-label">Programmed this week</div>` + (choices.map((choice) => {
      const status = choice.status === 'complete'
        ? `Completed${choice.moved ? ` ${escapeHtml(choice.performedLabel)}` : ''}`
        : choice.status === 'partial' ? 'In progress'
        : choice.isToday ? "Today's plan" : 'Planned this week';
      return `<button class="program-workout-choice${choice.isToday ? ' program-workout-choice--today' : ''}" data-action="select-program-workout" data-day="${choice.day}">
      <span class="program-workout-choice__day">${escapeHtml(String(choice.dayLabel).slice(0, 3))}</span>
      <span class="program-workout-choice__main">
        <strong>${escapeHtml(choice.title)}</strong>
        <span>${escapeHtml(choice.sessionLabel)} · ${escapeHtml(status)}</span>
      </span>
      <span class="program-workout-choice__chev" aria-hidden="true">›</span>
    </button>`;
    }).join('') || '<p class="program-workout-picker-empty">No programmed sessions are available this week.</p>')
    : '<p class="program-workout-picker-empty">No active plan yet. Start an empty workout, copy a past workout, or choose a plan in Plans.</p>';
  list.innerHTML = `<div class="program-workout-picker__quick">
    <button class="program-workout-choice" data-action="start-empty-workout">
      <span class="program-workout-choice__day" aria-hidden="true">${svgIcon('plus', { size: 18 })}</span>
      <span class="program-workout-choice__main"><strong>Empty workout</strong><span>Build a one-off strength session</span></span>
      <span class="program-workout-choice__chev" aria-hidden="true">›</span>
    </button>
    <button class="program-workout-choice" data-action="show-copy-workouts">
      <span class="program-workout-choice__day" aria-hidden="true">${svgIcon('copy', { size: 18 })}</span>
      <span class="program-workout-choice__main"><strong>Copy past workout</strong><span>Reuse exercises, weights and reps</span></span>
      <span class="program-workout-choice__chev" aria-hidden="true">›</span>
    </button>
  </div>` + programmed;
  sheet.classList.add('active');
  backdrop?.classList.add('active');
  openManagedModal(sheet, { initialFocus: '.program-workout-choice' });
}

export function closeProgramWorkoutPicker() {
  const sheet = document.getElementById('programWorkoutPicker');
  document.getElementById('programWorkoutPickerBackdrop')?.classList.remove('active');
  sheet?.classList.remove('active');
  closeManagedModal(sheet);
}

export async function selectProgramWorkout(day) {
  if (!day) return false;
  const previousKey = activeWorkoutTimerKey();
  clearActiveOneOffSession(appState);
  const saved = await saveStateToLocalStorage(true);
  if (saved === false) return false;
  closeProgramWorkoutPicker();
  setCockpitActiveDay(day);
  // Reconcile once more with the pre-clear identity, so a legacy rest on a
  // one-off cannot survive by matching only the post-clear programme key.
  reconcileRestWorkoutSession({ previousKey, nextKey: activeWorkoutTimerKey() });
  launchActiveWorkoutCockpit();
  return true;
}

/** A dated week-panel preview must still resolve to the same available slot. */
function openScheduledWorkout(day, date, trigger) {
  const today = todayKey();
  const program = getProgramById(appState.activeProgramId);
  const scheduled = scheduledDayForDate(appState, program, date);
  const week = appState.weeks?.[appState.currentWeek];
  const stamped = localDayKey(week?.dates?.[day]);
  const planned = classifyPlannedSession(program?.days?.[day]);
  if (date < today || scheduled?.day !== day || !week || (stamped && stamped !== date)
    || (planned.hasRun && !planned.hasGym && !moduleEnabled(appState, 'running'))) {
    showToast('That scheduled session is unavailable', true);
    return;
  }
  if (activeOneOffSession(appState) || Object.entries(week.sessionStatus || {}).some(([slot, status]) =>
    slot !== day && status === 'in_progress')) {
    showToast('Finish or discard your active workout first', true);
    return;
  }
  launchActiveWorkoutCockpit(trigger, day);
}

/** Home's explicit Start enters the same live strength session as the cockpit
 * Start button, without a second confirmation or a new timer owner. No day is
 * supplied when resuming a one-off; never clear that session or its clock. */
export async function startHomeWorkout(day) {
  if (!day || activeOneOffSession(appState)) {
    launchActiveWorkoutCockpit();
    return;
  }
  const entered = await selectProgramWorkout(day);
  if (!entered) return;
  const week = appState.weeks?.[appState.currentWeek];
  const blueprint = getProgramById(appState.activeProgramId)?.days?.[day];
  const date = todayKey();
  // A frozen past slot or a run-only day must not be stamped or started as
  // today's strength work. Its existing cockpit remains available to inspect.
  if (!blueprint?.lifts?.length || !week || (week.dates?.[day] && week.dates[day] !== date)) return;
  if (!markSessionInProgress(week, day)) return;
  (week.dates ||= {})[day] = date;
  const saved = await saveStateToLocalStorage(true);
  if (saved === false) return;
  beginActiveWorkoutSession();
}

export async function startEmptyWorkout() {
  const session = createOneOffStrengthSession(appState);
  const saved = await saveStateToLocalStorage(true);
  if (saved === false) return;
  setSelectedDay(session.day);
  closeProgramWorkoutPicker();
  launchActiveWorkoutCockpit();
}

/** G3: a one-off session stamped with a chosen past date, never the plan. */
export async function startBackdatedSession(dateISO) {
  const noon = backdatedNoon(dateISO);
  if (!noon) return;
  const session = createOneOffStrengthSession(appState, { now: noon, title: 'Logged session' });
  setSelectedDay(session.day);
  const saved = await saveStateToLocalStorage(true);
  if (saved === false) return;
  if (isActivitiesOpen()) closeActivities({ force: true, restoreFocus: false });
  closeProgramWorkoutPicker();
  launchActiveWorkoutCockpit();
}

export function showCopyWorkouts() {
  const list = document.getElementById('programWorkoutPickerList');
  const title = document.getElementById('programWorkoutPickerTitle');
  if (!list) return;
  const rows = buildActivityHistory(appState).filter((row) => row.kind === 'strength').slice(0, 20);
  if (title) title.textContent = 'Copy past workout';
  list.innerHTML = `<button class="program-workout-picker__back" data-action="show-program-workouts">← Choose workout</button>
    ${rows.length ? rows.map((row) => `<button class="program-workout-choice" data-action="copy-past-workout" data-activity-id="${escapeHtml(row.id)}" data-week="${escapeHtml(row.week)}" data-day="${escapeHtml(row.day)}">
      <span class="program-workout-choice__day">${escapeHtml(row.localDate ? new Date(`${row.localDate}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : 'Past')}</span>
      <span class="program-workout-choice__main"><strong>${escapeHtml(row.title)}</strong><span>${escapeHtml(row.subtitle || row.dateLabel)} · ${row.workingSets || 0} ${plural(row.workingSets || 0, 'set')}</span></span>
      <span class="program-workout-choice__chev" aria-hidden="true">›</span>
    </button>`).join('') : '<p class="program-workout-picker-empty">Complete a strength workout first, then it can be copied here.</p>'}`;
}

export function copyPastWorkout(activityId, slot) {
  // The copy can be launched from History's detail view or the workout picker;
  // History must be fully dismissed either way or it covers the cockpit.
  const row = findUniqueActivity(buildActivityHistory(appState), activityId, slot);
  const sourceWeek = row && appState.weeks?.[row.week];
  if (row?.kind !== 'strength' || !sourceWeek) { showToast('That workout could not be found', true); return; }
  if (isActivitiesOpen()) closeActivities({ force: true, restoreFocus: false });
  const sourceTitle = row.title === 'Strength Workout' ? row.subtitle || 'Workout' : row.title;
  const session = createOneOffStrengthSession(appState, {
    kind: 'copy', title: `Copy of ${sourceTitle}`, sourceWeek, sourceDay: row.day,
    sourceActivityId: row.id,
  });
  setSelectedDay(session.day);
  saveStateToLocalStorage(true);
  closeProgramWorkoutPicker();
  launchActiveWorkoutCockpit();
}

// Save a finished strength session as a reusable ROUTINE. A routine is a session
// template, not a programme: it is appended to its own root array (never
// customPrograms), writes no week slot, and leaves the active programme and all
// logged history exactly where they are. History stays open behind the prompt.
export async function saveActivityAsRoutine(activityId, slot) {
  closeActivityMenu();

  if (!hasRoutineCapacity(appState)) {
    showToast(`Your routine library is full (${MAX_ROUTINES}). Delete a routine to save another.`, true);
    return;
  }

  const row = findUniqueActivity(buildActivityHistory(appState), activityId, slot);
  const sourceWeek = row && appState.weeks?.[row.week];
  if (row?.kind !== 'strength' || !sourceWeek) { showToast('That workout could not be found', true); return; }

  // Suggest the program day's real name ("Push A") rather than the generic
  // "Strength Workout" fallback, then let the athlete name it.
  const programTitle = getProgramById(sourceWeek.programId || null)?.days?.[row.day]?.title;
  const suggested = row.title !== 'Strength Workout'
    ? row.title
    : (programTitle && programTitle !== 'Rest' ? programTitle : 'My routine');
  const name = await textPromptModal({
    title: 'Save as routine',
    message: 'Keeps this session’s exercises, sets, loads and rest. It is saved to your routine library; your program and logged history stay unchanged.',
    label: 'Routine name',
    value: suggested,
    maxLength: 60,
    confirmLabel: 'Save routine',
  });
  if (name == null) return;
  if (!name) { showToast('A routine needs a name', true); return; }

  const routine = buildRoutineFromSession(appState, sourceWeek, row.day, {
    name, activityId: row.id,
  });
  if (!routine) { showToast('This workout has no completed working sets to save', true); return; }

  ensureRoutines(appState);
  appState.routines.push(routine);
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    // Never claim a save that did not reach the device: drop it from memory too,
    // so no later render can show a routine a reload would not have.
    removeRoutine(appState, routine.id);
    showToast('The routine could not be saved', true);
    return;
  }
  showToast(`“${routine.name}” saved to your routine library`);
  showUndo('Routine saved', async () => {
    const removed = removeRoutine(appState, routine.id);
    const undone = await saveStateToLocalStorage(true);
    if (removed && !undone) {
      // The device still holds it; put it back so memory and disk agree.
      appState.routines.push(removed);
      showToast('The routine could not be removed', true);
      return;
    }
    showToast('Routine removed');
  }, () => {});
}

// ── Routine library actions ──────────────────────────────────────────────────
//
// A routine is a SESSION template. Starting one copies its source week into an
// ordinary one-off session and opens the cockpit; it never activates a program,
// never reseeds a week and never touches activeProgramId/currentWeek.

export async function startRoutine(routineId) {
  const routine = findRoutine(appState, routineId);
  if (!routine) { showToast('That routine could not be found', true); return; }
  // One live workout owns the session clock and its one-off week. Starting a
  // routine here would bind the timer to a new key and leave the old session
  // orphaned, so refuse and offer the session that is already open. Never
  // auto-discard — only an explicit Finish/Discard in that session may end it.
  const activeOneOff = activeOneOffSession(appState);
  if (activeOneOff || activeWorkoutSwitchStatus()?.unresolved) {
    const resume = await confirmModal({
      title: 'A workout is already open',
      message: 'Finish or discard it before starting a routine. Your current session has not been changed.',
      confirmLabel: 'Resume workout',
      cancelLabel: 'Not now',
    });
    if (resume) launchActiveWorkoutCockpit();
    return;
  }
  const { sourceWeek, sourceDay } = routineSourceWeek(routine);
  const lifts = sourceDay ? sourceWeek.lifts?.[sourceDay] || {} : {};
  if (!sourceDay || !Object.keys(lifts).length) {
    showToast('This routine has no exercises to start', true);
    return;
  }
  const session = createOneOffStrengthSession(appState, {
    kind: 'copy', title: routine.name, sourceWeek, sourceDay,
    sourceRoutineId: routine.id,
  });
  setSelectedDay(session.day);
  // Start means START: the copied session is opened in progress, with the same
  // one-tap sequence the cockpit's Start button uses, so the athlete never lands
  // on a second "Start Workout" gate. The programme and its weeks are untouched;
  // the only new week key is this one-off session.
  markSessionInProgress(session.week, session.day);
  saveStateToLocalStorage(true);
  launchActiveWorkoutCockpit();
  beginActiveWorkoutSession();
}

export async function renameRoutine(routineId) {
  const routine = findRoutine(appState, routineId);
  if (!routine) { showToast('That routine could not be found', true); return; }
  const previousName = String(routine.name || '');
  const name = await textPromptModal({
    title: 'Rename routine',
    message: 'The saved exercises, sets and loads stay exactly as they are.',
    label: 'Routine name',
    value: previousName,
    maxLength: 60,
    confirmLabel: 'Save name',
  });
  if (name == null) return;
  if (!name) { showToast('A routine needs a name', true); return; }
  if (name === previousName) return;

  const dayKeys = routine.days && typeof routine.days === 'object' ? Object.keys(routine.days) : [];
  const previousTitles = dayKeys.map((day) => routine.days[day]?.title);
  const previousUpdatedAt = routine.updatedAt;
  routine.name = name;
  routine.updatedAt = new Date().toISOString();
  // The day title was seeded from the routine name; keep the two in step only
  // where it still matched, so a deliberately different day title survives.
  dayKeys.forEach((day) => {
    if (routine.days[day]?.title === previousName) routine.days[day].title = name;
  });

  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    routine.name = previousName;
    routine.updatedAt = previousUpdatedAt;
    dayKeys.forEach((day, index) => { routine.days[day].title = previousTitles[index]; });
    showToast('The routine could not be renamed', true);
    return;
  }
  renderLibrary();
  showToast('Routine renamed');
}

/**
 * Edit the routine's private note. The note is preparation context: it is
 * shown above the exercises when this routine is started, read by reference
 * from the library, and never copied into logged history.
 */
export async function editRoutineNote(routineId) {
  const routine = findRoutine(appState, routineId);
  if (!routine) { showToast('That routine could not be found', true); return; }
  const previousNote = String(routine.note || '');
  const previousUpdatedAt = routine.updatedAt;
  const note = await multilineTextPromptModal({
    title: 'Routine note',
    message: 'Shown above the exercises when you start this routine. It stays in the routine and is never copied into logged history.',
    label: 'Routine note',
    placeholder: 'Setup, focus, a reminder for next time…',
    value: previousNote,
    maxLength: MAX_ROUTINE_NOTE,
    confirmLabel: 'Save note',
  });
  if (note == null) return;
  if (note === previousNote) return;

  if (!updateRoutineNote(appState, routineId, note)) {
    showToast('The routine note could not be saved', true);
    return;
  }
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    // Rollback, exactly like a rename: never claim a save the device rejected.
    if (previousNote) routine.note = previousNote;
    else delete routine.note;
    routine.updatedAt = previousUpdatedAt;
    showToast('The routine note could not be saved', true);
    return;
  }
  renderLibrary();
  showToast(note ? 'Routine note saved' : 'Routine note cleared');
}

export async function deleteRoutine(routineId) {
  const routine = findRoutine(appState, routineId);
  if (!routine) { showToast('That routine could not be found', true); return; }
  const confirmed = await confirmModal({
    title: `Delete “${routine.name}”?`,
    message: 'The routine leaves your library. Logged training, your program and this week stay untouched.',
    confirmLabel: 'Delete routine',
    danger: true,
  });
  if (!confirmed) return;

  const index = appState.routines.findIndex((entry) => entry?.id === routineId);
  const removed = removeRoutine(appState, routineId);
  if (!removed) { renderLibrary(); return; }
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    appState.routines.splice(Math.max(0, index), 0, removed);
    showToast('The routine could not be deleted', true);
    return;
  }
  renderLibrary();
  showUndo('Routine deleted', async () => {
    appState.routines.splice(Math.min(Math.max(0, index), appState.routines.length), 0, removed);
    const restored = await saveStateToLocalStorage(true);
    renderLibrary();
    showToast(restored ? 'Routine restored' : 'The routine could not be restored', !restored);
  }, () => {});
}

// ── Routine folders ──────────────────────────────────────────────────────────
//
// Folders are organisation only. Deleting one moves its routines to Unfiled and
// never deletes a routine; no folder action reads or writes state.weeks.

let _routineFolderRoutineId = null;
let _routineCategoryRoutineId = null;

export async function createRoutineFolder() {
  const name = await textPromptModal({
    title: 'New folder',
    message: 'Folders organise routines. Deleting a folder moves its routines to Unfiled — it never deletes them.',
    label: 'Folder name',
    placeholder: 'Travel, Home, …',
    maxLength: 40,
    confirmLabel: 'Create folder',
  });
  if (name == null) return;
  if (!name) { showToast('A folder needs a name', true); return; }
  const folder = createFolder(appState, name);
  if (!folder) { showToast('The folder could not be created', true); return; }
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    appState.libraryFolders = appState.libraryFolders.filter((entry) => entry?.id !== folder.id);
    showToast('The folder could not be saved', true);
    return;
  }
  renderLibrary();
  showToast(`Folder “${folder.name}” created`);
}

export async function renameRoutineFolder(folderId) {
  const folder = findFolder(appState, folderId);
  if (!folder) { showToast('That folder could not be found', true); return; }
  const previousName = String(folder.name || '');
  const name = await textPromptModal({
    title: 'Rename folder',
    label: 'Folder name',
    value: previousName,
    maxLength: 40,
    confirmLabel: 'Save name',
  });
  if (name == null) return;
  if (!name) { showToast('A folder needs a name', true); return; }
  if (name === previousName) return;
  if (!renameFolder(appState, folderId, name)) {
    showToast('That folder could not be renamed', true);
    return;
  }
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    folder.name = previousName;
    showToast('The folder could not be renamed', true);
    return;
  }
  renderLibrary();
  showToast('Folder renamed');
}

export async function deleteRoutineFolder(folderId) {
  const folder = findFolder(appState, folderId);
  if (!folder) { showToast('That folder could not be found', true); return; }
  const count = (appState.routines || []).filter((routine) => routine?.folderId === folderId).length;
  const confirmed = await confirmModal({
    title: `Delete “${folder.name}”?`,
    message: count
      ? `${count} routine${count === 1 ? '' : 's'} will move to Unfiled and stay in your library. Logged training is untouched.`
      : 'The empty folder is removed. Logged training is untouched.',
    confirmLabel: 'Delete folder',
    danger: true,
  });
  if (!confirmed) return;

  const snapshot = deleteFolder(appState, folderId);
  if (!snapshot) return;
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    restoreFolder(appState, snapshot);
    showToast('The folder could not be deleted', true);
    return;
  }
  renderLibrary();
  showUndo('Folder deleted', async () => {
    restoreFolder(appState, snapshot);
    const restored = await saveStateToLocalStorage(true);
    renderLibrary();
    showToast(restored ? 'Folder restored' : 'The folder could not be restored', !restored);
  }, () => {});
}

export async function moveRoutineFolder(folderId, direction) {
  if (!moveFolder(appState, folderId, direction)) return;
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    moveFolder(appState, folderId, Number(direction) === -1 ? 1 : -1);
    showToast('The folder order could not be saved', true);
    return;
  }
  renderLibrary();
}

function renderRoutineFolderChoices(routine) {
  const list = document.getElementById('routineFolderList');
  if (!list) return;
  const folders = orderedFolders(appState);
  // The library files an unknown folderId under Unfiled, so the sheet must use
  // the same valid-id set for both the current marker and the counts.
  const validIds = new Set(folders.map((folder) => folder.id));
  const bucketOf = (entry) => (entry?.folderId && validIds.has(entry.folderId) ? entry.folderId : null);
  const current = bucketOf(routine);
  const countIn = (folderId) => (appState.routines || [])
    .filter((entry) => bucketOf(entry) === folderId).length;
  const choices = [{ id: null, name: 'Unfiled' }, ...folders];
  // Folder names are athlete input; escape every one before it reaches HTML.
  list.innerHTML = choices.map((folder) => {
    const id = folder.id == null ? null : folder.id;
    const isCurrent = current === id;
    const count = countIn(id);
    return `<button type="button" class="program-workout-choice routine-folder-choice${isCurrent ? ' is-current' : ''}"
        data-action="choose-routine-folder" data-folder-id="${escapeHtml(id == null ? '' : String(id))}"
        aria-pressed="${isCurrent}">
      <span class="program-workout-choice__day" aria-hidden="true">${id == null ? '—' : svgIcon('folder', { size: 18 })}</span>
      <span class="program-workout-choice__main">
        <strong>${escapeHtml(String(folder.name || ''))}</strong>
        <span>${count} routine${count === 1 ? '' : 's'}</span>
      </span>
      <span class="program-workout-choice__chev" aria-hidden="true">${isCurrent ? '✓' : '›'}</span>
    </button>`;
  }).join('');
}

export function openRoutineFolderSheet(routineId) {
  const routine = findRoutine(appState, routineId);
  if (!routine) { showToast('That routine could not be found', true); return; }
  const sheet = document.getElementById('routineFolderSheet');
  const backdrop = document.getElementById('routineFolderBackdrop');
  if (!sheet || !backdrop) return;
  _routineFolderRoutineId = routineId;
  renderRoutineFolderChoices(routine);
  sheet.classList.add('active');
  backdrop.classList.add('active');
  openManagedModal(sheet, { initialFocus: '.routine-folder-choice' });
}

export function closeRoutineFolderSheet() {
  const sheet = document.getElementById('routineFolderSheet');
  const backdrop = document.getElementById('routineFolderBackdrop');
  sheet?.classList.remove('active');
  backdrop?.classList.remove('active');
  if (sheet) closeManagedModal(sheet);
  _routineFolderRoutineId = null;
}

// ── Routine categories ───────────────────────────────────────────────────────
//
// A category is optional metadata for finding a routine again. It never changes
// the session, the folder, the programme or logged training.

function renderRoutineCategoryChoices(routine) {
  const list = document.getElementById('routineCategoryList');
  if (!list) return;
  const current = routine?.category || null;
  const countIn = (category) => (appState.routines || [])
    .filter((entry) => (entry?.category || null) === category).length;
  const choices = [{ id: null, label: 'No category' }, ...ROUTINE_CATEGORIES];
  list.innerHTML = choices.map((choice) => {
    const id = choice.id == null ? null : choice.id;
    const isCurrent = current === id;
    const count = countIn(id);
    return `<button type="button" class="program-workout-choice routine-folder-choice${isCurrent ? ' is-current' : ''}"
        data-action="choose-routine-category" data-category="${escapeHtml(id == null ? '' : String(id))}"
        aria-pressed="${isCurrent}">
      <span class="program-workout-choice__day" aria-hidden="true">${id == null ? '—' : svgIcon('tag', { size: 18 })}</span>
      <span class="program-workout-choice__main">
        <strong>${escapeHtml(String(choice.label || ''))}</strong>
        <span>${count} routine${count === 1 ? '' : 's'}</span>
      </span>
      <span class="program-workout-choice__chev" aria-hidden="true">${isCurrent ? '✓' : '›'}</span>
    </button>`;
  }).join('');
}

export function openRoutineCategorySheet(routineId) {
  const routine = findRoutine(appState, routineId);
  if (!routine) { showToast('That routine could not be found', true); return; }
  const sheet = document.getElementById('routineCategorySheet');
  const backdrop = document.getElementById('routineCategoryBackdrop');
  if (!sheet || !backdrop) return;
  _routineCategoryRoutineId = routineId;
  renderRoutineCategoryChoices(routine);
  sheet.classList.add('active');
  backdrop.classList.add('active');
  openManagedModal(sheet, { initialFocus: '.routine-folder-choice' });
}

export function closeRoutineCategorySheet() {
  const sheet = document.getElementById('routineCategorySheet');
  const backdrop = document.getElementById('routineCategoryBackdrop');
  sheet?.classList.remove('active');
  backdrop?.classList.remove('active');
  if (sheet) closeManagedModal(sheet);
  _routineCategoryRoutineId = null;
}

export async function chooseRoutineCategory(category) {
  const routineId = _routineCategoryRoutineId;
  const routine = findRoutine(appState, routineId);
  if (!routine) { closeRoutineCategorySheet(); return; }
  const previous = routine.category || null;
  if (!setRoutineCategory(appState, routineId, category)) {
    closeRoutineCategorySheet();
    showToast('That routine could not be found', true);
    return;
  }
  const next = routine.category || null;
  if (next === previous) { closeRoutineCategorySheet(); return; }
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    setRoutineCategory(appState, routineId, previous);
    closeRoutineCategorySheet();
    showToast('The routine category could not be saved', true);
    return;
  }
  closeRoutineCategorySheet();
  renderLibrary();
  showToast(next ? `Category: ${routineCategoryLabel(next)}` : 'Category cleared');
}

/**
 * Share the Year in Review image. It rebuilds the SAME model the seasonal
 * section renders, so the card cannot claim a year or figure the screen lacks.
 */
async function shareYearReview() {
  const today = todayKey();
  const year = yearReviewYear(today);
  if (year == null) return;
  const review = buildYearInReview(appState, DEFAULT_DAYS, { year, today });
  if (!review.hasData) {
    showToast(`No sessions logged in ${year} yet`);
    return;
  }
  try {
    await shareSummaryCard(yearReviewShareRows(review, appState), {
      title: `${review.year} in review`,
      subtitle: review.rangeLabel,
      filename: `openhybrid-year-review-${review.year}.png`,
      caption: `My ${review.year} in review on openHybrid: ${review.totals.sessions} sessions, ${review.totals.workingSets} working sets, ${review.totals.prCount} e1RM PRs.`,
      toast: showToast,
      savedMessage: 'Year card saved',
    });
  } catch {
    showToast('Sharing unavailable on this device', true);
  }
}

export async function chooseRoutineFolder(folderId) {
  const routineId = _routineFolderRoutineId;
  const routine = findRoutine(appState, routineId);
  if (!routine) { closeRoutineFolderSheet(); return; }
  const targetId = folderId || null;
  const previousId = routine.folderId || null;
  if (targetId === previousId) { closeRoutineFolderSheet(); return; }
  if (!moveRoutineToFolder(appState, routineId, targetId)) {
    closeRoutineFolderSheet();
    showToast('That folder could not be found', true);
    return;
  }
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    moveRoutineToFolder(appState, routineId, previousId);
    closeRoutineFolderSheet();
    showToast('The routine could not be moved', true);
    return;
  }
  closeRoutineFolderSheet();
  renderLibrary();
  const folder = targetId ? findFolder(appState, targetId) : null;
  showToast(folder ? `Moved to “${folder.name}”` : 'Moved to Unfiled');
}

// Quick Start (from Home): begin a GPS walk/run untethered from the program on
// a clean, dedicated full-screen Activity tracker. Logs to TODAY's slot
// regardless of what today's plan prescribes, tagged walk/run. On finish the
// tracker persists the run and opens the session recap.
let _activityNavigation;

export function openActivityScreen(type) {
  const screen = document.getElementById('activityScreen');
  const title  = document.getElementById('activityTitle');
  if (title) title.textContent = type === 'walk' ? 'Walk' : 'Run';
  if (!screen) return;
  if (!isActivityScreenOpen()) {
    refreshModalStack();
    const restore = captureReturn(document.querySelector('.view-container.active'));
    _activityNavigation = pushNavigation({ back: () => {
      cancelQuickActivity();
      restore();
    } });
  }
  screen.style.display = 'flex';
  screen.scrollTop = 0;
}

export function closeActivityScreen() {
  const screen = document.getElementById('activityScreen');
  if (screen) screen.style.display = 'none';
  retireNavigation(_activityNavigation);
  _activityNavigation = null;
}

export function isActivityScreenOpen() {
  const screen = document.getElementById('activityScreen');
  return !!screen && screen.style.display !== 'none';
}

// Remembered so the Activity screen's "Try again" retries the SAME activity —
// a walk must not come back as a run.
let _lastQuickActivityType = 'run';

export function startQuickActivity(type) {
  const kind = type === 'walk' ? 'walk' : 'run';
  _lastQuickActivityType = kind;
  const localDate = todayKey();
  const slot = resolveDateToSlot(appState, localDate);
  const previousKey = activeWorkoutTimerKey();
  if (slot) {
    verifyWeekStorageSchema(String(slot.weekNum));
    setSelectedDayReconciled(slot.day);
  } else {
    determineDefaultCalendarDay();
    reconcileRestWorkoutSession({ previousKey, nextKey: activeWorkoutTimerKey() });
  }
  openActivityScreen(kind);
  // The result is not ignored any more: a refused start (permission off, no GPS
  // in this browser, Android protecting a recovered run) used to leave this
  // full-screen view holding nothing but "← Cancel". The tracker renders the
  // reason into #qsNotice, which is why this screen stays open to show it.
  return startTracking(kind, /* quickStart */ true, {
    week: slot ? String(slot.weekNum) : appState.currentWeek,
    day: slot?.day || selectedDay,
    localDate,
  });
}

/** Retry from the Activity screen's blocked-start notice. */
export function retryQuickActivity() {
  return startQuickActivity(_lastQuickActivityType);
}

// Cancel a Quick Start: discard the in-progress track (nothing is saved) and
// close the Activity screen.
export function cancelQuickActivity() {
  try { cancelTracking(); } catch (_) {}
  closeActivityScreen();
}

// ==========================================
// PROGRAM LIBRARY ROUTING
// ==========================================
export function switchProgramMode(mode) {
  const libraryScreen  = document.getElementById('programLibraryScreen');
  const detailScreen   = document.getElementById('programDetailScreen');
  const viewBuilder    = document.getElementById('builderViewContainer');

  if (mode === 'builder') {
    if (libraryScreen)  libraryScreen.style.display  = 'none';
    if (detailScreen)   detailScreen.style.display   = 'none';
    if (viewBuilder)    viewBuilder.style.display    = 'block';
  } else {
    if (viewBuilder)    viewBuilder.style.display    = 'none';
    if (detailScreen)   detailScreen.style.display   = 'none';
    if (libraryScreen)  libraryScreen.style.display  = 'block';
    updateLibraryState(appState);
    renderLibrary();
  }
}


function capturePlansPosition() {
  const library = capturePlansLibrary();
  const detail = capturePlanDetail();
  const editing = captureBuilderPosition();
  return () => {
    switchProgramMode('library');
    library();
    if (editing && editing()) switchProgramMode('builder');
    else if (detail) detail();
  };
}

function openPlanEditor(id, trigger) {
  if (!getProgramById(id)) return;
  pushPrimary('plan-editor', () => {
    openBuilder(id);
    document.querySelector('#builderViewContainer [data-action="close-builder"]')?.focus({ preventScroll: true });
  }, trigger);
}

function openPlanRoute(id, options = {}, trigger) {
  pushPrimary('plan-detail', () => {
    if (activeTab !== 'program') switchGlobalAppTab('program');
    if (getProgramById(id) || getCatalogEntry(id)) openProgramDetail(id, options);
    else {
      switchProgramMode('library');
      showToast('Plan unavailable', true);
    }
    const back = document.querySelector('#programDetailScreen [data-action="close-program-detail"]');
    const label = navigationOrigin('plan-detail');
    if (label) back?.setAttribute('aria-label', `Back to ${label}`);
    back?.focus({ preventScroll: true });
  }, trigger);
}

// Activation is a deliberate step, never a silent one-tap swap: route through
// the confirmation sheet (states the program, its impact on the current
// program, that history is kept, any in-progress-workout warning, and the
// start week) and only switch on an explicit choice. Fire-and-forget for the
// action/event callers.
export function triggerMakeActiveProgram(newProgramId) {
  if (!newProgramId) return;
  activateProgramWithConfirm(appState, newProgramId, {
    resolveProgram: getProgramById,
    resolveName: (id) => getCatalogEntry(id)?.name || getProgramById(id)?.name,
    workoutStatus: activeWorkoutSwitchStatus,
    resolveWorkout: resolveWorkoutBeforeProgramSwitch,
    apply: applyProgramSwitch,
    onError: (msg) => showToast(msg, true),
  }).catch(err => console.warn('Activation failed:', err));
}

function applyProgramSwitch(newProgramId, startWeek = 1) {
  const previousKey = activeWorkoutTimerKey();
  // Pause/archive the current activation while its actual current week is still
  // available; only then point state at the new run and chosen start week.
  startProgramActivation(newProgramId, startWeek);
  appState.activeProgramId = newProgramId;
  // A freshly-activated program begins at the chosen week (Week 1 by default),
  // not wherever the previous program happened to be.
  appState.currentWeek = String(Math.max(1, parseInt(String(startWeek), 10) || 1));
  appState.weekStartedAt = startOfProgramWeek();
  // Begin a NEW program activation (a distinct run, even when restarting the same
  // program) and archive every numeric week owned by the previous run: its logged
  // history is preserved in the archive (still counted by date-based analytics/PRs)
  // and its scaffolding is cleared, so no completed exercise from the old program
  // can leak into the new program's workout. The new run then seeds its start week
  // clean; future weeks materialise lazily under the new activation.
  reseedActiveProgramIntoWeek(appState.currentWeek);
  saveStateToLocalStorage(true);
  reconcileRestWorkoutSession({ previousKey, nextKey: activeWorkoutTimerKey() });
  try { updateLibraryState(appState); renderLibrary(); } catch (_) {}
  hydrateCurrentView();
  switchGlobalAppTab('program', { skipWorkoutCommit: true });
  openProgramDetail(newProgramId);
  showToast('Program activated ✓');
}

function applyResumedActivation(activationId) {
  const previousKey = activeWorkoutTimerKey();
  const result = resumeActivation(appState, activationId);
  if (!result.ok) return false;
  // A previously empty week may have been intentionally dropped when paused;
  // materialise only the resumed current week while preserving restored logs.
  reseedActiveProgramIntoWeek(appState.currentWeek);
  saveStateToLocalStorage(true);
  reconcileRestWorkoutSession({ previousKey, nextKey: activeWorkoutTimerKey() });
  try { updateLibraryState(appState); renderLibrary(); } catch (_) {}
  hydrateCurrentView();
  switchGlobalAppTab('program', { skipWorkoutCommit: true });
  if (appState.activeProgramId) openProgramDetail(appState.activeProgramId);
  showToast('Previous program resumed ✓');
  return true;
}

function triggerResumeProgramActivation(activationId) {
  if (!activationId) return;
  resumeActivationWithConfirm(appState, activationId, {
    resolveProgram: getProgramById,
    resolveName: (id) => getCatalogEntry(id)?.name || getProgramById(id)?.name,
    workoutStatus: activeWorkoutSwitchStatus,
    resolveWorkout: resolveWorkoutBeforeProgramSwitch,
    apply: applyResumedActivation,
    onError: (message) => showToast(message, true),
  }).catch((error) => console.warn('Resume failed:', error));
}

export function hydrateCurrentView({ deferTrainDetail = false } = {}) {
  const programIssue = getActiveProgramIssue(appState);
  if (programIssue) {
    // Route to the explicit recovery surface without changing the stored ID or
    // touching its weeks. Replacement only happens through normal activation.
    document.querySelectorAll('.view-container').forEach(v => v.classList.remove('active'));
    setActiveTab('program');
    document.getElementById('view-program')?.classList.add('active');
    syncPrimaryNavigation('program');
    updateLibraryState(appState);
    renderLibrary();
    syncWorkoutResume();
    return;
  }
  verifyWeekStorageSchema(appState.currentWeek);

  if (activeTab === 'home') safeRenderExecution(renderHome, "Home Dashboard Render");
  else if (activeTab === 'workout') {
    // Both faces stay rendered so switching between them is instant and the
    // cockpit's own state machine is never torn down mid-session.
    safeRenderExecution(renderTrainLandingView, "Train Landing Render");
    safeRenderExecution(renderWorkout, "Workout Cockpit Render");
    applyTrainFace();
    // A state change (finishing a session elsewhere) must not leave the pushed
    // detail showing yesterday's best. It is loaded on demand, so the refresh is
    // async and failure must not blank Train.
    if (!deferTrainDetail && _trainFace === 'exercise' && _libraryDetailName) {
      void renderTrainExerciseDetail()
        .catch((error) => console.warn('Exercise detail refresh failed.', error));
    }
    onWorkoutTabActivated();
  }
  else if (activeTab === 'analytics') {
    const available = analyticsDestination(analyticsContext());
    if (available !== analyticsContext()) setAnalyticsContext(available);
    safeRenderExecution(renderAnalytics, "Performance Matrix Render");
  }
  else if (activeTab === 'profile') safeRenderExecution(renderAthleteProfile, "Athlete Profile Render");
  else if (activeTab === 'program') {
    // A plan page that is open refreshes against the latest state (an edit must
    // be visible on return); otherwise the Plans home.
    const detailScreen = document.getElementById('programDetailScreen');
    const openId = detailScreen && detailScreen.style.display !== 'none' ? currentPlanId() : null;
    updateLibraryState(appState);
    if (openId) {
      try { renderProgramDetail(openId, appState); syncWorkoutResume(); return; } catch (_) { /* fall through */ }
    }
    renderLibrary();
  }
  syncWorkoutResume();
}

function safeRenderExecution(renderFn, viewLabel) {
  try {
    renderFn();
  } catch (err) {
    // Production: stay graceful (a render crash must never blank the app).
    // Dev (localStorage.hybrid_debug='1'): escalate to a loud console.error so
    // swallowed render failures are visible instead of hiding behind a warn.
    console.warn(`[Insulation Shield] Prevented load crash on ${viewLabel}:`, err);
    devWarn(`Render crash in ${viewLabel}`, err);
  }
}

export function confirmWeekAdvance() {
  const modal = document.getElementById('weekAdvanceModal');
  if (!modal) return;
  const nextWeekString = modal.getAttribute('data-pending-week');
  const previousKey = activeWorkoutTimerKey();
  modal.classList.remove('active');
  if (nextWeekString) {
    appState.currentWeek = nextWeekString;
    appState.weekStartedAt = startOfProgramWeek();
    appState.weekAdvanceSnoozedUntil = null; 
    verifyWeekStorageSchema(appState.currentWeek);
    saveStateToLocalStorage(true);
    reconcileRestWorkoutSession({ previousKey, nextKey: activeWorkoutTimerKey() });
    hydrateCurrentView();
    showToast(`Advanced to Week ${nextWeekString}!`);
  }
}

export function cancelWeekAdvance() {
  const modal = document.getElementById('weekAdvanceModal');
  if (modal) modal.classList.remove('active');
  // Keep the schedule anchored to this calendar week's Monday. The old code
  // moved the anchor back four days, which shifted every weekday label.
  appState.weekStartedAt = startOfProgramWeek();
  appState.weekAdvanceSnoozedUntil = addDaysISO(todayKey(), 3);
  saveStateToLocalStorage(true);
}

export function openCreateProgramModal() {
  // "New plan" asks WHERE TO START, not for a name and a week count before the
  // athlete can see anything (roadmap §22 / PL6). The name is edited inline in
  // the editor.
  openPlanStartingSheet({
    open: (programId) => {
      openPlanEditor(programId);
    },
  });
}

export function closeCreateProgramModal() {
  document.getElementById('plansStartSheet')?.classList.remove('active');
}

export async function executeDeleteProgram(id) {
  // A plan that has been trained is archived rather than deleted: its record is
  // what lets History and "Previous program runs" name the sessions. The row
  // menu already offers Archive in that case; this guards every other caller.
  if (planHasRecordedRuns(id)) {
    const archive = await confirmModal({
      title: 'Archive this plan?',
      message: 'It has recorded training, so it will be archived instead of deleted. Your history keeps the plan’s name, and you can restore it from Plans.',
      confirmLabel: 'Archive',
    });
    if (!archive) return;
    const archived = archiveCustomProgram(id);
    if (archived.success) {
      updateLibraryState(appState);
      renderLibrary();
      showToast('Plan archived — your history is kept');
    } else {
      showToast(archived.message, true);
    }
    return;
  }
  const ok = await confirmModal({
    title: 'Delete this program?',
    message: 'This custom program will be permanently removed. This cannot be undone.',
    confirmLabel: 'Delete', danger: true,
  });
  if (!ok) return;
  const result = deleteCustomProgram(id);
  if (result.success) {
    updateLibraryState(appState);
    renderLibrary();
    showToast('Program deleted.');
  } else {
    showToast(result.message, true);
  }
}

export function executeDuplicateProgram(id) {
  duplicateCustomProgram(id);
  updateLibraryState(appState);
  renderLibrary();
}

// Edit the program the user is CURRENTLY following. If it is a built-in, this
// transparently converts it to (or reuses) an editable personal backing program
// and makes THAT active before opening the builder — the active-program views
// immediately resolve the personal id, with no Week 1 reset, no lost history,
// and no separate "you switched program" prompt. An active personal program is
// simply edited in place.
export function editActiveProgram() {
  const activeId = appState.activeProgramId;
  if (!activeId) return;
  const wasBuiltIn = !isCustomProgram(activeId);
  const personalId = ensureActiveProgramEditable();
  // Re-resolve every active-program surface against the (possibly new) id.
  updateLibraryState(appState);
  hydrateCurrentView();
  if (wasBuiltIn && personalId !== activeId) showToast('Active program is now editable');
  openPlanEditor(personalId);
}

// Open a program for editing from the LIBRARY with a stable, predictable identity:
//  - a program the user already owns is edited IN PLACE (never re-cloned), so
//    saving updates that same card instead of spawning "(Copy) (Copy)" duplicates;
//  - a shared built-in/library template is forked ONCE into a personal copy, and
//    re-customizing the same template reopens that existing copy.
// The original catalog template is never mutated either way. This does NOT
// activate the copy — that transition belongs to editActiveProgram().
export function customizeProgram(id) {
  if (!id) return;
  if (isCustomProgram(id)) {
    openPlanEditor(id);
    return;
  }
  // A built-in opens its ONE primary customization: reopen the explicit primary,
  // else adopt a lone legacy copy, else fork a new primary. Never first-match.
  const existingId = findPrimaryCustomization(id)?.id || adoptLegacyPrimaryCustomization(id);
  const targetId = existingId || duplicateCustomProgram(id, { primary: true });
  if (!targetId) { showToast('Could not customize this program.', true); return; }
  updateLibraryState(appState);
  showToast(existingId ? 'Opening your saved copy' : 'Saved to My Programs — customize it below');
  openPlanEditor(targetId);
}

// ==========================================
// MODALS & SUMMARY LOGIC
// ==========================================
export function openTodaySummaryModal() {
  const modal = document.getElementById('todaySummaryModal');
  const days = ['sun','mon','tue','wed','thu','fri','sat'];
  const dayNames = {sun:'Sunday',mon:'Monday',tue:'Tuesday',wed:'Wednesday',thu:'Thursday',fri:'Friday',sat:'Saturday'};
  const todayKey = selectedDay || days[new Date().getDay()];

  document.getElementById('todaySummaryDayLabel').textContent = dayNames[todayKey] || '';

  let volume = 0, sets = 0, gymRpe = null, runDist = null, runTime = null, runPace = null, runRpe = null, notes = '';

  const wk = appState.currentWeek || '1';
  const weekData = appState.weeks?.[wk];
  
  if (weekData) {
    // Canonical working-set totals (warm-ups + incomplete/zero-rep rows excluded),
    // identical to every other strength surface so the modal can never diverge.
    const curStats = strengthDayStats(weekData.lifts?.[todayKey] || {});
    sets = curStats.workingSets;
    volume = curStats.volumeKg;

    const runData = runDaySummary(weekData, todayKey);
    runDist = parseFloat(runData.dist) || null;
    runTime = runData.time || null;
    runRpe  = runData.rpe  || null;

    gymRpe = weekData.gymRpe?.[todayKey] || null;
    notes = weekData.notes?.[todayKey] || '';
  }

  if (runDist && runTime) {
    // Use the canonical duration parser so an HH:MM:SS run time (any run over an
    // hour — long runs, most GPS-tracked sessions) yields a correct pace. The
    // former inline split only handled MM:SS and read HH:MM:SS as just the hours,
    // producing a wildly wrong "today" pace for long efforts.
    const secsPerKm = paceSecondsPerKm(runDist, runTime);
    if (secsPerKm > 0) {
      let pm = Math.floor(secsPerKm / 60);
      let ps = Math.round(secsPerKm % 60);
      if (ps === 60) { pm += 1; ps = 0; }
      runPace = pm + ':' + String(ps).padStart(2, '0');
    }
  }

  const hasLift  = volume > 0 || sets > 0;
  const hasRun   = runDist > 0 || runTime;
  const hasNotes = notes && notes.trim().length > 0;
  const isEmpty  = !hasLift && !hasRun && !hasNotes;

  document.getElementById('todaySummaryLiftBlock').style.display = hasLift ? '' : 'none';
  document.getElementById('todaySummaryVolume').textContent  = Math.round(volume).toLocaleString() + ' kg';
  document.getElementById('todaySummarySets').textContent    = sets;
  document.getElementById('todaySummaryGymRpe').textContent  = gymRpe || '--';

  // Set-by-set breakdown
  const breakdownEl = document.getElementById('todaySummarySetBreakdown');
  if (breakdownEl) {
    if (hasLift && weekData) {
      const dayLifts = weekData.lifts?.[todayKey] || {};
      // Order identically to the cockpit (liftOrder / blueprint), not raw object
      // keys — otherwise drag-reordered or integer-keyed days list out of sequence.
      const _bp = getProgramById(appState.activeProgramId)?.days?.[todayKey];
      const liftNames = orderedLiftNames(weekData, todayKey, _bp).filter(l => Array.isArray(dayLifts[l]) && dayLifts[l].length > 0);
      if (liftNames.length > 0) {
        let html = '<div class="text-xs text-muted mb-2" style="text-transform:uppercase;letter-spacing:0.05em;">Set Breakdown</div>';
        liftNames.forEach(lift => {
          const completedSets = dayLifts[lift].filter(isCompletedSet);
          if (completedSets.length === 0) return;
          const displayLiftName = lift;
          html += `<div class="mb-2"><div class="text-sm font-bold text-inverse mb-1">${escapeHtml(displayLiftName)}</div>`;
          completedSets.forEach((s, idx) => {
            const typeLabel = s.type === 'W' ? 'W' : s.type === 'D' ? `D${idx + 1}` : s.type === 'F' ? 'F' : `S${idx + 1}`;
            const labelColor = s.type === 'W' ? '#94a3b8' : s.type === 'D' ? '#f97316' : s.type === 'F' ? '#ef4444' : 'rgba(255,255,255,0.5)';
            html += `<div class="flex-between text-sm" style="padding:2px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
              <span style="color:${labelColor};">${typeLabel}</span>
              <span class="text-inverse">${parseFloat(s.w) || 0} kg × ${parseInt(s.r, 10) || 0} reps</span>
            </div>`;
          });
          html += '</div>';
        });
        breakdownEl.innerHTML = html;
        breakdownEl.style.display = '';
      } else {
        breakdownEl.style.display = 'none';
      }
    } else {
      breakdownEl.style.display = 'none';
    }
  }

  // vs last week comparison
  const vsEl = document.getElementById('todaySummaryVsLastWeek');
  if (vsEl && (hasLift || hasRun)) {
    const prevWk   = (parseInt(wk, 10) - 1).toString();
    const prevData = appState.weeks?.[prevWk];
    if (prevData) {
      // Baseline uses the SAME canonical predicate as the current-week headline.
      // The previous inline code counted warm-ups in the baseline but not in the
      // current total, so every "vs last week" delta was skewed whenever last week
      // logged warm-ups.
      const prevStats = strengthDayStats(prevData.lifts?.[todayKey] || {});
      const prevSets = prevStats.workingSets;
      const prevVol = prevStats.volumeKg;
      const prevDist = parseFloat(runDaySummary(prevData, todayKey).dist) || 0;

      const volDelta  = volume - prevVol;
      const setsDelta = sets   - prevSets;
      const distDelta = (runDist || 0) - prevDist;

      const fmt = (n, unit) => {
        if (n === 0) return `<span class="text-muted">= ${unit}</span>`;
        const sign = n > 0 ? '+' : '';
        const color = n > 0 ? '#10b981' : '#ef4444';
        return `<span style="color:${color};">${sign}${Math.round(Math.abs(n) * 10) / 10} ${unit}</span>`;
      };

      let rows = '';
      if (hasLift && (prevVol > 0 || volume > 0)) {
        const volUnit = weightUnitLabel(appState);
        rows += `<div class="flex-between text-sm mb-1"><span class="text-muted">Volume vs last week</span>${fmt(fromCanonicalWeight(volDelta, volUnit) || 0, volUnit)}</div>`;
        rows += `<div class="flex-between text-sm mb-1"><span class="text-muted">Sets vs last week</span>${fmt(setsDelta, 'sets')}</div>`;
      }
      if (hasRun && (prevDist > 0 || (runDist || 0) > 0)) {
        rows += `<div class="flex-between text-sm mb-1"><span class="text-muted">Distance vs last week</span>${fmt(distDelta, 'km')}</div>`;
      }

      if (rows) {
        vsEl.innerHTML = `<div class="text-xs text-muted mb-2" style="text-transform:uppercase;letter-spacing:0.05em;">vs Week ${prevWk}</div>${rows}`;
        vsEl.style.display = '';
      } else {
        vsEl.style.display = 'none';
      }
    } else {
      vsEl.style.display = 'none';
    }
  } else if (vsEl) {
    vsEl.style.display = 'none';
  }

  document.getElementById('todaySummaryRunBlock').style.display = hasRun ? '' : 'none';
  document.getElementById('todaySummaryRunDist').textContent  = runDist ? runDist + ' km' : '-- km';
  document.getElementById('todaySummaryRunTime').textContent  = runTime || '--:--';
  document.getElementById('todaySummaryRunPace').textContent  = runPace ? runPace + ' /km' : '-- /km';
  document.getElementById('todaySummaryRunRpe').textContent   = runRpe || '--';

  document.getElementById('todaySummaryNotesBlock').style.display = hasNotes ? '' : 'none';
  document.getElementById('todaySummaryNotes').textContent = notes;

  document.getElementById('todaySummaryEmpty').style.display = isEmpty ? '' : 'none';

  if (modal) modal.style.display = 'flex';
}

export function closeTodaySummaryModal() {
  const modal = document.getElementById('todaySummaryModal');
  if (modal) modal.style.display = 'none';
}

// ==========================================
function closeLighterWeek() {
  const sheet = document.getElementById('lighterWeekSheet');
  document.getElementById('lighterWeekBackdrop')?.classList.remove('active');
  sheet?.classList.remove('active');
  if (sheet) closeManagedModal(sheet);
  clearLighterWeekSheet();
}

function lighterWeekUnit() {
  return appState.settings?.weightUnit === 'lbs' ? 'lbs' : 'kg';
}

function buildCurrentLighterWeek(program) {
  const model = buildBlockReview(appState, { program });
  const lighter = evaluateLighterWeek(model, { program, state: appState });
  const preview = lighter.eligible && program
    ? buildLighterWeekPreview(program, lighter.nextWeek, {
      activationId: appState.activeActivationId || null,
      evidence: lighter.lifts,
    })
    : null;
  return { lighter, preview };
}

/** Evidence identities and values are the preview's proof, not just the label. */
function sameLighterEvidence(a, b) {
  return JSON.stringify(a || []) === JSON.stringify(b || []);
}

function focusBlockReview() {
  const host = document.getElementById('blockReviewContainer');
  const title = host?.querySelector('.pg-block__title');
  const target = title instanceof HTMLElement ? title : host;
  if (target instanceof HTMLElement) {
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
}

async function applyLighterWeek() {
  const preview = activeLighterWeekPreview();
  const program = getProgramById(appState.activeProgramId);
  const button = /** @type {HTMLButtonElement|null} */ (document.getElementById('lighterWeekApply'));
  if (!preview || !program || !button) return;
  button.disabled = true;

  // Re-resolve activation, target, evidence and every effective target. Any
  // change since the sheet opened requires a new preview and a new tap.
  const current = buildCurrentLighterWeek(program);
  const stale = !current.preview
    || current.preview.week !== preview.week
    || preview.programId !== program.id
    || (preview.activationId || null) !== (appState.activeActivationId || null)
    || !sameLighterEvidence(current.preview.evidence, preview.evidence);
  if (stale) {
    if (current.preview) {
      renderLighterWeekSheet(current.preview, { unit: lighterWeekUnit() });
      setLighterWeekStatus('This week changed. Review the updated plan before applying.');
    } else {
      renderLighterWeekUnavailable();
    }
    return;
  }

  const applied = applyLighterWeekPreview(program, preview, { state: appState });
  if (!applied) {
    if (current.preview) {
      renderLighterWeekSheet(current.preview, { unit: lighterWeekUnit() });
      setLighterWeekStatus('This week changed. Review the updated plan before applying.');
    } else {
      renderLighterWeekUnavailable();
    }
    return;
  }
  const saved = await saveStateToLocalStorage(true);
  if (!saved) {
    applied.undo();
    button.disabled = false;
    setLighterWeekStatus('Couldn’t save the lighter week. Your plan is unchanged.');
    return;
  }
  closeLighterWeek();
  renderBlockReview(appState);
  focusBlockReview();
  showUndo(`Lighter week saved for week ${applied.week}.`, async () => {
    if (appState.activeProgramId !== program.id
      || (appState.activeActivationId || null) !== (preview.activationId || null)
      || isTargetWeekTouched(appState, applied.week)) {
      showToast('This week changed after saving. Review your plan to edit it.', true);
      renderBlockReview(appState);
      return;
    }
    const undone = applied.undo();
    if (!undone) {
      showToast('This week changed after saving. Review your plan to edit it.', true);
      renderBlockReview(appState);
      return;
    }
    const restored = await saveStateToLocalStorage(true);
    if (!restored) {
      // A failed Undo save must not leave the in-memory plan different from
      // what is persisted: restore the applied label, then report honestly.
      if (!applyLighterWeekPreview(program, preview, { state: appState })) {
        const live = program.weeklyVolModifiers?.[String(preview.week)];
        if (live && typeof live === 'object') live.intensityLabel = 'Deload week';
      }
      showToast('Couldn’t undo the lighter week. Your saved plan is unchanged.', true);
      renderBlockReview(appState);
      return;
    }
    renderBlockReview(appState);
    focusBlockReview();
  }, () => {});
}

// GLOBAL EVENT DELEGATION ROUTER
// ==========================================
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;

  const action = target.getAttribute('data-action');
  const progId = target.getAttribute('data-program-id');

  // While the mandatory Sex profile gate is open, no other control in the app
  // can act — even via scripted/direct navigation attempts.
  if (document.getElementById('sexGate')?.classList.contains('active')
      && action !== 'sex-gate-choice' && action !== 'sex-gate-save') return;

  if (handleActivityAction(action, target)) return;

  // The visible Progress Back uses the same entry as browser and native Back.
  if (target.matches('#view-analytics .subview-back-btn') && goBack('analytics')) return;

  if (action === 'switch-tab') {
    const tab = target.getAttribute('data-target');
    if (!Object.hasOwn(TAB_TARGETS, tab)) return;
    const enter = () => {
      if (tab === 'analytics') setAnalyticsContext('hub', { origin: 'insights' });
      if (tab === 'program') { switchProgramMode('library'); closeBrowse(); }
      switchGlobalAppTab(tab, { trainFace: tab === 'workout' ? 'landing' : undefined });
    };
    if (tab !== activeTab || primaryLabel() !== destinationById(TAB_TARGETS[tab])?.label) {
      pushPrimary('tab', enter, target);
    } else enter();
  }
  else if (action === 'open-all-lifts') openAllLiftsSheet();
  else if (action === 'open-records') openRecordsSheet(appState);
  else if (action === 'open-progress-compare') openProgressCompareSheet(appState);
  else if (action === 'open-analytics') {
    const recordSetupKey = target.getAttribute('data-record-setup-key');
    const recordCohort = target.getAttribute('data-record-cohort');
    const recordConvention = target.getAttribute('data-record-convention-label');
    const recordDate = target.getAttribute('data-record-date');
    const historicalRecord = recordSetupKey != null || recordCohort != null;
    openAnalyticsView(target.getAttribute('data-context'), target.getAttribute('data-scroll-target'), {
      trigger: target,
      entity: target.getAttribute('data-entity'),
      entityName: target.getAttribute('data-entity-name'),
      parentContext: target.getAttribute('data-parent-context'),
      origin: target.getAttribute('data-origin') || undefined,
      preserveWeek: target.getAttribute('data-preserve-week') === 'true' || !!target.getAttribute('data-parent-context'),
      // Historical record navigation keeps its exact setup bucket and
      // calculation convention; ordinary exercise links omit these attrs and
      // keep the active-context behaviour.
      ...(recordSetupKey != null ? { setupId: setupIdFromBucketKey(recordSetupKey) } : {}),
      ...(recordCohort != null ? { cohort: recordCohort } : {}),
      ...(recordConvention ? { conventionLabel: recordConvention } : {}),
      ...(recordDate ? { recordDate } : {}),
      ...(historicalRecord ? { historicalRecord: true } : {}),
      // A control inside a band is a drilldown from that band: Back returns here
      // and scrolls to it (roadmap §16.6).
      bandOrigin: target.getAttribute('data-band-origin')
        || target.closest('#analytics-hub [data-band]')?.getAttribute('data-band')
        || undefined,
    });
  }
  else if (action === 'open-wellness-checkin') {
    // Inside the Progress hub this is a drilldown from the Readiness band, so
    // Back returns to that band; from Home it stays a Home-origin screen.
    const inHub = !!target.closest('#analytics-hub');
    openAnalyticsView('recovery-score', 'wellnessFormSection', inHub ? {
      parentContext: 'hub',
      trigger: target,
      bandOrigin: target.closest('#analytics-hub [data-band]')?.getAttribute('data-band') || undefined,
    } : { trigger: target });
  }
  else if (action === 'share-score-card') shareScoreCard();
  else if (action === 'share-year-review') shareYearReview();
  else if (action === 'tile-nav') document.dispatchEvent(new CustomEvent('app:navigate', { detail: { target: target.getAttribute('data-nav') } }));
  else if (action === 'set-day') setCockpitActiveDay(target.getAttribute('data-day'));
  else if (action === 'start-today-workout') {
    if (!target.getAttribute('data-day')) launchActiveWorkoutCockpit(target);
    else startHomeWorkout(target.getAttribute('data-day'));
  }
  else if (action === 'open-train-cockpit') launchActiveWorkoutCockpit();
  else if (action === 'open-exercise-library') openExerciseLibrary(target);
  else if (action === 'open-exercise-detail') openLibraryExerciseDetail(target.getAttribute('data-exname') || '', target);
  else if (action === 'back-to-exercise-library' && !goBack('train-exercise')) void backToExerciseLibrary();
  else if (action === 'ex-lib-more') {
    _libraryFilters = { ..._libraryFilters, page: _libraryFilters.page + 1 };
    void updateTrainLibrary({ focusSelector: '[data-action="ex-lib-more"]' });
  }
  else if (action === 'ex-lib-favourite') {
    const name = target.getAttribute('data-exname');
    if (name && toggleExerciseFavourite(name)) {
      // No reorder on this surface: update the one star and keep focus/scroll.
      updateFavouriteStar(target, appState, name);
    }
  }
  else if (action === 'ex-lib-create') void createLibraryExercise();
  else if (action === 'back-to-train-landing' && !goBack(_trainFace === 'library' ? 'train-library' : 'cockpit')) { setTrainFace('landing'); hydrateCurrentView(); }
  else if (action === 'open-program-workout-picker') openProgramWorkoutPicker();
  else if (action === 'close-program-workout-picker') closeProgramWorkoutPicker();
  else if (action === 'select-program-workout') {
    const day = target.getAttribute('data-day');
    const date = target.getAttribute('data-date');
    if (date) openScheduledWorkout(day, date, target);
    else selectProgramWorkout(day);
  }
  else if (action === 'start-empty-workout') startEmptyWorkout();
  else if (action === 'show-copy-workouts') showCopyWorkouts();
  else if (action === 'show-program-workouts') openProgramWorkoutPicker();
  else if (action === 'copy-past-workout') copyPastWorkout(target.getAttribute('data-activity-id'), {
    week: target.getAttribute('data-week'), day: target.getAttribute('data-day'),
  });
  else if (action === 'save-as-routine') {
    saveActivityAsRoutine(target.getAttribute('data-activity-id'), {
      week: target.getAttribute('data-week'), day: target.getAttribute('data-day'),
    }).catch((error) => {
      console.warn('Save as routine failed:', error);
      showToast('That routine could not be saved', true);
    });
  }
  else if (action === 'coach-ask') answerCoachOnHome(target.getAttribute('data-q'));
  
  // Timers
  else if (action === 'start-timer') beginActiveWorkoutSession();
  else if (action === 'dismiss-rest') {
    const fromDock = !!target.closest('#cockpitTimerBar');
    dismissRestTimer();
    if (fromDock) restoreWorkoutFocusAfterRestDismiss();
  }
  else if (action === 'rest-pause') toggleRestPause();

  // Programs & Library
  else if (action === 'open-create-program') openCreateProgramModal();
  else if (action === 'cancel-week-advance') cancelWeekAdvance();
  else if (action === 'confirm-week-advance') confirmWeekAdvance();
  else if (action === 'make-active-program') triggerMakeActiveProgram(progId);
  else if (action === 'resume-program-activation') triggerResumeProgramActivation(target.getAttribute('data-activation-id'));
  else if (action === 'view-activation-activities') {
    const activationId = target.getAttribute('data-activation-id');
    const run = priorActivationSummaries(appState).find((item) => item.id === activationId);
    const program = run ? getProgramById(run.programId) : null;
    if (activationId) openActivities({
      activationId,
      label: `${program?.name || 'Previous program'} history`,
    }, target);
  }
  else if (action === 'open-builder') openPlanEditor(progId, target);
  else if (action === 'delete-program') executeDeleteProgram(progId);
  else if (action === 'duplicate-program') executeDuplicateProgram(progId);
  else if (action === 'customize-program') customizeProgram(progId);
  else if (action === 'edit-active-program') editActiveProgram();
  // Routine library actions. They are routed HERE rather than through
  // handleLibraryAction, which is only called for the library-local whitelist
  // below and cannot launch a session or own a destructive Undo.
  else if (action === 'start-routine') {
    startRoutine(target.getAttribute('data-routine-id')).catch((error) => {
      console.warn('Routine start failed:', error);
      showToast('The routine could not be started', true);
    });
  }
  else if (action === 'open-routine-menu') {
    const routineId = target.getAttribute('data-routine-id');
    if (isActionMenuOpen()) closeActionMenu();
    else if (routineId) {
      const hasFolders = orderedFolders(appState).length > 0;
      const categoryLabel = routineCategoryLabel(findRoutine(appState, routineId)?.category);
      openActionMenu(target, [
        { label: 'Rename', action: 'rename-routine', routineId },
        { label: categoryLabel ? `Category: ${categoryLabel}` : 'Category', action: 'open-routine-category', routineId },
        { label: 'Routine note', action: 'edit-routine-note', routineId },
        { label: 'Export routine (.json)', action: 'export-routine-json', routineId },
        ...(hasFolders ? [{ label: 'Move to folder', action: 'move-routine-to-folder', routineId }] : []),
        { label: 'Delete', action: 'delete-routine', routineId, danger: true },
      ], { label: 'Routine actions' });
    }
  }
  else if (action === 'export-routine-json') {
    exportRoutineJson(target.getAttribute('data-routine-id')).catch((error) => {
      console.warn('Routine export failed:', error);
      showToast(error instanceof Error ? error.message : 'Routine export failed', true);
    });
  }
  else if (action === 'rename-routine') {
    renameRoutine(target.getAttribute('data-routine-id')).catch((error) => {
      console.warn('Routine rename failed:', error);
      showToast('The routine could not be renamed', true);
    });
  }
  else if (action === 'edit-routine-note') {
    editRoutineNote(target.getAttribute('data-routine-id')).catch((error) => {
      console.warn('Routine note failed:', error);
      showToast('The routine note could not be saved', true);
    });
  }
  else if (action === 'open-routine-category') {
    openRoutineCategorySheet(target.getAttribute('data-routine-id'));
  }
  else if (action === 'choose-routine-category') {
    chooseRoutineCategory(target.getAttribute('data-category') || '').catch((error) => {
      console.warn('Routine category failed:', error);
      showToast('The routine category could not be saved', true);
    });
  }
  else if (action === 'close-routine-category-sheet') closeRoutineCategorySheet();
  else if (action === 'delete-routine') {
    deleteRoutine(target.getAttribute('data-routine-id')).catch((error) => {
      console.warn('Routine delete failed:', error);
      showToast('The routine could not be deleted', true);
    });
  }
  else if (action === 'move-routine-to-folder') openRoutineFolderSheet(target.getAttribute('data-routine-id'));
  else if (action === 'choose-routine-folder') {
    chooseRoutineFolder(target.getAttribute('data-folder-id') || null).catch((error) => {
      console.warn('Routine move failed:', error);
      showToast('The routine could not be moved', true);
    });
  }
  else if (action === 'close-routine-folder-sheet') closeRoutineFolderSheet();
  else if (action === 'create-routine-folder') {
    createRoutineFolder().catch((error) => {
      console.warn('Folder create failed:', error);
      showToast('The folder could not be created', true);
    });
  }
  else if (action === 'open-routine-folder-menu') {
    const folderId = target.getAttribute('data-folder-id');
    if (isActionMenuOpen()) closeActionMenu();
    else if (folderId) {
      const folders = orderedFolders(appState);
      const index = folders.findIndex((folder) => folder.id === folderId);
      openActionMenu(target, [
        { label: 'Rename', action: 'rename-routine-folder', folderId },
        ...(index > 0 ? [{ label: 'Move up', action: 'move-routine-folder-up', folderId }] : []),
        ...(index >= 0 && index < folders.length - 1 ? [{ label: 'Move down', action: 'move-routine-folder-down', folderId }] : []),
        { label: 'Delete', action: 'delete-routine-folder', folderId, danger: true },
      ], { label: 'Folder actions' });
    }
  }
  else if (action === 'rename-routine-folder') {
    renameRoutineFolder(target.getAttribute('data-folder-id')).catch((error) => {
      console.warn('Folder rename failed:', error);
      showToast('The folder could not be renamed', true);
    });
  }
  else if (action === 'delete-routine-folder') {
    deleteRoutineFolder(target.getAttribute('data-folder-id')).catch((error) => {
      console.warn('Folder delete failed:', error);
      showToast('The folder could not be deleted', true);
    });
  }
  else if (action === 'move-routine-folder-up') {
    moveRoutineFolder(target.getAttribute('data-folder-id'), -1).catch((error) => {
      console.warn('Folder reorder failed:', error);
      showToast('The folder order could not be saved', true);
    });
  }
  else if (action === 'move-routine-folder-down') {
    moveRoutineFolder(target.getAttribute('data-folder-id'), 1).catch((error) => {
      console.warn('Folder reorder failed:', error);
      showToast('The folder order could not be saved', true);
    });
  }
  else if (action === 'open-program-menu') {
    // Toggle a compact overflow menu of secondary plan actions. The plan page's
    // primary stays the one training action; save/rate/copy/export/compare and
    // finishing the block live here instead of competing above the training.
    if (isActionMenuOpen()) { closeActionMenu(); }
    else {
    const isActivePlan = appState.activeProgramId === progId;
    openActionMenu(target, [
      {
        label: isBookmarked(progId) ? 'Remove from saved' : 'Save plan',
        action: 'toggle-plan-saved', programId: progId,
        icon: svgIcon('bookmark', { size: 18 }),
      },
      { label: 'Rate this plan', action: 'rate-program', programId: progId },
      { label: 'Copy program', action: 'copy-program-text', programId: progId, icon: svgIcon('clipboard', { size: 18 }) },
      { label: 'Export plan (.json)', action: 'export-program-json', programId: progId, icon: svgIcon('download', { size: 18 }) },
      { label: 'Compare', action: 'open-compare', programId: progId },
      ...(isActivePlan && !isProgramCompleted(progId)
        ? [{ label: 'Finish plan', action: 'mark-program-complete', programId: progId }]
        : []),
    ], { label: 'Plan actions' });
    }
  }
  else if (action === 'close-action-menu') closeActionMenu();
  else if (action === 'copy-program-text') copyProgramAsText(progId);
  else if (action === 'export-program-json') exportProgramJson(progId);
  else if (action === 'import-plan-json') document.getElementById('planImportFile')?.click();
  else if (action === 'import-routine-json') document.getElementById('routineImportFile')?.click();
  else if (action === 'open-plan-paste') openPlanPasteSheet({ onImport: (raw) => handlePlanImportRaw(raw) });
  else if (handleProgramTextAction(action)) { /* copy-program preview modal buttons */ }
  else if (action === 'open-compare') openCompareModal(progId);
  else if (action === 'compare-pick') pickCompareB(progId);
  else if (action === 'compare-reset') { document.getElementById('compareSearchWrap').style.display = ''; renderComparePicker(''); }
  else if (action === 'close-compare') closeCompareModal();

  // New Program Library actions
  else if (action === 'open-program-detail') {
    const owner = target.closest('[data-program-id]');
    const id = owner?.getAttribute('data-program-id');
    const week = owner?.getAttribute('data-week') || owner?.querySelector('[data-week]')?.getAttribute('data-week');
    if (id) openPlanRoute(id, { week }, target);
  }
  else if (action === 'open-browse') pushPrimary('plans-browse', () => handleLibraryAction(action, target, e), target);
  else if (action === 'close-browse' && goBack('plans-browse')) return;
  else if (['set-profile-answer', 'clear-routine-filter', 'close-browse', 'open-plan-filters', 'close-plan-filters', 'browse-facet', 'browse-kind', 'clear-browse-filters', 'open-plans-create-menu', 'open-plan-menu', 'archive-program', 'restore-program'].includes(action)) {
    handleLibraryAction(action, target, e);
  }
  else if (['close-program-detail', 'make-active-from-detail', 'mark-program-complete', 'detail-week-step', 'detail-week-current', 'toggle-plan-day', 'toggle-plan-saved', 'save-day-as-routine'].includes(action)) {
    handleDetailAction(action, target);
  }
  
  // Settings
  else if (action === 'open-settings') openSettings(target.getAttribute('data-page') || undefined, target.getAttribute('data-anchor') || '', target);
  else if (action === 'open-settings-profile') openSettings('profile', '', target);
  else if (action === 'back-to-settings') backToSettings();
  else if (action === 'close-settings') closeSettings();
  else if (e.target.id === 'settingsOverlay') closeSettings();
  else if (action === 'set-unit') setWeightUnit(target.getAttribute('data-unit'));
  else if (action === 'set-dist-unit') setDistanceUnit(target.getAttribute('data-unit'));
  else if (action === 'set-theme')    setTheme(target.getAttribute('data-theme-val'));
  else if (action === 'set-reduced-motion') setReducedMotion(target.getAttribute('data-motion'));
  else if (action === 'set-palette')  setPalette(target.getAttribute('data-palette'));
  else if (action === 'rest-preset') applyRestPreset(target.getAttribute('data-preset'));
  else if (action === 'reset-rest-overrides') resetRestOverrides();
  else if (action === 'set-progression') setProgressionIncrement(parseFloat(target.getAttribute('data-kg')));
  else if (action === 'set-previous-scope') setPreviousValuesScope(target.getAttribute('data-scope'));
  else if (action === 'week-step') stepCurrentWeek(parseInt(target.getAttribute('data-delta'), 10));
  else if (action === 'export-data') exportData();
  else if (action === 'download-import-backup') void downloadImportBackup();
  else if (action === 'export-training-context') exportTrainingContext();
  else if (action === 'open-training-context-sheet') openTrainingContextOptions();
  else if (action === 'import-data') triggerImport();
  else if (action === 'restore-import-backup') void restoreImportBackup();
  else if (action === 'import-external-csv') triggerExternalCsvImport();
  else if (action === 'import-fit-files') triggerFitImport();
  else if (action === 'equipment-profile-add') addEquipmentProfileFromUI();
  else if (action === 'equipment-profile-delete') deleteActiveEquipmentProfile();
  else if (action === 'equipment-plates-reset') resetPlateSetup();
  else if (action === 'save-machine-stack') saveMachineStack();
  else if (action === 'remove-machine-stack') removeMachineStack(target.getAttribute('data-exercise') || '');
  else if (action === 'auto-backup-folder') selectAutomaticBackupFolder();
  else if (action === 'auto-backup-now') backupNow();
  else if (action === 'auto-backup-disable') turnOffAutomaticBackup();
  else if (action === 'reset-all-data') confirmResetAllData();
  else if (action === 'hc-toggle-connect') hcToggleConnect();
  else if (action === 'hc-sync-now') hcSyncNow();
  else if (action === 'set-fitness-goal')     setFitnessGoal(target.getAttribute('data-goal'));
  else if (action === 'set-weight-goal')      setWeightGoal(target.getAttribute('data-weight-goal'));
  else if (action === 'set-fitness-level')    setFitnessLevel(target.getAttribute('data-level'));
  else if (action === 'set-week-start')       setWeekStartDay(target.getAttribute('data-day'));
  else if (action === 'set-fasting-default')  setFastingDefault(parseInt(target.getAttribute('data-hours'), 10));

  // Onboarding
  else if (['ob-start-new','ob-back-recovery','ob-import-backup','ob-next','ob-back','ob-goal','ob-level','ob-frequency','ob-recovery','ob-equipment','ob-program','ob-unit','ob-dist-unit','ob-finish','ob-notif-enable','ob-notif-skip','ob-sex'].includes(action)) {
    handleOnboardingAction(action, target);
  }

  // Mandatory Sex prompt for existing/legacy profiles
  else if (action === 'sex-gate-choice' || action === 'sex-gate-save') {
    handleSexGateAction(action, target);
  }

  // Quick-start sheet — start another workout, run, walk or fast from Train.
  else if (action === 'open-quick-start')  { toggleQuickStart(true); }
  else if (action === 'close-quick-start') { toggleQuickStart(false); }
  else if (action === 'qs-workout') { toggleQuickStart(false); launchActiveWorkoutCockpit(); }

  else if (action === 'qs-run')  { toggleQuickStart(false); startQuickActivity('run'); }
  else if (action === 'qs-walk') { toggleQuickStart(false); startQuickActivity('walk'); }
  else if (action === 'qs-fast') { toggleQuickStart(false); openFastingDetail(); }
  else if (action === 'open-profile') { openSettings('profile'); }

  // GPS Tracker
  else if (action === 'quick-activity') { startQuickActivity(target.getAttribute('data-type')); }
  else if (action === 'cancel-quick-activity') { cancelQuickActivity(); }
  else if (action === 'qs-retry') { retryQuickActivity(); }
  else if (action === 'close-session-recap') { closeSessionRecap(); }
  // The recap is a full-screen section, so navigating away from it must close it
  // first — otherwise the destination renders underneath and the athlete is
  // stranded on a recap that no longer matches where they are.
  else if (action === 'recap-open-history') { const destination = recapHistoryDestination(); closeSessionRecap(); openActivities(destination); }
  else if (action === 'recap-open-progress') { closeSessionRecap(); openAnalyticsView('hub'); }
  else if (action === 'share-pr-card') { sharePRFromRecap(); }
  else if (action === 'share-workout-card') { shareWorkoutFromRecap(); }
  else if (action === 'gps-start')  {
    const dayIdx = DEFAULT_DAYS.indexOf(selectedDay);
    const localDate = appState.weeks?.[appState.currentWeek]?.dates?.[selectedDay]
      || resolveSlotDate(appState, parseInt(appState.currentWeek, 10) || 1, dayIdx, null);
    startTracking('run', false, { week: appState.currentWeek, day: selectedDay, localDate });
  }
  else if (action === 'gps-pause')  { pauseTracking(); }
  else if (action === 'gps-resume') { resumeTracking(); }
  else if (action === 'gps-stop')   {
    // Finish: from the Activity screen close it (recap opens via session:finished);
    // from the cockpit just stop + persist to the current slot.
    if (isActivityScreenOpen()) closeActivityScreen();
    stopTracking(appState.currentWeek, selectedDay);
  }

  // Fasting — delegated to the dedicated domain router (js/fasting/fasting-actions.js)
  else if (FASTING_ACTIONS.has(action)) handleFastingClickAction(action, target, { openAnalyticsView });

  // Run Logger
  else if (action === 'open-run-logger') openRunLogger();
  else if (action === 'close-run-logger') closeRunLogger();
  else if (action === 'save-run-log')    saveManualRun();

  // Export & Data
else if (action === 'export-csv') triggerCSVExport();
else if (action === 'export-bodyweight-csv') triggerBodyweightCSVExport();
  
  // Summary Modals
  else if (action === 'open-today-summary') {
    const day = target.getAttribute('data-day');
    if (day) setSelectedDayReconciled(day);
    openTodaySummaryModal();
  }
  else if (action === 'close-today-summary') closeTodaySummaryModal();
  else if (action === 'close-today-summary-nav') { 
    closeTodaySummaryModal(); 
    switchGlobalAppTab('workout'); 
  }
  
  // Athlete Profile
  else if (['set-pr-goal', 'confirm-pr-goal', 'close-pr-goal-modal', 'share-profile'].includes(action))
    handleProfileAction(action, target);
  else if (action === 'pick-avatar')              openAvatarPicker();

  // TI4 — one lighter-week preview; only the router writes.
  else if (action === 'open-lighter-week') {
    const program = getProgramById(appState.activeProgramId);
    const { preview } = buildCurrentLighterWeek(program);
    if (!preview) {
      showToast('This week is no longer available to change.', true);
      return;
    }
    const sheet = document.getElementById('lighterWeekSheet');
    const backdrop = document.getElementById('lighterWeekBackdrop');
    if (!sheet) return;
    renderLighterWeekSheet(preview, { unit: lighterWeekUnit() });
    sheet.classList.add('active');
    backdrop?.classList.add('active');
    openManagedModal(sheet, { initialFocus: '.sheet-close-btn' });
  }
  else if (action === 'close-lighter-week') closeLighterWeek();
  else if (action === 'apply-lighter-week') applyLighterWeek();

  // Analytics
  else if (action === 'open-bw-sheet') openBodyweightSheet();
  else if (action === 'close-bw-sheet') closeBodyweightSheet();
  else if (action === 'bw-step') stepBodyweight(target.getAttribute('data-delta'));
  else if (action === 'bw-use-last') useLastBodyweight();
  else if (action === 'save-bw-sheet') saveBodyweightSheet();
  else if (action === 'edit-bw-row') openBodyweightSheet(target.getAttribute('data-date') || undefined);
  else if (action === 'delete-bw-row') deleteBodyweightEntry(target.getAttribute('data-date') || '');
  else if (action === 'open-ms-sheet') openMeasurementsSheet(target.getAttribute('data-date') || undefined);
  else if (action === 'close-measurements-sheet') closeMeasurementsSheet();
  else if (action === 'save-measurements-sheet') saveMeasurementsSheet();
  else if (action === 'edit-ms-row') openMeasurementsSheet(target.getAttribute('data-date') || undefined);
  else if (action === 'delete-ms-row') deleteMeasurementEntry(target.getAttribute('data-date') || '');
  else if (action === 'measurement-unit') setMeasurementUnit(target.getAttribute('data-unit') || 'cm');
  else if (action === 'measurement-site') showMeasurementTrend(target.getAttribute('data-site') || '');
  else if (action === 'export-measurements-csv') triggerMeasurementsCSVExport();
  else if (action === 'bw-range') setBodyweightRangeAction(target.getAttribute('data-days'));
  else if (action === 'save-bw-goal') saveBodyweightGoal();

  // Program Rating Modal
  else if (action === 'rate-program') _openRatingModal(target.dataset.programId || appState.activeProgramId);
  else if (action === 'close-rating-modal') _closeRatingModal();
  else if (action === 'submit-program-rating') _submitProgramRating();
  else if (action === 'rating-star') _highlightStars(parseInt(target.dataset.rating, 10));

  // Notifications
  else if (action === 'request-notifications') {
    requestNotificationPermission().then(({ granted }) => {
      const el = document.getElementById('settingsNotifStatus');
      const rt = appState.settings?.reminderTime || { hour: 7, minute: 30 };
      const time = `${String(rt.hour ?? 7).padStart(2, '0')}:${String(rt.minute ?? 30).padStart(2, '0')}`;
      if (el) el.textContent = granted
        ? `Reminders active — one nudge at ${time} on planned training days you haven't logged.`
        : 'Permission denied — enable notifications for openHybrid in your device settings.';
    });
  }
  else if (action === 'request-rest-alert-permissions') {
    requestRestAlertPermissions();
  }
  else if (action === 'retry-set-effort') {
    renderAnalytics();
    requestAnimationFrame(() => {
      if (document.querySelector('#analytics-set-effort .se-hero__value')) {
        const announcer = document.getElementById('analyticsAnnouncer');
        if (announcer) announcer.textContent = 'Set effort updated';
      }
    });
  }
  else if (action === 'retry-muscle-volume') {
    renderAnalytics();
  }
  else if (action === 'open-volume-guide') {
    try { sessionStorage.setItem('hybrid_engine_ui_volume_guide_return', '1'); } catch { /* optional UI state */ }
    openAnalyticsView('strength_pr', 'volumeGuideHeading', { parentContext: 'muscle-load', preserveWeek: true });
  }
});

// Keyboard accessibility for role="button" elements with data-action
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const target = e.target.closest('[role="button"][data-action]');
  if (!target) return;
  e.preventDefault();
  target.click();
});

document.addEventListener('change', (e) => {
  const target = e.target;

  // ID-based handlers (No data-action required)
  if (target.id === 'analyticsThresholdPaceInput') {
    saveThresholdPace(target.value);
    return;
  }
  if (target.id === 'fastingGoalSelect' || target.id === 'fastingSheetGoalSelect') {
    const goal = parseInt(target.value, 10);
    if (!isNaN(goal)) {
      if (!appState.fastingSession) appState.fastingSession = { active: false, startTime: null, goal: 16, history: [] };
      appState.fastingSession.goal = goal;
      saveStateToLocalStorage(true);
    }
    return;
  }
  if (target.matches('[data-hybrid-toggle]')) {
    toggleHybridTraining(target.checked);
    return;
  }
  if (target.matches('[data-module-toggle]')) {
    toggleModule(target.getAttribute('data-module-toggle'), target.checked);
    return;
  }
  if (target.id === 'settingsExternalCsvFile') {
    handleExternalCsvFile(target.files?.[0]);
    target.value = '';
    return;
  }
  if (target.id === 'settingsFitFiles') {
    handleFitFiles(target.files);
    target.value = '';
    return;
  }
  if (target.id === 'planImportFile') {
    handlePlanImportFile(target.files?.[0]);
    target.value = '';
    return;
  }
  if (target.id === 'routineImportFile') {
    handleRoutineImportFile(target.files?.[0]);
    target.value = '';
    return;
  }
  if (target.id === 'settingsImportFile' || target.id === 'onboardingImportFile') {
    handleImportFile(target.files?.[0]);
    target.value = '';
    return;
  }
  if (target.id === 'avatarFilePicker') {
    handleAvatarFile(target.files?.[0]);
    target.value = '';
    return;
  }
  const hcField = target.getAttribute?.('data-hc-field');
  if (hcField) { hcToggleSyncField(hcField, target.checked); return; }
  if (target.id === 'settingsAutoAdvance')          { setAutoAdvanceWeek(target.checked); return; }
  if (target.id === 'settingsNotifWeeklySummary')   { setNotifToggle('weeklySummary', target.checked); return; }
  if (target.id === 'settingsNotifStreak')          { setNotifToggle('streak', target.checked); return; }
  if (target.id === 'settingsNotifMissedWorkout')   { setNotifToggle('missed', target.checked); return; }
  if (target.id === 'settingsNotifFastingStage')    { setNotifToggle('fasting', target.checked); return; }
  if (target.id === 'settingsEquipmentProfile')     { selectEquipmentProfile(target.value); return; }
  if (target.id === 'settingsEquipmentProfileName') { saveEquipmentProfileName(); return; }
  const eqKey = target.getAttribute?.('data-equipment');
  if (eqKey) { toggleEquipment(eqKey, target.checked); return; }
  if (target.id === 'settingsBandLight' || target.id === 'settingsBandMed' || target.id === 'settingsBandHeavy') { saveBandWeights(); return; }
  if (target.id === 'settingsPlateBar' || target.id === 'settingsPlates') { savePlateSetup(); return; }
  if (target.getAttribute?.('data-plate-count')) { savePlateCounts(); return; }
  if (target.id === 'settingsDumbbells') { saveDumbbells(); return; }
  if (target.id === 'settingsShowPlateHints') { setShowPlateHints(target.checked); return; }
  if (target.id === 'settingsRestWarmup' || target.id === 'settingsRestCompound' || target.id === 'settingsRestAccessory' || target.id === 'settingsRestIsolation') { saveRestPeriods(); return; }
  if (target.id === 'settingsRestEnabled') { setRestTimerEnabledSetting(target.checked); return; }
  if (target.id === 'settingsRestAlertSound') { setRestAlertSoundSetting(target.checked); return; }
  if (target.id === 'settingsRestAlertVolume') { setRestAlertVolumeSetting(Number(target.value) / 100); return; }
  if (target.id === 'settingsAutoWarmup') { setAutoWarmupRamp(target.checked); return; }
  if (target.id === 'settingsKeepAwake') { setKeepAwake(target.checked); return; }
  if (target.id === 'settingsLivePR') { setLivePR(target.checked); return; }
  if (target.id === 'settingsNotifications') {
    if (target.checked) {
      requestNotificationPermission().then(({ granted }) => {
        const el = document.getElementById('settingsNotifStatus');
        if (!granted) {
          target.checked = false;
          setNotificationsEnabled(false);
          if (el) el.textContent = 'Permission denied. Enable notifications for openHybrid in your device settings.';
        } else {
          setNotificationsEnabled(true);
          const rt = appState.settings?.reminderTime || { hour: 7, minute: 30 };
          const time = `${String(rt.hour ?? 7).padStart(2, '0')}:${String(rt.minute ?? 30).padStart(2, '0')}`;
          if (el) el.textContent = `Reminders active — one nudge at ${time} on planned training days you haven't logged.`;
        }
      });
    } else {
      setNotificationsEnabled(false);
      const el = document.getElementById('settingsNotifStatus');
      if (el) el.textContent = 'Reminders are off.';
    }
    return;
  }

  // Data-action based handlers
  const actionTarget = target.closest('[data-action]');
  if (!actionTarget) return;
  const action = actionTarget.getAttribute('data-action');

});

document.addEventListener('blur', (e) => {
  const id = e.target.id;
  if (id === 'settingsNameInput') saveName();
  else if (id === 'settingsBodyWeight') saveBodyWeight();
  else if (id === 'settingsThresholdPace') {
    const saved = saveThresholdPaceForUnit(e.target.value, appState.settings?.distanceUnit);
    showToast(saved ? 'Threshold pace saved' : 'Enter pace as mm:ss', !saved);
  }
  else if (id === 'settingsStepGoal') saveStepGoal();
  else if (id === 'settingsReminderTime')    saveReminderTime();
  else if (id === 'settingsStreakAlertTime') saveStreakAlertTime();
}, true);

document.addEventListener('input', (e) => {
  if (_datedWorkoutPreview && e.target.closest?.('#trainCockpit')) _datedWorkoutPreview = false;
  if (e.target.id === 'elSearchInput') handleExerciseSearch(e.target.value);
  else if (e.target.id === 'exLibSearch') {
    _libraryFilters = { ..._libraryFilters, query: e.target.value, page: 1 };
    void updateTrainLibrary();
  }
  else if (e.target.id === 'compareSearchInput') handleCompareSearch(e.target.value);
});

document.addEventListener('change', (e) => {
  const id = e.target.id;
  if (id !== 'exLibMuscle' && id !== 'exLibCategory' && id !== 'exLibEquipment') return;
  _libraryFilters = {
    ..._libraryFilters,
    muscleGroup: id === 'exLibMuscle' ? e.target.value : _libraryFilters.muscleGroup,
    category: id === 'exLibCategory' ? e.target.value : _libraryFilters.category,
    equipment: id === 'exLibEquipment' ? e.target.value : _libraryFilters.equipment,
    page: 1,
  };
  void updateTrainLibrary();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'exLibNewName') {
    e.preventDefault();
    void createLibraryExercise();
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'prGoalInput') {
    e.preventDefault();
    handleProfileAction('confirm-pr-goal', e.target);
  }
  if (e.key === 'Escape' && !e.defaultPrevented) {
    const modal = document.getElementById('prGoalModal');
    if (modal?.classList.contains('active')) {
      modal.classList.remove('active');
    }
  }
});

// ==========================================
// PROGRAM LIBRARY HELPERS
// ==========================================

// Custom event bridge from detail page → app.js
document.addEventListener('library:make-active', (e) => {
  const id = e.detail?.id;
  // triggerMakeActiveProgram opens the confirmation sheet and, only on an
  // explicit choice, applies the switch (which updates the library + view
  // itself). Rendering here would run before the user confirms, so it doesn't.
  if (id) triggerMakeActiveProgram(id);
});

document.addEventListener('library:view-active', () => {
  // "Manage plan" / "View active plan" now opens the one plan page.
  if (appState.activeProgramId) openPlanRoute(appState.activeProgramId);
});

document.addEventListener('library:return', () => {
  if (goBack('plan-detail')) return;
  try { returnToLibrary(); } catch (_) {}
});

// ==========================================
// BOOTSTRAP AND INITIALIZATION
// ==========================================
const getState = () => appState;
const getSelectedDay = () => selectedDay;
const getDays = () => DEFAULT_DAYS;
const saveState = (suppress, options) => saveStateToLocalStorage(suppress, options);

initEngine(getState, getDays);
initHome(getState, getSelectedDay, getDays);
initAnalytics(getState, getDays);
initBodyweightSheet(() => {
  renderAnalytics();
  if (document.getElementById('view-home')?.classList.contains('active')) renderHome();
});
initMeasurementsSheet(() => {
  renderAnalytics();
  if (document.getElementById('view-home')?.classList.contains('active')) renderHome();
});
initDragDrop(getState, getSelectedDay, saveState);
initWorkout(getState, getSelectedDay, getDays, saveState, switchGlobalAppTab, scheduleLocalSave);
initSettings(getState);
initRunLogger(getState);
initOnboarding(getState);
initSexGate(getState);
document.addEventListener('profile:sex-selected', () => { try { hydrateCurrentView(); } catch { /* surface refreshes on next navigation */ } });
initProgramLibrary(appState);
initAthleteProfile(getState, getDays, saveState);
initActivities(getState, saveState);
initCustomizeSheet(getState, saveStateToLocalStorage, () => hydrateCurrentView());
initWeekPanelInteractions({
  getState,
  programLookup: (id) => getProgramById(id),
  saveState: (suppress) => saveStateToLocalStorage(suppress),
  rerender: (surface, focus) => {
    if (surface === 'train') {
      renderTrainLandingView();
      focusWeekPanel('train', focus);
    } else {
      renderHome();
      focusWeekPanel('home', focus);
    }
  },
});

document.addEventListener('session:deleted', () => {
  try { hydrateCurrentView(); } catch (_) {}
});

// Save auto-filled inputs, persist km splits, and render the pace-zone map after GPS tracking finishes.
document.addEventListener('gps:recovered', (e) => {
  const detail = /** @type {CustomEvent} */ (e).detail || {};
  if (detail.quickActivity) {
    openActivityScreen(detail.activityType === 'walk' ? 'walk' : 'run');
  } else {
    launchActiveWorkoutCockpit();
  }
});

document.addEventListener('gps:route-saved', (e) => {
  const { week, day, sessionId, distKm, splits, quickActivity } = e.detail;

  if (!quickActivity && String(week) === String(appState.currentWeek) && day === selectedDay) {
    try { commitWorkoutUIState(); } catch (_) {}
  }
  try {
    renderRunMap(week, day, distKm, {
      splits,
      thresholdSec: appState.thresholdPaceSeconds,
      activationId: appState.activeActivationId,
      sessionId,
    });
  } catch (_) {}
});

// === DEVICE IMPORT WIRING ===

initGarminRunImport((file) => openFitImportFlow([file], {
  getState: () => appState,
  saveState: (suppress) => saveStateToLocalStorage(suppress),
  showToast: (message, isError) => showToast(message, isError),
  openHistory: false,
  context: { cockpit: 'run' },
  onComplete: () => { try { hydrateCurrentView(); } catch (_) {} },
}));

initGarminGymImport((file) => openFitImportFlow([file], {
  getState: () => appState,
  saveState: (suppress) => saveStateToLocalStorage(suppress),
  showToast: (message, isError) => showToast(message, isError),
  openHistory: false,
  context: { cockpit: 'strength' },
  onComplete: () => { try { hydrateCurrentView(); } catch (_) {} },
}));


async function exportProgramJson(programId) {
  const program = getProgramById(programId);
  if (!program) { showToast('Plan not found', true); return; }
  try {
    const file = buildPlanFile(program);
    const result = await saveTextExport({
      filename: planFilename(program),
      content: JSON.stringify(file, null, 2),
      mime: 'application/json',
    });
    const copy = exportResultMessage(result, 'Plan');
    showToast(copy.message, copy.error);
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'Plan export failed', true);
  }
}

async function handlePlanImportFile(file) {
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('That plan file is too large.', true); return; }
  let raw;
  try {
    raw = await file.text();
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'That plan file could not be read.', true);
    return;
  }
  await handlePlanImportRaw(raw);
}

async function handlePlanImportRaw(raw) {
  if (String(raw || '').length > 2 * 1024 * 1024) { showToast('That plan file is too large.', true); return; }
  try {
    let data;
    try { data = JSON.parse(raw); }
    catch { throw new Error('That file is not valid JSON.'); }
    const existingPrograms = Array.isArray(appState.customPrograms) ? appState.customPrograms : [];
    const existingIds = existingPrograms.map((item) => item.id);
    let program;
    if (isOpenGymPlan(data)) {
      const parsed = parseOpenGymPlan(raw);
      if (parsed.unknownIds.length || parsed.unsupported.length) {
        const skipped = [
          parsed.unknownIds.length ? `${parsed.unknownIds.length} exercise id${parsed.unknownIds.length === 1 ? '' : 's'} could not be found` : '',
          parsed.unsupported.length ? `${parsed.unsupported.length} timed/cardio exercise${parsed.unsupported.length === 1 ? '' : 's'} are not supported yet` : '',
        ].filter(Boolean).join('; ');
        const ok = await confirmModal({
          title: 'Import the rest of this plan?',
          message: `${skipped}. The remaining exercises will be imported with their sets, reps and starting weights.`,
          confirmLabel: 'Import the rest',
        });
        if (!ok) return;
      }
      program = createOpenGymProgram(parsed, {
        // Starting loads are stored canonically; the plan's own unit is read
        // from the file and converted into kilograms here.
        unit: 'kg',
        existingIds,
      });
    } else {
      const inspection = inspectPlanFile(raw);
      const duplicates = findDuplicatePrograms(inspection.plan, existingPrograms);
      const ok = await confirmModal({
        title: duplicates.length
          ? 'Import another copy?'
          : inspection.adjustmentCount
            ? 'Import plan with adjustments?'
            : 'Import plan?',
        message: planImportPreviewLines(inspection.plan, inspection, duplicates).join('\n'),
        confirmLabel: duplicates.length ? 'Import another copy' : 'Import plan',
        cancelLabel: 'Cancel',
      });
      if (!ok) return;
      program = createImportedProgram(inspection.plan, existingIds);
    }
    // Storage first, memory second: a failed local write leaves both the saved
    // document and the in-memory plans untouched.
    const previousPrograms = appState.customPrograms;
    appState.customPrograms = [...existingPrograms, program];
    const saved = await saveStateToLocalStorage(true, { requireLocal: true });
    if (saved === false) {
      appState.customPrograms = previousPrograms;
      showToast('That plan could not be saved on this device. Nothing was imported.', true);
      return;
    }
    showLibraryTab('my');
    showToast(`Imported ${program.name}`);
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'That plan could not be imported', true);
  }
}

async function exportRoutineJson(routineId) {
  const routine = findRoutine(appState, routineId);
  if (!routine) { showToast('Routine not found', true); return; }
  try {
    const file = buildRoutineFile(routine);
    const result = await saveTextExport({
      filename: routineFilename(routine),
      content: JSON.stringify(file, null, 2),
      mime: 'application/json',
    });
    const copy = exportResultMessage(result, 'Routine');
    showToast(copy.message, copy.error);
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'Routine export failed', true);
  }
}

async function handleRoutineImportFile(file) {
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('That routine file is too large.', true); return; }
  try {
    const raw = await file.text();
    const inspection = inspectRoutineFile(raw);
    const existing = Array.isArray(appState.routines) ? appState.routines : [];
    if (existing.length >= MAX_ROUTINES) {
      showToast(`Your routine library is full (${MAX_ROUTINES}). Delete a routine before importing another.`, true);
      return;
    }
    const duplicates = findDuplicateRoutines(inspection.routine, existing);
    const ok = await confirmModal({
      title: duplicates.length
        ? 'Import another copy?'
        : inspection.adjustmentCount
          ? 'Import routine with adjustments?'
          : 'Import routine?',
      message: routineImportPreviewLines(inspection.routine, inspection, duplicates).join('\n'),
      confirmLabel: duplicates.length ? 'Import another copy' : 'Import routine',
      cancelLabel: 'Cancel',
    });
    if (!ok) return;
    const routine = createImportedRoutine(inspection.routine, existing.map((entry) => entry?.id).filter(Boolean));
    const previousRoutines = appState.routines;
    appState.routines = [...existing, routine];
    const saved = await saveStateToLocalStorage(true, { requireLocal: true });
    if (saved === false) {
      appState.routines = previousRoutines;
      showToast('That routine could not be saved on this device. Nothing was imported.', true);
      return;
    }
    showLibraryTab('my');
    showToast(`Imported ${routine.name}`);
  } catch (error) {
    showToast(error instanceof Error ? error.message : 'That routine could not be imported', true);
  }
}

function checkForAutomaticWeekAdvance() {
  if (appState.settings?.autoAdvanceWeek === false) return;
  if (!appState.weekStartedAt) {
    appState.weekStartedAt = startOfProgramWeek();
    saveStateToLocalStorage(true);
    return;
  }
  const today = todayKey();
  if (appState.weekAdvanceSnoozedUntil && today < appState.weekAdvanceSnoozedUntil) return;
  const startKey = localDayKey(appState.weekStartedAt);
  const diffDays = startKey ? daysBetween(startKey, today) : null;
  if (diffDays == null || diffDays < 7) return;

  const currentWeekNumeric = parseInt(appState.currentWeek, 10);
  const activeProgram = getProgramById(appState.activeProgramId);
  const maxWeek = activeProgram.totalWeeks || 12;

  if (currentWeekNumeric >= maxWeek) {
    appState.weekStartedAt = startOfProgramWeek();
    saveStateToLocalStorage(true);
    return;
  }

  const nextWeekString = (currentWeekNumeric + 1).toString();
  const modal = document.getElementById('weekAdvanceModal');
  const msgEl = document.getElementById('weekAdvanceMessage');

  if (modal && msgEl) {
    msgEl.textContent = `It's been ${diffDays} days since you started Week ${appState.currentWeek}. Start Week ${nextWeekString}?`;
    modal.setAttribute('data-pending-week', nextWeekString);
    modal.classList.add('active');
  }
}

// ── Program Rating Modal ──────────────────────────────────────────────────

let _ratingProgramId  = null;
let _ratingSelected   = 0;

function _openRatingModal(programId) {
  _ratingProgramId = programId;
  _ratingSelected  = 0;
  const modal = document.getElementById('programRatingModal');
  if (!modal) return;
  const nameEl = document.getElementById('ratingModalProgramName');
  if (nameEl) {
    const prog = getProgramById(programId);
    nameEl.textContent = prog?.name || programId || 'Current Program';
  }
  const existing = getPersonalRating(programId);
  _highlightStars(existing?.rating || 0);
  const ta = document.getElementById('ratingReviewText');
  if (ta) ta.value = existing?.review || '';
  modal.classList.add('active');
}

function _closeRatingModal() {
  document.getElementById('programRatingModal')?.classList.remove('active');
}

function _highlightStars(n) {
  _ratingSelected = n;
  document.querySelectorAll('.rating-star').forEach(s => {
    const r = parseInt(s.dataset.rating, 10);
    s.style.opacity = r <= n ? '1' : '0.35';
    s.style.color   = r <= n ? '#f59e0b' : '';
  });
}

function _submitProgramRating() {
  if (!_ratingProgramId || _ratingSelected === 0) {
    showToast('Please select a rating (1–5 stars).');
    return;
  }
  const review = document.getElementById('ratingReviewText')?.value?.trim() || '';
  savePersonalRating(_ratingProgramId, _ratingSelected, review);
  showToast('Rating saved!');
  _closeRatingModal();
}

// ==========================================
// ANDROID HARDWARE / GESTURE BACK
// Native MainActivity calls window.__onAndroidBack() and only exits the app
// when we return anything other than 'handled'. Close the topmost open surface
// first (modal → settings → detail/builder), then fall back to the Home tab,
// then let the OS exit.
// ==========================================
if (typeof window !== 'undefined') {
  window.__onAndroidBack = function () {
    // An expanded inline Home Workout options group is the shallowest surface:
    // Back collapses it in place before navigating away or leaving Home.
    if (closeHomeWorkoutOptions()) return 'handled';
    // A transient overflow/action menu is the shallowest surface — Back dismisses
    // it first (it manages no history of its own to avoid modal collisions).
    if (isActionMenuOpen()) { closeActionMenu(); return 'handled'; }

    // Shared dialog/sheet stack owns modal dismissal, focus restoration and
    // semantics. This also covers surfaces whose visual class is not `.active`.
    // A non-dismissible modal (mandatory Sex gate/onboarding) returns true and
    // keeps focus, so Android Back cannot bypass it.
    if (requestCloseTopModal()) return 'handled';
    if (activeTab === 'workout' && dismissWorkoutSwipeRow()) return 'handled';

    // 0) Full-screen history/detail and session recap sit above everything.
    if (requestActivitiesBack()) return 'handled';
    if (isSessionRecapOpen()) { closeSessionRecap(); return 'handled'; }

    // 0b) Quick Start Activity tracker — back cancels the in-progress activity.
    if (isActivityScreenOpen()) { cancelQuickActivity(); return 'handled'; }

    // 1) Generic modals using the .active convention (today-summary, rating,
    //    pr-goal, create-program, week-advance, deload, etc.)
    const activeModal = document.querySelector('.modal.active, [data-modal].active');
    if (activeModal) { activeModal.classList.remove('active'); return 'handled'; }

    // 2) Modals/sheets toggled via inline display (fasting, today-summary fallback)
    const displayModal = [...document.querySelectorAll('.modal, .bottom-sheet, .detail-overlay')]
      .find(el => el.style && (el.style.display === 'flex' || el.style.display === 'block'));
    if (displayModal) { displayModal.style.display = 'none'; return 'handled'; }

    // 3) Settings overlay
    const settingsOverlay = document.getElementById('settingsOverlay');
    if (settingsOverlay && settingsOverlay.classList.contains('active')) { backSettingsRoute(); return 'handled'; }

    if (goBack()) return 'handled';

    // 4) Program detail / builder stack → back to library
    const detailScreen = document.getElementById('programDetailScreen');
    const builder      = document.getElementById('builderViewContainer');
    if ([detailScreen, builder].some(el => el && el.style.display !== 'none' && getComputedStyle(el).display !== 'none')) {
      try { returnToLibrary(); } catch (_) {}
      switchProgramMode('library');
      return 'handled';
    }

    // 5) Not on Home → go Home rather than exit
    if (activeTab !== 'home') { switchGlobalAppTab('home'); return 'handled'; }

    // 6) Nothing to close — let the native layer handle exit
    return 'exit';
  };
}

// Enforce declared min/max on number inputs (e.g. RPE fields carry max="10").
// Browsers don't clamp type=number on their own, so a stray "50" RPE would sail
// through and skew analytics. This bites only when a value exceeds the declared
// bound, so normal typing is untouched.
// Only clamp the upper bound on input: a value above max is invalid no matter
// what's typed next. Min is deliberately NOT clamped here — a partial entry like
// "1" toward "150" is smaller than a min of 30 and would be snapped away
// mid-typing. Low bounds are enforced on commit by the readers instead.
document.addEventListener('input', (e) => {
  const t = e.target;
  if (!(t instanceof HTMLInputElement) || t.type !== 'number' || t.value === '' || t.max === '') return;
  const v = parseFloat(t.value);
  if (!Number.isNaN(v) && v > parseFloat(t.max)) t.value = t.max;
});

// Persistent offline indicator — reflects connectivity so the user knows their
// logging still works (and stays on-device) while the network is down.
function initOfflineIndicator() {
  const el = document.getElementById('offlineIndicator');
  if (!el) return;
  const sync = () => { el.hidden = navigator.onLine; };
  window.addEventListener('online', sync);
  window.addEventListener('offline', sync);
  sync();
}

async function bootstrapApp() {
  try {
    paintIcons(document);                     // fill [data-icon] chrome (nav + hub) with the SVG set
    initNavigationHistory();
    initModalStack(document);
    // LG2: one app-lifetime tracker for the real visible height and one
    // delegated focus handler, so sheets and every numeric field clear the
    // on-screen keyboard. No caller may clear these.
    trackVisibleViewport(window);
    trackFocusVisibility(window);
    initOfflineIndicator();
    initSessionRecap(() => appState);
    initAutomaticBackups(() => appState);
    // Recap entry points: after finishing a session, and tapping a logged day.
    document.addEventListener('session:finished', (e) => {
      closeActivityScreen();
      openSessionRecap(e.detail?.week, e.detail?.day, e.detail?.sessionId, { finished: true });
    });
    document.addEventListener('app:open-recap',   (e) => openSessionRecap(e.detail?.week, e.detail?.day));
    document.addEventListener('app:backdate-session', (e) => startBackdatedSession(e.detail?.date));
    document.addEventListener('app:open-activities', (e) => openActivities({
      date: e.detail?.date || null,
      directIfSingle: e.detail?.directIfSingle === true,
      filter: e.detail?.filter || 'all',
      activationId: e.detail?.activationId || null,
      label: e.detail?.label || null,
      view: e.detail?.view === 'calendar' ? 'calendar' : undefined,
    }, e.detail?.trigger || null));
    determineDefaultCalendarDay();
    await pullEngineDataFromStorage();
    // Recovery may immediately attach a device-local active session to app
    // state, so the stored training history must be loaded first.
    initGpsTracker();
    initWorkoutWakeLock();
    // Android-only catch-up. This is deliberately fire-and-forget so a slow or
    // unavailable document provider can never block app startup.
    void checkDailyAutomaticBackup();

    // Decide the profile entry state before opening any direct route: a fresh
    // install must see the required onboarding (including Sex) even when the
    // launch URL names a Settings page, and an existing profile still resolves
    // Sex through the mandatory gate.
    const showOnboarding = shouldShowOnboarding();
    const currentTab = getActiveProgramIssue(appState) ? 'program' : (activeTab || 'home');
    const currentDay = selectedDay || 'mon';

    verifyWeekStorageSchema(appState.currentWeek);
    setCockpitActiveDay(currentDay);
    switchGlobalAppTab(currentTab, { deferHydration: bootingIntoSettings && !showOnboarding });
    if (bootingIntoSettings) {
      if (showOnboarding) {
        history.replaceState(history.state, '', `${location.pathname}${location.search}`);
      } else {
        // Paint a directly loaded Settings route before the first Home render
        // can open a milestone. The normal Home lifecycle starts on return.
        initializeSettingsDeepLink(hydrateCurrentView);
      }
      bootingIntoSettings = false;
    }
    checkActiveTimerOnLoad(activeWorkoutTimerKey());
    window._hybridGetProgram = () => getProgramById(appState.activeProgramId);
    window._hybridGetWorkoutLifecycle = () => getActiveWorkoutGuard();
    window._hybridFlushWorkoutForRestart = () => flushActiveWorkoutForRestart({ skipCommit: _datedWorkoutPreview });
    applySettingsOnBoot(appState);
    // A rest that was running when the page unloaded resumes from its absolute
    // end time — backgrounding or a reload must not silently end the countdown.
    // It is reconciled when the athlete selects a workout, not against the boot
    // day default (which would discard a valid rest logged on another day).
    restoreRestTimer();
    applyModuleVisibility(appState);
    checkForAutomaticWeekAdvance();
    initNotifications(() => appState);
    if (showOnboarding) setTimeout(() => startOnboarding(), 300);
    else syncSexGate();

  } catch (fatalLifecycleError) {
    console.error("Critical layout generation block runtime defense:", fatalLifecycleError);
  }

}

if (document.readyState === 'loading') {
  document.addEventListener("DOMContentLoaded", bootstrapApp);
} else {
  bootstrapApp();
}
