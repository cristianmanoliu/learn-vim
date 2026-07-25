import { describe, it, expect } from 'vitest';
import {
  cellFromHead,
  sameCell,
  pickTargetCell,
  wordBoundaryCells,
  bigWordBoundaryCells,
  lineEndCells,
  lineStartCells,
  paragraphBoundaryCells,
  findableCells,
  searchMatchCells,
} from './cell.js';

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

  it('restricts candidates to the injected eligibleCells filter', () => {
    // Only ever offer {1,2} and {3,1}; the cursor sits on neither.
    const eligible = () => [{ line: 1, col: 2 }, { line: 3, col: 1 }];
    for (let i = 0; i < 50; i++) {
      const c = pickTargetCell(lines, { line: 1, col: 0 }, Math.random, eligible);
      expect([2, 1]).toContain(c.col);
      expect([1, 3]).toContain(c.line);
    }
  });

  it('still excludes the cursor cell when a filter is supplied', () => {
    const eligible = () => [{ line: 1, col: 0 }, { line: 1, col: 1 }];
    const c = pickTargetCell(lines, { line: 1, col: 0 }, () => 0, eligible);
    expect(c).toEqual({ line: 1, col: 1 });
  });

  it('returns null when the filter yields nothing reachable', () => {
    const eligible = () => [{ line: 1, col: 0 }];
    expect(pickTargetCell(lines, { line: 1, col: 0 }, () => 0, eligible)).toBeNull();
  });
});

describe('wordBoundaryCells', () => {
  it('marks the start and end of each word', () => {
    // "cat dog" -> starts at 0,4 ; ends at 2,6
    const cells = wordBoundaryCells(['cat dog']);
    expect(cells).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 2 },
      { line: 1, col: 4 },
      { line: 1, col: 6 },
    ]);
  });

  it('treats punctuation as its own word, like vim', () => {
    // "a.b" is three words to vim: `a`, `.`, `b` — every cell is a boundary.
    const cells = wordBoundaryCells(['a.b']);
    expect(cells).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 1 },
      { line: 1, col: 2 },
    ]);
  });

  it('collapses a single-character word to one cell', () => {
    // `x` is both the start and the end of its word — must not be duplicated.
    expect(wordBoundaryCells(['x yy'])).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 2 },
      { line: 1, col: 3 },
    ]);
  });

  it('skips blank lines and leading whitespace', () => {
    const cells = wordBoundaryCells(['  hi', '', 'ok']);
    expect(cells).toEqual([
      { line: 1, col: 2 },
      { line: 1, col: 3 },
      { line: 3, col: 0 },
      { line: 3, col: 1 },
    ]);
  });

  it('returns cells in document order', () => {
    const cells = wordBoundaryCells(['ab', 'cd']);
    const flat = cells.map((c) => `${c.line}:${c.col}`);
    expect(flat).toEqual(['1:0', '1:1', '2:0', '2:1']);
  });
});

describe('bigWordBoundaryCells', () => {
  it('splits on whitespace only, ignoring punctuation', () => {
    // W/B/E treat `a.b` as ONE word, unlike w/b/e.
    expect(bigWordBoundaryCells(['a.b cd'])).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 2 },
      { line: 1, col: 4 },
      { line: 1, col: 5 },
    ]);
  });

  it('differs from wordBoundaryCells on punctuation-heavy text', () => {
    const text = ['user.name'];
    // w/b/e sees three words; W/B/E sees one.
    expect(wordBoundaryCells(text).length).toBeGreaterThan(
      bigWordBoundaryCells(text).length
    );
    expect(bigWordBoundaryCells(text)).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 8 },
    ]);
  });

  it('collapses a single-character WORD to one cell', () => {
    expect(bigWordBoundaryCells(['x yy'])).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 2 },
      { line: 1, col: 3 },
    ]);
  });
});

describe('lineEndCells', () => {
  it('gives first-column, first-non-blank, and last character per line', () => {
    // "  ab" -> 0 (col 0), ^ (col 2), $ (col 3)
    expect(lineEndCells(['  ab'])).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 2 },
      { line: 1, col: 3 },
    ]);
  });

  it('deduplicates when the line has no indentation', () => {
    // "ab": 0 and ^ are the same cell — emit it once.
    expect(lineEndCells(['ab'])).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 1 },
    ]);
  });

  it('collapses a single-character line to one cell', () => {
    // "}": 0, ^ and $ all coincide.
    expect(lineEndCells(['}'])).toEqual([{ line: 1, col: 0 }]);
  });

  it('skips blank lines', () => {
    expect(lineEndCells(['ab', '', 'c'])).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 1 },
      { line: 3, col: 0 },
    ]);
  });
});

describe('lineStartCells', () => {
  it('gives exactly one cell per non-blank line, at the first non-blank char', () => {
    expect(lineStartCells(['ab', '  cd', '', 'e'])).toEqual([
      { line: 1, col: 0 },
      { line: 2, col: 2 },
      { line: 4, col: 0 },
    ]);
  });
});

describe('paragraphBoundaryCells', () => {
  it('marks the first non-blank line of each paragraph block', () => {
    // Blocks: lines 1-2, then 4, then 6-7.
    const cells = paragraphBoundaryCells(['a', 'b', '', 'c', '', 'd', 'e']);
    expect(cells).toEqual([
      { line: 1, col: 0 },
      { line: 4, col: 0 },
      { line: 6, col: 0 },
    ]);
  });

  it('handles consecutive blank lines without emitting duplicates', () => {
    expect(paragraphBoundaryCells(['a', '', '', 'b'])).toEqual([
      { line: 1, col: 0 },
      { line: 4, col: 0 },
    ]);
  });

  it('returns nothing for an all-blank document', () => {
    expect(paragraphBoundaryCells(['', '  ', ''])).toEqual([]);
  });
});

describe('findableCells', () => {
  it('only offers characters that repeat later on the same line', () => {
    // f/t search forward within a line. On "abcab", a and b each occur twice,
    // so their later occurrences are findable; c occurs once.
    const cells = findableCells(['abcab']);
    const cols = cells.filter((c) => c.line === 1).map((c) => c.col);
    expect(cols).toContain(3); // second 'a'
    expect(cols).toContain(4); // second 'b'
    expect(cols).not.toContain(2); // lone 'c'
  });

  it('excludes whitespace as a find target', () => {
    const cells = findableCells(['a b a b']);
    const chars = cells.map((c) => 'a b a b'[c.col]);
    expect(chars).not.toContain(' ');
  });

  it('returns nothing for a line of all-unique characters', () => {
    expect(findableCells(['abc'])).toEqual([]);
  });
});

describe('searchMatchCells', () => {
  it('marks the first character of every occurrence of each term', () => {
    const cells = searchMatchCells(['foo bar foo'], ['foo']);
    expect(cells).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 8 },
    ]);
  });

  it('finds terms across multiple lines', () => {
    const cells = searchMatchCells(['x = foo', 'foo()'], ['foo']);
    expect(cells).toEqual([
      { line: 1, col: 4 },
      { line: 2, col: 0 },
    ]);
  });

  it('supports several terms and returns cells in document order', () => {
    const cells = searchMatchCells(['bar foo'], ['foo', 'bar']);
    expect(cells).toEqual([
      { line: 1, col: 0 },
      { line: 1, col: 4 },
    ]);
  });

  it('returns nothing when no term occurs', () => {
    expect(searchMatchCells(['abc'], ['zzz'])).toEqual([]);
  });
});
