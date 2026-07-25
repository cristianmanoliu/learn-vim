import { describe, it, expect, vi } from 'vitest';
import { createTargetGame } from './target.js';

function harness(cursorSeq, opts = {}) {
  // cursorSeq: array of cursor cells returned successively by getCursorCell.
  let idx = 0;
  const shown = [];
  const progress = [];
  const onComplete = vi.fn();
  const game = createTargetGame({
    getLines: () => ['abcde', 'fghij'],
    getCursorCell: () => cursorSeq[Math.min(idx, cursorSeq.length - 1)],
    showTarget: (cell) => shown.push(cell),
    onProgress: (h, t) => progress.push([h, t]),
    onComplete,
    targetCount: opts.targetCount ?? 2,
    rng: opts.rng ?? (() => 0),
    eligibleCells: opts.eligibleCells,
  });
  return { game, shown, progress, onComplete, advance: () => { idx++; } };
}

describe('createTargetGame', () => {
  it('spawns only from the eligibleCells filter when a lesson supplies one', () => {
    // Filter offers a single cell; every spawn must be that cell.
    const h = harness([{ line: 1, col: 0 }], {
      targetCount: 3,
      eligibleCells: () => [{ line: 2, col: 4 }],
      rng: Math.random,
    });
    h.game.start();
    expect(h.shown[0]).toEqual({ line: 2, col: 4 });
  });

  it('spawns a first target on start and reports 0 progress', () => {
    const h = harness([{ line: 2, col: 4 }]);
    h.game.start();
    expect(h.shown[0]).not.toBeNull();
    expect(h.progress[0]).toEqual([0, 2]);
    expect(h.game.state().hits).toBe(0);
  });

  it('counts a hit when the cursor lands on the target and spawns the next', () => {
    // rng=()=>0 => target is first eligible non-cursor cell.
    // Start cursor at {2,4}; first target becomes {1,0}. Move cursor onto {1,0}.
    const h = harness([{ line: 2, col: 4 }, { line: 1, col: 0 }], { targetCount: 2 });
    h.game.start();
    const firstTarget = h.shown[0];
    expect(firstTarget).toEqual({ line: 1, col: 0 });
    h.advance(); // cursor now at {1,0} == target
    h.game.handleCursorMove();
    expect(h.game.state().hits).toBe(1);
    expect(h.shown.length).toBeGreaterThanOrEqual(2); // next target spawned
  });

  it('calls onComplete once after the final hit and clears the target', () => {
    const h = harness(
      [{ line: 2, col: 4 }, { line: 1, col: 0 }, { line: 1, col: 0 }],
      { targetCount: 1 }
    );
    h.game.start();
    h.advance();
    h.game.handleCursorMove();
    expect(h.game.state().done).toBe(true);
    expect(h.onComplete).toHaveBeenCalledTimes(1);
    // last showTarget call clears the target
    expect(h.shown[h.shown.length - 1]).toBeNull();
  });
});
