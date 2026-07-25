// Pure, engine-agnostic helpers for the target-hitting game.
// line is 1-based (matches CodeMirror), col is 0-based.

export function cellFromHead(doc, head) {
  const line = doc.lineAt(head);
  return { line: line.number, col: head - line.from };
}

export function sameCell(a, b) {
  return a.line === b.line && a.col === b.col;
}

// Every (line, col) pointing at a real character. The default candidate set:
// correct for character motions like hjkl, where any cell is reachable.
export function allCharacterCells(lines) {
  const cells = [];
  for (let i = 0; i < lines.length; i++) {
    for (let col = 0; col < lines[i].length; col++) {
      cells.push({ line: i + 1, col });
    }
  }
  return cells;
}

// Vim splits text into words at transitions between three classes: word
// characters, punctuation, and whitespace. `foo.bar` is three words to vim
// (`foo`, `.`, `bar`), which is why punctuation gets its own class here.
function charClass(ch) {
  if (/\s/.test(ch)) return 'space';
  if (/[A-Za-z0-9_]/.test(ch)) return 'word';
  return 'punct';
}

// The cells reachable by w/b/e: the first and last character of every word.
// Anything mid-word is unreachable with those motions, so offering it as a
// target would strand the learner.
export function wordBoundaryCells(lines) {
  const cells = [];
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i];
    let col = 0;
    while (col < text.length) {
      const cls = charClass(text[col]);
      if (cls === 'space') {
        col += 1;
        continue;
      }
      // Consume the run of same-class characters — that run is one word.
      const start = col;
      while (col < text.length && charClass(text[col]) === cls) col += 1;
      const end = col - 1;
      cells.push({ line: i + 1, col: start });
      // A one-character word is its own start and end; don't emit it twice.
      if (end !== start) cells.push({ line: i + 1, col: end });
    }
  }
  return cells;
}

// The cells reachable by W/B/E. Unlike w/b/e these split on whitespace only,
// so `user.name` is a single WORD with just two boundaries.
export function bigWordBoundaryCells(lines) {
  const cells = [];
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i];
    let col = 0;
    while (col < text.length) {
      if (/\s/.test(text[col])) {
        col += 1;
        continue;
      }
      const start = col;
      while (col < text.length && !/\s/.test(text[col])) col += 1;
      const end = col - 1;
      cells.push({ line: i + 1, col: start });
      if (end !== start) cells.push({ line: i + 1, col: end });
    }
  }
  return cells;
}

// Column of the first non-blank character, or -1 for a blank line.
function firstNonBlank(text) {
  const idx = text.search(/\S/);
  return idx;
}

// The cells reachable by 0, ^ and $: column zero, the first non-blank
// character, and the last character of each line. These coincide on
// unindented or one-character lines, so duplicates are collapsed.
export function lineEndCells(lines) {
  const cells = [];
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i];
    if (firstNonBlank(text) === -1) continue; // blank line: nothing to hit
    const cols = new Set([0, firstNonBlank(text), text.length - 1]);
    for (const col of [...cols].sort((a, b) => a - b)) {
      cells.push({ line: i + 1, col });
    }
  }
  return cells;
}

// One cell per non-blank line, at its first non-blank character — where a
// line jump (gg, G, 5j, :42) leaves the cursor.
export function lineStartCells(lines) {
  const cells = [];
  for (let i = 0; i < lines.length; i++) {
    const col = firstNonBlank(lines[i]);
    if (col === -1) continue;
    cells.push({ line: i + 1, col });
  }
  return cells;
}

// The first non-blank line of each paragraph block, i.e. where { and } land.
export function paragraphBoundaryCells(lines) {
  const cells = [];
  let inBlock = false;
  for (let i = 0; i < lines.length; i++) {
    const col = firstNonBlank(lines[i]);
    if (col === -1) {
      inBlock = false;
      continue;
    }
    if (!inBlock) {
      cells.push({ line: i + 1, col });
      inBlock = true;
    }
  }
  return cells;
}

// The cells reachable by f/t/F/T. These search within the current line only,
// so a character is findable when it occurs more than once on its line — the
// later occurrences are what you can jump to. Whitespace is excluded: it is
// a poor find target and vim users never search for it.
export function findableCells(lines) {
  const cells = [];
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i];
    const counts = new Map();
    for (const ch of text) {
      if (/\s/.test(ch)) continue;
      counts.set(ch, (counts.get(ch) || 0) + 1);
    }
    const seen = new Map();
    for (let col = 0; col < text.length; col++) {
      const ch = text[col];
      if (/\s/.test(ch)) continue;
      const n = (seen.get(ch) || 0) + 1;
      seen.set(ch, n);
      // The first occurrence is where you would already be sitting; only
      // later ones are reachable by searching forward from the line start.
      if (counts.get(ch) > 1 && n > 1) cells.push({ line: i + 1, col });
    }
  }
  return cells;
}

// The first character of every occurrence of the given terms — where /, n
// and * leave the cursor. Terms are matched literally.
export function searchMatchCells(lines, terms) {
  const cells = [];
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i];
    const cols = new Set();
    for (const term of terms) {
      if (!term) continue;
      let from = text.indexOf(term);
      while (from !== -1) {
        cols.add(from);
        from = text.indexOf(term, from + 1);
      }
    }
    for (const col of [...cols].sort((a, b) => a - b)) {
      cells.push({ line: i + 1, col });
    }
  }
  return cells;
}

// Pick a target uniformly from the candidate cells, never the cursor cell.
// `eligibleCells` lets a lesson restrict targets to what its allowed keys can
// actually reach; it defaults to every character cell.
export function pickTargetCell(lines, cursorCell, rng, eligibleCells = allCharacterCells) {
  const eligible = eligibleCells(lines).filter((cell) => !sameCell(cell, cursorCell));
  if (eligible.length === 0) return null;
  const idx = Math.floor(rng() * eligible.length);
  return eligible[Math.min(idx, eligible.length - 1)];
}
