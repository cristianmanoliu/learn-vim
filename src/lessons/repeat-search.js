import { searchMatchCells } from '../playground/cell.js';

const TERMS = ['handler', 'event', 'listener'];

export default {
  meta: {
    slug: 'repeat-search',
    title: 'Repeat Search',
    category: 'Search',
  },
  prose: `
    <h1>Repeat Search</h1>
    <p>Retyping <kbd>/</kbd><code>handler</code><kbd>Enter</kbd> for every
    occurrence is wasted effort. Search once, then repeat.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>n</kbd><span>next match</span></div>
      <div class="finger"><kbd>N</kbd><span>previous match</span></div>
    </div>

    <p><kbd>n</kbd> jumps to the next occurrence of your last search,
    <kbd>N</kbd> back to the previous one. Together they let you walk every
    use of a name in a file — which is how you check what a change will
    affect before you make it.</p>

    <p><strong>Your turn.</strong> Search once for <code>handler</code>,
    <code>event</code> or <code>listener</code>, then use <kbd>n</kbd> and
    <kbd>N</kbd> to travel between the matches.</p>
  `,
  challenge: {
    sample: [
      "const listeners = new Map();",
      "",
      "export function on(event, handler) {",
      "  if (!listeners.has(event)) listeners.set(event, []);",
      "  listeners.get(event).push(handler);",
      "}",
      "",
      "export function off(event, handler) {",
      "  const handlers = listeners.get(event) || [];",
      "  listeners.set(event, handlers.filter((h) => h !== handler));",
      "}",
      "",
      "export function emit(event, payload) {",
      "  for (const handler of listeners.get(event) || []) handler(payload);",
      "}",
      "",
    ].join('\n'),
    allowedKeys: [
      '/', '?', 'n', 'N',
      'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
      'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
    ],
    targetCount: 12,
    eligibleCells: (lines) => searchMatchCells(lines, TERMS),
  },
  whyBlocks: `
    <div class="why">
      <h3>Which direction does <kbd>N</kbd> go?</h3>
      <p>Opposite to your original search. After <kbd>?</kbd> (backwards),
      <kbd>n</kbd> continues backwards and <kbd>N</kbd> goes forwards. It
      repeats the search as you asked for it, rather than being fixed to a
      compass direction.</p>
    </div>
    <div class="why">
      <h3>Keeping your place</h3>
      <p><code>:set hlsearch</code> keeps every match visible while you walk
      them with <kbd>n</kbd>, so you can see how many are left. Clear the
      highlight with <code>:noh</code> when you're finished.</p>
    </div>
  `,
};
