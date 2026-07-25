import './styles/app.css';
import { renderSidebar } from './sidebar.js';
import { startRouter, navigate } from './router.js';
import { renderLesson } from './lesson.js';
import { getLessonModule } from './lessons/registry.js';

const sidebarEl = document.querySelector('#sidebar');
const lessonEl = document.querySelector('#lesson');
let current = null;

function show(slug) {
  if (current) current.destroy();
  const lesson = getLessonModule(slug);
  renderSidebar({ parent: sidebarEl, currentSlug: slug, onNavigate: navigate });
  current = renderLesson({ parent: lessonEl, lesson });
}

startRouter(show);
