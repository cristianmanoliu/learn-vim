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

// Pick a target uniformly from the candidate cells, never the cursor cell.
// `eligibleCells` lets a lesson restrict targets to what its allowed keys can
// actually reach; it defaults to every character cell.
export function pickTargetCell(lines, cursorCell, rng, eligibleCells = allCharacterCells) {
  const eligible = eligibleCells(lines).filter((cell) => !sameCell(cell, cursorCell));
  if (eligible.length === 0) return null;
  const idx = Math.floor(rng() * eligible.length);
  return eligible[Math.min(idx, eligible.length - 1)];
}
