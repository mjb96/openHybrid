// @ts-check
// =============================================================================
// EXERCISE LOAD MODEL (js/exercises/load-model.js)
//
// Explicit, reviewable metadata for how a set's numbers become work. The
// runtime reads this metadata plus the athlete's saved per-exercise prefs; it
// never derives loading semantics from exercise names or muscle groups.
//
// Metadata-only catalogue entries without a reviewed override use a clearly
// marked conservative fallback (generated-default): one implement moved per
// rep (never double-counted), bilateral, standard reps, no body-mass
// assumption. Athletes can override any field in exercise settings.
// =============================================================================
import { resolveExercise } from './catalog.js';

import { getExercisePrefs } from '../workout/exercise-prefs.js';
import { calculateSet, hasSetCalculation, hasPerformedIndependentSide } from '../workout/set-calculator.js';
import { SET_CALC_VERSION, validLoadModelFields, WORK_LOAD_MODES } from '../workout/set-conventions.js';

const BASE = Object.freeze({
  loadClass: 'external-load',
  laterality: 'bilateral',
  sideStructure: 'paired',
  implementsMovedPerRep: 1,
  weightEntryDefault: 'combined',
  repEntryDefault: 'standard',
  sideUnit: null,
  defaultShape: 'reps',
  optionalAddedResistance: false,
  supportsAssistance: false,
  bodyMassAssistance: false,
  e1rmPolicy: 'external',
  modelSource: 'generated-default',
  requiresConfirmation: false,
});

function freezeModel(model) {
  const unilateral = model.laterality !== 'bilateral';
  return Object.freeze({
    ...model,
    sideStructure: unilateral ? model.sideStructure : 'paired',
    sideUnit: unilateral ? model.sideUnit : null,
    repEntryDefault: unilateral ? (model.repEntryDefault === 'total' ? 'total' : 'per-side') : 'standard',
    weightEntryDefault: model.implementsMovedPerRep > 1 ? model.weightEntryDefault : 'combined',
  });
}

/** @param {any} [overrides] */
function coreModel(overrides = {}) {
  return freezeModel({ ...BASE, modelSource: 'core-reviewed', ...overrides });
}

const UNILATERAL_PAIRED = (sideUnit, extra = {}) => ({
  laterality: 'unilateral',
  sideStructure: 'paired',
  repEntryDefault: 'per-side',
  sideUnit,
  e1rmPolicy: 'per-side-external',
  ...extra,
});
const SINGLE_IMPLEMENT = { implementsMovedPerRep: 1, weightEntryDefault: 'combined' };
const PAIR_EACH = { implementsMovedPerRep: 2, weightEntryDefault: 'per-implement' };
const BODYWEIGHT_BASE = {
  loadClass: 'bodyweight-only',
  implementsMovedPerRep: 0,
  weightEntryDefault: 'combined',
  repEntryDefault: 'standard',
  sideUnit: null,
  defaultShape: 'reps',
  optionalAddedResistance: true,
  supportsAssistance: false,
  bodyMassAssistance: false,
  e1rmPolicy: 'suppress',
};

