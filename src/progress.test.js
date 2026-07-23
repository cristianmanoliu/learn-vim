import { describe, it, expect } from 'vitest';
import { isDone, markDone } from './progress.js';

function memStore() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
  };
}

describe('progress', () => {
  it('is not done before marking', () => {
    const s = memStore();
    expect(isDone('basic-movement', s)).toBe(false);
  });
  it('persists a completed lesson', () => {
    const s = memStore();
    markDone('basic-movement', s);
    expect(isDone('basic-movement', s)).toBe(true);
    expect(isDone('other', s)).toBe(false);
  });
  it('survives a re-read from the same store (serialized JSON)', () => {
    const s = memStore();
    markDone('a', s);
    markDone('b', s);
    expect(isDone('a', s)).toBe(true);
    expect(isDone('b', s)).toBe(true);
  });
});
