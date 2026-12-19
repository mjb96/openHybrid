// ==========================================
// RECOVERY CHARTS — analytics/charts/recovery-charts.js
// ==========================================
import { uid, bezierPath, linearGradientV, gridLines, xAxisLabels, areaFill, dotSeries, refLine, shadedBand } from './chart-primitives.js';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00Z');
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}

// Generic time-series trend chart for recovery metrics.
// series: [{ date, value, ma7? }]
// optimalBand: { min, max, color? } — shaded "good zone" band
// baselineValue / baselineLabel — secondary dashed reference line (personal avg)
function renderTrendChart({ container, series, label, color, valueLabel, yMin, yMax, goodIsHigh = true, refValue = null, refLabel = '', baselineValue = null, baselineLabel = '', optimalBand = null }) {
  if (!container) return;
  if (!series || series.length < 2) {
    container.innerHTML = `<p style="color:color-mix(in srgb, var(--text) 50%, transparent);font-size:0.85rem;padding:8px 0;">Log ${label.toLowerCase()} data to see trends.</p>`;
    return;
  }

  const W = 400, H = 155, PL = 44, PR = 15, PT = 18, PB = 28;
  const chartW = W - PL - PR, chartH = H - PB - PT;
  const n = series.length;

  const values = series.map(e => e.value).filter(v => v > 0);
  const minV   = yMin !== undefined ? yMin : Math.min(...values) * 0.95;
  const maxV   = yMax !== undefined ? yMax : Math.max(...values) * 1.05;
  const range  = Math.max(maxV - minV, 1);

  const toX = i => PL + (i / (n - 1)) * chartW;
  const toY = v => PT + chartH - ((Math.min(Math.max(v, minV), maxV) - minV) / range) * chartH;

  const gId = uid();
  const defs = `<defs>${linearGradientV(gId, color, 0.25, color, 0)}</defs>`;

  const pts    = series.map((e, i) => e.value > 0 ? [toX(i), toY(e.value)] : null).filter(Boolean);
  const smooth = pts.length >= 2 ? bezierPath(pts) : '';
  const area   = smooth ? areaFill(smooth, pts, PT + chartH, gId) : '';
  const line   = smooth ? `<path d="${smooth}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>` : '';
  const dots   = dotSeries(pts, color, 3.5);

  // Optimal zone shading (drawn before data lines)
  let optBandSvg = '';
  if (optimalBand && optimalBand.max > minV && optimalBand.min < maxV) {
    const bandColor = optimalBand.color || 'var(--success)';
    const y1 = toY(Math.min(optimalBand.max, maxV));
    const y2 = toY(Math.max(optimalBand.min, minV));
    optBandSvg = shadedBand(y1, y2, PL, W, PR, bandColor, 0.08);
  }

  // 7-day MA line
  let maLine = '';
  const maSeries = series.filter(e => e.ma7 !== undefined);
  if (maSeries.length >= 2) {
    const maPts  = maSeries.map((e, i) => e.ma7 > 0 ? [toX(i), toY(e.ma7)] : null).filter(Boolean);
    const maSmooth = maPts.length >= 2 ? bezierPath(maPts) : '';
    maLine = maSmooth
      ? `<path d="${maSmooth}" fill="none" stroke="color-mix(in srgb, var(--text) 65%, transparent)" stroke-width="2" stroke-dasharray="5,3" stroke-linecap="round"/>`
      : '';
  }

  // Reference line (target — solid)
  const refSvg = (refValue !== null && refValue >= minV && refValue <= maxV * 1.1)
    ? refLine(toY(refValue), PL, W, PR, refLabel || refValue.toString(), 'color-mix(in srgb, var(--text) 40%, transparent)', true)
    : '';

  // Baseline line (personal average — lighter dashed)
  let baselineSvg = '';
  if (baselineValue !== null && baselineValue > minV && baselineValue < maxV * 1.1) {
    baselineSvg = refLine(toY(baselineValue), PL, W, PR, baselineLabel || `avg ${Math.round(baselineValue * 10) / 10}`, color, true);
  }

  // X labels (dates)
  const labels  = series.map(e => formatDate(e.date));
  const step    = n > 10 ? Math.ceil(n / 6) : 1;
  let xLbl = '';
  labels.forEach((lbl, i) => {
    if (i % step !== 0) return;
    xLbl += `<text x="${toX(i).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="10" fill="color-mix(in srgb, var(--text) 55%, transparent)">${lbl}</text>`;
  });

  const ticks = [0.25, 0.5, 0.75, 1].map(p => minV + p * range);
  const grid  = gridLines(ticks, toY, PL, W, PR, v => Math.round(v));

  const legend = `<text x="${PL}" y="11" font-size="9" fill="${color}">${valueLabel || label}</text>
    ${maSeries.length >= 2 ? `<text x="${PL + 120}" y="11" font-size="9" fill="color-mix(in srgb, var(--text) 55%, transparent)">- - 7d avg</text>` : ''}`;

  container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;">${defs}${grid}${optBandSvg}${refSvg}${baselineSvg}${area}${line}${maLine}${dots}${xLbl}${legend}</svg>`;
}

