// Lesson modules are discovered automatically so adding a lesson means
// dropping a file in this directory and flipping its `live` flag in
// index.js — no separate registration step to forget.
//
// Exclusions live in the glob pattern, not in a runtime filter: with
// `import: 'default'` the glob emits a static default-import for every match
// at build time, so a non-lesson file here breaks the build before any
// runtime check could skip it. index.js is the catalog and *.test.js are
// tests; neither has a default export.
//
// `eager: true` resolves the modules at build time, matching the previous
// static imports.
const MODULES = import.meta.glob(
  ['./*.js', '!./index.js', '!./registry.js', '!./*.test.js'],
  { eager: true, import: 'default' }
);

function buildRegistry() {
  const registry = {};
  for (const [, mod] of Object.entries(MODULES)) {
    // A lesson module owns its slug; the filename is only a convention.
    const slug = mod && mod.meta && mod.meta.slug;
    if (!slug) continue;
    registry[slug] = mod;
  }
  return registry;
}

export const LESSON_MODULES = buildRegistry();

export function getLessonModule(slug) {
  return LESSON_MODULES[slug] || null;
}
