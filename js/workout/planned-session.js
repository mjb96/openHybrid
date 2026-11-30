// @ts-check
// =============================================================================
// PLANNED-SESSION CLASSIFIER — one reading of "is this day a training day?"
//
// Kept dependency-free so both the completion policy and the week scheduler can
// use it. The scheduler used to carry its own `hasPlan` regex, which classified
// "No structured run" as a training day while the cockpit called it rest — a
// moved day could then target a rest date, and the week rail could demand a run
// that was explicitly not scheduled.
// =============================================================================

const RUN_WORDS = /\b(run|running|jog|jogging|interval|intervals|sprint|sprints|tempo)\b/;
const WALK_WORDS = /\b(walk|walking|hike|hiking)\b/;

function scheduledRun(blueprint) {
  const text = String(blueprint?.runs || '').trim().toLowerCase();
  if (!text) return false;
  // Explicit rest language is not a session (the cockpit has always read it so).
  if (text === 'rest' || text.includes('no running') || text.includes('no structured')
    || text.includes('no run')) return false;
  // A recovery label is rest unless it names actual running: "Recovery run" is a
  // run, "Recovery walk" is not. Walks never satisfy a planned run day, so a
  // walk-only label must not become a Run Day the athlete cannot complete.
  if (/^(rest|recovery)\b/.test(text) && !RUN_WORDS.test(text)) return false;
  if (WALK_WORDS.test(text) && !RUN_WORDS.test(text)) return false;
  return true;
}

/**
 * @param {any} blueprint a `program.days[day]` template
 * @returns {{ hasGym:boolean, hasRun:boolean, isRest:boolean, label:string }}
 */
export function classifyPlannedSession(blueprint) {
  const hasGym = Array.isArray(blueprint?.lifts) && blueprint.lifts.length > 0;
  const hasRun = scheduledRun(blueprint);
  return {
    hasGym,
    hasRun,
    isRest: !hasGym && !hasRun,
    label: hasGym && hasRun ? 'Hybrid Session'
      : hasGym ? 'Gym Session'
      : hasRun ? 'Run Day'
      : 'Rest Day',
  };
}
