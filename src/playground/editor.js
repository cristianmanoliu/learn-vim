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
