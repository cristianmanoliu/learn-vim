import { findLesson, DEFAULT_SLUG } from './lessons/index.js';

export function parseSlug(hash) {
  const m = /^#\/lessons\/([^/]+)$/.exec(hash || '');
  if (!m) return DEFAULT_SLUG;
  const lesson = findLesson(m[1]);
  if (!lesson || !lesson.live) return DEFAULT_SLUG;
  return lesson.slug;
}

export function navigate(slug) {
  location.hash = '#/lessons/' + slug;
}

export function startRouter(onRoute) {
  const fire = () => onRoute(parseSlug(location.hash));
  window.addEventListener('hashchange', fire);
  fire();
}
