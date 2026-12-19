// =============================================================================
// PREMIUM ACTIVITY DETAIL + SHARE PRIVACY (v0.21)
// Pure model/markup/chart/share tests over real binary FIT fixtures. Browser
// scrubbing/fullscreen/data-table and PNG capture are exercised by the browser
// checks; these pin every metric, adaptive section and privacy default.
// =============================================================================
import test from 'node:test';
import assert from 'node:assert/strict';
import { requiredFitFixtures, veryLargeFitBuffer } from '../scripts/lib/fit-fixture.mjs';
import { importFitBytes } from '../js/fit/fit-engine.js';
import {
  buildActivityDetailModel, renderActivityDetailHTML, buildActivityChartConfig,
  buildTimestampChartData, formatElapsedShort, formatLocalClock,
} from '../js/activities/activity-detail.js';
import {
  buildActivityShareModel, drawActivityShareCard, activityShareFilename,
} from '../js/activities/activity-share.js';
import { applyStandaloneRecording, applyAttachRecording } from '../js/activities/recordings.js';
import { buildActivityHistory } from '../js/activities/model.js';
import { interactiveChartHTML } from '../js/analytics/charts/interactive-chart.js';
import { computeChartGeometry } from '../js/analytics/charts/chart-geometry.js';

const fx = requiredFitFixtures();
const stateWith = () => ({
  settings: { weightUnit: 'kg', distanceUnit: 'km' },
  weeks: {}, activityTitles: {}, activityRecordings: {}, activityTypeOverrides: {},
});
async function detailFor(key, { attachTo = null, state = stateWith() } = {}) {
  const result = await importFitBytes(fx[key].buffer, { fileName: fx[key].name });
  assert.equal(result.ok, true);
  let applied;
  if (attachTo) applied = applyAttachRecording(state, result.recording, attachTo, { stream: result.stream });
  else applied = applyStandaloneRecording(state, result.recording, { stream: result.stream });
  assert.equal(applied.ok, true);
  const rows = buildActivityHistory(state);
  const activity = rows.find((row) => row.id === applied.activityId) || rows[0];
  const recording = state.activityRecordings[result.recording.id];
  const model = buildActivityDetailModel(state, activity, recording, result.stream);
  return { state, result, activity, recording, stream: result.stream, model };
}

test('running detail adapts to GPS/pace/HR/TE/running form with timestamped charts', async () => {
  const { model, activity, recording, stream } = await detailFor('running');
  const labels = model.tiles.map((tile) => tile.label);
  for (const label of ['Duration', 'Moving time', 'Elapsed time', 'Distance', 'Avg pace', 'Avg HR', 'Max HR', 'Calories', 'Aerobic TE', 'Anaerobic TE', 'Elevation gain', 'Elevation loss', 'Altitude range', 'Avg temperature', 'Avg cadence', 'Avg power', 'Max power', 'Laps']) {
    assert.ok(labels.includes(label), `missing tile ${label}`);
  }
  assert.equal(model.tiles.find((tile) => tile.label === 'Distance').value, '6.00 km');
  assert.equal(model.tiles.find((tile) => tile.label === 'Avg pace').value, '5:00/km');
  assert.equal(model.tiles.find((tile) => tile.label === 'Avg HR').value, '145 bpm');
  assert.deepEqual(model.formTiles.map((tile) => tile.label), ['Vertical oscillation', 'Ground contact', 'Stance %', 'Stride length']);
  assert.deepEqual(model.chartFields.map((field) => field.field), ['hr', 'pace', 'altitude', 'power', 'cadence', 'temperature']);
  const html = renderActivityDetailHTML(model, { chartField: 'hr' });
  assert.match(html, /Activity timeline/);
  assert.match(html, /data-ichart=/);
  assert.match(html, /data-ichart-expand/);
  assert.match(html, /Show chart data/);
  assert.match(html, /Heart rate over time/);
  assert.match(html, /avg 145/);
  assert.match(html, /Laps &amp; splits/);
  assert.match(html, /Running form/);
  assert.match(html, /Recorded route outline/);
  assert.match(html, /Shown only on this device/);
  assert.equal(html.includes('<script'), false);
  // Data table & chart series preserve real timestamps (5s cadence over 1800s).
  const data = buildTimestampChartData(model, 'hr');
  assert.equal(data.points.length, stream.samples.length);
  assert.equal(data.points[0].x, 0);
  assert.equal(data.points[data.points.length - 1].x, 1800);
  assert.equal(data.points[0].value, stream.samples[0].hr);
  const config = buildActivityChartConfig(model, 'hr');
  assert.equal(config.values.length, data.points.length);
  assert.equal(config.xValues[config.xValues.length - 1], 1800);
  assert.equal(config.referenceLines[0].value, 145);
  assert.ok(config.markers.length >= 3, 'lap markers');
  assert.equal(config.dataRows.length, data.points.length);
  assert.equal(config.allowNegative, false);
  assert.equal(config.linear, true);
  const pace = buildActivityChartConfig(model, 'pace');
  assert.equal(pace.points[0].x, 0);
  assert.match(pace.points[0].valueText, /\/km$/);
});

