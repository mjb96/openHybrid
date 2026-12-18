// @ts-check
// =============================================================================
// PROGRESS OVERVIEW VIEW (views/view-progress-overview.js) — Progress 2.0
//
// Presentation only for the momentum hero, record book and training map built
// by `progress-overview.js`. Formats raw values at the unit boundary; never
// derives a metric. All actions use existing registered destinations.
// =============================================================================
import { esc } from './screen-kit.js';
import { muscleHeatmapHTML } from '../../home/body-heatmap.js';
import { displayWeightString, fromCanonicalWeight } from '../../metrics/weight-unit.js';
import { formatVolume } from '../utils.js';
import { formatDayMonthShort } from '../../dates.js';

let _gradientId = 0;
function nextGradientId() { return `pg2Story${++_gradientId}`; }

const METRIC_OPTIONS = Object.freeze([
  { id: 'volume', label: 'Volume' },
  { id: 'sets', label: 'Sets' },
  { id: 'sessions', label: 'Sessions' },
]);

const RANGE_EYEBROW = Object.freeze({
  '30d': 'Last 30 days',
  '3m': 'Last 3 months',
  '1y': 'Last 12 months',
  all: 'All time',
});

function metricValue(point, metric) {
  if (metric === 'sets') return Number(point?.workingSets) || 0;
  if (metric === 'sessions') return Number(point?.sessions) || 0;
  return Number(point?.volumeKg) || 0;
}

/** Compact Y-axis label (the full value is always in the text/table below). */
function axisText(value, metric, unit) {
  if (metric === 'volume') {
    if (value <= 0) return '0';
    if (Math.abs(value) >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (Math.abs(value) >= 1000) return `${Math.round(value / 1000)}k ${unit}`;
    return `${Math.round(value)} ${unit}`;
  }
  return String(Math.round(value));
}

/** Human point value for the accessible table and chart description. */
function fullValue(value, metric, unit) {
  if (metric === 'volume') return formatVolume(value, unit);
  if (metric === 'sets') return `${Math.round(value)} working ${Math.round(value) === 1 ? 'set' : 'sets'}`;
  return `${Math.round(value)} strength ${Math.round(value) === 1 ? 'session' : 'sessions'}`;
}

/** Smooth line path (delegates to the shared chart primitive's geometry). */
function linePath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
  let d = `M ${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const t = 0.34;
    const c1x = p0[0] + (p1[0] - p0[0]) * t;
    const c2x = p1[0] - (p1[0] - p0[0]) * t;
    d += ` C ${c1x.toFixed(1)},${p0[1].toFixed(1)} ${c2x.toFixed(1)},${p1[1].toFixed(1)} ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;
  }
  return d;
}

/**
 * @param {any} story
 * @param {{ metric?: string, unit?: string }} options
 */
function storyChart(story, options) {
  const metric = options.metric === 'sets' || options.metric === 'sessions' ? options.metric : 'volume';
  const unit = options.unit === 'lbs' ? 'lbs' : 'kg';
  const points = Array.isArray(story.series) ? story.series : [];
  const values = points.map((point) => metricValue(point, metric));
  const max = Math.max(0, ...values);
  if (!points.length || !story.hasStrengthSeries || !(max > 0)) {
    return `<div class="pg2-chart__empty" role="status">
      <strong>No strength sessions in this range yet</strong>
      <span>Finish a workout and your momentum line appears here.</span>
    </div>`;
  }

  const W = 360;
  const H = 152;
  const padL = 12;
  const padR = 12;
  const padT = 16;
  const padB = 30;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const n = points.length;
  const toX = (index) => padL + (n === 1 ? innerW / 2 : (index / (n - 1)) * innerW);
  const toY = (value) => padT + (1 - value / (max || 1)) * innerH;
  const coords = values.map((value, index) => [toX(index), toY(value)]);
  const line = linePath(coords);
  const area = coords.length
    ? `${line} L ${coords[coords.length - 1][0].toFixed(1)},${(padT + innerH).toFixed(1)} L ${coords[0][0].toFixed(1)},${(padT + innerH).toFixed(1)} Z`
    : '';
  const grad = nextGradientId();
  const grid = [0, 0.5, 1].map((fraction) => {
    const y = padT + (1 - fraction) * innerH;
    const value = max * fraction;
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" class="pg2-chart__grid"/>
      <text x="${W - padR}" y="${(y - 4).toFixed(1)}" text-anchor="end" class="pg2-chart__y">${esc(axisText(value, metric, unit))}</text>`;
  }).join('');
  // A label every ceil(n/4) buckets plus the last one; the first is always kept.
  const step = Math.max(1, Math.ceil(n / 4));
  const labelIndexes = new Set([0, n - 1]);
  for (let i = step; i < n - 1; i += step) labelIndexes.add(i);
  const labels = [...labelIndexes].sort((a, b) => a - b)
    .filter((index, position, list) => position === 0 || index - list[position - 1] >= Math.max(1, Math.floor(n / 6)))
    .map((index) => `<text x="${toX(index).toFixed(1)}" y="${H - 7}" text-anchor="${index === 0 ? 'start' : index === n - 1 ? 'end' : 'middle'}" class="pg2-chart__x">${esc(points[index].label)}</text>`)
    .join('');
  const dots = coords.map(([x, y], index) => {
    const isLast = index === n - 1;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isLast ? 5.5 : 3.4}" class="${isLast ? 'pg2-chart__dot is-latest' : 'pg2-chart__dot'}"/>`;
  }).join('');
  const described = points.map((point) => `${point.label}: ${fullValue(metricValue(point, metric), metric, unit)}`).join('; ');
  const metricLabel = metric === 'volume' ? 'Volume lifted' : metric === 'sets' ? 'Working sets' : 'Strength sessions';
  const latest = points[n - 1];
  const latestValue = metricValue(latest, metric);
  const tableRows = points.map((point) => `<tr><td>${esc(point.label)}</td><td>${esc(fullValue(metricValue(point, metric), metric, unit))}</td></tr>`).join('');

  return `<div class="pg2-chart">
    <div class="pg2-chart__meta">
      <span>${esc(metricLabel)}</span>
      <strong>${esc(latest.label)} · ${esc(fullValue(latestValue, metric, unit))}</strong>
    </div>
    <svg viewBox="0 0 ${W} ${H}" class="pg2-chart__svg" role="img" aria-label="${esc(`${metricLabel} by period. ${described}`)}" focusable="false">
      <title>${esc(`${metricLabel} by period`)}</title>
      <desc>${esc(described)}</desc>
      <defs>
        <linearGradient id="${grad}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" class="pg2-chart__stop-top"/>
          <stop offset="100%" class="pg2-chart__stop-bottom"/>
        </linearGradient>
      </defs>
      ${grid}
      <path d="${area}" fill="url(#${grad})" class="pg2-chart__area"/>
      <path d="${line}" class="pg2-chart__line"/>
      ${dots}
      ${labels}
    </svg>
    <details class="pg2-data">
      <summary>Show chart data</summary>
      <div class="pg2-data__wrap">
        <table class="pg2-data__table">
          <caption class="sr-only">${esc(`${metricLabel} by period`)}</caption>
          <thead><tr><th scope="col">Period</th><th scope="col">${esc(metricLabel)}</th></tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    </details>
  </div>`;
}

