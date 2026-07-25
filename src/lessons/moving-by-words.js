import { wordBoundaryCells } from '../playground/cell.js';

export default {
  meta: {
    slug: 'moving-by-words',
    title: 'Moving by Words',
    category: 'Basic Vim',
  },
  prose: `
    <h1>Moving by Words</h1>
    <p>Nudging one character at a time with <kbd>h</kbd> and <kbd>l</kbd> gets
    slow fast. Real Vim navigation moves in <em>words</em>: three keystrokes
    instead of thirty.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>w</kbd><span>next word start</span></div>
      <div class="finger"><kbd>b</kbd><span>previous word start</span></div>
      <div class="finger"><kbd>e</kbd><span>next word end</span></div>
    </div>

    <p>Vim also counts punctuation as its own word. In
    <code>element.innerText</code> there are three words —
    <code>element</code>, <code>.</code>, and <code>innerText</code> — so
    <kbd>w</kbd> stops at the dot on its way across.</p>

    <p><strong>Your turn.</strong> Every target sits on the start or the end of
    a word, so <kbd>w</kbd> <kbd>b</kbd> <kbd>e</kbd> can always reach it.
    Use <kbd>j</kbd> and <kbd>k</kbd> to change lines — but <kbd>h</kbd> and
    <kbd>l</kbd> are blocked, so move across each line by words. Complete 15
    targets.</p>
  `,
  challenge: {
    sample: [
      "// Word motions skip across text, not characters",
      "const user = { name: 'Ada', role: 'admin' };",
      "",
      "function describe(user) {",
      "  const label = user.name.toUpperCase();",
      "  return `${label} is an ${user.role}`;",
      "}",
      "",
      "describe(user);",
      "",
    ].join('\n'),
    // j/k are allowed so a learner can change lines directly instead of
    // mashing w to wrap. h/l stay blocked — they'd let you nudge onto a
    // target character-by-character and skip word motions entirely.
    allowedKeys: ['w', 'b', 'e', 'j', 'k'],
    targetCount: 15,
    // w/b/e can only land on word starts and ends — restrict targets to those
    // cells so every spawn is actually reachable.
    eligibleCells: wordBoundaryCells,
  },
  whyBlocks: `
    <div class="why">
      <h3>When do I use <kbd>e</kbd> instead of <kbd>w</kbd>?</h3>
      <p><kbd>w</kbd> lands you at the <em>start</em> of the next word,
      <kbd>e</kbd> at the <em>end</em> of it. <kbd>e</kbd> pairs well with
      operators later on — <code>de</code> deletes to the end of a word while
      leaving the following space intact.</p>
    </div>
    <div class="why">
      <h3>Why did <kbd>w</kbd> stop on a bracket?</h3>
      <p>Because punctuation is its own word. That feels fussy at first, but it
      is what lets you hop precisely onto a <code>(</code> or a <code>.</code>
      instead of overshooting to the next name.</p>
    </div>
  `,
};
