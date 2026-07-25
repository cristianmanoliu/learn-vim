import { searchMatchCells } from '../playground/cell.js';

const SAMPLE = [
  "function buildReport(records) {",
  "  const report = { total: 0, rows: [] };",
  "",
  "  for (const record of records) {",
  "    report.total += record.amount;",
  "    report.rows.push(format(record));",
  "  }",
  "",
  "  return report;",
  "}",
  "",
  "function format(record) {",
  "  return `${record.label}: ${record.amount}`;",
  "}",
  "",
];

// Identifiers that recur throughout the sample — the things worth searching for.
const TERMS = ['report', 'record', 'format', 'amount'];

export default {
  meta: {
    slug: 'search',
    title: 'Search',
    category: 'Search',
  },
  prose: `
    <h1>Search</h1>
    <p>Motions move you around what you can see. <kbd>/</kbd> moves you to
    whatever you can <em>name</em>, anywhere in the file.</p>

    <p>Press <kbd>/</kbd>, type a word, press <kbd>Enter</kbd>. The cursor
    jumps to the next occurrence. <kbd>?</kbd> does the same thing backwards.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>/word</kbd><span>search forward</span></div>
      <div class="finger"><kbd>?word</kbd><span>search backward</span></div>
      <div class="finger"><kbd>Enter</kbd><span>jump to match</span></div>
    </div>

    <p><strong>Your turn.</strong> Targets sit on occurrences of
    <code>report</code>, <code>record</code>, <code>format</code> and
    <code>amount</code>. Search for the word nearest your target rather than
    walking there.</p>
  `,
  challenge: {
    sample: SAMPLE.join('\n'),
    // The search prompt needs letters, / and ? to open it, and Enter to accept
    // (Enter is always allowed by the keygate as a control key).
    allowedKeys: [
      '/', '?', 'n', 'N',
      'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
      'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
    ],
    targetCount: 8,
    eligibleCells: (lines) => searchMatchCells(lines, TERMS),
  },
  whyBlocks: `
    <div class="why">
      <h3>Search is a motion</h3>
      <p>Because <kbd>/</kbd> is a motion, it composes with operators like any
      other. <code>d/foo</code> deletes everything from the cursor up to the
      next <code>foo</code> — often the most direct way to remove an awkward
      span of text.</p>
    </div>
    <div class="why">
      <h3>Turn on incremental search</h3>
      <p><code>:set incsearch</code> jumps as you type, and
      <code>:set hlsearch</code> highlights every match. Together they turn
      search into a way of <em>seeing</em> the file, not just moving through
      it.</p>
    </div>
  `,
};
