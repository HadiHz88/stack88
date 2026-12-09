import { clamp01, easeInOut, loopPhase } from '~/lib/iso/iso-math.utils';
import {
  fitViewBox,
  frameViewBox,
  isoScene,
  lerpViewBox,
  scenePoints,
} from '~/lib/iso/iso-scene.utils';
import type { IsoPoint, IsoSceneLayers, IsoViewBox } from '~/lib/iso/iso.types';

import { lessonEntities } from './lesson-entities.utils';
import { lessonLinks } from './lesson-links.utils';
import { LESSON_CAMERA_MS, LESSON_ENTER_MS, LESSON_MAX_ZOOM } from './lesson.constants';
import type { Lesson, LessonFrame, LessonMoment, LessonStep } from './lesson.types';

function stepAt(lesson: Lesson, index: number): LessonStep {
  const step = lesson.steps[index];
  if (!step) {
    throw new Error(`"${lesson.title}" has no step ${index}.`);
  }
  return step;
}

function lessonMoment(lesson: Lesson, frame: LessonFrame): LessonMoment {
  const step = stepAt(lesson, frame.step);
  const before = frame.previous === undefined ? step : stepAt(lesson, frame.previous);
  return {
    step,
    entered: new Set(step.show.filter((id) => !before.show.includes(id))),
    t: frame.still ? 1 : loopPhase(frame.elapsed, step.cycle),
    elapsed: frame.elapsed,
    still: frame.still,
  };
}

function momentLayers(lesson: Lesson, moment: LessonMoment): IsoSceneLayers {
  const entities = lessonEntities(lesson, moment);
  const links = lessonLinks(lesson, moment);
  return {
    floor: [...links.shadows, ...entities.floor],
    links: links.cables,
    packets: links.packets,
    objects: entities.objects,
    over: [...entities.over, ...links.badges],
  };
}

export function renderLessonFrame(lesson: Lesson, frame: LessonFrame): string {
  return isoScene(momentLayers(lesson, lessonMoment(lesson, frame)));
}

export function isLessonMoving(lesson: Lesson, frame: LessonFrame): boolean {
  const { flows, marks } = stepAt(lesson, frame.step);
  const timed = marks.some((mark) => mark.glow || mark.during[0] > 0 || mark.during[1] < 1);
  return frame.elapsed < Math.max(LESSON_ENTER_MS, LESSON_CAMERA_MS) || flows.length > 0 || timed;
}

// A still frame draws only each shape's last pill, so every earlier one is measured on its own.
function stepPoints(lesson: Lesson, step: LessonStep): IsoPoint[] {
  return Array.from({ length: step.marks.length + 1 }, (_, count) => {
    const upTo = { ...step, marks: step.marks.slice(0, count) };
    const moment = { step: upTo, entered: new Set<string>(), t: 1, elapsed: 0, still: true };
    return scenePoints(momentLayers(lesson, moment));
  }).flat();
}

export function lessonViewBox(lesson: Lesson): IsoViewBox {
  return fitViewBox(lesson.steps.flatMap((step) => stepPoints(lesson, step)));
}

// One camera per step, closing in on what that step shows.
export function lessonCameras(lesson: Lesson): IsoViewBox[] {
  const whole = lessonViewBox(lesson);
  return lesson.steps.map((step) =>
    frameViewBox(fitViewBox(stepPoints(lesson, step)), whole, LESSON_MAX_ZOOM),
  );
}

export function stepCamera(cameras: readonly IsoViewBox[], index: number): IsoViewBox {
  const camera = cameras[index];
  if (!camera) {
    throw new Error(`There is no camera for step ${index}.`);
  }
  return camera;
}

export function panCamera(from: IsoViewBox, to: IsoViewBox, frame: LessonFrame): IsoViewBox {
  const arrived = frame.still ? 1 : clamp01(frame.elapsed / LESSON_CAMERA_MS);
  return lerpViewBox(from, to, easeInOut(arrived));
}
