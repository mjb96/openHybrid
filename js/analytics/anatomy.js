// @ts-check
// =============================================================================
// ANATOMY — original, individually addressable anatomical vector artwork
// (Progress & Analytics 2.0 signature training map)
//
// The figures are ORIGINAL vector illustrations authored for OpenHybrid in a
// 200 × 420 coordinate space per view. Each anatomical region is a separate
// path (or set of paths) grouped under its canonical muscle key, so the map can
// shade direct/assisting volume, highlight a selected muscle, and expose every
// region as a keyboard/touch target. No competitor or third-party artwork is
// referenced or copied.
//
// `anatomyFigureHTML` returns an <svg> for one view. Styling lives in
// `css/progress.css` and reuses the existing heat tokens through the `bm-*`
// classes (`--heat-0` .. `--heat-4`) so light/dark palettes stay consistent
// with Home, Pulse and the share canvas.
// =============================================================================
import { esc } from './views/screen-kit.js';

/**
 * @typedef {Object} AnatomyRegion
 * @property {string} id
 * @property {string} muscle canonical muscle key
 * @property {string[]} paths left-side path data (mirrored across x=100)
 * @property {boolean} [mirror] default true
 */

/** Shared neutral silhouette parts (head, neck, torso+legs, arms). */
export const ANATOMY_BASE = Object.freeze({
  head: 'M100 10 C114 10 123 21 123 36 C123 52 113 63 100 63 C87 63 77 52 77 36 C77 21 86 10 100 10 Z',
  neck: 'M89 57 L111 57 L114 73 C108 79 104 81 100 81 C96 81 92 79 86 73 Z',
  torso: 'M100 66 C88 66 78 68 70 74 C62 82 64 98 68 110 C72 128 76 146 75 164 C74 184 72 200 70 214 C66 228 64 242 66 258 C68 274 74 292 76 308 L78 356 C78 374 78 392 78 404 C78 411 82 414 88 414 L94 414 C98 412 99 406 99 400 L100 346 L101 400 C101 406 102 412 106 414 L112 414 C118 414 122 411 122 404 C122 392 122 374 122 356 L124 308 C126 292 132 274 134 258 C136 242 134 228 130 214 C128 200 126 184 125 164 C124 146 128 128 132 110 C136 98 138 82 130 74 C122 68 112 66 100 66 Z',
  arm: 'M68 72 C56 76 49 88 47 104 C44 122 44 140 45 154 L38 186 C35 198 36 210 40 216 C43 221 49 220 52 214 L57 190 L65 152 C69 134 72 114 74 96 C76 84 75 76 68 72 Z',
});

/**
 * Front regions. Paths are left-side shapes mirrored across the centre seam.
 * @type {ReadonlyArray<AnatomyRegion>}
 */
export const ANATOMY_FRONT_REGIONS = Object.freeze([
  { id: 'side-delts', muscle: 'side_delts', paths: ['M66 76 C57 80 51 91 49 104 C48 112 51 118 57 121 C62 116 65 107 67 98 C68 90 68 82 66 76 Z'] },
  { id: 'front-delts', muscle: 'front_delts', paths: ['M77 71 C69 72 62 78 60 88 C58 96 61 103 67 105 C74 102 79 94 81 84 C82 78 81 73 77 71 Z'] },
  { id: 'upper-chest', muscle: 'upper_chest', paths: ['M81 82 C87 79 93 78 98 79 L98 100 C92 102 86 102 81 99 C78 94 78 87 81 82 Z'] },
  { id: 'chest', muscle: 'chest', paths: ['M80 102 C87 105 93 106 98 106 L98 128 C92 133 84 133 79 128 C75 120 75 110 80 102 Z'] },
  { id: 'lats', muscle: 'lats', paths: ['M73 116 C77 130 79 146 78 160 C77 170 74 176 71 180 C69 164 68 148 69 132 C69 124 71 118 73 116 Z'] },
  { id: 'forearms', muscle: 'forearms', paths: ['M47 153 C43 164 40 178 38 192 C37 200 39 207 43 212 C47 212 50 207 51 199 L58 168 C58 160 56 154 52 150 Z'] },
  { id: 'brachialis', muscle: 'brachialis', paths: ['M54 134 C52 141 52 149 55 157 L60 161 C62 153 63 145 62 137 C59 133 56 132 54 134 Z'] },
  { id: 'biceps', muscle: 'biceps', paths: ['M64 112 C57 117 53 126 52 137 C52 147 54 155 59 160 C65 155 70 146 71 135 C72 124 70 115 64 112 Z'] },
  {
    id: 'core',
    muscle: 'core',
    paths: [
      'M84 129 C80 134 77 141 76 149 C79 152 82 152 85 148 C86 142 86 135 84 129 Z',
      'M78 153 C75 164 75 178 78 190 C82 194 85 192 86 188 C84 176 83 164 84 153 Z',
      'M88 132 C91 131 94 131 97 132 L97 152 C94 154 91 154 88 153 C87 146 87 139 88 132 Z',
      'M88 157 C91 156 94 156 97 157 L97 174 C94 176 91 176 88 175 C87 168 87 162 88 157 Z',
      'M89 179 C92 178 94 178 97 179 L96 197 C94 202 91 202 89 199 C87 193 87 186 89 179 Z',
      'M81 194 C81 202 84 208 89 212 C92 208 91 202 89 197 C86 194 83 193 81 194 Z',
    ],
  },
  { id: 'adductors', muscle: 'adductors', paths: ['M96 240 L99 240 L99 330 C97 324 95 314 94 302 C92 282 93 258 96 240 Z'] },
  {
    id: 'quads',
    muscle: 'quads',
    paths: [
      'M82 246 C74 258 70 278 71 302 C72 322 77 336 84 342 C88 334 86 316 86 294 C86 272 86 258 82 246 Z',
      'M92 244 C87 252 85 270 85 294 C85 316 88 332 94 340 C98 334 100 322 100 300 L100 246 Z',
      'M95 302 C92 312 90 324 92 336 C96 342 99 340 99 330 L99 302 Z',
    ],
  },
  { id: 'calves', muscle: 'calves', paths: ['M88 350 C84 362 81 378 80 394 C80 402 84 407 88 405 C92 399 94 384 95 368 C96 358 94 352 90 348 Z'] },
]);

