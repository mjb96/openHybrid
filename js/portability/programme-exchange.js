// @ts-check
// =============================================================================
// PROGRAMME EXCHANGE (js/portability/programme-exchange.js)
//
// Offline, deterministic response-shaping companions for the external AI/coach
// training context: a copyable programme-request prompt, a machine-readable
// JSON Schema for the returned `openhybrid-plan` document, and a minimal valid
// example. Nothing here calls a network, API, model or telemetry; the athlete
// copies the brief and pastes returned JSON into the existing preview flow.
// =============================================================================
import { PLAN_FILE_FORMAT, PLAN_FILE_VERSION } from '../programs/program-json.js';
import { PROGRESSION_STYLES } from '../programs/progression-style.js';
import { buildTrainingContextMarkdown } from './training-context.js';

export const PROGRAMME_REQUEST_INSTRUCTIONS = [
  'You are helping design a training block for an athlete using openHybrid.',
  `Return exactly one JSON object matching the openhybrid-plan v${PLAN_FILE_VERSION} schema:`,
  `  { "format": "${PLAN_FILE_FORMAT}", "version": ${PLAN_FILE_VERSION}, "plan": { ... } }`,
  '',
  'Rules:',
  '- Fill plan.name, plan.totalWeeks (1–104), plan.days (keys mon, tue, wed, thu, fri, sat, sun), plan.prescriptions, and optional plan.equipment, plan.goals, plan.tagline, plan.description, plan.progressionStyle, plan.dossier.',
  '- Use canonical exercise names from the openHybrid catalogue when possible. Each day.lifts entry is a string name; its matching prescriptions.<day>.<name> must define sets (1–20), reps (text, e.g. "5" or "8-10"), optional restSec (0–900), weight (positive kg), optional targetRirMin/targetRirMax (0–4), plus optional v2 set-shape/load fields (mode, sec, dist, loadMode, bw, band, assistKg, basis, groupId, loadModel). plan.notes is an optional string.',
  '- Weights are kilograms. Do not include executable code, HTML, URLs, or markdown fences around the JSON.',
  '- Keep the athlete equipment constraints; respect the stated goal, training level, and injuries/limitations only if they appear in the context.',
  '- Do not claim medical diagnosis or guaranteed outcomes; suggest a conservative starting plan when context is sparse.',
  '- The returned JSON is only a plan file. It is previewed and saved to My Plans first and is never activated automatically.',
  '- Never invent personal records, body measurements, or training history that is absent from the context.',
].join('\n');

const exerciseTargetSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['sets', 'reps'],
  properties: {
    sets: { type: 'integer', minimum: 1, maximum: 20 },
    reps: { type: 'string', minLength: 1, maxLength: 24 },
    restSec: { type: 'integer', minimum: 0, maximum: 900 },
    weight: { type: 'number', exclusiveMinimum: 0, maximum: 500 },
    targetRirMin: { type: 'number', minimum: 0, maximum: 4 },
    targetRirMax: { type: 'number', minimum: 0, maximum: 4 },
    mode: { type: 'string', enum: ['reps', 'time', 'distance'] },
    sec: { type: 'number', minimum: 1, maximum: 86400 },
    dist: { type: 'number', minimum: 1, maximum: 100000 },
    loadMode: { type: 'string', enum: ['weighted', 'bodyweight', 'assisted', 'banded'] },
    bw: { type: 'boolean' },
    band: { type: 'string', enum: ['L', 'M', 'H'] },
    assistKg: { type: 'number', minimum: 0, maximum: 10000 },
    basis: { type: 'string', enum: ['each', 'total', 'per-side'] },
    groupId: { type: 'string', pattern: '^[A-Za-z0-9_-]{1,40}$' },
    loadModel: { type: 'object' },
  },
};

const daySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    title: { type: 'string' },
    badge: { type: 'string' },
    color: { type: 'string' },
    desc: { type: 'string' },
    runs: { type: 'string' },
    lifts: { type: 'array', items: { type: 'string', minLength: 1 } },
  },
};

const progressionIds = PROGRESSION_STYLES.map((style) => style.id);

