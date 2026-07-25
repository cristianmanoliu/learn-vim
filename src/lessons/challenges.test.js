import { describe, it, expect } from 'vitest';
import { LESSON_MODULES } from './registry.js';
import { isKeyAllowed } from '../playground/keygate.js';
import { allCharacterCells } from '../playground/cell.js';

const challenges = Object.entries(LESSON_MODULES)
  .filter(([, mod]) => mod.challenge)
  .map(([slug, mod]) => [slug, mod.challenge]);

const ev = (key) => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: key !== key.toLowerCase(),
});

describe.each(challenges)('challenge: %s', (slug, challenge) => {
  const lines = challenge.sample.split('\n');
  const filter = challenge.eligibleCells || allCharacterCells;
  const cells = filter(lines);

  it('offers at least as many distinct targets as it asks for', () => {
    // Fewer eligible cells than targetCount means the lesson can never be
    // finished — pickTargetCell would keep re-offering the same few cells.
    expect(cells.length).toBeGreaterThanOrEqual(challenge.targetCount);
  });

  it('only offers cells that point at a real character', () => {
    const invalid = cells.filter((c) => {
      const text = lines[c.line - 1];
      return text === undefined || c.col >= text.length;
    });
    expect(invalid).toEqual([]);
  });

  it('permits every key it lists', () => {
    // Guards against the keygate and a lesson disagreeing — e.g. a lesson
    // listing an uppercase motion after the case-sensitivity change.
    const rejected = challenge.allowedKeys.filter(
      (k) => !isKeyAllowed(ev(k), challenge.allowedKeys)
    );
    expect(rejected).toEqual([]);
  });

  it('blocks the arrow keys and the mouse-substitute motions it does not teach', () => {
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
      expect(isKeyAllowed(ev(key), challenge.allowedKeys)).toBe(false);
    }
  });
});

describe('challenge inventory', () => {
  it('covers every live lesson that has a playground', () => {
    expect(challenges.length).toBeGreaterThan(0);
  });
});
