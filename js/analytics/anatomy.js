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
  head: 'M100 11 C112 11 121 19 122 32 C123 42 120 50 115 56 C111 61 106 64 100 64 C94 64 89 61 85 56 C80 50 77 42 78 32 C79 19 88 11 100 11 Z',
  neck: 'M89 56 C93 60 96 62 100 62 C104 62 107 60 111 56 L114 73 C111 78 106 82 100 82 C94 82 89 78 86 73 Z',
  torso: 'M 100 68 C 108 68 118 69 126 73 C 132 76 136 83 136 92 C 136 102 132 113 128 124 C 125 138 123 154 122 168 C 121 181 123 194 128 208 C 132 222 133 238 132 252 C 130 274 127 296 125 314 C 124 323 126 333 129 343 C 131 355 129 373 126 389 C 124 399 123 405 121 411 C 119 416 112 417 108 413 C 105 410 106 405 108 401 C 107 390 106 376 107 361 C 108 350 108 338 107 328 C 106 316 104 302 103 286 C 101 266 100 248 100 232 M 100 232 C 100 248 99 266 97 286 C 96 302 94 316 93 328 C 92 338 92 350 93 361 C 94 376 93 390 92 401 C 94 405 95 410 92 413 C 88 417 81 416 79 411 C 77 405 76 399 74 389 C 71 373 69 355 71 343 C 74 333 76 323 75 314 C 73 296 70 274 68 252 C 67 238 68 222 72 208 C 77 194 79 181 78 168 C 77 154 75 138 72 124 C 68 113 64 102 64 92 C 64 83 68 76 74 73 C 82 69 92 68 100 68 Z',
  arm: 'M79 73 C71 72 63 78 59 89 C56 99 55 112 53 126 C51 141 49 156 47 170 C45 186 43 202 42 218 C41 232 42 246 45 256 C48 264 54 266 58 260 C61 254 60 244 59 234 C58 222 59 210 61 198 C63 184 65 170 67 156 C69 142 71 128 73 114 C75 102 78 92 80 84 C82 78 81 73 79 73 Z',
});

/**
 * Front regions. Paths are left-side shapes mirrored across the centre seam.
 * @type {ReadonlyArray<AnatomyRegion>}
 */
export const ANATOMY_FRONT_REGIONS = Object.freeze([
  { id: 'side-delts', muscle: 'side_delts', paths: ['M78 76 C70 77 64 84 61 95 C59 102 61 109 66 113 C71 110 75 101 78 92 C80 85 80 79 78 76 Z'] },
  { id: 'front-delts', muscle: 'front_delts', paths: ['M86 78 C79 79 73 84 70 93 C68 99 70 105 75 107 C81 104 85 96 87 88 C88 83 87 79 86 78 Z'] },
  { id: 'upper-chest', muscle: 'upper_chest', paths: ['M80 86 C86 83 92 82 98 83 L98 103 C92 104 85 103 81 100 C78 96 78 90 80 86 Z'] },
  { id: 'chest', muscle: 'chest', paths: ['M80 105 C86 107 92 108 98 109 L98 132 C92 137 84 136 79 130 C75 122 76 112 80 105 Z'] },
  { id: 'lats', muscle: 'lats', paths: ['M74 118 C78 131 80 146 79 159 C79 170 77 179 74 186 C72 174 71 156 72 138 C72 130 73 123 74 118 Z'] },
  { id: 'forearms', muscle: 'forearms', paths: ['M52 174 C49 184 47 197 45 210 C44 222 45 232 48 241 C51 246 54 245 56 240 C58 232 58 221 58 210 C59 198 60 186 61 176 C58 172 55 172 52 174 Z'] },
  { id: 'brachialis', muscle: 'brachialis', paths: ['M58 148 C55 154 53 161 55 168 L60 175 C63 168 64 160 63 153 C62 149 60 147 58 148 Z'] },
  { id: 'biceps', muscle: 'biceps', paths: ['M64 117 C59 123 56 133 55 144 C54 153 56 160 60 165 C65 161 68 152 69 142 C70 132 68 122 64 117 Z'] },
  {
    id: 'core',
    muscle: 'core',
    paths: [
      'M87 134 C90 132 93 132 97 133 L97 151 C93 153 90 153 87 151 C86 145 86 139 87 134 Z',
      'M87 155 C90 154 93 154 97 155 L97 172 C93 173 90 173 87 172 C86 166 86 160 87 155 Z',
      'M88 176 C91 175 93 175 97 176 L96 194 C93 198 91 198 88 196 C87 189 87 182 88 176 Z',
      'M89 200 C91 199 93 199 95 200 L94 212 C92 216 90 216 89 212 C88 208 88 204 89 200 Z',
      'M80 142 C83 146 85 151 85 157 C85 164 83 171 80 177 C78 167 77 155 80 142 Z',
      'M79 181 C82 186 83 193 82 200 C81 206 79 210 77 211 C76 201 77 190 79 181 Z',
    ],
  },
  { id: 'adductors', muscle: 'adductors', paths: ['M93 225 L99 225 L99 301 C97 295 94 283 93 269 C90 253 90 238 93 225 Z'] },
  {
    id: 'quads',
    muscle: 'quads',
    paths: [
      'M81 236 C75 249 72 270 73 292 C74 314 78 330 85 340 C88 332 87 316 87 298 C87 274 87 254 84 238 C83 236 82 236 81 236 Z',
      'M89 234 C92 232 96 233 99 236 L99 322 C96 327 92 325 89 319 C87 304 88 256 89 234 Z',
      'M88 290 C86 300 87 316 91 332 C94 338 97 336 98 328 C98 318 96 306 93 294 C92 290 90 288 88 290 Z',
    ],
  },
  { id: 'calves', muscle: 'calves', paths: ['M88 345 C84 357 81 372 80 388 C80 398 84 404 89 404 C93 398 94 385 94 369 C94 359 92 351 89 345 Z'] },
]);

