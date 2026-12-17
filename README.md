# learn-vim

Interactive browser-based Vim trainer built with CodeMirror 6 and Vite.

**Purpose:** Practice Vim movement (`hjkl`) by hitting green targets in a real code buffer, with live mode readout and key-gating. Inspired by [vim-hero.com](https://www.vim-hero.com) (independent implementation).

## Quick Start

1. Install dependencies: `npm install`
2. Start the dev server: `npm run dev`
3. Open `http://localhost:5173` and start **Basic Movement**.

## Commands

- `npm run dev` — start the Vite dev server at `http://localhost:5173`.
- `npm test` — run Vitest unit tests for game, router, and progress logic.
- `npm run build` — build a static bundle into `dist/`.
- `npm run preview` — serve the built bundle locally.

## How It's Built

- `src/lessons/index.js` — lesson catalog driving the sidebar and router.
- `src/playground/` — game engine (`editor.js`, `keygate.js`, `target.js`, `modeline.js`, `controller.js`).
- Lesson modules export `{ meta, prose, challenge }` (`sample`, `allowedKeys`, `targetCount`).
- Built on CodeMirror 6 + `@replit/codemirror-vim`.
- Current scope: v1 vertical slice with one live lesson (**Basic Movement**); other categories appear as coming soon.
