import { lineStartCells } from '../playground/cell.js';

export default {
  meta: {
    slug: 'absolute-line-jumps',
    title: 'Absolute Line Jumps',
    category: 'Advanced Vertical Movement',
  },
  prose: `
    <h1>Absolute Line Jumps</h1>
    <p>Relative jumps need you to count. Absolute jumps don't care where you
    are — they go straight to a line by number, or to the ends of the file.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>gg</kbd><span>first line</span></div>
      <div class="finger"><kbd>G</kbd><span>last line</span></div>
      <div class="finger"><kbd>42G</kbd><span>line 42</span></div>
    </div>

    <p><kbd>gg</kbd> and <kbd>G</kbd> are the two you'll use constantly: top of
    file, bottom of file, from anywhere, no counting. Prefix <kbd>G</kbd> with
    a number to land on that exact line — which is how you jump to the line in
    a stack trace.</p>

    <p><strong>Your turn.</strong> Targets sit at the start of a line. The line
    numbers are shown in the gutter on the left.</p>
  `,
  challenge: {
    sample: [
      "export class Queue {",
      "  constructor() {",
      "    this.items = [];",
      "  }",
      "",
      "  push(item) {",
      "    this.items.push(item);",
      "    return this;",
      "  }",
      "",
      "  pop() {",
      "    return this.items.shift();",
      "  }",
      "",
      "  get size() {",
      "    return this.items.length;",
      "  }",
      "}",
      "",
    ].join('\n'),
    allowedKeys: ['g', 'G', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    targetCount: 8,
    eligibleCells: lineStartCells,
  },
  whyBlocks: `
    <div class="why">
      <h3>Why <kbd>gg</kbd> twice?</h3>
      <p><kbd>g</kbd> alone is a prefix for a whole family of commands
      (<code>gu</code> lowercases, <code>gJ</code> joins lines), so it waits
      for a second key. <kbd>gg</kbd> is simply the "go to top" member of that
      family.</p>
    </div>
    <div class="why">
      <h3>Jumping back where you came from</h3>
      <p><kbd>Ctrl-o</kbd> returns to your previous position, and
      <kbd>Ctrl-i</kbd> goes forward again. After a <kbd>G</kbd> across a long
      file, <kbd>Ctrl-o</kbd> is how you get back without hunting.</p>
    </div>
  `,
};
