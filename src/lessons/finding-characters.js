import { findableCells } from '../playground/cell.js';

export default {
  meta: {
    slug: 'finding-characters',
    title: 'Finding Characters',
    category: 'Essential Motions',
  },
  prose: `
    <h1>Finding Characters</h1>
    <p>The fastest way across a line is usually to name where you're going.
    <kbd>f</kbd> means "find": press <kbd>f</kbd> then a character, and the
    cursor jumps to the next one on this line.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>f(</kbd><span>onto next (</span></div>
      <div class="finger"><kbd>t(</kbd><span>just before it</span></div>
      <div class="finger"><kbd>F(</kbd><span>backwards onto</span></div>
      <div class="finger"><kbd>;</kbd><span>repeat the find</span></div>
    </div>

    <p><kbd>t</kbd> ("till") stops one character short — the difference matters
    with operators, where <code>dt,</code> deletes up to but not including the
    comma. Capitals search backwards. If you overshoot, <kbd>;</kbd> repeats
    the search and <kbd>,</kbd> reverses it.</p>

    <p><strong>Your turn.</strong> Targets sit on characters that appear more
    than once on their line, so a find can always reach them. Type <kbd>f</kbd>
    followed by the character you're aiming at.</p>
  `,
  challenge: {
    sample: [
      "const totals = items.map((item) => item.price * item.qty);",
      "const shipping = totals.reduce((sum, n) => sum + n, 0);",
      "",
      "render({ totals, shipping, currency: 'EUR' });",
      "",
    ].join('\n'),
    // f/t/F/T plus the characters worth searching for on these lines, ; and ,
    // to repeat, and j/k to change lines.
    allowedKeys: [
      'f', 't', 'F', 'T', ';', ',', 'j', 'k',
      '(', ')', '{', '}', '.', '*', '+', ':', "'", '=', '>',
      'a', 'c', 'e', 'i', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 'u', 'y',
    ],
    targetCount: 12,
    eligibleCells: findableCells,
  },
  whyBlocks: `
    <div class="why">
      <h3><kbd>f</kbd> or <kbd>t</kbd>?</h3>
      <p>Use <kbd>f</kbd> to land <em>on</em> a character and <kbd>t</kbd> to
      stop <em>before</em> it. As a motion the difference looks trivial; paired
      with an operator it is everything — <code>ct)</code> changes an argument
      and leaves the bracket standing.</p>
    </div>
    <div class="why">
      <h3>Why does this beat holding <kbd>l</kbd>?</h3>
      <p>Because it is one deliberate move instead of a dozen approximate ones.
      Naming the destination also means you don't have to watch the cursor
      travel — you press two keys and you are there.</p>
    </div>
  `,
};
