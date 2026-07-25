# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev              # vite dev server at http://localhost:5173
npm run build            # static bundle in dist/
npm run preview          # serve the built bundle
npm test                 # vitest, single run
npx vitest run src/playground/target.test.js   # one test file
npx vitest run -t "spawns"                     # one test by name
```

There is no linter or formatter configured.

## Architecture

Vanilla ES modules + Vite, no framework. The editor is CodeMirror 6 with
`@replit/codemirror-vim`. There is no build-time module registry: adding a
lesson means both an entry in `src/lessons/index.js` **and** an import + map
entry in `LESSON_MODULES` in `src/main.js`.

Boot path: `main.js` → `startRouter` (hash routes `#/lessons/<slug>`) →
`renderSidebar` + `renderLesson` → `mountPlayground`.

**Lesson module shape** (`src/lessons/basic-movement.js` is the reference):
`{ meta: {slug,title,category}, prose: html, challenge: {sample, allowedKeys,
targetCount}, whyBlocks?: html }`. `prose`/`whyBlocks` are raw HTML strings
injected via `innerHTML` — they are authored content, not user input.
`challenge` is optional; a lesson without one renders as prose only.

**`src/lessons/index.js` is the single source of truth** for the sidebar *and*
the router. Every lesson has a `live` flag; `parseSlug` falls back to
`DEFAULT_SLUG` for unknown or non-live slugs, so most catalog entries are
"coming soon" placeholders with no module behind them.

**Playground engine** (`src/playground/`) is split so the game logic stays pure
and unit-testable, with CodeMirror confined to `editor.js` and `controller.js`:

- `cell.js` — `{line (1-based), col (0-based)}` math and target selection;
  `pickTargetCell` takes an injected `rng` so tests can be deterministic.
- `target.js` — the hit-the-target loop as a pure state machine driven by
  `handleCursorMove()`; takes `getLines`/`getCursorCell`/`showTarget` callbacks
  and exposes `onProgress`/`onComplete` hooks (a timed mode can hang off these
  without reworking the loop).
- `keygate.js` — `Prec.highest` keydown handler that blocks any printable key
  not in the lesson's `allowedKeys` before Vim sees it. Ctrl/Meta/Alt combos
  pass through (real browser shortcuts); multi-char keys like `ArrowLeft` are
  deliberately blocked.
- `editor.js` — CodeMirror factory + the target-cell decoration (`setTargetEffect`).
- `modeline.js` — mode badge + progress bar.
- `controller.js` — wires the above; reads vim mode via `getCM(view).state.vim`
  and calls `markDone(slug)` on completion.

Progress is a `{slug: true}` blob in `localStorage` under `learnvim.progress`;
`progress.js` takes the store as an injectable arg for tests.

`docs/superpowers/` holds the original design spec and implementation plan.