test('motorised, conditioning, strength, cycling and multisport details are genuinely specific', async () => {
  const moto = await detailFor('motocross');
  const motoLabels = moto.model.tiles.map((tile) => tile.label);
  assert.equal(moto.model.motorized, true);
  assert.ok(motoLabels.includes('Recorded distance'));
  assert.ok(!motoLabels.includes('Avg pace'));
  assert.ok(!motoLabels.includes('Distance'));
  assert.equal(moto.model.chartFields.some((field) => field.field === 'pace'), false);
  assert.match(moto.model.linkedNote, /Motorised activity/);
  assert.match(renderActivityDetailHTML(moto.model), /Motorised activity/);

  const f45 = await detailFor('f45');
  assert.deepEqual(f45.model.hrZones.zones.map((z) => z.seconds), [180, 300, 420, 540, 300]);
  const f45Html = renderActivityDetailHTML(f45.model);
  assert.match(f45Html, /Heart-rate zones/);
  assert.match(f45Html, /From FIT session/);
  assert.match(f45Html, /Intervals &amp; laps/);
  assert.match(f45Html, /Workout steps \(4\)/);
  assert.match(f45Html, /Aerobic TE/);
  assert.ok(f45.model.tiles.some((tile) => tile.label === 'Aerobic TE' && tile.value === '4.1'));

  const strength = await detailFor('strengthSets');
  const strengthHtml = renderActivityDetailHTML(strength.model);
  assert.match(strengthHtml, /Recorded sets/);
  assert.match(strengthHtml, /bench press/);
  assert.match(strengthHtml, /80 kg/);
  assert.match(strengthHtml, /32.5 kg/);
  assert.match(strengthHtml, /Garmin category codes are never turned into guessed exercise names/);
  assert.equal(strength.model.sets.length, 3);

  const cycle = await detailFor('cycling');
  assert.ok(cycle.model.chartFields.some((field) => field.field === 'speed'));
  assert.ok(!cycle.model.chartFields.some((field) => field.field === 'pace'));
  assert.ok(cycle.model.tiles.some((tile) => tile.label === 'Normalized power' && tile.value === '224 W'));
  assert.ok(cycle.model.tiles.some((tile) => tile.label === 'Avg speed'));

  const multi = await detailFor('multisport');
  const multiHtml = renderActivityDetailHTML(multi.model);
  assert.match(multiHtml, /Multisport sessions/);
  assert.match(multiHtml, /open water/);
  assert.match(multiHtml, /3 legs/);
});

