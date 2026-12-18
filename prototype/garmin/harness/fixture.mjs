// @ts-check
// Local-only fixture helpers for the OpenHybrid × Garmin prototype harness.
// These reuse OpenHybrid's own session identity/plan/History owners; nothing
// here is imported by the production PWA or Android app.
import { createOneOffStrengthSession } from '../../../js/workout/one-off-session.js';
import { buildActivityHistory } from '../../../js/activities/model.js';
import { makeFixturePlan, PROTOCOL_VERSION } from '../protocol/protocol.mjs';

export const FIXTURE_DATE = '2026-12-17';
export const FIXTURE_NOW = new Date('2026-12-17T08:00:00Z');

export function fixtureSourceWeek() {
  return {
    liftOrder: { mon: ['Bench Press', 'Dumbbell Row'] },
    lifts: {
      mon: {
        'Bench Press': [{ w: '', r: '', c: false }, { w: '', r: '', c: false }],
        'Dumbbell Row': [{ w: '', r: '', c: false }, { w: '', r: '', c: false }],
      },
    },
  };
}

/**
 * Minimal OpenHybrid state with a planned two-exercise session created by the
 * production one-off session owner. The plan target itself lives in the
 * versioned fixture plan; the session's blank rows are only the log scaffold
 * and are what the watch's completed sets replace.
 */
export function createFixtureState({ weightUnit = 'kg', title = 'Upper A', now = FIXTURE_NOW, tz = 'UTC' } = {}) {
  const state = {
    schemaVersion: 20,
    weeks: {},
    settings: { weightUnit },
    activeStrengthSessionKey: null,
  };
  const session = createOneOffStrengthSession(state, {
    kind: 'copy',
    title,
    sourceWeek: fixtureSourceWeek(),
    sourceDay: 'mon',
    now,
    tz,
  });
  return { state, session, plan: { ...makeFixturePlan(Math.floor(now.getTime() / 1000)), v: PROTOCOL_VERSION } };
}

export function historySummary(state) {
  return buildActivityHistory(state).map((row) => ({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    metrics: row.metrics,
    status: row.status,
    source: row.source || null,
    workingSets: row.workingSets,
    volume: row.volume,
  }));
}

export function makeDoneForSession(sessionId, overrides = {}) {
  return {
    v: PROTOCOL_VERSION,
    t: 'done',
    sid: sessionId,
    rev: 7,
    ts: 1797481377,
    unit: 'kg',
    title: 'Upper A',
    startedAt: 1797481200,
    endedAt: 1797481377,
    ex: [
      { n: 'Bench Press', s: [{ r: 9, w: 62.5 }] },
      { n: 'Dumbbell Row', s: [{ r: 10, w: 24 }] },
    ],
    ...overrides,
  };
}
