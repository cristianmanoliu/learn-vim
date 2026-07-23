// Pure, engine-agnostic helpers for the target-hitting game.
// line is 1-based (matches CodeMirror), col is 0-based.

export function cellFromHead(doc, head) {
  const line = doc.lineAt(head);
  return { line: line.number, col: head - line.from };
}

export function sameCell(a, b) {
  return a.line === b.line && a.col === b.col;
}

// Enumerate every (line, col) that points at a real character and isn't the
// cursor cell, then pick one uniformly using the injected rng.
export function pickTargetCell(lines, cursorCell, rng) {
  const eligible = [];
  for (let i = 0; i < lines.length; i++) {
    for (let col = 0; col < lines[i].length; col++) {
      const cell = { line: i + 1, col };
      if (!sameCell(cell, cursorCell)) eligible.push(cell);
    }
  }
  if (eligible.length === 0) return null;
  const idx = Math.floor(rng() * eligible.length);
  return eligible[Math.min(idx, eligible.length - 1)];
}
