// @ts-check
// =============================================================================
// IMPORTED ACTIVITY DETAIL — adaptive Studio rendering for FIT recordings
//
// Reuses the shared interactive chart (timestamp x-values, gaps, lap markers,
// average reference line, scrubbing, keyboard, data table, fullscreen). All
// rendering is local and escaped; raw GPS/serial/notes never enter share cards.
// =============================================================================
import { interactiveChartHTML } from '../analytics/charts/interactive-chart.js';
import { formatPace, formatPaceValue, displayPaceSeconds } from '../analytics/utils.js';
import { formatDurationLong } from '../strength/duration.js';
import { fromCanonicalWeight } from '../metrics/weight-unit.js';
import { formatRunDistance } from '../workout/run-units.js';
import { formatActivityDuration } from './recordings.js';
import {
  activityTypeDefinition, activityTypeLabel, normalizeActivityType,
} from './classification.js';
import { icon } from '../ui/icons.js';

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const KM_TO_MI = 0.621371;

export function formatStatDuration(seconds) {
  if (seconds == null || !Number.isFinite(Number(seconds)) || Number(seconds) < 0) return '';
  return formatActivityDuration(Number(seconds));
}

function formatMetersDistance(meters, unit) {
  if (meters == null || !Number.isFinite(Number(meters))) return '';
  return formatRunDistance(Number(meters) / 1000, unit);
}

function formatSpeed(mps, unit) {
  if (mps == null || !Number.isFinite(Number(mps))) return '';
  const value = unit === 'mi' ? Number(mps) * 2.236936 : Number(mps) * 3.6;
  return `${value.toFixed(1)} ${unit === 'mi' ? 'mph' : 'km/h'}`;
}

function formatPaceSeconds(secPerKm, unit) {
  if (secPerKm == null || !Number.isFinite(Number(secPerKm)) || Number(secPerKm) <= 0) return '';
  return formatPace(Number(secPerKm), unit);
}

function formatElevation(delta) {
  if (delta == null || !Number.isFinite(Number(delta))) return '';
  const rounded = Math.round(Number(delta));
  return `${rounded > 0 ? '+' : ''}${rounded} m`;
}

function formatNumber(value, digits = 1) {
  if (value == null || !Number.isFinite(Number(value))) return '';
  const factor = 10 ** digits;
  return String(Math.round(Number(value) * factor) / factor);
}

export function formatLocalClock(ms, offsetMinutes = null, { seconds = false } = {}) {
  if (ms == null || !Number.isFinite(Number(ms))) return '';
  if (offsetMinutes != null && Number.isFinite(Number(offsetMinutes))) {
    const shifted = new Date(Number(ms) + Number(offsetMinutes) * 60000);
    const hh = String(shifted.getUTCHours()).padStart(2, '0');
    const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
    const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
    return seconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
  }
  const d = new Date(Number(ms));
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return seconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
}

