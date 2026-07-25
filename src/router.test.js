import { describe, it, expect } from 'vitest';
import { parseSlug } from './router.js';

describe('parseSlug', () => {
  it('extracts a live slug from a well-formed hash', () => {
    expect(parseSlug('#/lessons/basic-movement')).toBe('basic-movement');
    expect(parseSlug('#/lessons/moving-by-words')).toBe('moving-by-words');
  });
  it('falls back to the default for empty/garbage hashes', () => {
    expect(parseSlug('')).toBe('basic-movement');
    expect(parseSlug('#')).toBe('basic-movement');
    expect(parseSlug('#/nonsense')).toBe('basic-movement');
  });
  it('falls back to the default for unknown or non-live slugs', () => {
    expect(parseSlug('#/lessons/does-not-exist')).toBe('basic-movement');
    expect(parseSlug('#/lessons/intro-to-modes')).toBe('basic-movement'); // exists but not live
  });
});
