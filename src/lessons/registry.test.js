import { describe, it, expect } from 'vitest';
import { LESSON_MODULES, getLessonModule } from './registry.js';
import { CATEGORIES } from './index.js';

const liveLessons = CATEGORIES.flatMap((c) => c.lessons).filter((l) => l.live);

describe('lesson registry', () => {
  it('discovers a module for every lesson marked live in the catalog', () => {
    // A live lesson with no module renders a blank pane — catch it here
    // rather than in the browser.
    const missing = liveLessons.filter((l) => !getLessonModule(l.slug));
    expect(missing.map((l) => l.slug)).toEqual([]);
  });

  it('does not register the catalog or the registry itself as lessons', () => {
    expect(getLessonModule('index')).toBeNull();
    expect(getLessonModule('registry')).toBeNull();
  });

  it('keys every module by its own meta.slug', () => {
    for (const [slug, mod] of Object.entries(LESSON_MODULES)) {
      expect(mod.meta.slug).toBe(slug);
    }
  });

  it('gives every registered module the shape the renderer expects', () => {
    for (const mod of Object.values(LESSON_MODULES)) {
      expect(typeof mod.prose).toBe('string');
      expect(mod.meta.title).toBeTruthy();
      if (mod.challenge) {
        expect(typeof mod.challenge.sample).toBe('string');
        expect(Array.isArray(mod.challenge.allowedKeys)).toBe(true);
        expect(mod.challenge.targetCount).toBeGreaterThan(0);
      }
    }
  });

  it('returns null for an unknown slug', () => {
    expect(getLessonModule('no-such-lesson')).toBeNull();
  });
});
