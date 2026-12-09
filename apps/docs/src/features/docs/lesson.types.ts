import type { z } from 'astro/zod';

import type { IsoAnchor, IsoKind, IsoLabel, IsoTone } from '~/lib/iso/iso.types';

import type { lessonSchema } from './lesson.schema';

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonEntity = Lesson['entities'][number];
export type LessonStep = Lesson['steps'][number];
export type LessonFlow = LessonStep['flows'][number];
export type LessonMark = LessonStep['marks'][number];

// `still` draws the step's end state with nothing in motion: the build's first paint, and every
// frame under reduced motion.
export type LessonFrame = {
  step: number;
  previous?: number;
  elapsed: number;
  still: boolean;
};

export type LessonMoment = {
  step: LessonStep;
  entered: ReadonlySet<string>;
  t: number;
  elapsed: number;
  still: boolean;
};

export type LessonEntityState = {
  kind?: IsoKind;
  pill?: string;
  tone?: IsoTone;
  glow: number;
  dim: boolean;
};

export type LessonPresence = { opacity: number; lift: number };

export type LessonLine = { from: IsoAnchor; to: IsoAnchor; width: number };

export type LessonLinks = {
  shadows: IsoLabel[];
  cables: string[];
  packets: string[];
  badges: IsoLabel[];
};

export type LessonParts = {
  lesson: Lesson;
  stage: SVGSVGElement;
  scene: SVGGElement;
  steps: HTMLElement[];
  tabs: HTMLButtonElement[];
  back: HTMLButtonElement;
  next: HTMLButtonElement;
  nextLabel: HTMLElement;
  pause: HTMLButtonElement;
  replay: HTMLButtonElement;
};
