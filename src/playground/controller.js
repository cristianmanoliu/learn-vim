import { getCM } from '@replit/codemirror-vim';
import { EditorView } from '@codemirror/view';
import { createEditor, setTargetEffect } from './editor.js';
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
    eligibleCells: challenge.eligibleCells,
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
