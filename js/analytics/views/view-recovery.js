// ==========================================
// RECOVERY VIEW (analytics/views/view-recovery.js)
//
// The Recovery & Load screen: one readiness hero (the same score Home shows),
// the signals behind it, then the charts and the daily check-in.
//
// Presentation only. Every number comes from the existing models:
//   • buildReadinessSnapshot  — readiness, confidence, components, limiting
//   • computeRecoveryAnalytics — sleep/mood/soreness/HRV/RHR baselines
//   • computeLoadAnalytics     — ATL/CTL/TSB/ACWR
// The screen never re-derives a metric. Styles are `rec-*` in css/recovery.css
// (semantic tokens); a tone class carries both ink and border, so a status hue
// is never used as text on its own tint.
// ==========================================
import { renderRpeChart } from '../charts.js';
import { saveStateToLocalStorage } from '../../state.js';
import { escapeHtml } from '../../util.js';
import { showToast } from '../../toast.js';
import {
  wellnessEntryFromInput, wellnessHasObservation, wellnessRatingValue, wellnessSleepValue, wellnessValuePresent,
} from '../../metrics/wellness.js';
import {
  renderSleepTrendChart,
  renderHRVTrendChart,
  renderRestingHRTrendChart,
  renderRecoveryScoreTrendChart,
  renderMoodTrendChart,
  renderSorenessTrendChart,
  renderReadinessRingLarge,
} from '../charts/recovery-charts.js';
import { RECOVERY_METRICS, buildRecoveryMetricDetail, formatRecoveryValue } from '../recovery-detail.js';
import { computeRecoveryAnalytics } from '../calculations/recovery-calcs.js';
import { computeLoadAnalytics } from '../calculations/load-calcs.js';
import { computeDashboardModel } from '../../home/dashboard-model.js';
import { formatFormTSB } from '../../metrics/metrics-load.js';
import { getProgramById } from '../../state.js';
import { readinessStatus, readinessColor } from '../scoring/readiness-scoring.js';
import { buildReadinessSnapshot } from '../readiness.js';
import {
  generateRecoveryInsights,
  generateLoadInsights,
  rankInsights,
  renderInsightsHTML,
  deloadInsight,
} from '../insights/insight-engine.js';
import { formatDayMonthShort, todayKey } from '../../dates.js';
import { isProgramDeloadWeek } from '../../brain/day-verdict.js';
import { screenTabBar, mountScreenTabs } from './screen-kit.js';
import { calendarWeekRpe } from '../recovery-calendar.js';

const esc = (value) => escapeHtml(value);
function qs(id) { return document.getElementById(id); }

// ---- V2: unified Recovery & Load screen (Overview | Stats) --------------
// Absorbs recovery, recovery-score, training-status, load-focus, stress-balance —
// Avoid three names for one load-vs-recovery concept. The hero is
// the readiness gauge; the full recovery+load detail lives one tap away in Stats.
let _recoveryTab = 'overview';
export function setRecoveryTab(tab) { _recoveryTab = tab === 'stats' ? 'stats' : 'overview'; }
export function getRecoveryTab() { return _recoveryTab; }

/** Map a status tone from any model to the three `rec-tone--*` ink classes. */
function toneClass(tone) {
  if (tone === 'progress' || tone === 'good' || tone === 'up') return 'good';
  if (tone === 'caution' || tone === 'warn' || tone === 'moderate') return 'warn';
  if (tone === 'warning' || tone === 'bad' || tone === 'down' || tone === 'rest') return 'bad';
  return 'neutral';
}

/** Honest readiness meta line (baseline building is not '0 signals'). */
function _readinessMeta(readiness) {
  if (readiness?.baselineBuilding) return 'Baseline evidence · keep logging workouts';
  return `${readiness?.confidence || 'none'} confidence · ${readiness?.inputCount || 0} signal${readiness?.inputCount === 1 ? '' : 's'} · ${readiness?.scope || 'no current inputs'}`;
}

/**
 * One stat card. `tone` is a status word, never a colour; the CSS class carries
 * both the ink and the top border.
 * @param {{ label: string, value: string, sub?: string, unit?: string, tone?: string, action?: any }} input
 */
function recStat({ label, value, sub = '', unit = '', tone = 'neutral', action = null }) {
  const toneKey = toneClass(tone);
  const tag = action ? 'button' : 'article';
  const attrs = action
    ? ` type="button" data-action="open-analytics" data-context="${esc(action.context)}"`
      + ` data-entity="${esc(action.entity || '')}" data-entity-name="${esc(action.entityName || '')}"`
      + ` data-parent-context="${esc(action.parentContext || 'recovery')}"`
      + (action.metricId ? ` data-metric-id="${esc(action.metricId)}"` : '')
      + ` aria-label="${esc(`Open ${label} details`)}"`
    : '';
  return `<${tag}${attrs} class="rec-stat rec-stat--${toneKey}${action ? ' rec-stat--action' : ''}">
    <span class="rec-stat__label">${esc(label)}</span>
    <span class="rec-stat__value">${esc(value)}${unit ? `<span class="rec-stat__unit">${esc(unit)}</span>` : ''}</span>
    ${sub ? `<span class="rec-stat__sub">${esc(sub)}</span>` : ''}
    ${action ? '<span class="rec-stat__drill">Details ›</span>' : ''}
  </${tag}>`;
}

