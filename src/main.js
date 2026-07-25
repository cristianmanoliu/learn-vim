import './styles/app.css';
import { renderSidebar } from './sidebar.js';
import { startRouter, navigate } from './router.js';
import { renderLesson } from './lesson.js';
import basicMovement from './lessons/basic-movement.js';
import movingByWords from './lessons/moving-by-words.js';

const LESSON_MODULES = {
  'basic-movement': basicMovement,
  'moving-by-words': movingByWords,
};

const sidebarEl = document.querySelector('#sidebar');
const lessonEl = document.querySelector('#lesson');
let current = null;

function show(slug) {
  if (current) current.destroy();
  const lesson = LESSON_MODULES[slug];
  renderSidebar({ parent: sidebarEl, currentSlug: slug, onNavigate: navigate });
  current = renderLesson({ parent: lessonEl, lesson });
}

startRouter(show);
