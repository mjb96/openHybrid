// @ts-check
// =============================================================================
// WELLNESS OBSERVATIONS (js/metrics/wellness.js)
//
// A wellness check-in records only what the athlete actually observed. Missing
// is not zero: an unanswered sleep field is absent, while an explicit 0 h sleep
// is stored as `sleep: 0`. Mood and soreness are ratings 1–5; 0 is not a valid
// observation there.
//
// Historical records written before this owner stored 0 for unanswered fields.
// They are left byte-for-byte as stored. New writers omit missing fields and
// mark a supplied sleep value with `sleepObserved: true`, including an explicit
// 0 h night. Readers treat a positive legacy sleep as observed but a legacy
// `sleep: 0` without the marker as missing, so old blank check-ins are not
// retrospectively turned into zero-hour nights. Mood/soreness 0 are outside
// their 1–5 scale and remain missing.
//
// PURE. No DOM, no state mutation.
// =============================================================================
import { localDayKey } from '../dates.js';

/** The form's supported sleep range. */
export const WELLNESS_SLEEP_MAX = 12;
/** Imported/older readings may exceed the form range; readers still validate. */
export const WELLNESS_SLEEP_READ_MAX = 24;

export const WELLNESS_FIELDS = Object.freeze(
  /** @type {ReadonlyArray<'sleep'|'mood'|'soreness'>} */ (['sleep', 'mood', 'soreness']),
);

const hasOwn = (entry, field) => !!entry && typeof entry === 'object' && Object.hasOwn(entry, field);

/**
 * True when the field is a real observation, not a missing value.
 * @param {any} entry
 * @param {'sleep'|'mood'|'soreness'} field
 */
export function wellnessValuePresent(entry, field) {
  if (!hasOwn(entry, field)) return false;
  if (field === 'sleep') {
    const hours = Number(entry.sleep);
    if (!Number.isFinite(hours) || hours < 0 || hours > WELLNESS_SLEEP_READ_MAX) return false;
    // New writers mark every supplied sleep value, including 0. A positive
    // legacy value is still a real observation; a legacy unmarked 0 is the old
    // "unanswered" encoding and must stay missing.
    return entry.sleepObserved === true || hours > 0;
  }
  if (field === 'mood' || field === 'soreness') {
    const value = Number(entry[field]);
    return Number.isInteger(value) && value >= 1 && value <= 5;
  }
  return false;
}

/** At least one real observation, including an explicit zero-hour sleep. */
export function wellnessHasObservation(entry) {
  return WELLNESS_FIELDS.some((field) => wellnessValuePresent(entry, field));
}

/**
 * Build a check-in from explicit form values. Omit every missing field; an
 * explicit zero sleep stays `sleep: 0`. The date is a local calendar key.
 *
 * @param {{ date?: string, sleep?: number|string|null, mood?: number|string|null, soreness?: number|string|null }} [input]
 * @returns {{ ok: true, entry: { date: string, sleep?: number, sleepObserved?: true, mood?: number, soreness?: number } } |
 *   { ok: false, reason: 'date'|'sleep'|'mood'|'soreness'|'empty' }}
 */
export function wellnessEntryFromInput(input = {}) {
  const date = String(input.date || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || localDayKey(date) !== date) return { ok: false, reason: 'date' };

  /** @type {{ date: string, sleep?: number, sleepObserved?: true, mood?: number, soreness?: number }} */
  const entry = { date };

  if (input.sleep !== null && input.sleep !== undefined && String(input.sleep).trim() !== '') {
    const hours = Number(input.sleep);
    if (!Number.isFinite(hours) || hours < 0 || hours > WELLNESS_SLEEP_MAX) {
      return { ok: false, reason: 'sleep' };
    }
    entry.sleep = hours;
    entry.sleepObserved = true;
  }

  for (const field of /** @type {const} */ (['mood', 'soreness'])) {
    const raw = input[field];
    if (raw === null || raw === undefined || String(raw).trim() === '') continue;
    const value = Number(raw);
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      return { ok: false, reason: field };
    }
    entry[field] = value;
  }

  return wellnessHasObservation(entry) ? { ok: true, entry } : { ok: false, reason: 'empty' };
}