/** A chart panel with an optional right-aligned head value. */
function recPanel(label, body, value = '') {
  return `<article class="rec-panel">
    <div class="rec-panel__head"><span class="rec-panel__label">${esc(label)}</span>${value ? `<span class="rec-panel__value">${esc(value)}</span>` : ''}</div>
    ${body}
  </article>`;
}

/** @param {string} label @param {string} value @param {string} [tone] */
function recRow(label, value, tone = '') {
  const toneKey = tone ? ` rec-tone--${toneClass(tone)}` : '';
  return `<div class="rec-row"><span class="rec-row__label">${esc(label)}</span><span class="rec-row__value${toneKey}">${esc(value)}</span></div>`;
}

export function renderRecoveryLoad(data, getState, getDays) {
  const section = qs('analytics-recovery');
  if (!section) return;
  section.innerHTML = screenTabBar(_recoveryTab) + `<div id="recovery-tab-body" class="rec-page"></div>`;
  const body = qs('recovery-tab-body');

  if (_recoveryTab === 'stats') {
    body.innerHTML = '<div id="recovery-stats-body"></div>';
    renderRecoveryScoreDetail(data, getState, getDays, 'recovery-stats-body');
  } else {
    _renderRecoveryOverview(body, data, getState, getDays);
  }

  mountScreenTabs('analytics-recovery', (tab) => {
    _recoveryTab = tab;
    renderRecoveryLoad(data, getState, getDays);
  });
}

function _renderRecoveryOverview(body, data, getState, getDays) {
  const appState = getState();
  const days = getDays();
  const recov = computeRecoveryAnalytics(appState);
  const la = computeLoadAnalytics(appState, days, data.weekLabels.length);
  // Readiness comes from the ONE shared model (same number Home shows), not a
  // second recompute from different inputs — otherwise Home and this screen
  // disagree on the same fact (§4.4). Readiness is day-independent, so the
  // selected day passed here doesn't affect it.
  const model = computeDashboardModel(appState, days, getProgramById(appState.activeProgramId), days[0] || 'mon');
  const readiness = model.ready;
  const baselineOk = readiness.baseline?.sufficient === true;
  const color = readiness.color || readinessColor(readiness.score);
  const status = readiness.status || readinessStatus(readiness.score);

  // Form/TSB and ACWR are only interpreted after the dated baseline gate.
  const form = baselineOk
    ? formatFormTSB(la.currentCTL, la.currentATL)
    : { value: '—', sub: 'Building your baseline' };
  const ratio = baselineOk && la.currentRatio > 0 ? la.currentRatio.toFixed(2) : '—';
  const ratioStatus = !baselineOk ? 'Building your baseline'
    : la.currentRatio === 0 ? 'No load baseline yet' : la.loadStatus.status;
  const loadStatus = baselineOk ? la.loadStatus : { status: 'Building your baseline', tone: 'neutral', zone: 'unknown' };

  const insights = rankInsights([
    ...generateRecoveryInsights({ recovDecline: recov.recovDecline, sleep7d: recov.sleep7d, hrvStat: recov.hrvStat, loadStatus, todayWellness: recov.todayWellness }),
    ...generateLoadInsights({ atl: la.currentATL, ctl: la.currentCTL, ratio: la.currentRatio, loadProgPct: la.loadProgPct, fatigue: la.fatigue, loadStatus }),
  ]);
  const shown = isProgramDeloadWeek(appState, getProgramById(appState.activeProgramId)) ? [deloadInsight()] : insights.slice(0, 1);

  body.innerHTML = `
    <article class="rec-card rec-hero">
      <span class="rec-hero__eyebrow">Readiness</span>
      <div id="recoveryReadinessRing" class="rec-hero__ring"></div>
      <p class="rec-hero__meta">${esc(_readinessMeta(readiness))}</p>
      <p class="rec-hero__advice">${esc(readiness.recommendation || 'Log a wellness check-in and a session to generate a read.')}</p>
      ${_readinessComponentsHTML(readiness.components)}
    </article>

    <div class="rec-grid">
      ${recStat({ label: 'Training stress balance', value: form.value, sub: baselineOk ? `TSB · ${form.sub}` : form.sub, tone: !baselineOk ? 'neutral' : la.currentTSB >= 0 ? 'good' : 'warn' })}
      ${recStat({ label: 'Recent load ratio', value: ratio, sub: baselineOk ? `ACWR · ${ratioStatus}` : ratioStatus, tone: !baselineOk ? 'neutral' : la.currentRatio > 1.3 ? 'bad' : 'warn' })}
    </div>

    <button type="button" class="rec-link" data-action="open-analytics" data-context="recovery-performance" data-parent-context="recovery" aria-label="Open Recovery Trends">
      <span class="rec-link__body">
        <span class="rec-link__title">Recovery trends</span>
        <span class="rec-link__sub">Sleep, mood and soreness over 7D · 4W · 1Y</span>
      </span>
      <span class="rec-link__arrow" aria-hidden="true">›</span>
    </button>

    ${shown[0] ? renderInsightsHTML(shown, 1) : ''}
    <p class="rec-note">Readiness combines your logged training load with any sleep/HRV data you provide. It may help you spot elevated stress or under-recovery, but it is an estimate — not a medical assessment.</p>`;

  const ringEl = qs('recoveryReadinessRing');
  if (ringEl) renderReadinessRingLarge(ringEl, readiness.score, status, color);
}