/** Compact elapsed clock used for chart axes and markers. */
export function formatElapsedShort(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function activityOriginLabel(activity, recording) {
  if (recording?.attachmentKind === 'standalone') return 'FIT recording';
  if (recording?.attachmentKind === 'legacy') return 'FIT recording · enriched imported activity';
  if (recording?.attachmentKind === 'supplementary') return 'FIT recording · attached to workout';
  return activity?.source === 'fit' || activity?.origin === 'imported' ? 'FIT recording' : 'Activity';
}

function typeIconName(type) {
  const def = activityTypeDefinition(type);
  return def.icon || 'activity';
}

function buildRouteOutline(coords, maxPoints = 360) {
  if (!Array.isArray(coords) || coords.length < 2) return null;
  const valid = coords.filter((point) => Array.isArray(point) && Number.isFinite(Number(point[0])) && Number.isFinite(Number(point[1])));
  if (valid.length < 2) return null;
  const step = Math.max(1, Math.ceil(valid.length / maxPoints));
  const sampled = [];
  for (let i = 0; i < valid.length; i += step) sampled.push([Number(valid[i][0]), Number(valid[i][1])]);
  const last = valid[valid.length - 1];
  if (sampled[sampled.length - 1][0] !== Number(last[0]) || sampled[sampled.length - 1][1] !== Number(last[1])) {
    sampled.push([Number(last[0]), Number(last[1])]);
  }
  const lats = sampled.map((p) => p[0]);
  const lngs = sampled.map((p) => p[1]);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const width = 320, height = 150, pad = 16;
  const lngSpan = maxLng - minLng;
  const latSpan = maxLat - minLat;
  const scale = Math.min((width - pad * 2) / (lngSpan || 1), (height - pad * 2) / (latSpan || 1));
  const drawW = (lngSpan || 1) * scale;
  const drawH = (latSpan || 1) * scale;
  const offsetX = (width - drawW) / 2;
  const offsetY = (height - drawH) / 2;
  const points = sampled.map(([lat, lng]) => {
    const x = offsetX + (lng - minLng) * scale;
    const y = offsetY + (maxLat - lat) * scale;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return { points: points.join(' '), pointCount: sampled.length, rawPointCount: valid.length };
}

function chartFieldMeta(def, recording, stream) {
  const samples = stream?.samples || [];
  const has = (key) => samples.some((sample) => sample?.[key] != null && Number.isFinite(Number(sample[key])));
  const hasPositive = (key) => samples.some((sample) => sample?.[key] != null && Number.isFinite(Number(sample[key])) && Number(sample[key]) > 0);
  const fields = [];
  if (hasPositive('hr')) fields.push({ field: 'hr', label: 'Heart rate', short: 'HR' });
  const paceEligible = def.kind === 'run' && hasPositive('speedMps');
  if (paceEligible) fields.push({ field: 'pace', label: 'Pace', short: 'Pace' });
  else if (hasPositive('speedMps')) fields.push({ field: 'speed', label: 'Speed', short: 'Speed' });
  if (has('altitudeM')) fields.push({ field: 'altitude', label: 'Elevation', short: 'Elevation' });
  // Zero-only power/cadence fields (e.g. a motocross bike with no power
  // meter) are not meaningful charts; hide them rather than plotting flat 0.
  if (hasPositive('powerW')) fields.push({ field: 'power', label: 'Power', short: 'Power' });
  if (hasPositive('cadence')) fields.push({ field: 'cadence', label: 'Cadence', short: 'Cadence' });
  if (has('temperatureC')) fields.push({ field: 'temperature', label: 'Temperature', short: 'Temp' });
  return fields;
}

const TE_LABELS = new Set(['Aerobic TE', 'Anaerobic TE']);
const CONDITIONING_TYPES = new Set(['hiit', 'functional', 'cardio', 'circuit', 'cross_training', 'elliptical']);

function primaryMetricPriority(layoutType, def, hasPower) {
  if (def.kind === 'strength') return ['Duration', 'Recorded sets', 'Avg HR', 'Calories', 'Max HR'];
  if (def.motorized) return ['Duration', 'Recorded distance', 'Avg HR', 'Calories', 'Max HR', 'Avg speed'];
  if (def.kind === 'run') return ['Duration', 'Distance', 'Avg pace', 'Avg HR', 'Max HR', 'Calories'];
  if (layoutType === 'multisport') return ['Duration', 'Distance', 'Avg HR', 'Calories', 'Max HR'];
  if (['mobility', 'yoga', 'pilates'].includes(layoutType)) return ['Duration', 'Avg HR', 'Calories', 'Max HR'];
  if (def.conditioning || CONDITIONING_TYPES.has(layoutType)) {
    return ['Duration', 'Calories', 'Avg HR', 'Max HR'];
  }
  if (['cycling', 'indoor_cycling', 'mountain_biking', 'rowing', 'elliptical'].includes(layoutType)) {
    return hasPower
      ? ['Duration', 'Distance', 'Avg speed', 'Avg power', 'Avg HR', 'Calories']
      : ['Duration', 'Distance', 'Avg speed', 'Avg HR', 'Calories', 'Max HR'];
  }
  if (layoutType === 'swimming') return ['Duration', 'Distance', 'Avg pace', 'Avg HR', 'Calories'];
  return ['Duration', 'Distance', 'Avg pace', 'Avg speed', 'Avg HR', 'Calories', 'Max HR'];
}

function buildTeScales(recording) {
  const scales = [];
  const add = (key, label, raw) => {
    if (raw == null || !Number.isFinite(Number(raw))) return;
    const value = Math.max(0, Math.min(5, Number(raw)));
    scales.push({
      key, label, value,
      display: formatNumber(value, 1),
      pct: Math.round((value / 5) * 1000) / 10,
    });
  };
  add('aerobic', 'Aerobic TE', recording?.aerobicTrainingEffect);
  add('anaerobic', 'Anaerobic TE', recording?.anaerobicTrainingEffect);
  return scales;
}

function pickMetrics(tiles, layoutType, def) {
  const hasPower = tiles.some((tile) => tile.label === 'Avg power');
  const byLabel = new Map(tiles.map((tile) => [tile.label, tile]));
  const primary = [];
  const used = new Set();
  const take = (label) => {
    if (primary.length >= 4 || used.has(label)) return;
    const tile = byLabel.get(label);
    if (!tile) return;
    primary.push(tile);
    used.add(label);
  };
  for (const label of primaryMetricPriority(layoutType, def, hasPower)) take(label);
  // Sparse recordings: fill remaining primary slots only from genuinely
  // meaningful live metrics, never from elapsed/paused/cadence secondary data.
  for (const label of ['Duration', 'Distance', 'Avg pace', 'Avg speed', 'Avg HR', 'Calories', 'Max HR', 'Recorded sets', 'Recorded distance', 'Moving time']) {
    if (primary.length >= 4) break;
    take(label);
  }
  const additional = tiles.filter((tile) => !used.has(tile.label) && !TE_LABELS.has(tile.label));
  return { primary, additional };
}

/**
 * Assemble the adaptive activity detail model from persisted summary + stream.
 * Pure and DOM-free so every metric, chart field and privacy rule is testable.
 */
export function buildActivityDetailModel(state, activity, recording, stream, options = {}) {
  if (!activity || !recording) return null;
  const type = normalizeActivityType(activity.activityType || recording.activityType || 'other');
  const def = activityTypeDefinition(type);
  const recordingType = normalizeActivityType(recording.activityType || type);
  const recordingDef = activityTypeDefinition(recordingType);
  const attached = !!recording.attachmentKind && recording.attachmentKind !== 'standalone';
  // An F45/HIIT/conditioning recording attached to a logged strength workout
  // keeps the History row's strength classification, but its sensor detail is
  // still presented with the conditioning hierarchy (HR first).
  const layoutType = attached && recordingDef.conditioning && !def.conditioning ? recordingType : type;
  const layoutDef = activityTypeDefinition(layoutType);
  const isMotorized = def.motorized || layoutDef.motorized;
  const isRunLayout = layoutDef.kind === 'run';
  const unit = state?.settings?.distanceUnit === 'mi' ? 'mi' : 'km';
  const weightUnit = state?.settings?.weightUnit === 'lbs' ? 'lbs' : 'kg';
  const tiles = [];
  const add = (label, value, hint = '') => {
    if (value == null || value === '') return;
    tiles.push({ label, value: String(value), hint });
  };
  const durationSec = recording.durationSec ?? recording.elapsedSec ?? null;
  add('Duration', formatStatDuration(durationSec));
  if (recording.movingSec != null && recording.movingSec > 0 && recording.movingSec !== durationSec) add('Moving time', formatStatDuration(recording.movingSec));
  if (recording.elapsedSec != null && recording.elapsedSec > 0 && durationSec != null && Math.abs(recording.elapsedSec - durationSec) >= 2) add('Elapsed time', formatStatDuration(recording.elapsedSec));
  if (recording.pausedSec != null && recording.pausedSec >= 1) add('Paused', formatStatDuration(recording.pausedSec), stream?.pauses?.length ? `${stream.pauses.length} pause${stream.pauses.length === 1 ? '' : 's'}` : '');
  if (recording.distanceM != null && recording.distanceM > 0) {
    add(isMotorized ? 'Recorded distance' : 'Distance', formatMetersDistance(recording.distanceM, unit), isMotorized ? 'Motorised · not human-powered' : '');
  }
  if (isRunLayout && recording.avgPaceSecPerKm != null) add('Avg pace', formatPaceSeconds(recording.avgPaceSecPerKm, unit));
  if (!isRunLayout && recording.avgSpeedMps != null && recording.avgSpeedMps > 0) add('Avg speed', formatSpeed(recording.avgSpeedMps, unit));
  if (!isRunLayout && recording.maxSpeedMps != null && recording.maxSpeedMps > 0) add('Max speed', formatSpeed(recording.maxSpeedMps, unit));
  if (recording.avgHR != null) add('Avg HR', `${Math.round(recording.avgHR)} bpm`);
  if (recording.maxHR != null) add('Max HR', `${Math.round(recording.maxHR)} bpm`);
  if (recording.calories != null) add('Calories', `${Math.round(recording.calories)} kcal`);
  if (recording.aerobicTrainingEffect != null) add('Aerobic TE', formatNumber(recording.aerobicTrainingEffect, 1), 'Training effect');
  if (recording.anaerobicTrainingEffect != null) add('Anaerobic TE', formatNumber(recording.anaerobicTrainingEffect, 1), 'Training effect');
  if (recording.primaryBenefit) add('Primary benefit', String(recording.primaryBenefit));
  if (recording.trainingLoad != null) add('Training load', formatNumber(recording.trainingLoad, 0));
  if (recording.trainingStressScore != null) add('Training stress', formatNumber(recording.trainingStressScore, 0));
  if (recording.recoveryTimeMin != null) {
    const mins = Number(recording.recoveryTimeMin);
    add('Recovery time', mins >= 60 ? `${Math.floor(mins / 60)} hr ${Math.round(mins % 60)} min` : `${Math.round(mins)} min`);
  }
  if (recording.vo2Max != null) add('VO₂ max', formatNumber(recording.vo2Max, 1));
  if (recording.performanceCondition != null) add('Performance', `${Number(recording.performanceCondition) > 0 ? '+' : ''}${formatNumber(recording.performanceCondition, 0)}`);
  if (recording.respirationAvg != null) add('Respiration', `${formatNumber(recording.respirationAvg, 1)} /min`);
  if (recording.avgCadence != null) add('Avg cadence', formatNumber(recording.avgCadence, 0));
  if (recording.maxCadence != null && recording.maxCadence !== recording.avgCadence) add('Max cadence', formatNumber(recording.maxCadence, 0));
  if (recording.avgPowerW != null) add('Avg power', `${Math.round(recording.avgPowerW)} W`);
  if (recording.maxPowerW != null) add('Max power', `${Math.round(recording.maxPowerW)} W`);
  if (recording.normalizedPowerW != null) add('Normalized power', `${Math.round(recording.normalizedPowerW)} W`);
  if (recording.totalAscentM != null) add('Elevation gain', formatElevation(recording.totalAscentM));
  if (recording.totalDescentM != null) add('Elevation loss', formatElevation(recording.totalDescentM));
  if (recording.minAltitudeM != null && recording.maxAltitudeM != null) add('Altitude range', `${Math.round(recording.minAltitudeM)}–${Math.round(recording.maxAltitudeM)} m`);
  else if (recording.maxAltitudeM != null) add('Max altitude', `${Math.round(recording.maxAltitudeM)} m`);
  if (recording.avgTemperatureC != null) add('Avg temperature', `${formatNumber(recording.avgTemperatureC, 1)} °C`);
  if (recording.minTemperatureC != null && recording.maxTemperatureC != null) add('Temperature range', `${Math.round(recording.minTemperatureC)}–${Math.round(recording.maxTemperatureC)} °C`);
  if (recording.lapCount > 0) add('Laps', String(recording.lapCount));
  if (recording.recordedSetCount > 0) add('Recorded sets', String(recording.recordedSetCount));
  if (recording.sessionCount > 1) add('Sessions', String(recording.sessionCount));

  // Running mechanics (only shown when supplied by the FIT file).
  const formTiles = [];
  const addForm = (label, value) => { if (value != null && value !== '') formTiles.push({ label, value: String(value) }); };
  if (recording.avgVerticalOscillationMm != null) addForm('Vertical oscillation', `${formatNumber(recording.avgVerticalOscillationMm, 1)} mm`);
  if (recording.avgStanceTimeMs != null) addForm('Ground contact', `${formatNumber(recording.avgStanceTimeMs, 0)} ms`);
  if (recording.avgStanceTimePercent != null) addForm('Stance %', `${formatNumber(recording.avgStanceTimePercent, 1)}%`);
  if (recording.avgStepLengthMm != null) addForm('Stride length', `${Math.round(recording.avgStepLengthMm)} mm`);
  if (recording.leftRightBalance != null) addForm('Left / right balance', `${formatNumber(recording.leftRightBalance, 1)}%`);

  const laps = Array.isArray(stream?.laps) ? stream.laps : [];
  const sets = Array.isArray(stream?.sets) ? stream.sets : [];
  const sessions = Array.isArray(stream?.sessions) && stream.sessions.length ? stream.sessions : (Array.isArray(recording.sessions) ? recording.sessions : []);
  const workoutSteps = Array.isArray(stream?.workoutSteps) ? stream.workoutSteps : [];
  const developerFields = Array.isArray(stream?.developerFields) ? stream.developerFields : [];
  const route = buildRouteOutline(stream?.routeCoordinates);
  const chartFields = chartFieldMeta(layoutDef, recording, stream);
  const startClock = formatLocalClock(recording.startTs, recording.timeZoneOffsetMinutes);
  const { primary: primaryMetrics, additional: additionalTiles } = pickMetrics(tiles, layoutType, layoutDef);
  const teScales = buildTeScales(recording);

  // Linked OpenHybrid workout info for attached recordings (never replaced).
  let linkedWorkout = null;
  const week = state?.weeks?.[activity.week];
  if (week && recording.attachmentKind !== 'standalone') {
    const logNotes = isRunLayout
      ? String(activity.run?.notes || '').trim()
      : String(week.notes?.[activity.day] || '').trim();
    linkedWorkout = {
      exercises: Array.isArray(activity.exercises) ? activity.exercises : [],
      workingSets: activity.workingSets || 0,
      volume: activity.volume || 0,
      run: activity.run || null,
      notes: logNotes,
    };
  }

  return {
    activityId: activity.id,
    title: activity.title || recording.originalTitle || recording.title || activityTypeLabel(type),
    baseTitle: activity.baseTitle || '',
    activityType: type,
    typeLabel: activityTypeLabel(type),
    typeShortLabel: def.shortLabel || activityTypeLabel(type),
    typeIcon: typeIconName(type),
    layoutType,
    layoutTypeLabel: activityTypeLabel(layoutType),
    layoutTypeIcon: typeIconName(layoutType),
    rowClass: def.kind,
    activityClass: layoutDef.kind,
    motorized: isMotorized,
    conditioning: layoutDef.conditioning || def.conditioning,
    dateISO: activity.localDate || recording.localDate || '',
    startClock,
    originLabel: activityOriginLabel(activity, recording),
    deviceLabel: recording.device?.model || recording.device?.productName || '',
    unit,
    weightUnit,
    durationSec,
    tiles,
    primaryMetrics,
    additionalTiles,
    teScales,
    formTiles,
    hrZones: recording.hrZones || stream?.hrZones || null,
    hrSummary: { avg: recording.avgHR, max: recording.maxHR, min: recording.minHR },
    laps,
    sets,
    sessions,
    workoutSteps,
    developerFields,
    route,
    chartFields,
    samples: Array.isArray(stream?.samples) ? stream.samples : [],
    streamAvailable: !!stream,
    streamSummary: recording.streamSummary || null,
    warnings: Array.isArray(recording.warnings) ? recording.warnings : [],
    provenance: recording.provenance || {},
    pauses: Array.isArray(stream?.pauses) ? stream.pauses : [],
    startTs: recording.startTs,
    timeZoneOffsetMinutes: recording.timeZoneOffsetMinutes,
    durationFormat: formatStatDuration,
    linkedWorkout,
    recording,
    linkedNote: isMotorized
      ? 'Motorised activity — distance and speed are recorded for this activity and are not counted as human-powered running or cycling.'
      : recording.attachmentKind === 'supplementary' || recording.attachmentKind === 'legacy'
        ? 'Sensor data is attached to your logged workout without adding a second History row.'
        : '',
    _chartCache: new Map(),
  };
}

function tileHTML(tile) {
  return `<div class="actd-tile"><span class="actd-tile__label">${esc(tile.label)}</span><strong class="actd-tile__value">${esc(tile.value)}</strong>${tile.hint ? `<span class="actd-tile__hint">${esc(tile.hint)}</span>` : ''}</div>`;
}

function tilesHTML(tiles, extraClass = '') {
  if (!tiles?.length) return '';
  return `<div class="actd-tiles ${extraClass}">${tiles.map(tileHTML).join('')}</div>`;
}

function primaryMetricsHTML(metrics) {
  if (!metrics?.length) return '';
  const cells = metrics.map((metric) => `<div class="actd-primary-cell">
      <span class="actd-primary-label">${esc(metric.label)}</span>
      <strong class="actd-primary-value">${esc(metric.value)}</strong>
      ${metric.hint ? `<span class="actd-primary-hint">${esc(metric.hint)}</span>` : ''}
    </div>`).join('');
  return `<div class="actd-primary actd-primary--${Math.min(4, metrics.length)}" role="group" aria-label="Key metrics">${cells}</div>`;
}

function teScalesHTML(scales) {
  if (!scales?.length) return '';
  const rows = scales.map((scale) => `<div class="actd-te-row" data-te="${esc(scale.key)}">
      <div class="actd-te-head">
        <span class="actd-te-label">${esc(scale.label)}</span>
        <span class="actd-te-reading"><strong class="actd-te-value">${esc(scale.display)}</strong><span class="actd-te-max">/ 5</span></span>
      </div>
      <div class="actd-te-scale" role="img" aria-label="${esc(`${scale.label} ${scale.display} out of 5`)}">
        <span class="actd-te-fill" style="width:${scale.pct.toFixed(1)}%"></span>
      </div>
      <div class="actd-te-bounds" aria-hidden="true"><span>0</span><span>5</span></div>
    </div>`).join('');
  return `<section class="actd-section actd-te" aria-labelledby="actdTeTitle">
    <div class="actd-section-head"><h3 id="actdTeTitle">Training effect</h3><span class="actd-section-meta">0–5 scale</span></div>
    <div class="actd-te-grid">${rows}</div>
  </section>`;
}

function additionalStatsHTML(tiles) {
  if (!tiles?.length) return '';
  return `<details class="actd-fold actd-more-stats">
    <summary>Additional statistics (${tiles.length})</summary>
    ${tilesHTML(tiles, 'actd-tiles--more')}
  </details>`;
}

function hrZonesHTML(zones) {
  if (!zones || !Array.isArray(zones.zones) || !zones.zones.length) return '';
  const valid = zones.zones.filter((zone) => zone && Number.isFinite(Number(zone.seconds)));
  if (!valid.length) return '';
  const total = valid.reduce((sum, zone) => sum + Number(zone.seconds), 0);
  if (!(total > 0)) return '';
  const bar = valid.map((zone, index) => {
    const pct = Math.max(0, Math.min(100, Number(zone.pct) || (Number(zone.seconds) / total) * 100));
    return `<span class="actd-zone-seg actd-zone-seg--${Math.min(5, index + 1)}" style="width:${pct.toFixed(2)}%" title="${esc(`Zone ${zone.zone}: ${formatStatDuration(zone.seconds)}`)}"></span>`;
  }).join('');
  const rows = valid.map((zone, index) => {
    const range = zone.minBpm != null && zone.maxBpm != null
      ? `${Math.round(zone.minBpm)}–${Math.round(zone.maxBpm)} bpm`
      : zone.maxBpm != null ? `≤ ${Math.round(zone.maxBpm)} bpm` : zone.minBpm != null ? `≥ ${Math.round(zone.minBpm)} bpm` : '';
    const pct = Math.round((Number(zone.pct) || (Number(zone.seconds) / total) * 100) * 10) / 10;
    return `<div class="actd-zone-row">
      <span class="actd-zone-chip actd-zone-chip--${Math.min(5, index + 1)}">Z${esc(zone.zone)}</span>
      <span class="actd-zone-range">${esc(range)}</span>
      <span class="actd-zone-time">${esc(formatStatDuration(zone.seconds))}</span>
      <span class="actd-zone-pct">${esc(`${pct}%`)}</span>
    </div>`;
  }).join('');
  return `<section class="actd-section" aria-labelledby="actdZonesTitle">
    <div class="actd-section-head"><h3 id="actdZonesTitle">Heart-rate zones</h3><span class="actd-section-meta">${esc(zones.source === 'fit-session' ? 'From FIT session' : zones.source === 'fit-zone-boundaries' ? 'From recorded zone boundaries' : zones.source === 'fit-time-in-zone' ? 'From FIT time-in-zone' : 'From FIT')}</span></div>
    <div class="actd-zone-bar" role="img" aria-label="${esc(valid.map((zone) => `Zone ${zone.zone}: ${formatStatDuration(zone.seconds)}`).join(', '))}">${bar}</div>
    <div class="actd-zone-rows">${rows}</div>
  </section>`;
}

function lapsHTML(model) {
  if (!model.laps.length) return '';
  const { unit, activityClass, motorized } = model;
  const intervalLike = model.activityType === 'hiit' || model.laps.some((lap) => lap.repetitionNum != null);
  const title = intervalLike ? 'Intervals & laps' : (activityClass === 'run' ? 'Laps & splits' : 'Laps');
  const hasDistance = model.laps.some((lap) => lap.distanceM != null && lap.distanceM > 0);
  const hasHR = model.laps.some((lap) => lap.avgHR != null);
  const hasPower = model.laps.some((lap) => lap.avgPowerW != null);
  const hasReps = model.laps.some((lap) => lap.totalReps != null);
  const hasRep = model.laps.some((lap) => lap.repetitionNum != null);
  const columns = ['Lap', 'Time', hasDistance ? 'Distance' : '', activityClass === 'run' ? 'Pace' : 'Speed', hasHR ? 'Avg HR' : '', hasHR ? 'Max HR' : '', hasPower ? 'Power' : '', hasReps ? 'Reps' : ''];
  // Remove empty conditional columns from every row explicitly.
  const activeIndexes = columns.map((label, index) => ({ label, index })).filter((entry) => entry.label);
  const header = activeIndexes.map((entry) => `<th scope="col">${esc(entry.label)}</th>`).join('');
  const bodyRows = model.laps.slice(0, 80).map((lap, index) => {
    const duration = lap.durationSec ?? lap.elapsedSec;
    const pace = activityClass === 'run' && !motorized && duration > 0 && lap.distanceM > 0
      ? formatPaceSeconds((Number(duration) / (Number(lap.distanceM) / 1000)), unit) : '';
    const speed = lap.avgSpeedMps != null && lap.avgSpeedMps > 0 && activityClass !== 'run' ? formatSpeed(lap.avgSpeedMps, unit) : '';
    const cells = [
      `${hasRep && lap.repetitionNum != null ? `Rep ${Math.round(lap.repetitionNum)} · ` : ''}${index + 1}`,
      formatStatDuration(duration),
      hasDistance ? (lap.distanceM != null ? formatMetersDistance(lap.distanceM, unit) : '—') : '',
      pace || speed,
      hasHR ? (lap.avgHR != null ? `${Math.round(lap.avgHR)} bpm` : '—') : '',
      hasHR ? (lap.maxHR != null ? `${Math.round(lap.maxHR)} bpm` : '—') : '',
      hasPower ? (lap.avgPowerW != null ? `${Math.round(lap.avgPowerW)} W` : '—') : '',
      hasReps ? (lap.totalReps != null ? `${Math.round(lap.totalReps)}` : '—') : '',
    ];
    return `<tr>${activeIndexes.map((entry) => `<td>${esc(cells[entry.index])}</td>`).join('')}</tr>`;
  }).join('');
  const more = model.laps.length > 80 ? `<p class="actd-note">Showing the first 80 of ${model.laps.length} laps.</p>` : '';
  return `<section class="actd-section" aria-labelledby="actdLapsTitle">
    <div class="actd-section-head"><h3 id="actdLapsTitle">${esc(title)}</h3><span class="actd-section-meta">${model.laps.length} lap${model.laps.length === 1 ? '' : 's'}</span></div>
    <div class="actd-table-wrap"><table class="actd-table">
      <thead><tr>${header}</tr></thead><tbody>${bodyRows}</tbody>
    </table></div>${more}
  </section>`;
}

function setsHTML(model) {
  const active = model.sets.filter((set) => set && (set.setType !== 'rest' || set.repetitions > 0 || set.weightKg > 0));
  if (!active.length && model.activityClass !== 'strength') return '';
  const header = '<tr><th scope="col">Set</th><th scope="col">Reps</th><th scope="col">Weight</th><th scope="col">Duration</th><th scope="col">Type</th><th scope="col">Category</th></tr>';
  const bodyRows = active.slice(0, 120).map((set, index) => {
    const weight = set.weightKg != null && set.weightKg > 0
      ? `${Math.round((fromCanonicalWeight(set.weightKg, model.weightUnit) || 0) * 10) / 10} ${model.weightUnit}`
      : '—';
    const category = set.category ? String(set.category).replace(/_/g, ' ') : '—';
    return `<tr>
      <td>${esc(index + 1)}</td>
      <td>${esc(set.repetitions != null ? set.repetitions : '—')}</td>
      <td>${esc(weight)}</td>
      <td>${esc(set.durationSec != null ? formatStatDuration(set.durationSec) : '—')}</td>
      <td>${esc(set.setType === 'rest' ? 'Rest' : set.setType === 'active' ? 'Active' : '—')}</td>
      <td>${esc(category)}</td>
    </tr>`;
  }).join('');
  const emptyNote = active.length
    ? '<p class="actd-note">Recorded set messages from the FIT file. Garmin category codes are never turned into guessed exercise names.</p>'
    : '<p class="actd-note">No recorded set messages were included in this FIT file. Garmin category codes are never turned into guessed exercise names.</p>';
  return `<section class="actd-section" aria-labelledby="actdSetsTitle">
    <div class="actd-section-head"><h3 id="actdSetsTitle">Recorded sets</h3><span class="actd-section-meta">${active.length} active set${active.length === 1 ? '' : 's'}</span></div>
    ${active.length ? `<div class="actd-table-wrap"><table class="actd-table"><thead>${header}</thead><tbody>${bodyRows}</tbody></table></div>` : ''}
    ${emptyNote}
  </section>`;
}

function formHTML(model) {
  if (!model.formTiles.length) return '';
  return `<section class="actd-section" aria-labelledby="actdFormTitle">
    <div class="actd-section-head"><h3 id="actdFormTitle">Running form</h3><span class="actd-section-meta">Measured by the watch</span></div>
    ${tilesHTML(model.formTiles)}
  </section>`;
}

function sessionsHTML(model) {
  if (model.sessions.length <= 1) return '';
  const hasDistance = model.sessions.some((session) => session.distanceM > 0);
  const rows = model.sessions.map((session, index) => {
    const label = String(session.sport || 'session').replace(/_/g, ' ');
    const sub = session.subSport ? ` · ${String(session.subSport).replace(/_/g, ' ')}` : '';
    return `<tr>
      <td>${esc(index + 1)}</td>
      <td>${esc(label + sub)}</td>
      <td>${esc(formatStatDuration(session.durationSec ?? session.elapsedSec))}</td>
      ${hasDistance ? `<td>${esc(session.distanceM > 0 ? formatMetersDistance(session.distanceM, model.unit) : '—')}</td>` : ''}
      <td>${esc(session.avgHR != null ? `${Math.round(session.avgHR)} bpm` : '—')}</td>
    </tr>`;
  }).join('');
  return `<section class="actd-section" aria-labelledby="actdSessionsTitle">
    <div class="actd-section-head"><h3 id="actdSessionsTitle">Multisport sessions</h3><span class="actd-section-meta">${model.sessions.length} legs</span></div>
    <div class="actd-table-wrap"><table class="actd-table">
      <thead><tr><th scope="col">#</th><th scope="col">Sport</th><th scope="col">Time</th>${hasDistance ? '<th scope="col">Distance</th>' : ''}<th scope="col">Avg HR</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
  </section>`;
}

function workoutStepsHTML(model) {
  if (!model.workoutSteps.length) return '';
  const rows = model.workoutSteps.slice(0, 60).map((step, index) => {
    const duration = step.durationValue != null && Number(step.durationValue) > 0
      ? formatStatDuration(Number(step.durationValue)) : '—';
    const intensityMap = { 0: 'Active', 1: 'Moderate', 2: 'Hard', 3: 'Very hard', 4: 'Maximum' };
    const intensity = step.intensity == null ? '—' : (intensityMap[step.intensity] || String(step.intensity));
    return `<tr><td>${esc(index + 1)}</td><td>${esc(step.name || `Step ${index + 1}`)}</td><td>${esc(duration)}</td><td>${esc(intensity)}</td></tr>`;
  }).join('');
  return `<details class="actd-fold"><summary>Workout steps (${model.workoutSteps.length})</summary>
    <div class="actd-table-wrap"><table class="actd-table"><thead><tr><th scope="col">#</th><th scope="col">Step</th><th scope="col">Time</th><th scope="col">Intensity</th></tr></thead><tbody>${rows}</tbody></table></div>
  </details>`;
}

function developerFieldsHTML(model) {
  if (!model.developerFields.length) return '';
  const rows = model.developerFields.slice(0, 40).map((field) => `<li><strong title="${esc(field.fieldName)}">${esc(String(field.fieldName).replace(/_/g, ' '))}</strong>${field.units ? ` · ${esc(field.units)}` : ''}</li>`).join('');
  return `<details class="actd-fold"><summary>Developer fields (${model.developerFields.length})</summary>
    <ul class="actd-list">${rows}</ul>
    <p class="actd-note">Vendor fields are stored exactly as supplied; OpenHybrid only interprets the ones listed in its FIT field matrix.</p>
  </details>`;
}

function linkedWorkoutHTML(model) {
  const linked = model.linkedWorkout;
  if (!linked) return '';
  const parts = [];
  if (linked.exercises?.length) parts.push(`<p class="actd-note"><strong>Exercises:</strong> ${esc(linked.exercises.join(', '))}</p>`);
  if (linked.workingSets) parts.push(`<p class="actd-note"><strong>Working sets:</strong> ${esc(linked.workingSets)}${linked.volume ? ` · ${esc(Math.round(fromCanonicalWeight(linked.volume, model.weightUnit) || 0).toLocaleString())} ${esc(model.weightUnit)}` : ''}</p>`);
  if (linked.run && (linked.run.dist || linked.run.time)) parts.push(`<p class="actd-note"><strong>Logged run:</strong> ${esc([linked.run.dist ? `${linked.run.dist} km` : '', linked.run.time || ''].filter(Boolean).join(' · '))}</p>`);
  return `<section class="actd-section" aria-labelledby="actdLinkedTitle">
    <div class="actd-section-head"><h3 id="actdLinkedTitle">OpenHybrid workout</h3></div>
    <p class="actd-note">${esc(model.linkedNote)}</p>
    ${parts.join('')}
  </section>`;
}

function routeHTML(model) {
  if (!model.route) return '';
  return `<section class="actd-section" aria-labelledby="actdRouteTitle">
    <div class="actd-section-head"><h3 id="actdRouteTitle">Route</h3><span class="actd-section-meta">${esc(`${model.route.rawPointCount} GPS point${model.route.rawPointCount === 1 ? '' : 's'}`)}</span></div>
    <div class="actd-route-card">
      <svg class="actd-route" viewBox="0 0 320 150" role="img" aria-label="Recorded route outline">
        <polyline points="${esc(model.route.points)}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></polyline>
      </svg>
    </div>
    <p class="actd-note">Shown only on this device. Route shapes are excluded from shared images unless you explicitly include them, and start/finish locations are never labelled.</p>
  </section>`;
}

function detailWarningsHTML(model) {
  if (!model.warnings.length) return '';
  return `<div class="actd-warnings" role="note">
    <strong>Recording notes</strong>
    <ul>${model.warnings.slice(0, 6).map((warning) => `<li>${esc(warning)}</li>`).join('')}</ul>
  </div>`;
}

function recordingDetailsHTML(model) {
  const rec = model.recording;
  const facts = [];
  facts.push(['Source', 'FIT file (processed locally)']);
  if (model.deviceLabel) facts.push(['Device', model.deviceLabel]);
  if (rec.device?.softwareVersion != null) facts.push(['Software', `v${rec.device.softwareVersion}`]);
  if (rec.streamSummary?.sampleCount != null) facts.push(['Samples', String(rec.streamSummary.sampleCount)]);
  if (rec.streamSummary?.duplicateTimestampsMerged) facts.push(['Merged samples', String(rec.streamSummary.duplicateTimestampsMerged)]);
  if (rec.streamSummary?.droppedSamples) facts.push(['Skipped samples', String(rec.streamSummary.droppedSamples)]);
  if (rec.streamSummary?.sampleLimitReached) facts.push(['Sample limit', 'Reached']);
  if (rec.streamSummary?.smartRecordingSuspected) facts.push(['Recording mode', 'Smart / irregular timestamps detected']);
  if (model.pauses.length) facts.push(['Pauses', String(model.pauses.length)]);
  const provenanceEntries = Object.entries(model.provenance || {}).filter(([, source]) => source);
  const provenanceHTML = provenanceEntries.length
    ? `<p class="actd-note"><strong>Value provenance:</strong> ${esc(provenanceEntries.map(([key, source]) => `${key.replace(/([A-Z])/g, ' $1').toLowerCase()} ${source === 'fit-session' ? 'from FIT session' : source === 'fit-records' ? 'derived from records' : source}`).join(' · '))}</p>`
    : '';
  return `<details class="actd-fold actd-recording-info"><summary>Recording information</summary>
    <dl class="actd-facts">${facts.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    ${provenanceHTML}
    <p class="actd-note">FIT files stay on this device. Device serial numbers, file names and raw parser dumps are never stored in appState or included on share cards.</p>
  </details>`;
}

/* ── timestamp chart series ─────────────────────────────────────────────── */

function median(values) {
  if (!values.length) return 1;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] || 1;
}

function fieldAccessor(field, model, unit) {
  switch (field) {
    case 'hr': return {
      label: 'Heart rate', unit: 'bpm', allowNegative: false,
      get: (s) => (s.hr != null && Number.isFinite(Number(s.hr)) ? Number(s.hr) : null),
      format: (v) => `${Math.round(v)} bpm`,
      yFormat: (v) => `${Math.round(v)}`,
      reference: model.hrSummary?.avg != null ? { value: Number(model.hrSummary.avg), label: `avg ${Math.round(model.hrSummary.avg)}` } : null,
    };
    case 'pace': return {
      label: 'Pace', unit, allowNegative: false,
      get: (s) => (s.speedMps > 0.4 ? 1000 / Number(s.speedMps) : null),
      format: (v) => formatPace(v, unit),
      yFormat: (v) => formatPaceValue(v, unit),
      reference: null,
    };
    case 'speed': return {
      label: 'Speed', unit: unit === 'mi' ? 'mph' : 'km/h', allowNegative: false,
      get: (s) => (s.speedMps != null && Number.isFinite(Number(s.speedMps)) ? Number(s.speedMps) : null),
      format: (v) => formatSpeed(v, unit),
      yFormat: (v) => formatSpeed(v, unit).replace(/ (km\/h|mph)$/, ''),
      reference: null,
    };
    case 'altitude': return {
      label: 'Elevation', unit: 'm', allowNegative: true,
      get: (s) => (s.altitudeM != null && Number.isFinite(Number(s.altitudeM)) ? Number(s.altitudeM) : null),
      format: (v) => `${Math.round(v)} m`,
      yFormat: (v) => `${Math.round(v)}`,
      reference: null,
    };
    case 'power': return {
      label: 'Power', unit: 'W', allowNegative: false,
      get: (s) => (s.powerW != null && Number.isFinite(Number(s.powerW)) ? Number(s.powerW) : null),
      format: (v) => `${Math.round(v)} W`,
      yFormat: (v) => `${Math.round(v)}`,
      reference: model.recording?.avgPowerW != null ? { value: Number(model.recording.avgPowerW), label: `avg ${Math.round(model.recording.avgPowerW)} W` } : null,
    };
    case 'cadence': return {
      label: 'Cadence', unit: '', allowNegative: false,
      get: (s) => (s.cadence != null && Number.isFinite(Number(s.cadence)) ? Number(s.cadence) : null),
      format: (v) => `${Math.round(v)}`,
      yFormat: (v) => `${Math.round(v)}`,
      reference: model.recording?.avgCadence != null ? { value: Number(model.recording.avgCadence), label: `avg ${Math.round(model.recording.avgCadence)}` } : null,
    };
    case 'temperature': return {
      label: 'Temperature', unit: '°C', allowNegative: true,
      get: (s) => (s.temperatureC != null && Number.isFinite(Number(s.temperatureC)) ? Number(s.temperatureC) : null),
      format: (v) => `${Math.round(Number(v) * 10) / 10} °C`,
      yFormat: (v) => `${Math.round(v)}°`,
      reference: model.recording?.avgTemperatureC != null ? { value: Number(model.recording.avgTemperatureC), label: `avg ${Math.round(model.recording.avgTemperatureC)}°` } : null,
    };
    default: return null;
  }
}

/**
 * Build chart-ready x/value points for one timestamped field. Preserves gaps,
 * downsamples peaks/troughs for multi-hour streams, and produces a bounded list
 * of actual samples (never interpolated values) for chart + data table.
 */
export function buildTimestampChartData(model, field, maxPoints = 480) {
  const accessor = fieldAccessor(field, model, model.unit);
  if (!accessor) return null;
  const startTs = Number.isFinite(Number(model.startTs)) ? Number(model.startTs) : null;
  const raw = [];
  for (const sample of model.samples || []) {
    if (!sample || typeof sample !== 'object') continue;
    const value = accessor.get(sample);
    if (value == null || !Number.isFinite(value)) continue;
    const ts = Number(sample.timestamp);
    let x = Number.isFinite(Number(sample.elapsedSec)) ? Number(sample.elapsedSec) : (startTs != null && Number.isFinite(ts) ? (ts - startTs) / 1000 : raw.length);
    if (!Number.isFinite(x) || x < 0) continue;
    raw.push({ x, value, timestamp: ts, originalIndex: raw.length });
  }
  if (!raw.length) return null;
  raw.sort((a, b) => a.x - b.x || a.timestamp - b.timestamp);
  raw.forEach((point, index) => { point.originalIndex = index; });
  const deltas = [];
  for (let i = 1; i < raw.length; i += 1) {
    const delta = raw[i].x - raw[i - 1].x;
    if (delta > 0) deltas.push(delta);
  }
  const gapThreshold = Math.max(10, median(deltas) * 3);
  const originalGapBefore = new Array(raw.length).fill(false);
  for (let i = 1; i < raw.length; i += 1) {
    if (raw[i].x - raw[i - 1].x >= gapThreshold) originalGapBefore[i] = true;
  }
  let selected;
  if (raw.length <= maxPoints) {
    selected = raw;
  } else {
    // Peak-preserving min/max envelope: each bucket keeps the real sample with
    // the lowest and highest value (ordered by time), plus the true first/last
    // samples. Genuine gaps, pauses and peaks therefore survive downsampling.
    const buckets = Math.max(1, Math.floor(maxPoints / 2) - 1);
    const minX = raw[0].x;
    const maxX = raw[raw.length - 1].x;
    const span = Math.max(1e-9, maxX - minX);
    const byBucket = new Map();
    for (const point of raw) {
      const bucket = Math.min(buckets - 1, Math.floor(((point.x - minX) / span) * buckets));
      const entry = byBucket.get(bucket) || { min: point, max: point };
      if (point.value < entry.min.value) entry.min = point;
      if (point.value > entry.max.value) entry.max = point;
      byBucket.set(bucket, entry);
    }
    const seen = new Set();
    selected = [];
    const addPoint = (point) => {
      if (!point || seen.has(point.originalIndex)) return;
      seen.add(point.originalIndex);
      selected.push(point);
    };
    addPoint(raw[0]);
    addPoint(raw[raw.length - 1]);
    for (const bucket of [...byBucket.keys()].sort((a, b) => a - b)) {
      const entry = byBucket.get(bucket);
      const pair = [entry.min, entry.max].sort((a, b) => a.x - b.x || a.originalIndex - b.originalIndex);
      for (const point of pair) addPoint(point);
    }
    selected.sort((a, b) => a.x - b.x || a.originalIndex - b.originalIndex);
  }
  // Gap flag for a selected point when any raw gap occurs since the previous selected one.
  let gapPrefix = [0];
  for (let i = 0; i < raw.length; i += 1) gapPrefix.push(gapPrefix[i] + (originalGapBefore[i] ? 1 : 0));
  const gapBefore = new Array(selected.length).fill(false);
  for (let i = 1; i < selected.length; i += 1) {
    const from = selected[i - 1].originalIndex + 1;
    const to = selected[i].originalIndex;
    if (to >= from && gapPrefix[to + 1] - gapPrefix[from] > 0) gapBefore[i] = true;
  }
  const startClock = model.startClock || '';
  const points = selected.map((point) => {
    const short = formatElapsedShort(point.x);
    const local = startTs != null ? formatLocalClock(startTs + point.x * 1000, model.timeZoneOffsetMinutes) : '';
    return {
      x: point.x,
      value: point.value,
      label: short,
      fullLabel: local ? `${short} elapsed · ${local} local` : `${short} elapsed`,
      valueText: accessor.format(point.value),
    };
  });
  return { field, accessor, points, gapBefore, rawCount: raw.length, startClock };
}

/** Build the interactive-chart config for the currently selected field. */
export function buildActivityChartConfig(model, field, maxPoints = 480) {
  const fields = model.chartFields || [];
  const chosen = fields.some((entry) => entry.field === field) ? field : (fields[0]?.field || null);
  if (!chosen) return null;
  const cacheKey = `${chosen}:${maxPoints}`;
  if (model._chartCache?.has(cacheKey)) return model._chartCache.get(cacheKey);
  const series = buildTimestampChartData(model, chosen, maxPoints);
  if (!series?.points?.length) return null;
  const meta = fields.find((entry) => entry.field === chosen);
  const { points, gapBefore, accessor } = series;
  const xValues = points.map((point) => point.x);
  const values = points.map((point) => point.value);
  const labelIndexes = [];
  if (points.length <= 1) labelIndexes.push(0);
  else {
    const count = points.length <= 4 ? points.length : 4;
    for (let i = 0; i < count; i += 1) {
      const index = Math.round((i / (count - 1)) * (points.length - 1));
      if (!labelIndexes.includes(index)) labelIndexes.push(index);
    }
  }
  const markers = [];
  if (model.laps.length && model.laps.length <= 30) {
    for (const lap of model.laps) {
      const x = lap.endElapsedSec ?? lap.startElapsedSec ?? null;
      if (x != null && Number.isFinite(Number(x)) && Number(x) >= 0) markers.push({ xValue: Number(x), kind: 'lap' });
    }
  }
  if (model.pauses.length && model.pauses.length <= 20) {
    const firstTs = points.length ? model.startTs : null;
    for (const pause of model.pauses) {
      if (pause?.startTs == null || !Number.isFinite(Number(pause.startTs))) continue;
      let x = null;
      if (Number.isFinite(Number(pause.elapsedSec))) x = Number(pause.elapsedSec);
      else if (firstTs != null) x = (Number(pause.startTs) - firstTs) / 1000;
      if (x != null && x >= 0) markers.push({ xValue: x, kind: 'pause' });
    }
  }
  const reference = accessor.reference;
  const denseSeries = points.length > 24 || series.rawCount > 30;
  const config = {
    width: 360,
    height: 240,
    values,
    xValues,
    gapBefore,
    linear: true,
    zeroBaseline: false,
    allowNegative: accessor.allowNegative === true,
    points,
    xLabelIndexes: labelIndexes,
    yFormat: accessor.yFormat,
    title: `${meta?.label || accessor.label} over time`,
    subtitle: `${formatElapsedShort(points[points.length - 1]?.x || 0)} elapsed · ${series.rawCount.toLocaleString()} sample${series.rawCount === 1 ? '' : 's'}`,
    ariaLabel: `${meta?.label || accessor.label} activity chart`,
    referenceLines: reference ? [reference] : [],
    markers,
    dataColumns: ['Elapsed', meta?.label || accessor.label],
    dataRows: points.map((point) => [formatElapsedShort(point.x), point.valueText]),
    dataSummary: `Show chart data · ${points.length} point${points.length === 1 ? '' : 's'}`,
    hint: 'Tap or drag across the chart to inspect a timestamp.',
    keyboardHint: '← → arrows inspect · Home/End jump · expand for full screen.',
    chartClass: 'actd-ichart',
    metric: chosen,
    denseSeries,
    pointMarkers: denseSeries ? 'none' : 'all',
    initialIndex: points.length - 1,
  };
  model._chartCache?.set(cacheKey, config);
  return config;
}

/** Render the full adaptive activity detail body. */
export function renderActivityDetailHTML(model, options = {}) {
  if (!model) return '';
  const fields = model.chartFields || [];
  const selectedField = fields.some((entry) => entry.field === options.chartField) ? options.chartField : (fields[0]?.field || null);
  let chartHTML = '';
  if (!model.streamAvailable) {
    chartHTML = `<div class="actd-stream-missing" role="status"><strong>Saved sensor data unavailable</strong><p>The recording summary is shown above, but its detailed sample stream is not on this device. It may not have been included in a restore.</p></div>`;
  } else if (!fields.length) {
    chartHTML = '<p class="actd-note">No numeric sensor fields were present in this recording.</p>';
  } else {
    const config = buildActivityChartConfig(model, selectedField);
    const tabs = fields.length > 1
      ? `<div class="actd-chart-tabs" role="group" aria-label="Chart metric">${fields.map((entry) => `<button type="button" class="actd-chart-tab${entry.field === selectedField ? ' is-active' : ''}" data-action="set-activity-chart" data-chart-field="${esc(entry.field)}" aria-pressed="${entry.field === selectedField}">${esc(entry.short || entry.label)}</button>`).join('')}</div>`
      : '';
    chartHTML = `${tabs}
      <div class="actd-chart" data-activity-chart>${config ? interactiveChartHTML(config) : '<p class="actd-note">This field has no recorded values.</p>'}</div>`;
  }
  const sections = {
    chart: `<section class="actd-section actd-chart-section" aria-labelledby="actdChartsTitle">
      <h3 class="sr-only" id="actdChartsTitle">Activity timeline</h3>
      ${chartHTML}
    </section>`,
    warnings: detailWarningsHTML(model),
    zones: hrZonesHTML(model.hrZones),
    te: teScalesHTML(model.teScales),
    laps: lapsHTML(model),
    sets: setsHTML(model),
    linked: linkedWorkoutHTML(model),
    sessions: sessionsHTML(model),
    form: formHTML(model),
    additional: additionalStatsHTML(model.additionalTiles),
    route: routeHTML(model),
    steps: workoutStepsHTML(model),
    developer: developerFieldsHTML(model),
    recording: recordingDetailsHTML(model),
  };
  const conditioningLayout = model.conditioning || CONDITIONING_TYPES.has(model.layoutType);
  let order;
  if (model.activityClass === 'strength') {
    order = ['sets', 'chart', 'warnings', 'zones', 'te', 'laps', 'linked', 'sessions', 'form', 'additional', 'route', 'steps', 'developer', 'recording'];
  } else if (conditioningLayout) {
    order = ['chart', 'warnings', 'zones', 'te', 'laps', 'additional', 'linked', 'sessions', 'form', 'route', 'steps', 'developer', 'recording'];
  } else if (model.activityClass === 'run') {
    order = ['chart', 'warnings', 'zones', 'te', 'laps', 'form', 'linked', 'sessions', 'additional', 'route', 'steps', 'developer', 'recording'];
  } else {
    order = ['chart', 'warnings', 'zones', 'te', 'laps', 'sessions', 'form', 'linked', 'additional', 'route', 'steps', 'developer', 'recording'];
  }
  return `
    ${model.linkedNote && !model.linkedWorkout ? `<p class="actd-linked-note">${esc(model.linkedNote)}</p>` : ''}
    ${primaryMetricsHTML(model.primaryMetrics)}
    ${order.map((key) => sections[key] || '').join('')}
  `;
}

export { esc as escapeActivityText };