// Reviewed overrides keyed by canonical exercise ID. Any core entry not listed
// takes the deterministic core default below; the full core catalogue is
// therefore complete without a 157-row repetition table.
const CORE_OVERRIDES = Object.freeze({
  // Dumbbell single-implement / alternating / unilateral corrections.
  overhead_triceps_extension: coreModel(SINGLE_IMPLEMENT),
  dumbbell_triceps_kickback: coreModel({
    laterality: 'alternating', sideStructure: 'paired', repEntryDefault: 'per-side', sideUnit: 'arm',
    implementsMovedPerRep: 1, weightEntryDefault: 'combined', e1rmPolicy: 'per-side-external',
  }),
  one_arm_dumbbell_row: coreModel({
    ...UNILATERAL_PAIRED('arm'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  renegade_row: coreModel({
    laterality: 'alternating', sideStructure: 'paired', repEntryDefault: 'per-side', sideUnit: 'arm',
    implementsMovedPerRep: 1, weightEntryDefault: 'combined', e1rmPolicy: 'per-side-external',
  }),
  dumbbell_pullover: coreModel(SINGLE_IMPLEMENT),
  concentration_curl: coreModel({
    ...UNILATERAL_PAIRED('arm'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  goblet_squat: coreModel(SINGLE_IMPLEMENT),
  dumbbell_sumo_squat: coreModel(SINGLE_IMPLEMENT),
  bulgarian_split_squat: coreModel({
    ...UNILATERAL_PAIRED('leg'), implementsMovedPerRep: 2, weightEntryDefault: 'per-implement',
  }),
  reverse_lunge: coreModel({
    ...UNILATERAL_PAIRED('leg'), implementsMovedPerRep: 2, weightEntryDefault: 'per-implement',
  }),
  step_up: coreModel({
    ...UNILATERAL_PAIRED('leg'), implementsMovedPerRep: 2, weightEntryDefault: 'per-implement',
  }),
  single_leg_romanian_deadlift: coreModel({
    ...UNILATERAL_PAIRED('leg'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  single_leg_dumbbell_calf_raise: coreModel({
    ...UNILATERAL_PAIRED('leg'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  dumbbell_hip_thrust: coreModel(SINGLE_IMPLEMENT),
  dumbbell_lying_leg_curl: coreModel(SINGLE_IMPLEMENT),
  seated_calf_raise: coreModel(SINGLE_IMPLEMENT),
  farmer_carry: coreModel({
    ...PAIR_EACH, defaultShape: 'distance', e1rmPolicy: 'suppress',
  }),
  suitcase_carry: coreModel({
    laterality: 'unilateral', sideStructure: 'single-side', repEntryDefault: 'per-side', sideUnit: 'side',
    implementsMovedPerRep: 1, weightEntryDefault: 'combined', defaultShape: 'distance', e1rmPolicy: 'suppress',
  }),

  // Non-dumbbell unilateral / carry / banded core entries.
  kettlebell_press: coreModel({
    ...UNILATERAL_PAIRED('arm'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  kettlebell_row: coreModel({
    ...UNILATERAL_PAIRED('arm'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  landmine_row: coreModel({
    ...UNILATERAL_PAIRED('arm'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  barbell_bulgarian_split_squat: coreModel({
    ...UNILATERAL_PAIRED('leg'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  barbell_reverse_lunge: coreModel({
    ...UNILATERAL_PAIRED('leg'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  barbell_step_up: coreModel({
    ...UNILATERAL_PAIRED('leg'), implementsMovedPerRep: 1, weightEntryDefault: 'combined',
  }),
  walking_lunge: coreModel({
    ...BODYWEIGHT_BASE, laterality: 'alternating', sideStructure: 'paired', repEntryDefault: 'per-side',
    sideUnit: 'leg', optionalAddedResistance: true, e1rmPolicy: 'suppress',
  }),
  single_leg_calf_raise: coreModel({
    ...BODYWEIGHT_BASE, laterality: 'unilateral', sideStructure: 'paired', repEntryDefault: 'per-side',
    sideUnit: 'leg', optionalAddedResistance: true,
  }),
  side_plank: coreModel({
    ...BODYWEIGHT_BASE, laterality: 'unilateral', sideStructure: 'single-side', repEntryDefault: 'per-side',
    sideUnit: 'side', defaultShape: 'time', optionalAddedResistance: false,
  }),
  bird_dog: coreModel({
    ...BODYWEIGHT_BASE, laterality: 'alternating', sideStructure: 'paired', repEntryDefault: 'per-side',
    sideUnit: 'side', optionalAddedResistance: true,
  }),
  pallof_press: coreModel({
    loadClass: 'external-load', laterality: 'unilateral', sideStructure: 'single-side',
    repEntryDefault: 'per-side', sideUnit: 'side', implementsMovedPerRep: 1,
    weightEntryDefault: 'combined', e1rmPolicy: 'suppress',
  }),
  turkish_get_up: coreModel({
    loadClass: 'external-load', laterality: 'unilateral', sideStructure: 'single-side',
    repEntryDefault: 'per-side', sideUnit: 'side', implementsMovedPerRep: 1,
    weightEntryDefault: 'combined', e1rmPolicy: 'suppress',
  }),
  sandbag_lunge: coreModel({
    loadClass: 'external-load', laterality: 'alternating', sideStructure: 'paired',
    repEntryDefault: 'per-side', sideUnit: 'leg', implementsMovedPerRep: 1,
    weightEntryDefault: 'combined', e1rmPolicy: 'suppress',
  }),

  // Bodyweight core: explicit default shape / assistance / added resistance.
  pull_up: coreModel({
    ...BODYWEIGHT_BASE, loadClass: 'weighted-bodyweight', supportsAssistance: true,
    bodyMassAssistance: true, optionalAddedResistance: true,
  }),
  chin_up: coreModel({
    ...BODYWEIGHT_BASE, loadClass: 'weighted-bodyweight', supportsAssistance: true,
    bodyMassAssistance: true, optionalAddedResistance: true,
  }),
  dip: coreModel({
    ...BODYWEIGHT_BASE, loadClass: 'weighted-bodyweight', supportsAssistance: true,
    bodyMassAssistance: true, optionalAddedResistance: true,
  }),
  bench_dip: coreModel({
    ...BODYWEIGHT_BASE, optionalAddedResistance: true, supportsAssistance: false, bodyMassAssistance: false,
  }),
  push_up: coreModel({ ...BODYWEIGHT_BASE, optionalAddedResistance: true }),
  feet_elevated_push_up: coreModel({ ...BODYWEIGHT_BASE, optionalAddedResistance: true }),
  diamond_push_up: coreModel({ ...BODYWEIGHT_BASE, optionalAddedResistance: true }),
  pike_push_up: coreModel({ ...BODYWEIGHT_BASE, optionalAddedResistance: true }),
  inverted_row: coreModel({ ...BODYWEIGHT_BASE, optionalAddedResistance: true }),
  dead_hang: coreModel({
    ...BODYWEIGHT_BASE, defaultShape: 'time', optionalAddedResistance: false,
  }),
  plank: coreModel({
    ...BODYWEIGHT_BASE, defaultShape: 'time', optionalAddedResistance: false,
  }),
  hollow_body_hold: coreModel({
    ...BODYWEIGHT_BASE, defaultShape: 'time', optionalAddedResistance: false,
  }),
  burpee_broad_jump: coreModel({
    ...BODYWEIGHT_BASE, optionalAddedResistance: false,
  }),
});

// Metadata-only entries with known structured corrections (ids from the
// generated openGym catalogue). Everything else uses derivedGeneratedModel.
const GENERATED_OVERRIDES = Object.freeze({
  og_1760: freezeModel({ ...BASE, loadClass: 'external-load', laterality: 'bilateral', implementsMovedPerRep: 1, weightEntryDefault: 'combined', repEntryDefault: 'standard', modelSource: 'reviewed-override' }), // Dumbbell Goblet Squat
  og_4295: freezeModel({ ...BASE, loadClass: 'external-load', laterality: 'alternating', implementsMovedPerRep: 2, weightEntryDefault: 'per-implement', repEntryDefault: 'per-side', sideUnit: 'leg', modelSource: 'reviewed-override' }), // Dumbbell Walking Lunge
  og_2960: freezeModel({ ...BASE, loadClass: 'external-load', laterality: 'unilateral', implementsMovedPerRep: 2, weightEntryDefault: 'per-implement', repEntryDefault: 'per-side', sideUnit: 'leg', e1rmPolicy: 'per-side-external', modelSource: 'reviewed-override' }), // Dumbbell Split Squat
  og_3691: freezeModel({ ...BASE, loadClass: 'external-load', laterality: 'unilateral', implementsMovedPerRep: 1, weightEntryDefault: 'combined', repEntryDefault: 'per-side', sideUnit: 'leg', e1rmPolicy: 'per-side-external', modelSource: 'reviewed-override' }), // Dumbbell Goblet Split Squat
  og_0381: freezeModel({ ...BASE, loadClass: 'external-load', laterality: 'unilateral', implementsMovedPerRep: 2, weightEntryDefault: 'per-implement', repEntryDefault: 'per-side', sideUnit: 'leg', e1rmPolicy: 'per-side-external', modelSource: 'reviewed-override' }), // Dumbbell Rear Lunge
  og_1204: freezeModel({ ...BASE, loadClass: 'external-load', laterality: 'unilateral', implementsMovedPerRep: 1, weightEntryDefault: 'combined', repEntryDefault: 'per-side', sideUnit: 'arm', e1rmPolicy: 'per-side-external', modelSource: 'reviewed-override' }), // Cable One Arm Lat Pulldown
  og_1203: freezeModel({ ...BASE, loadClass: 'external-load', laterality: 'unilateral', implementsMovedPerRep: 1, weightEntryDefault: 'combined', repEntryDefault: 'per-side', sideUnit: 'arm', e1rmPolicy: 'per-side-external', modelSource: 'reviewed-override' }), // Cable One Arm Inner Biceps Curl
  og_0733: freezeModel({ ...BODYWEIGHT_BASE, laterality: 'unilateral', sideStructure: 'paired', repEntryDefault: 'per-side', sideUnit: 'leg', optionalAddedResistance: true, modelSource: 'reviewed-override' }), // Single Leg Step Up
  og_0463: freezeModel({ ...BODYWEIGHT_BASE, defaultShape: 'time', optionalAddedResistance: false, modelSource: 'reviewed-override' }), // Front Plank
  og_0867: freezeModel({ ...BODYWEIGHT_BASE, defaultShape: 'time', optionalAddedResistance: false, modelSource: 'reviewed-override' }), // Reverse Plank
  og_0133: freezeModel({ ...BODYWEIGHT_BASE, laterality: 'unilateral', sideStructure: 'single-side', repEntryDefault: 'per-side', sideUnit: 'side', defaultShape: 'time', optionalAddedResistance: false, modelSource: 'reviewed-override' }), // Bent Knee Side Plank
  og_0706: freezeModel({ ...BODYWEIGHT_BASE, defaultShape: 'time', optionalAddedResistance: false, modelSource: 'reviewed-override' }), // Side Bridge
  og_0714: freezeModel({ ...BODYWEIGHT_BASE, defaultShape: 'time', optionalAddedResistance: false, modelSource: 'reviewed-override' }), // Side Plank V.2
});

// Machine- and band-assisted bodyweight catalogue entries are not tagged
// bodyweight in the generated source (their equipment is machine/bands/other),
// so they would otherwise fall back to an external-load weight stack. Review
// the common assisted pull-up/dip/push/core/leg movements explicitly: they own
// a measurable assistance value, no external tonnage and suppressed e1rm.
const GENERATED_ASSISTED_IDS = [
  'og_1028', 'og_1222', 'og_3415', 'og_3747', 'og_4204', 'og_4205', 'og_4206',
  'og_4716', 'og_4717', 'og_4718', 'og_4719', 'og_4920', 'og_4970', 'og_4985',
  'og_5801', 'og_6959', 'og_9510', 'og_0009', 'og_0010', 'og_0011', 'og_0012',
  'og_0013', 'og_0015', 'og_0017', 'og_0019', 'og_0572', 'og_0970', 'og_0971',
  'og_1431', 'og_1432', 'og_1758', 'og_2364', 'og_10660', 'og_10661', 'og_10903',
  'og_1093', 'og_1094', 'og_1095', 'og_1027', 'og_1099', 'og_2997',
];

const CORE_DUMBBELL_PAIRS = new Set([
  'dumbbell_bench_press', 'incline_dumbbell_press', 'dumbbell_floor_press', 'dumbbell_fly',
  'dumbbell_shoulder_press', 'arnold_press', 'dumbbell_lateral_raise', 'front_raise',
  'skull_crusher', 'chest_supported_dumbbell_row', 'rear_delt_fly', 'dumbbell_shrug',
  'dumbbell_curl', 'hammer_curl', 'incline_dumbbell_curl', 'dumbbell_front_squat',
  'dumbbell_romanian_deadlift', 'standing_calf_raise',
]);
const CORE_BODYWEIGHT_REPS = new Set([
  'bodyweight_squat', 'hip_hinge', 'glute_bridge', 'back_extension', 'nordic_curl',
  'dead_bug', 'ab_wheel_rollout', 'hanging_leg_raise', 'hanging_knee_raise',
  'lying_leg_raise', 'bicycle_crunch',
]);

function coreDefault(entry) {
  if (CORE_BODYWEIGHT_REPS.has(entry.id)) return coreModel(BODYWEIGHT_BASE);
  if (CORE_DUMBBELL_PAIRS.has(entry.id)) return coreModel(PAIR_EACH);
  return coreModel({
    defaultShape: entry.movement === 'carry' ? 'distance' : 'reps',
    e1rmPolicy: entry.category === 'conditioning' || entry.equipment.includes('bands') ? 'suppress' : 'external',
  });
}

function generatedDefault(entry) {
  const equipment = Array.isArray(entry.equipment) ? entry.equipment : [];
  const isBodyweight = entry.bodyweight === true || equipment.includes('bodyweight');
  if (isBodyweight) {
    return freezeModel({
      ...BODYWEIGHT_BASE,
      laterality: entry.unilateral === true ? 'unilateral' : 'bilateral',
      repEntryDefault: entry.unilateral === true ? 'per-side' : 'standard',
      sideUnit: entry.unilateral === true ? 'side' : null,
      defaultShape: entry.movement === 'carry' ? 'distance' : 'reps',
      e1rmPolicy: 'suppress',
      modelSource: 'generated-default',
    });
  }
  return freezeModel({
    ...BASE,
    loadClass: 'external-load',
    laterality: entry.unilateral === true ? 'unilateral' : 'bilateral',
    sideStructure: 'paired',
    // Conservative fallback: never assume a pair for thousands of unreviewed
    // entries. The athlete can set implements per rep in exercise preferences.
    implementsMovedPerRep: 1,
    weightEntryDefault: 'combined',
    repEntryDefault: entry.unilateral === true ? 'per-side' : 'standard',
    sideUnit: entry.unilateral === true ? 'side' : null,
    defaultShape: entry.movement === 'carry' ? 'distance' : 'reps',
    e1rmPolicy: 'suppress',
    modelSource: 'generated-default',
    requiresConfirmation: true,
  });
}

/**
 * Resolve the catalogue metadata load model for an exercise name/id. Pure; no
 * app state read. A custom/unknown exercise receives the conservative fallback.
 * @param {string} nameOrId
 */
const GENERATED_ASSISTED_MODEL = freezeModel({
  ...BASE,
  ...BODYWEIGHT_BASE,
  loadClass: 'assisted-bodyweight',
  supportsAssistance: true,
  bodyMassAssistance: false,
  optionalAddedResistance: false,
  modelSource: 'reviewed-override',
});

export function catalogueLoadModel(nameOrId) {
  const entry = resolveExercise(nameOrId);
  if (!entry) return freezeModel({ ...BASE, e1rmPolicy: 'suppress', requiresConfirmation: true });
  if (CORE_OVERRIDES[entry.id]) return CORE_OVERRIDES[entry.id];
  if (GENERATED_ASSISTED_IDS.includes(entry.id)) return GENERATED_ASSISTED_MODEL;
  if (GENERATED_OVERRIDES[entry.id]) return GENERATED_OVERRIDES[entry.id];
  return entry.sourceId ? generatedDefault(entry) : coreDefault(entry);
}

export function mergeLoadModel(model, overrides) {
  const fields = validLoadModelFields(overrides);
  const { weightEntry, repEntry, ...patch } = fields;
  return freezeModel({
    ...model,
    ...patch,
    weightEntryDefault: weightEntry ?? model.weightEntryDefault,
    repEntryDefault: repEntry ?? model.repEntryDefault,
    modelSource: Object.keys(fields).length ? 'user-pref' : model.modelSource,
    requiresConfirmation: model.requiresConfirmation && weightEntry == null && patch.implementsMovedPerRep == null,
  });
}

export function exerciseLoadModelForState(name, state) {
  const prefs = getExercisePrefs(state, name);
  const base = mergeLoadModel(catalogueLoadModel(name), prefs.loadModel);
  const activeId = typeof prefs.activeSetupId === 'string' ? prefs.activeSetupId : '';
  const activeSetup = activeId && Array.isArray(prefs.setups)
    ? prefs.setups.find((setup) => setup && setup.archived !== true && setup.id === activeId)
    : null;
  return activeSetup?.loadModel ? mergeLoadModel(base, activeSetup.loadModel) : base;
}

/**
 * Which job a band does for a movement. Metadata decides: only exercises that
 * explicitly support assistance treat a band as help. Bodyweight alone is not
 * enough (a push-up or plank is not band-assisted just because it is bodyweight).
 * @param {any} model
 * @returns {'assist'|'resist'}
 */
export function bandRoleForModel(model) {
  return model?.supportsAssistance === true ? 'assist' : 'resist';
}

/** Default load mode for a NEW row with no explicit athlete choice. */
export function defaultLoadModeForModel(model) {
  if (model?.loadClass === 'external-load') return 'weighted';
  if (model?.loadClass === 'assisted-bodyweight' && model?.supportsAssistance === true) return 'assisted';
  return 'bodyweight';
}

/**
 * Load controls that are meaningful for this exercise metadata (+ athlete
 * preferences). `'banded'` is the Band control; its stored mode resolves to
 * `'assisted'` when the band assists or `'banded'` when the band resists.
 * @param {any} model
 * @returns {string[]}
 */
export function supportedLoadModesForModel(model) {
  const external = model?.loadClass === 'external-load';
  const bodyweight = !external;
  const added = bodyweight && model?.optionalAddedResistance === true;
  const assist = bodyweight && model?.supportsAssistance === true;
  const modes = [];
  if (external || added) modes.push('weighted');
  if (bodyweight) modes.push('bodyweight');
  if (assist) modes.push('assisted');
  if (external || added || assist) modes.push('banded');
  return modes;
}

/**
 * Resolve the effective stored load mode for a set under one load model.
 * Explicit stored modes are historical facts and win; otherwise metadata,
 * legacy flags and the declared class decide. Mirrors load-mode.js without
 * importing it (which would create a cycle).
 * @param {any} set
 * @param {any} model
 */
export function resolveLoadModeForModel(set, model) {
  if (WORK_LOAD_MODES.includes(set?.loadMode)) return set.loadMode;
  if (set?.band) return bandRoleForModel(model) === 'assist' ? 'assisted' : 'banded';
  if (set?.bw) return 'bodyweight';
  if (model?.loadClass !== 'external-load' && !Number.isFinite(Number.parseFloat(set?.w))) {
    return defaultLoadModeForModel(model);
  }
  return 'weighted';
}

/** Resolve a new row from its declared model and effective load mode. */
export function calculationSnapshotFor(set, exerciseName, state) {
  const model = mergeLoadModel(exerciseLoadModelForState(exerciseName, state), set?.loadModel);
  const { weightEntryDefault, repEntryDefault } = model;
  const loadMode = resolveLoadModeForModel(set, model);
  return {
    ...validLoadModelFields(model),
    version: SET_CALC_VERSION,
    loadMode,
    weightEntry: weightEntryDefault,
    repEntry: repEntryDefault,
    implementsMovedPerRep: model.requiresConfirmation ? 0 : model.implementsMovedPerRep,
    optionalAddedResistance: !model.requiresConfirmation && model.optionalAddedResistance,
    sideLogging: model.laterality !== 'bilateral' && model.sideStructure === 'paired'
      && model.sideLogging === 'independent' ? 'independent' : 'paired',
  };
}

/** Seal an explicitly configured row. Legacy rows have no declared model. */
export function stampSetCalculation(set, exerciseName, state) {
  if (hasSetCalculation(set) || !set?.loadModel || set.c !== true) return set;
  return { ...set, calcVersion: SET_CALC_VERSION, calc: calculationSnapshotFor(set, exerciseName, state) };
}

/**
 * Seal a newly completed row at the logger boundary. Existing/legacy completed
 * rows are never rewritten; callers invoke this only for a completion that is
 * happening now. The snapshot makes later catalogue/preference changes unable
 * to reinterpret completed bodyweight or added-resistance records.
 */
export function stampCompletedSet(set, exerciseName, state) {
  if (!set || (set.c !== true && !hasPerformedIndependentSide(set)) || hasSetCalculation(set)) return set;
  return { ...set, calcVersion: SET_CALC_VERSION, calc: calculationSnapshotFor(set, exerciseName, state) };
}

/** Show prospective arithmetic without touching the stored row. */
export function previewSetCalculation(set, exerciseName, state = null) {
  if (hasSetCalculation(set)) return calculateSet(set);
  return calculateSet({
    ...set, c: true, calcVersion: SET_CALC_VERSION,
    calc: calculationSnapshotFor(set, exerciseName, state),
  });
}