// ---- Full Recovery Score Detail ----------------------------------------
export function renderRecoveryScoreDetail(data, getState, getDays, sectionId = 'analytics-recovery-score') {
  const appState = getState();
  const defaultDays = getDays();
  const section = qs(sectionId);
  if (!section) return;

  const recov = computeRecoveryAnalytics(appState);
  const la = computeLoadAnalytics(appState, defaultDays, data.weekLabels.length);

  // Readiness comes from the ONE shared snapshot (fresh sleep/HRV only, the same
  // stored load Home reads), so Overview and Stats can never disagree.
  const readiness = buildReadinessSnapshot(appState, { todayISO: todayKey() }).ready;
  const baselineOk = readiness.baseline?.sufficient === true;
  const readColor = readinessColor(readiness.score);

  // With zero signals, readiness is "no data" (or "Building your baseline" in
  // the early weeks), NOT low recovery: a brand-new user must not be told
  // their recovery is Suppressed before logging anything.
  const noSignal = readiness.score === null;
  const baselineBuilding = readiness.baselineBuilding === true;
  // W2a: the hero must use the SAME confidence-aware status the ring, Home and
  // Progress band read. A single elevated HRV reading used to paint this hero
  // "Primed" while the ring said "Limited signal".
  const primaryStatus = baselineBuilding
    ? (readiness.status || 'Building your baseline')
    : noSignal
      ? 'No signal yet'
      : (readiness.status || readinessStatus(readiness.score));
  // Low/moderate confidence is an early read, not a verdict: keep its tone
  // neutral even when the provisional score happens to be high.
  const primaryTone = noSignal || baselineBuilding || readiness.confidence === 'low' || readiness.confidence === 'moderate'
    ? 'neutral'
    : readiness.tone === 'good' ? 'progress' : readiness.tone === 'rest' ? 'caution' : 'neutral';

  const effort = calendarWeekRpe(appState);
  const rpeCount = effort.count;
  const totalRpe = effort.total;

  const recovInsights = generateRecoveryInsights({
    recovDecline: recov.recovDecline,
    sleep7d: recov.sleep7d,
    hrvStat: recov.hrvStat,
    loadStatus: la.loadStatus,
    todayWellness: recov.todayWellness,
  });
  const loadInsights = generateLoadInsights({
    atl: la.currentATL, ctl: la.currentCTL, ratio: la.currentRatio,
    loadProgPct: la.loadProgPct, fatigue: la.fatigue, loadStatus: la.loadStatus,
  });
  const allInsights = rankInsights([...recovInsights, ...loadInsights]);

  // ---- Build full section HTML
  let insightsEl = section.querySelector('.recovery-insights-panel');
  if (!insightsEl) {
    insightsEl = document.createElement('div');
    insightsEl.className = 'recovery-insights-panel';
    section.prepend(insightsEl);
  }
  insightsEl.innerHTML = renderInsightsHTML(allInsights, 4);

  // Hero status + readiness ring. Building-baseline keeps one calm message
  // instead of repeating a score placeholder and the same advice three times.
  _ensureDiv(section, 'readinessDashboard');
  qs('readinessDashboard').innerHTML = `
    <h2 class="section-header">Recovery status</h2>
    ${baselineBuilding ? `
    <article class="rec-card rec-hero">
      <span class="rec-hero__eyebrow">Today's status</span>
      <div class="rec-hero__status rec-tone--neutral">${esc(primaryStatus)}</div>
      <p class="rec-hero__advice">${esc(readiness.recommendation || 'Keep logging your workouts so we can learn your usual training load.')}</p>
      <div id="readinessRingContainer" class="rec-hero__ring" hidden></div>
    </article>` : `
    <article class="rec-card rec-hero">
      <span class="rec-hero__eyebrow">Today's status</span>
      <div class="rec-hero__status rec-tone--${toneClass(primaryTone)}">${esc(primaryStatus)}</div>
      <p class="rec-hero__meta">${esc(_recoveryStatusWhy(primaryStatus, readiness, recov, la))}</p>
      <div id="readinessRingContainer" class="rec-hero__ring"></div>
      <p class="rec-hero__meta">${esc(_readinessMeta(readiness))}</p>
      <p class="rec-hero__advice">${esc(readiness.recommendation)}</p>
      ${_readinessComponentsHTML(readiness.components)}
    </article>`}`;

  const ringEl = qs('readinessRingContainer');
  if (ringEl && !baselineBuilding) renderReadinessRingLarge(ringEl, readiness.score, readiness.status, readColor);

  // Recovery signal cards
  _ensureDiv(section, 'recoveryBaselineCards');
  qs('recoveryBaselineCards').innerHTML = `
    <h2 class="section-header">Recovery signals</h2>
    <div class="rec-grid">
      ${_nsStatusCard(recov)}
      ${_recoveryMomentumCard(recov)}
      ${_sleepBaselineCard(recov)}
      ${_sleepDebtCard(recov)}
    </div>
    ${recov.debtDays > 0 ? `<div class="rec-alert">
      <span class="rec-alert__icon" aria-hidden="true">!</span>
      <div>Recovery has been below optimal for <strong>${recov.debtDays} consecutive day${recov.debtDays > 1 ? 's' : ''}</strong>. Prioritise sleep, nutrition and a lighter session today.</div>
    </div>` : ''}`;

  // HRV / RHR baselines (device data only)
  if (recov.hasHC && recov.hrvStat) {
    _ensureDiv(section, 'hrvBaselineSection');
    qs('hrvBaselineSection').innerHTML = `
      <h2 class="section-header">HRV status</h2>
      <article class="rec-card">${_baselineHTML({
        label: 'HRV today', current: recov.hrvStat.current, unit: 'ms',
        baseline: recov.hrvStat.baseline, pct: recov.hrvStat.pct,
        tone: recov.hrvStat.pct >= 5 ? 'progress' : recov.hrvStat.pct >= -5 ? 'neutral' : recov.hrvStat.pct >= -15 ? 'caution' : 'warning',
        verdict: recov.hrvStat.status === 'elevated' ? 'Above baseline — well recovered'
          : recov.hrvStat.status === 'baseline' ? 'Within normal range'
            : recov.hrvStat.status === 'suppressed' ? 'Below baseline — moderate fatigue'
              : 'Well below baseline — rest needed',
      })}</article>`;
  }
  if (recov.hasHC && recov.rhrDev) {
    _ensureDiv(section, 'rhrBaselineSection');
    qs('rhrBaselineSection').innerHTML = `
      <h2 class="section-header">Resting HR status</h2>
      <article class="rec-card">${_baselineHTML({
        label: 'Resting HR today', current: recov.rhrDev.current, unit: 'bpm',
        baseline: recov.rhrDev.baseline, pct: recov.rhrDev.pct,
        tone: recov.rhrDev.pct <= -5 ? 'progress' : recov.rhrDev.pct <= 5 ? 'neutral' : recov.rhrDev.pct <= 10 ? 'caution' : 'warning',
        verdict: recov.rhrDev.pct <= -5 ? 'Below baseline — well recovered'
          : recov.rhrDev.pct <= 5 ? 'Within normal range'
            : recov.rhrDev.pct <= 10 ? 'Slightly elevated — mild fatigue'
              : 'Elevated — increased fatigue',
      })}</article>`;
  }

  // Inspectable recovery signals (roadmap 3D): every number opens its own trend.
  _ensureDiv(section, 'recoverySignalCards');
  qs('recoverySignalCards').innerHTML = `
    <h2 class="section-header">Inspect a signal</h2>
    <div class="rec-grid">
      ${RECOVERY_METRICS.map((definition) => {
        const detail = buildRecoveryMetricDetail(appState, definition.id, { range: '4w' });
        return recStat({
          label: definition.label,
          value: formatRecoveryValue(definition, detail?.value),
          sub: detail?.readingCount ? `${detail.readingCount} readings · 4 weeks` : 'No readings yet',
          tone: 'neutral',
          action: {
            context: 'recovery-metric', entity: definition.id, entityName: definition.label,
            parentContext: 'recovery', metricId: definition.id,
          },
        });
      }).join('')}
    </div>`;

  // Session load
  _ensureDiv(section, 'recoverySummaryCards');
  const avgRpe = rpeCount > 0 ? totalRpe / rpeCount : 0;
  const rpeFactor = rpeCount > 0 ? Math.round(Math.max(0, Math.min(100, ((10 - avgRpe) / 9) * 100))) : null;
  const form = baselineOk
    ? formatFormTSB(la.currentCTL, la.currentATL)
    : { value: '—', sub: 'Building your baseline' };
  const statsRatio = baselineOk && la.currentCTL > 0 ? la.currentRatio.toFixed(2) : '—';
  const statsRatioStatus = baselineOk ? la.loadStatus.status : 'Building your baseline';
  qs('recoverySummaryCards').innerHTML = `
    <h2 class="section-header">Session load</h2>
    <div class="rec-grid">
      ${recStat({ label: 'Avg RPE', value: rpeCount > 0 ? avgRpe.toFixed(1) : '—', sub: 'This calendar week', tone: rpeFactor > 70 ? 'good' : rpeFactor > 40 ? 'warn' : 'bad' })}
      ${recStat({ label: 'Recovery capacity', value: rpeFactor !== null ? `${rpeFactor}%` : '—', sub: 'From session RPE', tone: 'neutral' })}
      ${recStat({ label: 'Training stress balance', value: form.value, sub: baselineOk ? `TSB · ${form.sub}` : form.sub, tone: !baselineOk ? 'neutral' : la.currentTSB >= 0 ? 'good' : 'warn' })}
      ${recStat({ label: 'Recent load ratio', value: statsRatio, sub: baselineOk ? `ACWR · ${statsRatioStatus}` : statsRatioStatus, tone: !baselineOk ? 'neutral' : la.currentRatio < 1.3 ? 'warn' : 'bad' })}
    </div>`;

  // Sleep trend. This chart is self-reported check-in sleep only; device sleep
  // from Health Connect is a separate evidence source. One reading is stated as
  // a data point, never as a trend.
  _ensureDiv(section, 'sleepTrendSection');
  const sleepReadings = recov.sleepData.length;
  const sleepPanelValue = sleepReadings === 0
    ? ''
    : sleepReadings === 1
      ? `${recov.sleepData[0].value.toFixed(1)} h · 1 reading`
      : recov.sleep28dBaseline ? `${recov.sleep28dBaseline.toFixed(1)} h 28-day avg` : '';
  qs('sleepTrendSection').innerHTML = `
    <h2 class="section-header">Sleep</h2>
    ${recPanel('Self-reported sleep · 28 days', '<div id="sleepTrendChart"></div>', sleepPanelValue)}`;
  renderSleepTrendChart(qs('sleepTrendChart'), recov.sleepData, recov.sleep28dBaseline);

  // HRV + RHR trends
  _ensureDiv(section, 'hcTrendSection');
  if (recov.hasHC) {
    qs('hcTrendSection').innerHTML = `
      <h2 class="section-header">Device trends</h2>
      ${recPanel('HRV — RMSSD (ms)', '<div id="hrvTrendChart"></div>',
        recov.hrvStat ? `${recov.hrvStat.pct >= 0 ? '+' : ''}${recov.hrvStat.pct}% vs baseline` : '')}
      ${recPanel('Resting heart rate (bpm)', '<div id="rhrTrendChart"></div>',
        recov.rhrDev ? `${recov.rhrDev.pct >= 0 ? '+' : ''}${recov.rhrDev.pct}% vs baseline` : '')}`;
    renderHRVTrendChart(qs('hrvTrendChart'), recov.hrvData, recov.hrv30d);
    renderRestingHRTrendChart(qs('rhrTrendChart'), recov.rhrData, recov.rhrBase28d);
  } else {
    qs('hcTrendSection').innerHTML = `
      <article class="rec-card"><p class="rec-note">Connect Health Connect (Android) to unlock HRV and resting-HR trends. Your check-ins still work without it.</p></article>`;
  }

  // Check-in score trend (wellness-only; not readiness)
  _ensureDiv(section, 'recoveryScoreTrendSection');
  if (recov.recovScores.length >= 3) {
    qs('recoveryScoreTrendSection').innerHTML = `
      <h2 class="section-header">Check-in score</h2>
      ${recPanel('Check-in score trend · 28 days', '<div id="recoveryScoreTrendChart"></div>')}`;
    renderRecoveryScoreTrendChart(qs('recoveryScoreTrendChart'), recov.recovScores);
  }

  // Mood & soreness
  _ensureDiv(section, 'moodSorenessTrendSection');
  if (recov.moodData.length >= 3 || recov.sorenessData.length >= 3) {
    qs('moodSorenessTrendSection').innerHTML = `
      <h2 class="section-header">Stress signals</h2>
      <div class="rec-grid">
        ${recPanel('Mood (1–5)', '<div id="moodTrendChart"></div>')}
        ${recPanel('Soreness (1–5, lower better)', '<div id="sorenessTrendChart"></div>')}
      </div>`;
    renderMoodTrendChart(qs('moodTrendChart'), recov.moodData);
    renderSorenessTrendChart(qs('sorenessTrendChart'), recov.sorenessData);
  }

  // RPE trend
  _ensureDiv(section, 'rpeTrendDetailSection');
  qs('rpeTrendDetailSection').innerHTML = `
    <h2 class="section-header">Program-week RPE</h2>
    ${recPanel('Average RPE by program week', '<div id="rpeTrendContainer"></div>')}`;
  renderRpeChart(qs('rpeTrendContainer'), data.weekLabels, data.rpeData);

  // Daily check-in
  _ensureDiv(section, 'wellnessFormSection');
  _renderWellnessForm(qs('wellnessFormSection'), getState, getDays, data);

  // Load balance
  _ensureDiv(section, 'recoveryWindowCard');
  _renderLoadBalanceCard(qs('recoveryWindowCard'), la);

  // Legacy DOM IDs for tile compatibility
  _syncLegacyIds(readiness, rpeFactor, avgRpe, la);
}