/**
 * Rear regions, same coordinate space.
 * @type {ReadonlyArray<AnatomyRegion>}
 */
export const ANATOMY_BACK_REGIONS = Object.freeze([
  { id: 'rear-delts', muscle: 'rear_delts', paths: ['M76 72 C68 74 62 83 60 94 C59 102 62 108 68 110 C74 107 79 98 81 88 C82 82 81 76 76 72 Z'] },
  { id: 'triceps', muscle: 'triceps', paths: [
    'M57 105 C52 114 49 126 50 138 C51 148 55 155 60 159 C62 151 63 141 64 131 C64 121 62 112 57 105 Z',
    'M66 106 C60 110 56 120 55 132 C55 144 58 153 63 158 C67 152 69 142 70 130 C71 120 70 112 66 106 Z',
  ] },
  { id: 'forearms-back', muscle: 'forearms', paths: ['M48 153 C44 164 41 178 39 192 C38 200 40 207 44 212 C48 212 51 207 52 199 L59 168 C59 160 57 154 53 150 Z'] },
  { id: 'lats', muscle: 'lats', paths: ['M89 108 C79 114 71 126 69 142 C68 156 71 170 79 180 C85 174 88 160 90 144 C91 132 91 118 89 108 Z'] },
  { id: 'upper-back', muscle: 'upper_back', paths: ['M80 86 C86 84 92 88 97 92 L97 120 C92 126 86 128 80 124 C75 114 75 98 80 86 Z'] },
  { id: 'traps', muscle: 'traps', paths: [
    'M96 66 C90 66 85 70 82 76 C84 86 88 94 94 100 L99 102 L99 72 Z',
    'M92 96 C90 108 91 120 95 132 L99 136 L99 100 Z',
  ] },
  { id: 'erectors', muscle: 'erectors', paths: [
    'M94 152 C92 166 92 184 93 202 C94 214 96 222 99 226 L99 152 Z',
    'M86 168 C84 180 84 194 88 206 C90 212 93 214 96 212 C94 200 93 186 94 172 Z',
  ] },
  { id: 'core-flank', muscle: 'core', paths: ['M74 190 C70 198 69 208 72 217 L78 215 C77 205 77 196 79 190 Z'] },
  { id: 'glutes', muscle: 'glutes', paths: ['M98 219 C86 217 74 224 70 238 C68 252 74 266 86 272 C92 270 96 264 98 256 Z'] },
  { id: 'hamstrings', muscle: 'hamstrings', paths: [
    'M94 278 C89 288 87 304 88 320 C89 334 93 344 97 348 L99 348 L99 278 Z',
    'M84 278 C77 288 74 302 74 318 C75 332 80 343 88 349 C90 338 88 322 88 306 C88 294 89 284 84 278 Z',
  ] },
  { id: 'calves', muscle: 'calves', paths: [
    'M94 350 C89 358 86 370 87 384 C88 396 92 404 96 406 L99 404 L99 350 Z',
    'M84 350 C79 360 77 374 78 388 C80 398 84 404 88 406 C90 396 88 382 89 370 C89 360 88 354 84 350 Z',
    'M85 388 C85 397 89 404 94 408 C96 402 94 394 90 388 Z',
  ] },
]);

/** All canonical muscle keys addressable on the new figures. */
export const ANATOMY_MUSCLE_KEYS = Object.freeze([...new Set([
  ...ANATOMY_FRONT_REGIONS.map((region) => region.muscle),
  ...ANATOMY_BACK_REGIONS.map((region) => region.muscle),
])]);

const HEAT_BUCKETS = Object.freeze([
  { min: 0.82, className: 'bm-h4', level: 4 },
  { min: 0.58, className: 'bm-h3', level: 3 },
  { min: 0.34, className: 'bm-h2', level: 2 },
  { min: 0.01, className: 'bm-h1', level: 1 },
]);