test('missing stream and no-chart cases state facts honestly and developer fields stay labelled', async () => {
  const dev = await detailFor('developerFields');
  const devHtml = renderActivityDetailHTML(dev.model);
  assert.match(devHtml, /Developer fields \(2\)/);
  assert.match(devHtml, /synthetic load/);
  const noStreamModel = buildActivityDetailModel(dev.state, dev.activity, dev.recording, null);
  assert.equal(noStreamModel.streamAvailable, false);
  const html = renderActivityDetailHTML(noStreamModel);
  assert.match(html, /Saved sensor data unavailable/);
  assert.match(html, /detailed sample stream is not on this device/);
  assert.doesNotMatch(html, /data-ichart=/);
  assert.ok(noStreamModel.tiles.length > 0, 'summary metrics stay visible without the stream');
  assert.equal(renderActivityDetailHTML(null), '');
});

test('large 3-hour stream downsamples peaks for charts while keeping a bounded data table', async () => {
  const large = veryLargeFitBuffer();
  const result = await importFitBytes(large.buffer, { fileName: 'large.fit' });
  const state = stateWith();
  const applied = applyStandaloneRecording(state, result.recording, { stream: result.stream });
  const activity = buildActivityHistory(state).find((row) => row.id === applied.activityId);
  const model = buildActivityDetailModel(state, activity, state.activityRecordings[result.recording.id], result.stream);
  const data = buildTimestampChartData(model, 'hr', 480);
  assert.ok(data.points.length <= 484, `downsampled ${data.points.length}`);
  assert.equal(data.rawCount, 10800);
  assert.equal(data.points[0].x, 0);
  assert.ok(data.points[data.points.length - 1].x >= 10700, `last x ${data.points[data.points.length - 1].x}`);
  const maxRaw = Math.max(...result.stream.samples.map((s) => s.hr));
  assert.ok(data.points.some((point) => point.value === maxRaw), 'peak preserved');
  const config = buildActivityChartConfig(model, 'hr', 480);
  assert.ok(config.dataRows.length <= 484);
  assert.ok(config.xValues[config.xValues.length - 1] > 10000);
});

test('chart geometry places uneven timestamps by time, breaks gaps and supports reference/marker markup', () => {
  const geometry = computeChartGeometry({
    values: [120, 130, 140, 150], xValues: [0, 10, 60, 120], gapBefore: [false, false, true, false],
    linear: true, zeroBaseline: false,
  });
  assert.equal(geometry.useXValues, true);
  assert.ok(geometry.points[0].x < geometry.points[1].x);
  assert.ok((geometry.points[2].x - geometry.points[1].x) > (geometry.points[1].x - geometry.points[0].x));
  assert.ok(geometry.linePath.split('M ').length - 1 >= 2, 'gap splits the line path');
  assert.equal(geometry.areaPath.split('M ').length - 1 >= 2, true);
  const markup = interactiveChartHTML({
    width: 360, height: 220, values: [10, 20, 30], xValues: [0, 30, 90], linear: true,
    points: [0, 1, 2].map((index) => ({ x: [0, 30, 90][index], label: `${index}`, fullLabel: `Point ${index}`, value: 10 + index * 10, valueText: `${10 + index * 10} bpm` })),
    yFormat: (v) => `${Math.round(v)}`, title: 'HR', referenceLines: [{ value: 20, label: 'avg 20' }],
    markers: [{ xValue: 45, kind: 'lap' }], dataColumns: ['Elapsed', 'HR'], dataRows: [[0, '10'],[30, '20'],[90, '30']],
  });
  assert.match(markup, /ichart__ref/);
  assert.match(markup, /avg 20/);
  assert.match(markup, /ichart__event-marker--lap/);
  assert.match(markup, /Show chart data/);
  assert.match(markup, /Point 2/);
  // Temperature chart can fall below zero.
  const tempConfig = buildActivityChartConfig({
    chartFields: [{ field: 'temperature', label: 'Temperature' }], samples: [{ elapsedSec: 0, timestamp: 1, temperatureC: -2 }, { elapsedSec: 10, timestamp: 2, temperatureC: 4 }],
    unit: 'km', startClock: '07:00', startTs: 0, laps: [], pauses: [], recording: {}, hrSummary: {},
  }, 'temperature');
  assert.equal(tempConfig.allowNegative, true);
  const tempGeo = computeChartGeometry({ values: tempConfig.values, xValues: tempConfig.xValues, allowNegative: true, linear: true, zeroBaseline: false });
  assert.ok(tempGeo.minValue < 0);
  assert.equal(formatElapsedShort(3725), '1:02:05');
  assert.equal(formatLocalClock(Date.UTC(2026, 11, 15, 0, 30, 0), 600), '10:30');
});