function _recoveryStatusWhy(status, readiness, recov, la) {
  if (status === 'Building your baseline') return 'Keep logging your workouts so we can learn your usual training load';
  if (status === 'No signal yet') return 'Log a wellness check-in or a session to generate readiness';
  const labels = (readiness.evidence || []).map((item) => item.label).filter(Boolean);
  const evidence = labels.length > 0 ? labels.join(' + ') : 'one available signal';
  if (readiness.confidence === 'low') {
    return `Only ${evidence} so far — one signal is not enough for a firm verdict`;
  }
  if (readiness.confidence === 'moderate') {
    return `${evidence} — the read is still developing`;
  }
  if (status === 'Peak' || status === 'Ready') return 'Readiness signals are positive';
  if (status === 'Moderate' || status === 'Low' || status === 'Rest Advised') {
    const reasons = [];
    if (recov.hrvStat?.status === 'suppressed') reasons.push('HRV below baseline');
    if (recov.sleepDev?.pct < -10) reasons.push('sleep below average');
    if (la.currentRatio > 1.3) reasons.push('high training load');
    return reasons.length > 0 ? reasons.join(' · ') : 'Recovery signals below normal';
  }
  return 'Readiness signals are positive';
}

function _nsStatusCard(recov) {
  const ns = recov.nsStatus;
  if (!ns) {
    return recStat({ label: 'Nervous system', value: 'No HRV data', sub: 'Connect Health Connect', tone: 'neutral' });
  }
  const tone = ns.tone === 'progress' ? 'good' : ns.tone === 'caution' ? 'warn' : ns.tone === 'warning' ? 'bad' : 'neutral';
  const verdict = ns.tone === 'progress' ? 'Ready to perform' : ns.tone === 'caution' ? 'Moderate recovery' : ns.tone === 'warning' ? 'Needs rest' : 'Within range';
  return recStat({ label: 'Nervous system', value: ns.status, sub: verdict, tone });
}

