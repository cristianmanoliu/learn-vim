import { CATEGORIES } from './lessons/index.js';
import { isDone } from './progress.js';

export function renderSidebar({ parent, currentSlug, onNavigate }) {
  parent.innerHTML = '';
  const title = document.createElement('div');
  title.className = 'sidebar-title';
  title.textContent = 'learn-vim';
  parent.appendChild(title);

  for (const cat of CATEGORIES) {
    const group = document.createElement('div');
    group.className = 'sidebar-group';
    const h = document.createElement('div');
    h.className = 'sidebar-cat';
    h.textContent = cat.name;
    group.appendChild(h);

    for (const lesson of cat.lessons) {
      const item = document.createElement('button');
      item.className = 'sidebar-item';
      if (!lesson.live) item.classList.add('locked');
      if (lesson.slug === currentSlug) item.classList.add('active');
      item.disabled = !lesson.live;

      const label = document.createElement('span');
      label.textContent = lesson.title;
      item.appendChild(label);

      if (lesson.live && isDone(lesson.slug)) {
        const check = document.createElement('span');
        check.className = 'sidebar-check';
        check.textContent = '✓';
        item.appendChild(check);
      } else if (!lesson.live) {
        const soon = document.createElement('span');
        soon.className = 'sidebar-soon';
        soon.textContent = 'soon';
        item.appendChild(soon);
      }

      if (lesson.live) {
        item.addEventListener('click', () => onNavigate(lesson.slug));
      }
      group.appendChild(item);
    }
    parent.appendChild(group);
  }
}
