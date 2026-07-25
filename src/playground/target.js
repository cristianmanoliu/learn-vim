import { sameCell, pickTargetCell } from './cell.js';

export function createTargetGame({
  getLines,
  getCursorCell,
  showTarget,
  onProgress,
  onComplete,
  targetCount = 15,
  rng = Math.random,
  eligibleCells,
}) {
  let hits = 0;
  let done = false;
  let target = null;

  function spawn() {
    const lines = getLines();
    const cursor = getCursorCell();
    // eligibleCells is undefined for lessons that don't restrict targets,
    // which falls through to pickTargetCell's all-cells default.
    target = pickTargetCell(lines, cursor, rng, eligibleCells);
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