test('attached recording detail keeps the OpenHybrid workout visible alongside sensor data', async () => {
  const state = stateWith();
  state.weeks['1'] = {
    activationId: 'act_1', dates: { tue: '2026-12-15' },
    lifts: { tue: { Squat: [{ c: true, w: '100', r: '5' }] } }, liftOrder: { tue: ['Squat'] }, liftMeta: { tue: {} },
    gymStats: { tue: { time: '45:00', avgHR: '120' } }, notes: { tue: 'Felt strong' }, gymRpe: { tue: '' },
    runs: {}, runSessions: {},
  };
  const result = await importFitBytes(fx.f45.buffer, { fileName: fx.f45.name });
  const applied = applyAttachRecording(state, result.recording, {
    weekKey: '1', day: 'tue', kind: 'strength', activityId: 'strength:1:tue', sessionId: null,
  }, { stream: result.stream });
  assert.equal(applied.ok, true);
  const row = buildActivityHistory(state)[0];
  const model = buildActivityDetailModel(state, row, state.activityRecordings[result.recording.id], result.stream);
  assert.equal(model.linkedWorkout.exercises[0], 'Squat');
  assert.equal(model.linkedWorkout.workingSets, 1);
  assert.equal(model.linkedWorkout.volume, 500);
  assert.equal(model.linkedWorkout.notes, 'Felt strong');
  assert.equal(model.activityId, 'strength:1:tue');
  const html = renderActivityDetailHTML(model);
  assert.match(html, /OpenHybrid workout/);
  assert.match(html, /Squat/);
  assert.match(html, /Sensor data is attached to your logged workout without adding a second History row/);
  // Share model must still not leak the logged note unless notes are opted in.
  const share = buildActivityShareModel(state, row, state.activityRecordings[result.recording.id], result.stream);
  assert.equal(JSON.stringify(share).includes('Felt strong'), false);
});

test('activity share model excludes route, notes, serials, file names and raw coordinates by default', async () => {
  const { state, activity, recording, stream } = await detailFor('running');
  state.weeks[activity.week].notes[activity.day] = 'Private note text';
  const share = buildActivityShareModel(state, activity, recording, stream);
  assert.equal(share.title, 'Morning run');
  assert.ok(share.dateLabel.length > 0);
  assert.equal(share.typeLabel, 'Running');
  assert.ok(share.metrics.some((metric) => metric.label === 'Distance' && metric.value === '6.00 km'));
  assert.ok(share.metrics.some((metric) => metric.label === 'Avg HR' && metric.value === '145 bpm'));
  assert.equal(share.routeShape, null);
  assert.equal(share.notes, '');
  assert.equal(share.privacy.routeIncluded, false);
  assert.equal(share.privacy.notesIncluded, false);
  assert.ok(share.privacy.neverIncluded.includes('device serial numbers'));
  const json = JSON.stringify(share);
  assert.equal(json.includes('44025506'), false, 'serial never in share model');
  assert.equal(json.includes('running-gps-hr.fit'), false, 'file name never in share model');
  assert.equal(json.includes('Private note text'), false, 'notes excluded by default');
  assert.equal(json.includes('151.2'), false, 'raw GPS excluded by default');
  assert.equal(json.includes('-33.86'), false);
  assert.equal(share.caption.includes('Private note text'), false);
  assert.equal(share.caption.includes('151.2'), false);
  // Opt-in route is a normalised shape only (no lat/lng pairs) and opt-in notes include text.
  const opted = buildActivityShareModel(state, activity, recording, stream, { includeRoute: true, includeNotes: true });
  assert.ok(opted.routeShape.points.length > 1);
  assert.ok(opted.routeShape.points.every((point) => point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1));
  assert.equal(JSON.stringify(opted).includes('-33.86'), false, 'shape stores normalised coordinates, not raw GPS');
  assert.equal(opted.privacy.routeIncluded, true);
  assert.equal(opted.notes, 'Private note text');
  assert.equal(opted.privacy.notesIncluded, true);
  // Every optional timestamp/timezone call without startTs still works.
  assert.equal(activityShareFilename(), 'openhybrid-workout.png');
});

