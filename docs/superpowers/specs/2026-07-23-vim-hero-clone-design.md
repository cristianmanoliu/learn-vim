# vim-hero local clone — design spec

**Date:** 2026-07-23
**Status:** Approved design, pending spec review
**Scope:** One vertical slice — full interactive playground engine + game mechanics + navigation shell, proven with one complete "Basic Movement" lesson.

## Goal

Build a local, from-scratch clone of [vim-hero.com](https://www.vim-hero.com)'s
interactive lesson experience. The signature feature is an in-browser Vim
playground: a real editable code buffer where the learner presses actual Vim
keys, navigates with `hjkl`, and races to land the cursor on a green target.
The clone reproduces that experience for a single lesson end-to-end, with a
navigation shell that shows the full lesson map, so that adding further lessons
later is pure content work.

Non-goals for this slice: building every lesson, a timer/scoring system, a
backend, or user accounts.

## Key decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Vim engine | CodeMirror 6 + `@replit/codemirror-vim` | Faithful, near-complete Vim emulation without hand-writing a Vim engine. Game mechanics layer on top of CodeMirror state. |
| Lesson scope (v1) | One vertical slice: "Basic Movement" | Prove the engine + mechanics + shell once; the rest is content. |
| Tooling | Vite + npm | Natural fit for CodeMirror 6 (npm ES modules); dev server with HMR, static build. |
| UI layer | Vanilla JS (no framework) | Game logic is small; a framework would be overhead and reduce readability. CodeMirror is the only substantial dependency. |
| First challenge | Target-hitting, untimed | Same hit-the-target loop + key-gating as vim-hero, minus the timer/score. Challenge model is designed so a timed mode drops in later without rework. |

## Architecture

Static single-page app. No backend. Lessons are data; light progress state
lives in `localStorage`.

```
vim-hero/
├── package.json          # vite, codemirror deps
├── vite.config.js
├── index.html            # app shell (sidebar + lesson pane)
├── src/
│   ├── main.js           # boot: parse route, render sidebar + lesson
│   ├── sidebar.js        # left menu (categories → lessons) from lessons data
│   ├── router.js         # hash routing: #/lessons/<slug>
│   ├── lesson.js         # renders one lesson: prose + playground
│   ├── playground/
│   │   ├── controller.js # PlaygroundController: owns the CM view, wires units
│   │   ├── editor.js     # CodeMirror instance factory (vim + extensions)
│   │   ├── keygate.js    # blocks disallowed keys, emits "🚫 can't use X" toast
│   │   ├── target.js     # target-hitting game: spawn, detect hit, count
│   │   └── modeline.js   # NORMAL/INSERT indicator + progress readout
│   ├── lessons/
│   │   ├── index.js      # ordered catalog: categories + lesson metadata
│   │   └── basic-movement.js  # the one real lesson (prose + challenge config)
│   └── styles/
│       └── app.css       # sidebar, lesson layout, playground chrome, targets
└── README.md             # how to run
```

### Data flow

- `src/lessons/index.js` is the **single source of truth** for the lesson
  catalog. Both the sidebar and the router read from it.
- A lesson module exports `{ meta, prose, challenge }`:
  - `meta`: `{ slug, title, category }`
  - `prose`: an HTML string (intro, motion tables, "why" explainers, finger diagram)
  - `challenge`: `{ sample, allowedKeys, targetCount }` (optional; absent = prose-only lesson)
- `main.js` parses the hash route, renders the sidebar, and mounts the routed
  lesson. `lesson.js` injects the prose and, if a `challenge` is present, boots a
  `PlaygroundController` bound to that config.

## The playground engine

Four small, independent units plus a controller that owns the CodeMirror
`EditorView` and wires them together. The lesson hands the controller a
`challenge` config; the units never talk to lesson content directly.

### `editor.js`
Factory that builds a CodeMirror 6 `EditorView` with:
- the `vim()` extension from `@replit/codemirror-vim`
- a JavaScript language mode for syntax highlighting (matches vim-hero's sample)
- a line-number gutter
- the game's decoration field (for the target mark) and keygate handler installed

Exposes helpers the game needs:
- `getCursorCell()` → `{ line, col }` (0-based, both)
- `setCursor(line, col)`
- a subscription to cursor-position changes (via CodeMirror `updateListener`)

### `modeline.js`
Pure view. Reads CodeMirror's vim state to render the `NORMAL` / `INSERT` /
`VISUAL` badge (styled like vim-hero's bottom bar) and the progress readout
(`3 / 15 targets`). Game state in → DOM out; holds no state of its own.

### `keygate.js`
Implements the "🚫 you can't use c yet" mechanic. Given an allow-list of keys
for the lesson (e.g. `['h','j','k','l']`), it intercepts keydown **before**
CodeMirror's vim handler:
- allowed key → pass through
- disallowed key → swallow the event, flash a toast naming the blocked key

Installed as a `Prec.highest` handler so it wins over vim bindings. Navigation
and browser-essential keys (modifiers, Escape, etc.) are never gated.

### `target.js`
The game loop, engine-agnostic (takes a small interface: read cursor cell,
set/clear a decoration at a cell, subscribe to moves):
1. Pick a random cell `{ line, col }` in the buffer that is a real character
   position and is not the cursor's current cell; mark it with a green
   `Decoration.mark`.
2. On every cursor move, compare cursor cell to target cell.
3. On hit: increment count, clear the decoration, spawn the next target — until
   `targetCount` hits (default 15), then enter a "done" state.
4. No timer in v1. The loop accepts optional `onProgress` / scoring hooks so a
   timed mode can be added later without touching the loop.

### `controller.js`
`PlaygroundController` constructs the editor from the challenge's `sample`,
installs the keygate with `allowedKeys`, starts the target game with
`targetCount`, and mounts the modeline. On completion it marks the lesson done
in `localStorage`. Owns teardown so re-routing to another lesson cleans up.

### Known risk
`@replit/codemirror-vim` owns keyboard handling deep inside CodeMirror. The two
integration points most likely to need iteration against the real API are:
(1) intercepting keys *before* the vim handler for the gate, and (2) reading the
vim mode for the modeline. **Primary approach:** precise pre-vim interception
via a `Prec.highest` handler. **Fallback if that proves fragile:** a softer gate
— let the key through, detect and undo the resulting disallowed edit, and still
flash the toast. Build the precise version first; fall back only if needed.

## Navigation & content

### Sidebar (`sidebar.js`)
Renders the left menu from `lessons/index.js` using the same category list as the
real site:

- Basic Vim
- Insert Like a Pro
- Essential Motions
- Basic Operators
- Advanced Vertical Movement
- Search
- Text Objects — Bracket Pairs
- Text Objects — Quotes
- Text Objects — Words
- Text Objects — Paragraphs
- Text Objects — Mega Review
- Visual Mode

All categories are shown. Only **Basic Movement** (under Basic Vim) is a live
link in v1; every other entry renders dimmed as "coming soon." The active lesson
is highlighted. A completed lesson shows a ✓ (from `localStorage`).

### Router (`router.js`)
Hash-based: `#/lessons/<slug>`. The default/empty route redirects to
`#/lessons/basic-movement`. Clicking a live sidebar entry updates the hash and
re-renders the lesson pane. Clicks on "coming soon" entries are inert.

### The one real lesson (`lessons/basic-movement.js`)
Mirrors vim-hero's "Basic Movement" page:
- **Intro prose:** normal-mode motion framing, an `hjkl` finger diagram
  (HTML/CSS, styled like the site's pointer/middle/ring-finger callouts), and the
  "move your cursor to the green target" instruction.
- **Challenge:** `{ sample, allowedKeys: ['h','j','k','l'], targetCount: 15 }`, where
  `sample` is the JavaScript `setGreeting` snippet from vim-hero's own playground
  (a short function that reads a `greeting` element and sets its `innerText`,
  followed by a `setGreeting('Hello World!')` call) — long enough to give targets
  room to spread across lines and columns.
- **"Why" explainers below:** "Why not use the arrow keys?" and "Where should I
  rest my fingers?", matching the site's supporting content.

### Progress (light)
On completing `targetCount` targets, the lesson is marked done in `localStorage`;
the sidebar renders a ✓ for it. No accounts, no server.

## Error handling

- If CodeMirror fails to boot, the lesson prose still renders and the playground
  area shows an inline error instead of a blank page.
- Routing to an unknown or non-live slug falls back to the default lesson.

## Testing

UI- and integration-heavy, so verification is primarily manual against the Vite
dev server:
- move the cursor to targets and confirm hit detection + counter advance
- confirm the gate blocks disallowed keys (e.g. `c`, `x`, arrow keys) with the toast
- confirm the mode badge tracks NORMAL/INSERT/VISUAL
- confirm completion marks the lesson done and shows the ✓

Pure logic is kept in small, isolatable functions — target-cell selection, hit
detection (cell equality), and allow-list checks — that can be smoke-tested
independently. No heavy test harness for this v1 slice; revisit if scope grows.

## Definition of done (v1)

- `npm install && npm run dev` serves the app.
- The sidebar shows the full category map with Basic Movement live and the rest
  dimmed.
- The Basic Movement lesson renders prose + a working playground.
- The learner can navigate with `hjkl`, disallowed keys are gated with a toast,
  targets spawn and register hits, and completing 15 targets marks the lesson
  done with a persisted ✓.
- `npm run build` produces a static bundle.
