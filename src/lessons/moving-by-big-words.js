// Filename deliberately differs from the slug (moving-by-WORDs): macOS
// filesystems are case-insensitive, so moving-by-WORDs.js and
// moving-by-words.js would collide. The registry keys off meta.slug, so the
// filename is free to disambiguate.
import { bigWordBoundaryCells } from '../playground/cell.js';

export default {
  meta: {
    slug: 'moving-by-WORDs',
    title: 'Moving by WORDs',
    category: 'Essential Motions',
  },
  prose: `
    <h1>Moving by WORDs</h1>
    <p>You already know <kbd>w</kbd> <kbd>b</kbd> <kbd>e</kbd>. Their uppercase
    twins <kbd>W</kbd> <kbd>B</kbd> <kbd>E</kbd> do the same job with a blunter
    definition of "word": a <strong>WORD</strong> is any run of non-whitespace.</p>

    <p>Punctuation stops <kbd>w</kbd> but not <kbd>W</kbd>. On a line like
    <code>user.profile.name</code>, <kbd>w</kbd> needs five presses to cross it
    while <kbd>W</kbd> clears the whole thing in one.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>W</kbd><span>next WORD start</span></div>
      <div class="finger"><kbd>B</kbd><span>previous WORD start</span></div>
      <div class="finger"><kbd>E</kbd><span>next WORD end</span></div>
    </div>

    <p><strong>Your turn.</strong> Targets sit on WORD starts and ends only.
    Lowercase <kbd>w</kbd> <kbd>b</kbd> <kbd>e</kbd> are blocked here — reach
    for the capitals. Use <kbd>j</kbd> <kbd>k</kbd> to change lines.</p>
  `,
  challenge: {
    sample: [
      "// A WORD is any run of non-whitespace characters",
      "const path = require('path');",
      "const config = require('./src/config/defaults.json');",
      "",
      "export function resolve(base, ...parts) {",
      "  return path.join(base, ...parts);",
      "}",
      "",
      "resolve(__dirname, 'assets', 'icons/logo.svg');",
      "",
    ].join('\n'),
    allowedKeys: ['W', 'B', 'E', 'j', 'k'],
    targetCount: 15,
    eligibleCells: bigWordBoundaryCells,
  },
  whyBlocks: `
    <div class="why">
      <h3>When is <kbd>W</kbd> better than <kbd>w</kbd>?</h3>
      <p>Any time you want to skip a whole path, URL, or dotted expression.
      <code>require('./src/config/defaults.json')</code> is a single WORD —
      one <kbd>W</kbd> jumps clean over it, while <kbd>w</kbd> stops at every
      slash, dot and quote along the way.</p>
    </div>
    <div class="why">
      <h3>So should I just always use <kbd>W</kbd>?</h3>
      <p>No — precision cuts both ways. When you need to land <em>inside</em> a
      dotted expression, say on <code>name</code> in
      <code>user.profile.name</code>, only <kbd>w</kbd> can stop there. Use the
      coarse motion to travel, the fine one to arrive.</p>
    </div>
  `,
};
