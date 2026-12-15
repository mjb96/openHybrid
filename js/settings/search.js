// @ts-check
// =============================================================================
// SETTINGS SEARCH (js/settings/search.js)
//
// One local search over the six-category directory: existing leaves (Profile
// included) and registered setting keys. Pure and testable; state only gates
// module-hidden entries through the same visibility rules the leaves use.
// =============================================================================
import { moduleEnabled } from '../modules.js';
import { settingVisible, settingsEntry, settingsPageById, settingsRegistryKeys } from './registry.js';
import {
  SETTINGS_CATEGORIES, SETTINGS_CATEGORY_BY_PAGE, SETTINGS_CONTROL_ICONS,
  SETTINGS_CONTROL_TONES, SETTINGS_PAGE_META, settingsCategoryById,
} from './categories.js';

function normalize(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** In-order character subsequence, e.g. `thm` → `theme`. */
export function isSubsequence(needle, haystack) {
  let index = 0;
  for (const char of haystack) {
    if (char === needle[index]) index += 1;
    if (index === needle.length) return true;
  }
  return needle.length === 0;
}

/**
 * Score one field against the query. Lower is better; null means no match.
 * Subsequence matching is scoped to one word/field so unrelated keywords
 * cannot combine into a spurious match (the old "backup" → Equipment hit).
 * @param {string} field
 * @param {string} needle
 */
export function fieldMatchScore(field, needle) {
  const hay = normalize(field);
  if (!hay || !needle) return null;
  if (hay === needle) return 0;
  if (hay.startsWith(needle)) return 1;
  const words = hay.split(/[^a-z0-9]+/).filter(Boolean);
  if (words.includes(needle)) return 2;
  if (hay.includes(needle)) {
    if (needle.length <= 2 && !words.some((word) => word.startsWith(needle))) return null;
    return 3;
  }
  if (!needle.includes(' ') && needle.length >= 3 && words.some((word) =>
    word.length >= needle.length && isSubsequence(needle, word))) return 7;
  return null;
}

/** @param {ReadonlyArray<string>} fields @param {string} needle */
function bestFieldScore(fields, needle) {
  let best = null;
  for (const field of fields) {
    const score = fieldMatchScore(field, needle);
    if (score != null && (best == null || score < best)) best = score;
  }
  return best;
}

/** @param {any} entry */
function entryLeafPage(entry) {
  const page = String(entry?.page || '');
  if (page === 'profile' || page.startsWith('profile.')) return 'profile';
  return settingsPageById(page) ? page : '';
}

/**
 * @typedef {{
 *   kind: 'page'|'setting',
 *   context: string,
 *   label: string,
 *   icon: string,
 *   tone: string,
 *   summary: string,
 *   ariaLabel: string,
 * }} SettingsSearchResult
 */

/**
 * Search leaves and registered visible settings.
 * @param {any} state
 * @param {string} query
 * @param {{ limit?: number }} [options]
 * @returns {SettingsSearchResult[]}
 */
export function searchSettings(state, query, { limit = 12 } = {}) {
  const needle = normalize(query);
  if (!needle) return [];
  /** @type {Array<SettingsSearchResult & { _score: number, _order: number }>} */
  const ranked = [];
  let order = 0;

  for (const category of SETTINGS_CATEGORIES) {
    for (const leafId of category.leaves) {
      const meta = SETTINGS_PAGE_META[leafId];
      if (!meta) continue;
      if (meta.module && !moduleEnabled(state, meta.module)) continue;
      const label = leafId === 'profile' ? 'Profile' : (settingsPageById(leafId)?.label || leafId);
      const score = bestFieldScore([label, ...meta.keywords], needle);
      if (score == null) continue;
      ranked.push({
        kind: 'page',
        context: leafId,
        label,
        icon: meta.icon,
        tone: meta.tone,
        summary: category.label,
        ariaLabel: `${label}. ${category.label}`,
        _score: score,
        _order: order++,
      });
    }
  }

  for (const key of settingsRegistryKeys()) {
    const entry = settingsEntry(key);
    if (!entry || entry.deprecated || entry.type === 'system') continue;
    if (!settingVisible(state, entry)) continue;
    const leafId = entryLeafPage(entry);
    if (!leafId) continue;
    const leafMeta = SETTINGS_PAGE_META[leafId];
    if (leafMeta?.module && !moduleEnabled(state, leafMeta.module)) continue;
    const score = bestFieldScore([entry.label, ...(entry.keywords || [])], needle);
    if (score == null) continue;
    const category = settingsCategoryById(SETTINGS_CATEGORY_BY_PAGE[leafId]);
    const pageLabel = leafId === 'profile' ? 'Profile' : (settingsPageById(leafId)?.label || '');
    ranked.push({
      kind: 'setting',
      context: entry.key,
      label: entry.label,
      icon: SETTINGS_CONTROL_ICONS[entry.key] || leafMeta?.icon || 'sliders',
      tone: SETTINGS_CONTROL_TONES[entry.key] || leafMeta?.tone || 'slate',
      summary: category ? `${category.label} · ${pageLabel}` : pageLabel,
      ariaLabel: `${entry.label}. ${category ? `${category.label} · ` : ''}${pageLabel}`,
      _score: score,
      _order: order++,
    });
  }

  ranked.sort((a, b) => a._score - b._score || a._order - b._order);
  return ranked.slice(0, limit).map(({ _score, _order, ...result }) => result);
}