/** @param {number} intensity 0..1 */
export function anatomyHeatClass(intensity) {
  const value = Number(intensity) || 0;
  for (const bucket of HEAT_BUCKETS) {
    if (value >= bucket.min) return bucket.className;
  }
  return 'bm-base';
}

function mirrorPath(path, className = '') {
  // Reflect a left-side path across x = 100 with an affine transform. SVG path
  // data stays original and readable; the mirror is purely geometric.
  const cls = className ? ` class="${className}"` : '';
  return `<path${cls} d="${path}" transform="translate(200 0) scale(-1 1)"></path>`;
}

/**
 * Reflect absolute M/L/C/Q/S/T path data across x = 100 into a real path string
 * for canvas `Path2D` (which does not read SVG `transform` attributes). The
 * authored anatomy paths use only uppercase absolute commands.
 * @param {string} d
 */
export function mirrorPathData(d) {
  const tokens = String(d || '').match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
  const out = [];
  let index = 0;
  const number = () => Number(tokens[index++]);
  while (index < tokens.length) {
    const command = tokens[index++];
    if (!/^[A-Z]$/.test(command)) break;
    if (command === 'Z') { out.push('Z'); continue; }
    out.push(command);
    const arity = { M: 2, L: 2, C: 6, Q: 4, S: 4, T: 2 }[command] || 0;
    if (!arity) break;
    for (let i = 0; i < arity; i += 2) {
      const x = number();
      const y = number();
      out.push(String(Math.round((200 - x) * 1000) / 1000), String(Math.round(y * 1000) / 1000));
    }
  }
  return out.join(' ');
}

/**
 * One anatomical figure.
 *
 * @param {{
 *   view?: 'front'|'back',
 *   intensities?: Record<string, number>,
 *   selected?: string|null,
 *   interactive?: boolean,
 *   labels?: Record<string, string>,
 *   valueText?: Record<string, string>,
 *   showAllRegions?: boolean,
 *   ariaLabel?: string,
 *   figureClass?: string,
 *   decorative?: boolean,
 * }} [options]
 */
export function anatomyFigureHTML(options = {}) {
  const view = options.view === 'back' ? 'back' : 'front';
  const regions = view === 'back' ? ANATOMY_BACK_REGIONS : ANATOMY_FRONT_REGIONS;
  const intensities = options.intensities || {};
  const labels = options.labels || {};
  const valueText = options.valueText || {};
  const selected = options.selected || null;
  const interactive = options.interactive === true;
  const baseMarkup = `<g class="an-base" aria-hidden="true">
      <path class="an-body__base bm-base" d="${ANATOMY_BASE.head}"></path>
      <path class="an-body__base bm-base" d="${ANATOMY_BASE.neck}"></path>
      <path class="an-body__base bm-base" d="${ANATOMY_BASE.torso}"></path>
      <path class="an-body__base bm-base" d="${ANATOMY_BASE.arm}"></path>
      ${mirrorPath(ANATOMY_BASE.arm, 'an-body__base bm-base')}
    </g>`;

  const regionMarkup = regions.map((region) => {
    const key = region.muscle;
    const heat = anatomyHeatClass(intensities[key] || 0);
    const isSelected = selected === key;
    const label = labels[key] || key.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
    const value = valueText[key] || '';
    const classes = `an-region ${heat}${isSelected ? ' is-selected' : ''}`;
    const paths = region.paths.map((path) => `<path class="${classes}" d="${path}"></path>${mirrorPath(path, classes)}`).join('');
    if (!interactive) {
      return `<g class="an-muscle" data-muscle="${esc(key)}" data-region="${esc(region.id)}">
        <title>${esc(value ? `${label}: ${value}` : label)}</title>
        ${paths}
      </g>`;
    }
    // Pointer-addressable region: the large 44px native muscle selector in the
    // map toolbar is the keyboard/screen-reader equivalent, so the SVG regions
    // stay non-focusable visual targets rather than tiny sub-44px buttons.
    return `<g class="an-muscle an-muscle--action${isSelected ? ' is-selected' : ''}" data-pg-anatomy-muscle="${esc(key)}"
      data-region="${esc(region.id)}">
      <title>${esc(value ? `${label}: ${value}` : label)}</title>
      ${paths}
    </g>`;
  }).join('');

  const label = options.ariaLabel || `${view === 'back' ? 'Rear' : 'Front'} anatomical training map`;
  const a11yLabel = interactive ? `${label}. Use the muscle selector to choose a region.` : label;
  const a11y = options.decorative
    ? 'aria-hidden="true"'
    : `role="img" aria-label="${esc(a11yLabel)}"`;
  return `<svg viewBox="0 0 200 420" class="anatomy-svg anatomy-svg--${view}${options.figureClass ? ` ${esc(options.figureClass)}` : ''}"
    ${a11y} focusable="false">
    ${baseMarkup}
    <g class="an-regions">${regionMarkup}</g>
  </svg>`;
}
