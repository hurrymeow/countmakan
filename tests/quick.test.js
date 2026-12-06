import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quickEntry } from '../js/quick.js';

const now = new Date('2026-12-06T04:00:00Z');

test('builds one manual item with blank macros as 0', () => {
  const d = quickEntry({ name: ' Kaya toast ', kcal: '420', protein: '', carbs: '', fat: '' }, now, 'x1');
  assert.equal(d.items.length, 1);
  assert.equal(d.items[0].name, 'Kaya toast');
  assert.equal(d.items[0].kcal, 420);
  assert.equal(d.items[0].protein, 0);
  assert.equal(d.items[0].confidence, 1);
  assert.equal(d.source, 'manual');
  assert.equal(d.isNew, true);
  assert.equal(d.ts, now.toISOString());
});

test('keeps typed macros', () => {
  const d = quickEntry({ name: 'Egg', kcal: 70, protein: '6', carbs: '0.5', fat: '5' }, now);
  assert.deepEqual([d.items[0].protein, d.items[0].carbs, d.items[0].fat], [6, 0.5, 5]);
});

test('rejects empty name and non-positive calories', () => {
  assert.throws(() => quickEntry({ name: '  ', kcal: 100 }, now), /what you ate/);
  assert.throws(() => quickEntry({ name: 'Rice', kcal: 0 }, now), /calories/);
  assert.throws(() => quickEntry({ name: 'Rice', kcal: '' }, now), /calories/);
});

test('lenient skips the checks', () => {
  const d = quickEntry({ name: '', kcal: '' }, now, 'x2', true);
  assert.equal(d.items[0].name, 'Food');
  assert.equal(d.items[0].kcal, 0);
});
