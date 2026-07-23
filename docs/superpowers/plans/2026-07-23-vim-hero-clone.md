# vim-hero Clone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local, from-scratch clone of vim-hero.com's interactive lesson experience — a Vim playground where the learner navigates a real code buffer with `hjkl` to hit green targets — proven end-to-end with one live "Basic Movement" lesson inside a full navigation shell.

**Architecture:** Static single-page app served by Vite. Vanilla JS for the shell and game logic; CodeMirror 6 + `@replit/codemirror-vim` for the editing engine. A lesson catalog (`src/lessons/index.js`) is the single source of truth for the sidebar and hash router. Each lesson supplies prose (HTML) and an optional `challenge` config; a `PlaygroundController` boots a CodeMirror view and wires four small units (editor, keygate, target, modeline) around it. No backend; completion state persists in `localStorage`.

**Tech Stack:** Vite 8, CodeMirror 6 (`@codemirror/view`, `@codemirror/state`, `@codemirror/lang-javascript`), `@replit/codemirror-vim` 6, vanilla JS + CSS. Node 26 / npm 11 present.

## Global Constraints

- Node ESM only — `package.json` has `"type": "module"`; all source files use `import`/`export`.
- Dependencies already installed at repo root `/Users/cristianmanoliu/Main/teach/vim-hero`: `vite@^8`, `codemirror@^6`, `@codemirror/view@^6`, `@codemirror/state@^6`, `@codemirror/lang-javascript@^6`, `@replit/codemirror-vim@^6`. Do not add others without cause.
- `@replit/codemirror-vim`'s `vim()` extension MUST be listed **before** any other keymap/basicSetup in the extensions array (documented requirement).
- All work happens under `/Users/cristianmanoliu/Main/teach/vim-hero/`. The git repo root is the parent `/Users/cristianmanoliu/Main/teach/`, so `git add` paths must be prefixed with `vim-hero/`.
- Verified `@replit/codemirror-vim` API (from installed `dist/index.d.ts`):
  - `import { vim, getCM } from '@replit/codemirror-vim'`
  - `getCM(view)` → `CodeMirror | null`
  - `getCM(view).on('vim-mode-change', fn)` and `.off(...)` for mode events
  - `getCM(view).state.vim` → `{ insertMode: boolean, visualMode: boolean, mode?: string }`
- Verified CodeMirror 6 API: `EditorView`, `EditorView.updateListener`, `EditorView.domEventHandlers`, `keymap` from `@codemirror/view`; `EditorState`, `StateField`, `StateEffect`, `Prec`, `RangeSetBuilder` from `@codemirror/state`; `Decoration` from `@codemirror/view`. Cursor position: `pos = view.state.selection.main.head`; `line = view.state.doc.lineAt(pos)`; 1-based `line.number`, 0-based column `pos - line.from`.
- Commit after every task. Commit messages end with the Co-Authored-By trailer already configured for this repo.

---

## File Structure

```
vim-hero/
├── package.json          # exists (deps + scripts)
├── vite.config.js        # Task 1
├── index.html            # Task 1  (app shell root + #app mount)
├── README.md             # Task 10
├── src/
│   ├── main.js           # Task 9  boot: router + sidebar + lesson render
│   ├── router.js         # Task 8  hash routing
│   ├── sidebar.js        # Task 7  left menu from catalog
│   ├── lesson.js         # Task 9  render one lesson (prose + playground mount)
│   ├── progress.js       # Task 6  localStorage completion state
│   ├── playground/
│   │   ├── cell.js        # Task 2  pure cursor-cell + hit-detection helpers
│   │   ├── editor.js      # Task 3  CodeMirror view factory + target decoration
│   │   ├── keygate.js     # Task 4  key allow-list + toast
│   │   ├── target.js      # Task 5  target-hitting game loop
│   │   ├── modeline.js    # Task 5  NORMAL/INSERT/VISUAL + progress readout
│   │   └── controller.js  # Task 6  PlaygroundController wiring the units
│   ├── lessons/
│   │   ├── index.js       # Task 7  ordered catalog (categories + lessons)
│   │   └── basic-movement.js # Task 9  the one live lesson (prose + challenge)
│   └── styles/
│       └── app.css        # Task 1 (base) + Task 9 (lesson/playground styling)
└── docs/superpowers/...   # spec + this plan
```

---

## Task 1: Project scaffold (Vite + shell + dev server)

**Files:**
- Create: `vite.config.js`
- Create: `index.html`
- Create: `src/main.js` (temporary boot stub, replaced in Task 9)
- Create: `src/styles/app.css` (base layout only; extended in Task 9)

**Interfaces:**
- Consumes: nothing.
- Produces: a running Vite dev server; `#app` DOM mount point; `src/main.js` as the module entry referenced by `index.html`.

- [ ] **Step 1: Write `vite.config.js`**

```javascript
import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  server: { open: false },
  build: { outDir: 'dist' },
});
```

- [ ] **Step 2: Write `index.html`**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>vim-hero (local)</title>
    <link rel="stylesheet" href="/src/styles/app.css" />
  </head>
  <body>
    <div id="app">
      <aside id="sidebar" class="sidebar"></aside>
      <main id="lesson" class="lesson-pane"></main>
    </div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

- [ ] **Step 3: Write base `src/styles/app.css`**

```css
:root {
  --bg: #0f1117;
  --panel: #171a21;
  --panel-2: #1e222b;
  --text: #d7dae0;
  --muted: #8a909c;
  --accent: #7ee787;
  --border: #2a2f3a;
  --danger: #ff6b6b;
}
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; }
body {
  background: var(--bg);
  color: var(--text);
  font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
#app { display: grid; grid-template-columns: 260px 1fr; height: 100vh; }
.sidebar {
  background: var(--panel);
  border-right: 1px solid var(--border);
  overflow-y: auto;
  padding: 16px 0;
}
.lesson-pane { overflow-y: auto; padding: 32px 40px; max-width: 900px; }
```

- [ ] **Step 4: Write temporary `src/main.js` boot stub**

```javascript
// Temporary boot stub — replaced by the real router in Task 9.
document.querySelector('#lesson').textContent = 'vim-hero booting…';
```

- [ ] **Step 5: Run the dev server and verify it serves**

Run: `npm run dev &` then `sleep 2 && curl -s http://localhost:5173/ | grep -q '<div id="app">' && echo SERVE_OK ; kill %1 2>/dev/null`
Expected: prints `SERVE_OK` (the shell HTML is served). Stop the server after.

- [ ] **Step 6: Commit**

```bash
git add vim-hero/vite.config.js vim-hero/index.html vim-hero/src/main.js vim-hero/src/styles/app.css vim-hero/package.json vim-hero/package-lock.json
git commit -m "Scaffold vim-hero Vite app shell"
```

---

## Task 2: Pure cell + hit-detection helpers (TDD)

These are the engine-agnostic pure functions the game relies on. Testing them in isolation de-risks the whole game loop.

