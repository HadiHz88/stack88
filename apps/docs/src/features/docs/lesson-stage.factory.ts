import { createIsoPlayer } from '~/lib/iso/iso-player.factory';
import { formatViewBox } from '~/lib/iso/iso-scene.utils';

import { lessonParts, showStep } from './lesson-dom.utils';
import {
  isLessonMoving,
  lessonCameras,
  panCamera,
  renderLessonFrame,
  stepCamera,
} from './lesson-scene.utils';
import { LESSON_STEP_KEYS } from './lesson.constants';

// Takes over a lesson the build rendered still: draws the current step every frame, and wires the
// tabs, Back and Next, the arrow keys, pause and replay.
export function createLessonStage(root: HTMLElement): void {
  const parts = lessonParts(root);
  const { lesson, scene, stage, tabs, back, next, pause, replay } = parts;
  const cameras = lessonCameras(lesson);
  const first = stepCamera(cameras, 0);
  const state = { index: 0, previous: undefined as number | undefined, from: first, view: first };

  const player = createIsoPlayer((elapsed, reduced) => {
    const frame = { step: state.index, previous: state.previous, elapsed, still: reduced };
    state.view = panCamera(state.from, stepCamera(cameras, state.index), frame);
    stage.setAttribute('viewBox', formatViewBox(state.view));
    scene.innerHTML = renderLessonFrame(lesson, frame);
    return isLessonMoving(lesson, frame);
  });

  // The camera sets off from wherever it is, so a step change mid-move does not jump.
  function restart(): void {
    state.from = state.view;
    player.restart();
  }

  function togglePause(): void {
    pause.setAttribute('aria-pressed', String(player.toggle()));
  }

  function go(to: number): void {
    if (to < 0 || to >= lesson.steps.length || to === state.index) {
      return;
    }
    state.previous = state.index;
    state.index = to;
    showStep(parts, to);
    // A paused clock would hold the new step at its first frame, before anything has arrived.
    if (player.paused) {
      togglePause();
    }
    restart();
  }

  back.addEventListener('click', () => go(state.index - 1));
  next.addEventListener('click', () => go(state.index + 1));
  tabs.forEach((tab, position) => tab.addEventListener('click', () => go(position)));
  pause.addEventListener('click', togglePause);
  replay.addEventListener('click', restart);
  root.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      go(state.index + LESSON_STEP_KEYS[event.key]);
    }
  });
  new IntersectionObserver(([entry]) => player.setVisible(entry?.isIntersecting ?? true)).observe(
    stage,
  );

  showStep(parts, state.index);
  root.toggleAttribute('data-enhanced', true);
  for (const control of root.querySelectorAll<HTMLElement>('[hidden]')) {
    control.hidden = false;
  }
}
