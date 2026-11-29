// =============================================================================
// EXERCISE LIBRARY MODEL (roadmap §25 / EX1)
//
// The browse screen's numbers. The important one: `countLabel` and the rows come
// from the same filter, so the figure under the search field cannot be a page
// size pretending to be a catalogue.
// =============================================================================
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildLibraryModel, similarExercises, LIBRARY_PAGE_SIZE } from '../js/exercises/library-model.js';
import { countExercises } from '../js/exercises/catalog.js';

const STATE = { customExercises: ['Sled Drag (custom)'], exerciseStats: {} };

test('the first page names both numbers', () => {
  const model = buildLibraryModel(STATE, {});
  assert.equal(model.total, countExercises({}));
  assert.equal(model.items.length, LIBRARY_PAGE_SIZE);
  assert.equal(model.shown, LIBRARY_PAGE_SIZE + 1, 'the custom exercise is shown too');
  assert.equal(model.all, model.total + 1, 'the custom exercise is part of the library');
  assert.equal(model.countLabel, `${LIBRARY_PAGE_SIZE + 1} of ${model.all} exercises`);
  assert.equal(model.hasMore, true);
});

test('the count and the rows come from the same filter', () => {
  const filters = { muscleGroup: 'legs' };
  const model = buildLibraryModel(STATE, filters);
  assert.equal(model.total, countExercises(filters));
  assert.equal(model.items.length, Math.min(model.total, LIBRARY_PAGE_SIZE));
  assert.equal(model.custom.length, 0, 'a muscle filter cannot honestly include custom entries');
});

test('a second page reveals more of the same list', () => {
  const one = buildLibraryModel(STATE, { page: 1 });
  const two = buildLibraryModel(STATE, { page: 2 });
  assert.equal(two.shown, Math.min(2 * LIBRARY_PAGE_SIZE + 1, two.all));
  assert.ok(two.shown > one.shown);
  assert.deepEqual(two.items.slice(0, LIBRARY_PAGE_SIZE), one.items);
});

test('the last page stops claiming there is more', () => {
  const model = buildLibraryModel({ customExercises: [] }, { page: 1000, pageSize: LIBRARY_PAGE_SIZE });
  assert.equal(model.hasMore, false);
  assert.equal(model.countLabel, `${model.all} exercises`);
});

test('no match offers near misses instead of a dead end', () => {
  const model = buildLibraryModel(STATE, { query: 'benchh' });
  assert.equal(model.total, 0);
  assert.ok(model.suggestions.length > 0, 'a typo must suggest something');
  assert.match(model.countLabel, /^0 exercise/);
});

test('a query shorter than three letters suggests nothing', () => {
  assert.deepEqual(similarExercises('be'), []);
});

test('the header counts the reviewed core without inventing guidance', () => {
  const model = buildLibraryModel(STATE, {});
  assert.equal(model.libraryCount, 5712);
  assert.equal(model.reviewedCount, 157);
});