function _recoveryMomentumCard(recov) {
  const momentum = recov.momentum;
  if (!momentum) {
    return recStat({ label: 'Momentum', value: '—', sub: 'Log 4+ days', tone: 'neutral' });
  }
  const arrow = momentum.direction === 'improving' ? '↑' : momentum.direction === 'declining' ? '↓' : '→';
  const pctLabel = momentum.pct >= 0 ? `+${momentum.pct}%` : `${momentum.pct}%`;
  return recStat({
    label: 'Recovery momentum',
    value: `${arrow} ${pctLabel}`,
    sub: momentum.direction === 'improving' ? 'Trending up' : momentum.direction === 'declining' ? 'Trending down' : 'Stable',
    tone: momentum.direction === 'improving' ? 'good' : momentum.direction === 'declining' ? 'bad' : 'warn',
  });
}

function _sleepBaselineCard(recov) {
  const sleep7d = recov.sleep7d;
  const base28d = recov.sleep28dBaseline;
  if (!sleep7d) {
    return recStat({ label: 'Sleep · 7-day avg', value: '—', sub: 'Log sleep data', tone: 'neutral' });
  }
  const pct = base28d ? Math.round(((sleep7d - base28d) / base28d) * 100) : null;
  const delta = pct !== null ? `${pct >= 0 ? '+' : ''}${pct}% vs 28-day avg` : 'vs 8 h target';
  return recStat({
    label: 'Sleep · 7-day avg',
    value: sleep7d.toFixed(1),
    unit: 'h',
    sub: delta,
    tone: sleep7d >= 7.5 ? 'good' : sleep7d >= 6.5 ? 'warn' : 'bad',
  });
}

