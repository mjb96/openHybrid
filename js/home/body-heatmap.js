// @ts-check
// =============================================================================
// BODY HEAT MAP — the visual half of the session muscle model
//
// Progress 2.0 replaces the old miniature silhouette with original, larger
// anatomical vector artwork authored in `js/analytics/anatomy.js`. Each muscle
// is an independently addressable vector region, mirrored cleanly across the
// centre seam. This module keeps the long-standing session-map wrapper, heat
// classes and accessible labels so Home, Pulse, the session recap, the Training
// map and the share canvas all render the same illustration and grading.
//
// The shade is RELATIVE: it is the muscle's share of the hardest-trained muscle
// in that session/week/period. A caption says so; the legend therefore reads
// Less → Most, never "heavy", which would imply absolute effort.
//
// No external image is loaded, so the map works offline and in the Android APK.
// =============================================================================
import { escapeHtml } from '../util.js';
import {
  ANATOMY_BASE, ANATOMY_BACK_REGIONS, ANATOMY_FRONT_REGIONS, anatomyFigureHTML, mirrorPathData,
} from '../analytics/anatomy.js';

const HEAT_BUCKETS = Object.freeze([
  { min: 0.82, className: 'bm-h4', level: 4 },
  { min: 0.58, className: 'bm-h3', level: 3 },
  { min: 0.34, className: 'bm-h2', level: 2 },
  { min: 0.01, className: 'bm-h1', level: 1 },
]);

/**
 * @param {number} intensity 0..1
 * @returns {string}
 */
export function bodyHeatClass(intensity) {
  const value = Number(intensity) || 0;
  for (const bucket of HEAT_BUCKETS) {
    if (value >= bucket.min) return bucket.className;
  }
  return 'bm-base';
}

/**
 * The same classification as a number, for canvas (the share image).
 * @param {number} intensity
 * @returns {0|1|2|3|4}
 */
export function bodyHeatLevel(intensity) {
  const value = Number(intensity) || 0;
  for (const bucket of HEAT_BUCKETS) {
    if (value >= bucket.min) return /** @type {0|1|2|3|4} */ (bucket.level);
  }
  return 0;
}

/** The static geometry, exported so the canvas renderer uses the same paths. */
export const BODY_MAP_VIEWS = Object.freeze({
  front: { viewBox: '0 0 200 420' },
  back: { viewBox: '0 0 200 420' },
});

/** @param {import('./session-muscles.js').SessionMuscles} muscles */
function intensitiesFrom(muscles) {
  /** @type {Record<string, number>} */
  const out = {};
  for (const muscle of muscles?.muscles || []) {
    if (muscle?.id) out[muscle.id] = Math.max(out[muscle.id] || 0, Number(muscle.intensity) || 0);
  }
  return out;
}

/** @param {import('./session-muscles.js').SessionMuscles} muscles */
function labelsFrom(muscles) {
  /** @type {Record<string, string>} */
  const out = {};
  for (const muscle of muscles?.muscles || []) {
    if (muscle?.id) out[muscle.id] = muscle.label || muscle.id;
  }
  return out;
}

/** Build canvas-ready path layers including mirrored halves. */
function canvasLayer(viewRegions, intensities) {
  /** @type {Array<{ d: string, level: number }>} */
  const base = Object.values(ANATOMY_BASE).map((d) => ({ d: String(d), level: 0 }));
  // Mirror the single arm; head, neck and torso are symmetric full paths.
  base.push({ d: mirrorPathData(ANATOMY_BASE.arm), level: 0 });
  const regions = [];
  for (const region of viewRegions) {
    const level = bodyHeatLevel(intensities[region.muscle] || 0);
    for (const path of region.paths) {
      regions.push({ d: path, level });
      regions.push({ d: mirrorPathData(path), level });
    }
  }
  return { base, regions };
}

/**
 * Canvas layers for the shared workout image: original anatomy paths and the
 * same heat levels as the SVG, without duplicating the classifier.
 * @param {import('./session-muscles.js').SessionMuscles|null|undefined} muscles
 * @returns {{ front: Array<{ d: string, level: number }>, back: Array<{ d: string, level: number }> }|null}
 */
export function bodyMapLayers(muscles) {
  if (!muscles?.hasData) return null;
  const intensities = intensitiesFrom(muscles);
  const front = canvasLayer(ANATOMY_FRONT_REGIONS, intensities);
  const back = canvasLayer(ANATOMY_BACK_REGIONS, intensities);
  return {
    // `base` is returned separately for callers that want the neutral body
    // silhouette drawn underneath; the main `front`/`back` arrays keep every
    // region so the old share-layer contract still works.
    front: [...front.base, ...front.regions],
    back: [...back.base, ...back.regions],
  };
}

/**
 * @param {import('./session-muscles.js').SessionMuscles|null|undefined} muscles
 * @param {{ label?: string, caption?: string }} [options]
 * @returns {string} empty when the session has no mapped working sets
 */
export function muscleHeatmapHTML(muscles, options = {}) {
  if (!muscles?.hasData) return '';
  const top = muscles.top.map((muscle) => muscle.label);
  const label = options.label || 'Muscles worked';
  const spoken = top.length ? `${label}: ${top.join(', ')}` : label;
  const intensities = intensitiesFrom(muscles);
  const labels = labelsFrom(muscles);
  const caption = options.caption
    ? `<p class="session-map__caption">${escapeHtml(options.caption)}</p>`
    : '';
  return `<div class="session-map" role="group" aria-label="${escapeHtml(spoken)}">
    <div class="session-map__views">
      <div class="session-map__view">
        <span class="session-map__label" aria-hidden="true">Front</span>
        ${anatomyFigureHTML({ view: 'front', intensities, labels, decorative: true })}
      </div>
      <div class="session-map__view">
        <span class="session-map__label" aria-hidden="true">Back</span>
        ${anatomyFigureHTML({ view: 'back', intensities, labels, decorative: true })}
      </div>
    </div>
    <div class="session-map__legend" aria-hidden="true">
      <span><i class="bm-swatch bm-h1"></i>Less</span>
      <span><i class="bm-swatch bm-h2"></i>Some</span>
      <span><i class="bm-swatch bm-h3"></i>More</span>
      <span><i class="bm-swatch bm-h4"></i>Most</span>
    </div>
    ${caption}
  </div>`;
}
