// @ts-check
// =============================================================================
// ACTIVITY RECORDINGS — links between FIT sensor evidence and History workouts
//
// Recording summaries and links are compact JSON in `appState.activityRecordings`;
// detailed streams live in IndexedDB (`activityStreams`). A standalone import
// creates one archived week with `week.recordingId`; attaching to an existing
// workout only sets `week.attachedRecordingId` and never creates another
// History row or modifies OpenHybrid-confirmed sets/notes/titles.
// =============================================================================
import { activityTypeDefinition, normalizeActivityType, activityTypeLabel } from './classification.js';
import { activityRecordKey, strengthActivityKey, runActivityKey, getCustomActivityTitle, copyActivityTitle } from './titles.js';
import { runSessionsForDay, upsertRunSession, clearRunSessions } from '../state/run-sessions.js';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);

export function ensureActivityCollections(state) {
  if (!isRecord(state.activityTitles)) state.activityTitles = {};
  if (!isRecord(state.activityRecordings)) state.activityRecordings = {};
  if (!isRecord(state.activityTypeOverrides)) state.activityTypeOverrides = {};
  return state;
}

export function dayForLocalDate(localDate) {
  const [year, month, day] = String(localDate || '').split('-').map(Number);
  if (!year || !month || !day) return 'mon';
  return DAYS[new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay()] || 'mon';
}

export function formatActivityDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function getRecording(state, recordingId) {
  if (!recordingId) return null;
  return state?.activityRecordings?.[recordingId] || null;
}

export function recordingsList(state) {
  return Object.values(state?.activityRecordings || {}).filter((recording) => isRecord(recording) && typeof recording.id === 'string');
}

export function recordingForActivity(state, activityId) {
  if (!activityId) return null;
  const direct = recordingsList(state).find((recording) =>
    recording.linkedActivityId === activityId || recording.standaloneActivityId === activityId);
  return direct || null;
}

export function recordingForWeekDay(state, weekKey, day) {
  const week = state?.weeks?.[weekKey];
  if (!week) return null;
  const id = week.recordingId || week.attachedRecordingId;
  return id ? getRecording(state, id) : null;
}

/** Activity id that a standalone import will produce. */
export function standaloneActivityIdFor(recording) {
  const classification = activityTypeDefinition(recording?.activityType);
  if (classification.kind === 'run') return `run:${recording.id}`;
  if (classification.kind === 'strength') return `strength:${recording.id}`;
  return activityRecordKey(recording.id);
}

function existingActivitySummary(state, weekKey, day) {
  const week = state?.weeks?.[weekKey] || {};
  const date = week.dates?.[day] || null;
  const sessions = runSessionsForDay(week, day);
  if (sessions.length) {
    return sessions.map((run, index) => ({
      activityId: runActivityKey(weekKey, day, run.sessionId || null, index),
      weekKey, day,
      kind: 'run',
      title: week.sessionTitle || run.name || (run.type === 'walk' ? 'Walk' : 'Run'),
      localDate: run.localDate || date,
      startTs: Number.isFinite(Number(run.startTs)) ? Number(run.startTs) : null,
      durationSec: parseTimeToSeconds(run.time),
      activityType: normalizeActivityType(run.activityType || (run.type === 'walk' ? 'walking' : 'running')),
      sessionId: run.sessionId || null,
      weekSource: week.source || null,
      hasRecording: !!(week.recordingId || week.attachedRecordingId || run.recordingId),
      weekHasMultipleRunsOrWork: sessions.length > 1,
    }));
  }
  const id = strengthActivityKey(weekKey, day, week.sessionId || null);
  const lifts = week.lifts?.[day] || {};
  const workingSets = Object.values(lifts).reduce((sum, sets) => sum + (Array.isArray(sets) ? sets.filter((s) => s?.c === true).length : 0), 0);
  const stats = week.gymStats?.[day] || {};
  const hasStats = ['time', 'avgHR', 'maxHR', 'cals', 'trainingEffect', 'te', 'gymSets'].some((key) => stats[key] != null && String(stats[key]).trim() !== '');
  if (!workingSets && !hasStats) return [];
  return [{
    activityId: id, weekKey, day, kind: 'strength',
    title: week.sessionTitle || (week.source === 'csv-import' ? 'Imported Workout' : 'Strength workout'),
    localDate: date,
    startTs: Number.isFinite(Number(stats.startTs)) ? Number(stats.startTs) : null,
    durationSec: parseTimeToSeconds(stats.time),
    activityType: normalizeActivityType(week.activityType || 'strength'),
    sessionId: week.sessionId || null,
    weekSource: week.source || null,
    hasRecording: !!(week.recordingId || week.attachedRecordingId),
    hasOtherContent: runSessionsForDay(week, day).length > 0,
  }];
}