function _sleepDebtCard(recov) {
  const debt = recov.sleepDebt;
  if (debt === null) {
    return recStat({ label: 'Sleep debt · 7d', value: '—', sub: 'Log sleep data', tone: 'neutral' });
  }
  const status = debt <= 1 ? 'Well rested' : debt <= 4 ? 'Mild deficit' : 'Significant deficit';
  return recStat({
    label: 'Sleep debt · 7d',
    value: String(debt),
    unit: 'h',
    sub: status,
    tone: debt <= 1 ? 'good' : debt <= 4 ? 'warn' : 'bad',
  });
}

/**
 * A current-vs-baseline block for HRV / resting HR. No inline colours: the tone
 * class carries the ink, the strip is a neutral surface.
 * @param {{ label: string, current: number, unit: string, baseline: number, pct: number, tone: string, verdict: string }} input
 */
function _baselineHTML({ label, current, unit, baseline, pct, tone, verdict }) {
  const pctStr = `${pct >= 0 ? '+' : ''}${pct}% vs baseline`;
  return `<div class="rec-baseline">
    <div class="rec-baseline__pair">
      <div>
        <span class="rec-baseline__k">${esc(label)}</span>
        <span class="rec-baseline__v rec-tone--${toneClass(tone)}">${esc(String(current))}<span class="rec-baseline__unit">${esc(unit)}</span></span>
      </div>
      <div class="rec-baseline__right">
        <span class="rec-baseline__k">28-day baseline</span>
        <span class="rec-baseline__base">${esc(String(baseline))}<span class="rec-baseline__unit">${esc(unit)}</span></span>
      </div>
    </div>
    <div class="rec-baseline__strip"><b>${esc(pctStr)}</b><span>${esc(verdict)}</span></div>
  </div>`;
}

function _readinessComponentsHTML(components) {
  if (!components || Object.keys(components).length === 0) return '';
  const labels = { hrv: 'HRV', sleep: 'Sleep', load: 'Load balance', wellness: 'Wellness', restingHr: 'Resting HR' };
  const items = Object.entries(components)
    .map(([key, value]) => {
      const pct = Math.max(0, Math.min(100, Number(value) || 0));
      return `<div class="rec-component">
        <span>${esc(labels[key] || key)}</span>
        <span class="rec-component__track"><span class="rec-component__bar" style="width:${pct}%"></span></span>
        <span class="rec-component__value">${Math.round(pct)}%</span>
      </div>`;
    })
    .join('');
  return `<div class="rec-components" role="group" aria-label="Readiness components">${items}</div>`;
}

function _renderLoadBalanceCard(el, la) {
  if (!el) return;
  const { currentATL: atl, currentCTL: ctl, currentTSB: tsb, currentRatio: acwr, loadStatus } = la;
  const trusted = la.baseline?.sufficient === true;
  const hasLoad = ctl > 0 && trusted;
  const loadTone = loadStatus.tone === 'warning' ? 'bad' : loadStatus.tone === 'caution' ? 'warn' : loadStatus.tone === 'progress' ? 'good' : 'neutral';
  const statusText = hasLoad ? loadStatus.status : (ctl > 0 ? 'Building your baseline' : 'No load baseline yet');

  el.innerHTML = `
    <h2 class="section-header">Load balance</h2>
    <article class="rec-card rec-rows">
      ${recRow('7-day load', hasLoad ? String(Math.round(atl)) : '—')}
      ${recRow('28-day baseline', hasLoad ? String(Math.round(ctl)) : '—')}
      ${recRow('Training stress balance', hasLoad ? `${tsb >= 0 ? '+' : ''}${Math.round(tsb)}` : '—', hasLoad ? (tsb >= 0 ? 'good' : 'bad') : '')}
      ${recRow('Recent load ratio', hasLoad ? acwr.toFixed(2) : '—', hasLoad ? loadTone : '')}
      ${recRow('Status', statusText, hasLoad ? loadTone : '')}
    </article>`;
}