// Sleep trend (hours per night). These are self-reported check-in readings;
// device sleep from Health Connect is a separate evidence source. zero, one and
// two-or-more readings are distinct states: one reading is not a trend.
export function renderSleepTrendChart(container, sleepData, baseline = null) {
  if (!container) return;
  const series = Array.isArray(sleepData) ? sleepData : [];
  if (series.length === 0) {
    container.innerHTML = `<p class="rec-chart-state">No self-reported sleep yet.</p>
      <p class="rec-chart-state__detail">Add sleep to a wellness check-in to start a trend. Device sleep from Health Connect is kept separate.</p>`;
    return;
  }
  if (series.length === 1) {
    const only = series[0];
    const value = Number(only?.value);
    container.innerHTML = `<p class="rec-chart-state"><strong>${Number.isFinite(value) ? value.toFixed(1) : '—'} h</strong> from one self-reported check-in.</p>
      <p class="rec-chart-state__detail">One reading is a data point, not a trend. Your next check-in adds the next point. Device sleep from Health Connect is kept separate.</p>`;
    return;
  }
  renderTrendChart({
    container,
    series:        series,
    label:         'Sleep',
    color:         'var(--domain-strength)',
    valueLabel:    'Sleep (hours)',
    yMin:          0,
    yMax:          12,
    refValue:      8,
    refLabel:      '8h target',
    goodIsHigh:    true,
    baselineValue: baseline,
    baselineLabel: baseline ? `28d avg ${baseline.toFixed(1)}h` : '',
    optimalBand:   { min: 7, max: 9, color: 'var(--domain-strength)' },
  });
  container.insertAdjacentHTML('beforeend', '<p class="rec-chart-note">Self-reported check-ins. Device sleep from Health Connect is kept separate.</p>');
}

// HRV trend (RMSSD ms). baseline = 30d average.
export function renderHRVTrendChart(container, hrvData, baseline = null) {
  renderTrendChart({
    container,
    series:        hrvData,
    label:         'HRV (RMSSD)',
    color:         'var(--success)',
    valueLabel:    'HRV — RMSSD (ms)',
    goodIsHigh:    true,
    baselineValue: baseline,
    baselineLabel: baseline ? `30d avg ${Math.round(baseline)}ms` : '',
  });
}

// Resting HR trend. baseline = 28d average.
export function renderRestingHRTrendChart(container, rhrData, baseline = null) {
  renderTrendChart({
    container,
    series:        rhrData,
    label:         'Resting HR',
    color:         'var(--danger)',
    valueLabel:    'Resting HR (bpm)',
    goodIsHigh:    false,
    baselineValue: baseline,
    baselineLabel: baseline ? `28d avg ${Math.round(baseline)} bpm` : '',
  });
}

// Daily recovery score trend (0–100).
export function renderRecoveryScoreTrendChart(container, recovScores) {
  if (!container) return;
  const series = recovScores.map(e => ({ date: e.date, value: e.value }));
  renderTrendChart({
    container,
    series,
    label:       'Recovery Score',
    color:       'var(--data-1)',
    valueLabel:  'Daily Recovery Score (0–100)',
    yMin:        0,
    yMax:        100,
    refValue:    70,
    refLabel:    '70 Threshold',
    goodIsHigh:  true,
    optimalBand: { min: 70, max: 100, color: 'var(--success)' },
  });
}

// Mood trend (1–5 scale).
export function renderMoodTrendChart(container, moodData) {
  renderTrendChart({
    container,
    series: moodData,
    label: 'Mood',
    color: 'var(--warning)',
    valueLabel: 'Mood (1–5)',
    yMin: 0,
    yMax: 5,
    goodIsHigh: true,
  });
}

// Soreness trend (1–5 scale; lower is better).
export function renderSorenessTrendChart(container, sorenessData) {
  renderTrendChart({
    container,
    series: sorenessData,
    label: 'Soreness',
    color: 'var(--data-3)',
    valueLabel: 'Soreness (1–5) — lower is better',
    yMin: 0,
    yMax: 5,
    goodIsHigh: false,
  });
}

// Readiness ring — large visual readiness display.
export function renderReadinessRingLarge(container, score, status, color) {
  if (!container) return;
  if (score === null) {
    container.removeAttribute('role');
    container.removeAttribute('aria-label');
    const message = status === 'Building your baseline'
      ? 'Building your baseline'
      : 'Log wellness + workouts for readiness score';
    container.innerHTML = `<div class="flex-col flex-center p-4"><div class="text-muted text-sm">${message}</div></div>`;
    return;
  }

  const pct   = score;
  const r     = 54, cx = 70, cy = 70;
  const circ  = 2 * Math.PI * r;
  const dash  = (pct / 100) * circ;
  const gap   = circ - dash;

  container.setAttribute('role', 'img');
  container.setAttribute('aria-label', `Readiness ${score} out of 100 · ${status}`);
  container.innerHTML = `
    <div class="flex-col flex-center">
      <svg viewBox="0 0 140 140" style="width:140px;height:140px;" aria-hidden="true">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="color-mix(in srgb, var(--text) 8%, transparent)" stroke-width="12"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="12"
          stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}"
          stroke-dashoffset="${(circ * 0.25).toFixed(2)}"
          stroke-linecap="round"
          transform="rotate(-90 ${cx} ${cy})"/>
        <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="28" font-weight="800" fill="${color}">${score}</text>
        <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="11" font-weight="600" fill="color-mix(in srgb, var(--text) 68%, transparent)">${status}</text>
      </svg>
    </div>`;
}