export function parseTimeToSeconds(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const text = String(value ?? '').trim();
  if (!text) return null;
  const parts = text.split(':').map(Number);
  if (parts.some((part) => !Number.isFinite(part))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

/**
 * Find existing recordings and potential workouts that could match a new FIT
 * recording. Never mutates; UI presents these so the athlete explicitly picks
 * import-as-new, attach, or enrich.
 */
export function findImportMatches(state, recording) {
  ensureActivityCollections(state);
  const existingRecording = getRecording(state, recording.id);
  const matches = [];
  const recordingType = normalizeActivityType(recording.activityType);
  const classKind = activityTypeDefinition(recordingType).kind;
  const start = finiteOrNull(recording.startTs);
  const end = finiteOrNull(recording.endTs);
  const duration = finiteOrNull(recording.durationSec);
  const date = recording.localDate;
  for (const [weekKey, week] of Object.entries(state.weeks || {})) {
    if (!isRecord(week)) continue;
    const days = new Set([...Object.keys(week.dates || {}), ...Object.keys(week.lifts || {}), ...Object.keys(week.runSessions || {})]);
    for (const day of days) {
      const localDate = week.dates?.[day] || null;
      if (date && localDate && date !== localDate) continue;
      const candidates = existingActivitySummary(state, weekKey, day);
      for (const candidate of candidates) {
        if (candidate.activityId === existingRecording?.linkedActivityId) continue;
        // Existing Garmin recording already attached to this slot is handled by
        // the duplicate branch; skip it as a generic candidate.
        if (week.attachedRecordingId === recording.id) continue;
        const reasons = [];
        let score = 0;
        let conflict = false;
        if (candidate.localDate && date && candidate.localDate === date) { reasons.push('same_date'); score += 2; }
        if (start != null && candidate.startTs != null) {
          const deltaMin = Math.abs(start - candidate.startTs) / 60000;
          if (deltaMin <= 2) { reasons.push('start_time'); score += 6; }
          else if (deltaMin <= 30) { reasons.push('nearby_start'); score += 2; }
          else conflict = true;
          const candidateEnd = candidate.startTs + (candidate.durationSec || duration || 0) * 1000;
          if (end != null && candidate.durationSec != null && start < candidateEnd && end > candidate.startTs) {
            reasons.push('overlapping_time'); score += 3;
          }
        }
        if (candidate.durationSec != null && duration != null) {
          const delta = Math.abs(candidate.durationSec - duration);
          if (delta <= 180) { reasons.push('similar_duration'); score += 2; }
          else if (delta > Math.max(900, duration * 0.5)
            && !(candidate.localDate && date && candidate.localDate === date
              && candidate.kind === 'strength' && !activityTypeDefinition(recordingType).motorized)) conflict = true;
        }
        const candidateType = normalizeActivityType(candidate.activityType || (candidate.kind === 'run' ? 'running' : 'strength'));
        const candidateClass = activityTypeDefinition(candidateType).kind;
        if (candidateClass === classKind) { reasons.push('activity_type'); score += 2; }
        else if (!(recordingType === 'functional' || recordingType === 'hiit' || recordingType === 'cardio' || recordingType === 'circuit' || recordingType === 'cross_training') || candidateClass !== 'strength') {
          conflict = true;
        }
        if (!reasons.includes('same_date') && start != null && candidate.startTs == null) {
          // Without a date match there is no safe suggestion.
          conflict = true;
        }
        if (!reasons.length) continue;
        // Strengths on the same date are candidates even without a start time;
        // the preview labels uncertainty and never auto-selects attachment.
        matches.push({
          ...candidate,
          score,
          confidence: conflict ? 'low' : score >= 8 ? 'high' : score >= 4 ? 'medium' : 'low',
          reasons,
          conflict,
          canAttach: !conflict && candidate.kind !== 'activity',
        });
      }
    }
  }
  // Non-week standalone recordings/activities? Legacy archived weeks are already scanned.
  const legacyMatches = matches
    .filter((match) => match.kind !== 'activity')
    .sort((a, b) => b.score - a.score || String(b.localDate || '').localeCompare(String(a.localDate || '')));
  return {
    existingRecording,
    duplicateRecording: !!existingRecording,
    legacyCandidate: !existingRecording && legacyMatches.length ? legacyMatches[0] : null,
    matches: legacyMatches,
  };
}

function finiteOrNull(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function splitSummaryFromStream(stream) {
  const laps = Array.isArray(stream?.laps) ? stream.laps : [];
  return laps.map((lap, index) => ({
    lap: index + 1,
    time: lap.durationSec ?? lap.elapsedSec ?? 0,
    dist: lap.distanceM != null ? lap.distanceM / 1000 : 0,
    avgHR: lap.avgHR ?? 0,
  }));
}

/** Build the persisted run-session projection for a standalone run/walk recording. */
export function runFieldsFromRecording(recording, stream = null) {
  const classification = activityTypeDefinition(recording.activityType);
  const duration = recording.durationSec ?? recording.elapsedSec;
  const laps = Array.isArray(stream?.laps) ? stream.laps : [];
  return {
    dist: recording.distanceM != null ? (recording.distanceM / 1000).toFixed(2) : '',
    time: formatActivityDuration(duration),
    type: classification.runType === 'walk' ? 'walk' : 'run',
    rpe: '',
    name: recording.originalTitle || activityTypeLabel(recording.activityType),
    activityType: normalizeActivityType(recording.activityType),
    recordingId: recording.id,
    avgHR: recording.avgHR != null ? Math.round(recording.avgHR) : '',
    maxHR: recording.maxHR != null ? Math.round(recording.maxHR) : '',
    elev: recording.totalAscentM != null ? Math.round(recording.totalAscentM) : '',
    descent: recording.totalDescentM != null ? Math.round(recording.totalDescentM) : '',
    cals: recording.calories != null ? Math.round(recording.calories) : '',
    avgCadence: recording.avgCadence != null ? Math.round(recording.avgCadence) : '',
    trainingEffect: recording.aerobicTrainingEffect != null ? recording.aerobicTrainingEffect : '',
    anaerobicTE: recording.anaerobicTrainingEffect != null ? recording.anaerobicTrainingEffect : '',
    hrZones: recording.hrZones || null,
    splits: laps.map((lap, index) => ({
      lap: index + 1,
      time: lap.durationSec ?? lap.elapsedSec ?? 0,
      dist: lap.distanceM != null ? lap.distanceM / 1000 : 0,
      avgHR: lap.avgHR ?? 0,
    })),
    notes: '',
  };
}

/** Ensure one standalone run session exists for a recording without duplicating. */
function ensureStandaloneRunSession(week, day, recording, stream = null) {
  const localDate = recording.localDate || week.dates?.[day] || '';
  const sessions = runSessionsForDay(week, day);
  const existing = sessions.find((run) => run.sessionId === recording.id || run.recordingId === recording.id);
  if (existing) {
    upsertRunSession(week, day, {
      ...existing,
      recordingId: recording.id,
      type: activityTypeDefinition(recording.activityType).runType === 'walk' ? 'walk' : 'run',
      activityType: normalizeActivityType(recording.activityType),
    }, { sessionId: recording.id, source: 'fit', localDate, startTs: recording.startTs });
    return;
  }
  const fields = runFieldsFromRecording(recording, stream);
  upsertRunSession(week, day, fields, { sessionId: recording.id, source: 'fit', localDate, startTs: recording.startTs });
}

/** Clear any week or run-session link pointing at this recording without deleting it. */
function clearRecordingLinks(state, recordingId) {
  if (!state?.weeks || !recordingId) return;
  for (const week of Object.values(state.weeks)) {
    if (!isRecord(week)) continue;
    if (week.attachedRecordingId === recordingId) delete week.attachedRecordingId;
    const byDay = week.runSessions;
    if (!byDay || typeof byDay !== 'object') continue;
    for (const day of Object.keys(byDay)) {
      const list = Array.isArray(byDay[day]) ? byDay[day] : [];
      for (const run of list) {
        if (run && run.recordingId === recordingId) {
          upsertRunSession(week, day, { ...run, recordingId: null }, {
            sessionId: run.sessionId, source: run.source, localDate: run.localDate, startTs: run.startTs,
          });
        }
      }
    }
  }
}

/** Create a standalone archived week/activity row for a new recording. */
export function applyStandaloneRecording(state, recording, options = {}) {
  ensureActivityCollections(state);
  if (!state.weeks) state.weeks = {};
  const id = recording.id;
  const existingWeekKey = Object.values(state.weeks).find((week) => week?.recordingId === id) ? true : false;
  if (existingWeekKey || state.activityRecordings[id]) return { ok: false, reason: 'already-imported' };
  const localDate = String(recording.localDate || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(localDate)) return { ok: false, reason: 'missing-date' };
  const day = options.day || dayForLocalDate(localDate);
  const weekKey = `arch:fit:${id}`;
  const classification = activityTypeDefinition(recording.activityType);
  const duration = recording.durationSec ?? recording.elapsedSec;
  const week = {
    activationId: 'imported',
    programId: 'imported',
    sessionId: id,
    sessionTitle: recording.originalTitle || recording.title || activityTypeLabel(recording.activityType),
    source: 'fit-import',
    sourceActivityId: `fit:${id}`,
    recordingId: id,
    activityType: normalizeActivityType(recording.activityType),
    activityClass: classification.kind,
    dates: { [day]: localDate },
    lifts: { [day]: {} },
    liftOrder: { [day]: [] },
    liftMeta: { [day]: {} },
    notes: { [day]: '' },
    gymRpe: { [day]: '' },
    bodyWeight: {},
    gymStats: { [day]: {} },
    sessionStatus: { [day]: 'finished' },
    sessionSummary: {},
    runs: {},
    runSessions: {},
  };
  let activityId;
  if (classification.kind === 'run') {
    activityId = `run:${id}`;
    const run = runFieldsFromRecording({ ...recording, id }, options.stream);
    upsertRunSession(week, day, run, { sessionId: id, source: 'fit', localDate, startTs: recording.startTs });
  } else if (classification.kind === 'strength') {
    activityId = `strength:${id}`;
    const gymSets = (options.stream?.sets || []).filter((set) => set.repetitions > 0 || set.weightKg > 0).map((set, index) => ({
      set: index + 1,
      reps: set.repetitions || 0,
      weight: set.weightKg || 0,
      category: set.category || '',
    }));
    week.gymStats[day] = {
      time: formatActivityDuration(duration),
      avgHR: recording.avgHR != null ? Math.round(recording.avgHR) : '',
      maxHR: recording.maxHR != null ? Math.round(recording.maxHR) : '',
      cals: recording.calories != null ? Math.round(recording.calories) : '',
      trainingEffect: recording.aerobicTrainingEffect != null ? recording.aerobicTrainingEffect : '',
      anaerobicTE: recording.anaerobicTrainingEffect != null ? recording.anaerobicTrainingEffect : '',
      gymSets: gymSets.length ? gymSets : null,
    };
  } else {
    activityId = activityRecordKey(id);
  }
  state.weeks[weekKey] = week;
  state.activityRecordings[id] = {
    ...recording,
    importedAt: recording.importedAt || Date.now(),
    updatedAt: Date.now(),
    linkedActivityId: activityId,
    standaloneActivityId: activityId,
    attachedWeekKey: weekKey,
    attachedDay: day,
    attachmentKind: 'standalone',
    supplementary: false,
    legacyEnriched: false,
  };
  return { ok: true, activityId, weekKey, day };
}

/** Attach/update a recording on an existing workout without creating a duplicate. */
export function applyAttachRecording(state, recording, match, options = {}) {
  ensureActivityCollections(state);
  const weekKey = match?.weekKey || options.weekKey;
  const day = match?.day || options.day;
  const week = state?.weeks?.[weekKey];
  if (!week || !day) return { ok: false, reason: 'workout-not-found' };
  let replacedRecordingId = null;
  if (week.attachedRecordingId && week.attachedRecordingId !== recording.id) {
    if (options.replaceExisting === false) return { ok: false, reason: 'already-attached' };
    replacedRecordingId = week.attachedRecordingId;
    clearRecordingLinks(state, replacedRecordingId);
    delete state.activityRecordings[replacedRecordingId];
    delete week.attachedRecordingId;
  }
  // If this recording id already exists and points at a standalone import,
  // do not silently orphan that week; the preview handles reimport separately.
  const existing = getRecording(state, recording.id);
  if (existing?.attachmentKind === 'standalone' && existing.attachedWeekKey !== weekKey) {
    return { ok: false, reason: 'recording-exists-standalone' };
  }
  if (existing) clearRecordingLinks(state, recording.id);
  const activityId = match?.activityId || existingActivitySummary(state, weekKey, day)[0]?.activityId || null;
  const matchKind = match?.kind || existingActivitySummary(state, weekKey, day)[0]?.kind || null;
  const matchSessionId = match?.sessionId || existingActivitySummary(state, weekKey, day)[0]?.sessionId || null;
  const sessionFields = recording.sessionFields && typeof recording.sessionFields === 'object' ? recording.sessionFields : null;
  if (matchKind === 'run' && matchSessionId) {
    // Run sessions can share a day. Link the exact session so a second run is
    // never overwritten and no duplicate History row is created.
    const list = runSessionsForDay(week, day);
    const target = list.find((run) => run.sessionId === matchSessionId);
    if (!target) return { ok: false, reason: 'workout-not-found' };
    if (target.recordingId && target.recordingId !== recording.id) {
      if (options.replaceExisting === false) return { ok: false, reason: 'already-attached' };
      replacedRecordingId = target.recordingId;
      clearRecordingLinks(state, replacedRecordingId);
      delete state.activityRecordings[replacedRecordingId];
    }
    const patch = { ...target, recordingId: recording.id };
    // Fill missing display fields from the recording, never overwrite logged ones.
    if (!String(patch.dist || '').trim() && recording.distanceM != null && !activityTypeDefinition(recording.activityType).motorized) {
      patch.dist = (recording.distanceM / 1000).toFixed(2);
    }
    if (!String(patch.time || '').trim()) patch.time = formatActivityDuration(recording.durationSec ?? recording.elapsedSec);
    if (!String(patch.avgHR || '').trim() && recording.avgHR != null) patch.avgHR = Math.round(recording.avgHR);
    if (!String(patch.maxHR || '').trim() && recording.maxHR != null) patch.maxHR = Math.round(recording.maxHR);
    if (!String(patch.cals || '').trim() && recording.calories != null) patch.cals = Math.round(recording.calories);
    if (!patch.hrZones && recording.hrZones) patch.hrZones = recording.hrZones;
    if (!patch.splits && Array.isArray(options.stream?.laps)) patch.splits = splitSummaryFromStream(options.stream);
    if (sessionFields && typeof sessionFields === 'object' && sessionFields.activityType) patch.activityType = normalizeActivityType(sessionFields.activityType);
    upsertRunSession(week, day, patch, {
      sessionId: matchSessionId, source: target.source, localDate: target.localDate,
      startTs: target.startTs, updatedTs: Date.now(),
    });
  } else {
    week.attachedRecordingId = recording.id;
  }
  state.activityRecordings[recording.id] = {
    ...existing,
    ...recording,
    importedAt: existing?.importedAt || recording.importedAt || Date.now(),
    updatedAt: Date.now(),
    linkedActivityId: activityId,
    standaloneActivityId: null,
    attachedWeekKey: weekKey,
    attachedDay: day,
    attachmentKind: 'supplementary',
    supplementary: true,
    legacyEnriched: false,
  };
  return { ok: true, activityId, weekKey, day, replacedRecordingId };
}

/** Link a comprehensive FIT recording to a summary-only legacy imported activity. */
export function applyLegacyEnrichment(state, recording, match, options = {}) {
  ensureActivityCollections(state);
  const weekKey = match?.weekKey || options.weekKey;
  const day = match?.day || options.day;
  const week = state?.weeks?.[weekKey];
  if (!week || !day) return { ok: false, reason: 'workout-not-found' };
  let replacedRecordingId = null;
  if (week.attachedRecordingId && week.attachedRecordingId !== recording.id) {
    if (options.replaceExisting === false) return { ok: false, reason: 'already-attached' };
    replacedRecordingId = week.attachedRecordingId;
    clearRecordingLinks(state, replacedRecordingId);
    delete state.activityRecordings[replacedRecordingId];
    delete week.attachedRecordingId;
  }
  const existingRec = getRecording(state, recording.id);
  if (existingRec?.attachmentKind === 'standalone' && existingRec.attachedWeekKey !== weekKey) {
    return { ok: false, reason: 'recording-exists-standalone' };
  }
  if (existingRec) clearRecordingLinks(state, recording.id);
  week.attachedRecordingId = recording.id;
  const activityId = match?.activityId || existingActivitySummary(state, weekKey, day)[0]?.activityId || null;
  const runMatch = match?.kind === 'run' && match?.sessionId ? match : null;
  if (runMatch) {
    const target = runSessionsForDay(week, day).find((run) => run.sessionId === runMatch.sessionId);
    if (target) {
      upsertRunSession(week, day, { ...target, recordingId: recording.id }, {
        sessionId: target.sessionId, source: target.source, localDate: target.localDate, startTs: target.startTs,
      });
    }
  }
  state.activityRecordings[recording.id] = {
    ...existingRec,
    ...recording,
    importedAt: recording.importedAt || Date.now(),
    updatedAt: Date.now(),
    linkedActivityId: activityId,
    standaloneActivityId: null,
    attachedWeekKey: weekKey,
    attachedDay: day,
    attachmentKind: 'legacy',
    supplementary: false,
    legacyEnriched: true,
  };
  return { ok: true, activityId, weekKey, day, replacedRecordingId };
}

/** Detach a supplementary or legacy-enriched recording without touching the workout. */
export function detachRecording(state, recordingId) {
  const recording = getRecording(state, recordingId);
  if (!recording) return { ok: false, reason: 'missing-recording' };
  if (recording.attachmentKind === 'standalone') return { ok: false, reason: 'standalone-activity' };
  clearRecordingLinks(state, recordingId);
  const week = state.weeks?.[recording.attachedWeekKey];
  if (week && week.attachedRecordingId === recordingId) delete week.attachedRecordingId;
  delete state.activityRecordings[recordingId];
  return { ok: true, recording, weekKey: recording.attachedWeekKey, day: recording.attachedDay, activityId: recording.linkedActivityId, deleteStream: true };
}

/**
 * Refresh an existing recording from a re-imported identical file without
 * creating another History row, recording, or stream. Link fields, custom
 * title ownership and a user classification override are preserved.
 */
export function applyRecordingUpdate(state, recording, existing, options = {}) {
  ensureActivityCollections(state);
  if (!existing) return { ok: false, reason: 'missing-recording' };
  if (existing.id !== recording.id) return { ok: false, reason: 'identity-mismatch' };
  const incomingUserType = recording.activityTypeSource === 'user';
  const keepExistingUserType = !incomingUserType && existing.activityTypeSource === 'user';
  const effectiveType = keepExistingUserType ? existing.activityType : recording.activityType;
  const merged = {
    ...existing,
    ...recording,
    id: existing.id,
    importedAt: existing.importedAt || recording.importedAt || Date.now(),
    updatedAt: Date.now(),
    activityType: effectiveType,
    detectedActivityType: existing.detectedActivityType || recording.detectedActivityType,
    activityTypeSource: incomingUserType || keepExistingUserType ? 'user' : (recording.activityTypeSource || 'fit'),
    activityClass: activityTypeDefinition(effectiveType).kind,
    linkedActivityId: existing.linkedActivityId,
    standaloneActivityId: existing.standaloneActivityId,
    attachedWeekKey: existing.attachedWeekKey,
    attachedDay: existing.attachedDay,
    attachmentKind: existing.attachmentKind,
    supplementary: existing.supplementary,
    legacyEnriched: existing.legacyEnriched,
    importedLegacyEnriched: existing.importedLegacyEnriched,
    notes: existing.notes || recording.notes || '',
  };
  state.activityRecordings[recording.id] = merged;
  const week = state.weeks?.[existing.attachedWeekKey];
  if (week && existing.attachmentKind === 'standalone') {
    week.activityType = merged.activityType;
    week.activityClass = merged.activityClass;
    if (activityTypeDefinition(merged.activityType).kind === 'run') {
      ensureStandaloneRunSession(week, existing.attachedDay, merged, options.stream || null);
    }
  }
  return { ok: true, recording: merged, updated: true };
}

/** Update the effective user classification while preserving the recorded FIT sport. */
export function setRecordingActivityType(state, recordingId, type) {
  ensureActivityCollections(state);
  const recording = getRecording(state, recordingId);
  if (!recording) return { ok: false, reason: 'missing-recording' };
  const normalized = normalizeActivityType(type, recording.activityType || 'other');
  const previous = recording.activityType;
  const previousClass = activityTypeDefinition(previous).kind;
  const newClass = activityTypeDefinition(normalized).kind;
  const oldId = recording.linkedActivityId || recording.standaloneActivityId || null;
  recording.activityType = normalized;
  recording.activityTypeSource = 'user';
  recording.activityClass = newClass;
  recording.updatedAt = Date.now();
  const week = state.weeks?.[recording.attachedWeekKey];
  let newId = oldId;
  if (recording.attachmentKind === 'standalone') {
    newId = newClass === 'run' ? `run:${recording.id}` : newClass === 'strength' ? `strength:${recording.id}` : activityRecordKey(recording.id);
    if (oldId && newId !== oldId) {
      if (getCustomActivityTitle(state, oldId)) copyActivityTitle(state, oldId, newId);
      if (state.activityTitles) delete state.activityTitles[oldId];
      recording.linkedActivityId = newId;
      recording.standaloneActivityId = newId;
    }
    recording.standaloneActivityId = newId;
    recording.linkedActivityId = newId;
    if (week) {
      week.activityType = normalized;
      week.activityClass = newClass;
      const day = recording.attachedDay || Object.keys(week.dates || {})[0];
      if (day) {
        if (newClass === 'run') {
          ensureStandaloneRunSession(week, day, recording, null);
          const run = runSessionsForDay(week, day).find((entry) => entry.sessionId === recording.id || entry.recordingId === recording.id);
          if (run) {
            upsertRunSession(week, day, { ...run, type: activityTypeDefinition(normalized).runType === 'walk' ? 'walk' : 'run', activityType: normalized, recordingId: recording.id }, {
              sessionId: run.sessionId, source: 'fit', localDate: run.localDate || recording.localDate, startTs: recording.startTs,
            });
          }
        } else if (previousClass === 'run') {
          clearRunSessions(week, day, recording.id);
          for (const entry of runSessionsForDay(week, day)) {
            if (entry.recordingId === recording.id) clearRunSessions(week, day, entry.sessionId);
          }
        }
      }
    }
  } else if (week) {
    week.activityTypeOverride = normalized;
  }
  return { ok: true, recording, previous, activityId: newId, previousActivityId: oldId };
}


/** Whether the recording is linked to an existing workout/workout row. */
export function recordingIsLinked(state, recording) {
  if (!recording) return false;
  if (recording.attachedWeekKey && state.weeks?.[recording.attachedWeekKey]) return true;
  return !!(recording.linkedActivityId && recordingForActivity(state, recording.linkedActivityId));
}

/**
 * Sanitize imported recording summaries. Unknown/hostile structures are
 * dropped/reported rather than reaching detail rendering, share cards or
 * matching logic. Sensor streams are separate (validated by the backup stream
 * archive importer), never trusted from arbitrary state JSON.
 * @param {any} raw
 * @param {{ dropped?: Array<{kind:string,id:string,reason:string}>, max?: number }} [options]
 */
export function sanitizeActivityRecordings(raw, options = {}) {
  const out = Object.create(null);
  if (raw == null) return out;
  if (!isRecord(raw)) {
    options.dropped?.push({ kind: 'activity recording', id: '', reason: 'recordings collection is not a map' });
    return out;
  }
  const max = Number(options.max) || 2000;
  let count = 0;
  for (const [key, value] of Object.entries(raw)) {
    if (count >= max) break;
    if (!key || key.length > 160 || key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (!isRecord(value) || value.id !== key || !/^fit_[0-9a-f]{8,32}$/.test(key)) {
      options.dropped?.push({ kind: 'activity recording', id: key, reason: 'invalid recording identity or shape' });
      continue;
    }
    const clean = sanitizeRecordingFields(value, options.dropped);
    if (!clean) continue;
    out[key] = clean;
    count += 1;
  }
  return out;
}

function sanitizeRecordingFields(value, dropped) {
  const type = normalizeActivityType(value.activityType, 'other');
  const detected = normalizeActivityType(value.detectedActivityType, type);
  const startTs = Number(value.startTs);
  if (!Number.isFinite(startTs) || startTs <= 0) {
    dropped?.push({ kind: 'activity recording', id: value.id, reason: 'invalid recording start time' });
    return null;
  }
  const num = (raw, min = -1e12, max = 1e12) => {
    if (raw == null || raw === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) && n >= min && n <= max ? n : null;
  };
  const str = (raw, max = 160) => (typeof raw === 'string' ? raw.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : null);
  const safeId = (raw) => {
    if (typeof raw !== 'string' || !raw || raw.length > 220) return null;
    if (/^[a-z]+:[A-Za-z0-9_:%.-]+$/.test(raw) || /^[A-Za-z0-9_:%-]+$/.test(raw)) return raw;
    return null;
  };
  const localDate = str(value.localDate, 10);
  if (!localDate || !/^\d{4}-\d{2}-\d{2}$/.test(localDate)) {
    dropped?.push({ kind: 'activity recording', id: value.id, reason: 'invalid recording local date' });
    return null;
  }
  const hrZones = sanitizeHrZones(value.hrZones);
  const device = isRecord(value.device) ? {
    manufacturer: str(value.device.manufacturer, 50),
    productId: num(value.device.productId, 0, 1e6),
    productName: str(value.device.productName, 80),
    model: str(value.device.model, 80),
    softwareVersion: num(value.device.softwareVersion, 0, 1e9),
    sourceFileType: str(value.device.sourceFileType, 30),
    sensors: Array.isArray(value.device.sensors) ? value.device.sensors.slice(0, 16).filter(isRecord).map((sensor) => ({
      deviceIndex: num(sensor.deviceIndex, 0, 255),
      manufacturer: str(sensor.manufacturer, 50),
      productId: num(sensor.productId, 0, 1e6),
      productName: str(sensor.productName, 80),
      softwareVersion: num(sensor.softwareVersion, 0, 1e9),
      sourceType: str(sensor.sourceType, 40),
      sensorPosition: str(sensor.sensorPosition, 40),
      batteryStatus: str(sensor.batteryStatus, 30),
    })) : [],
  } : null;
  const summaryRaw = isRecord(value.streamSummary) ? value.streamSummary : {};
  const streamSummary = {
    sampleCount: Math.max(0, Math.round(num(summaryRaw.sampleCount, 0, 1000000) || 0)),
    firstTimestamp: num(summaryRaw.firstTimestamp, 0, 1e15),
    lastTimestamp: num(summaryRaw.lastTimestamp, 0, 1e15),
    fields: Array.isArray(summaryRaw.fields) ? summaryRaw.fields.filter((f) => typeof f === 'string' && /^[A-Za-z0-9_]{1,40}$/.test(f)).slice(0, 60) : [],
    hasGps: summaryRaw.hasGps === true,
    hasHr: summaryRaw.hasHr === true,
    hasPower: summaryRaw.hasPower === true,
    hasCadence: summaryRaw.hasCadence === true,
    hasElevation: summaryRaw.hasElevation === true,
    hasTemperature: summaryRaw.hasTemperature === true,
    hrSampleCount: Math.max(0, Math.round(num(summaryRaw.hrSampleCount, 0, 1000000) || 0)),
    gapCount: Math.max(0, Math.round(num(summaryRaw.gapCount, 0, 1000000) || 0)),
    smartRecordingSuspected: summaryRaw.smartRecordingSuspected === true,
    developerFieldCount: Math.max(0, Math.round(num(summaryRaw.developerFieldCount, 0, 128) || 0)),
    duplicateTimestampsMerged: Math.max(0, Math.round(num(summaryRaw.duplicateTimestampsMerged, 0, 1000000) || 0)),
    droppedSamples: Math.max(0, Math.round(num(summaryRaw.droppedSamples, 0, 1000000) || 0)),
    sampleLimitReached: summaryRaw.sampleLimitReached === true,
  };
  const attachmentKind = ['standalone', 'supplementary', 'legacy'].includes(value.attachmentKind) ? value.attachmentKind : null;
  const activityId = safeId(value.linkedActivityId) || safeId(value.standaloneActivityId);
  if (activityId && value.linkedActivityId && !safeId(value.linkedActivityId)) {
    dropped?.push({ kind: 'activity recording', id: value.id, reason: 'invalid recording activity link' });
  }
  const warnings = Array.isArray(value.warnings)
    ? value.warnings.filter((w) => typeof w === 'string').slice(0, 20).map((w) => w.slice(0, 240))
    : [];
  const maxString = (raw) => {
    const text = str(raw, 500);
    return text == null ? null : text;
  };
  const recording = {
    id: value.id,
    version: 1,
    source: 'fit',
    fileName: maxString(value.fileName),
    fileSizeBytes: num(value.fileSizeBytes, 0, 100 * 1024 * 1024),
    fileHashPrefix: str(value.fileHashPrefix, 32),
    importedAt: num(value.importedAt, 0, 1e15),
    updatedAt: num(value.updatedAt, 0, 1e15),
    title: maxString(value.title) || str(value.originalTitle, 500) || activityTypeLabel(type),
    originalTitle: maxString(value.originalTitle) || str(value.title, 500) || activityTypeLabel(type),
    activityType: type,
    detectedActivityType: detected,
    activityTypeSource: value.activityTypeSource === 'user' ? 'user' : 'fit',
    activityClass: activityTypeDefinition(type).kind,
    recordedSport: typeof value.recordedSport === 'string' || typeof value.recordedSport === 'number' ? value.recordedSport : null,
    recordedSubSport: typeof value.recordedSubSport === 'string' || typeof value.recordedSubSport === 'number' ? value.recordedSubSport : null,
    startTs,
    endTs: num(value.endTs, 0, 1e15),
    localDate,
    startTimeMs: startTs,
    timeZoneOffsetMinutes: num(value.timeZoneOffsetMinutes, -840, 840),
    durationSec: num(value.durationSec, 0, 86400 * 7),
    elapsedSec: num(value.elapsedSec, 0, 86400 * 7),
    movingSec: num(value.movingSec, 0, 86400 * 7),
    pausedSec: num(value.pausedSec, 0, 86400 * 7),
    distanceM: num(value.distanceM, 0, 1e8),
    calories: num(value.calories, 0, 1e6),
    activeCalories: num(value.activeCalories, 0, 1e6),
    avgHR: num(value.avgHR, 0, 300),
    maxHR: num(value.maxHR, 0, 300),
    minHR: num(value.minHR, 0, 300),
    aerobicTrainingEffect: num(value.aerobicTrainingEffect, 0, 5),
    anaerobicTrainingEffect: num(value.anaerobicTrainingEffect, 0, 5),
    trainingLoad: num(value.trainingLoad, 0, 1e6),
    trainingStressScore: num(value.trainingStressScore, 0, 1e6),
    intensityFactor: num(value.intensityFactor, 0, 20),
    recoveryTimeMin: num(value.recoveryTimeMin, 0, 1e5),
    performanceCondition: num(value.performanceCondition, -100, 100),
    respirationAvg: num(value.respirationAvg, 0, 120),
    respirationMax: num(value.respirationMax, 0, 120),
    respirationMin: num(value.respirationMin, 0, 120),
    vo2Max: num(value.vo2Max, 0, 120),
    primaryBenefit: str(value.primaryBenefit, 40),
    avgSpeedMps: num(value.avgSpeedMps, 0, 200),
    maxSpeedMps: num(value.maxSpeedMps, 0, 200),
    avgPaceSecPerKm: num(value.avgPaceSecPerKm, 0, 86400),
    avgCadence: num(value.avgCadence, 0, 500),
    maxCadence: num(value.maxCadence, 0, 500),
    avgPowerW: num(value.avgPowerW, 0, 1e5),
    maxPowerW: num(value.maxPowerW, 0, 1e5),
    normalizedPowerW: num(value.normalizedPowerW, 0, 1e5),
    totalAscentM: num(value.totalAscentM, -1e5, 1e6),
    totalDescentM: num(value.totalDescentM, -1e5, 1e6),
    minAltitudeM: num(value.minAltitudeM, -1000, 1e5),
    maxAltitudeM: num(value.maxAltitudeM, -1000, 1e5),
    avgTemperatureC: num(value.avgTemperatureC, -100, 100),
    maxTemperatureC: num(value.maxTemperatureC, -100, 100),
    minTemperatureC: num(value.minTemperatureC, -100, 100),
    avgVerticalOscillationMm: num(value.avgVerticalOscillationMm, 0, 500),
    avgStanceTimePercent: num(value.avgStanceTimePercent, 0, 100),
    avgStanceTimeMs: num(value.avgStanceTimeMs, 0, 2000),
    avgStepLengthMm: num(value.avgStepLengthMm, 0, 5000),
    leftRightBalance: num(value.leftRightBalance, 0, 100),
    lapCount: Math.max(0, Math.round(num(value.lapCount, 0, 1e6) || 0)),
    lengthCount: Math.max(0, Math.round(num(value.lengthCount, 0, 1e6) || 0)),
    sessionCount: Math.max(1, Math.round(num(value.sessionCount, 1, 100) || 1)),
    recordedSetCount: Math.max(0, Math.round(num(value.recordedSetCount, 0, 1e6) || 0)),
    workoutStepCount: Math.max(0, Math.round(num(value.workoutStepCount, 0, 1e6) || 0)),
    hrZones,
    device,
    streamSummary,
    provenance: isRecord(value.provenance) ? Object.fromEntries(Object.entries(value.provenance).filter(([, v]) => v == null || typeof v === 'string').slice(0, 30)) : {},
    warnings,
    sessions: Array.isArray(value.sessions) ? value.sessions.slice(0, 64).filter(isRecord).map((s) => ({
      startTs: num(s.startTs, 0, 1e15), endTs: num(s.endTs, 0, 1e15),
      sport: s.sport ?? null, subSport: s.subSport ?? null,
      durationSec: num(s.durationSec, 0, 86400 * 7), elapsedSec: num(s.elapsedSec, 0, 86400 * 7),
      distanceM: num(s.distanceM, 0, 1e8), avgHR: num(s.avgHR, 0, 300), maxHR: num(s.maxHR, 0, 300), calories: num(s.calories, 0, 1e6),
    })) : undefined,
    linkedActivityId: safeId(value.linkedActivityId),
    standaloneActivityId: safeId(value.standaloneActivityId),
    attachedWeekKey: str(value.attachedWeekKey, 160),
    attachedDay: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(value.attachedDay) ? value.attachedDay : null,
    attachmentKind,
    supplementary: attachmentKind === 'supplementary',
    legacyEnriched: value.legacyEnriched === true,
    importedLegacyEnriched: value.importedLegacyEnriched === true,
    routePointCount: Math.max(0, Math.round(num(value.routePointCount, 0, 2000000) || 0)),
    routeBounds: isRecord(value.routeBounds) ? {
      minLat: num(value.routeBounds.minLat, -90, 90), maxLat: num(value.routeBounds.maxLat, -90, 90),
      minLng: num(value.routeBounds.minLng, -180, 180), maxLng: num(value.routeBounds.maxLng, -180, 180),
    } : null,
    notes: typeof value.notes === 'string' ? value.notes.slice(0, 2000) : '',
  };
  return recording;
}

function sanitizeHrZones(raw) {
  if (!isRecord(raw) || !Array.isArray(raw.zones)) return null;
  const zones = raw.zones.slice(0, 10).filter(isRecord).map((zone, index) => ({
    zone: Number(zone.zone) || index + 1,
    label: typeof zone.label === 'string' ? zone.label.slice(0, 20) : `Z${index + 1}`,
    minBpm: Number.isFinite(Number(zone.minBpm)) ? Number(zone.minBpm) : null,
    maxBpm: Number.isFinite(Number(zone.maxBpm)) ? Number(zone.maxBpm) : null,
    seconds: Math.max(0, Number(zone.seconds) || 0),
    pct: Math.max(0, Math.min(100, Number(zone.pct) || 0)),
  }));
  if (!zones.length) return null;
  return {
    source: typeof raw.source === 'string' ? raw.source.slice(0, 40) : 'fit-session',
    totalSeconds: Math.max(0, Number(raw.totalSeconds) || 0),
    zones,
  };
}


/**
 * Snapshot + remove a standalone FIT-created History row (its archived week and
 * recording summary). Returns a restore closure payload; the caller deletes the
 * sensor stream only after the Undo window closes.
 */
export function deleteStandaloneRecordingActivity(state, weekKey, day, activityId) {
  const week = state?.weeks?.[weekKey];
  const recordingId = week?.recordingId;
  const recording = recordingId ? getRecording(state, recordingId) : null;
  if (!week || !recording || recording.attachmentKind !== 'standalone') return { ok: false, reason: 'not-standalone-recording' };
  const titleKey = activityId || recording.linkedActivityId || recording.standaloneActivityId || null;
  const snapshot = {
    weekKey,
    day,
    week: JSON.parse(JSON.stringify(week)),
    recording: JSON.parse(JSON.stringify(recording)),
    titleKey,
    titleEntry: titleKey && state.activityTitles?.[titleKey] ? JSON.parse(JSON.stringify(state.activityTitles[titleKey])) : null,
  };
  delete state.weeks[weekKey];
  delete state.activityRecordings[recordingId];
  if (titleKey && state.activityTitles) delete state.activityTitles[titleKey];
  return { ok: true, snapshot, recordingId, deleteStream: true };
}

export function restoreStandaloneRecordingActivity(state, snapshot) {
  if (!snapshot?.weekKey || !snapshot.week || !snapshot.recording) return false;
  ensureActivityCollections(state);
  if (!state.weeks) state.weeks = {};
  state.weeks[snapshot.weekKey] = JSON.parse(JSON.stringify(snapshot.week));
  state.activityRecordings[snapshot.recording.id] = JSON.parse(JSON.stringify(snapshot.recording));
  if (snapshot.titleKey && snapshot.titleEntry) {
    state.activityTitles[snapshot.titleKey] = JSON.parse(JSON.stringify(snapshot.titleEntry));
  }
  return true;
}
