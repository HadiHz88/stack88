import type { Lesson, LessonParts } from './lesson.types';

function part<Part extends Element>(root: ParentNode, name: string): Part {
  const found = root.querySelector<Part>(`[data-lesson-${name}]`);
  if (!found) {
    throw new Error(`The lesson markup has no data-lesson-${name}.`);
  }
  return found;
}

export function lessonParts(root: HTMLElement): LessonParts {
  return {
    lesson: JSON.parse(part(root, 'spec').textContent) as Lesson,
    stage: part(root, 'stage'),
    scene: part(root, 'scene'),
    steps: [...root.querySelectorAll<HTMLElement>('[data-lesson-step]')],
    tabs: [...root.querySelectorAll<HTMLButtonElement>('[data-lesson-tab]')],
    back: part(root, 'back'),
    next: part(root, 'next'),
    nextLabel: part(root, 'next-label'),
    pause: part(root, 'pause'),
    replay: part(root, 'replay'),
  };
}

export function showStep(parts: LessonParts, index: number): void {
  const { lesson, steps, tabs, back, next, nextLabel } = parts;
  steps.forEach((step, position) => step.toggleAttribute('data-current', position === index));
  tabs.forEach((tab, position) => {
    if (position === index) {
      tab.setAttribute('aria-current', 'step');
      // Scrolls the strip alone: scrollIntoView would also move the page.
      const strip = tab.parentElement;
      strip?.scrollTo({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2 });
    } else {
      tab.removeAttribute('aria-current');
    }
  });
  back.disabled = index === 0;
  next.disabled = index === lesson.steps.length - 1;
  nextLabel.textContent = lesson.steps[index + 1]?.short ?? '';
}
