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
