// @ts-check
// Shared constants for the OpenHybrid Garmin Connect IQ integration.
// Kept dependency-free so both the web app and Node checks can import them.

/** Must match the `id` in garmin/connectiq/manifest.xml and Android's IQApp id. */
export const GARMIN_APP_ID = '0a1b2c3d4e5f60718293a4b5c6d7e8f9';

/** Watch app protocol version. v1 was the local prototype; v2 adds stable IDs,
 * cache/config/timer/start and full set metadata. */
export const GARMIN_PROTOCOL_VERSION = 2;

/** Supported watch app semantic versions for protocol v2 capability negotiation. */
export const GARMIN_WATCH_MIN_VERSION = '1.0.0';

/** Conservative limits below the FR255's per-value 32 KB Application.Storage cap
 * and the Connect IQ phone message ceiling. A normal 25-set workout is ~2.5 KB. */
export const GARMIN_MAX_CACHE_PLANS = 6;
/** Conservative JSON-character cap for one cache snapshot. Keeps the watch's
 * single persisted state value (committed cache + staged cache + active log)
 * comfortably under the target device's 32 KB Application.Storage value cap. */
export const GARMIN_CACHE_MAX_JSON_CHARS = 10000;
export const GARMIN_MAX_PLAN_EXERCISES = 10;
export const GARMIN_MAX_SETS_PER_EXERCISE = 20;
export const GARMIN_MAX_WORKOUT_SETS = 100;
/** Completed-result limits. Watch-side logging enforces these same ceilings, so
 * every completion the watch permits is valid for phone import. */
export const GARMIN_MAX_RESULT_EXERCISES = 12;
export const GARMIN_MAX_RESULT_SETS = 120;
/** Bounded completed-workout chunking (watch -> phone). */
export const GARMIN_MAX_DONE_CHUNKS = 12;
export const GARMIN_MAX_DONE_CHUNK_EXERCISES = 2;
export const GARMIN_MAX_DONE_CHUNK_SETS = 12;
export const GARMIN_MAX_DONE_TRANSFERS = 2;
export const GARMIN_MAX_CACHED_EXERCISES = 24;
export const GARMIN_MAX_WIRE_BYTES = 6000;
export const GARMIN_PLAN_CHUNK_BYTES = 3000;
export const GARMIN_MAX_OUTBOX = 40;
export const GARMIN_MAX_RECEIPTS = 60;
export const GARMIN_MAX_CONFLICTS = 5;
export const GARMIN_SEND_ATTEMPTS = 6;
export const GARMIN_ACK_RETRY_SECONDS = 15;

export const GARMIN_SET_TYPES = Object.freeze(['', 'W', 'D', 'F']);
export const GARMIN_LOAD_MODES = Object.freeze(['weighted', 'bodyweight', 'assisted', 'banded']);
export const GARMIN_LOAD_BASES = Object.freeze(['each', 'total', 'per-side']);
export const GARMIN_SET_MODES = Object.freeze(['reps', 'time', 'distance']);
export const GARMIN_BANDS = Object.freeze(['L', 'M', 'H']);