/** The headline number plus its unit/caption, split so the figure can be large. */
function heroFigure(metric, story, unit) {
  if (metric === 'sets') {
    return { value: String(Number(story.summary.workingSets) || 0), caption: 'working sets' };
  }
  if (metric === 'sessions') {
    return { value: String(Number(story.metrics.sessions) || 0), caption: 'strength sessions' };
  }
  const formatted = formatVolume(story.summary.volumeKg, unit);
  const match = /^([\d.,]+)\s*(.*)$/.exec(formatted) || [formatted, '0', unit];
  return { value: match[1], caption: `${match[2] || unit} lifted` };
}

/** @param {any} comparison */
function comparisonText(comparison) {
  if (!comparison) return '';
  if (comparison.isComparable && comparison.percentageChange != null) {
    const pct = comparison.percentageChange;
    const arrow = pct > 0 ? '↑' : pct < 0 ? '↓' : '→';
    return `${arrow} ${pct > 0 ? '+' : ''}${pct}% vs previous period`;
  }
  if (comparison.currentValue > 0 && comparison.previousValue === 0) return 'Nothing to compare in the previous period';
  if (comparison.currentValue === 0 && comparison.previousValue === 0) return 'No training in either period';
  return '';
}

/**
 * The complete Progress 2.0 overview: momentum hero (with the period summary
 * strip inside it), record book and training map. `summaryHtml` is the shared
 * period-summary markup owned by the hub so both layouts stay identical.
 *
 * @param {any} story
 * @param {{
 *   metric?: string,
 *   unit?: string,
 *   summaryHtml?: string,
 *   hidden?: string[],
 * }} [options]
 */