**Files:**
- Create: `src/playground/cell.js`
- Create: `src/playground/cell.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `cellFromHead(doc, head)` → `{ line, col }` where `line` is 1-based, `col` is 0-based. `doc` is any object exposing `lineAt(pos) → { number, from }` (CodeMirror `Text`), `head` is a number.
  - `sameCell(a, b)` → boolean — true iff `a.line === b.line && a.col === b.col`.
  - `pickTargetCell(lines, cursorCell, rng)` → `{ line, col }` — chooses a random cell that (a) points at a real character (`col < lines[line-1].length`), (b) is not `cursorCell`. `lines` is an array of line strings; `rng` is a `() => number` in `[0,1)` (injectable for deterministic tests). Returns `null` if no eligible cell exists.

- [ ] **Step 1: Write the failing test `src/playground/cell.test.js`**

```javascript
import { describe, it, expect } from 'vitest';
import { cellFromHead, sameCell, pickTargetCell } from './cell.js';

// Minimal stand-in for CodeMirror's Text doc.
function fakeDoc(lines) {
  return {
    lineAt(pos) {
      let from = 0;
      for (let i = 0; i < lines.length; i++) {
        const end = from + lines[i].length; // no trailing newline counted
        if (pos <= end) return { number: i + 1, from };
        from = end + 1; // +1 for the newline separator
      }
      const last = lines.length - 1;
      return { number: lines.length, from: from - lines[last].length - 1 };
    },
  };
}

describe('cellFromHead', () => {
  it('maps a head offset to 1-based line and 0-based col', () => {
    const doc = fakeDoc(['abc', 'defg']);
    expect(cellFromHead(doc, 0)).toEqual({ line: 1, col: 0 });
    expect(cellFromHead(doc, 2)).toEqual({ line: 1, col: 2 });
    // 'abc\n' = offsets 0..3 ; line 2 starts at offset 4
    expect(cellFromHead(doc, 4)).toEqual({ line: 2, col: 0 });
    expect(cellFromHead(doc, 6)).toEqual({ line: 2, col: 2 });
  });
});

describe('sameCell', () => {
  it('is true only when line and col match', () => {
    expect(sameCell({ line: 2, col: 3 }, { line: 2, col: 3 })).toBe(true);
    expect(sameCell({ line: 2, col: 3 }, { line: 2, col: 4 })).toBe(false);
    expect(sameCell({ line: 1, col: 3 }, { line: 2, col: 3 })).toBe(false);
  });
});

describe('pickTargetCell', () => {
  const lines = ['abc', '', 'de'];
  it('never lands on an empty line and never on the cursor cell', () => {
    const cursor = { line: 1, col: 0 };
    for (let i = 0; i < 200; i++) {
      const c = pickTargetCell(lines, cursor, Math.random);
      expect(c).not.toBeNull();
      expect(lines[c.line - 1].length).toBeGreaterThan(c.col);
      expect(sameCell(c, cursor)).toBe(false);
    }
  });
  it('is deterministic given a fixed rng', () => {
    const rng = () => 0; // first eligible cell
    expect(pickTargetCell(lines, { line: 3, col: 1 }, rng)).toEqual({ line: 1, col: 0 });
  });
  it('returns null when no eligible cell exists', () => {
    expect(pickTargetCell([''], { line: 1, col: 0 }, () => 0)).toBeNull();
  });
});
```

- [ ] **Step 2: Add vitest and run the test to see it fail**

Run: `npm install --no-audit --no-fund -D vitest && npx vitest run src/playground/cell.test.js`
Expected: FAIL — `Cannot find module './cell.js'` / functions not defined.

- [ ] **Step 3: Add the `test` script to `package.json`**

Add to the `"scripts"` block: `"test": "vitest run"`.

- [ ] **Step 4: Write `src/playground/cell.js`**

```javascript
// Pure, engine-agnostic helpers for the target-hitting game.
// line is 1-based (matches CodeMirror), col is 0-based.

export function cellFromHead(doc, head) {
  const line = doc.lineAt(head);
  return { line: line.number, col: head - line.from };
}

export function sameCell(a, b) {
  return a.line === b.line && a.col === b.col;
}

