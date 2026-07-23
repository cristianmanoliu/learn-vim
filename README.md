# learn-vim

An interactive, browser-based Vim trainer. Navigate a real code buffer with
`hjkl` to hit green targets, with live mode readout and key-gating — built on
CodeMirror 6 + `@replit/codemirror-vim`.

> Inspired by [vim-hero.com](https://www.vim-hero.com). The lesson structure and
> the target-hitting practice mechanic are modeled on that site; the
> implementation here is independent.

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