test('share card canvas drawing paints title/date/metrics/HR/route/notes/footer without optional leaking', async () => {
  const { state, activity, recording, stream } = await detailFor('running');
  state.weeks[activity.week].notes[activity.day] = 'Sunrise along the harbour';
  const calls = [];
  const makeCtx = () => {
    let font = '10px sans-serif';
    return {
      canvas: { width: 0, height: 0 },
      set font(value) { font = value; }, get font() { return font; },
      fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, textBaseline: '', textAlign: '', lineCap: '', lineJoin: '',
      fillRect(...args) { calls.push({ type: 'rect', args }); },
      fillText(text, x, y) { calls.push({ type: 'text', text: String(text), x, y }); },
      measureText(text) { const m = /(\d+(?:\.\d+)?)px/.exec(font); return { width: String(text).length * (m ? Number(m[1]) : 10) * 0.55 }; },
      beginPath() { calls.push({ type: 'beginPath' }); }, moveTo(...args) { calls.push({ type: 'moveTo', args }); },
      lineTo(...args) { calls.push({ type: 'lineTo', args }); }, closePath() { calls.push({ type: 'closePath' }); },
      fill() { calls.push({ type: 'fill' }); }, stroke() { calls.push({ type: 'stroke' }); },
      setTransform() {}, scale() {},
    };
  };
  const canvas = { width: 0, height: 0, getContext: () => makeCtx() };
  const model = buildActivityShareModel(state, activity, recording, stream);
  const size = drawActivityShareCard(canvas, model);
  assert.equal(size.width, 1080);
  assert.ok(size.height >= 960 && size.height % 2 === 0 && size.height > size.width, `dynamic portrait height ${size.height}`);
  const texts = calls.filter((call) => call.type === 'text').map((call) => call.text);
  assert.ok(texts.includes('OPENHYBRID · ACTIVITY'));
  assert.ok(texts.includes('Morning run'));
  assert.ok(texts.some((text) => text.includes('HEART RATE')));
  assert.ok(texts.some((text) => text.includes('OPENHYBRID · ON-DEVICE ACTIVITY')));
  assert.equal(texts.some((text) => text.includes('ROUTE SHAPE')), false, 'route section omitted by default');
  assert.equal(texts.some((text) => text.includes('NOTES')), false, 'notes section omitted by default');
  assert.equal(texts.some((text) => text.includes('Sunrise along the harbour')), false);
  assert.equal(JSON.stringify(model).includes('44025501'), false);
  // All optional sections enabled draws them without error.
  calls.length = 0;
  const full = buildActivityShareModel(state, activity, recording, stream, { includeRoute: true, includeNotes: true });
  drawActivityShareCard(canvas, full);
  const fullTexts = calls.filter((call) => call.type === 'text').map((call) => call.text);
  assert.ok(fullTexts.some((text) => text.includes('ROUTE SHAPE')));
  assert.ok(fullTexts.some((text) => text.includes('NOTES')));
  assert.ok(fullTexts.some((text) => text.includes('Sunrise along the harbour')));
  // Empty/recording-only model still renders safely.
  calls.length = 0;
  const minimal = buildActivityShareModel(state, activity, recording, null);
  drawActivityShareCard(canvas, minimal);
  assert.ok(calls.length > 0);
});
