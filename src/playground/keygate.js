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
