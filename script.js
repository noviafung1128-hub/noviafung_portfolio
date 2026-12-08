const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const projectRail = document.querySelector('.project-rail');
const previousButton = document.querySelector('.rail-prev');
const nextButton = document.querySelector('.rail-next');

function moveProjectRail(direction) {
  if (!projectRail) return;
  const firstCard = projectRail.querySelector('.hanging-card');
  const distance = firstCard ? firstCard.getBoundingClientRect().width + 28 : 420;
  projectRail.scrollBy({ left: direction * distance, behavior: 'smooth' });
}

previousButton?.addEventListener('click', () => moveProjectRail(-1));
nextButton?.addEventListener('click', () => moveProjectRail(1));

if (projectRail) {
  let gesture;
  projectRail.addEventListener('dragstart', (event) => event.preventDefault());
  projectRail.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    gesture = { id: event.pointerId, x: event.clientX, left: projectRail.scrollLeft, dragging: false };
  });
  window.addEventListener('pointermove', (event) => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const distance = event.clientX - gesture.x;
    if (!gesture.dragging && Math.abs(distance) < 6) return;
    gesture.dragging = true;
    projectRail.classList.add('is-dragging');
    projectRail.scrollLeft = gesture.left - distance;
  });
  function finishDrag(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    if (gesture.dragging && event.type === 'pointerup') {
      const suppressClick = (click) => {
        click.preventDefault();
        click.stopPropagation();
      };
      projectRail.addEventListener('click', suppressClick, { capture: true, once: true });
      setTimeout(() => projectRail.removeEventListener('click', suppressClick, true), 0);
    }
    gesture = undefined;
    projectRail.classList.remove('is-dragging');
  }
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
}

const interactiveOrbit = document.querySelector('.interactive-orbit');
interactiveOrbit?.addEventListener('pointerdown', (event) => {
  if (event.target.closest('.ring-link')) return;
  interactiveOrbit.classList.toggle('is-paused');
});

document.querySelectorAll('.text-orbit').forEach((orbit) => {
  const path = orbit.querySelector('defs path');
  const text = orbit.querySelector('text');
  const textPath = orbit.querySelector('textPath');
  const length = path.getTotalLength() / 2;
  const direction = orbit.classList.contains('inner-text-orbit') ? -1 : 1;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let offset = 0;
  let previousTime;

  text.setAttribute('textLength', length * 0.985);
  function followCurve(time) {
    if (previousTime !== undefined && !reducedMotion.matches && !orbit.matches(':hover, :focus-within')) {
      const elapsed = Math.min(time - previousTime, 50);
      offset = (offset + direction * elapsed * length / 36000 + length) % length;
      textPath.setAttribute('startOffset', offset);
    }
    previousTime = time;
    requestAnimationFrame(followCurve);
  }
  requestAnimationFrame(followCurve);
});


document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});
