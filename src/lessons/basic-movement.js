export default {
  meta: {
    slug: 'basic-movement',
    title: 'Basic Movement',
    category: 'Basic Vim',
  },
  prose: `
    <h1>Basic Movement</h1>
    <p>While in normal mode you have access to many powerful motions to help you
    navigate through code. Let's start with the basics: use the
    <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> keys to move one
    character in any direction.</p>

    <div class="finger-diagram">
      <div class="finger"><kbd>h</kbd><span>left · index</span></div>
      <div class="finger"><kbd>j</kbd><span>down · index</span></div>
      <div class="finger"><kbd>k</kbd><span>up · middle</span></div>
      <div class="finger"><kbd>l</kbd><span>right · ring</span></div>
    </div>

    <p><strong>Now it's your turn.</strong> Move your cursor to the green target.
    Make sure you're using the correct fingers. Complete 15 targets — no arrow
    keys, no mouse.</p>
  `,
  challenge: {
    sample: [
      "// Welcome to this interactive Vim Playground!",
      "// Try moving your cursor to the green target",
      "function setGreeting(greeting) {",
      "  const element = document.getElementById('greeting');",
      "  element.innerText = greeting;",
      "}",
      "",
      "setGreeting('Hello World!');",
      "",
    ].join('\n'),
    allowedKeys: ['h', 'j', 'k', 'l'],
    targetCount: 15,
  },
  whyBlocks: `
    <div class="why">
      <h3>Why not use the arrow keys?</h3>
      <p>Vim is about efficiency, which means keeping your hands on the home row.
      Arrow keys force your right hand completely off the home row — slow and
      wasteful once you build the habit.</p>
    </div>
    <div class="why">
      <h3>Where should I rest my fingers?</h3>
      <p>Rest your right-hand fingers on <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd>
      <kbd>;</kbd> and your left-hand fingers on <kbd>a</kbd> <kbd>s</kbd>
      <kbd>d</kbd> <kbd>f</kbd>. Your right index finger covers both
      <kbd>h</kbd> and <kbd>j</kbd>.</p>
    </div>
  `,
};
