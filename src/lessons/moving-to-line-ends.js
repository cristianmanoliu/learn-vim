import { lineEndCells } from '../playground/cell.js';

export default {
  meta: {
    slug: 'moving-to-line-ends',
    title: 'Moving to Line Ends',
    category: 'Essential Motions',
  },
  prose: `
    <h1>Moving to Line Ends</h1>
    <p>Word motions walk. These three teleport you to the edges of a line.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>0</kbd><span>column zero</span></div>
      <div class="finger"><kbd>^</kbd><span>first non-blank</span></div>
      <div class="finger"><kbd>$</kbd><span>end of line</span></div>
    </div>

    <p><kbd>0</kbd> goes to the very first column, indentation included.
    <kbd>^</kbd> stops at the first character that isn't a space — usually
    where the code actually begins. On an unindented line they land in the
    same place; on indented code they don't, and <kbd>^</kbd> is almost
    always the one you want.</p>

    <p><strong>Your turn.</strong> Targets sit at line starts, first non-blank
    characters, and line ends. Use <kbd>j</kbd> <kbd>k</kbd> to change lines.</p>
  `,
  challenge: {
    sample: [
      "function formatUser(user) {",
      "  const parts = [];",
      "    if (user.title) {",
      "      parts.push(user.title);",
      "    }",
      "  parts.push(user.name);",
      "  return parts.join(' ');",
      "}",
      "",
    ].join('\n'),
    allowedKeys: ['0', '^', '$', 'j', 'k'],
    targetCount: 10,
    eligibleCells: lineEndCells,
  },
  whyBlocks: `
    <div class="why">
      <h3><kbd>0</kbd> or <kbd>^</kbd>?</h3>
      <p>Reach for <kbd>^</kbd> by default — in indented code it puts you on
      the first real character instead of stranding you in the whitespace.
      <kbd>0</kbd> earns its keep when you want to edit the indentation
      itself.</p>
    </div>
    <div class="why">
      <h3>Why is <kbd>$</kbd> worth the shift key?</h3>
      <p>It pairs with operators later: <code>d$</code> deletes to the end of
      the line, <code>c$</code> changes it. Learning <kbd>$</kbd> as a motion
      now means those combinations cost you nothing to learn later.</p>
    </div>
  `,
};
