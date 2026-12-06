// Quick manual entry: one food typed by hand, no AI call.
import { normalizeItem } from './schema.js';

// Builds a new-meal draft for the editor. Throws a plain message the form can show.
// lenient skips the checks, for "More detail" where the editor can finish the job.
export function quickEntry({ name, kcal, protein, carbs, fat }, now = new Date(), id = crypto.randomUUID(), lenient = false) {
  const n = String(name ?? '').trim();
  const k = Number(kcal);
  if (!lenient) {
    if (!n) throw new Error('Please type what you ate.');
    if (!Number.isFinite(k) || k <= 0) throw new Error('Please enter the calories.');
  }
  const item = normalizeItem({ name: n || 'Food', kcal: k, protein, carbs, fat, confidence: 1 });
  return {
    id,
    ts: now.toISOString(),
    items: [item],
    provider: '',
    model: '',
    source: 'manual',
    text: '',
    thumb: '',
    isNew: true,
  };
}
