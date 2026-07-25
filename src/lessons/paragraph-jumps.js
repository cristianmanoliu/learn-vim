import { paragraphBoundaryCells } from '../playground/cell.js';

export default {
  meta: {
    slug: 'paragraph-jumps',
    title: 'Paragraph Jumps',
    category: 'Advanced Vertical Movement',
  },
  prose: `
    <h1>Paragraph Jumps</h1>
    <p>Code comes in blocks separated by blank lines. <kbd>{</kbd> and
    <kbd>}</kbd> hop between them, which is usually what "next function" or
    "previous section" really means.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>}</kbd><span>next blank line</span></div>
      <div class="finger"><kbd>{</kbd><span>previous blank line</span></div>
    </div>

    <p>Strictly, these move to the next or previous <em>empty</em> line. In
    well-spaced code that lands you neatly between blocks — no counting, no
    matter how long each block is.</p>

    <p><strong>Your turn.</strong> Targets sit at the start of each block. Land
    on the blank line with <kbd>}</kbd>, then <kbd>j</kbd> onto the code.</p>
  `,
  challenge: {
    // Blocks are the targets here, so the sample needs plenty of them —
    // paragraph jumping is coarse by nature and one block yields one cell.
    sample: [
      "const DEFAULTS = {",
      "  retries: 3,",
      "  timeout: 5000,",
      "};",
      "",
      "function withRetry(fn) {",
      "  let last;",
      "  for (let i = 0; i < DEFAULTS.retries; i++) {",
      "    try { return fn(); } catch (e) { last = e; }",
      "  }",
      "  throw last;",
      "}",
      "",
      "function delay(ms) {",
      "  return new Promise((r) => setTimeout(r, ms));",
      "}",
      "",
      "function jitter(ms) {",
      "  return ms * (0.5 + Math.random());",
      "}",
      "",
      "async function backoff(attempt) {",
      "  await delay(jitter(2 ** attempt * 100));",
      "}",
      "",
      "function isRetryable(err) {",
      "  return err.code !== 'FATAL';",
      "}",
      "",
      "const logger = {",
      "  warn: (m) => console.warn(m),",
      "};",
      "",
      "export { withRetry, delay, backoff, DEFAULTS, logger };",
      "",
    ].join('\n'),
    allowedKeys: ['{', '}', 'j', 'k'],
    targetCount: 5,
    eligibleCells: paragraphBoundaryCells,
  },
  whyBlocks: `
    <div class="why">
      <h3>Why did <kbd>}</kbd> stop somewhere unexpected?</h3>
      <p>Because it looks for blank lines, not syntax. A blank line inside a
      long function is a paragraph break as far as vim is concerned. This is
      why generously spaced code is also faster to navigate.</p>
    </div>
    <div class="why">
      <h3>Paragraphs as text objects</h3>
      <p>The same idea powers <code>dap</code> ("delete a paragraph") and
      <code>vip</code> ("select inner paragraph"). Once you think in
      paragraphs, whole blocks become single operations.</p>
    </div>
  `,
};
