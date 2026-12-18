// @ts-check
// =============================================================================
// CHART GEOMETRY (js/analytics/charts/chart-geometry.js)
//
// Pure SVG geometry for the shared interactive chart. Formatting and data
// ownership stay with the caller; this module only turns a numeric series into
// coordinates, paths and y-axis ticks. Zero-baseline charts (volume, sets,
// sessions, distance) keep rest/missing periods visible at zero; zoomed charts
// (e.g. e1RM) pad around the observed range instead of exaggerating flat data.
// =============================================================================

/**
 * @param {number} value
 * @returns {number}
 */
export function niceCeil(value) {
  const number = Number(value);
  if (!(number > 0) || !Number.isFinite(number)) return 1;
  const exponent = Math.floor(Math.log10(number));
  const magnitude = 10 ** exponent;
  const fraction = number / magnitude;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
  return nice * magnitude;
}

function smoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  let d = `M ${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const tension = 0.3;
    const dx = p1.x - p0.x;
    const c1x = p0.x + dx * tension;
    const c2x = p1.x - dx * tension;
    d += ` C ${c1x.toFixed(1)},${p0.y.toFixed(1)} ${c2x.toFixed(1)},${p1.y.toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
  }
  return d;
}

/**
 * @typedef {Object} ChartGeometry
 * @property {boolean} hasData
 * @property {number} width
 * @property {number} height
 * @property {{ top:number, right:number, bottom:number, left:number }} padding
 * @property {number} plotLeft
 * @property {number} plotRight
 * @property {number} plotTop
 * @property {number} plotBottom
 * @property {number} innerWidth
 * @property {number} innerHeight
 * @property {number} minValue
 * @property {number} maxValue
 * @property {Array<{ x:number, y:number, value:number, index:number }>} points
 * @property {Array<{ x:number, y:number, value:number, index:number }>} previousPoints
 * @property {string} linePath
 * @property {string} areaPath
 * @property {string} previousPath
 * @property {Array<{ value:number, y:number, fraction:number }>} yTicks
 */

/**
 * @param {{
 *   values: number[],
 *   previousValues?: number[],
 *   width?: number,
 *   height?: number,
 *   padding?: { top?: number, right?: number, bottom?: number, left?: number },
 *   zeroBaseline?: boolean,
 *   yTickCount?: number,
 * }} input
 * @returns {ChartGeometry}
 */
export function computeChartGeometry(input) {
  const values = (Array.isArray(input.values) ? input.values : []).map((value) => {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 0;
  });
  const previousValues = (Array.isArray(input.previousValues) ? input.previousValues : [])
    .map((value) => {
      const number = Number(value);
      return Number.isFinite(number) && number > 0 ? number : 0;
    });
  const width = Number(input.width) || 360;
  const height = Number(input.height) || 210;
  const padding = {
    top: Number(input.padding?.top) || 26,
    right: Number(input.padding?.right) || 12,
    bottom: Number(input.padding?.bottom) || 30,
    left: Number(input.padding?.left) || 42,
  };
  const plotLeft = padding.left;
  const plotRight = width - padding.right;
  const plotTop = padding.top;
  const plotBottom = height - padding.bottom;
  const innerWidth = Math.max(1, plotRight - plotLeft);
  const innerHeight = Math.max(1, plotBottom - plotTop);
  const allValues = [...values, ...previousValues];
  const maxObserved = Math.max(0, ...allValues);
  const positive = values.filter((value) => value > 0);
  const minObserved = positive.length ? Math.min(...positive) : 0;
  const zeroBaseline = input.zeroBaseline !== false;
  const tickCount = Math.max(2, Math.min(5, Number(input.yTickCount) || 3));

  let minValue = 0;
  let maxValue = 1;
  if (zeroBaseline) {
    minValue = 0;
    maxValue = niceCeil(maxObserved || 1);
  } else if (maxObserved > 0) {
    const spread = maxObserved - minObserved;
    const pad = spread > 0 ? spread * 0.22 : Math.max(1, maxObserved * 0.06);
    minValue = Math.max(0, minObserved - pad);
    maxValue = maxObserved + pad;
    if (maxValue <= minValue) maxValue = minValue + 1;
  }

  const toX = (index) => {
    if (values.length <= 1) return plotLeft + innerWidth / 2;
    return plotLeft + (index / (values.length - 1)) * innerWidth;
  };
  const toY = (value) => plotTop + (1 - (value - minValue) / (maxValue - minValue || 1)) * innerHeight;

  const points = values.map((value, index) => ({
    x: toX(index),
    y: toY(value),
    value,
    index,
  }));
  const previousPoints = previousValues.length
    ? previousValues.map((value, index) => ({
      x: plotLeft + (previousValues.length <= 1 ? innerWidth / 2 : (index / (previousValues.length - 1)) * innerWidth),
      y: toY(value),
      value,
      index,
    }))
    : [];

  const linePath = smoothPath(points);
  const areaPath = points.length && values.some((value) => value > 0)
    ? `${linePath} L ${points[points.length - 1].x.toFixed(1)},${plotBottom.toFixed(1)} L ${points[0].x.toFixed(1)},${plotBottom.toFixed(1)} Z`
    : '';
  const previousPath = previousPoints.length && previousValues.some((value) => value > 0)
    ? smoothPath(previousPoints)
    : '';

  const yTicks = Array.from({ length: tickCount }, (_, index) => {
    const fraction = index / (tickCount - 1);
    const value = minValue + (maxValue - minValue) * fraction;
    return { value, y: toY(value), fraction };
  }).reverse();

  return {
    hasData: maxObserved > 0 && values.some((value) => value > 0),
    width,
    height,
    padding,
    plotLeft,
    plotRight,
    plotTop,
    plotBottom,
    innerWidth,
    innerHeight,
    minValue,
    maxValue,
    points,
    previousPoints,
    linePath,
    areaPath,
    previousPath,
    yTicks,
  };
}

/**
 * Pick up to `maxLabels` x-axis indices including both ends, spread evenly and
 * never closer than `minGap` slots.
 * @param {number} count
 * @param {number} maxLabels
 * @param {number} [minGap]
 */
export function xLabelIndexes(count, maxLabels = 4, minGap = 1) {
  if (!(count > 0)) return [];
  if (count <= maxLabels) return Array.from({ length: count }, (_, index) => index);
  const gap = Math.max(minGap, Math.ceil(count / maxLabels));
  const out = [];
  for (let index = 0; index < count; index += gap) out.push(index);
  if (out[out.length - 1] !== count - 1) {
    if (count - 1 - out[out.length - 1] < gap / 2 && out.length > 1) out.pop();
    out.push(count - 1);
  }
  return out;
}
