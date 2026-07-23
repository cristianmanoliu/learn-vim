const KEY = 'learnvim.progress';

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
