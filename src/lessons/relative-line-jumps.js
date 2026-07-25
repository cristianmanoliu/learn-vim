import { lineStartCells } from '../playground/cell.js';

export default {
  meta: {
    slug: 'relative-line-jumps',
    title: 'Relative Line Jumps',
    category: 'Advanced Vertical Movement',
  },
  prose: `
    <h1>Relative Line Jumps</h1>
    <p>Pressing <kbd>j</kbd> eight times to travel eight lines is the slow way.
    Prefix a motion with a <strong>count</strong> and it repeats:
    <kbd>8</kbd><kbd>j</kbd> moves down eight lines in one go.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>5j</kbd><span>down 5 lines</span></div>
      <div class="finger"><kbd>3k</kbd><span>up 3 lines</span></div>
      <div class="finger"><kbd>12j</kbd><span>down 12 lines</span></div>
    </div>

    <p>Counts work with <em>any</em> motion, not just <kbd>j</kbd> and
    <kbd>k</kbd> — <kbd>3</kbd><kbd>w</kbd> jumps three words forward. Learn
    the pattern once and it multiplies everything you already know.</p>

    <p><strong>Your turn.</strong> Each target sits at the start of a line.
    Count the distance, then jump it in one move.</p>
  `,
  challenge: {
    sample: [
      "import { readFile } from 'fs/promises';",
      "",
      "const CACHE = new Map();",
      "",
      "export async function load(name) {",
      "  if (CACHE.has(name)) {",
      "    return CACHE.get(name);",
      "  }",
      "  const raw = await readFile(name, 'utf8');",
      "  const parsed = JSON.parse(raw);",
      "  CACHE.set(name, parsed);",
      "  return parsed;",
      "}",
      "",
      "export function clear() {",
      "  CACHE.clear();",
      "}",
      "",
    ].join('\n'),
    allowedKeys: ['j', 'k', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    targetCount: 8,
    eligibleCells: lineStartCells,
  },
  whyBlocks: `
    <div class="why">
      <h3>How do I know how far to jump?</h3>
      <p>Turn on relative line numbers — <code>:set relativenumber</code> in
      your own vim. Every line then shows its distance from the cursor, so the
      count you need is displayed next to the line you want.</p>
    </div>
    <div class="why">
      <h3>Does the count work on other motions?</h3>
      <p>Yes, and that is the real lesson. <code>3w</code>, <code>2}</code>,
      <code>5l</code> all behave the way you would guess. Counts also apply to
      operators: <code>3dd</code> deletes three lines.</p>
    </div>
  `,
};