/**
 * Rear regions, same coordinate space.
 * @type {ReadonlyArray<AnatomyRegion>}
 */
export const ANATOMY_BACK_REGIONS = Object.freeze([
  { id: 'rear-delts', muscle: 'rear_delts', paths: ['M78 76 C70 78 64 86 62 97 C61 104 64 110 69 112 C74 108 77 100 78 90 C79 84 79 79 78 76 Z'] },
  { id: 'triceps', muscle: 'triceps', paths: [
    'M60 109 C55 118 52 130 53 142 C54 151 57 157 61 162 C62 153 63 143 63 133 C63 122 62 115 60 109 Z',
    'M65 113 C61 121 59 131 60 142 C60 152 63 160 67 165 C69 157 70 147 69 137 C68 127 67 119 65 113 Z',
  ] },
  { id: 'forearms-back', muscle: 'forearms', paths: ['M52 174 C49 184 47 197 45 210 C44 222 45 232 48 241 C51 246 54 245 56 240 C58 232 58 221 58 210 C59 198 60 186 61 176 C58 172 55 172 52 174 Z'] },
  { id: 'lats', muscle: 'lats', paths: ['M88 112 C80 119 74 132 73 147 C72 161 75 174 82 185 C87 176 90 163 92 149 C93 135 92 122 88 112 Z'] },
  { id: 'upper-back', muscle: 'upper_back', paths: ['M85 87 C90 85 95 86 98 89 L98 124 C94 130 88 131 82 127 C79 116 80 100 85 87 Z'] },
  { id: 'traps', muscle: 'traps', paths: [
    'M97 67 C91 68 86 72 83 79 C87 88 92 96 98 102 L99 102 L99 71 Z',
    'M88 96 C88 109 91 121 96 132 L99 136 L99 103 C94 101 91 99 88 96 Z',
  ] },
  { id: 'erectors', muscle: 'erectors', paths: [
    'M94 136 C92 154 92 174 93 194 C94 208 96 220 98 228 L99 228 L99 136 Z',
    'M86 164 C84 178 85 194 89 206 C91 214 94 217 96 215 C94 202 93 188 94 174 Z',
  ] },
  { id: 'core-flank', muscle: 'core', paths: ['M77 188 C73 197 72 207 75 216 L81 214 C80 205 80 197 82 190 Z'] },
  { id: 'glutes', muscle: 'glutes', paths: ['M98 215 C89 213 79 217 74 225 C69 234 68 247 72 258 C76 268 83 275 91 277 C96 274 98 266 98 257 Z'] },
  { id: 'hamstrings', muscle: 'hamstrings', paths: [
    'M91 278 C87 288 85 304 86 320 C87 334 90 344 94 349 L96 349 L96 278 Z',
    'M84 278 C77 289 74 303 75 319 C76 333 81 344 89 351 C91 339 88 323 88 307 C88 294 90 285 86 278 Z',
  ] },
  { id: 'calves', muscle: 'calves', paths: [
    'M89 348 C86 358 84 372 85 386 C86 398 89 405 93 407 L95 405 L95 348 Z',
    'M82 349 C77 361 75 375 76 389 C78 399 82 406 87 408 C89 398 87 384 88 372 C88 361 87 353 84 349 Z',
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
