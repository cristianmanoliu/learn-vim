import { describe, it, expect } from 'vitest';
import { cellFromHead, sameCell, pickTargetCell } from './cell.js';

// Minimal stand-in for CodeMirror's Text doc.
function fakeDoc(lines) {
  return {
    lineAt(pos) {
      let from = 0;
      for (let i = 0; i < lines.length; i++) {
        const end = from + lines[i].length; // no trailing newline counted
        if (pos <= end) return { number: i + 1, from };
        from = end + 1; // +1 for the newline separator
      }
      const last = lines.length - 1;
      return { number: lines.length, from: from - lines[last].length - 1 };
    },
  };
}

describe('cellFromHead', () => {
  it('maps a head offset to 1-based line and 0-based col', () => {
    const doc = fakeDoc(['abc', 'defg']);
    expect(cellFromHead(doc, 0)).toEqual({ line: 1, col: 0 });
    expect(cellFromHead(doc, 2)).toEqual({ line: 1, col: 2 });
    // 'abc\n' = offsets 0..3 ; line 2 starts at offset 4
    expect(cellFromHead(doc, 4)).toEqual({ line: 2, col: 0 });
    expect(cellFromHead(doc, 6)).toEqual({ line: 2, col: 2 });
  });
});

describe('sameCell', () => {
  it('is true only when line and col match', () => {
    expect(sameCell({ line: 2, col: 3 }, { line: 2, col: 3 })).toBe(true);
    expect(sameCell({ line: 2, col: 3 }, { line: 2, col: 4 })).toBe(false);
    expect(sameCell({ line: 1, col: 3 }, { line: 2, col: 3 })).toBe(false);
  });
});

describe('pickTargetCell', () => {
  const lines = ['abc', '', 'de'];
  it('never lands on an empty line and never on the cursor cell', () => {
    const cursor = { line: 1, col: 0 };
    for (let i = 0; i < 200; i++) {
      const c = pickTargetCell(lines, cursor, Math.random);
      expect(c).not.toBeNull();
      expect(lines[c.line - 1].length).toBeGreaterThan(c.col);
      expect(sameCell(c, cursor)).toBe(false);
    }
  });
  it('is deterministic given a fixed rng', () => {
    const rng = () => 0; // first eligible cell
    expect(pickTargetCell(lines, { line: 3, col: 1 }, rng)).toEqual({ line: 1, col: 0 });
  });
  it('returns null when no eligible cell exists', () => {
    expect(pickTargetCell([''], { line: 1, col: 0 }, () => 0)).toBeNull();
  });
});
