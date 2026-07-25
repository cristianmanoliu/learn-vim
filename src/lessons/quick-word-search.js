import { searchMatchCells } from '../playground/cell.js';

const TERMS = ['session', 'token', 'expires'];

export default {
  meta: {
    slug: 'quick-word-search',
    title: 'Quick Word Search',
    category: 'Search',
  },
  prose: `
    <h1>Quick Word Search</h1>
    <p>Most searches are for the word already under your cursor. <kbd>*</kbd>
    does exactly that in one keystroke — no typing, no <kbd>Enter</kbd>.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>*</kbd><span>next use of this word</span></div>
      <div class="finger"><kbd>#</kbd><span>previous use</span></div>
      <div class="finger"><kbd>n</kbd><span>keep going</span></div>
    </div>

    <p>Put the cursor on a variable, press <kbd>*</kbd>, and you're on its next
    use. It's the fastest "where else is this used?" available, and it sets
    the search register — so <kbd>n</kbd> keeps walking from there.</p>

    <p><strong>Your turn.</strong> Land on a <code>session</code>,
    <code>token</code> or <code>expires</code>, then press <kbd>*</kbd> to
    chase it through the file.</p>
  `,
  challenge: {
    sample: [
      "function createSession(user) {",
      "  const token = randomToken();",
      "  const expires = Date.now() + TTL;",
      "  const session = { user, token, expires };",
      "  store.set(token, session);",
      "  return session;",
      "}",
      "",
      "function readSession(token) {",
      "  const session = store.get(token);",
      "  if (!session) return null;",
      "  if (session.expires < Date.now()) {",
      "    store.delete(token);",
      "    return null;",
      "  }",
      "  return session;",
      "}",
      "",
    ].join('\n'),
    allowedKeys: ['*', '#', 'n', 'N', 'w', 'b', 'j', 'k'],
    targetCount: 8,
    eligibleCells: (lines) => searchMatchCells(lines, TERMS),
  },
  whyBlocks: `
    <div class="why">
      <h3>Why <kbd>*</kbd> matches whole words only</h3>
      <p>It wraps your word in word boundaries, so <kbd>*</kbd> on
      <code>token</code> won't stop on <code>randomToken</code>. That is
      usually what you want; when it isn't, use <kbd>g*</kbd> for the loose
      version.</p>
    </div>
    <div class="why">
      <h3>A poor developer's "find usages"</h3>
      <p>Before reaching for an IDE, <kbd>*</kbd> followed by <kbd>n</kbd>
      answers "where else is this used?" in about a second, in any file, with
      no language server involved.</p>
    </div>
  `,
};
