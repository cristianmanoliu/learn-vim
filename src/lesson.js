import { mountPlayground } from './playground/controller.js';

export function renderLesson({ parent, lesson }) {
  parent.innerHTML = '';
  const article = document.createElement('article');
  article.className = 'lesson';
  article.innerHTML = lesson.prose;
  parent.appendChild(article);

  let playground = null;
  const playHost = document.createElement('div');
  parent.appendChild(playHost);

  if (lesson.challenge) {
    try {
      playground = mountPlayground({
        parent: playHost,
        challenge: lesson.challenge,
        slug: lesson.meta.slug,
        onComplete: () => {
          const banner = document.createElement('div');
          banner.className = 'lesson-complete';
          banner.textContent = '🎉 Lesson complete — all targets hit!';
          playHost.appendChild(banner);
        },
      });
    } catch (err) {
      const errBox = document.createElement('div');
      errBox.className = 'lesson-error';
      errBox.textContent = 'The interactive playground failed to load: ' + err.message;
      playHost.appendChild(errBox);
    }
  }

  if (lesson.whyBlocks) {
    const why = document.createElement('div');
    why.innerHTML = lesson.whyBlocks;
    parent.appendChild(why);
  }

  return {
    destroy() {
      if (playground) playground.destroy();
    },
  };
}