// Enumerate every (line, col) that points at a real character and isn't the
// cursor cell, then pick one uniformly using the injected rng.
export function pickTargetCell(lines, cursorCell, rng) {
  const eligible = [];
  for (let i = 0; i < lines.length; i++) {
    for (let col = 0; col < lines[i].length; col++) {
      const cell = { line: i + 1, col };
      if (!sameCell(cell, cursorCell)) eligible.push(cell);
    }
  }
  if (eligible.length === 0) return null;
  const idx = Math.floor(rng() * eligible.length);
  return eligible[Math.min(idx, eligible.length - 1)];
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run src/playground/cell.test.js`
Expected: PASS — all three describe blocks green.

- [ ] **Step 6: Commit**

```bash
git add vim-hero/src/playground/cell.js vim-hero/src/playground/cell.test.js vim-hero/package.json vim-hero/package-lock.json
git commit -m "Add pure cell + target-selection helpers with tests"
```

---

## Task 3: CodeMirror editor factory + target decoration

**Files:**
- Create: `src/playground/editor.js`

**Interfaces:**
- Consumes: nothing from earlier tasks (uses CodeMirror packages directly).
- Produces:
  - `createEditor({ parent, doc, extraExtensions = [] })` → `EditorView`. Builds a view with `vim()` first, then JS language + line numbers + a target-decoration `StateField`, then `extraExtensions` (keygate/listeners get appended here by the controller). Read-only editing is NOT enforced — the keygate handles restrictions.
  - `setTargetEffect` — a `StateEffect` carrying `{ line, col } | null`. Dispatching it moves/clears the green target decoration.
  - `targetField` — the `StateField<DecorationSet>` (exported so it can be included once; `createEditor` already includes it).
  - `headToPos(view, line, col)` → number — converts a 1-based line / 0-based col to a document offset (clamped to the line length).

- [ ] **Step 1: Write `src/playground/editor.js`**

```javascript
import { EditorView, keymap, lineNumbers, Decoration } from '@codemirror/view';
import { EditorState, StateField, StateEffect } from '@codemirror/state';
import { defaultKeymap } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { vim } from '@replit/codemirror-vim';

// Effect that sets (or clears, with null) the current target cell.
export const setTargetEffect = StateEffect.define();

const targetMark = Decoration.mark({ class: 'cm-target' });

export function headToPos(view, line, col) {
  const doc = view.state.doc;
  const clampedLine = Math.max(1, Math.min(line, doc.lines));
  const l = doc.line(clampedLine);
  const clampedCol = Math.max(0, Math.min(col, l.length));
  return l.from + clampedCol;
}

// Holds the single-cell green target decoration.
export const targetField = StateField.define({
  create() {
    return Decoration.none;
  },
  update(deco, tr) {
    deco = deco.map(tr.changes);
    for (const e of tr.effects) {
      if (e.is(setTargetEffect)) {
        const cell = e.value;
        if (!cell) {
          deco = Decoration.none;
        } else {
          const from = headToPos({ state: tr.state }, cell.line, cell.col);
          deco = Decoration.set([targetMark.range(from, from + 1)]);
        }
      }
    }
    return deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

export function createEditor({ parent, doc, extraExtensions = [] }) {
  const state = EditorState.create({
    doc,
    extensions: [
      vim(), // MUST be first
      lineNumbers(),
      javascript(),
      targetField,
      keymap.of(defaultKeymap),
      EditorView.theme({
        '&': { height: '360px', fontSize: '14px' },
        '.cm-content': { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
        '.cm-target': {
          backgroundColor: 'rgba(126,231,135,0.35)',
          outline: '1px solid #7ee787',
          borderRadius: '2px',
        },
      }),
      ...extraExtensions,
    ],
  });
  return new EditorView({ state, parent });
}
```

Note: `@codemirror/commands` is a transitive dependency of `codemirror`; if the import fails at dev time, run `npm install @codemirror/commands` and add it under `vim-hero/`. Verify in Step 2.

- [ ] **Step 2: Verify the module and its imports resolve**

Create a throwaway probe and run it through Vite's module graph by importing it from the browser is heavy; instead check imports resolve under Node's ESM + the installed packages:

Run: `node --input-type=module -e "import('@codemirror/commands').then(m=>console.log('commands', typeof m.defaultKeymap)).catch(e=>{console.error(e.message);process.exit(1)})"`
Expected: prints `commands function`. If it errors with "Cannot find package", run `npm install --no-audit --no-fund @codemirror/commands` (installs under `vim-hero/`) and re-run.

- [ ] **Step 3: Smoke-check `createEditor` builds a view in a real browser context via a temporary harness**

Add a temporary block to `src/main.js` (will be overwritten in Task 9):

```javascript
import { createEditor } from './playground/editor.js';
const el = document.querySelector('#lesson');
el.innerHTML = '<div id="probe"></div>';
createEditor({
  parent: document.querySelector('#probe'),
  doc: "function setGreeting(g) {\n  return g;\n}\n",
});
```

Run: `npm run dev &` then `sleep 2 && curl -s http://localhost:5173/src/playground/editor.js | grep -q 'setTargetEffect' && echo MODULE_SERVED ; kill %1 2>/dev/null`
Expected: `MODULE_SERVED` (Vite transforms and serves the module without a syntax error). Manual visual check optional: open http://localhost:5173/ and confirm an editor with line numbers renders and `hjkl`/`i` behave as Vim.

- [ ] **Step 4: Revert the temporary `main.js` probe back to the boot stub**

```javascript
// Temporary boot stub — replaced by the real router in Task 9.
document.querySelector('#lesson').textContent = 'vim-hero booting…';
```

- [ ] **Step 5: Commit**

```bash
git add vim-hero/src/playground/editor.js vim-hero/src/main.js vim-hero/package.json vim-hero/package-lock.json
git commit -m "Add CodeMirror editor factory with target decoration field"
```

---

## Task 4: Key gate (allow-list + toast)

**Files:**
- Create: `src/playground/keygate.js`
- Create: `src/playground/keygate.test.js`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces:
  - `isKeyAllowed(event, allowedKeys)` → boolean (pure). Returns `true` when the key should reach Vim: always allows when `event` uses a modifier other than Shift (`ctrlKey/metaKey/altKey`), always allows control keys (`Escape`, `Enter`, `Tab`, `Backspace`, `Arrow*` are NOT auto-allowed — arrows are intentionally gated), and allows a single printable character only if its lowercase is in `allowedKeys`. `allowedKeys` is an array of lowercase single characters.
  - `keygate({ allowedKeys, onBlocked })` → a CodeMirror `Extension` (a `Prec.highest` `EditorView.domEventHandlers` for `keydown`) that calls `event.preventDefault()` + `onBlocked(key)` and returns `true` (handled) when a key is not allowed. `onBlocked(displayKey)` is called with the human-readable key name.

- [ ] **Step 1: Write the failing test `src/playground/keygate.test.js`**

```javascript
import { describe, it, expect } from 'vitest';
import { isKeyAllowed } from './keygate.js';

const allowed = ['h', 'j', 'k', 'l'];
const ev = (over) => ({ key: 'x', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...over });

describe('isKeyAllowed', () => {
  it('allows listed motion keys', () => {
    expect(isKeyAllowed(ev({ key: 'h' }), allowed)).toBe(true);
    expect(isKeyAllowed(ev({ key: 'l' }), allowed)).toBe(true);
  });
  it('blocks unlisted printable keys', () => {
    expect(isKeyAllowed(ev({ key: 'c' }), allowed)).toBe(false);
    expect(isKeyAllowed(ev({ key: 'x' }), allowed)).toBe(false);
    expect(isKeyAllowed(ev({ key: 'i' }), allowed)).toBe(false);
  });
  it('blocks arrow keys even though they are navigation', () => {
    expect(isKeyAllowed(ev({ key: 'ArrowLeft' }), allowed)).toBe(false);
  });
  it('always allows Escape and Enter (control keys)', () => {
    expect(isKeyAllowed(ev({ key: 'Escape' }), allowed)).toBe(true);
    expect(isKeyAllowed(ev({ key: 'Enter' }), allowed)).toBe(true);
  });
  it('allows anything with a non-shift modifier (browser shortcuts)', () => {
    expect(isKeyAllowed(ev({ key: 'r', metaKey: true }), allowed)).toBe(true);
    expect(isKeyAllowed(ev({ key: 'c', ctrlKey: true }), allowed)).toBe(true);
  });
  it('is case-insensitive against the allow-list', () => {
    expect(isKeyAllowed(ev({ key: 'H', shiftKey: true }), allowed)).toBe(true);
  });
});
```

- [ ] **Step 2: Run the test to see it fail**

Run: `npx vitest run src/playground/keygate.test.js`
Expected: FAIL — `isKeyAllowed` is not exported / module missing.

- [ ] **Step 3: Write `src/playground/keygate.js`**

```javascript
import { Prec } from '@codemirror/state';
import { EditorView } from '@codemirror/view';

const CONTROL_KEYS = new Set(['Escape', 'Enter', 'Tab', 'Backspace', 'Delete']);

export function isKeyAllowed(event, allowedKeys) {
  // Let real browser/OS shortcuts through (Cmd-R, Ctrl-C, Alt-…). Shift is not
  // a "shortcut" modifier here — Shift+key is still a normal keystroke.
  if (event.ctrlKey || event.metaKey || event.altKey) return true;
  if (CONTROL_KEYS.has(event.key)) return true;
  // Only single printable characters are gate-checked; multi-char keys like
  // ArrowLeft fall through to blocked (arrows are intentionally disallowed).
  if (event.key.length === 1) {
    return allowedKeys.includes(event.key.toLowerCase());
  }
  return false;
}

// Human-readable label for the blocked-key toast.
function displayKey(event) {
  if (event.key === ' ') return 'Space';
  if (event.key.length === 1) return event.key;
  return event.key; // ArrowLeft, etc.
}

export function keygate({ allowedKeys, onBlocked }) {
  return Prec.highest(
    EditorView.domEventHandlers({
      keydown(event) {
        if (isKeyAllowed(event, allowedKeys)) return false; // let Vim handle it
        event.preventDefault();
        if (onBlocked) onBlocked(displayKey(event));
        return true; // handled — stop propagation into Vim
      },
    })
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/playground/keygate.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add vim-hero/src/playground/keygate.js vim-hero/src/playground/keygate.test.js
git commit -m "Add key gate: allow-list check + blocked-key handler"
```

---

## Task 5: Target game loop + modeline

**Files:**
- Create: `src/playground/target.js`
- Create: `src/playground/target.test.js`
- Create: `src/playground/modeline.js`

**Interfaces:**
- Consumes: `sameCell`, `pickTargetCell` from `./cell.js`.
- Produces:
  - `createTargetGame({ getLines, getCursorCell, showTarget, onProgress, onComplete, targetCount = 15, rng = Math.random })` → `{ start(), handleCursorMove(), state() }`.
    - `getLines()` → array of line strings (current buffer).
    - `getCursorCell()` → `{ line, col }`.
    - `showTarget(cell | null)` — draws/clears the target decoration.
    - `onProgress(hits, targetCount)` — called after each hit and at start (hits=0).
    - `onComplete()` — called once when `hits === targetCount`.
    - `handleCursorMove()` — call on every cursor change; detects a hit and advances.
    - `state()` → `{ hits, targetCount, done, target }`.
  - `createModeline(parent)` → `{ setMode(mode), setProgress(hits, total), destroy() }`. Renders a status bar: a mode badge (`NORMAL`/`INSERT`/`VISUAL`) and a progress readout (`3 / 15 targets`). `mode` is one of `'normal'|'insert'|'visual'`.

- [ ] **Step 1: Write the failing test `src/playground/target.test.js`**

```javascript
import { describe, it, expect, vi } from 'vitest';
import { createTargetGame } from './target.js';

function harness(cursorSeq, opts = {}) {
  // cursorSeq: array of cursor cells returned successively by getCursorCell.
  let idx = 0;
  const shown = [];
  const progress = [];
  const onComplete = vi.fn();
  const game = createTargetGame({
    getLines: () => ['abcde', 'fghij'],
    getCursorCell: () => cursorSeq[Math.min(idx, cursorSeq.length - 1)],
    showTarget: (cell) => shown.push(cell),
    onProgress: (h, t) => progress.push([h, t]),
    onComplete,
    targetCount: opts.targetCount ?? 2,
    rng: opts.rng ?? (() => 0),
  });
  return { game, shown, progress, onComplete, advance: () => { idx++; } };
}

describe('createTargetGame', () => {
  it('spawns a first target on start and reports 0 progress', () => {
    const h = harness([{ line: 2, col: 4 }]);
    h.game.start();
    expect(h.shown[0]).not.toBeNull();
    expect(h.progress[0]).toEqual([0, 2]);
    expect(h.game.state().hits).toBe(0);
  });

  it('counts a hit when the cursor lands on the target and spawns the next', () => {
    // rng=()=>0 => target is first eligible non-cursor cell.
    // Start cursor at {2,4}; first target becomes {1,0}. Move cursor onto {1,0}.
    const h = harness([{ line: 2, col: 4 }, { line: 1, col: 0 }], { targetCount: 2 });
    h.game.start();
    const firstTarget = h.shown[0];
    expect(firstTarget).toEqual({ line: 1, col: 0 });
    h.advance(); // cursor now at {1,0} == target
    h.game.handleCursorMove();
    expect(h.game.state().hits).toBe(1);
    expect(h.shown.length).toBeGreaterThanOrEqual(2); // next target spawned
  });

  it('calls onComplete once after the final hit and clears the target', () => {
    const h = harness(
      [{ line: 2, col: 4 }, { line: 1, col: 0 }, { line: 1, col: 0 }],
      { targetCount: 1 }
    );
    h.game.start();
    h.advance();
    h.game.handleCursorMove();
    expect(h.game.state().done).toBe(true);
    expect(h.onComplete).toHaveBeenCalledTimes(1);
    // last showTarget call clears the target
    expect(h.shown[h.shown.length - 1]).toBeNull();
  });
});
```

- [ ] **Step 2: Run the test to see it fail**

Run: `npx vitest run src/playground/target.test.js`
Expected: FAIL — module/`createTargetGame` missing.

- [ ] **Step 3: Write `src/playground/target.js`**

```javascript
import { sameCell, pickTargetCell } from './cell.js';

export function createTargetGame({
  getLines,
  getCursorCell,
  showTarget,
  onProgress,
  onComplete,
  targetCount = 15,
  rng = Math.random,
}) {
  let hits = 0;
  let done = false;
  let target = null;

  function spawn() {
    const lines = getLines();
    const cursor = getCursorCell();
    target = pickTargetCell(lines, cursor, rng);
    showTarget(target);
  }

  function start() {
    hits = 0;
    done = false;
    if (onProgress) onProgress(hits, targetCount);
    spawn();
  }

  function handleCursorMove() {
    if (done || !target) return;
    if (sameCell(getCursorCell(), target)) {
      hits += 1;
      if (onProgress) onProgress(hits, targetCount);
      if (hits >= targetCount) {
        done = true;
        target = null;
        showTarget(null);
        if (onComplete) onComplete();
      } else {
        spawn();
      }
    }
  }

  function state() {
    return { hits, targetCount, done, target };
  }

  return { start, handleCursorMove, state };
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/playground/target.test.js`
Expected: PASS.

- [ ] **Step 5: Write `src/playground/modeline.js`**

```javascript
// Status bar under the editor: mode badge + target progress readout.
const LABEL = { normal: 'NORMAL', insert: 'INSERT', visual: 'VISUAL' };

export function createModeline(parent) {
  const bar = document.createElement('div');
  bar.className = 'cm-modeline';
  const badge = document.createElement('span');
  badge.className = 'cm-modeline-badge mode-normal';
  badge.textContent = 'NORMAL';
  const progress = document.createElement('span');
  progress.className = 'cm-modeline-progress';
  progress.textContent = '0 / 0 targets';
  bar.append(badge, progress);
  parent.appendChild(bar);

  return {
    setMode(mode) {
      badge.textContent = LABEL[mode] || 'NORMAL';
      badge.className = 'cm-modeline-badge mode-' + (mode || 'normal');
    },
    setProgress(hits, total) {
      progress.textContent = `${hits} / ${total} targets`;
    },
    destroy() {
      bar.remove();
    },
  };
}
```

- [ ] **Step 6: Commit**

```bash
git add vim-hero/src/playground/target.js vim-hero/src/playground/target.test.js vim-hero/src/playground/modeline.js
git commit -m "Add target-hitting game loop (tested) and modeline view"
```

---

## Task 6: Progress persistence + PlaygroundController

**Files:**
- Create: `src/progress.js`
- Create: `src/progress.test.js`
- Create: `src/playground/controller.js`

**Interfaces:**
- Consumes: `createEditor`, `setTargetEffect`, `headToPos` from `./editor.js`; `keygate` from `./keygate.js`; `createTargetGame` from `./target.js`; `createModeline` from `./modeline.js`; `cellFromHead` from `./cell.js`; `getCM` from `@replit/codemirror-vim`.
- Produces:
  - `isDone(slug)` → boolean; `markDone(slug)` → void. Backed by `localStorage` key `vimhero.progress` (a JSON object `{ [slug]: true }`). Accepts an injectable store for tests: `isDone(slug, store = localStorage)`, `markDone(slug, store = localStorage)`.
  - `mountPlayground({ parent, challenge, slug, onComplete })` → `{ destroy() }`. `challenge` is `{ sample, allowedKeys, targetCount }`. Boots the editor, wires keygate + game + modeline, marks the lesson done and calls `onComplete` when finished.

- [ ] **Step 1: Write the failing test `src/progress.test.js`**

```javascript
import { describe, it, expect } from 'vitest';
import { isDone, markDone } from './progress.js';

function memStore() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
  };
}

describe('progress', () => {
  it('is not done before marking', () => {
    const s = memStore();
    expect(isDone('basic-movement', s)).toBe(false);
  });
  it('persists a completed lesson', () => {
    const s = memStore();
    markDone('basic-movement', s);
    expect(isDone('basic-movement', s)).toBe(true);
    expect(isDone('other', s)).toBe(false);
  });
  it('survives a re-read from the same store (serialized JSON)', () => {
    const s = memStore();
    markDone('a', s);
    markDone('b', s);
    expect(isDone('a', s)).toBe(true);
    expect(isDone('b', s)).toBe(true);
  });
});
```

- [ ] **Step 2: Run the test to see it fail**

Run: `npx vitest run src/progress.test.js`
Expected: FAIL — module/functions missing.

- [ ] **Step 3: Write `src/progress.js`**

```javascript
const KEY = 'vimhero.progress';

function read(store) {
  try {
    return JSON.parse(store.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export function isDone(slug, store = localStorage) {
  return read(store)[slug] === true;
}

export function markDone(slug, store = localStorage) {
  const data = read(store);
  data[slug] = true;
  store.setItem(KEY, JSON.stringify(data));
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/progress.test.js`
Expected: PASS.

- [ ] **Step 5: Write `src/playground/controller.js`**

```javascript
import { getCM } from '@replit/codemirror-vim';
import { EditorView } from '@codemirror/view';
import { createEditor, setTargetEffect, headToPos } from './editor.js';
import { keygate } from './keygate.js';
import { createTargetGame } from './target.js';
import { createModeline } from './modeline.js';
import { cellFromHead } from './cell.js';
import { markDone } from '../progress.js';

// Read the current vim mode from the CM5-compat instance. Falls back to
// 'normal' if the vim state isn't available yet.
function readMode(view) {
  const cm = getCM(view);
  const vs = cm && cm.state && cm.state.vim;
  if (!vs) return 'normal';
  if (vs.insertMode) return 'insert';
  if (vs.visualMode) return 'visual';
  return 'normal';
}

export function mountPlayground({ parent, challenge, slug, onComplete }) {
  const wrap = document.createElement('div');
  wrap.className = 'playground';
  const editorHost = document.createElement('div');
  const toast = document.createElement('div');
  toast.className = 'keygate-toast';
  wrap.append(editorHost, toast);
  parent.appendChild(wrap);

  const modeline = createModeline(wrap);

  let toastTimer = null;
  function flashToast(key) {
    toast.textContent = `🚫 You can't use "${key}" yet.`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1200);
  }

  // Cursor-move listener drives the game; also refresh the mode badge.
  let game = null;
  const moveListener = EditorView.updateListener.of((update) => {
    if (update.selectionSet || update.docChanged) {
      modeline.setMode(readMode(view));
      if (game) game.handleCursorMove();
    }
  });

  const view = createEditor({
    parent: editorHost,
    doc: challenge.sample,
    extraExtensions: [
      keygate({ allowedKeys: challenge.allowedKeys, onBlocked: flashToast }),
      moveListener,
    ],
  });

  function currentCursorCell() {
    const head = view.state.selection.main.head;
    return cellFromHead(view.state.doc, head);
  }

  game = createTargetGame({
    getLines: () => {
      const lines = [];
      const doc = view.state.doc;
      for (let i = 1; i <= doc.lines; i++) lines.push(doc.line(i).text);
      return lines;
    },
    getCursorCell: currentCursorCell,
    showTarget: (cell) => {
      view.dispatch({ effects: setTargetEffect.of(cell) });
    },
    onProgress: (hits, total) => modeline.setProgress(hits, total),
    onComplete: () => {
      markDone(slug);
      wrap.classList.add('complete');
      if (onComplete) onComplete();
    },
    targetCount: challenge.targetCount,
  });

  // Also listen for explicit vim-mode-change events for immediate badge updates.
  const cm = getCM(view);
  const onVimMode = () => modeline.setMode(readMode(view));
  if (cm) cm.on('vim-mode-change', onVimMode);

  game.start();
  modeline.setMode(readMode(view));

  return {
    destroy() {
      clearTimeout(toastTimer);
      if (cm) cm.off('vim-mode-change', onVimMode);
      view.destroy();
      wrap.remove();
    },
  };
}
```

Note on `headToPos` import: it is imported for API completeness/consistency with `editor.js` but the controller relies on `setTargetEffect` which computes positions internally. If a linter flags the unused import, remove `headToPos` from the import line — do not add new logic.

- [ ] **Step 6: Verify the controller module resolves and builds under Vite**

Run: `npm run dev &` then `sleep 2 && curl -s http://localhost:5173/src/playground/controller.js | grep -q 'mountPlayground' && echo CONTROLLER_SERVED ; kill %1 2>/dev/null`
Expected: `CONTROLLER_SERVED`.

- [ ] **Step 7: Commit**

```bash
git add vim-hero/src/progress.js vim-hero/src/progress.test.js vim-hero/src/playground/controller.js
git commit -m "Add progress persistence and PlaygroundController wiring"
```

---

## Task 7: Lesson catalog + sidebar

**Files:**
- Create: `src/lessons/index.js`
- Create: `src/sidebar.js`
- Modify: `src/styles/app.css` (append sidebar styles)

**Interfaces:**
- Consumes: `isDone` from `../progress.js` (sidebar reads completion ✓).
- Produces:
  - `CATEGORIES` — ordered array `[{ name, lessons: [{ slug, title, live }] }]`. Only `basic-movement` has `live: true`.
  - `findLesson(slug)` → `{ slug, title, live } | null`.
  - `DEFAULT_SLUG` = `'basic-movement'`.
  - `renderSidebar({ parent, currentSlug, onNavigate })` → void. Renders categories and lesson links; live lessons are clickable (call `onNavigate(slug)`), non-live are dimmed and inert; the current lesson is highlighted; completed lessons show a ✓.

- [ ] **Step 1: Write `src/lessons/index.js`**

```javascript
// Single source of truth for the lesson map. Mirrors vim-hero's categories;
// only basic-movement is live in this v1 slice.
export const CATEGORIES = [
  { name: 'Basic Vim', lessons: [
    { slug: 'intro-to-modes', title: 'Intro to Modes', live: false },
    { slug: 'basic-movement', title: 'Basic Movement', live: true },
    { slug: 'moving-by-words', title: 'Moving by Words', live: false },
    { slug: 'insert-mode', title: 'Insert Mode', live: false },
  ]},
  { name: 'Insert Like a Pro', lessons: [
    { slug: 'insert-at-line-ends', title: 'Insert at Line Ends', live: false },
    { slug: 'opening-new-lines', title: 'Opening New Lines', live: false },
    { slug: 'making-small-edits', title: 'Making Small Edits', live: false },
  ]},
  { name: 'Essential Motions', lessons: [
    { slug: 'moving-by-WORDs', title: 'Moving by WORDs', live: false },
    { slug: 'moving-to-line-ends', title: 'Moving to Line Ends', live: false },
    { slug: 'finding-characters', title: 'Finding Characters', live: false },
  ]},
  { name: 'Basic Operators', lessons: [
    { slug: 'delete', title: 'Delete', live: false },
    { slug: 'change', title: 'Change', live: false },
    { slug: 'yank-and-paste', title: 'Yank and Paste', live: false },
  ]},
  { name: 'Advanced Vertical Movement', lessons: [
    { slug: 'relative-line-jumps', title: 'Relative Line Jumps', live: false },
    { slug: 'absolute-line-jumps', title: 'Absolute Line Jumps', live: false },
    { slug: 'paragraph-jumps', title: 'Paragraph Jumps', live: false },
    { slug: 'window-scrolls', title: 'Window Scrolls', live: false },
  ]},
  { name: 'Search', lessons: [
    { slug: 'search', title: 'Search', live: false },
    { slug: 'repeat-search', title: 'Repeat Search', live: false },
    { slug: 'quick-word-search', title: 'Quick Word Search', live: false },
  ]},
  { name: 'Text Objects — Bracket Pairs', lessons: [
    { slug: 'bracket-pairs', title: 'Bracket Pairs', live: false },
  ]},
  { name: 'Text Objects — Quotes', lessons: [
    { slug: 'quotes', title: 'Quotes', live: false },
  ]},
  { name: 'Text Objects — Words', lessons: [
    { slug: 'word-objects', title: 'Word Objects', live: false },
  ]},
  { name: 'Text Objects — Paragraphs', lessons: [
    { slug: 'paragraph-objects', title: 'Paragraph Objects', live: false },
  ]},
  { name: 'Text Objects — Mega Review', lessons: [
    { slug: 'mega-review', title: 'Mega Review', live: false },
  ]},
  { name: 'Visual Mode', lessons: [
    { slug: 'visual-selection', title: 'Visual Selection', live: false },
    { slug: 'visual-line-mode', title: 'Visual Line Mode', live: false },
  ]},
];

export const DEFAULT_SLUG = 'basic-movement';

export function findLesson(slug) {
  for (const cat of CATEGORIES) {
    const found = cat.lessons.find((l) => l.slug === slug);
    if (found) return found;
  }
  return null;
}
```

- [ ] **Step 2: Write `src/sidebar.js`**

```javascript
import { CATEGORIES } from './lessons/index.js';
import { isDone } from './progress.js';

export function renderSidebar({ parent, currentSlug, onNavigate }) {
  parent.innerHTML = '';
  const title = document.createElement('div');
  title.className = 'sidebar-title';
  title.textContent = 'vim-hero';
  parent.appendChild(title);

  for (const cat of CATEGORIES) {
    const group = document.createElement('div');
    group.className = 'sidebar-group';
    const h = document.createElement('div');
    h.className = 'sidebar-cat';
    h.textContent = cat.name;
    group.appendChild(h);

    for (const lesson of cat.lessons) {
      const item = document.createElement('button');
      item.className = 'sidebar-item';
      if (!lesson.live) item.classList.add('locked');
      if (lesson.slug === currentSlug) item.classList.add('active');
      item.disabled = !lesson.live;

      const label = document.createElement('span');
      label.textContent = lesson.title;
      item.appendChild(label);

      if (lesson.live && isDone(lesson.slug)) {
        const check = document.createElement('span');
        check.className = 'sidebar-check';
        check.textContent = '✓';
        item.appendChild(check);
      } else if (!lesson.live) {
        const soon = document.createElement('span');
        soon.className = 'sidebar-soon';
        soon.textContent = 'soon';
        item.appendChild(soon);
      }

      if (lesson.live) {
        item.addEventListener('click', () => onNavigate(lesson.slug));
      }
      group.appendChild(item);
    }
    parent.appendChild(group);
  }
}
```

- [ ] **Step 3: Append sidebar styles to `src/styles/app.css`**

```css
.sidebar-title {
  font-weight: 700; font-size: 18px; padding: 0 16px 12px;
  color: var(--accent); letter-spacing: 0.5px;
}
.sidebar-group { margin-bottom: 14px; }
.sidebar-cat {
  font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px;
  color: var(--muted); padding: 6px 16px;
}
.sidebar-item {
  display: flex; align-items: center; justify-content: space-between;
  width: 100%; background: none; border: 0; color: var(--text);
  font: inherit; text-align: left; padding: 6px 16px; cursor: pointer;
}
.sidebar-item:hover:not(:disabled) { background: var(--panel-2); }
.sidebar-item.active { background: var(--panel-2); color: var(--accent); border-left: 2px solid var(--accent); }
.sidebar-item.locked { color: var(--muted); cursor: default; }
.sidebar-check { color: var(--accent); }
.sidebar-soon { font-size: 10px; color: var(--muted); text-transform: uppercase; }
```

- [ ] **Step 4: Verify catalog integrity with a quick assertion**

Run: `node --input-type=module -e "import('./src/lessons/index.js').then(m=>{const live=m.CATEGORIES.flatMap(c=>c.lessons).filter(l=>l.live);if(live.length===1&&live[0].slug==='basic-movement'&&m.findLesson('basic-movement')&&!m.findLesson('nope')){console.log('CATALOG_OK')}else{console.error('bad catalog');process.exit(1)}})"`
Expected: prints `CATALOG_OK`.

- [ ] **Step 5: Commit**

```bash
git add vim-hero/src/lessons/index.js vim-hero/src/sidebar.js vim-hero/src/styles/app.css
git commit -m "Add lesson catalog and sidebar with locked/complete states"
```

---

## Task 8: Hash router

**Files:**
- Create: `src/router.js`
- Create: `src/router.test.js`

**Interfaces:**
- Consumes: `findLesson`, `DEFAULT_SLUG` from `./lessons/index.js`.
- Produces:
  - `parseSlug(hash)` → slug string (pure). Extracts `<slug>` from `#/lessons/<slug>`; returns `DEFAULT_SLUG` for empty/malformed hashes; returns `DEFAULT_SLUG` if the slug is unknown or not live.
  - `startRouter(onRoute)` → void. Calls `onRoute(slug)` immediately with the current hash and on every `hashchange`.
  - `navigate(slug)` → void. Sets `location.hash = '#/lessons/' + slug`.

- [ ] **Step 1: Write the failing test `src/router.test.js`**

```javascript
import { describe, it, expect } from 'vitest';
import { parseSlug } from './router.js';

describe('parseSlug', () => {
  it('extracts a live slug from a well-formed hash', () => {
    expect(parseSlug('#/lessons/basic-movement')).toBe('basic-movement');
  });
  it('falls back to the default for empty/garbage hashes', () => {
    expect(parseSlug('')).toBe('basic-movement');
    expect(parseSlug('#')).toBe('basic-movement');
    expect(parseSlug('#/nonsense')).toBe('basic-movement');
  });
  it('falls back to the default for unknown or non-live slugs', () => {
    expect(parseSlug('#/lessons/does-not-exist')).toBe('basic-movement');
    expect(parseSlug('#/lessons/intro-to-modes')).toBe('basic-movement'); // exists but not live
  });
});
```

- [ ] **Step 2: Run the test to see it fail**

Run: `npx vitest run src/router.test.js`
Expected: FAIL — `parseSlug` missing.

- [ ] **Step 3: Write `src/router.js`**

```javascript
import { findLesson, DEFAULT_SLUG } from './lessons/index.js';

export function parseSlug(hash) {
  const m = /^#\/lessons\/([^/]+)$/.exec(hash || '');
  if (!m) return DEFAULT_SLUG;
  const lesson = findLesson(m[1]);
  if (!lesson || !lesson.live) return DEFAULT_SLUG;
  return lesson.slug;
}

export function navigate(slug) {
  location.hash = '#/lessons/' + slug;
}

export function startRouter(onRoute) {
  const fire = () => onRoute(parseSlug(location.hash));
  window.addEventListener('hashchange', fire);
  fire();
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/router.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add vim-hero/src/router.js vim-hero/src/router.test.js
git commit -m "Add hash router with default/unknown-slug fallback"
```

---

## Task 9: The Basic Movement lesson + lesson renderer + real boot

**Files:**
- Create: `src/lessons/basic-movement.js`
- Create: `src/lesson.js`
- Modify: `src/main.js` (replace boot stub with real app)
- Modify: `src/styles/app.css` (append lesson + playground styles)

**Interfaces:**
- Consumes: `mountPlayground` from `./playground/controller.js`; `renderSidebar` from `./sidebar.js`; `startRouter`, `navigate` from `./router.js`; the lesson module's `{ meta, prose, challenge }`.
- Produces:
  - `basicMovement` (default export of `basic-movement.js`) → `{ meta: { slug, title, category }, prose: string, challenge: { sample, allowedKeys, targetCount } }`.
  - `renderLesson({ parent, lesson })` → `{ destroy() }`. Injects prose HTML, mounts the playground below it, returns a teardown handle. On playground boot failure, renders prose plus an inline error box (never a blank pane).
  - `LESSON_MODULES` map keyed by slug (in `lesson.js` or `main.js`) resolving a slug to its lesson module. For v1 it contains only `basic-movement`.

- [ ] **Step 1: Write `src/lessons/basic-movement.js`**

```javascript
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
```

- [ ] **Step 2: Write `src/lesson.js`**

```javascript
import { mountPlayground } from './playground/controller.js';

export function renderLesson({ parent, lesson }) {
  parent.innerHTML = '';
  const article = document.createElement('article');
  article.className = 'lesson';
  article.innerHTML = lesson.prose;
  parent.appendChild(article);

  let playground = null;
  const playHost = document.createElement('div');
  parent.appendChild(playHost);

  if (lesson.challenge) {
    try {
      playground = mountPlayground({
        parent: playHost,
        challenge: lesson.challenge,
        slug: lesson.meta.slug,
        onComplete: () => {
          const banner = document.createElement('div');
          banner.className = 'lesson-complete';
          banner.textContent = '🎉 Lesson complete — all targets hit!';
          playHost.appendChild(banner);
        },
      });
    } catch (err) {
      const errBox = document.createElement('div');
      errBox.className = 'lesson-error';
      errBox.textContent = 'The interactive playground failed to load: ' + err.message;
      playHost.appendChild(errBox);
    }
  }

  if (lesson.whyBlocks) {
    const why = document.createElement('div');
    why.innerHTML = lesson.whyBlocks;
    parent.appendChild(why);
  }

  return {
    destroy() {
      if (playground) playground.destroy();
    },
  };
}
```

- [ ] **Step 3: Replace `src/main.js` with the real boot**

```javascript
import './styles/app.css';
import { renderSidebar } from './sidebar.js';
import { startRouter, navigate } from './router.js';
import { renderLesson } from './lesson.js';
import basicMovement from './lessons/basic-movement.js';

const LESSON_MODULES = {
  'basic-movement': basicMovement,
};

const sidebarEl = document.querySelector('#sidebar');
const lessonEl = document.querySelector('#lesson');
let current = null;

function show(slug) {
  if (current) current.destroy();
  const lesson = LESSON_MODULES[slug];
  renderSidebar({ parent: sidebarEl, currentSlug: slug, onNavigate: navigate });
  current = renderLesson({ parent: lessonEl, lesson });
}

startRouter(show);
```

Note: `import './styles/app.css'` lets Vite bundle the CSS; the `<link>` in `index.html` also works in dev — keep both, they don't conflict. If a duplicate-styles warning appears, remove the `<link>` from `index.html` and rely on the JS import.

- [ ] **Step 4: Append lesson + playground styles to `src/styles/app.css`**

```css
.lesson h1 { margin-top: 0; }
.lesson kbd {
  background: var(--panel-2); border: 1px solid var(--border);
  border-radius: 4px; padding: 1px 6px; font-family: ui-monospace, monospace;
  font-size: 0.9em;
}
.finger-diagram { display: flex; gap: 12px; margin: 16px 0; }
.finger {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  background: var(--panel); border: 1px solid var(--border);
  border-radius: 8px; padding: 10px 16px;
}
.finger span { font-size: 11px; color: var(--muted); }
.playground {
  margin: 20px 0; border: 1px solid var(--border); border-radius: 8px;
  overflow: hidden; position: relative;
}
.playground.complete { border-color: var(--accent); }
.cm-modeline {
  display: flex; align-items: center; gap: 16px;
  background: var(--panel-2); border-top: 1px solid var(--border);
  padding: 6px 12px; font-family: ui-monospace, monospace; font-size: 12px;
}
.cm-modeline-badge {
  font-weight: 700; padding: 2px 8px; border-radius: 4px;
  background: #2b3550; color: #9db4ff;
}
.cm-modeline-badge.mode-insert { background: #103326; color: var(--accent); }
.cm-modeline-badge.mode-visual { background: #3a2b12; color: #ffcf6b; }
.cm-modeline-progress { color: var(--muted); }
.keygate-toast {
  position: absolute; top: 10px; right: 10px;
  background: var(--danger); color: #1a0000; font-weight: 600;
  padding: 6px 12px; border-radius: 6px; font-size: 13px;
  opacity: 0; transform: translateY(-6px); transition: opacity .12s, transform .12s;
  pointer-events: none;
}
.keygate-toast.show { opacity: 1; transform: translateY(0); }
.why {
  background: var(--panel); border: 1px solid var(--border);
  border-left: 3px solid var(--accent); border-radius: 6px;
  padding: 12px 16px; margin: 16px 0;
}
.why h3 { margin: 0 0 6px; font-size: 15px; }
.lesson-complete {
  margin: 12px 0; padding: 10px 14px; border-radius: 6px;
  background: #103326; color: var(--accent); font-weight: 600;
}
.lesson-error {
  margin: 12px 0; padding: 10px 14px; border-radius: 6px;
  background: #3a1414; color: var(--danger);
}
```

- [ ] **Step 5: Full manual verification in the browser**

Run: `npm run dev`
Then open `http://localhost:5173/` and verify:
  1. Sidebar shows all categories; only **Basic Movement** is clickable, others dimmed with "soon".
  2. The lesson prose + finger diagram render; the CodeMirror editor shows the JS sample with line numbers and a green target cell.
  3. Pressing `h`/`j`/`k`/`l` moves the cursor (Vim normal mode); the mode badge reads `NORMAL`.
  4. Pressing `c`, `x`, `i`, or an arrow key does NOT edit/move and flashes the `🚫 You can't use "…" yet.` toast. (`i` blocked means the badge stays `NORMAL` — expected for this lesson.)
  5. Landing the cursor on the green cell increments the counter and spawns a new target.
  6. After 15 hits, the completion banner appears and the sidebar shows a ✓ (reload the page — ✓ persists via localStorage).
Stop the server when done (Ctrl-C).

- [ ] **Step 6: Run the whole unit test suite**

Run: `npm test`
Expected: all tests from Tasks 2, 4, 5, 6, 8 PASS.

- [ ] **Step 7: Commit**

```bash
git add vim-hero/src/lessons/basic-movement.js vim-hero/src/lesson.js vim-hero/src/main.js vim-hero/src/styles/app.css
git commit -m "Add Basic Movement lesson, renderer, and real app boot"
```

---

## Task 10: Production build check + README

**Files:**
- Create: `README.md`

**Interfaces:**
- Consumes: everything (verifies the whole app builds).
- Produces: a documented run/build workflow; a verified static bundle.

- [ ] **Step 1: Verify the production build succeeds**

Run: `npm run build`
Expected: Vite completes without errors and writes `dist/` (an `index.html` + hashed JS/CSS assets). If the build fails on an unused import (e.g. `headToPos` in `controller.js`), remove that single unused import and rebuild.

- [ ] **Step 2: Verify the built bundle serves**

Run: `npm run preview &` then `sleep 2 && curl -s http://localhost:4173/ | grep -q '<div id="app">' && echo BUILD_SERVE_OK ; kill %1 2>/dev/null`
Expected: `BUILD_SERVE_OK`.

- [ ] **Step 3: Write `README.md`**

```markdown
# vim-hero (local)

A local, from-scratch clone of [vim-hero.com](https://www.vim-hero.com)'s
interactive Vim lessons. Navigate a real code buffer with `hjkl` to hit green
targets, with live mode readout and key-gating — built on CodeMirror 6 +
`@replit/codemirror-vim`.

## Run

```bash
npm install      # first time only
npm run dev      # dev server at http://localhost:5173
```

Open the URL and start with **Basic Movement** (the one live lesson in this v1).

## Build

```bash
npm run build    # static bundle in dist/
npm run preview  # serve the built bundle
```

## Test

```bash
npm test         # vitest unit tests (pure game/router/progress logic)
```

## How it's built

- `src/lessons/index.js` — the lesson catalog (single source of truth for the
  sidebar and router). Add a lesson by adding an entry and a lesson module.
- `src/playground/` — the game engine: `editor.js` (CodeMirror factory +
  target decoration), `keygate.js` (allow-list + toast), `target.js` (the
  hit-the-target loop), `modeline.js` (mode + progress bar), `controller.js`
  (wires them together).
- A lesson module exports `{ meta, prose, challenge }`; `challenge` is
  `{ sample, allowedKeys, targetCount }`. Untimed today; the game loop accepts
  scoring hooks so a timed mode can be added without rework.

## Scope

This is a v1 vertical slice: the full engine + navigation shell, proven with one
live lesson. All other categories appear in the sidebar as "coming soon."
```

- [ ] **Step 4: Commit**

```bash
git add vim-hero/README.md
git commit -m "Add README and verify production build"
```

---

## Self-Review Notes

**Spec coverage:** Architecture (Task 1 scaffold, Task 9 boot) · CodeMirror+vim engine (Task 3) · keygate/toast (Task 4) · target game untimed with scoring hooks (Task 5) · modeline mode badge (Task 5, controller reads `getCM().state.vim`) · progress localStorage + ✓ (Task 6/7) · sidebar full category map with live/locked (Task 7) · hash router with fallback (Task 8) · the Basic Movement lesson with the `setGreeting` sample, finger diagram, and both "why" blocks (Task 9) · error handling: prose-still-renders + inline error box (Task 9 renderLesson) + unknown-slug fallback (Task 8) · testing: pure logic unit-tested (Tasks 2/4/5/6/8), manual integration checks (Tasks 3/9) · build (Task 10). All spec sections map to a task.

**Placeholder scan:** No TBD/TODO. Every code step contains complete code; every run step has an exact command and expected output.

**Type consistency:** `setTargetEffect`/`targetField`/`headToPos` (editor.js) consumed consistently in controller.js. `createTargetGame` option names (`getLines`, `getCursorCell`, `showTarget`, `onProgress`, `onComplete`, `targetCount`, `rng`) match between Task 5 definition and Task 6 usage. `cellFromHead`/`sameCell`/`pickTargetCell` signatures match across Tasks 2, 5, 6. `isDone`/`markDone` injectable-store signature matches across Tasks 6, 7. `parseSlug`/`startRouter`/`navigate` match across Tasks 8, 9. `renderSidebar`/`renderLesson`/`mountPlayground` object-arg shapes consistent between definition and call sites.