/** JSON Schema (draft 2020-12) for a returned `openhybrid-plan` file. */
export const PLAN_RESPONSE_JSON_SCHEMA = Object.freeze({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://openhybrid.app/schemas/openhybrid-plan.schema.json',
  title: 'openHybrid plan file',
  type: 'object',
  additionalProperties: false,
  required: ['format', 'version', 'plan'],
  properties: {
    format: { const: PLAN_FILE_FORMAT },
    version: { const: PLAN_FILE_VERSION },
    exportedAt: { type: 'string' },
    plan: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'totalWeeks', 'days'],
      properties: {
        name: { type: 'string', minLength: 1, maxLength: 120 },
        totalWeeks: { type: 'integer', minimum: 1, maximum: 104 },
        tagline: { type: 'string' },
        description: { type: 'string' },
        category: { type: 'string' },
        difficulty: { type: 'string' },
        equipment: { type: 'array', items: { type: 'string' } },
        goals: { type: 'array', items: { type: 'string' } },
        days: {
          type: 'object',
          additionalProperties: false,
          properties: Object.fromEntries(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => [day, daySchema])),
        },
        prescriptions: {
          type: 'object',
          additionalProperties: false,
          properties: Object.fromEntries(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => [day, {
            type: 'object',
            additionalProperties: exerciseTargetSchema,
          }])),
        },
        weeklyVolModifiers: {
          type: 'object',
          additionalProperties: false,
          patternProperties: {
            '^[1-9][0-9]*$': {
              type: 'object',
              additionalProperties: false,
              properties: {
                sets: { type: 'integer', minimum: 1, maximum: 20 },
                reps: { type: 'integer', minimum: 1, maximum: 100 },
                intensityLabel: { type: 'string' },
                deload: { type: 'boolean' },
              },
            },
          },
        },
        progressionStyle: { type: 'string', enum: progressionIds },
        progressionModel: { type: 'string' },
        notes: { type: 'string', maxLength: 4000 },
        dossier: {
          type: 'object',
          additionalProperties: false,
          properties: {
            creator: { type: 'string' },
            focus: { type: 'string' },
            philosophy: { type: 'string' },
          },
        },
      },
    },
  },
});

/** Minimal valid `openhybrid-plan` v2 example that imports without adjustments. */
export function buildPlanResponseExample() {
  return {
    format: PLAN_FILE_FORMAT,
    version: PLAN_FILE_VERSION,
    plan: {
      name: 'Example 4-Week Strength Block',
      totalWeeks: 4,
      tagline: 'Two full-body days per week',
      description: 'A conservative example returned by an external coach or AI.',
      category: 'custom',
      difficulty: 'intermediate',
      equipment: ['barbell', 'rack'],
      goals: ['strength'],
      days: {
        mon: { title: 'Full Body A', badge: 'Training', color: 'var(--text-muted)', desc: '', runs: 'Rest', lifts: ['Back Squat', 'Bench Press'] },
        tue: { title: 'Rest', badge: 'Rest', color: 'var(--text-muted)', desc: '', runs: 'Rest', lifts: [] },
        wed: { title: 'Rest', badge: 'Rest', color: 'var(--text-muted)', desc: '', runs: 'Rest', lifts: [] },
        thu: { title: 'Full Body B', badge: 'Training', color: 'var(--text-muted)', desc: '', runs: 'Rest', lifts: ['Conventional Deadlift', 'Overhead Press'] },
        fri: { title: 'Rest', badge: 'Rest', color: 'var(--text-muted)', desc: '', runs: 'Rest', lifts: [] },
        sat: { title: 'Rest', badge: 'Rest', color: 'var(--text-muted)', desc: '', runs: 'Rest', lifts: [] },
        sun: { title: 'Rest', badge: 'Rest', color: 'var(--text-muted)', desc: '', runs: 'Rest', lifts: [] },
      },
      prescriptions: {
        mon: {
          'Back Squat': { sets: 4, reps: '5', weight: 100, restSec: 150, targetRirMin: 1, targetRirMax: 2 },
          'Bench Press': { sets: 4, reps: '5', weight: 75, restSec: 120, targetRirMin: 1, targetRirMax: 2 },
        },
        thu: {
          'Conventional Deadlift': { sets: 3, reps: '5', weight: 120, restSec: 180, targetRirMin: 2, targetRirMax: 2 },
          'Overhead Press': { sets: 4, reps: '6', weight: 50, restSec: 120, targetRirMin: 1, targetRirMax: 2 },
        },
      },
      progressionStyle: progressionIds[0],
      dossier: { creator: 'External coach', focus: 'Strength', philosophy: 'Start conservative and progress steadily.' },
    },
  };
}

/**
 * Copyable prompt that includes the selected context brief and the response
 * contract. `context` may be a built context object, a prebuilt brief string,
 * or omitted for the instructions alone.
 * @param {any} [context]
 * @param {{ format?: 'markdown'|'json' }} [options]
 */
export function buildProgrammeRequestPrompt(context = null, options = {}) {
  const parts = [PROGRAMME_REQUEST_INSTRUCTIONS];
  parts.push('');
  parts.push(`Return JSON matching this schema (format "${PLAN_FILE_FORMAT}", version ${PLAN_FILE_VERSION}). Example:`);
  parts.push(JSON.stringify(buildPlanResponseExample(), null, 2));
  if (context) {
    parts.push('');
    parts.push('--- ATHLETE TRAINING CONTEXT ---');
    if (typeof context === 'string') {
      parts.push(context);
    } else if (options.format === 'json') {
      parts.push(JSON.stringify(context, null, 2));
    } else {
      parts.push(buildTrainingContextMarkdown(context));
    }
  }
  return parts.join('\n');
}

/** Filename for the downloadable schema/example documents. */
export function planExchangeFilename(todayISO, suffix = 'schema') {
  return `openhybrid-plan-${suffix}-${todayISO || 'example'}.json`;
}
