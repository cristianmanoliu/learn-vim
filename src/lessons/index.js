// Single source of truth for the lesson map. Category structure is inspired by
// vim-hero.com; only basic-movement is live in this v1 slice.
export const CATEGORIES = [
  { name: 'Basic Vim', lessons: [
    { slug: 'intro-to-modes', title: 'Intro to Modes', live: false },
    { slug: 'basic-movement', title: 'Basic Movement', live: true },
    { slug: 'moving-by-words', title: 'Moving by Words', live: false },
    { slug: 'insert-mode', title: 'Insert Mode', live: false },
  ]},
  { name: 'Insert Like a Pro', lessons: [
    { slug: 'insert-at-line-ends', title: 'Insert at Line Ends', live: false },
    { slug: 'opening-new-lines', title: 'Opening New Lines', live: false },
    { slug: 'making-small-edits', title: 'Making Small Edits', live: false },
  ]},
  { name: 'Essential Motions', lessons: [
    { slug: 'moving-by-WORDs', title: 'Moving by WORDs', live: false },
    { slug: 'moving-to-line-ends', title: 'Moving to Line Ends', live: false },
    { slug: 'finding-characters', title: 'Finding Characters', live: false },
  ]},
  { name: 'Basic Operators', lessons: [
    { slug: 'delete', title: 'Delete', live: false },
    { slug: 'change', title: 'Change', live: false },
    { slug: 'yank-and-paste', title: 'Yank and Paste', live: false },
  ]},
  { name: 'Advanced Vertical Movement', lessons: [
    { slug: 'relative-line-jumps', title: 'Relative Line Jumps', live: false },
    { slug: 'absolute-line-jumps', title: 'Absolute Line Jumps', live: false },
    { slug: 'paragraph-jumps', title: 'Paragraph Jumps', live: false },
    { slug: 'window-scrolls', title: 'Window Scrolls', live: false },
  ]},
  { name: 'Search', lessons: [
    { slug: 'search', title: 'Search', live: false },
    { slug: 'repeat-search', title: 'Repeat Search', live: false },
    { slug: 'quick-word-search', title: 'Quick Word Search', live: false },
  ]},
  { name: 'Text Objects — Bracket Pairs', lessons: [
    { slug: 'bracket-pairs', title: 'Bracket Pairs', live: false },
  ]},
  { name: 'Text Objects — Quotes', lessons: [
    { slug: 'quotes', title: 'Quotes', live: false },
  ]},
  { name: 'Text Objects — Words', lessons: [
    { slug: 'word-objects', title: 'Word Objects', live: false },
  ]},
  { name: 'Text Objects — Paragraphs', lessons: [
    { slug: 'paragraph-objects', title: 'Paragraph Objects', live: false },
  ]},
  { name: 'Text Objects — Mega Review', lessons: [
    { slug: 'mega-review', title: 'Mega Review', live: false },
  ]},
  { name: 'Visual Mode', lessons: [
    { slug: 'visual-selection', title: 'Visual Selection', live: false },
    { slug: 'visual-line-mode', title: 'Visual Line Mode', live: false },
  ]},
];

export const DEFAULT_SLUG = 'basic-movement';

export function findLesson(slug) {
  for (const cat of CATEGORIES) {
    const found = cat.lessons.find((l) => l.slug === slug);
    if (found) return found;
  }
  return null;
}