function _syncLegacyIds(readiness, rpeFactor, avgRpe, la) {
  const setText = (id, val) => { const el = qs(id); if (el) el.textContent = val; };
  setText('recoveryScoreHero', readiness.score !== null ? `${readiness.score}%` : '--');
  setText('recoveryAvgRpe', rpeFactor !== null ? avgRpe.toFixed(1) : '--');
  setText('recoveryFatigueContrib', rpeFactor !== null ? `${rpeFactor}%` : 'Log RPE');
  setText('recoveryRecommendation', readiness.recommendation);

  const sleepEl = qs('recoverySleepContrib');
  if (sleepEl) {
    sleepEl.textContent = la.currentCTL > 0 && la.baseline?.sufficient === true
      ? `${Math.round((la.currentRatio - 1) * 100) >= 0 ? '+' : ''}${Math.round((la.currentRatio - 1) * 100)}% load factor`
      : (la.currentCTL > 0 ? 'Building your baseline' : 'Log session duration');
  }
}

function _ensureDiv(parent, id) {
  if (!document.getElementById(id)) {
    const div = document.createElement('div');
    div.id = id;
    parent.appendChild(div);
  }
}

function _renderWellnessForm(formParent, getState, getDays, data) {
  if (!formParent) return;

  let formEl = formParent.querySelector('.wellness-checkin-form');
  if (!formEl) {
    formEl = document.createElement('div');
    formEl.className = 'wellness-checkin-form';
    formParent.appendChild(formEl);
  }

  const today = todayKey();
  const existing = (getState().wellnessLog || []).find((entry) => entry.date === today) || null;
  let hasExisting = wellnessHasObservation(existing);
  let mode = hasExisting ? 'saved' : 'edit';
  let saving = false;
  let dirty = false;
  let lastEntry = hasExisting ? existing : null;

  // Imported ratings can be numeric strings; normalise them before comparing
  // with the 1–5 buttons so editing another field cannot silently drop them.
  const valuesFor = (entry) => ({
    sleep: wellnessValuePresent(entry, 'sleep') ? String(wellnessSleepValue(entry.sleep)) : '',
    mood: wellnessRatingValue(entry?.mood),
    soreness: wellnessRatingValue(entry?.soreness),
  });

  const summaryRows = (entry) => {
    const rows = [];
    if (wellnessValuePresent(entry, 'sleep')) {
      rows.push({ label: 'Sleep', value: `${wellnessSleepValue(entry.sleep)} h` });
    }
    if (wellnessValuePresent(entry, 'mood')) {
      rows.push({ label: 'Mood', value: `${wellnessRatingValue(entry.mood)} / 5` });
    }
    if (wellnessValuePresent(entry, 'soreness')) {
      rows.push({ label: 'Soreness', value: `${wellnessRatingValue(entry.soreness)} / 5` });
    }
    return rows;
  };

  const ratingBtns = (name, current) => Array.from({ length: 5 }, (_, index) => {
    const value = index + 1;
    const pressed = (current || 0) === value;
    return `<button type="button" class="rec-rating__btn" data-wellness="${name}" data-val="${value}" aria-pressed="${pressed}">${value}</button>`;
  }).join('');

  const statusText = () => {
    if (saving) return 'Saving check-in…';
    if (dirty) return 'Unsaved changes.';
    if (mode === 'edit') return hasExisting ? 'Editing today’s check-in.' : 'Not saved yet.';
    return 'Not saved yet.';
  };

  const savedHTML = (entry) => {
    const rows = summaryRows(entry);
    return `
      <h2 class="section-header">Daily wellness check-in</h2>
      <article class="rec-card rec-wellness rec-wellness--saved">
        <div class="rec-wellness__saved-head">
          <span class="rec-wellness__check" aria-hidden="true">✓</span>
          <div>
            <p class="rec-wellness__saved-title" role="status">Check-in saved for today</p>
            <p class="rec-wellness__saved-date">Today · ${escapeHtml(formatDayMonthShort(today))} · ${rows.length} observation${rows.length === 1 ? '' : 's'}</p>
          </div>
        </div>
        <dl class="rec-wellness__observations">
          ${rows.map((row) => `<div class="rec-wellness__observation"><dt>${escapeHtml(row.label)}</dt><dd>${escapeHtml(row.value)}</dd></div>`).join('')}
        </dl>
        <button type="button" class="rec-wellness__edit" id="wellnessEditBtn" aria-label="Edit today's wellness check-in">Edit check-in</button>
      </article>`;
  };

  const formHTML = (entry) => {
    const values = valuesFor(entry);
    const editing = hasExisting && mode === 'edit';
    return `
      <h2 class="section-header">Daily wellness check-in</h2>
      <article class="rec-card rec-wellness" aria-busy="${saving ? 'true' : 'false'}">
        <p class="rec-wellness__hint">Record only what you observed. Leave anything else blank; 0 hours of sleep is a real entry.</p>
        <label class="rec-field">
          <span class="rec-field__label">Sleep last night (hours)</span>
          <input id="wellnessSleepInput" class="rec-input" type="number" min="0" max="12" step="0.5"
            value="${escapeHtml(values.sleep)}" placeholder="e.g. 7.5" inputmode="decimal"
            aria-invalid="false" aria-describedby="wellnessFormStatus" />
        </label>
        <div class="rec-field">
          <span class="rec-field__label" id="wellnessMoodLabel">Mood (1 = low, 5 = great)</span>
          <div class="rec-rating" id="wellnessMoodBtns" role="group" aria-labelledby="wellnessMoodLabel">${ratingBtns('mood', values.mood)}</div>
        </div>
        <div class="rec-field">
          <span class="rec-field__label" id="wellnessSorenessLabel">Muscle soreness (1 = none, 5 = very sore)</span>
          <div class="rec-rating" id="wellnessSorenessBtns" role="group" aria-labelledby="wellnessSorenessLabel">${ratingBtns('soreness', values.soreness)}</div>
        </div>
        <div class="rec-wellness__actions">
          <button id="wellnessSaveBtn" class="btn-action-block btn-blue rec-save" type="button" ${saving ? 'disabled' : ''}>${saving ? 'Saving…' : (editing ? 'Save changes' : 'Save check-in')}</button>
          ${editing ? '<button type="button" class="rec-wellness__cancel" id="wellnessCancelBtn">Cancel</button>' : ''}
        </div>
        <p class="rec-wellness__status" id="wellnessFormStatus" role="status" aria-live="polite">${statusText()}</p>
      </article>`;
  };

  const setStatus = (text, tone = '') => {
    const el = qs('wellnessFormStatus');
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('rec-wellness__status--error', tone === 'error');
  };

  const setFormBusy = (busy) => {
    const card = formEl.querySelector('.rec-wellness');
    card?.setAttribute('aria-busy', busy ? 'true' : 'false');
    formEl.querySelectorAll('input, button').forEach((el) => {
      if (el instanceof HTMLInputElement || el instanceof HTMLButtonElement) el.disabled = busy;
    });
    const saveBtn = qs('wellnessSaveBtn');
    if (saveBtn) {
      saveBtn.disabled = busy;
      saveBtn.textContent = busy ? 'Saving…' : (hasExisting ? 'Save changes' : 'Save check-in');
    }
  };

  const markDirty = () => {
    dirty = true;
    setStatus('Unsaved changes.');
  };

  const wireSaved = () => {
    qs('wellnessEditBtn')?.addEventListener('click', () => {
      mode = 'edit';
      dirty = false;
      render();
      requestAnimationFrame(() => qs('wellnessSleepInput')?.focus());
    });
  };

  const wireForm = () => {
    const sleep = qs('wellnessSleepInput');
    sleep?.addEventListener('input', () => {
      sleep.setAttribute('aria-invalid', 'false');
      markDirty();
    });
    formEl.querySelectorAll('[data-wellness]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.wellness;
        formEl.querySelectorAll(`[data-wellness="${name}"]`).forEach((other) => {
          other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
        });
        markDirty();
      });
    });
    qs('wellnessCancelBtn')?.addEventListener('click', () => {
      mode = 'saved';
      dirty = false;
      render();
      requestAnimationFrame(() => qs('wellnessEditBtn')?.focus());
    });

    qs('wellnessSaveBtn')?.addEventListener('click', async () => {
      if (saving || mode === 'saved') return;
      const state = getState();
      const rawSleep = String(qs('wellnessSleepInput')?.value ?? '').trim();
      const selectedMood = formEl.querySelector('[data-wellness="mood"][aria-pressed="true"]')?.dataset.val;
      const selectedSoreness = formEl.querySelector('[data-wellness="soreness"][aria-pressed="true"]')?.dataset.val;
      const built = wellnessEntryFromInput({
        date: today,
        sleep: rawSleep === '' ? null : rawSleep,
        mood: selectedMood ?? null,
        soreness: selectedSoreness ?? null,
      });
      if (!built.ok) {
        const message = built.reason === 'sleep' ? 'Enter sleep between 0 and 12 hours.'
          : built.reason === 'empty' ? 'Record at least one observation before saving.'
            : 'That check-in value is not valid.';
        setStatus(message, 'error');
        if (built.reason === 'sleep' && sleep) sleep.setAttribute('aria-invalid', 'true');
        showToast(message, true);
        (sleep || qs('wellnessFormStatus'))?.focus();
        return;
      }

      saving = true;
      dirty = false;
      setFormBusy(true);
      setStatus('Saving check-in…');

      const prior = Array.isArray(state.wellnessLog) ? [...state.wellnessLog] : [];
      if (!state.wellnessLog) state.wellnessLog = [];
      const idx = state.wellnessLog.findIndex((entry) => entry.date === today);
      if (idx >= 0) state.wellnessLog[idx] = built.entry;
      else state.wellnessLog.push(built.entry);

      let saved = false;
      try { saved = await saveStateToLocalStorage(true); } catch (error) { console.warn('Wellness save failed:', error); }
      if (saved === false) {
        state.wellnessLog = prior;
        saving = false;
        setFormBusy(false);
        setStatus('Couldn’t save on this device. Your entries are still here — try again.', 'error');
        showToast('Check-in not saved on this device yet. Try again.', true);
        qs('wellnessSaveBtn')?.focus();
        return;
      }

      hasExisting = true;
      lastEntry = built.entry;
      const scrollY = window.scrollY;
      // Re-render the mounted Recovery surface so readiness and trends update;
      // then return to the same page position and the compact saved state.
      renderRecoveryLoad(data, getState, getDays);
      try { document.dispatchEvent(new CustomEvent('app:wellness-saved', { detail: { date: today, entry: built.entry } })); } catch (_) { /* no DOM */ }
      showToast('Check-in saved for today');
      requestAnimationFrame(() => {
        window.scrollTo(0, scrollY);
        qs('wellnessEditBtn')?.focus();
      });
    });
  };

  const render = () => {
    formEl.innerHTML = mode === 'saved' && lastEntry ? savedHTML(lastEntry) : formHTML(lastEntry);
    wireSaved();
    wireForm();
  };

  render();
}
