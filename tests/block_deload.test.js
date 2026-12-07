// =============================================================================
// TI4 — the lighter-week preview and exact transaction
// =============================================================================
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyLighterWeekPreview, buildLighterWeekPreview } from '../js/analytics/block-deload.js';

const program = () => ({
  id: 'custom_1',
  name: 'Synthetic Build',
  totalWeeks: 8,
  days: {
    mon: { title: 'Upper', lifts: ['Back Squat'], desc: 'Back Squat (4x5)' },
    tue: { title: 'Lower', lifts: ['Bench Press'], desc: 'Bench Press (3x5)' },
    wed: { title: 'Rest', lifts: [], desc: '' },
  },
  weeklyVolModifiers: {
    '5': { sets: 4, reps: 5, intensityLabel: 'Working Sets' },
    '6': { sets: 3, reps: 8, intensityLabel: 'Deload week' },
  },
});

test('the preview derives effective counts through liftTarget and preserves the stored base', () => {
  const p = program();
  const preview = buildLighterWeekPreview(p, 5);
  assert.ok(preview);
  assert.equal(preview.week, 5);
  assert.equal(preview.original.sets, 4, 'the base modifier is not halved');
  assert.equal(preview.draft.sets, 4, 'the draft base stays intact');
  assert.equal(preview.draft.intensityLabel, 'Deload week');
  const squat = preview.rows.find((row) => row.lift === 'Back Squat');
  const bench = preview.rows.find((row) => row.lift === 'Bench Press');
  assert.deepEqual({ before: squat.before, after: squat.after }, { before: 4, after: 2 });
  assert.deepEqual({ before: bench.before, after: bench.after }, { before: 3, after: 2 });
  assert.equal(p.weeklyVolModifiers['5'].sets, 4, 'preview writes nothing');
  assert.equal(p.weeklyVolModifiers['5'].intensityLabel, 'Working Sets');
});

test('Apply changes only the target label; Undo restores the exact modifier', () => {
  const p = program();
  const before = JSON.parse(JSON.stringify(p.weeklyVolModifiers));
  const preview = buildLighterWeekPreview(p, 5);
  const applied = applyLighterWeekPreview(p, preview);
  assert.ok(applied);
  assert.equal(p.weeklyVolModifiers['5'].intensityLabel, 'Deload week');
  assert.equal(p.weeklyVolModifiers['5'].sets, 4, 'base sets stay stored');
  assert.equal(p.weeklyVolModifiers['6'].intensityLabel, 'Deload week', 'other weeks untouched');
  assert.equal(applied.undo(), true);
  assert.deepEqual(p.weeklyVolModifiers, before);
});

test('a planned deload, a one-set growth or a stale preview cannot apply', () => {
  const planned = program();
  assert.equal(buildLighterWeekPreview(planned, 6), null);

  const oneSet = program();
  oneSet.days.mon.desc = 'Back Squat (1x5)';
  oneSet.days.tue.desc = '';
  oneSet.days.tue.lifts = [];
  assert.equal(buildLighterWeekPreview(oneSet, 5), null, '1 -> 2 sets is not a reduction');

  const p = program();
  const preview = buildLighterWeekPreview(p, 5);
  p.weeklyVolModifiers['5'].sets = 5;
  assert.equal(applyLighterWeekPreview(p, preview), null, 'a changed modifier invalidates the preview');

  const p2 = program();
  const preview2 = buildLighterWeekPreview(p2, 5);
  const applied = applyLighterWeekPreview(p2, preview2);
  p2.weeklyVolModifiers['5'].sets = 2;
  assert.equal(applied.undo(), false, 'Undo refuses to overwrite a newer edit');
});

test('invalid program/week inputs return null', () => {
  assert.equal(buildLighterWeekPreview(null, 5), null);
  assert.equal(buildLighterWeekPreview(program(), 99), null);
  assert.equal(buildLighterWeekPreview(program(), 0), null);
  assert.equal(buildLighterWeekPreview(program(), /** @type {any} */ ('5')), null);
  assert.equal(applyLighterWeekPreview(program(), null), null);
});