export function overviewHTML(story, options = {}) {
  if (!story?.hasData) return '';
  const unit = options.unit === 'lbs' ? 'lbs' : 'kg';
  const metric = METRIC_OPTIONS.some((entry) => entry.id === options.metric) ? options.metric : 'volume';
  const figure = heroFigure(metric, story, unit);
  const delta = comparisonText(story.comparisons?.[metric]);
  const deltaClass = story.comparisons?.[metric]?.percentageChange > 0 ? 'is-up'
    : story.comparisons?.[metric]?.percentageChange < 0 ? 'is-down' : 'is-flat';
  const eyebrow = `${RANGE_EYEBROW[story.range?.id] || 'Selected period'} · Momentum`;
  const metricChips = METRIC_OPTIONS.map((option) => `<button type="button"
    class="pg2-metric-chip${option.id === metric ? ' is-selected' : ''}"
    data-pg-story-metric="${option.id}" aria-pressed="${option.id === metric ? 'true' : 'false'}">${option.label}</button>`).join('');

  const hero = `<section class="pg2-overview" aria-label="Training momentum">
    <div class="pg2-hero">
      <div class="pg2-hero__glow" aria-hidden="true"></div>
      <div class="pg2-hero__head">
        <span class="pg2-eyebrow">${esc(eyebrow)}</span>
        <span class="pg2-hero__period">${esc(story.range?.spanLabel || 'Selected period')}</span>
      </div>
      <div class="pg2-hero__figure num"><strong>${esc(figure.value)}</strong><span>${esc(figure.caption)}</span></div>
      ${delta ? `<p class="pg2-delta ${deltaClass}">${esc(delta)}</p>` : ''}
      ${storyChart(story, { metric, unit })}
      <div class="pg2-metrics" role="group" aria-label="Overview metric">${metricChips}</div>
      ${options.summaryHtml || ''}
    </div>
  </section>`;

  const records = story.records?.cards?.length ? `<section class="pg2-records" aria-label="Record book">
    <div class="pg2-section-head">
      <div><span class="pg2-eyebrow">Achievements</span><h2>Record book</h2></div>
      <button type="button" class="pg2-link" data-action="open-records">All records <span aria-hidden="true">→</span></button>
    </div>
    <p class="pg2-section-sub">${story.records.isFallback
      ? 'Your best estimated 1RM by lift. Estimated from working sets, not a tested single.'
      : 'Recent estimated 1RM records in this period. Tap a card to open the lift.'}</p>
    <div class="pg2-records__grid">
      ${story.records.cards.map((card) => {
        const display = fromCanonicalWeight(card.e1rm, unit);
        const valueText = display != null
          ? `${displayWeightString(card.e1rm, unit)} ${unit}`
          : `${card.e1rm} ${unit}`;
        const previous = card.previousBest > 0 ? fromCanonicalWeight(card.previousBest, unit) : null;
        const previousText = previous != null ? `from ${displayWeightString(card.previousBest, unit)} ${unit}` : '';
        const dateText = card.date ? formatDayMonthShort(card.date) : '';
        const kind = card.kind === 'pr' ? 'Estimated 1RM PR' : 'Personal best · est. e1RM';
        const meta = card.kind === 'pr'
          ? [previousText, dateText].filter(Boolean).join(' · ')
          : [dateText, card.prCount > 0 ? `${card.prCount} est. PR${card.prCount === 1 ? '' : 's'}` : 'baseline'].filter(Boolean).join(' · ');
        return `<button type="button" class="pg2-record" data-action="open-analytics" data-context="exercise"
          data-entity="${esc(card.liftId)}" data-entity-name="${esc(card.lift)}"${card.date ? ` data-date="${esc(card.date)}"` : ''}
          aria-label="${esc(`${card.lift}: ${kind}, ${valueText} estimated 1RM${meta ? `, ${meta}` : ''}. Open exercise analytics.`)}">
          <span class="pg2-record__kind">${esc(kind)}</span>
          <span class="pg2-record__lift">${esc(card.lift)}</span>
          <strong class="pg2-record__value num">${esc(valueText)}</strong>
          <span class="pg2-record__meta">${esc(meta)}</span>
        </button>`;
      }).join('')}
    </div>
  </section>` : '';

  const map = story.trainingMap?.hasData ? (() => {
    const hidden = new Set(Array.isArray(options.hidden) ? options.hidden : []);
    const showBodyMap = !hidden.has('musclesBody') && story.trainingMap.bodyMap?.hasData;
    const mapHtml = showBodyMap
      ? `<div class="pg2-map__body">${muscleHeatmapHTML(story.trainingMap.bodyMap, {
        label: 'Muscles trained in this period',
        caption: 'Shade shows each region’s share of estimated weighted sets in this period.',
      })}</div>`
      : '';
    const maxSets = Math.max(1, ...story.trainingMap.muscles.map((muscle) => Number(muscle.sets) || 0));
    const rows = story.trainingMap.muscles.map((muscle) => `<li class="pg2-muscle">
      <span class="pg2-muscle__name">${esc(muscle.label)}</span>
      <span class="pg2-muscle__value num">${esc(String(Number(muscle.sets).toLocaleString(undefined, { maximumFractionDigits: 1 })))} <small>sets</small></span>
      <span class="pg2-muscle__track" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, ((Number(muscle.sets) || 0) / maxSets) * 100)).toFixed(1)}%"></i></span>
    </li>`).join('');
    return `<section class="pg2-map" aria-label="Training map">
      <div class="pg2-section-head">
        <div><span class="pg2-eyebrow">Muscle focus</span><h2>Training map</h2></div>
        <button type="button" class="pg2-link" data-action="open-analytics" data-context="muscle-load" data-band-origin="overview">Muscle load <span aria-hidden="true">→</span></button>
      </div>
      <div class="pg2-map__card${showBodyMap ? '' : ' pg2-map__card--text'}">
        ${mapHtml}
        <ol class="pg2-muscles">${rows}</ol>
      </div>
      <p class="pg2-map__note">Estimated weighted sets · a compound set credits its primary mover more than assisting muscles. Not a measure of muscle growth.</p>
    </section>`;
  })() : '';

  return `${hero}${records}${map}`;
}
